import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowLeft, CheckCircle2, ImagePlus, Plus, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import type { Vehicle } from '../../../types/vehicle'
import { addVehicle, createVehicleId, updateVehicle } from '../../../services/vehicleService'
import { deleteVehicleImageIfManaged, uploadVehicleImage, validateVehicleImage, type VehicleImageUpload } from '../../../services/storageService.ts'
import './AddCar.css'

type FormValues = Record<string, string>
type FieldSpec = readonly [string, string, 'text' | 'number', boolean?]
type OptionGroup = 'Comfort & Convenience' | 'Dress Up' | 'Exterior' | 'Safety' | 'Other'
const optionGroups: OptionGroup[] = ['Comfort & Convenience', 'Dress Up', 'Exterior', 'Safety', 'Other']
const initialValues: FormValues = { name: '', make: '', model: '', year: '', priceUsd: '', mileageKm: '', fuel: '', transmission: '', bodyType: '', stockId: '', modelCode: '', drive: '', steering: '', engineCc: '', doors: '', seating: '', engineCode: '', registration: '', manufacture: '', bodyColor: '', inventoryLocation: '', currency: 'USD', totalPrice: '', dimensions: '', volumeM3: '', vehicleWeightKg: '', grossVehicleWeightKg: '', maxLoadingCapacityKg: '', imageUrl: '', gallery: '' }
const basicFields: FieldSpec[] = [['name', 'Vehicle Name', 'text', true], ['make', 'Make', 'text', true], ['model', 'Model', 'text', true], ['year', 'Year', 'number', true], ['priceUsd', 'Price (USD)', 'number', true], ['mileageKm', 'Mileage (KM)', 'number', true], ['fuel', 'Fuel', 'text', true], ['transmission', 'Transmission', 'text', false], ['bodyType', 'Body Type', 'text', true], ['stockId', 'Stock ID', 'text', false], ['modelCode', 'Model Code', 'text', false]]
const specificationFields: FieldSpec[] = [['drive', 'Drive', 'text'], ['steering', 'Steering', 'text'], ['engineCc', 'Engine CC', 'number'], ['doors', 'Doors', 'number'], ['seating', 'Seating', 'number'], ['engineCode', 'Engine Code', 'text'], ['registration', 'Registration', 'text'], ['manufacture', 'Manufacture Year', 'number'], ['bodyColor', 'Body Color', 'text'], ['inventoryLocation', 'Inventory Location', 'text']]
const additionalFields: FieldSpec[] = [['currency', 'Currency', 'text'], ['totalPrice', 'Total Price', 'number'], ['dimensions', 'Dimensions', 'text'], ['volumeM3', 'Volume (m³)', 'number'], ['vehicleWeightKg', 'Vehicle Weight (KG)', 'number'], ['grossVehicleWeightKg', 'Gross Vehicle Weight (KG)', 'number'], ['maxLoadingCapacityKg', 'Maximum Loading Capacity (KG)', 'number']]
const parseOptionalNumber = (value: string) => value.trim() ? Number(value) : undefined
const valuesFromVehicle = (vehicle?: Vehicle): FormValues => vehicle ? Object.fromEntries(Object.keys(initialValues).map((key) => [key, key === 'gallery' ? (vehicle.gallery ?? []).join('\n') : vehicle[key as keyof Vehicle]?.toString() ?? (key === 'currency' ? 'USD' : '')])) : { ...initialValues }
const optionsFromVehicle = (vehicle?: Vehicle): Record<OptionGroup, string[]> => ({ 'Comfort & Convenience': vehicle?.options?.['Comfort & Convenience'] ?? [], 'Dress Up': vehicle?.options?.['Dress Up'] ?? [], Exterior: vehicle?.options?.Exterior ?? [], Safety: vehicle?.options?.Safety ?? [], Other: vehicle?.options?.Other ?? [] })

export default function AddCar({ vehicle }: { vehicle?: Vehicle }) {
  const [values, setValues] = useState<FormValues>(() => valuesFromVehicle(vehicle))
  const [options, setOptions] = useState<Record<OptionGroup, string[]>>(() => optionsFromVehicle(vehicle))
  const [optionDrafts, setOptionDrafts] = useState<Record<OptionGroup, string>>({ 'Comfort & Convenience': '', 'Dress Up': '', Exterior: '', Safety: '', Other: '' })
  const [galleryPreviewErrors, setGalleryPreviewErrors] = useState<string[]>([])
  const [success, setSuccess] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const navigate = useNavigate()
  const galleryUrls = values.gallery.split(/[\n,]+/).map((url) => url.trim()).filter(Boolean)
  const validUrl = (value: string) => { try { const url = new URL(value); return url.protocol === 'http:' || url.protocol === 'https:' } catch { return false } }
  const imageUrl = validUrl(values.imageUrl) ? values.imageUrl : ''
  const gallery = galleryUrls.filter(validUrl).filter((url) => !galleryPreviewErrors.includes(url))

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
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    let completedUploads: VehicleImageUpload[] = []
    try {
      const vehicleId = vehicle?.id ?? createVehicleId()
      for (let index = 0; index < selectedFiles.length; index += 1) {
        const result = await uploadVehicleImage(vehicleId, selectedFiles[index], (progress) => {
          setUploadProgress(Math.round(((index + progress / 100) / selectedFiles.length) * 100))
        })
        completedUploads = [...completedUploads, result]
      }
      const uploadedUrls = completedUploads.map((upload) => upload.url)
      const mainImageUrl = values.imageUrl.trim() || uploadedUrls[0] || ''
      const nextVehicle: Vehicle = {
      id: vehicleId, name: values.name.trim(), make: values.make.trim(), model: values.model.trim(), year: Number(values.year), priceUsd: Number(values.priceUsd), mileageKm: Number(values.mileageKm), fuel: values.fuel.trim(), bodyType: values.bodyType.trim(), imageUrl: mainImageUrl,
      transmission: values.transmission.trim() || undefined, stockId: values.stockId.trim() || undefined, modelCode: values.modelCode.trim() || undefined, drive: values.drive.trim() || undefined, steering: values.steering.trim() || undefined,
      engineCc: parseOptionalNumber(values.engineCc), doors: parseOptionalNumber(values.doors), seating: parseOptionalNumber(values.seating), engineCode: values.engineCode.trim() || undefined, registration: values.registration.trim() || undefined, manufacture: parseOptionalNumber(values.manufacture), bodyColor: values.bodyColor.trim() || undefined, inventoryLocation: values.inventoryLocation.trim() || undefined,
      currency: values.currency.trim() || undefined, totalPrice: values.totalPrice.trim() ? Number(values.totalPrice) : null, dimensions: values.dimensions.trim() || undefined, volumeM3: parseOptionalNumber(values.volumeM3), vehicleWeightKg: parseOptionalNumber(values.vehicleWeightKg), grossVehicleWeightKg: parseOptionalNumber(values.grossVehicleWeightKg), maxLoadingCapacityKg: parseOptionalNumber(values.maxLoadingCapacityKg), gallery: [...galleryUrls.filter(validUrl), ...uploadedUrls.slice(values.imageUrl.trim() ? 0 : 1)],
      options: Object.fromEntries(optionGroups.filter((group) => options[group].length).map((group) => [group, options[group]])) as Vehicle['options'],
    }
      const { id: _id, ...vehicleData } = nextVehicle
      if (vehicle) await updateVehicle(vehicleId, vehicleData)
      else await addVehicle(vehicleData, vehicleId)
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
      await Promise.allSettled(completedUploads.map((upload) => deleteVehicleImageIfManaged(vehicle?.id ?? completedUploads[0]?.storagePath.split('/')[1] ?? '', upload.url)))
      setError(saveError instanceof Error ? saveError.message : 'Unable to save this vehicle. Please try again.')
      setSaving(false)
    } finally {
      setUploadProgress(null)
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
    setSelectedFiles((current) => [...current, ...accepted])
    setError(rejected.join(' '))
  }
  const renderFields = (fields: readonly FieldSpec[]) => fields.map(([key, label, type, required]) => <label className="wm-add-field" key={key}><span>{label}{required && <i> *</i>}</span><input type={type} value={values[key]} onChange={(event) => setValue(key, event.target.value)} required={Boolean(required)} min={type === 'number' ? 0 : undefined} step={key === 'volumeM3' ? 'any' : undefined}/></label>)

  return <section className="wm-add-car">
    <div className="wm-add-heading"><div><h2>{vehicle ? 'Edit Car' : 'Add New Car'}</h2><p>{vehicle ? 'Update the vehicle information in the Firestore inventory.' : 'Enter vehicle information to add it to the Firestore inventory.'}</p></div><Link className="wm-add-back" to="/admin/cars"><ArrowLeft size={15}/> Back to Manage Cars</Link></div>
    {success && <div className="wm-add-success" role="status"><CheckCircle2 size={18}/> Vehicle {vehicle ? 'updated' : 'added'}. Returning to Manage Cars…</div>}
    {error && <div className="wm-add-success" role="alert">{error}</div>}
    <form onSubmit={submit}>
      <section className="wm-add-section"><header><span>01</span><div><h3>Basic Information</h3><p>Required fields are marked with an asterisk.</p></div></header><div className="wm-add-grid">{renderFields(basicFields)}</div></section>
      <section className="wm-add-section"><header><span>02</span><div><h3>Vehicle Specifications</h3><p>Provide any technical details available.</p></div></header><div className="wm-add-grid">{renderFields(specificationFields)}</div></section>
      <section className="wm-add-section"><header><span>03</span><div><h3>Additional Information</h3><p>Optional pricing and vehicle measurements.</p></div></header><div className="wm-add-grid">{renderFields(additionalFields)}</div></section>
      <section className="wm-add-section"><header><span>04</span><div><h3>Images</h3><p>Use direct image URLs or select JPG, PNG, WebP, or GIF files up to 10 MB.</p></div></header><div className="wm-add-grid"><label className="wm-add-field"><span>Main Image URL</span><input type="url" value={values.imageUrl} onChange={(event) => setValue('imageUrl', event.target.value)} required={selectedFiles.length === 0} placeholder="https://example.com/vehicle.jpg"/></label><label className="wm-add-field"><span>Gallery Image URLs</span><textarea rows={3} value={values.gallery} onChange={(event) => { setValue('gallery', event.target.value); setGalleryPreviewErrors([]) }} placeholder="One URL per line or comma separated"/></label><label className="wm-add-field"><span>Select vehicle images</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={(event) => { handleFileSelection(event.target.files); event.target.value = '' }}/></label></div>{uploadProgress !== null && <p role="status">Uploading vehicle images: {uploadProgress}%</p>}<div className="wm-add-previews">{imageUrl ? <div className="wm-add-preview"><img src={imageUrl} alt="Main vehicle preview" onError={(event) => { event.currentTarget.style.display = 'none' }}/><span>Main image preview</span></div> : <div className="wm-add-preview-empty"><ImagePlus size={18}/>First selected image will be the main image</div>}{gallery.map((url) => <div className="wm-add-preview" key={url}><img src={url} alt="Gallery preview" onError={() => setGalleryPreviewErrors((current) => [...current, url])}/><button type="button" onClick={() => { setValue('gallery', galleryUrls.filter((item) => item !== url).join('\n')); setGalleryPreviewErrors((current) => current.filter((item) => item !== url)) }} aria-label="Remove gallery image"><X size={13}/></button><span>Gallery image</span></div>)}{selectedFiles.map((file, index) => <div className="wm-add-preview" key={`${file.name}-${file.lastModified}-${index}`}><img src={filePreviews[index]} alt={`Selected ${file.name} preview`}/><button type="button" onClick={() => setSelectedFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))} aria-label={`Remove ${file.name}`}><X size={13}/></button><span>{file.name}</span></div>)}</div></section>
      <section className="wm-add-section"><header><span>05</span><div><h3>Vehicle Options</h3><p>Add any features under their matching group.</p></div></header><div className="wm-add-option-grid">{optionGroups.map((group) => <div className="wm-add-option-group" key={group}><label htmlFor={`option-${group}`}>{group}</label><div className="wm-add-option-entry"><input id={`option-${group}`} value={optionDrafts[group]} onChange={(event) => setOptionDrafts((current) => ({ ...current, [group]: event.target.value }))} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addOption(group) } }} placeholder="Add an option"/><button type="button" onClick={() => addOption(group)} aria-label={`Add ${group} option`}><Plus size={15}/></button></div>{options[group].length > 0 && <ul>{options[group].map((item) => <li key={item}>{item}<button type="button" onClick={() => removeOption(group, item)} aria-label={`Remove ${item}`}><X size={13}/></button></li>)}</ul>}</div>)}</div></section>
      <div className="wm-add-actions"><Link to="/admin/cars">Cancel</Link><button type="submit" disabled={saving || success}>{saving ? 'Saving…' : vehicle ? 'Save Changes' : 'Add Vehicle'}</button></div>
    </form>
  </section>
}
