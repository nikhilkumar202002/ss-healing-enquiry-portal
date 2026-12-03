import { api, unwrap } from './api'
import { notifyDataChanged } from './dataEvents'

// API follow-up → the shape the follow-up components use.
export const toFollowUp = (f) => ({
  ...f,
  method: f.contact_method,
  outcome_note: f.completion_notes,
  enquiry: f.enquiry && { ...f.enquiry, service_name: f.enquiry.service?.name ?? '—' },
})

// Page tabs → API filters. today/upcoming/overdue are pending-only quick filters.
function toListParams({ tab, q }) {
  const params = { per_page: 100, search: q || undefined }
  if (['today', 'upcoming', 'overdue'].includes(tab)) return { ...params, filter: tab }
  if (tab === 'completed') return { ...params, status: 'completed', sort_by: 'scheduled_at', sort_order: 'desc' }
  return params
}

const toSchedulePayload = ({ scheduled_at, method, notes }) => ({ scheduled_at, contact_method: method, notes: notes || null })

async function write(promise) {
  try {
    return toFollowUp(unwrap(await promise))
  } finally {
    notifyDataChanged()
  }
}

export const followUpService = {
  // tab: all | today | upcoming | overdue | completed → { data, summary }
  async list({ tab = 'all', q = '' } = {}) {
    const response = await api.get('/follow-ups', { params: toListParams({ tab, q }) })
    return { data: response.data.data.map(toFollowUp), summary: response.data.meta?.summary ?? null }
  },

  schedule({ enquiry_id, ...values }) {
    return write(api.post('/follow-ups', { enquiry_id, ...toSchedulePayload(values) }))
  },

  reschedule(id, values) {
    return write(api.patch(`/follow-ups/${id}`, toSchedulePayload(values)))
  },

  cancel(id) {
    return write(api.patch(`/follow-ups/${id}/cancel`))
  },

  /*
   * Completes a follow-up and, in the same request, optionally updates the
   * enquiry status and schedules the next follow-up. Completed follow-ups are
   * kept as history.
   */
  async complete(followUp, { outcome, outcome_note, enquiry_status, next }) {
    try {
      await api.patch(`/follow-ups/${followUp.id}/complete`, {
        outcome,
        completion_notes: outcome_note || null,
        enquiry_status: enquiry_status !== followUp.enquiry.status ? enquiry_status : null,
        next_follow_up: next ? toSchedulePayload(next) : null,
      })
    } finally {
      notifyDataChanged()
    }
  },
}
