import { FILTERS, type FilterId } from '../types/filters'

type Props = {
  active: FilterId
  onChange: (id: FilterId) => void
  count: number
}

export function FilterBar({ active, onChange, count }: Props) {
  return (
    <div className="sl-filters" role="toolbar" aria-label="篩選收藏">
      <div className="sl-filters-scroll">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`sl-filter${active === f.id ? ' is-active' : ''}`}
            aria-pressed={active === f.id}
            onClick={() => onChange(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <span className="sl-filter-count">{count} 筆</span>
    </div>
  )
}
