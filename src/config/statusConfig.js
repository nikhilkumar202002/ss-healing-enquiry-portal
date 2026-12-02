// Enquiry statuses. Keys match the values stored by the API.
export const STATUSES = {
  new: { label: 'New', color: '#2563EB', badge: 'bg-blue-50 text-blue-700 ring-blue-600/15', dot: 'bg-blue-600' },
  contacted: { label: 'Contacted', color: '#873D83', badge: 'bg-lavender text-primary ring-primary/15', dot: 'bg-primary' },
  follow_up: { label: 'Follow-up', color: '#D97706', badge: 'bg-amber-50 text-amber-800 ring-amber-600/20', dot: 'bg-amber-500' },
  converted: { label: 'Converted', color: '#16865C', badge: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20', dot: 'bg-success' },
  not_interested: { label: 'Not Interested', color: '#DC2626', badge: 'bg-red-50 text-red-700 ring-red-600/15', dot: 'bg-error' },
  closed: { label: 'Closed', color: '#98A2B3', badge: 'bg-slate-100 text-slate-600 ring-slate-500/15', dot: 'bg-slate-400' },
}
export const STATUS_ORDER = ['new', 'contacted', 'follow_up', 'converted', 'not_interested', 'closed']

export const ENQUIRY_SOURCES = {
  website: 'Website',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  facebook: 'Facebook',
  phone_call: 'Phone Call',
  referral: 'Referral',
  direct_contact: 'Direct Contact',
  other: 'Other',
}
export const sourceLabel = (key) => ENQUIRY_SOURCES[key] ?? 'Other'

// Follow-ups
export const FOLLOW_UP_STATUSES = {
  pending: { label: 'Pending', badge: 'bg-amber-50 text-amber-800 ring-amber-600/20', dot: 'bg-amber-500' },
  overdue: { label: 'Overdue', badge: 'bg-red-50 text-red-700 ring-red-600/15', dot: 'bg-error' },
  completed: { label: 'Completed', badge: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20', dot: 'bg-success' },
  cancelled: { label: 'Cancelled', badge: 'bg-slate-100 text-slate-600 ring-slate-500/15', dot: 'bg-slate-400' },
}

export const FOLLOW_UP_METHODS = {
  phone_call: 'Phone Call',
  whatsapp: 'WhatsApp',
  email: 'Email',
  online_meeting: 'Online Meeting',
  in_person: 'In-person Discussion',
}

export const REMINDER_OPTIONS = {
  none: 'No reminder',
  '15m': '15 minutes before',
  '1h': '1 hour before',
  '1d': '1 day before',
}

export const FOLLOW_UP_OUTCOMES = {
  interested: 'Interested, wants to proceed',
  needs_time: 'Needs more time',
  booked: 'Booked a session or programme',
  no_response: 'Could not reach the client',
  not_interested: 'Not interested',
  other: 'Other',
}
