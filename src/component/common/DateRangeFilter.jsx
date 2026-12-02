import { useRef, useState } from 'react'
import { CalendarDays, Check, ChevronDown } from 'lucide-react'
import Button from './Button'
import { DATE_PRESETS, rangeLabel } from '../../config/dateRanges'
import { useDismiss } from '../../hooks/useDismiss'
import { daysAgoInput, toDateInput } from '../../utils/format'
import { cn, inputClasses } from '../../utils/classes'

/*
 * value: { preset, from?, to? }. `presets` picks which options to show.
 * Custom ranges are applied with the Apply button.
 */
export default function DateRangeFilter({ value, onChange, presets = ['7d', '30d', 'this_month', 'custom'], align = 'right', className }) {
  const [open, setOpen] = useState(false)
  const [custom, setCustom] = useState({ from: value.from ?? '', to: value.to ?? '' })
  const [error, setError] = useState('')
  const [editingCustom, setEditingCustom] = useState(false)
  const containerRef = useRef(null)

  const close = () => {
    setOpen(false)
    setEditingCustom(false)
    setError('')
  }

  useDismiss([containerRef], close, open)

  const choose = (preset) => {
    if (preset === 'custom') {
      setCustom({ from: value.from ?? daysAgoInput(13), to: value.to ?? toDateInput() })
      setEditingCustom(true)
      return
    }
    onChange({ preset })
    close()
  }

  const showCustom = editingCustom || value.preset === 'custom'
  const activePreset = editingCustom ? 'custom' : value.preset

  const applyCustom = () => {
    if (!custom.from || !custom.to) return setError('Choose both dates.')
    if (custom.from > custom.to) return setError('The start date must be before the end date.')
    if (custom.to > toDateInput()) return setError('The end date can’t be in the future.')
    setError('')
    onChange({ preset: 'custom', from: custom.from, to: custom.to })
    close()
  }

  const label = rangeLabel(value)

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-haspopup="true"
        className="flex h-10 w-full items-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-medium text-heading shadow-card transition-colors hover:bg-slate-50"
      >
        <CalendarDays className="size-4 shrink-0 text-muted" aria-hidden="true" />
        <span className="sr-only">Date range: </span>
        <span className="flex-1 truncate text-left">{label}</span>
        <ChevronDown className="size-4 shrink-0 text-muted" aria-hidden="true" />
      </button>

      {open && (
        <div
          className={cn(
            'absolute top-full z-30 mt-2 w-72 rounded-xl border border-line bg-white p-1.5 shadow-pop',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          <ul>
            {presets.map((preset) => (
              <li key={preset}>
                <button
                  type="button"
                  onClick={() => choose(preset)}
                  aria-pressed={activePreset === preset}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors',
                    activePreset === preset ? 'bg-lavender text-primary' : 'text-body hover:bg-slate-50',
                  )}
                >
                  {DATE_PRESETS[preset]}
                  {activePreset === preset && <Check className="size-4" aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>

          {showCustom && (
            <div className="mt-1.5 space-y-3 border-t border-line px-1.5 pt-3 pb-1.5">
              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs font-medium text-body">
                  From
                  <input
                    type="date"
                    value={custom.from}
                    max={toDateInput()}
                    onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))}
                    className={cn(inputClasses(Boolean(error)), 'mt-1 px-2 py-2 text-[13px]')}
                  />
                </label>
                <label className="text-xs font-medium text-body">
                  To
                  <input
                    type="date"
                    value={custom.to}
                    max={toDateInput()}
                    onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))}
                    className={cn(inputClasses(Boolean(error)), 'mt-1 px-2 py-2 text-[13px]')}
                  />
                </label>
              </div>
              {error && (
                <p className="text-xs text-error" role="alert">
                  {error}
                </p>
              )}
              <Button size="sm" className="w-full" onClick={applyCustom}>
                Apply range
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
