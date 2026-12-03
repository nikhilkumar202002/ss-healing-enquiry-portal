import { api, unwrap, unwrapPage } from './api'
import { notifyDataChanged } from './dataEvents'

// Only send filters that are set.
const clean = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null))

// Form values → API payload. The server assigns the founder from the token.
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
    ...(values.status && { status: values.status }),
  }
}

async function write(promise) {
  const result = await promise
  notifyDataChanged()
  return result
}

export const enquiryService = {
  // → { data: [...], meta: { current_page, last_page, per_page, total } }
  async list(params = {}) {
    return unwrapPage(await api.get('/enquiries', { params: clean(params) }))
  },

  // Lightweight list for "related enquiry" pickers.
  async options() {
    return unwrap(await api.get('/enquiries', { params: { per_page: 200, fields: 'options' } }))
  },

  // Includes follow_ups and activities (proposed shape of GET /enquiries/:id).
  async get(id) {
    return unwrap(await api.get(`/enquiries/${id}`))
  },

  create(values) {
    const payload = toEnquiryPayload(values)
    return write(api.post('/enquiries', payload).then(unwrap))
  },

  update(id, values) {
    const payload = toEnquiryPayload(values)
    return write(api.patch(`/enquiries/${id}`, payload).then(unwrap))
  },

  updateStatus(id, { status, converted_at }) {
    const body = { status, ...(converted_at && { converted_at }) }
    return write(api.patch(`/enquiries/${id}/status`, body).then(unwrap))
  },

  async listNotes(id) {
    return unwrap(await api.get(`/enquiries/${id}/notes`))
  },

  addNote(id, body) {
    return write(api.post(`/enquiries/${id}/notes`, { body }).then(unwrap))
  },
}
