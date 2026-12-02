import { CalendarDays, ChevronDown } from 'lucide-react'
import { DATE_RANGES } from '../../config/constants'

export default function DateRangeSelect({ value, onChange }) {
  return (
    <div className="relative">
      <label htmlFor="date-range" className="sr-only">
        Date range
      </label>
      <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
      <select
        id="date-range"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full appearance-none rounded-lg border border-line bg-white pr-9 pl-9 text-sm font-medium text-heading shadow-card transition-colors outline-none hover:bg-slate-50 focus:border-primary focus:ring-4 focus:ring-primary/10"
      >
        {DATE_RANGES.map((range) => (
          <option key={range.value} value={range.value}>
            {range.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
    </div>
  )
}
