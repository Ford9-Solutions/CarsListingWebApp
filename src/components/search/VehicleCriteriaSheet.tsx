import { useState } from 'react'
import { ArrowLeft, ArrowRight, BusFront, CarFront, Caravan, Search, Truck, X } from 'lucide-react'
import { vehicleBodyTypes, vehicleMakeLogoSlugs, vehicleMakes, vehicleModelsByMake, type SearchField } from '../../data/searchOptions'
import './VehicleCriteriaSheet.css'

type Props = {
  field: SearchField
  make: string
  model: string
  bodyType: string
  priceFrom: string
  priceTo: string
  yearFrom: string
  yearTo: string
  mileageFrom: string
  mileageTo: string
  onFieldChange: (field: SearchField | null) => void
  onMakeChange: (value: string) => void
  onModelChange: (value: string) => void
  onBodyTypeChange: (value: string) => void
  onPriceFromChange: (value: string) => void
  onPriceToChange: (value: string) => void
  onYearFromChange: (value: string) => void
  onYearToChange: (value: string) => void
  onMileageFromChange: (value: string) => void
  onMileageToChange: (value: string) => void
  onSearch: () => void
}

function RangeInputs({ title, unit, min, max, onMin, onMax }: { title: string; unit: string; min: string; max: string; onMin: (value: string) => void; onMax: (value: string) => void }) {
  return <><h3>{title}</h3><div className="wm-search-range-control"><label><span>From</span><div><input type="number" min="0" inputMode="numeric" value={min} onChange={(event) => onMin(event.target.value)} placeholder="Any" /><small>{unit}</small></div></label><i>~</i><label><span>Up to</span><div><input type="number" min="0" inputMode="numeric" value={max} onChange={(event) => onMax(event.target.value)} placeholder="Any" /><small>{unit}</small></div></label></div></>
}

export default function VehicleCriteriaSheet(props: Props) {
  const [makeQuery, setMakeQuery] = useState('')
  const [modelQuery, setModelQuery] = useState('')
  const { field, make, model, bodyType, onFieldChange, onMakeChange, onModelChange, onBodyTypeChange, onSearch } = props
  const tabs: { field: SearchField; label: string }[] = [
    { field: 'makeModel', label: 'Make & model' }, { field: 'bodyType', label: 'Body type' },
    { field: 'price', label: 'Price' }, { field: 'year', label: 'Year' }, { field: 'mileage', label: 'Mileage' },
  ]
  const currentIndex = tabs.findIndex((tab) => tab.field === field)
  const previousField = tabs[Math.max(0, currentIndex - 1)].field
  const nextField = tabs[Math.min(tabs.length - 1, currentIndex + 1)].field

  return (
    <div className="wm-search-selector-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onFieldChange(null) }}>
      <section className="wm-search-selector-sheet" aria-label="Vehicle search criteria">
        <div className="wm-search-sheet-grabber" />
        <header className="wm-search-sheet-top"><div><span>SEARCH VEHICLES</span><h2>Choose your criteria</h2><p>Pick what matters. You can change it anytime.</p></div><button aria-label="Close selector" onClick={() => onFieldChange(null)}><X size={21} /></button></header>
        <nav className="wm-search-sheet-tabs" aria-label="Search criteria">
          {tabs.map((tab) => <button className={field === tab.field ? 'active' : ''} key={tab.field} onClick={() => onFieldChange(tab.field)}>{tab.label}</button>)}
        </nav>
        <div className="wm-search-sheet-content">
          {field === 'makeModel' && (make ? <>
            <div className="wm-search-sheet-subhead"><h3>Select {make} model</h3><button onClick={() => { onMakeChange(''); onModelChange('') }}>Change make</button></div>
            <label className="wm-search-selection-search"><Search size={18} /><input autoComplete="off" name="model-search" value={modelQuery} onChange={(event) => setModelQuery(event.target.value)} placeholder="Search model" /></label>
            <div className="wm-search-sheet-models">{(vehicleModelsByMake[make] ?? []).filter((item) => item.toLowerCase().includes(modelQuery.toLowerCase())).map((item) => <button className={model === item ? 'selected' : ''} key={item} onClick={() => onModelChange(model === item ? '' : item)}>{item}{model === item && <span>✓</span>}</button>)}{modelQuery.trim() && !(vehicleModelsByMake[make] ?? []).some((item) => item.toLowerCase() === modelQuery.trim().toLowerCase()) && <button className="wm-search-use-model" onClick={() => onModelChange(modelQuery.trim())}>Use “{modelQuery.trim()}”</button>}<button className="wm-search-any-model" onClick={() => { onModelChange(''); setModelQuery('') }}>Any model</button></div>
          </> : <>
            <h3>Select make</h3>
            <label className="wm-search-selection-search"><Search size={18} /><input autoComplete="off" name="make-search" value={makeQuery} onChange={(event) => setMakeQuery(event.target.value)} placeholder="Search make" /></label>
            <div className="wm-search-sheet-makes">{vehicleMakes.filter((item) => item.toLowerCase().includes(makeQuery.toLowerCase())).map((item) => {
              const slug = vehicleMakeLogoSlugs[item] ?? item.toLowerCase().replace(/[^a-z]/g, '')
              return <button className={make === item ? 'selected' : ''} key={item} aria-pressed={make === item} onClick={() => { onMakeChange(item); onModelChange('') }}><span className="wm-search-make-logo"><img src={`https://cdn.simpleicons.org/${slug}`} alt="" onError={(event) => event.currentTarget.parentElement?.classList.add('logo-unavailable')} /><b>{item}</b></span><span>{item}</span>{make === item && <span className="wm-search-check" aria-label="Selected">✓</span>}</button>
            })}</div>
          </>)}
          {field === 'bodyType' && <><h3>Select body type</h3><button className="wm-search-sheet-none" onClick={() => onBodyTypeChange('')}>Select None</button><div className="wm-search-sheet-types">{vehicleBodyTypes.map((item) => {
            const BodyIcon = item === 'Bus' ? BusFront : item === 'Truck' || item === 'Pick up' || item === 'Heavy Equipment' ? Truck : item === 'Mini Van' || item === 'Van' || item === 'Wagon' ? Caravan : CarFront
            return <button className={bodyType === item ? 'selected' : ''} key={item} aria-pressed={bodyType === item} onClick={() => onBodyTypeChange(bodyType === item ? '' : item)}><BodyIcon className="wm-search-body-icon" size={23} strokeWidth={1.7} /><strong>{item}</strong>{bodyType === item && <span className="wm-search-check" aria-label="Selected">✓</span>}</button>
          })}</div></>}
          {field === 'price' && <RangeInputs title="Select a vehicle price range" unit="USD" min={props.priceFrom} max={props.priceTo} onMin={props.onPriceFromChange} onMax={props.onPriceToChange} />}
          {field === 'year' && <RangeInputs title="Select a year range" unit="Year" min={props.yearFrom} max={props.yearTo} onMin={props.onYearFromChange} onMax={props.onYearToChange} />}
          {field === 'mileage' && <RangeInputs title="Select a mileage range" unit="km" min={props.mileageFrom} max={props.mileageTo} onMin={props.onMileageFromChange} onMax={props.onMileageToChange} />}
        </div>
        <footer className="wm-search-sheet-actions"><button className="wm-search-sheet-step" disabled={currentIndex === 0} onClick={() => onFieldChange(previousField)}><ArrowLeft size={16} /><span>Back</span></button><button className="wm-search-sheet-done" onClick={onSearch}><Search size={17} /><span>Search by these criteria</span></button><button className="wm-search-sheet-step" disabled={currentIndex === tabs.length - 1} onClick={() => onFieldChange(nextField)}><span>Next</span><ArrowRight size={16} /></button></footer>
      </section>
    </div>
  )
}
