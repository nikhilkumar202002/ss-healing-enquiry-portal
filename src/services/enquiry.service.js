import { api, unwrap, unwrapPage } from './api'
import { notifyDataChanged } from './dataEvents'
import { toFollowUp } from './followup.service'

// Only send filters that are set.
const clean = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null))

// Edit form values → API payload.
export function toEnquiryPayload(values) {
  return {
    name: values.name.trim(),
    whatsapp_number: values.whatsapp_number.trim(),
    phone: values.phone?.trim() || null,
    email: values.email?.trim() || null,
    location: values.location?.trim() || null,
    category: values.category,
    service_id: values.service_id,
    source: values.source,
    message: values.message?.trim() || null,
  }
}

// Columns the API can sort by; anything else falls back to newest first.
const SORTABLE = ['created_at', 'name', 'status', 'enquiry_no']

// Page filters → GET /enquiries query parameters.
const toListParams = ({ q, category, service, status, source, from, to, sort, dir, page, per_page }) =>
  clean({
    search: q,
    category_id: category,
    service_id: service,
    status,
    source,
    start_date: from,
    end_date: to,
    sort_by: SORTABLE.includes(sort) ? sort : 'created_at',
    sort_order: SORTABLE.includes(sort) ? dir : 'desc',
    page,
    per_page,
  })

// API enquiry → the flat shape the enquiry components use.
export const toEnquiry = (e) => ({
  ...e,
  service_id: e.service?.id ?? null,
  service_name: e.service?.name ?? '—',
  category: e.service?.category?.slug ?? null,
  category_name: e.service?.category?.name ?? null,
  assigned_to: e.assigned_founder?.id ?? null,
  assigned_founder_name: e.assigned_founder?.name ?? null,
  next_follow_up: e.next_follow_up?.scheduled_at ?? null,
  utm_source: e.utm?.source ?? null,
  utm_medium: e.utm?.medium ?? null,
  utm_campaign: e.utm?.campaign ?? null,
})

// API activity → the timeline's { type, meta } shape. Notes come from the
// notes endpoint (with their text), so note_added entries are skipped.
function toActivity(a, enquiry) {
  const f = a.follow_up ?? {}
  const base = { id: `a${a.id}`, created_at: a.created_at }
  switch (a.activity_type) {
    case 'enquiry_created':
      return { ...base, type: 'received', meta: { source: enquiry.source } }
    case 'status_changed':
      return { ...base, type: 'status_changed', meta: { from: a.previous_status, to: a.new_status } }
    case 'follow_up_scheduled':
      return { ...base, type: 'follow_up_scheduled', meta: { scheduled_at: f.scheduled_at, method: f.contact_method } }
    case 'follow_up_rescheduled':
      return { ...base, type: 'follow_up_rescheduled', meta: { scheduled_at: f.scheduled_at } }
    case 'follow_up_completed':
      return { ...base, type: 'follow_up_completed', meta: { outcome: f.outcome } }
    case 'follow_up_cancelled':
      return { ...base, type: 'follow_up_cancelled', meta: {} }
    default:
      return null
  }
}

const toNoteActivity = (n) => ({ id: `n${n.id}`, type: 'note', meta: {}, body: n.note, created_at: n.created_at })

const newestFirst = (a, b) => new Date(b.created_at) - new Date(a.created_at)

async function write(promise) {
  const result = await promise
  notifyDataChanged()
  return result
}

export const enquiryService = {
  // → { data: [...], meta: { current_page, last_page, per_page, total } }
  async list(params = {}) {
    const { data, meta } = unwrapPage(await api.get('/enquiries', { params: toListParams(params) }))
    return { data: data.map(toEnquiry), meta }
  },

  // Lightweight list for "related enquiry" pickers.
  async options() {
    const rows = unwrap(await api.get('/enquiries', { params: { per_page: 100, sort_by: 'created_at', sort_order: 'desc' } }))
    return rows.map((e) => ({
      id: e.id,
      enquiry_no: e.enquiry_no,
      name: e.name,
      service_name: e.service?.name ?? '—',
      has_pending_follow_up: Boolean(e.next_follow_up),
    }))
  },

  // The enquiry with its follow_ups and activities (notes included), which
  // the API serves from separate endpoints.
  async get(id) {
    const page = { params: { per_page: 100 } }
    const [enquiry, followUps, activities, notes] = await Promise.all([
      api.get(`/enquiries/${id}`).then(unwrap),
      api.get(`/enquiries/${id}/follow-ups`, page).then(unwrap),
      api.get(`/enquiries/${id}/activities`, page).then(unwrap),
      api.get(`/enquiries/${id}/notes`, page).then(unwrap),
    ])
    const e = toEnquiry(enquiry)
    return {
      ...e,
      follow_ups: followUps.map(toFollowUp),
      activities: [...activities.map((a) => toActivity(a, e)).filter(Boolean), ...notes.map(toNoteActivity)].sort(newestFirst),
    }
  },

  update(id, values) {
    const payload = toEnquiryPayload(values)
    return write(api.patch(`/enquiries/${id}`, payload).then(unwrap))
  },

  // The API sets converted_at itself when the status becomes converted.
  updateStatus(id, { status }) {
    return write(api.patch(`/enquiries/${id}/status`, { status }).then(unwrap))
  },

  addNote(id, body) {
    return write(api.post(`/enquiries/${id}/notes`, { note: body }).then(unwrap))
  },
}
