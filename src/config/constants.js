// Shared configuration. Service lists are temporary samples: replace them with
// values from the Laravel API when it is available.

export const ROLE_LABELS = {
  consultant: 'Consultant',
  yoga: 'Yoga Trainer',
}

export const SERVICE_OPTIONS = {
  consultant: ['Personal Consultation', 'Mind Relaxation', 'Healing Session', 'Other Consultation'],
  yoga: ['Personal Yoga', 'Group Yoga', 'Yoga Training', 'Yoga Workshop'],
}

export const ENQUIRY_SOURCES = [
  'Website',
  'Instagram',
  'Facebook',
  'WhatsApp',
  'Phone Call',
  'Referral',
  'Direct Contact',
]

// Keys match the values expected from the API.
export const STATUSES = {
  new: {
    label: 'New',
    color: '#2563EB',
    badge: 'bg-blue-50 text-blue-700 ring-blue-600/15',
    dot: 'bg-blue-600',
  },
  contacted: {
    label: 'Contacted',
    color: '#873D83',
    badge: 'bg-lavender text-primary ring-primary/15',
    dot: 'bg-primary',
  },
  follow_up: {
    label: 'Follow-up',
    color: '#D97706',
    badge: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    dot: 'bg-amber-500',
  },
  converted: {
    label: 'Converted',
    color: '#16865C',
    badge: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
    dot: 'bg-success',
  },
  not_interested: {
    label: 'Not Interested',
    color: '#DC2626',
    badge: 'bg-red-50 text-red-700 ring-red-600/15',
    dot: 'bg-error',
  },
  closed: {
    label: 'Closed',
    color: '#98A2B3',
    badge: 'bg-slate-100 text-slate-600 ring-slate-500/15',
    dot: 'bg-slate-400',
  },
}

export const STATUS_ORDER = ['new', 'contacted', 'follow_up', 'converted', 'not_interested', 'closed']

export const PRIORITIES = {
  high: { label: 'High', badge: 'bg-pink-50 text-[#A33A6C]' },
  medium: { label: 'Medium', badge: 'bg-amber-50 text-amber-800' },
  low: { label: 'Low', badge: 'bg-slate-100 text-slate-600' },
}

export const DATE_RANGES = [
  { value: '7d', label: 'Last 7 days', days: 7 },
  { value: '30d', label: 'Last 30 days', days: 30 },
  { value: '90d', label: 'Last 90 days', days: 90 },
  { value: 'all', label: 'All time', days: null },
]
