import { useEffect, useState, type KeyboardEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, CircleDot, Cog, Compass, Copy, Cpu, DoorOpen, Expand, Fuel, Gauge, Heart, Settings2, Share2, Truck, Users, X } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useFavorites } from '../../../hooks/useFavorites'
import InquiryForm from '../../../components/forms/InquiryForm'
import { getVehicleById, getVehicles } from '../../../services/vehicleService'
import type { Vehicle } from '../../../types/vehicle'
import './CarDetails.css'

const countries = ['Pakistan', 'United Arab Emirates', 'Kenya', 'Tanzania', 'Uganda', 'South Africa', 'New Zealand', 'Other']
const ports = ['Karachi', 'Port Qasim', 'Jebel Ali', 'Mombasa', 'Dar es Salaam', 'Auckland', 'Other']

export default function CarDetails({ vehicleOverride, relatedVehicles }: { vehicleOverride?: Vehicle | null; relatedVehicles?: Vehicle[] }) {
  const { id } = useParams()
  const { favoriteIds, toggleFavorite } = useFavorites()
  const [firestoreRecord, setFirestoreRecord] = useState<{ id: string; vehicle: Vehicle | null; vehicles: Vehicle[]; error: string } | null>(null)
  const loading = vehicleOverride === undefined && Boolean(id) && firestoreRecord?.id !== id
  const loadError = vehicleOverride === undefined && firestoreRecord?.id === id ? firestoreRecord?.error ?? '' : ''
  const vehicle = vehicleOverride !== undefined ? vehicleOverride : firestoreRecord?.id === id ? firestoreRecord?.vehicle ?? null : null
  const inventoryVehicles = relatedVehicles ?? (firestoreRecord?.id === id ? firestoreRecord?.vehicles ?? [] : [])
  const isFavorite = vehicle ? favoriteIds.includes(vehicle.id) : false
  const [selectedImage, setSelectedImage] = useState(0)
  const [lightbox, setLightbox] = useState(false)
  const [country, setCountry] = useState('')
  const [port, setPort] = useState('')
  const [shipment, setShipment] = useState('Container')
  const [freight, setFreight] = useState('Prepaid')
  const [inspection, setInspection] = useState('Yes')
  const [insurance, setInsurance] = useState('Yes')
  const [shareMessage, setShareMessage] = useState('')
  const images = vehicle ? [...new Set([vehicle.imageUrl, ...(vehicle.gallery ?? [])])] : []

  useEffect(() => {
    if (vehicleOverride !== undefined || !id) return
    let active = true
    Promise.all([getVehicleById(id), getVehicles()])
      .then(([loadedVehicle, loadedVehicles]) => {
        if (active) setFirestoreRecord({ id, vehicle: loadedVehicle, vehicles: loadedVehicles, error: '' })
      })
      .catch((error: unknown) => {
        if (active) setFirestoreRecord({ id, vehicle: null, vehicles: [], error: error instanceof Error ? error.message : 'Unable to load vehicle details from Firestore.' })
      })
    return () => { active = false }
  }, [id, vehicleOverride])

  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }) }, [id])
  useEffect(() => {
    if (!lightbox) return
    const onKeyDown = (event: KeyboardEvent | globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(false)
      if (event.key === 'ArrowRight') setSelectedImage((index) => (index + 1) % images.length)
      if (event.key === 'ArrowLeft') setSelectedImage((index) => (index - 1 + images.length) % images.length)
    }
    window.addEventListener('keydown', onKeyDown as EventListener)
    return () => window.removeEventListener('keydown', onKeyDown as EventListener)
  }, [lightbox, images.length])

  if (loading) return <main className="wm-detail-page wm-container"><div className="wm-detail-missing" role="status"><h1>Loading vehicle</h1><p>Reading vehicle details from the current inventory…</p></div></main>
  if (loadError) return <main className="wm-detail-page wm-container"><div className="wm-detail-missing" role="alert"><h1>Unable to load vehicle</h1><p>{loadError}</p><Link to="/used-cars"><ArrowLeft size={16}/> Back to Browse Vehicles</Link></div></main>
  if (!vehicle) return <main className="wm-detail-page wm-container"><div className="wm-detail-missing"><h1>Vehicle not found</h1><p>This vehicle may no longer be available in the current inventory.</p><Link to="/used-cars"><ArrowLeft size={16}/> Back to Browse Vehicles</Link></div></main>
  const copyVehicleLink = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard is unavailable')
      await navigator.clipboard.writeText(window.location.href)
      setShareMessage('Link copied')
    } catch {
      setShareMessage('Could not copy link. Copy the page address from your browser.')
    }
    window.setTimeout(() => setShareMessage(''), 3500)
  }
  const shareVehicle = async () => {
    const shareData = { title: vehicle.name, text: `View ${vehicle.name} from World Motor Company`, url: window.location.href }
    if (!navigator.share) return
    try {
      await navigator.share(shareData)
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError') return
      await copyVehicleLink()
    }
  }
  const vehicleInquiryDetails = [
    `Vehicle: ${vehicle.name}`,
    `Make / Model: ${vehicle.make} ${vehicle.model}`,
    `Year: ${vehicle.year}`,
    `Availability: ${vehicle.availability || 'Available'}`,
    `Price: USD ${vehicle.priceUsd.toLocaleString()}`,
    `Mileage: ${vehicle.mileageKm.toLocaleString()} km`,
    vehicle.fuel && `Fuel: ${vehicle.fuel}`,
    vehicle.transmission && `Transmission: ${vehicle.transmission}`,
    vehicle.bodyType && `Body type: ${vehicle.bodyType}`,
    vehicle.stockId && `Stock ID: ${vehicle.stockId}`,
    vehicle.modelCode && `Model code: ${vehicle.modelCode}`,
    vehicle.inventoryLocation && `Location: ${vehicle.inventoryLocation}`,
    vehicle.engineCc && `Engine: ${vehicle.engineCc.toLocaleString()} cc`,
    vehicle.drive && `Drive: ${vehicle.drive}`,
    vehicle.steering && `Steering: ${vehicle.steering}`,
  ].filter((line): line is string => Boolean(line)).join('\n')
  const inquiryText = `Hello World Motor Company,\n\nI am interested in this vehicle:\n\n${vehicleInquiryDetails}\n\nDestination country: ${country || 'Not selected'}\nDestination port: ${port || 'Not selected'}\nShipment method: ${shipment}\nFreight: ${freight}\nInspection: ${inspection}\nInsurance: ${insurance}\n\nPlease contact me with details.`
  const inquiryBody = encodeURIComponent(inquiryText)
  const emailHref = `mailto:worldmotorcom@gmail.com?subject=${encodeURIComponent(`Vehicle inquiry: ${vehicle.name}${vehicle.stockId ? ` (${vehicle.stockId})` : ''}`)}&body=${inquiryBody}`
  const specs = [
    { label: 'Mileage', value: `${vehicle.mileageKm.toLocaleString()} km`, Icon: Gauge }, { label: 'Model code', value: vehicle.modelCode, Icon: CircleDot },
    { label: 'Transmission', value: vehicle.transmission, Icon: Settings2 }, { label: 'Fuel type', value: vehicle.fuel, Icon: Fuel },
    { label: 'Drive', value: vehicle.drive, Icon: Truck }, { label: 'Steering', value: vehicle.steering, Icon: Compass },
    { label: 'Engine', value: vehicle.engineCc ? `${vehicle.engineCc.toLocaleString()} cc` : undefined, Icon: Cog }, { label: 'Doors', value: vehicle.doors?.toString(), Icon: DoorOpen },
    { label: 'Seating', value: vehicle.seating?.toString(), Icon: Users }, { label: 'Engine code', value: vehicle.engineCode, Icon: Cpu },
  ]
  const related = inventoryVehicles.filter((item) => item.id !== vehicle.id && (item.bodyType === vehicle.bodyType || item.make === vehicle.make)).slice(0, 3)
  const moveImage = (direction: number) => setSelectedImage((index) => (index + direction + images.length) % images.length)

  return <main className="wm-detail-page wm-container">
    <nav className="wm-detail-crumb" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/used-cars">Used cars</Link><span>/</span><span>{vehicle.make}</span><span>/</span><span>{vehicle.model}</span>{vehicle.stockId && <><span>/</span><span>{vehicle.stockId}</span></>}</nav>
    <Link className="wm-detail-back" to="/used-cars"><ArrowLeft size={15}/> Back to browse vehicles</Link>
    <header className="wm-detail-page-heading"><div><span className="wm-kicker">{vehicle.year} · {vehicle.make} · {vehicle.bodyType}</span><h1>{vehicle.name}</h1><span className={`wm-detail-availability is-${(vehicle.availability || 'Available').toLowerCase()}`}>{vehicle.availability || 'Available'}</span><span className={`wm-detail-availability is-${(vehicle.availability || 'Available').toLowerCase()}`}>{vehicle.availability || 'Available'}</span><p>{vehicle.modelCode && `${vehicle.modelCode} · `}{vehicle.inventoryLocation || 'Japan'}{vehicle.stockId && ` · Stock ${vehicle.stockId}`}</p></div><div className="wm-detail-share-actions"><button className={`wm-detail-favorite ${isFavorite ? 'is-favorite' : ''}`} onClick={() => toggleFavorite(vehicle.id)} aria-label={isFavorite ? `Remove ${vehicle.name} from favorites` : `Add ${vehicle.name} to favorites`} aria-pressed={isFavorite}><Heart size={16} fill={isFavorite ? 'currentColor' : 'none'}/>{isFavorite ? 'Saved' : 'Save'}</button><button className="wm-detail-share" onClick={shareVehicle}><Share2 size={16}/> Share</button><button className="wm-detail-share" onClick={copyVehicleLink}><Copy size={15}/> Copy link</button></div>{shareMessage && <span className="wm-share-message" role="status" aria-live="polite">{shareMessage}</span>}</header>
    <div className="wm-detail-layout"><section className="wm-detail-gallery" aria-label="Vehicle photos"><div className="wm-detail-photo"><img src={images[selectedImage]} alt={`${vehicle.name}, photo ${selectedImage + 1}`} onClick={() => setLightbox(true)}/><button className="wm-gallery-expand" onClick={() => setLightbox(true)} aria-label="View image full screen"><Expand size={17}/></button>{images.length > 1 && <><button className="wm-gallery-arrow previous" onClick={() => moveImage(-1)} aria-label="Previous photo"><ChevronLeft/></button><button className="wm-gallery-arrow next" onClick={() => moveImage(1)} aria-label="Next photo"><ChevronRight/></button></>}<span className="wm-gallery-count">{selectedImage + 1} / {images.length}</span></div><div className="wm-additional-head"><strong>Additional photos</strong><button onClick={() => setLightbox(true)}>View all photos <Expand size={14}/></button></div><div className="wm-detail-thumbnails">{images.map((image, index) => <button className={selectedImage === index ? 'active' : ''} key={`${image}-${index}`} onClick={() => setSelectedImage(index)} aria-label={`Show photo ${index + 1}`} aria-pressed={selectedImage === index}><img src={image} alt=""/></button>)}</div><p className="wm-detail-image-note">Vehicle images provided by World Motor Company.</p></section>
      <aside className="wm-detail-summary"><div className="wm-detail-stockline">{vehicle.stockId && <span>Stock ID <strong>{vehicle.stockId}</strong></span>}<span className="wm-detail-status"><i/> Sample vehicle</span></div><p className="wm-detail-price-label">Vehicle price</p><strong className="wm-detail-price"><small>USD</small> {vehicle.priceUsd.toLocaleString()}</strong><a className="wm-detail-quote" href={emailHref}>Via Email <ArrowRight size={16}/></a><a className="wm-detail-whatsapp" href={`https://wa.me/819060166223?text=${inquiryBody}`} target="_blank" rel="noreferrer">WhatsApp <ArrowRight size={16}/></a><h2 className="wm-shipping-title">Request a quote</h2><div className="wm-shipping-fields"><label>Destination country<select value={country} onChange={(event) => setCountry(event.target.value)}><option value="">Select country</option>{countries.map((item) => <option key={item}>{item}</option>)}</select></label><label>Destination port<select value={port} onChange={(event) => setPort(event.target.value)}><option value="">Select port</option>{ports.map((item) => <option key={item}>{item}</option>)}</select></label><label>Shipment method<select value={shipment} onChange={(event) => setShipment(event.target.value)}><option>Container</option><option>RoRo</option></select></label><div className="wm-shipping-choice"><label>Freight<select value={freight} onChange={(event) => setFreight(event.target.value)}><option>Prepaid</option><option>Collect</option></select></label><label>Inspection<select value={inspection} onChange={(event) => setInspection(event.target.value)}><option>Yes</option><option>No</option></select></label><label>Insurance<select value={insurance} onChange={(event) => setInsurance(event.target.value)}><option>Yes</option><option>No</option></select></label></div></div><a className="wm-detail-quote" href="#vehicle-inquiry">Send quote request <ArrowRight size={16}/></a><div id="vehicle-inquiry"><InquiryForm vehicle={vehicle} initialMessage={inquiryText}/></div></aside>
    </div>
    <section className="wm-detail-section"><div className="wm-detail-section-heading"><span className="wm-kicker">VEHICLE INFORMATION</span><h2>Vehicle details</h2></div><dl className="wm-detail-meta">{[['Make', vehicle.make], ['Model', vehicle.model], ['Year', String(vehicle.year)], ['Body color', vehicle.bodyColor], ['Body type', vehicle.bodyType], ['Doors', vehicle.doors?.toString()], ['Seats', vehicle.seating?.toString()], ['Stock ID', vehicle.stockId], ['Inventory location', vehicle.inventoryLocation]].filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>
    {(vehicle.dimensions || vehicle.volumeM3 || vehicle.vehicleWeightKg || vehicle.grossVehicleWeightKg || vehicle.maxLoadingCapacityKg) && <section className="wm-detail-section"><div className="wm-detail-section-heading"><span className="wm-kicker">TECHNICAL DATA</span><h2>Vehicle specifications</h2></div><dl className="wm-detail-meta">{[['Dimensions', vehicle.dimensions], ['M3', vehicle.volumeM3?.toString()], ['Vehicle weight', vehicle.vehicleWeightKg ? `${vehicle.vehicleWeightKg.toLocaleString()} kg` : undefined], ['Gross vehicle weight', vehicle.grossVehicleWeightKg ? `${vehicle.grossVehicleWeightKg.toLocaleString()} kg` : undefined], ['Maximum loading capacity', vehicle.maxLoadingCapacityKg ? `${vehicle.maxLoadingCapacityKg.toLocaleString()} kg` : undefined]].filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>}
    <section className="wm-detail-section"><div className="wm-detail-section-heading"><span className="wm-kicker">VEHICLE INFORMATION</span><h2>Summary</h2></div><div className="wm-detail-spec-grid">{specs.filter(({ value }) => value).map(({ label, value, Icon }) => <div key={label}><Icon size={18}/><span>{label}</span><strong>{value}</strong></div>)}</div></section>
    {vehicle.options && Object.entries(vehicle.options).some(([, options]) => options?.length) && <section className="wm-detail-section"><div className="wm-detail-section-heading"><span className="wm-kicker">EQUIPMENT</span><h2>Car options</h2></div><div className="wm-detail-options">{Object.entries(vehicle.options).filter(([, options]) => options?.length).map(([group, options]) => <div key={group}><h3>{group}</h3><ul>{options?.map((option) => <li key={option}><Check size={15}/>{option}</li>)}</ul></div>)}</div></section>}
    
    {related.length > 0 && <section className="wm-detail-related"><div className="wm-detail-section-heading"><span className="wm-kicker">MORE TO EXPLORE</span><h2>Related vehicles</h2></div><div className="wm-detail-related-grid">{related.map((item) => <Link to={`/used-cars/${item.id}`} key={item.id}><img src={item.imageUrl} alt={item.name}/><span>{item.year} · {item.make}</span><strong>{item.name}</strong><small>USD {item.priceUsd.toLocaleString()} <ArrowRight size={14}/></small></Link>)}</div></section>}
    {lightbox && <div className="wm-detail-lightbox" role="dialog" aria-modal="true" aria-label="Vehicle image viewer" onClick={(event) => { if (event.target === event.currentTarget) setLightbox(false) }}><button className="wm-lightbox-close" onClick={() => setLightbox(false)} aria-label="Close image viewer"><X/></button><button className="wm-lightbox-arrow previous" onClick={() => moveImage(-1)} aria-label="Previous photo"><ChevronLeft/></button><img src={images[selectedImage]} alt={`${vehicle.name}, photo ${selectedImage + 1}`}/><button className="wm-lightbox-arrow next" onClick={() => moveImage(1)} aria-label="Next photo"><ChevronRight/></button><span>{selectedImage + 1} / {images.length}</span></div>}
  </main>
}
