const dateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const shortDateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })
const timeFormat = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' })
const fullDateFormat = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

export const DAY_MS = 24 * 60 * 60 * 1000

export const formatDate = (value) => dateFormat.format(new Date(value))
export const formatShortDate = (value) => shortDateFormat.format(new Date(value))
export const formatTime = (value) => timeFormat.format(new Date(value))
export const formatDateTime = (value) => `${formatDate(value)}, ${formatTime(value)}`
export const formatToday = () => fullDateFormat.format(new Date())

export function startOfDay(value = new Date()) {
  const date = new Date(value)
  date.setHours(0, 0, 0, 0)
  return date
}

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
  const first = parts[0][0]
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toUpperCase()
}

export const phoneHref = (phone = '') => `tel:${phone.replace(/[^\d+]/g, '')}`
export const whatsappHref = (phone = '') => `https://wa.me/${phone.replace(/\D/g, '')}`

export const percent = (part, total) => (total > 0 ? Math.round((part / total) * 100) : 0)
