import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, query, serverTimestamp, updateDoc, where, type Timestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

export type InquiryStatus = 'New' | 'Contacted' | 'In Progress' | 'Completed';
export type Inquiry = {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  message: string;
  vehicleId?: string;
  vehicleName?: string;
  vehicleInfo?: { make: string; model: string; year: number; stockId?: string };
  status: InquiryStatus;
  createdAt?: Timestamp;
};
export type NewInquiry = Omit<Inquiry, 'id' | 'status' | 'createdAt'>;

const inquiriesCollection = collection(db, 'inquiries');

export async function submitInquiry(inquiry: NewInquiry): Promise<string> {
  const vehicleInfo = inquiry.vehicleInfo ? {
    make: inquiry.vehicleInfo.make,
    model: inquiry.vehicleInfo.model,
    year: inquiry.vehicleInfo.year,
    ...(inquiry.vehicleInfo.stockId ? { stockId: inquiry.vehicleInfo.stockId } : {}),
  } : undefined;
  const inquiryRef = await addDoc(inquiriesCollection, {
    ...(inquiry.vehicleId ? { vehicleId: inquiry.vehicleId } : {}),
    ...(inquiry.vehicleName ? { vehicleName: inquiry.vehicleName } : {}),
    ...(vehicleInfo ? { vehicleInfo } : {}),
    customerName: inquiry.customerName.trim(),
    email: inquiry.email.trim(),
    phone: inquiry.phone.trim(),
    message: inquiry.message.trim(),
    status: 'New' satisfies InquiryStatus,
    createdAt: serverTimestamp(),
  });
  return inquiryRef.id;
}

export async function getInquiries(): Promise<Inquiry[]> {
  const snapshot = await getDocs(inquiriesCollection);
  return snapshot.docs.map((inquiryDoc) => ({ ...inquiryDoc.data(), id: inquiryDoc.id }) as Inquiry);
}

export function subscribeToNewInquiryCount(onCount: (count: number) => void, onError?: (error: Error) => void): () => void {
  return onSnapshot(query(inquiriesCollection, where('status', '==', 'New')), (snapshot) => onCount(snapshot.size), onError);
}

export function updateInquiryStatus(id: string, status: InquiryStatus): Promise<void> {
  return updateDoc(doc(db, 'inquiries', id), { status });
}

export function deleteInquiry(id: string): Promise<void> {
  return deleteDoc(doc(db, 'inquiries', id));
}
