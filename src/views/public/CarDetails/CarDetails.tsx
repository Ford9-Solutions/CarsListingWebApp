import { ArrowLeft, ArrowRight, Fuel, Gauge, Heart } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useState } from 'react'
import { vehicles } from '../../../data/vehicles'
import './CarDetails.css'

const FavoriteKey = 'wm-favorite-vehicles'
function readFavorites() { try { return JSON.parse(localStorage.getItem(FavoriteKey) || '[]') as string[] } catch { return [] } }

export default function CarDetails() {
  const { id } = useParams()
  const vehicle = vehicles.find((item) => item.id === id)
  const [favorites, setFavorites] = useState(readFavorites)
  if (!vehicle) return <main className="wm-detail-page wm-container"><div className="wm-detail-missing"><h1>Vehicle not found</h1><p>This vehicle may no longer be available in the current sample selection.</p><Link to="/used-cars"><ArrowLeft size={16}/> Back to Browse Vehicles</Link></div></main>
  const favorite = favorites.includes(vehicle.id)
  const toggleFavorite = () => {
    const next = favorite ? favorites.filter((item) => item !== vehicle.id) : [...favorites, vehicle.id]
    setFavorites(next); localStorage.setItem(FavoriteKey, JSON.stringify(next))
  }
  return <main className="wm-detail-page wm-container"><nav className="wm-detail-crumb"><Link to="/">Home</Link><span>/</span><Link to="/used-cars">Browse Vehicles</Link><span>/</span><span>{vehicle.name}</span></nav><Link className="wm-detail-back" to="/used-cars"><ArrowLeft size={15}/> Back to vehicles</Link><div className="wm-detail-layout"><div className="wm-detail-photo"><img src={vehicle.imageUrl} alt={vehicle.name}/>{vehicle.label && <span>{vehicle.label}</span>}</div><section className="wm-detail-summary"><div className="wm-detail-head"><div><span className="wm-kicker">{vehicle.make} · {vehicle.year}</span><h1>{vehicle.name}</h1></div><button className={`wm-favorite ${favorite ? 'is-favorite' : ''}`} onClick={toggleFavorite} aria-pressed={favorite} aria-label={favorite ? 'Remove from favourites' : 'Add to favourites'}><Heart size={19} fill={favorite ? 'currentColor' : 'none'}/></button></div><p className="wm-detail-price-label">Vehicle price</p><strong className="wm-detail-price">USD {vehicle.priceUsd.toLocaleString()}</strong><div className="wm-detail-spec-grid"><div><Gauge size={17}/><span>Mileage</span><strong>{vehicle.mileageKm.toLocaleString()} km</strong></div><div><Fuel size={17}/><span>Fuel type</span><strong>{vehicle.fuel}</strong></div><div><span className="wm-detail-spec-mark">▦</span><span>Body type</span><strong>{vehicle.bodyType}</strong></div>{vehicle.transmission && <div><span className="wm-detail-spec-mark">↔</span><span>Transmission</span><strong>{vehicle.transmission}</strong></div>}{vehicle.stockId && <div><span className="wm-detail-spec-mark">#</span><span>Stock ID</span><strong>{vehicle.stockId}</strong></div>}</div><a className="wm-detail-enquire" href={`mailto:worldmotorcom@gmail.com?subject=${encodeURIComponent(`Vehicle inquiry: ${vehicle.name}`)}`}>Enquire about this vehicle <ArrowRight size={16}/></a><p className="wm-detail-sample">Development sample listing. Contact World Motor to confirm current inventory and specifications.</p></section></div></main>
}
