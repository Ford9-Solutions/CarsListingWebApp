import { createContext } from 'react'
import type { Vehicle } from '../types/vehicle'

export type VehicleAdminContextValue = {
  vehicles: Vehicle[]
  loading: boolean
  error: string
  refreshVehicles: () => Promise<void>
  getAllVehicles: () => Vehicle[]
  getVehicleById: (id: string) => Vehicle | undefined
  upsertVehicle: (vehicle: Vehicle) => void
  removeVehicle: (id: string) => void
}

export const VehicleAdminContext = createContext<VehicleAdminContextValue | null>(null)
