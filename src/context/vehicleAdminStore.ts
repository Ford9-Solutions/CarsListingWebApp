import { createContext } from 'react'
import type { Vehicle } from '../types/vehicle'

export type VehicleAdminContextValue = {
  vehicles: Vehicle[]
  getAllVehicles: () => Vehicle[]
  getVehicleById: (id: string) => Vehicle | undefined
  addVehicle: (vehicle: Vehicle) => void
  updateVehicle: (id: string, updates: Partial<Vehicle>) => void
  deleteVehicle: (id: string) => void
}

export const VehicleAdminContext = createContext<VehicleAdminContextValue | null>(null)
