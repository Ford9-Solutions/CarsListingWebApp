import { useContext } from 'react'
import { VehicleAdminContext } from '../context/vehicleAdminStore'

export function useVehicleAdmin() {
  const context = useContext(VehicleAdminContext)
  if (!context) throw new Error('useVehicleAdmin must be used within VehicleAdminProvider')
  return context
}
