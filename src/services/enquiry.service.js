import { api, unwrap, unwrapPage, USE_MOCK_DATA, loadMock } from './api'
import { notifyDataChanged } from './dataEvents'

const mock = async () => (await loadMock()).enquiries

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
    if (USE_MOCK_DATA) return (await mock()).list(clean(params))
    return unwrapPage(await api.get('/enquiries', { params: clean(params) }))
  },

  // Lightweight list for "related enquiry" pickers.
  async options() {
    if (USE_MOCK_DATA) return (await mock()).options()
    return unwrap(await api.get('/enquiries', { params: { per_page: 200, fields: 'options' } }))
  },

  // Includes follow_ups and activities (proposed shape of GET /enquiries/:id).
  async get(id) {
    if (USE_MOCK_DATA) return (await mock()).get(id)
    return unwrap(await api.get(`/enquiries/${id}`))
  },

  create(values) {
    const payload = toEnquiryPayload(values)
    return write(USE_MOCK_DATA ? mock().then((m) => m.create(payload)) : api.post('/enquiries', payload).then(unwrap))
  },

  update(id, values) {
    const payload = toEnquiryPayload(values)
    return write(USE_MOCK_DATA ? mock().then((m) => m.update(id, payload)) : api.patch(`/enquiries/${id}`, payload).then(unwrap))
  },

  updateStatus(id, { status, converted_at }) {
    const body = { status, ...(converted_at && { converted_at }) }
    return write(
      USE_MOCK_DATA ? mock().then((m) => m.updateStatus(id, body)) : api.patch(`/enquiries/${id}/status`, body).then(unwrap),
    )
  },

  async listNotes(id) {
    if (USE_MOCK_DATA) return (await mock()).listNotes(id)
    return unwrap(await api.get(`/enquiries/${id}/notes`))
  },

  addNote(id, body) {
    return write(
      USE_MOCK_DATA ? mock().then((m) => m.addNote(id, { body })) : api.post(`/enquiries/${id}/notes`, { body }).then(unwrap),
    )
  },
}
