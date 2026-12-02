import { DAY_MS, formatShortDate, startOfDay, toDateInput } from '../utils/format'

export const DATE_PRESETS = {
  all: 'All time',
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  this_month: 'This month',
  custom: 'Custom range',
}

/*
 * A range value is { preset, from?, to? } where from/to are YYYY-MM-DD strings.
 * resolveRange returns concrete dates: `from` inclusive, `to` exclusive.
 * Returns null for "all time".
 */
export function resolveRange({ preset, from, to } = {}) {
  const tomorrow = new Date(startOfDay().getTime() + DAY_MS)

  switch (preset) {
    case '7d':
      return { from: new Date(tomorrow - 7 * DAY_MS), to: tomorrow }
    case '30d':
      return { from: new Date(tomorrow - 30 * DAY_MS), to: tomorrow }
    case 'this_month': {
      const now = new Date()
      return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: tomorrow }
    }
    case 'custom': {
      if (!from || !to) return null
      const start = startOfDay(`${from}T00:00`)
      const end = new Date(startOfDay(`${to}T00:00`).getTime() + DAY_MS)
      return end > start ? { from: start, to: end } : null
    }
    default:
      return null
  }
}

export function rangeLabel(range) {
  if (range?.preset === 'custom' && range.from && range.to) {
    return `${formatShortDate(`${range.from}T00:00`)} – ${formatShortDate(`${range.to}T00:00`)}`
  }
  return DATE_PRESETS[range?.preset] ?? DATE_PRESETS.all
}

// Query-string friendly params for the API: from/to as YYYY-MM-DD (inclusive).
export function rangeToParams(range) {
  const resolved = resolveRange(range)
  if (!resolved) return {}
  return { from: toDateInput(resolved.from), to: toDateInput(new Date(resolved.to - DAY_MS)) }
}
