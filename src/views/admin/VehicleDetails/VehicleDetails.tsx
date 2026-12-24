import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CarFront } from 'lucide-react'
import { FavoritesProvider } from '../../../context/FavoritesContext'
import { useVehicleAdmin } from '../../../hooks/useVehicleAdmin'
import CarDetails from '../../public/CarDetails/CarDetails'

export default function VehicleDetails() {
  const { id } = useParams()
  const { vehicles, getVehicleById } = useVehicleAdmin()
  const vehicle = id ? getVehicleById(id) : undefined

  if (!vehicle) return <section className="wm-admin-placeholder"><span><CarFront size={22}/></span><h2>Vehicle not found</h2><p>This vehicle is not in the current admin inventory.</p><Link to="/admin/cars"><ArrowLeft size={15}/> Back to Manage Cars</Link></section>
  return <FavoritesProvider><CarDetails vehicleOverride={vehicle} relatedVehicles={vehicles}/></FavoritesProvider>
}
