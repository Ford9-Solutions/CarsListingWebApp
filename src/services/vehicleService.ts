import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import type { Vehicle } from '../types/vehicle';

const vehiclesCollection = collection(db, 'vehicles');

function withoutUndefinedFields(vehicle: Omit<Vehicle, 'id'>): Omit<Vehicle, 'id'> {
  return Object.fromEntries(Object.entries(vehicle).filter(([, value]) => value !== undefined)) as Omit<Vehicle, 'id'>;
}

export async function getVehicles(): Promise<Vehicle[]> {
  const snapshot = await getDocs(vehiclesCollection);
  return snapshot.docs.map((vehicleDoc) => ({
    ...vehicleDoc.data(),
    id: vehicleDoc.id,
  }) as Vehicle);
}

export async function deleteVehicle(id: string): Promise<void> {
  await deleteDoc(doc(db, 'vehicles', id));
}

export async function getVehicleById(id: string): Promise<Vehicle | null> {
  const snapshot = await getDoc(doc(db, 'vehicles', id));
  if (!snapshot.exists()) return null;
  return { ...snapshot.data(), id: snapshot.id } as Vehicle;
}

export function createVehicleId(): string {
  return doc(vehiclesCollection).id;
}

export async function addVehicle(vehicle: Omit<Vehicle, 'id'>, id?: string): Promise<string> {
  const vehicleRef = id ? doc(db, 'vehicles', id) : null;
  if (vehicleRef) {
    await setDoc(vehicleRef, withoutUndefinedFields(vehicle));
    return vehicleRef.id;
  }
  const createdRef = await addDoc(vehiclesCollection, withoutUndefinedFields(vehicle));
  return createdRef.id;
}

export async function updateVehicle(id: string, vehicle: Omit<Vehicle, 'id'>): Promise<void> {
  await updateDoc(doc(db, 'vehicles', id), withoutUndefinedFields(vehicle));
}
