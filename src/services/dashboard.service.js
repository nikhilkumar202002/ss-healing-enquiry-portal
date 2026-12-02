import { api, unwrap, mockDelay, USE_MOCK_API } from './api'
import { mockEnquiries } from '../data/mockData'
import { sortFollowUps } from './enquiry.service'
import { DATE_RANGES, ENQUIRY_SOURCES, STATUS_ORDER } from '../config/constants'
import { DAY_MS, formatShortDate, startOfDay } from '../utils/format'

/*
 * Expected dashboard shape (mock and API):
 * {
 *   stats: { total, new, pending_follow_ups, converted },
 *   comparison: { total, converted } | null,   // previous period of the same length
 *   status_breakdown: [{ status, count }],
 *   sources: [{ source, count }],
 *   trend: { weekly: [{ label, count }], monthly: [{ label, count }] },
 *   follow_ups: [enquiry],
 *   recent_enquiries: [enquiry],
 * }
 */

const time = (iso) => new Date(iso).getTime()
const countBy = (list, key, value) => list.filter((item) => item[key] === value).length

function buildWeeklyTrend(enquiries) {
  const end = startOfDay().getTime() + DAY_MS
  return Array.from({ length: 12 }, (_, i) => {
    const to = end - (11 - i) * 7 * DAY_MS
    const from = to - 7 * DAY_MS
    return {
      label: formatShortDate(from),
      count: enquiries.filter((e) => time(e.received_at) >= from && time(e.received_at) < to).length,
    }
  })
}

function buildMonthlyTrend(enquiries) {
  const now = new Date()
  return Array.from({ length: 6 }, (_, i) => {
    const from = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
    const to = new Date(from.getFullYear(), from.getMonth() + 1, 1)
    return {
      label: from.toLocaleString('en-IN', { month: 'short' }),
      count: enquiries.filter((e) => time(e.received_at) >= from && time(e.received_at) < to).length,
    }
  })
}

function buildMockDashboard(role, range) {
  const all = mockEnquiries[role] ?? []
  const days = DATE_RANGES.find((r) => r.value === range)?.days ?? null
  const now = Date.now()

  const current = days ? all.filter((e) => time(e.received_at) >= now - days * DAY_MS) : all
  const previous = days
    ? all.filter((e) => {
        const t = time(e.received_at)
        return t >= now - 2 * days * DAY_MS && t < now - days * DAY_MS
      })
    : null

  return {
    stats: {
      total: current.length,
      new: countBy(current, 'status', 'new'),
      pending_follow_ups: sortFollowUps(all).length,
      converted: countBy(current, 'status', 'converted'),
    },
    comparison: previous ? { total: previous.length, converted: countBy(previous, 'status', 'converted') } : null,
    status_breakdown: STATUS_ORDER.map((status) => ({ status, count: countBy(current, 'status', status) })).filter(
      (s) => s.status !== 'closed' || s.count > 0,
    ),
    sources: ENQUIRY_SOURCES.map((source) => ({ source, count: countBy(current, 'source', source) })).sort(
      (a, b) => b.count - a.count,
    ),
    trend: { weekly: buildWeeklyTrend(all), monthly: buildMonthlyTrend(all) },
    follow_ups: sortFollowUps(all),
    recent_enquiries: current.slice(0, 5),
  }
}

function buildMockNotifications(role) {
  const all = mockEnquiries[role] ?? []
  const today = startOfDay().getTime()

  const overdue = sortFollowUps(all)
    .filter((e) => time(e.follow_up_at) < today)
    .map((e) => ({
      id: `follow-up-${e.id}`,
      type: 'follow_up',
      title: `Overdue follow-up with ${e.name}`,
      description: e.service,
      time: e.follow_up_at,
      href: `/enquiries/${e.id}`,
    }))

  const fresh = all
    .filter((e) => e.status === 'new')
    .slice(0, 4)
    .map((e) => ({
      id: `enquiry-${e.id}`,
      type: 'enquiry',
      title: `New enquiry from ${e.name}`,
      description: `${e.service} · via ${e.source}`,
      time: e.received_at,
      href: `/enquiries/${e.id}`,
    }))

  return [...fresh, ...overdue].sort((a, b) => time(b.time) - time(a.time)).slice(0, 6)
}

export const dashboardService = {
  async getDashboard({ role, range }) {
    if (USE_MOCK_API) {
      await mockDelay(450)
      return buildMockDashboard(role, range)
    }
    return unwrap(await api.get('/dashboard', { params: { range } }))
  },

  async getNotifications({ role }) {
    if (USE_MOCK_API) {
      await mockDelay(200)
      return buildMockNotifications(role)
    }
    // No notifications endpoint is defined yet; the dropdown shows its empty state.
    return []
  },
}
