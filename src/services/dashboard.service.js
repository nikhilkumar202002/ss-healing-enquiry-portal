import { api, unwrap } from './api'

/*
 * GET /dashboard?period=custom&start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
 * (or period=all_time). The response is mapped to the shape the dashboard
 * components use, so the API's field names stay in this one place.
 */

// The dashboard resolves every preset to concrete from/to dates (inclusive);
// no dates means "all time". The API defaults to 30 days, so say so explicitly.
const toPeriodParams = ({ from, to }) =>
  from && to ? { period: 'custom', start_date: from, end_date: to } : { period: 'all_time' }

function toComparison(comparison) {
  if (!comparison?.previous_period) return null
  return { total: comparison.previous_total_enquiries, converted: comparison.previous_converted_enquiries }
}

const toRecentEnquiry = (e) => ({
  id: e.id,
  enquiry_no: e.enquiry_no,
  name: e.client_name,
  service_name: e.service?.name ?? '—',
  status: e.status,
  source: e.source,
  created_at: e.received_at,
})

const toUpcomingFollowUp = (f) => ({
  id: f.id,
  enquiry_id: f.enquiry_id,
  scheduled_at: f.scheduled_at,
  status: f.status,
  method: f.contact_method,
  enquiry: { name: f.client_name ?? '—', service_name: f.service_name ?? '—' },
})

export function toDashboard(data) {
  const s = data.statistics ?? {}
  return {
    stats: {
      total: s.total_enquiries ?? 0,
      new: s.new_enquiries ?? 0,
      pending_follow_ups: s.pending_follow_ups ?? 0,
      converted: s.converted_enquiries ?? 0,
    },
    comparison: toComparison(data.comparison),
    activity: (data.enquiry_trends ?? []).map((p) => ({ label: p.label.replace(/^Week of /, ''), count: p.enquiries })),
    activity_bucket: data.enquiry_trends_group_by ?? 'day',
    status_breakdown: (data.status_distribution ?? []).map(({ status, count }) => ({ status, count })),
    services: (data.service_analytics ?? []).map((x) => ({ service_id: x.service_id, service_name: x.service_name, count: x.total_enquiries })),
    sources: (data.source_analytics?.sources ?? []).map((x) => ({ source: x.source, label: x.label, count: x.total_enquiries })),
    upcoming_follow_ups: (data.upcoming_follow_ups ?? []).map(toUpcomingFollowUp),
    recent_enquiries: (data.recent_enquiries ?? []).map(toRecentEnquiry),
  }
}

export const dashboardService = {
  async get({ from, to }) {
    return toDashboard(unwrap(await api.get('/dashboard', { params: toPeriodParams({ from, to }) })))
  },
}
