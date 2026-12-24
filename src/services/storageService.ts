import { deleteObject, getDownloadURL, ref, uploadBytesResumable, type UploadTaskSnapshot } from 'firebase/storage';
import { storage } from '../firebase/config';

const maxImageSizeBytes = 10 * 1024 * 1024;
const supportedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export type VehicleImageUpload = { url: string; storagePath: string };

export function validateVehicleImage(file: File): string | null {
  if (!supportedImageTypes.has(file.type)) return 'Choose a JPG, PNG, WebP, or GIF image.';
  if (file.size > maxImageSizeBytes) return 'Each image must be 10 MB or smaller.';
  return null;
}

export function uploadVehicleImage(
  vehicleId: string,
  file: File,
  onProgress?: (progress: number) => void,
): Promise<VehicleImageUpload> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `vehicles/${vehicleId}/${crypto.randomUUID()}-${safeName}`;
  const task = uploadBytesResumable(ref(storage, storagePath), file, { contentType: file.type });

  return new Promise((resolve, reject) => {
    task.on('state_changed', (snapshot: UploadTaskSnapshot) => {
      onProgress?.(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
    }, reject, async () => {
      try {
        resolve({ url: await getDownloadURL(task.snapshot.ref), storagePath });
      } catch (error) {
        reject(error);
      }
    });
  });
}

export async function deleteVehicleImageIfManaged(vehicleId: string, url: string): Promise<void> {
  try {
    const imageRef = ref(storage, url);
    if (!imageRef.fullPath.startsWith(`vehicles/${vehicleId}/`)) return;
    await deleteObject(imageRef);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'storage/object-not-found') return;
    throw error;
  }
}
