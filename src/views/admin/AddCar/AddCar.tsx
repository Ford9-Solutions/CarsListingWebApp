import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AlertCircle, ArrowLeft, Check, CheckCircle2, Clock3, ImagePlus, Info, LoaderCircle, Plus, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import type { Vehicle } from '../../../types/vehicle'
import { addVehicle, createVehicleId, updateVehicle } from '../../../services/vehicleService'
import { deleteVehicleImageIfManaged, optimizeVehicleImage, uploadVehicleImage, validateVehicleImage, type UploadProgress, type VehicleImageUpload } from '../../../services/storageService.ts'
import { useVehicleAdmin } from '../../../hooks/useVehicleAdmin'
import './AddCar.css'

type FormValues = Record<string, string>
type FieldSpec = readonly [string, string, 'text' | 'number', boolean?]
type OptionGroup = 'Comfort & Convenience' | 'Dress Up' | 'Exterior' | 'Safety' | 'Other'
type ImageState = { status: 'pending' | 'preparing' | 'uploading' | 'uploaded' | 'failed'; progress: number; transferred: number; total: number; upload?: VehicleImageUpload; prepared?: File; error?: string }
const optionGroups: OptionGroup[] = ['Comfort & Convenience', 'Dress Up', 'Exterior', 'Safety', 'Other']
const initialValues: FormValues = { availability: 'Available', name: '', make: '', model: '', year: '', priceUsd: '', mileageKm: '', fuel: '', transmission: '', bodyType: '', stockId: '', modelCode: '', drive: '', steering: '', engineCc: '', doors: '', seating: '', engineCode: '', registration: '', manufacture: '', bodyColor: '', inventoryLocation: '', totalPrice: '', dimensions: '', volumeM3: '', vehicleWeightKg: '', grossVehicleWeightKg: '', maxLoadingCapacityKg: '' }
const basicFields: FieldSpec[] = [['name', 'Vehicle Name', 'text', true], ['make', 'Make', 'text', true], ['model', 'Model', 'text', true], ['year', 'Year', 'number', true], ['priceUsd', 'Price (USD)', 'number', true], ['mileageKm', 'Mileage (KM)', 'number', true], ['fuel', 'Fuel', 'text', true], ['transmission', 'Transmission', 'text', false], ['bodyType', 'Body Type', 'text', true], ['availability', 'Availability', 'text', true], ['stockId', 'Stock ID', 'text', false], ['modelCode', 'Model Code', 'text', false]]
const specificationFields: FieldSpec[] = [['drive', 'Drive', 'text'], ['steering', 'Steering', 'text'], ['engineCc', 'Engine CC', 'number'], ['doors', 'Doors', 'number'], ['seating', 'Seating', 'number'], ['engineCode', 'Engine Code', 'text'], ['registration', 'Registration', 'text'], ['manufacture', 'Manufacture Year', 'number'], ['bodyColor', 'Body Color', 'text'], ['inventoryLocation', 'Inventory Location', 'text']]
const additionalFields: FieldSpec[] = [['totalPrice', 'Total Price (USD)', 'number'], ['dimensions', 'Dimensions', 'text'], ['volumeM3', 'Volume (m³)', 'number'], ['vehicleWeightKg', 'Vehicle Weight (KG)', 'number'], ['grossVehicleWeightKg', 'Gross Vehicle Weight (KG)', 'number'], ['maxLoadingCapacityKg', 'Maximum Loading Capacity (KG)', 'number']]
const fieldHelp: Record<string, string> = { name: 'Full vehicle name. Example: Toyota Prius S.', make: 'Manufacturer brand. Example: Toyota.', model: 'Vehicle model name. Example: Prius.', year: 'Model year as a four-digit year. Example: 2022.', priceUsd: 'Selling price in US dollars. Example: 12500.', mileageKm: 'Distance driven in kilometres. Example: 45000.', fuel: 'Fuel type. Example: Hybrid.', transmission: 'Gearbox type. Example: Automatic.', bodyType: 'Body style. Example: Sedan.', stockId: 'Unique company inventory reference. Example: WM-2024-015.', modelCode: 'Manufacturer model code. Example: ZVW50.', drive: 'Driven wheels. Example: 2WD or 4WD.', steering: 'Steering wheel position. Example: RHD.', engineCc: 'Engine displacement in cubic centimetres. Example: 1800.', doors: 'Number of doors. Example: 4.', seating: 'Passenger seating capacity. Example: 5.', engineCode: 'Engine identifier. Example: 2ZR-FAE.', registration: 'Registration month and year if known. Example: 2022 / 03.', manufacture: 'Actual manufacturing year if different. Example: 2021.', bodyColor: 'Exterior body colour. Example: Silver.', inventoryLocation: 'Physical inventory location. Example: Yokohama, Japan.', totalPrice: 'Optional total export price in US dollars. Example: 13200.', dimensions: 'Length × width × height with units. Example: 4.6 × 1.8 × 1.4 m.', volumeM3: 'Vehicle volume in cubic metres. Example: 11.6.', vehicleWeightKg: 'Vehicle weight in kilograms. Example: 1350.', grossVehicleWeightKg: 'Gross vehicle weight in kilograms. Example: 1800.', maxLoadingCapacityKg: 'Maximum loading capacity in kilograms. Example: 450.', availability: 'Current sale availability. Choose Available, Reserved, or Sold.' }
const parseOptionalNumber = (value: string) => value.trim() ? Number(value) : undefined
const valuesFromVehicle = (vehicle?: Vehicle): FormValues => vehicle ? Object.fromEntries(Object.keys(initialValues).map((key) => [key, vehicle[key as keyof Vehicle]?.toString() ?? (key === 'availability' ? 'Available' : '')])) : { ...initialValues }
const optionsFromVehicle = (vehicle?: Vehicle): Record<OptionGroup, string[]> => ({ 'Comfort & Convenience': vehicle?.options?.['Comfort & Convenience'] ?? [], 'Dress Up': vehicle?.options?.['Dress Up'] ?? [], Exterior: vehicle?.options?.Exterior ?? [], Safety: vehicle?.options?.Safety ?? [], Other: vehicle?.options?.Other ?? [] })

export default function AddCar({ vehicle }: { vehicle?: Vehicle }) {
  const [vehicleId] = useState(() => vehicle?.id ?? createVehicleId())
  const { upsertVehicle } = useVehicleAdmin()
  const [values, setValues] = useState<FormValues>(() => valuesFromVehicle(vehicle))
  const [options, setOptions] = useState<Record<OptionGroup, string[]>>(() => optionsFromVehicle(vehicle))
  const [optionDrafts, setOptionDrafts] = useState<Record<OptionGroup, string>>({ 'Comfort & Convenience': '', 'Dress Up': '', Exterior: '', Safety: '', Other: '' })
  const [galleryPreviewErrors, setGalleryPreviewErrors] = useState<string[]>([])
  const [success, setSuccess] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [existingImages, setExistingImages] = useState<string[]>(() => vehicle ? [...new Set([vehicle.imageUrl, ...(vehicle.gallery ?? [])].filter(Boolean))] : [])
  const [savingDetails, setSavingDetails] = useState(false)
  const [imageStates, setImageStates] = useState<ImageState[]>([])
  const [openHelp, setOpenHelp] = useState<string | null>(null)
  const imagesReady = imageStates.length === selectedFiles.length && imageStates.every((state) => state.status === 'uploaded' && /^https:\/\//.test(state.upload?.url ?? ''))
  const imageCompleted = imageStates.filter((state) => state.status === 'uploaded').length
  const imageWaiting = imageStates.filter((state) => state.status === 'pending').length
  const imageUploading = imageStates.filter((state) => state.status === 'uploading').length
  const imageFailed = imageStates.filter((state) => state.status === 'failed').length
  const allBytes = imageStates.reduce((sum, state) => sum + (state.total || selectedFiles[imageStates.indexOf(state)]?.size || 0), 0)
  const sentBytes = imageStates.reduce((sum, state, index) => sum + (state.status === 'uploaded' ? (state.total || selectedFiles[index]?.size || 0) : state.transferred), 0)
  const overallProgress = selectedFiles.length > 0 && imagesReady ? 100 : allBytes ? Math.min(99, Math.floor(sentBytes / allBytes * 100)) : 0
  const navigate = useNavigate()
  const gallery = existingImages.filter((url) => !galleryPreviewErrors.includes(url))

  const filePreviews = useMemo(() => selectedFiles.map((file) => URL.createObjectURL(file)), [selectedFiles])
  useEffect(() => () => filePreviews.forEach((preview) => URL.revokeObjectURL(preview)), [filePreviews])
  const setValue = (key: string, value: string) => setValues((current) => ({ ...current, [key]: value }))
  const addOption = (group: OptionGroup) => {
    const item = optionDrafts[group].trim()
    if (!item || options[group].includes(item)) return
    setOptions((current) => ({ ...current, [group]: [...current[group], item] }))
    setOptionDrafts((current) => ({ ...current, [group]: '' }))
  }
  const removeOption = (group: OptionGroup, item: string) => setOptions((current) => ({ ...current, [group]: current[group].filter((value) => value !== item) }))
  const uploadImages = async (indexes: number[], files = selectedFiles) => {
    let cursor = 0
    const worker = async () => {
      while (cursor < indexes.length) {
        const index = indexes[cursor++]
        setImageStates((current) => current.map((state, i) => i === index ? { ...state, status: 'preparing', progress: 0, transferred: 0 } : state))
        try {
          const optimized = imageStates[index]?.prepared ?? await optimizeVehicleImage(files[index])
          setImageStates((current) => current.map((state, i) => i === index ? { ...state, status: 'uploading', prepared: optimized, total: optimized.size } : state))
          const upload = await uploadVehicleImage(vehicleId, optimized, ({ transferred, total }: UploadProgress) => setImageStates((current) => current.map((state, i) => i === index ? { ...state, transferred, total, progress: total ? transferred / total * 100 : 0 } : state)))
          setImageStates((current) => current.map((state, i) => i === index ? { ...state, status: 'uploaded', progress: 100, transferred: state.total, upload } : state))
        } catch (uploadError) {
      const code = uploadError instanceof Error && 'code' in uploadError ? ` (${String(uploadError.code)})` : ''
      setImageStates((current) => current.map((state, i) => i === index ? { ...state, status: 'failed', progress: 0, transferred: 0, error: `${uploadError instanceof Error ? uploadError.message : 'Upload failed.'}${code}` } : state))
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(3, indexes.length) }, worker))
  }
  const retryImage = async (index: number) => uploadImages([index])
  const removeSelectedImage = (index: number) => {
    const uploaded = imageStates[index]?.upload
    setSelectedFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))
    setImageStates((current) => current.filter((_, stateIndex) => stateIndex !== index))
    if (uploaded) {
      void deleteVehicleImageIfManaged(vehicleId, uploaded.url).catch((cleanupError: unknown) => {
        setError(cleanupError instanceof Error ? `Image removed from the form, but its Storage file could not be deleted: ${cleanupError.message}` : 'Image removed from the form, but its Storage file could not be deleted.')
      })
    }
  }
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    let completedUploads: VehicleImageUpload[] = []
    try {
      if (!imagesReady) {
        setError('Upload or retry every selected image and wait for its Firebase download URL before saving the vehicle.')
        setSaving(false)
        return
      }
      completedUploads = imageStates.map((state) => state.upload).filter((upload): upload is VehicleImageUpload => Boolean(upload))
      const uploadedUrls = completedUploads.map((upload) => upload.url)
      const allImageUrls = [...existingImages, ...uploadedUrls]
      const mainImageUrl = allImageUrls[0] || ''
      const nextVehicle: Vehicle = {
      id: vehicleId, availability: values.availability as Vehicle['availability'], name: values.name.trim(), make: values.make.trim(), model: values.model.trim(), year: Number(values.year), priceUsd: Number(values.priceUsd), mileageKm: Number(values.mileageKm), fuel: values.fuel.trim(), bodyType: values.bodyType.trim(), imageUrl: mainImageUrl,
      transmission: values.transmission.trim() || undefined, stockId: values.stockId.trim() || undefined, modelCode: values.modelCode.trim() || undefined, drive: values.drive.trim() || undefined, steering: values.steering.trim() || undefined,
      engineCc: parseOptionalNumber(values.engineCc), doors: parseOptionalNumber(values.doors), seating: parseOptionalNumber(values.seating), engineCode: values.engineCode.trim() || undefined, registration: values.registration.trim() || undefined, manufacture: parseOptionalNumber(values.manufacture), bodyColor: values.bodyColor.trim() || undefined, inventoryLocation: values.inventoryLocation.trim() || undefined,
      currency: vehicle?.currency || 'USD', totalPrice: values.totalPrice.trim() ? Number(values.totalPrice) : null, dimensions: values.dimensions.trim() || undefined, volumeM3: parseOptionalNumber(values.volumeM3), vehicleWeightKg: parseOptionalNumber(values.vehicleWeightKg), grossVehicleWeightKg: parseOptionalNumber(values.grossVehicleWeightKg), maxLoadingCapacityKg: parseOptionalNumber(values.maxLoadingCapacityKg), gallery: allImageUrls.slice(1),
      options: Object.fromEntries(optionGroups.filter((group) => options[group].length).map((group) => [group, options[group]])) as Vehicle['options'],
    }
      const { id: _id, ...vehicleData } = nextVehicle
      setSavingDetails(true)
      if (vehicle) await updateVehicle(vehicleId, vehicleData)
      else await addVehicle(vehicleData, vehicleId)
      upsertVehicle(nextVehicle)
      const retainedUrls = new Set([nextVehicle.imageUrl, ...(nextVehicle.gallery ?? [])])
      const removedUrls = vehicle ? [...new Set([vehicle.imageUrl, ...(vehicle.gallery ?? [])])].filter((url) => !retainedUrls.has(url)) : []
      let cleanupWarning = ''
      for (const removedUrl of removedUrls) {
        try {
          await deleteVehicleImageIfManaged(vehicleId, removedUrl)
        } catch {
          cleanupWarning = ' Some removed Storage images could not be deleted.'
        }
      }
      setSuccess(true)
      if (cleanupWarning) setError(cleanupWarning.trim())
      window.setTimeout(() => navigate('/admin/cars', { state: { adminNotice: { id: `${vehicleId}-${Date.now()}`, action: vehicle ? 'updated' : 'added', name: nextVehicle.name } } }), 700)
    } catch (saveError) {
      await Promise.allSettled(completedUploads.map((upload) => deleteVehicleImageIfManaged(vehicleId, upload.url)))
      setError(saveError instanceof Error ? saveError.message : 'Unable to save this vehicle. Please try again.')
      setSaving(false)
    } finally {
      setSavingDetails(false)
    }
  }
  const handleFileSelection = (files: FileList | null) => {
    if (!files) return
    const accepted: File[] = []
    const rejected: string[] = []
    for (const file of Array.from(files)) {
      const validationError = validateVehicleImage(file)
      if (validationError) rejected.push(`${file.name}: ${validationError}`)
      else accepted.push(file)
    }
    const uniqueAccepted = accepted.filter((file) => !selectedFiles.some((item) => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified))
    const remaining = Math.max(0, 10 - existingImages.length - selectedFiles.length)
    if (uniqueAccepted.length > remaining) rejected.push(`A vehicle can have up to 10 images. Select ${remaining} or fewer additional image(s).`)
    const filesToAdd = uniqueAccepted.slice(0, remaining)
    const startIndex = selectedFiles.length
    const nextFiles = [...selectedFiles, ...filesToAdd]
    setSelectedFiles(nextFiles)
    setImageStates((states) => [...states, ...filesToAdd.map(() => ({ status: 'pending' as const, progress: 0, transferred: 0, total: 0 }))])
    if (filesToAdd.length) {
      void uploadImages(filesToAdd.map((_, index) => startIndex + index), nextFiles)
    }
    setError(rejected.join(' '))
  }
  const renderFields = (fields: readonly FieldSpec[]) => fields.map(([key, label, type, required]) => <label className="wm-add-field" key={key}><span className="wm-add-label-line">{label}{required && <i> *</i>}<button type="button" className="wm-add-help" aria-label={`Help: ${label}`} aria-expanded={openHelp === key} title={fieldHelp[key] || `Enter ${label.toLowerCase()}. Example: ${label === 'Make' ? 'Toyota' : 'Available information'}.`} onClick={() => setOpenHelp((current) => current === key ? null : key)} onBlur={() => window.setTimeout(() => setOpenHelp((current) => current === key ? null : current), 160)}><Info size={13}/></button>{openHelp === key && <small className="wm-add-tooltip" role="tooltip">{fieldHelp[key] || `Enter ${label.toLowerCase()}. Provide the available vehicle information.`}</small>}</span>{key === 'availability' || key === 'fuel' || key === 'transmission' || key === 'bodyType' ? <select value={values[key]} onChange={(event) => setValue(key, event.target.value)} required={Boolean(required)}>{(key === 'availability' ? ['Available', 'Reserved', 'Sold'] : key === 'fuel' ? ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'Other'] : key === 'transmission' ? ['Automatic', 'Manual', 'CVT', 'Other'] : ['Sedan', 'SUV', 'Hatchback', 'Van', 'Truck', 'Wagon', 'Coupe', 'Other']).map((item) => <option key={item}>{item}</option>)}</select> : <input type={type} value={values[key]} onChange={(event) => setValue(key, event.target.value)} required={Boolean(required)} min={type === 'number' ? 0 : undefined} step={key === 'volumeM3' ? 'any' : undefined}/>}</label>)

  return <section className="wm-add-car">
    <div className="wm-add-heading"><div><p>{vehicle ? 'Update the vehicle information in the Firestore inventory.' : 'Enter vehicle information to add it to the Firestore inventory.'}</p></div><Link className="wm-add-back" to="/admin/cars"><ArrowLeft size={15}/> Back to Manage Cars</Link></div>
    {success && <div className="wm-add-success" role="status"><CheckCircle2 size={18}/> Vehicle {vehicle ? 'updated' : 'added'}. Returning to Manage Cars…</div>}
    {error && <div className="wm-add-success" role="alert">{error}</div>}
    <form onSubmit={submit}>
      <section className="wm-add-section"><header><span>01</span><div><h3>Basic Information</h3><p>Required fields are marked with an asterisk.</p></div></header><div className="wm-add-grid">{renderFields(basicFields)}</div></section>
      <section className="wm-add-section"><header><span>02</span><div><h3>Vehicle Specifications</h3><p>Provide any technical details available.</p></div></header><div className="wm-add-grid">{renderFields(specificationFields)}</div></section>
      <section className="wm-add-section"><header><span>03</span><div><h3>Additional Information</h3><p>Optional pricing and vehicle measurements.</p></div></header><div className="wm-add-grid">{renderFields(additionalFields)}</div></section>
      <section className="wm-add-section"><header><span>04</span><div><h3>Images</h3><p>Upload JPG, JPEG, PNG, WebP, or GIF files up to 10 MB each.</p></div></header><label className="wm-add-upload"><input type="file" accept="image/*" multiple aria-label="Upload vehicle images" onChange={(event) => { handleFileSelection(event.target.files); event.target.value = '' }}/><span className="wm-add-upload-icon"><ImagePlus size={21}/></span><span className="wm-add-upload-copy"><strong>Upload Vehicle Images <button type="button" className="wm-add-help" aria-label="Image upload help" aria-expanded={openHelp === 'images'} title="JPG, JPEG, PNG, WebP, or GIF; maximum 10 MB each. Use clear, well-lit images. The first image is the main photo. Browse to add images and use × on a preview to remove one." onClick={(event) => { event.preventDefault(); event.stopPropagation(); setOpenHelp((current) => current === 'images' ? null : 'images') }} onBlur={() => window.setTimeout(() => setOpenHelp((current) => current === 'images' ? null : current), 160)}><Info size={13}/></button></strong><small>Choose images from your device, or drag them here</small>{openHelp === 'images' && <small className="wm-add-tooltip" role="tooltip">JPG, JPEG, PNG, WebP, or GIF; maximum 10 MB each. Use clear, well-lit images. The first image is the main photo. Browse to add images and use × on a preview to remove one.</small>}</span><span className="wm-add-upload-button">Browse files</span></label><p className="wm-add-upload-note">JPG, JPEG, PNG, WebP, or GIF · Up to 10 MB per image · First image is the main photo</p>{selectedFiles.length > 0 && <div className="wm-add-upload-progress" role="status"><div className="wm-add-upload-progress-copy"><strong>Uploading images: {imageCompleted} of {selectedFiles.length} completed</strong><span>{imageUploading > 0 ? `${imageUploading} uploading now` : imagesReady ? 'All images uploaded successfully' : imageFailed ? `${imageFailed} failed and need retry` : 'Preparing uploads'}</span></div><strong>{overallProgress}%</strong><div className="wm-add-upload-track"><i style={{ width: `${overallProgress}%` }}/></div>{imageWaiting > 0 && <small>{imageWaiting} {imageWaiting === 1 ? 'image' : 'images'} waiting for upload</small>}</div>}<div className="wm-add-image-list"><div className="wm-add-image-list-heading"><strong>{gallery.length + selectedFiles.length} {gallery.length + selectedFiles.length === 1 ? 'image' : 'images'}</strong>{gallery.length + selectedFiles.length > 0 && <small>Remove an image with ×</small>}</div><div className="wm-add-previews">{gallery.length === 0 && selectedFiles.length === 0 && <div className="wm-add-preview-empty"><ImagePlus size={18}/>Your selected images will appear here</div>}{gallery.map((url, index) => <div className="wm-add-preview" key={url}><img src={url} alt={`Existing vehicle image ${index + 1}`} onError={() => setGalleryPreviewErrors((current) => [...current, url])}/><button type="button" onClick={() => { setExistingImages((current) => current.filter((item) => item !== url)); setGalleryPreviewErrors((current) => current.filter((item) => item !== url)) }} aria-label={`Remove existing image ${index + 1}`}><X size={13}/></button><span>{index === 0 ? 'Main image' : 'Gallery image'}</span></div>)}{selectedFiles.map((file, index) => { const state = imageStates[index] ?? { status: 'pending' as const, progress: 0 }; return <div className={`wm-add-preview is-${state.status}`} key={`${file.name}-${file.lastModified}-${index}`}><img src={filePreviews[index]} alt={`Selected ${file.name} preview`}/><button type="button" onClick={() => removeSelectedImage(index)} aria-label={`Remove ${file.name}`}><X size={13}/></button><div className="wm-add-preview-status">{state.status === 'pending' && <><Clock3 size={14}/><span>Waiting for upload...</span></>}{state.status === 'uploading' && <><LoaderCircle className="wm-add-spinner" size={14}/><span>Uploading... {state.progress}%</span></>}{state.status === 'uploaded' && <><Check size={14}/><span>Uploaded successfully</span></>}{state.status === 'failed' && <><AlertCircle size={14}/><span>Upload failed</span><button type="button" onClick={() => void retryImage(index)}>Retry</button></>}</div></div>})}</div></div></section>
      <section className="wm-add-section"><header><span>05</span><div><h3>Vehicle Options</h3><p>Add any features under their matching group.</p></div></header><div className="wm-add-option-grid">{optionGroups.map((group) => <div className="wm-add-option-group" key={group}><label htmlFor={`option-${group}`}>{group} <button type="button" className="wm-add-help" aria-label={`Help: ${group} options`} aria-expanded={openHelp === `option-${group}`} title={`Add installed ${group.toLowerCase()} equipment. Example: ${group === 'Safety' ? 'ABS' : group === 'Exterior' ? 'Alloy wheels' : group === 'Comfort & Convenience' ? 'Air conditioning' : group === 'Dress Up' ? 'Body kit' : 'Hybrid system'}.`} onClick={() => setOpenHelp((current) => current === `option-${group}` ? null : `option-${group}`)} onBlur={() => window.setTimeout(() => setOpenHelp((current) => current === `option-${group}` ? null : current), 160)}><Info size={13}/></button>{openHelp === `option-${group}` && <small className="wm-add-tooltip" role="tooltip">Add installed {group.toLowerCase()} equipment. Example: {group === 'Safety' ? 'ABS' : group === 'Exterior' ? 'Alloy wheels' : group === 'Comfort & Convenience' ? 'Air conditioning' : group === 'Dress Up' ? 'Body kit' : 'Hybrid system'}.</small>}</label><div className="wm-add-option-entry"><input id={`option-${group}`} aria-label={`${group} option`} title={`Enter an installed ${group.toLowerCase()} feature. Example: ${group === 'Safety' ? 'ABS' : group === 'Exterior' ? 'Alloy wheels' : group === 'Comfort & Convenience' ? 'Air conditioning' : group === 'Dress Up' ? 'Body kit' : 'Hybrid system'}.`} value={optionDrafts[group]} onChange={(event) => setOptionDrafts((current) => ({ ...current, [group]: event.target.value }))} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addOption(group) } }} placeholder="Add an option"/><button type="button" onClick={() => addOption(group)} aria-label={`Add ${group} option`}><Plus size={15}/></button></div>{options[group].length > 0 && <ul>{options[group].map((item) => <li key={item}>{item}<button type="button" onClick={() => removeOption(group, item)} aria-label={`Remove ${item}`}><X size={13}/></button></li>)}</ul>}</div>)}</div></section>
      {selectedFiles.length > 0 && !imagesReady && <p className="wm-add-image-gate" role="status">{imageFailed ? 'An image failed to upload. Retry each failed image before saving.' : 'Please wait until all images finish uploading.'}</p>}{imagesReady && selectedFiles.length > 0 && <p className="wm-add-image-ready" role="status"><CheckCircle2 size={16}/>All images uploaded successfully. Ready to save.</p>}<div className="wm-add-actions"><Link to="/admin/cars">Cancel</Link><button type="submit" disabled={saving || success || (selectedFiles.length > 0 && !imagesReady)}>{saving ? (savingDetails ? 'Saving vehicle details…' : 'Uploading images…') : vehicle ? 'Save Changes' : 'Add Vehicle'}</button></div>
    </form>
  </section>
}
