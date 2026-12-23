export type SearchField = 'makeModel' | 'bodyType' | 'price' | 'year' | 'mileage'
export const homeVehicleCategories = ['All', 'SUV', 'Sedan', 'Hatchback', 'Van', 'Truck']
export const homeVehicleBrands = ['Toyota', 'Honda', 'Nissan', 'Suzuki', 'Mazda', 'Mitsubishi']
export const vehicleModelsByMake: Record<string, string[]> = {
  Toyota: ['Land Cruiser Prado', 'Corolla'], Honda: ['Vezel'], Nissan: ['Note', 'X-Trail'],
  Suzuki: ['Swift', 'Jimny'], Mazda: ['CX-5', 'Mazda3'], Mitsubishi: ['Outlander'],
  Subaru: ['Forester'], Lexus: ['RX'], Daihatsu: ['Move'], Isuzu: ['Elf'], Hino: ['Ranger'],
  BMW: ['3 Series'], Mercedes: ['C-Class'], Audi: ['A4'],
}
export const vehicleMakes = ['Toyota', 'Honda', 'Nissan', 'Mazda', 'Suzuki', 'Mitsubishi', 'Daihatsu', 'Subaru', 'Hino', 'Volkswagen', 'BMW', 'Isuzu', 'Lexus', 'Mercedes', 'Audi', 'Volvo', 'Land Rover', 'Ford', 'Peugeot', 'Jeep']
export const vehicleMakeLogoSlugs: Record<string, string> = { Mercedes: 'mercedesbenz', 'Land Rover': 'landrover' }
export const vehicleBodyTypes = ['Sedan', 'Coupe', 'Hatchback', 'Station Wagon', 'SUV', 'Pick up', 'Bus', 'Truck', 'Heavy Equipment', 'Mini Van', 'Van', 'Wagon', 'Convertible']
