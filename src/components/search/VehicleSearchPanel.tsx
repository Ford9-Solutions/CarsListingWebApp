import { Plus, Search, X } from 'lucide-react'
import type { SearchField } from '../../data/searchOptions'
import './VehicleSearchPanel.css'

type Props = {
  values: Record<SearchField, string>
  keyword: string
  make: string
  model: string
  onKeywordChange: (value: string) => void
  onMakeChange: (value: string) => void
  onOpenField: (field: SearchField) => void
  onClear: (field: SearchField) => void
  onSubmit: () => void
}

export default function VehicleSearchPanel({ values, keyword, make, model, onKeywordChange, onMakeChange, onOpenField, onClear, onSubmit }: Props) {
  const fields: { id: SearchField; label: string }[] = [
    { id: 'makeModel', label: 'Make and model' },
    { id: 'bodyType', label: 'Body type' },
    { id: 'price', label: 'Vehicle price' },
    { id: 'year', label: 'Year' },
    { id: 'mileage', label: 'Mileage' },
  ]

  return (
    <section className="wm-search-panel">
      <div className="wm-search-heading"><span>FIND YOUR PERFECT CAR</span><h3>Search Japanese Used Cars</h3></div>
      <div className="wm-search-criteria">
        {fields.map(({ id, label }) => (
          <div className="wm-search-criterion" key={id}>
            {id === 'makeModel' ? (
              <div className="wm-search-make-inline">
                <span><strong>{label}</strong><small>Type a make or model</small></span>
                <input aria-label="Search make or model" value={model ? `${make} ${model}` : make} onChange={(event) => onMakeChange(event.target.value)} placeholder="e.g. Toyota Corolla" />
                <button aria-label="Choose make and model" onClick={() => onOpenField(id)}><Plus size={19} /></button>
              </div>
            ) : (
              <button onClick={() => onOpenField(id)}><span><strong>{label}</strong><small>{values[id] || `Any ${label.toLowerCase()}`}</small></span><Plus size={19} /></button>
            )}
            {id !== 'makeModel' && values[id] && <button className="wm-search-criterion-clear" aria-label={`Clear ${label}`} onClick={() => onClear(id)}><X size={16} /></button>}
          </div>
        ))}
      </div>
      <label className="wm-search-stock-search"><Search size={18} /><input value={keyword} onChange={(event) => onKeywordChange(event.target.value)} placeholder="Search by Stock ID or Keywords" /></label>
      <button className="wm-search-submit" onClick={onSubmit}>SEARCH BY THESE CRITERIA <Search size={17} /></button>
    </section>
  )
}
