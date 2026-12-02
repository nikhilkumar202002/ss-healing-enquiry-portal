import { api, unwrap, USE_MOCK_DATA, loadMock } from './api'

/*
 * GET /dashboard?from=YYYY-MM-DD&to=YYYY-MM-DD, proposed response:
 * {
 *   stats: { total, new, pending_follow_ups, converted },
 *   comparison: { total, converted } | null,       // previous period, same length
 *   activity: [{ label, count }], activity_bucket: 'day' | 'week',
 *   status_breakdown: [{ status, count }],
 *   services: [{ service_id, service_name, count }],
 *   sources: [{ source, count }],
 *   upcoming_follow_ups: [followUp with enquiry],
 *   recent_enquiries: [enquiry],
 * }
 */
export const dashboardService = {
  async get({ from, to }) {
    if (USE_MOCK_DATA) return (await loadMock()).dashboard.get({ from, to })
    return unwrap(await api.get('/dashboard', { params: { from, to } }))
  },
}
