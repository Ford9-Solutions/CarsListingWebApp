import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CarFront } from 'lucide-react'
import type { Vehicle } from '../../../types/vehicle'
import { getVehicleById } from '../../../services/vehicleService'
import AddCar from '../AddCar/AddCar'

export default function EditCar() {
  const { id } = useParams()
  const [vehicle, setVehicle] = useState<Vehicle | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    if (!id) return () => { active = false }
    getVehicleById(id)
      .then((loadedVehicle) => {
        if (active) setVehicle(loadedVehicle)
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load this vehicle from Firestore.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [id])

  if (!id) return <section className="wm-admin-placeholder wm-edit-car-missing"><span><CarFront size={22}/></span><h2>Vehicle not found</h2><p>This vehicle may have been removed or the link may be invalid.</p><Link to="/admin/cars"><ArrowLeft size={15}/> Back to Manage Cars</Link></section>
  if (loading) return <section className="wm-admin-placeholder" role="status"><span><CarFront size={22}/></span><h2>Loading vehicle</h2><p>Reading vehicle details from Firestore…</p></section>
  if (error) return <section className="wm-admin-placeholder wm-edit-car-missing" role="alert"><span><CarFront size={22}/></span><h2>Unable to load vehicle</h2><p>{error}</p><Link to="/admin/cars"><ArrowLeft size={15}/> Back to Manage Cars</Link></section>
  if (!vehicle) return <section className="wm-admin-placeholder wm-edit-car-missing"><span><CarFront size={22}/></span><h2>Vehicle not found</h2><p>This vehicle may have been removed or the link may be invalid.</p><Link to="/admin/cars"><ArrowLeft size={15}/> Back to Manage Cars</Link></section>
  return <AddCar key={vehicle.id} vehicle={vehicle}/>
}
