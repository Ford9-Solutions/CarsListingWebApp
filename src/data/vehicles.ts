import type { Vehicle } from '../types/vehicle'

// Temporary frontend fixtures. Replace this array with the supplied inventory/API adapter.
export const vehicles: Vehicle[] = [
  {
    id: 'sample-prado-2021', name: 'Toyota Land Cruiser Prado', make: 'Toyota', model: 'Land Cruiser Prado',
    year: 2021, priceUsd: 28500, mileageKm: 32000, fuel: 'Petrol', bodyType: 'SUV', label: 'Popular',
    modelCode: 'TRJ150W', transmission: 'Automatic', drive: '4WD', steering: 'RHD', engineCc: 2700, doors: 5, seating: 7, engineCode: '2TR-FE', registration: '2021 / 06', manufacture: 2021, bodyColor: 'Pearl White', inventoryLocation: 'Nagoya, Japan', stockId: 'WM-SAMPLE-001', currency: 'USD', totalPrice: null,
    imageUrl: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=85',
    gallery: ['https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=480&q=75', 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=480&q=75', 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=480&q=75'],
  },
  {
    id: 'sample-corolla-2022', name: 'Toyota Corolla', make: 'Toyota', model: 'Corolla',
    year: 2022, priceUsd: 14800, mileageKm: 18500, fuel: 'Petrol', bodyType: 'Sedan', label: 'Featured',
    modelCode: 'ZRE212', transmission: 'Automatic', drive: '2WD', steering: 'RHD', engineCc: 1800, doors: 4, seating: 5, engineCode: '2ZR-FAE', registration: '2022 / 03', manufacture: 2022, bodyColor: 'Silver', inventoryLocation: 'Yokohama, Japan', stockId: 'WM-SAMPLE-002', currency: 'USD', totalPrice: null,
    imageUrl: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=900&q=85',
    gallery: ['https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=480&q=75', 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=480&q=75', 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=480&q=75'],
  },
  {
    id: 'sample-vezel-2021', name: 'Honda Vezel', make: 'Honda', model: 'Vezel',
    year: 2021, priceUsd: 17200, mileageKm: 25000, fuel: 'Hybrid', bodyType: 'SUV', label: 'Great value',
    modelCode: 'RV5', transmission: 'Automatic', drive: '2WD', steering: 'RHD', engineCc: 1500, doors: 5, seating: 5, engineCode: 'LEB-H5', registration: '2021 / 11', manufacture: 2021, bodyColor: 'Blue', inventoryLocation: 'Kobe, Japan', stockId: 'WM-SAMPLE-003', currency: 'USD', totalPrice: null,
    imageUrl: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=900&q=85',
    gallery: ['https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=480&q=75', 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=480&q=75', 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=480&q=75'],
  },
]
