import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { cn, inputClasses } from '../../utils/classes'

// Debounced search box. Calls onChange 300 ms after typing stops.
export default function SearchInput({ value, onChange, placeholder = 'Search', label = 'Search', className }) {
  const [text, setText] = useState(value)
  const [synced, setSynced] = useState(value)
  const timer = useRef(null)

  // Follow outside changes (e.g. "Reset filters").
  if (value !== synced) {
    setSynced(value)
    setText(value)
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  const update = (next) => {
    setText(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => onChange(next), 300)
  }

  return (
    <div className={cn('relative', className)}>
      <label className="sr-only" htmlFor="search-input">
        {label}
      </label>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
      <input
        id="search-input"
        type="search"
        value={text}
        onChange={(event) => update(event.target.value)}
        placeholder={placeholder}
        className={cn(inputClasses(false), 'h-10 py-2 pr-9 pl-9 [&::-webkit-search-cancel-button]:hidden')}
      />
      {text && (
        <button
          type="button"
          onClick={() => {
            clearTimeout(timer.current)
            setText('')
            onChange('')
          }}
          aria-label="Clear search"
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted hover:text-heading"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
