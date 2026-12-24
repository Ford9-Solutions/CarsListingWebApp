import { useEffect, useState } from 'react'
import { ArrowRight, Gauge, Fuel, CalendarDays, Ship, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import VehicleSearchPanel from '../../../components/search/VehicleSearchPanel'
import VehicleCriteriaSheet from '../../../components/search/VehicleCriteriaSheet'
import { vehicleMakes, type SearchField } from '../../../data/searchOptions'
import { getVehicles } from '../../../services/vehicleService'
import type { Vehicle } from '../../../types/vehicle'
import './Home.css'

export default function Home() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [inventoryState, setInventoryState] = useState<'loading' | 'ready' | 'error'>('loading')
  useEffect(() => { let active = true; getVehicles().then((items) => { if (active) { setVehicles(items); setInventoryState('ready') } }).catch(() => { if (active) setInventoryState('error') }); return () => { active = false } }, [])
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')
  const [body, setBody] = useState('')
  const [priceFrom, setPriceFrom] = useState('')
  const [priceTo, setPriceTo] = useState('')
  const [yearFrom, setYearFrom] = useState('')
  const [yearTo, setYearTo] = useState('')
  const [mileageFrom, setMileageFrom] = useState('')
  const [mileageTo, setMileageTo] = useState('')
  const [openField, setOpenField] = useState<SearchField | null>(null)
  const criteria: Record<SearchField, string> = {
    makeModel: [make, model].filter(Boolean).join(' · '),
    bodyType: body,
    price: priceFrom || priceTo ? `USD ${priceFrom || 'Any'} – ${priceTo || 'Any'}` : '',
    year: yearFrom || yearTo ? `${yearFrom || 'Any'} – ${yearTo || 'Any'}` : '',
    mileage: mileageFrom || mileageTo ? `${mileageFrom || 'Any'} – ${mileageTo || 'Any'} km` : '',
  }
  const clearField = (field: SearchField) => {
    if (field === 'makeModel') { setMake(''); setModel('') }
    if (field === 'bodyType') setBody('')
    if (field === 'price') { setPriceFrom(''); setPriceTo('') }
    if (field === 'year') { setYearFrom(''); setYearTo('') }
    if (field === 'mileage') { setMileageFrom(''); setMileageTo('') }
  }
  const searchInventory = () => {
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (make) params.set('make', make)
    if (model) params.set('model', model)
    if (body) params.set('body', body)
    if (priceFrom) params.set('priceFrom', priceFrom)
    if (priceTo) params.set('priceTo', priceTo)
    if (yearFrom) params.set('yearFrom', yearFrom)
    if (yearTo) params.set('yearTo', yearTo)
    if (mileageFrom) params.set('mileageFrom', mileageFrom)
    if (mileageTo) params.set('mileageTo', mileageTo)
    navigate(`/used-cars${params.size ? `?${params}` : ''}`)
  }

  return <>
    <main id="home">
      <section className="wm-hero"><div className="wm-container"><div className="wm-hero-copy"><span className="wm-kicker">JAPANESE VEHICLES · GLOBAL DELIVERY</span><h1>From Japan,<br/><em>to your next road.</em></h1><p>Find quality Japanese used cars and trucks with a trusted export partner, serving customers worldwide since 2012.</p><div className="wm-hero-actions"><Link className="wm-button" to="/used-cars">Explore vehicles <ArrowRight size={17}/></Link><a className="wm-quiet-link" href="#about">Get to know us</a></div><div className="wm-trust"><span><ShieldCheck size={17}/> Export support</span><span><Ship size={17}/> Worldwide shipping</span></div></div></div></section>
      <section className="wm-home-search"><div className="wm-container"><VehicleSearchPanel values={criteria} keyword={query} make={make} model={model} onKeywordChange={setQuery} onMakeChange={(value) => { setMake(value); setModel('') }} onOpenField={setOpenField} onClear={clearField} onSubmit={searchInventory} /></div></section>
      {openField && <VehicleCriteriaSheet field={openField} make={make} model={model} bodyType={body} priceFrom={priceFrom} priceTo={priceTo} yearFrom={yearFrom} yearTo={yearTo} mileageFrom={mileageFrom} mileageTo={mileageTo} onFieldChange={setOpenField} onMakeChange={(value) => { setMake(value); setModel('') }} onModelChange={setModel} onBodyTypeChange={setBody} onPriceFromChange={setPriceFrom} onPriceToChange={setPriceTo} onYearFromChange={setYearFrom} onYearToChange={setYearTo} onMileageFromChange={setMileageFrom} onMileageToChange={setMileageTo} onSearch={searchInventory} />}
      <section className="wm-intro" id="about"><div className="wm-container wm-intro-grid"><div><span className="wm-kicker">WORLD MOTOR COMPANY LTD</span><h2>Your connection to<br/>Japanese motoring.</h2></div><div className="wm-intro-copy"><p>Based in Saitama, Japan, World Motor Company Ltd exports used cars and trucks to customers around the world. Our team has helped buyers source vehicles from Japan since 2012.</p><a className="wm-text-link" href="#contact">Talk with our team <ArrowRight size={16}/></a></div></div></section>
      <section className="wm-stock" id="vehicles"><div className="wm-container"><div className="wm-section-head"><div><span className="wm-kicker">A LOOK AT OUR RANGE</span><h2>Find your next vehicle</h2><p>Browse our current selection of vehicles.</p></div><Link className="wm-text-link" to="/used-cars">View all vehicles <ArrowRight size={16}/></Link></div>{inventoryState === 'loading' ? <p role="status">Loading current inventory…</p> : inventoryState === 'error' ? <p role="alert">Unable to load current inventory right now.</p> : vehicles.length ? <div className="wm-cards">{vehicles.slice(0, 3).map((car) => <article className="wm-card" key={car.id}><Link className="wm-card-image" to={`/used-cars/${car.id}`}><img src={car.imageUrl} alt={car.name}/>{car.label && <span>{car.label}</span>}</Link><div className="wm-card-body"><span className="wm-card-year">{car.year} MODEL</span><h3>{car.name}</h3><div className="wm-specs"><span><Gauge size={15}/>{car.mileageKm.toLocaleString()} km</span><span><Fuel size={15}/>{car.fuel}</span><span><CalendarDays size={15}/>{car.year}</span></div><div className="wm-card-bottom"><strong>USD {car.priceUsd.toLocaleString()}</strong><Link to={`/used-cars/${car.id}`} aria-label={`View ${car.name}`}><ArrowRight size={17}/></Link></div></div></article>)}</div> : <p>No vehicles are currently available. Please check back soon.</p>}</div></section>
      <section className="wm-brands" id="brands"><div className="wm-container"><div className="wm-section-head"><div><span className="wm-kicker">POPULAR MAKES</span><h2>Browse by brand</h2></div><Link className="wm-text-link" to="/used-cars">Explore inventory <ArrowRight size={16}/></Link></div><div className="wm-brand-grid">{vehicleMakes.map((brand, index) => <Link to={`/used-cars?make=${encodeURIComponent(brand)}`} key={brand}><span>{String(index + 1).padStart(2, '0')}</span><strong>{brand}</strong><ArrowRight size={17}/></Link>)}</div></div></section>
      <section className="wm-contact-cta"><div className="wm-container"><div><span className="wm-kicker">HERE TO HELP</span><h2>Looking for a specific vehicle?</h2><p>Tell us what you need. Our Japan based team can help with your enquiry.</p></div><a className="wm-button wm-button-light" href="mailto:worldmotorcom@gmail.com">Contact our team <ArrowRight size={17}/></a></div></section>
    </main>
  </>
}
