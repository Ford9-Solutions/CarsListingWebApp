import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getVehicles } from '../services/vehicleService'
import type { Vehicle } from '../types/vehicle'
import { VehicleAdminContext } from './vehicleAdminStore'

export function VehicleAdminProvider({ children }: { children: ReactNode }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  useEffect(() => { let active = true; getVehicles().then((items) => { if (active) setVehicles(items) }).catch(() => { if (active) setVehicles([]) }); return () => { active = false } }, [])
  const getAllVehicles = useCallback(() => vehicles, [vehicles])
  const getVehicleById = useCallback((id: string) => vehicles.find((vehicle) => vehicle.id === id), [vehicles])
  const addVehicle = useCallback((vehicle: Vehicle) => {
    setVehicles((current) => current.some((item) => item.id === vehicle.id) ? current : [...current, vehicle])
  }, [])
  const updateVehicle = useCallback((id: string, updates: Partial<Vehicle>) => {
    setVehicles((current) => current.map((vehicle) => vehicle.id === id ? { ...vehicle, ...updates, id: vehicle.id } : vehicle))
  }, [])
  const deleteVehicle = useCallback((id: string) => {
    setVehicles((current) => current.filter((vehicle) => vehicle.id !== id))
  }, [])
  const value = useMemo(() => ({ vehicles, getAllVehicles, getVehicleById, addVehicle, updateVehicle, deleteVehicle }), [vehicles, getAllVehicles, getVehicleById, addVehicle, updateVehicle, deleteVehicle])

  return <VehicleAdminContext.Provider value={value}>{children}</VehicleAdminContext.Provider>
}
