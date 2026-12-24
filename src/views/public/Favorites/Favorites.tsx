import { useEffect, useState } from 'react'
import { ArrowRight, ChevronRight, Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import CarCard from '../../../components/cars/CarCard'
import { useFavorites } from '../../../hooks/useFavorites'
import { getVehicles } from '../../../services/vehicleService'
import type { Vehicle } from '../../../types/vehicle'
import './Favorites.css'

export default function Favorites() {
  const { favoriteIds } = useFavorites()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => { let active = true; getVehicles().then((items) => { if (active) setVehicles(items) }).catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Unable to load favorites.') }).finally(() => { if (active) setLoading(false) }); return () => { active = false } }, [])
  const savedVehicles = favoriteIds.map((id) => vehicles.find((vehicle) => vehicle.id === id)).filter((vehicle): vehicle is Vehicle => Boolean(vehicle))

  return <main className="wm-cars-page wm-favorites-page">
    <section className="wm-cars-banner"><div className="wm-container"><nav className="wm-cars-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14}/><span>Favorites</span></nav><div className="wm-browse-page-heading"><div><h1>Your favorites</h1><p>Saved vehicles you can return to whenever you like.</p></div><span className="wm-browse-heading-note">{savedVehicles.length} saved {savedVehicles.length === 1 ? 'vehicle' : 'vehicles'}</span></div></div></section>
    <div className="wm-container wm-favorites-main">
      {loading ? <section className="wm-favorites-empty" role="status"><h2>Loading favorites…</h2></section> : error ? <section className="wm-favorites-empty" role="alert"><h2>Unable to load favorites</h2><p>{error}</p></section> : savedVehicles.length > 0 ? <section className="wm-browse-results" aria-label="Favorite vehicles"><div className="wm-cars-grid is-list">{savedVehicles.map((vehicle) => <CarCard key={vehicle.id} car={vehicle}/>)}</div></section> : <section className="wm-favorites-empty"><span className="wm-favorites-empty-icon"><Heart size={25}/></span><span className="wm-favorites-eyebrow">YOUR SAVED VEHICLES</span><h2>No favorites yet</h2><p>Save vehicles you like with the heart button and they’ll be collected here.</p><Link className="wm-button" to="/used-cars">Browse cars <ArrowRight size={16}/></Link></section>}
    </div>
  </main>
}
