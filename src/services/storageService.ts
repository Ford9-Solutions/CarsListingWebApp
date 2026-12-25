import { deleteObject, getDownloadURL, ref, uploadBytesResumable, type UploadTaskSnapshot } from 'firebase/storage';
import { storage } from '../firebase/config';

const maxImageSizeBytes = 10 * 1024 * 1024;
const supportedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const maxDimension = 1920;

export type VehicleImageUpload = { url: string; storagePath: string };
export type UploadProgress = { transferred: number; total: number };

export function validateVehicleImage(file: File): string | null {
  const type = file.type.toLowerCase();
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (!supportedImageTypes.has(type) && !(type === '' && ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(extension ?? ''))) return 'Choose a JPG, PNG, WebP, or GIF image.';
  if (file.size > maxImageSizeBytes) return 'Each image must be 10 MB or smaller.';
  return null;
}

export async function optimizeVehicleImage(file: File): Promise<File> {
  if (file.type.toLowerCase() === 'image/gif') return file;
  const image = await createImageBitmap(file);
  try {
    if (image.width <= maxDimension && image.height <= maxDimension && file.size <= 500 * 1024) return file;
    const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    if (!context) return file;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const isPng = file.type.toLowerCase() === 'image/png';
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, isPng ? 'image/png' : 'image/webp', isPng ? undefined : 0.8));
    if (!blob || (blob.size >= file.size && canvas.width === image.width && canvas.height === image.height)) return file;
    const type = blob.type || file.type;
    const name = file.name.replace(/\.[^.]+$/, type === 'image/webp' ? '.webp' : '.png');
    return new File([blob], name, { type, lastModified: file.lastModified });
  } finally {
    image.close();
  }
}

export function uploadVehicleImage(
  vehicleId: string,
  file: File,
  onProgress?: (progress: UploadProgress) => void,
): Promise<VehicleImageUpload> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `vehicles/${vehicleId}/${crypto.randomUUID()}-${safeName}`;
  const task = uploadBytesResumable(ref(storage, storagePath), file, { contentType: file.type });

  return new Promise((resolve, reject) => {
    task.on('state_changed', (snapshot: UploadTaskSnapshot) => {
      onProgress?.({ transferred: snapshot.bytesTransferred, total: snapshot.totalBytes });
    }, reject, async () => {
      try {
        resolve({ url: await getDownloadURL(task.snapshot.ref), storagePath });
      } catch (error) {
        try {
          await deleteObject(task.snapshot.ref);
        } catch (cleanupError) {
          const cleanupCode = cleanupError instanceof Error && 'code' in cleanupError ? cleanupError.code : undefined;
          if (cleanupCode !== 'storage/object-not-found') {
            const uploadMessage = error instanceof Error ? error.message : 'Unable to retrieve the image download URL.';
            const cleanupMessage = cleanupError instanceof Error ? cleanupError.message : 'Unknown cleanup error.';
            reject(new Error(`${uploadMessage} The uploaded image could not be cleaned up: ${cleanupMessage}`));
            return;
          }
        }
        reject(error);
      }
    });
  });
}

export async function uploadVehicleImages(
  vehicleId: string,
  files: File[],
  onProgress: (index: number, progress: UploadProgress) => void,
  concurrency = 3,
): Promise<VehicleImageUpload[]> {
  const results: VehicleImageUpload[] = new Array(files.length);
  let nextIndex = 0;
  const worker = async () => {
    while (true) {
      const index = nextIndex++;
      if (index >= files.length) return;
      const optimized = await optimizeVehicleImage(files[index]);
      results[index] = await uploadVehicleImage(vehicleId, optimized, (progress) => onProgress(index, progress));
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, files.length) }, worker));
  return results;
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
