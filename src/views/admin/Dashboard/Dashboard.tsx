import { ArrowRight, CarFront, Layers3, MessageSquareText, Plus, Shapes } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useVehicleAdmin } from '../../../hooks/useVehicleAdmin'
import './Dashboard.css'

export default function Dashboard() {
  const { vehicles, loading, error, refreshVehicles } = useVehicleAdmin()
  const totalMakes = new Set(vehicles.map((vehicle) => vehicle.make.trim().toLowerCase()).filter(Boolean)).size
  const totalModels = new Set(vehicles.map((vehicle) => `${vehicle.make.trim().toLowerCase()}|${vehicle.model.trim().toLowerCase()}`).filter((value) => value !== '|')).size
  const recentVehicles = [...vehicles].slice(-5).reverse()
  const summaries = [
    { label: 'Total Vehicles', value: vehicles.length, Icon: CarFront },
    { label: 'Total Makes', value: totalMakes, Icon: Shapes },
    { label: 'Total Models', value: totalModels, Icon: Layers3 },
  ]

  return <section className="wm-dashboard">
    <div className="wm-dashboard-welcome"><div><span className="wm-dashboard-eyebrow">OVERVIEW</span><p>A quick view of the vehicle inventory currently in the admin session.</p></div><Link to="/admin/cars/add" className="wm-dashboard-add"><Plus size={16}/> Add New Car</Link></div>
    {error && vehicles.length > 0 && <div className="wm-dashboard-inventory-error" role="alert"><span>Could not refresh the inventory: {error}</span><button type="button" onClick={() => void refreshVehicles()}>Retry</button></div>}
    {loading && vehicles.length === 0 ? <section className="wm-dashboard-inventory-state" role="status"><span><CarFront size={20}/></span><h3>Loading inventory</h3><p>Reading vehicle records from Firestore…</p></section> : error && vehicles.length === 0 ? <section className="wm-dashboard-inventory-state" role="alert"><span><CarFront size={20}/></span><h3>Unable to load inventory</h3><p>{error}</p><button type="button" onClick={() => void refreshVehicles()}>Try again</button></section> : <>
      <div className="wm-dashboard-summary">{summaries.map(({ label, value, Icon }) => <article className="wm-dashboard-stat" key={label}><span className="wm-dashboard-stat-icon"><Icon size={19}/></span><div><small>{label}</small><strong>{value}</strong></div></article>)}</div>
      <section className="wm-dashboard-panel"><header className="wm-dashboard-panel-head"><div><h3>Recent Vehicles</h3><p>Most recently added or available in the current store order.</p></div><Link to="/admin/cars">View All Cars <ArrowRight size={15}/></Link></header>
        {recentVehicles.length ? <div className="wm-dashboard-recent-list">{recentVehicles.map((vehicle) => <article className="wm-dashboard-vehicle" key={vehicle.id}><img src={vehicle.imageUrl} alt={vehicle.name}/><div className="wm-dashboard-vehicle-info"><strong>{vehicle.name}</strong><span>{vehicle.make} · {vehicle.model} · {vehicle.year}</span></div><div className="wm-dashboard-vehicle-data"><strong>USD {vehicle.priceUsd.toLocaleString()}</strong><span>{vehicle.mileageKm.toLocaleString()} km</span></div><Link to={`/admin/cars/edit/${vehicle.id}`} aria-label={`Edit ${vehicle.name}`}><ArrowRight size={16}/></Link></article>)}</div> : <div className="wm-dashboard-empty"><span><CarFront size={20}/></span><h4>No vehicles in the inventory</h4><p>Add a vehicle to see it listed here.</p><Link to="/admin/cars/add">Add New Car <ArrowRight size={14}/></Link></div>}
      </section>
    </>}
    <section className="wm-dashboard-quick"><header><h3>Quick Navigation</h3><p>Jump to a common admin task.</p></header><div className="wm-dashboard-quick-grid"><Link to="/admin/cars"><span><CarFront size={18}/></span><div><strong>Manage Cars</strong><small>Search and review vehicles</small></div><ArrowRight size={15}/></Link><Link to="/admin/cars/add"><span><Plus size={18}/></span><div><strong>Add New Car</strong><small>Add vehicle information</small></div><ArrowRight size={15}/></Link><Link to="/admin/inquiries"><span><MessageSquareText size={18}/></span><div><strong>Inquiries</strong><small>Open inquiry management</small></div><ArrowRight size={15}/></Link></div></section>
  </section>
}
