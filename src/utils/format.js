const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const shortDateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })
const timeFormat = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' })
const fullDateFormat = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export const DAY_MS = 24 * 60 * 60 * 1000

export const formatDate = (value) => (value ? dateFormat.format(new Date(value)) : '—')
export const formatShortDate = (value) => shortDateFormat.format(new Date(value))
export const formatTime = (value) => timeFormat.format(new Date(value))
export const formatDateTime = (value) => (value ? `${formatDate(value)}, ${formatTime(value)}` : '—')
export const formatFullDate = (value = new Date()) => fullDateFormat.format(new Date(value))

export function startOfDay(value = new Date()) {
  const date = new Date(value)
  date.setHours(0, 0, 0, 0)
  return date
}

const pad = (n) => String(n).padStart(2, '0')

// YYYY-MM-DD in local time, for <input type="date">.
export const toDateInput = (value = new Date()) => {
  const d = new Date(value)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
// HH:MM in local time, for <input type="time">.
export const toTimeInput = (value = new Date()) => {
  const d = new Date(value)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
// YYYY-MM-DD for `days` days ago.
export const daysAgoInput = (days) => toDateInput(new Date(Date.now() - days * DAY_MS))

export const combineDateTime = (date, time) => new Date(`${date}T${time || '00:00'}`)

// "Today", "Tomorrow", "Yesterday" or a short date.
export function formatRelativeDay(value) {
  const diff = Math.round((startOfDay(value) - startOfDay()) / DAY_MS)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  return formatShortDate(value)
}

export function formatTimeAgo(value) {
  const minutes = Math.round((Date.now() - new Date(value)) / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days}d ago`
  return formatShortDate(value)
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export const getFirstName = (name = '') => name.trim().split(/\s+/)[0] ?? ''

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export const percent = (part, total) => (total > 0 ? Math.round((part / total) * 100) : 0)
