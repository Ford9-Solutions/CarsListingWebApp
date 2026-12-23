import { useMemo, useState, type FormEvent } from 'react'
import { ArrowDownWideNarrow, ArrowRight, CarFront, ChevronDown, ChevronRight, CircleDot, Cog, Compass, Cpu, DoorOpen, Fuel, Gauge, Heart, Search, Settings2, SlidersHorizontal, Users, X } from 'lucide-react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { vehicleBodyTypes, vehicleMakeLogoSlugs, vehicleMakes } from '../../../data/searchOptions'
import { vehicles } from '../../../data/vehicles'
import './Cars.css'

const FavoriteKey = 'wm-favorite-vehicles'
const getSaved = () => { try { return JSON.parse(localStorage.getItem(FavoriteKey) || '[]') as string[] } catch { return [] } }
const val = (params: URLSearchParams, key: string) => params.get(key) || ''
const listParam = (params: URLSearchParams, pluralKey: string, singularKey: string) => {
  const values = (params.get(pluralKey) || '').split(',').map((item) => item.trim()).filter(Boolean)
  const singular = params.get(singularKey)?.trim()
  return [...new Set(values.length ? values : singular ? [singular] : [])]
}

export default function Cars() {
  const { search } = useLocation()
  return <CarsPage key={search} />
}

function CarsPage() {
  const [params, setParams] = useSearchParams()
  const [keyword, setKeyword] = useState(val(params, 'q'))
  const [makes, setMakes] = useState<string[]>(() => listParam(params, 'makes', 'make'))
  const [model, setModel] = useState(val(params, 'model'))
  const [bodies, setBodies] = useState<string[]>(() => listParam(params, 'bodies', 'body'))
  const [priceFrom, setPriceFrom] = useState(val(params, 'priceFrom'))
  const [priceTo, setPriceTo] = useState(val(params, 'priceTo'))
  const [yearFrom, setYearFrom] = useState(val(params, 'yearFrom'))
  const [yearTo, setYearTo] = useState(val(params, 'yearTo'))
  const [mileageFrom, setMileageFrom] = useState(val(params, 'mileageFrom'))
  const [mileageTo, setMileageTo] = useState(val(params, 'mileageTo'))
  const [fuel, setFuel] = useState(val(params, 'fuel'))
  const [transmission, setTransmission] = useState(val(params, 'transmission'))
  const [sort, setSort] = useState('latest')
  const [pageSize, setPageSize] = useState(12)
  const [page, setPage] = useState(1)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [favorites, setFavorites] = useState<string[]>(getSaved)

  const results = useMemo(() => vehicles.filter((car) => {
    const q = keyword.trim().toLowerCase()
    return (!q || `${car.name} ${car.make} ${car.model} ${car.stockId || ''}`.toLowerCase().includes(q))
      && (!makes.length || makes.some((item) => car.make.toLowerCase() === item.toLowerCase()))
      && (!model || car.model.toLowerCase().includes(model.toLowerCase()))
      && (!bodies.length || bodies.some((item) => car.bodyType.toLowerCase() === item.toLowerCase()))
      && (!priceFrom || car.priceUsd >= Number(priceFrom)) && (!priceTo || car.priceUsd <= Number(priceTo))
      && (!yearFrom || car.year >= Number(yearFrom)) && (!yearTo || car.year <= Number(yearTo))
      && (!mileageFrom || car.mileageKm >= Number(mileageFrom)) && (!mileageTo || car.mileageKm <= Number(mileageTo))
      && (!fuel || car.fuel.toLowerCase() === fuel.toLowerCase())
      && (!transmission || car.transmission?.toLowerCase() === transmission.toLowerCase())
  }).sort((a, b) => {
    if (sort === 'price-low') return a.priceUsd - b.priceUsd
    if (sort === 'price-high') return b.priceUsd - a.priceUsd
    if (sort === 'mileage') return a.mileageKm - b.mileageKm
    // Fixtures have no added date, so latest uses the requested year-descending fallback.
    return b.year - a.year || a.name.localeCompare(b.name)
  }), [keyword, makes, model, bodies, priceFrom, priceTo, yearFrom, yearTo, mileageFrom, mileageTo, fuel, transmission, sort])

  const appliedCount = [keyword, model, priceFrom, priceTo, yearFrom, yearTo, mileageFrom, mileageTo, fuel, transmission].filter(Boolean).length + makes.length + bodies.length
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize))
  const pageResults = results.slice((page - 1) * pageSize, page * pageSize)
  const updateUrl = (event: FormEvent) => {
    event.preventDefault()
    const next = new URLSearchParams()
    const values: Record<string, string> = { q: keyword.trim(), makes: makes.join(','), model: model.trim(), bodies: bodies.join(','), priceFrom, priceTo, yearFrom, yearTo, mileageFrom, mileageTo, fuel, transmission }
    Object.entries(values).forEach(([key, value]) => { if (value) next.set(key, value) })
    setParams(next)
    setPage(1)
    setFiltersOpen(false)
  }
  const clear = () => {
    setKeyword(''); setMakes([]); setModel(''); setBodies([]); setPriceFrom(''); setPriceTo(''); setYearFrom(''); setYearTo(''); setMileageFrom(''); setMileageTo(''); setFuel(''); setTransmission(''); setSort('latest'); setPage(1)
    setParams(new URLSearchParams())
  }
  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id]
    setFavorites(next); localStorage.setItem(FavoriteKey, JSON.stringify(next))
  }
  const fuelOptions = [...new Set(vehicles.map((vehicle) => vehicle.fuel).filter(Boolean))]
  const transmissionOptions = [...new Set(vehicles.map((vehicle) => vehicle.transmission).filter((item): item is string => Boolean(item)))]
  const availableMakes = vehicleMakes
  const priceBands: { label: string; min: number; max?: number }[] = [{ label: 'Under USD 15,000', min: 0, max: 15000 }, { label: 'USD 15,000 – 20,000', min: 15000, max: 20000 }, { label: 'USD 20,000 and up', min: 20000 }]
  const toggleMulti = (key: 'make' | 'body', value: string) => {
    const current = key === 'make' ? makes : bodies
    const nextValues = current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
    if (key === 'make') { setMakes(nextValues); setModel('') } else setBodies(nextValues)
    setPage(1)
  }
  const setPriceBand = (min: number, max?: number) => {
    const active = priceFrom === String(min) && priceTo === (max ? String(max) : '')
    setPriceFrom(active ? '' : String(min)); setPriceTo(active || !max ? '' : String(max))
    setPage(1)
  }

  const removeMake = (value: string) => {
    const next = new URLSearchParams(params)
    const remaining = makes.filter((item) => item !== value)
    next.delete('make')
    if (remaining.length) next.set('makes', remaining.join(','))
    else next.delete('makes')
    setParams(next)
    setPage(1)
  }
  const removeBody = (value: string) => {
    const next = new URLSearchParams(params)
    const remaining = bodies.filter((item) => item !== value)
    next.delete('body')
    if (remaining.length) next.set('bodies', remaining.join(','))
    else next.delete('bodies')
    setParams(next)
    setPage(1)
  }
  const removeQueryParams = (...keys: string[]) => {
    const next = new URLSearchParams(params)
    keys.forEach((key) => next.delete(key))
    setParams(next)
    setPage(1)
  }

  return <main className="wm-cars-page">
    <section className="wm-cars-banner"><div className="wm-container"><nav className="wm-cars-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link><ChevronRight size={14}/><span>Browse vehicles</span></nav><div className="wm-browse-page-heading"><div><h1>Browse vehicles</h1><p>Explore our selection of cars and trucks from Japan.</p></div><span className="wm-browse-heading-note">World Motor Company <i/> Japan</span></div></div></section>
    <div className="wm-container wm-cars-main">
      <div className="wm-cars-intro"><button className="wm-mobile-filter-trigger" onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={17}/> Filters {appliedCount > 0 && <b>{appliedCount}</b>}<ChevronDown size={16}/></button></div>
      <form className={`wm-browse-filter ${filtersOpen ? 'is-open' : ''}`} onSubmit={updateUrl}>
        <label className="wm-browse-keyword"><span>Stock ID or keywords</span><div><Search size={17}/><input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Search by make, model or stock ID"/><button type="submit" aria-label="Search"><ArrowRight size={17}/></button></div></label>
        <div className="wm-multi-filter"><span>Make</span><details><summary><span>{makes.length ? makes.join(', ') : 'All makes'}</span><ChevronDown size={15}/></summary><div className="wm-multi-options">{vehicleMakes.map((item) => <label key={item}><input type="checkbox" checked={makes.includes(item)} onChange={() => toggleMulti('make', item)}/><span>{item}</span></label>)}</div></details></div>
        <label><span>Model</span><input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Any model"/></label>
        <div className="wm-multi-filter"><span>Body type</span><details><summary><span>{bodies.length ? bodies.join(', ') : 'All body types'}</span><ChevronDown size={15}/></summary><div className="wm-multi-options">{vehicleBodyTypes.map((item) => <label key={item}><input type="checkbox" checked={bodies.includes(item)} onChange={() => toggleMulti('body', item)}/><span>{item}</span></label>)}</div></details></div>
        <label><span>Fuel type</span><select value={fuel} onChange={(e) => setFuel(e.target.value)}><option value="">All fuel types</option>{fuelOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
        <fieldset className="wm-range-field"><legend>Price range (USD)</legend><input aria-label="Minimum price in USD" type="number" min="0" value={priceFrom} onChange={(e) => setPriceFrom(e.target.value)} placeholder="From"/><span>to</span><input aria-label="Maximum price in USD" type="number" min="0" value={priceTo} onChange={(e) => setPriceTo(e.target.value)} placeholder="Up to"/></fieldset>
        <fieldset className="wm-range-field"><legend>Year range</legend><input aria-label="Year from" type="number" min="1900" value={yearFrom} onChange={(e) => setYearFrom(e.target.value)} placeholder="From"/><span>to</span><input aria-label="Year to" type="number" min="1900" value={yearTo} onChange={(e) => setYearTo(e.target.value)} placeholder="Up to"/></fieldset>
        <fieldset className="wm-range-field"><legend>Mileage range (km)</legend><input aria-label="Minimum mileage in kilometres" type="number" min="0" value={mileageFrom} onChange={(e) => setMileageFrom(e.target.value)} placeholder="From"/><span>to</span><input aria-label="Maximum mileage in kilometres" type="number" min="0" value={mileageTo} onChange={(e) => setMileageTo(e.target.value)} placeholder="Up to"/></fieldset>
        <label><span>Transmission</span><select value={transmission} onChange={(e) => setTransmission(e.target.value)} disabled={!transmissionOptions.length}><option value="">{transmissionOptions.length ? 'All transmissions' : 'Not in sample data'}</option>{transmissionOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
        <div className="wm-filter-actions"><button className="wm-button" type="submit">Apply filters <ArrowRight size={16}/></button><button type="button" className="wm-reset-filters" onClick={clear}><X size={15}/> Reset filters</button></div>
        {!transmissionOptions.length && <p className="wm-filter-data-note">Transmission details are not available in the current sample inventory.</p>}
      </form>
      <div className="wm-browse-layout"><aside className="wm-browse-sidebar" aria-label="Browse vehicle filters">
        <section className="wm-sidebar-group"><h3>Browse by car brand</h3>{availableMakes.map((item) => { const logo = vehicleMakeLogoSlugs[item] ?? item.toLowerCase().replace(/[^a-z]/g, ''); const count = vehicles.filter((car) => car.make === item).length; return <button className={makes.includes(item) ? 'active' : ''} key={item} onClick={() => toggleMulti('make', item)}><span className="wm-sidebar-make-logo"><img src={`https://cdn.simpleicons.org/${logo}`} alt="" onError={(e) => { e.currentTarget.style.display = 'none' }}/><b>{item.slice(0, 1)}</b></span><span><strong>{item}</strong><small>{count} {count === 1 ? 'vehicle' : 'vehicles'}</small></span></button> })}</section>
        <section className="wm-sidebar-group"><h3>Browse by vehicle price</h3>{priceBands.map((band) => { const count = vehicles.filter((car) => car.priceUsd >= band.min && (band.max === undefined || car.priceUsd < band.max)).length; const active = priceFrom === String(band.min) && priceTo === (band.max ? String(band.max) : ''); return <button className={`wm-sidebar-simple ${active ? 'active' : ''}`} key={band.label} onClick={() => setPriceBand(band.min, band.max)}><span>{band.label}</span><small>{count} {count === 1 ? 'vehicle' : 'vehicles'}</small></button> })}</section>
        <section className="wm-sidebar-group"><h3>Browse by body type</h3>{vehicleBodyTypes.map((item) => { const count = vehicles.filter((car) => car.bodyType.toLowerCase() === item.toLowerCase()).length; return <button className={`wm-sidebar-simple ${bodies.includes(item) ? 'active' : ''}`} key={item} onClick={() => toggleMulti('body', item)}><span>{item}</span><small>{count} {count === 1 ? 'vehicle' : 'vehicles'}</small></button> })}</section>
      </aside><section className="wm-browse-results" aria-label="Vehicle results">
      <div className="wm-results-toolbar wm-results-footer"><div className="wm-results-count"><span className="wm-count-mark"/><div><strong>{results.length}</strong><span>{results.length === 1 ? 'matching vehicle' : 'matching vehicles'}</span></div></div><div className="wm-results-controls"><label><ArrowDownWideNarrow size={16}/><span>Sort by</span><select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1) }}><option value="latest">Recently added</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="mileage">Mileage</option></select></label><label className="wm-page-size-label"><span>Items per page</span><select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1) }}><option value="12">12</option><option value="24">24</option><option value="50">50</option></select></label></div></div>
      {appliedCount > 0 && <div className="wm-applied-filters"><strong>Applied filters</strong>{makes.map((value) => <button key={`make-${value}`} onClick={() => removeMake(value)}>{value}<X size={13}/></button>)}{model && <button onClick={() => removeQueryParams('model')}>Model: {model}<X size={13}/></button>}{bodies.map((value) => <button key={`body-${value}`} onClick={() => removeBody(value)}>{value}<X size={13}/></button>)}{fuel && <button onClick={() => removeQueryParams('fuel')}>{fuel}<X size={13}/></button>}{transmission && <button onClick={() => removeQueryParams('transmission')}>{transmission}<X size={13}/></button>}{keyword && <button onClick={() => removeQueryParams('q')}>“{keyword}”<X size={13}/></button>}{(priceFrom || priceTo) && <button onClick={() => removeQueryParams('priceFrom', 'priceTo')}>USD {priceFrom || 'Any'} – {priceTo || 'Any'}<X size={13}/></button>}{(yearFrom || yearTo) && <button onClick={() => removeQueryParams('yearFrom', 'yearTo')}>Year {yearFrom || 'Any'} – {yearTo || 'Any'}<X size={13}/></button>}{(mileageFrom || mileageTo) && <button onClick={() => removeQueryParams('mileageFrom', 'mileageTo')}>Km {mileageFrom || 'Any'} – {mileageTo || 'Any'}<X size={13}/></button>}<button className="wm-clear-chip" onClick={clear}>Clear all</button></div>}
      {results.length ? <div className="wm-cars-grid is-list">{pageResults.map((car) => <VehicleListing key={car.id} car={car} favorite={favorites.includes(car.id)} onFavorite={() => toggleFavorite(car.id)} />)}</div> : <div className="wm-empty-results"><div className="wm-empty-icon"><Search size={23}/></div><h2>No vehicles match these filters</h2><p>Try adjusting your search or clear your filters to browse the available sample vehicles.</p><button className="wm-button" onClick={clear}>Reset filters <ArrowRight size={16}/></button></div>}
      {pageCount > 1 && <nav className="wm-pagination" aria-label="Vehicle result pages"><button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>{Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => <button className={page === number ? 'active' : ''} key={number} aria-current={page === number ? 'page' : undefined} onClick={() => setPage(number)}>{number}</button>)}<button disabled={page === pageCount} onClick={() => setPage(page + 1)}>Next</button></nav>}
      <p className="wm-inventory-note">Development sample inventory. These examples are not confirmed live stock or current offers.</p>
      </section></div>
      {!appliedCount && results.length > 0 && <section className="wm-quick-picks" aria-label="Explore vehicle models"><div><span className="wm-kicker">BROWSE BY MODEL</span><h2>Explore vehicle models</h2></div><div className="wm-quick-pick-list">{vehicles.slice(0, 3).map((car) => <Link key={car.id} to={`/used-cars?make=${encodeURIComponent(car.make)}&model=${encodeURIComponent(car.model)}`}><img src={car.imageUrl} alt=""/><span><small>{car.make}</small><strong>{car.model}</strong></span><ArrowRight size={15}/></Link>)}</div></section>}
    </div>
  </main>
}

function VehicleListing({ car, favorite, onFavorite }: { car: (typeof vehicles)[number]; favorite: boolean; onFavorite: () => void }) {
  const photos = (car.gallery?.length ? car.gallery : [car.imageUrl]).slice(0, 4)
  const [photo, setPhoto] = useState(car.imageUrl)
  return <article className="wm-listing-card"><div className="wm-listing-gallery"><Link className="wm-listing-image" to={`/used-cars/${car.id}`}><img src={photo} alt={car.name}/></Link><div className="wm-listing-thumbs" aria-label={`${car.name} photos`}>{photos.map((image, index) => <button className={photo === image ? 'active' : ''} type="button" key={`${image}-${index}`} onClick={() => setPhoto(image)} aria-label={`Show ${car.name} photo ${index + 1}`} aria-pressed={photo === image}><img src={image} alt=""/></button>)}<Link className="wm-thumb-more" to={`/used-cars/${car.id}`}>More</Link></div></div><div className="wm-listing-main"><div className="wm-listing-topline"><span className="wm-listing-eyebrow">{car.year} model <i/> {car.make}</span><button className={`wm-favorite ${favorite ? 'is-favorite' : ''}`} onClick={onFavorite} aria-label={favorite ? `Remove ${car.name} from favourites` : `Save ${car.name} to favourites`} aria-pressed={favorite}><Heart size={15} fill={favorite ? 'currentColor' : 'none'}/> {favorite ? 'Saved' : 'Add to favorites'}</button></div><div className="wm-listing-info"><h3><Link to={`/used-cars/${car.id}`}>{car.name}</Link></h3><div className="wm-listing-specs"><span><Gauge size={14}/><strong>{car.mileageKm.toLocaleString()} km</strong><small>Mileage</small></span><span><CarFront size={14}/><strong>{car.modelCode || '—'}</strong><small>Model code</small></span><span><Settings2 size={14}/><strong>{car.transmission || '—'}</strong><small>Transmission</small></span><span><Fuel size={14}/><strong>{car.fuel.toUpperCase()}</strong><small>Fuel type</small></span><span><CircleDot size={14}/><strong>{car.drive || '—'}</strong><small>Drive</small></span><span><Compass size={14}/><strong>{car.steering || '—'}</strong><small>Steering</small></span><span><Cog size={14}/><strong>{car.engineCc ? `${car.engineCc.toLocaleString()} cc` : '—'}</strong><small>Engine</small></span><span><DoorOpen size={14}/><strong>{car.doors ?? '—'}</strong><small>Doors</small></span><span><Users size={14}/><strong>{car.seating ?? '—'}</strong><small>Seating</small></span><span><Cpu size={14}/><strong>{car.engineCode || '—'}</strong><small>Engine code</small></span></div><dl className="wm-listing-meta"><div><dt>Registration</dt><dd>{car.registration || '—'}</dd></div><div><dt>Body type</dt><dd>{car.bodyType}</dd></div><div><dt>Stock ID</dt><dd>{car.stockId || '—'}</dd></div><div><dt>Manufacture</dt><dd>{car.manufacture || car.year}</dd></div><div><dt>Body color</dt><dd>{car.bodyColor || '—'}</dd></div><div><dt>Inventory location</dt><dd>{car.inventoryLocation || '—'}</dd></div></dl></div></div><aside className="wm-listing-price"><span>Vehicle price</span><strong><small>{car.currency || 'USD'}</small> {car.priceUsd.toLocaleString()}</strong><div className="wm-listing-total"><small>Total price</small><b>{car.totalPrice ? `${car.currency || 'USD'} ${car.totalPrice.toLocaleString()}` : 'Ask'}</b></div><a className="wm-estimate-link" href={`mailto:worldmotorcom@gmail.com?subject=${encodeURIComponent(`Price estimate: ${car.name}`)}`}>Get an estimate</a><a className="wm-listing-contact" href={`mailto:worldmotorcom@gmail.com?subject=${encodeURIComponent(`Vehicle inquiry: ${car.name}`)}`}>Via Email <ArrowRight size={14}/></a><Link className="wm-listing-more" to={`/used-cars/${car.id}`}>More details <ArrowRight size={14}/></Link></aside></article>
}
