import { api, unwrap, USE_MOCK_DATA, loadMock } from './api'
import { notifyDataChanged } from './dataEvents'
import { enquiryService } from './enquiry.service'

const mock = async () => (await loadMock()).followUps

async function patch(id, changes) {
  if (USE_MOCK_DATA) return (await mock()).update(id, changes)
  return unwrap(await api.patch(`/follow-ups/${id}`, changes))
}

async function create(payload) {
  if (USE_MOCK_DATA) return (await mock()).create(payload)
  return unwrap(await api.post('/follow-ups', payload))
}

export const followUpService = {
  // tab: all | today | upcoming | overdue | completed → { data, summary }
  async list(params = {}) {
    if (USE_MOCK_DATA) return (await mock()).list(params)
    const response = await api.get('/follow-ups', { params })
    return { data: response.data.data, summary: response.data.meta?.summary ?? null }
  },

  async schedule({ enquiry_id, scheduled_at, method, notes, reminder }) {
    const result = await create({ enquiry_id, scheduled_at, method, notes: notes || null, reminder })
    notifyDataChanged()
    return result
  },

  async reschedule(id, { scheduled_at, method, notes, reminder }) {
    const result = await patch(id, { scheduled_at, method, notes: notes || null, reminder })
    notifyDataChanged()
    return result
  },

  async cancel(id) {
    const result = await patch(id, { status: 'cancelled' })
    notifyDataChanged()
    return result
  },

  /*
   * Completes a follow-up, then (optionally) updates the enquiry status and
   * schedules the next follow-up. Completed follow-ups are kept as history.
   */
  async complete(followUp, { outcome, outcome_note, enquiry_status, next }) {
    try {
      await patch(followUp.id, { status: 'completed', outcome, outcome_note: outcome_note || null })
      if (enquiry_status && enquiry_status !== followUp.enquiry.status) {
        await enquiryService.updateStatus(followUp.enquiry_id, { status: enquiry_status })
      }
      if (next) await create({ enquiry_id: followUp.enquiry_id, ...next })
    } finally {
      notifyDataChanged()
    }
  },
}
