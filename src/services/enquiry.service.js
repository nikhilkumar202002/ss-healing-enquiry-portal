import { api, unwrap, mockDelay, USE_MOCK_API } from './api'
import { mockEnquiries } from '../data/mockData'

// `role` is only used by the demo data. The real API works out the account
// (and its category) from the signed-in user's token.
const mockList = (role) => mockEnquiries[role] ?? []

function findMock(role, id) {
  const enquiry = mockList(role).find((e) => e.id === id)
  if (!enquiry) {
    const error = new Error('Enquiry not found')
    error.status = 404
    throw error
  }
  return enquiry
}

export function sortFollowUps(enquiries) {
  return enquiries
    .filter((e) => e.status === 'follow_up' && e.follow_up_at)
    .sort((a, b) => new Date(a.follow_up_at) - new Date(b.follow_up_at))
}

export const enquiryService = {
  async list({ role, status } = {}) {
    if (USE_MOCK_API) {
      await mockDelay()
      const list = mockList(role)
      return status ? list.filter((e) => e.status === status) : [...list]
    }
    return unwrap(await api.get('/enquiries', { params: { status: status || undefined } }))
  },

  async get(id, role) {
    if (USE_MOCK_API) {
      await mockDelay()
      return { ...findMock(role, id) }
    }
    // Assumed endpoint: GET /enquiries/{id}.
    return unwrap(await api.get(`/enquiries/${id}`))
  },

  async create(values, role) {
    const payload = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      email: values.email?.trim() || null,
      service: values.service,
      source: values.source,
      notes: values.notes?.trim() || null,
    }

    if (USE_MOCK_API) {
      await mockDelay(600)
      const list = mockList(role)
      const nextNumber = Math.max(...list.map((e) => Number(e.id.split('-')[1]))) + 1
      const enquiry = {
        id: `ENQ-${nextNumber}`,
        ...payload,
        status: 'new',
        received_at: new Date().toISOString(),
        follow_up_at: null,
        priority: null,
      }
      list.unshift(enquiry)
      return enquiry
    }
    return unwrap(await api.post('/enquiries', payload))
  },

  async updateStatus(id, status, role) {
    if (USE_MOCK_API) {
      await mockDelay(500)
      const enquiry = findMock(role, id)
      enquiry.status = status
      if (status !== 'follow_up') {
        enquiry.follow_up_at = null
        enquiry.priority = null
      }
      return { ...enquiry }
    }
    return unwrap(await api.patch(`/enquiries/${id}/status`, { status }))
  },

  async scheduleFollowUp(id, { follow_up_at, priority }, role) {
    if (USE_MOCK_API) {
      await mockDelay(500)
      const enquiry = findMock(role, id)
      Object.assign(enquiry, { status: 'follow_up', follow_up_at, priority })
      return { ...enquiry }
    }
    // Assumed endpoint: POST /enquiries/{id}/follow-ups.
    return unwrap(await api.post(`/enquiries/${id}/follow-ups`, { follow_up_at, priority }))
  },

  async listFollowUps({ role } = {}) {
    if (USE_MOCK_API) {
      await mockDelay()
      return sortFollowUps(mockList(role))
    }
    return unwrap(await api.get('/follow-ups'))
  },
}
