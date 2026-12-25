import { useEffect, useMemo, useRef, useState } from 'react'
import { CarFront, Eye, Info, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { Vehicle } from '../../../types/vehicle'
import { deleteVehicle as deleteFirestoreVehicle, updateVehicle } from '../../../services/vehicleService'
import { useVehicleAdmin } from '../../../hooks/useVehicleAdmin'
import './ManageCars.css'

type AdminNotice = { id?: string; action?: string; name?: string }
type ToastMessage = { id: string; message: string; leaving?: boolean }

export default function ManageCars() {
  const { vehicles, loading, error: loadError, refreshVehicles, upsertVehicle, removeVehicle } = useVehicleAdmin()
  const [actionError, setActionError] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [make, setMake] = useState('')
  const [bodyType, setBodyType] = useState('')
  const [availability, setAvailability] = useState('')
  const [availabilitySaving, setAvailabilitySaving] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Vehicle | null>(null)
  const routeNotice = (location.state as { adminNotice?: AdminNotice } | null)?.adminNotice
  const [toast, setToast] = useState<ToastMessage | null>(() => routeNotice?.id && routeNotice.name && ['added', 'updated'].includes(routeNotice.action ?? '') ? { id: routeNotice.id, message: `Vehicle “${routeNotice.name}” ${routeNotice.action} successfully.` } : null)
  const seenNotice = useRef(routeNotice?.id ?? '')
  const makes = useMemo(() => [...new Set(vehicles.map((vehicle) => vehicle.make))].sort(), [vehicles])
  const bodyTypes = useMemo(() => [...new Set(vehicles.map((vehicle) => vehicle.bodyType))].sort(), [vehicles])
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return vehicles.filter((vehicle) => (!term || [vehicle.name, vehicle.make, vehicle.model, vehicle.stockId || ''].some((value) => value.toLowerCase().includes(term))) && (!make || vehicle.make === make) && (!bodyType || vehicle.bodyType === bodyType) && (!availability || (vehicle.availability || 'Available') === availability))
  }, [vehicles, query, make, bodyType, availability])
  async function changeAvailability(vehicle: Vehicle, next: NonNullable<Vehicle['availability']>) {
    setAvailabilitySaving(vehicle.id)
    try { await updateVehicle(vehicle.id, { ...vehicle, availability: next }); upsertVehicle({ ...vehicle, availability: next }); setToast({ id: `availability-${vehicle.id}-${Date.now()}`, message: `${vehicle.name} marked ${next}.` }); setActionError('') }
    catch (error) { setActionError(error instanceof Error ? error.message : 'Unable to update availability.') }
    finally { setAvailabilitySaving(null) }
  }

  useEffect(() => {
    const notice = routeNotice
    if (!notice?.id || !notice.name || !['added', 'updated'].includes(notice.action ?? '')) return
    if (seenNotice.current === notice.id) return
    seenNotice.current = notice.id
    setToast({ id: notice.id, message: `Vehicle “${notice.name}” ${notice.action} successfully.` })
  }, [routeNotice])

  useEffect(() => {
    if (!routeNotice?.id || toast?.id !== routeNotice.id) return
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
  }, [location.pathname, location.search, navigate, routeNotice, toast?.id])

  const toastId = toast?.id
  useEffect(() => {
    if (!toastId) return
    const exit = window.setTimeout(() => setToast((current) => current?.id === toastId ? { ...current, leaving: true } : current), 2800)
    const remove = window.setTimeout(() => setToast((current) => current?.id === toastId ? null : current), 3000)
    return () => { window.clearTimeout(exit); window.clearTimeout(remove) }
  }, [toastId])

  const confirmDelete = async () => {
    if (!pendingDelete) return
    try {
      await deleteFirestoreVehicle(pendingDelete.id)
      removeVehicle(pendingDelete.id)
      setToast({ id: `deleted-${pendingDelete.id}-${Date.now()}`, message: 'Vehicle deleted successfully' })
      setPendingDelete(null)
      setActionError('')
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to delete this vehicle from Firestore.')
    }
  }

  return <section className="wm-manage-cars">
    {toast && <div className={`wm-manage-toast${toast.leaving ? ' is-leaving' : ''}`} role="status" aria-live="polite">{toast.message}</div>}
    <div className="wm-manage-heading"><div><p>Review and manage vehicles in the Firestore inventory.</p></div><Link className="wm-manage-add" to="/admin/cars/add"><Plus size={16}/> Add New Car</Link></div>
    {loadError && <div className="wm-manage-sample" role="alert"><Info size={16}/><span>Firestore error: {loadError}</span><button type="button" onClick={() => void refreshVehicles()}>Retry</button></div>}
    {actionError && <div className="wm-manage-sample" role="alert"><Info size={16}/><span>{actionError}</span></div>}
    <div className="wm-manage-count"><span className="wm-manage-count-mark"><CarFront size={18}/></span><span><small>Total vehicles</small><strong>{loading || (loadError && vehicles.length === 0) ? '—' : vehicles.length}</strong></span></div>
    <div className="wm-manage-tools"><label className="wm-manage-search"><Search size={16}/><input aria-label="Search vehicles" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, make, model or stock ID"/></label><select className="wm-manage-select" aria-label="Filter by make" value={make} onChange={(event) => setMake(event.target.value)}><option value="">All makes</option>{makes.map((value) => <option key={value} value={value}>{value}</option>)}</select><select className="wm-manage-select" aria-label="Filter by body type" value={bodyType} onChange={(event) => setBodyType(event.target.value)}><option value="">All body types</option>{bodyTypes.map((value) => <option key={value} value={value}>{value}</option>)}</select><select className="wm-manage-select" aria-label="Filter by availability" value={availability} onChange={(event) => setAvailability(event.target.value)}><option value="">All availability</option><option>Available</option><option>Reserved</option><option>Sold</option></select></div>
    {loading ? <div className="wm-manage-empty" role="status"><span className="wm-manage-empty-icon"><Search size={19}/></span><h3>Loading vehicles</h3><p>Reading the Firestore inventory…</p></div> : loadError && vehicles.length === 0 ? <div className="wm-manage-empty" role="alert"><span className="wm-manage-empty-icon"><Info size={19}/></span><h3>Unable to load vehicles</h3><p>{loadError}</p><button className="wm-manage-empty-retry" type="button" onClick={() => void refreshVehicles()}>Try again</button></div> : filtered.length ? <div className="wm-manage-table-wrap"><table className="wm-manage-table"><thead><tr><th>Vehicle</th><th>Stock ID</th><th>Make / Model</th><th>Year</th><th>Price (USD)</th><th>Mileage</th><th>Fuel</th><th>Availability</th><th>Actions</th></tr></thead><tbody>{filtered.map((vehicle) => <tr key={vehicle.id}><td data-label="Vehicle"><div className="wm-manage-vehicle"><img src={vehicle.imageUrl} alt={vehicle.name}/><span><strong>{vehicle.name}</strong><small>{vehicle.bodyType}</small></span></div></td><td data-label="Stock ID">{vehicle.stockId || '—'}</td><td data-label="Make / Model">{vehicle.make} / {vehicle.model}</td><td data-label="Year">{vehicle.year}</td><td data-label="Price (USD)" className="wm-manage-price">${vehicle.priceUsd.toLocaleString()}</td><td data-label="Mileage">{vehicle.mileageKm.toLocaleString()} km</td><td data-label="Fuel">{vehicle.fuel}</td><td data-label="Availability"><select className="wm-manage-status" value={vehicle.availability || 'Available'} onChange={(event) => void changeAvailability(vehicle, event.target.value as NonNullable<Vehicle['availability']>)} aria-label={`Availability for ${vehicle.name}`} disabled={availabilitySaving === vehicle.id}><option>Available</option><option>Reserved</option><option>Sold</option></select></td><td data-label="Actions"><div className="wm-manage-actions"><Link className="wm-manage-action" to={`/admin/cars/view/${vehicle.id}`} title="View vehicle" aria-label={`View ${vehicle.name}`}><Eye size={15}/></Link><Link className="wm-manage-action" to={`/admin/cars/edit/${vehicle.id}`} title="Edit vehicle" aria-label={`Edit ${vehicle.name}`}><Pencil size={14}/></Link><button className="wm-manage-action is-delete" onClick={() => setPendingDelete(vehicle)} title="Delete vehicle" aria-label={`Delete ${vehicle.name}`}><Trash2 size={14}/></button></div></td></tr>)}</tbody></table></div> : <div className="wm-manage-empty"><span className="wm-manage-empty-icon"><Search size={19}/></span><h3>{vehicles.length ? 'No vehicles found' : 'No vehicles yet'}</h3><p>{vehicles.length ? 'Try changing your search or filters to see vehicles.' : 'No vehicles are currently stored in Firestore.'}</p></div>}
    {pendingDelete && <div className="wm-manage-confirm-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPendingDelete(null) }}><section className="wm-manage-confirm" role="dialog" aria-modal="true" aria-labelledby="wm-manage-confirm-title"><h2 id="wm-manage-confirm-title">Delete vehicle?</h2><p>Remove <strong>{pendingDelete.name}</strong> from the Firestore inventory?</p><div className="wm-manage-confirm-actions"><button onClick={() => setPendingDelete(null)}>Cancel</button><button className="wm-manage-confirm-delete" onClick={confirmDelete}>Delete vehicle</button></div></section></div>}
  </section>
}
