export type Vehicle = {
  availability?: 'Available' | 'Reserved' | 'Sold'
  id: string
  name: string
  make: string
  model: string
  year: number
  priceUsd: number
  mileageKm: number
  fuel: string
  transmission?: string
  stockId?: string
  modelCode?: string
  drive?: string
  steering?: string
  engineCc?: number
  doors?: number
  seating?: number
  engineCode?: string
  registration?: string
  manufacture?: number
  bodyColor?: string
  inventoryLocation?: string
  currency?: string
  totalPrice?: number | null
  dimensions?: string
  volumeM3?: number
  vehicleWeightKg?: number
  grossVehicleWeightKg?: number
  maxLoadingCapacityKg?: number
  options?: Partial<Record<'Comfort & Convenience' | 'Dress Up' | 'Exterior' | 'Safety' | 'Other', string[]>>
  bodyType: string
  imageUrl: string
  gallery?: string[]
  label?: string
}
