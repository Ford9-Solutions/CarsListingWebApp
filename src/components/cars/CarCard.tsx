import { useState } from 'react'
import { ArrowRight, CarFront, CircleDot, Cog, Compass, Cpu, DoorOpen, Fuel, Gauge, Heart, Settings2, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useFavorites } from '../../hooks/useFavorites'
import type { Vehicle } from '../../types/vehicle'

export default function CarCard({ car }: { car: Vehicle }) {
  const photos = (car.gallery?.length ? car.gallery : [car.imageUrl]).slice(0, 4)
  const [photo, setPhoto] = useState(car.imageUrl)
  const { favoriteIds, toggleFavorite } = useFavorites()
  const favorite = favoriteIds.includes(car.id)
  const inquiryDetails = [
    `Vehicle: ${car.name}`,
    `Make / model: ${car.make} ${car.model}`,
    `Year: ${car.year}`,
    `Availability: ${car.availability || 'Available'}`,
    `Vehicle price: USD ${car.priceUsd.toLocaleString()}`,
    `Mileage: ${car.mileageKm.toLocaleString()} km`,
    `Fuel: ${car.fuel}`,
    car.transmission && `Transmission: ${car.transmission}`,
    `Body type: ${car.bodyType}`,
    car.stockId && `Stock ID: ${car.stockId}`,
    car.modelCode && `Model code: ${car.modelCode}`,
    car.inventoryLocation && `Inventory location: ${car.inventoryLocation}`,
  ].filter((line): line is string => Boolean(line)).join('\n')
  const inquiryMessage = `Hello World Motor Company, I am interested in this vehicle:\n\n${inquiryDetails}\n\nPlease send me more information.`
  const inquirySubject = encodeURIComponent(`Vehicle inquiry: ${car.name}${car.stockId ? ` (${car.stockId})` : ''}`)
  const inquiryBody = encodeURIComponent(inquiryMessage)

  return <article className="wm-listing-card">
    <div className="wm-listing-gallery">
      <Link className="wm-listing-image" to={`/used-cars/${car.id}`}><img src={photo} alt={car.name}/></Link>
      <div className="wm-listing-thumbs" aria-label={`${car.name} photos`}>
        {photos.map((image, index) => <button className={photo === image ? 'active' : ''} type="button" key={`${image}-${index}`} onClick={() => setPhoto(image)} aria-label={`Show ${car.name} photo ${index + 1}`} aria-pressed={photo === image}><img src={image} alt=""/></button>)}
        <Link className="wm-thumb-more" to={`/used-cars/${car.id}`}>More</Link>
      </div>
    </div>
    <div className="wm-listing-main">
      <div className="wm-listing-topline">
        <span className="wm-listing-eyebrow">{car.year} model <i/> {car.make}</span>
        <button className={`wm-favorite ${favorite ? 'is-favorite' : ''}`} onClick={() => toggleFavorite(car.id)} aria-label={favorite ? `Remove ${car.name} from favourites` : `Save ${car.name} to favourites`} aria-pressed={favorite}><Heart size={15} fill={favorite ? 'currentColor' : 'none'}/> {favorite ? 'Saved' : 'Add to favorites'}</button>
      </div>
      <div className="wm-listing-info">
        <h3><Link to={`/used-cars/${car.id}`}>{car.name}</Link></h3>
        <div className="wm-listing-specs">
          <span><Gauge size={14}/><strong>{car.mileageKm.toLocaleString()} km</strong><small>Mileage</small></span>
          <span><CarFront size={14}/><strong>{car.modelCode || '—'}</strong><small>Model code</small></span>
          <span><Settings2 size={14}/><strong>{car.transmission || '—'}</strong><small>Transmission</small></span>
          <span><Fuel size={14}/><strong>{car.fuel.toUpperCase()}</strong><small>Fuel type</small></span>
          <span><CircleDot size={14}/><strong>{car.drive || '—'}</strong><small>Drive</small></span>
          <span><Compass size={14}/><strong>{car.steering || '—'}</strong><small>Steering</small></span>
          <span><Cog size={14}/><strong>{car.engineCc ? `${car.engineCc.toLocaleString()} cc` : '—'}</strong><small>Engine</small></span>
          <span><DoorOpen size={14}/><strong>{car.doors ?? '—'}</strong><small>Doors</small></span>
          <span><Users size={14}/><strong>{car.seating ?? '—'}</strong><small>Seating</small></span>
          <span><Cpu size={14}/><strong>{car.engineCode || '—'}</strong><small>Engine code</small></span>
        </div>
        <dl className="wm-listing-meta">
          <div><dt>Registration</dt><dd>{car.registration || '—'}</dd></div>
          <div><dt>Body type</dt><dd>{car.bodyType}</dd></div>
          <div><dt>Stock ID</dt><dd>{car.stockId || '—'}</dd></div>
          <div><dt>Manufacture</dt><dd>{car.manufacture || car.year}</dd></div>
          <div><dt>Body color</dt><dd>{car.bodyColor || '—'}</dd></div>
          <div><dt>Inventory location</dt><dd>{car.inventoryLocation || '—'}</dd></div>
        </dl>
      </div>
    </div>
    <aside className="wm-listing-price">
      <span>Vehicle price</span>
      <strong><small>USD</small> {car.priceUsd.toLocaleString()}</strong>
      <div className="wm-listing-total"><small>Total price</small><b>{car.totalPrice ? `$USD ${car.totalPrice.toLocaleString()}` : 'Ask'}</b></div>
      <a className="wm-estimate-link" href={`mailto:worldmotorcom@gmail.com?subject=${encodeURIComponent(`Price estimate: ${car.name}`)}`}>Get an estimate</a>
      <a className="wm-listing-contact" href={`mailto:worldmotorcom@gmail.com?subject=${inquirySubject}&body=${inquiryBody}`}>Via Email <ArrowRight size={14}/></a>
      <a className="wm-listing-whatsapp" href={`https://wa.me/819060166223?text=${inquiryBody}`} target="_blank" rel="noreferrer">WhatsApp <ArrowRight size={14}/></a>
      <Link className="wm-listing-more" to={`/used-cars/${car.id}`}>More details <ArrowRight size={14}/></Link>
    </aside>
  </article>
}
