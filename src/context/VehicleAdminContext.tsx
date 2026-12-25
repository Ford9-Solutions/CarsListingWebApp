import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getVehicles } from '../services/vehicleService'
import type { Vehicle } from '../types/vehicle'
import { VehicleAdminContext } from './vehicleAdminStore'

export function VehicleAdminProvider({ children }: { children: ReactNode }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const refreshInFlight = useRef<Promise<void> | null>(null)
  const localChanges = useRef(new Map<string, Vehicle | null>())

  const loadVehicles = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const items = await getVehicles()
      const latest = new Map(items.map((vehicle) => [vehicle.id, vehicle]))
      localChanges.current.forEach((vehicle, id) => {
        if (vehicle) latest.set(id, vehicle)
        else latest.delete(id)
      })
      localChanges.current.clear()
      setVehicles([...latest.values()])
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load vehicles from Firestore.')
    } finally {
      setLoading(false)
    }
  }, [])

  const refreshVehicles = useCallback(() => {
    if (refreshInFlight.current) return refreshInFlight.current
    const request = loadVehicles()
    refreshInFlight.current = request
    void request.finally(() => {
      if (refreshInFlight.current === request) refreshInFlight.current = null
    })
    return request
  }, [loadVehicles])

  useEffect(() => { void refreshVehicles() }, [refreshVehicles])

  const getAllVehicles = useCallback(() => vehicles, [vehicles])
  const getVehicleById = useCallback((id: string) => vehicles.find((vehicle) => vehicle.id === id), [vehicles])
  const upsertVehicle = useCallback((vehicle: Vehicle) => {
    if (refreshInFlight.current) localChanges.current.set(vehicle.id, vehicle)
    setVehicles((current) => current.some((item) => item.id === vehicle.id)
      ? current.map((item) => item.id === vehicle.id ? vehicle : item)
      : [...current, vehicle])
  }, [])
  const removeVehicle = useCallback((id: string) => {
    if (refreshInFlight.current) localChanges.current.set(id, null)
    setVehicles((current) => current.filter((vehicle) => vehicle.id !== id))
  }, [])

  const value = useMemo(() => ({
    vehicles,
    loading,
    error,
    refreshVehicles,
    getAllVehicles,
    getVehicleById,
    upsertVehicle,
    removeVehicle,
  }), [vehicles, loading, error, refreshVehicles, getAllVehicles, getVehicleById, upsertVehicle, removeVehicle])

  return <VehicleAdminContext.Provider value={value}>{children}</VehicleAdminContext.Provider>
}
