/*
 * Development-only stand-in for the Laravel API. Loaded through a dynamic
 * import that only runs when USE_MOCK_DATA is true (never in production builds).
 *
 * Like the real backend, every call is scoped to the signed-in founder, worked
 * out from the session token. Changes are kept in sessionStorage, so they
 * survive a page refresh but reset when the browser tab is closed.
 */

import { createSeed } from './seed'
import { getService } from '../../config/serviceCatalog'
import { ENQUIRY_SOURCES, STATUS_ORDER } from '../../config/statusConfig'
import { DAY_MS, formatShortDate } from '../../utils/format'
import { followUpState } from '../../utils/followups'
import { getStoredToken } from '../../services/api'

const STORAGE_KEY = 'ssh_mock_db_v1'

function loadDb() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY))
    if (saved?.enquiries && saved?.profiles) return saved
  } catch {
    // Fall through to fresh demo data.
  }
  return createSeed()
}

const db = loadDb()

function save() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // Storage full (e.g. a large demo photo): changes stay in memory only.
  }
}

// Wraps a write so the demo data is saved after it succeeds.
const persisted = (fn) => async (...args) => {
  const result = await fn(...args)
  save()
  return result
}
const TOKEN_PREFIX = 'mock-session-'

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))
const nowIso = () => new Date().toISOString()
const clone = (value) => structuredClone(value)

function httpError(status, message, errors) {
  const error = new Error(message)
  error.response = { status, data: { message, errors } }
  return error
}

function currentFounderId() {
  const id = Number(getStoredToken()?.replace(TOKEN_PREFIX, ''))
  if (!db.profiles[id]) throw httpError(401, 'Your session has expired. Please sign in again.')
  return id
}

const ownEnquiries = (founderId) => db.enquiries.filter((e) => e.assigned_to === founderId)

function ownEnquiry(founderId, id) {
  const enquiry = db.enquiries.find((e) => e.id === Number(id) && e.assigned_to === founderId)
  if (!enquiry) throw httpError(404, 'Enquiry not found.')
  return enquiry
}

function ownFollowUp(founderId, id) {
  const followUp = db.followUps.find((f) => f.id === Number(id))
  if (!followUp) throw httpError(404, 'Follow-up not found.')
  ownEnquiry(founderId, followUp.enquiry_id)
  return followUp
}

function addActivity(enquiryId, type, extra = {}) {
  db.counters.activity += 1
  const activity = { id: db.counters.activity, enquiry_id: enquiryId, type, body: null, meta: {}, created_at: nowIso(), ...extra }
  db.activities.push(activity)
  return activity
}

function syncNextFollowUp(enquiry) {
  const next = db.followUps
    .filter((f) => f.enquiry_id === enquiry.id && f.status === 'pending')
    .sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at))[0]
  enquiry.next_follow_up = next?.scheduled_at ?? null
  enquiry.updated_at = nowIso()
}

function changeStatus(enquiry, status, convertedAt) {
  if (enquiry.status === status) return
  const from = enquiry.status
  enquiry.status = status
  enquiry.updated_at = nowIso()
  if (status === 'converted') {
    enquiry.converted_at = convertedAt ?? nowIso()
    addActivity(enquiry.id, 'converted', { meta: { from, converted_at: enquiry.converted_at } })
  } else if (status === 'contacted') {
    addActivity(enquiry.id, 'contacted', { meta: { from } })
  } else {
    addActivity(enquiry.id, 'status_changed', { meta: { from, to: status } })
  }
}

const withEnquiry = (followUp) => {
  const e = db.enquiries.find((x) => x.id === followUp.enquiry_id)
  return {
    ...clone(followUp),
    enquiry: {
      id: e.id,
      enquiry_no: e.enquiry_no,
      name: e.name,
      service_name: e.service_name,
      category: e.category,
      whatsapp_number: e.whatsapp_number,
      phone: e.phone,
      email: e.email,
      status: e.status,
    },
  }
}

const inDateRange = (iso, from, to) => {
  const t = new Date(iso).getTime()
  if (from && t < new Date(`${from}T00:00`).getTime()) return false
  if (to && t >= new Date(`${to}T00:00`).getTime() + DAY_MS) return false
  return true
}

function validateEnquiryPayload(founderId, payload) {
  const service = getService(payload.service_id)
  if (!service || service.category_id !== payload.category || !service.founders.includes(founderId)) {
    throw httpError(422, 'This service is not available for your account.', { service_id: ['Choose one of your services.'] })
  }
  return service
}

/* ------------------------------------------------------------------ auth */

export const auth = {
  async login({ email, password }) {
    await delay(500)
    const founder = Object.values(db.profiles).find((p) => p.email === email.trim().toLowerCase())
    // Demo mode checks only the email. Passwords are never stored in the frontend.
    if (!founder || !password || password.length < 6) throw httpError(422, 'Incorrect email or password.')
    return { token: `${TOKEN_PREFIX}${founder.id}`, user: clone(founder) }
  },
  async me() {
    await delay(150)
    return clone(db.profiles[currentFounderId()])
  },
  async logout() {
    await delay(100)
  },
}

/* ------------------------------------------------------------- enquiries */

const SORTERS = {
  created_at: (a, b) => new Date(a.created_at) - new Date(b.created_at),
  enquiry_no: (a, b) => a.id - b.id,
  name: (a, b) => a.name.localeCompare(b.name),
  service_name: (a, b) => a.service_name.localeCompare(b.service_name),
  status: (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status),
  next_follow_up: (a, b) => {
    if (!a.next_follow_up) return b.next_follow_up ? 1 : 0
    if (!b.next_follow_up) return -1
    return new Date(a.next_follow_up) - new Date(b.next_follow_up)
  },
}

export const enquiries = {
  async list({ q, category, service, status, source, from, to, sort = 'created_at', dir = 'desc', page = 1, per_page = 10 } = {}) {
    await delay()
    const founderId = currentFounderId()
    const term = q?.trim().toLowerCase()
    const termDigits = term?.replace(/\D/g, '')

    let rows = ownEnquiries(founderId).filter((e) => {
      if (category && e.category !== category) return false
      if (service && e.service_id !== service) return false
      if (status && e.status !== status) return false
      if (source && e.source !== source) return false
      if (!inDateRange(e.created_at, from, to)) return false
      if (term) {
        const text = [e.name, e.enquiry_no, e.email, e.location, e.service_name].filter(Boolean).join(' ').toLowerCase()
        const phones = `${e.whatsapp_number} ${e.phone ?? ''}`.replace(/\D/g, '')
        if (!text.includes(term) && !(termDigits.length >= 3 && phones.includes(termDigits))) return false
      }
      return true
    })

    const sorter = SORTERS[sort] ?? SORTERS.created_at
    rows = rows.sort((a, b) => (dir === 'asc' ? sorter(a, b) : sorter(b, a)))

    const perPage = Math.min(Number(per_page) || 10, 100)
    const lastPage = Math.max(1, Math.ceil(rows.length / perPage))
    const current = Math.min(Math.max(1, Number(page) || 1), lastPage)
    return {
      data: clone(rows.slice((current - 1) * perPage, current * perPage)),
      meta: { current_page: current, last_page: lastPage, per_page: perPage, total: rows.length },
    }
  },

  async options() {
    await delay(150)
    return ownEnquiries(currentFounderId())
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map((e) => ({
        id: e.id,
        enquiry_no: e.enquiry_no,
        name: e.name,
        service_name: e.service_name,
        status: e.status,
        has_pending_follow_up: Boolean(e.next_follow_up),
      }))
  },

  async get(id) {
    await delay()
    const enquiry = ownEnquiry(currentFounderId(), id)
    return {
      ...clone(enquiry),
      follow_ups: db.followUps
        .filter((f) => f.enquiry_id === enquiry.id)
        .sort((a, b) => new Date(b.scheduled_at) - new Date(a.scheduled_at))
        .map(clone),
      activities: db.activities
        .filter((a) => a.enquiry_id === enquiry.id)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id)
        .map(clone),
    }
  },

  create: persisted(async (payload) => {
    await delay(500)
    const founderId = currentFounderId()
    const service = validateEnquiryPayload(founderId, payload)
    db.counters.enquiry += 1
    const id = db.counters.enquiry
    const enquiry = {
      id,
      enquiry_no: `SSR-${String(id).padStart(4, '0')}`,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      whatsapp_number: payload.whatsapp_number,
      location: payload.location,
      category: service.category_id,
      service_id: service.id,
      service_name: service.name,
      assigned_to: founderId,
      source: payload.source,
      origin_page: null,
      utm_source: null,
      utm_medium: null,
      utm_campaign: null,
      message: payload.message,
      status: 'new',
      converted_at: null,
      next_follow_up: null,
      created_at: nowIso(),
      updated_at: nowIso(),
    }
    db.enquiries.push(enquiry)
    addActivity(id, 'received', { meta: { source: payload.source, manual: true } })
    if (payload.status && payload.status !== 'new') changeStatus(enquiry, payload.status)
    return clone(enquiry)
  }),

  update: persisted(async (id, payload) => {
    await delay(500)
    const founderId = currentFounderId()
    const enquiry = ownEnquiry(founderId, id)
    const service = validateEnquiryPayload(founderId, payload)
    Object.assign(enquiry, {
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      whatsapp_number: payload.whatsapp_number,
      location: payload.location,
      category: service.category_id,
      service_id: service.id,
      service_name: service.name,
      source: payload.source,
      message: payload.message,
      updated_at: nowIso(),
    })
    addActivity(enquiry.id, 'details_updated')
    return clone(enquiry)
  }),

  updateStatus: persisted(async (id, { status, converted_at }) => {
    await delay(400)
    if (!STATUS_ORDER.includes(status)) throw httpError(422, 'Unknown status.')
    const enquiry = ownEnquiry(currentFounderId(), id)
    changeStatus(enquiry, status, converted_at)
    return clone(enquiry)
  }),

  async listNotes(id) {
    await delay(200)
    const enquiry = ownEnquiry(currentFounderId(), id)
    return db.activities.filter((a) => a.enquiry_id === enquiry.id && a.type === 'note').map(clone)
  },

  addNote: persisted(async (id, { body }) => {
    await delay(300)
    const enquiry = ownEnquiry(currentFounderId(), id)
    if (!body?.trim()) throw httpError(422, 'Write a note first.')
    enquiry.updated_at = nowIso()
    return clone(addActivity(enquiry.id, 'note', { body: body.trim() }))
  }),
}

/* ------------------------------------------------------------ follow-ups */

export const followUps = {
  async list({ tab = 'all', q } = {}) {
    await delay()
    const founderId = currentFounderId()
    const ids = new Set(ownEnquiries(founderId).map((e) => e.id))
    const now = Date.now()
    const own = db.followUps.filter((f) => ids.has(f.enquiry_id))

    const summary = { today: 0, upcoming: 0, overdue: 0, completed: 0 }
    for (const f of own) {
      const state = followUpState(f, now)
      if (state in summary) summary[state] += 1
    }

    const term = q?.trim().toLowerCase()
    let rows = own
      .filter((f) => tab === 'all' || followUpState(f, now) === tab)
      .map(withEnquiry)
      .filter((f) => !term || `${f.enquiry.name} ${f.enquiry.service_name} ${f.enquiry.enquiry_no}`.toLowerCase().includes(term))

    // Pending first (soonest first), then the rest (most recent first).
    rows = rows.sort((a, b) => {
      if ((a.status === 'pending') !== (b.status === 'pending')) return a.status === 'pending' ? -1 : 1
      const diff = new Date(a.scheduled_at) - new Date(b.scheduled_at)
      return a.status === 'pending' ? diff : -diff
    })

    return { data: rows, summary }
  },

  create: persisted(async ({ enquiry_id, scheduled_at, method, notes, reminder }) => {
    await delay(400)
    const enquiry = ownEnquiry(currentFounderId(), enquiry_id)
    if (new Date(scheduled_at).getTime() <= Date.now()) {
      throw httpError(422, 'Choose a time in the future.', { scheduled_at: ['Choose a time in the future.'] })
    }
    if (db.followUps.some((f) => f.enquiry_id === enquiry.id && f.status === 'pending')) {
      throw httpError(422, 'This enquiry already has a pending follow-up. Reschedule it instead.')
    }
    db.counters.followUp += 1
    const followUp = {
      id: db.counters.followUp,
      enquiry_id: enquiry.id,
      scheduled_at,
      method,
      status: 'pending',
      notes: notes || null,
      reminder: reminder || 'none',
      outcome: null,
      outcome_note: null,
      completed_at: null,
      cancelled_at: null,
      created_at: nowIso(),
    }
    db.followUps.push(followUp)
    addActivity(enquiry.id, 'follow_up_scheduled', { meta: { scheduled_at, method } })
    if (['new', 'contacted'].includes(enquiry.status)) changeStatus(enquiry, 'follow_up')
    syncNextFollowUp(enquiry)
    return withEnquiry(followUp)
  }),

  // PATCH /follow-ups/:id: reschedule, complete or cancel.
  update: persisted(async (id, changes) => {
    await delay(400)
    const founderId = currentFounderId()
    const followUp = ownFollowUp(founderId, id)
    const enquiry = ownEnquiry(founderId, followUp.enquiry_id)
    if (followUp.status !== 'pending') throw httpError(422, 'Only pending follow-ups can be changed.')

    if (changes.status === 'completed') {
      Object.assign(followUp, {
        status: 'completed',
        outcome: changes.outcome,
        outcome_note: changes.outcome_note || null,
        completed_at: nowIso(),
      })
      addActivity(enquiry.id, 'follow_up_completed', { meta: { outcome: changes.outcome }, body: changes.outcome_note || null })
    } else if (changes.status === 'cancelled') {
      Object.assign(followUp, { status: 'cancelled', cancelled_at: nowIso() })
      addActivity(enquiry.id, 'follow_up_cancelled')
    } else if (changes.scheduled_at) {
      if (new Date(changes.scheduled_at).getTime() <= Date.now()) throw httpError(422, 'Choose a time in the future.')
      const previous = followUp.scheduled_at
      Object.assign(followUp, {
        scheduled_at: changes.scheduled_at,
        method: changes.method ?? followUp.method,
        notes: changes.notes ?? followUp.notes,
        reminder: changes.reminder ?? followUp.reminder,
      })
      addActivity(enquiry.id, 'follow_up_rescheduled', { meta: { from: previous, scheduled_at: changes.scheduled_at } })
    }

    syncNextFollowUp(enquiry)
    return withEnquiry(followUp)
  }),
}

/* ------------------------------------------------------------- dashboard */

function buildActivitySeries(rows, from, to) {
  const start = new Date(`${from}T00:00`).getTime()
  const end = new Date(`${to}T00:00`).getTime() + DAY_MS
  const days = Math.round((end - start) / DAY_MS)
  const step = days > 62 ? 7 : 1
  const series = []
  for (let t = start; t < end; t += step * DAY_MS) {
    const next = Math.min(t + step * DAY_MS, end)
    series.push({
      label: formatShortDate(t),
      count: rows.filter((e) => {
        const time = new Date(e.created_at).getTime()
        return time >= t && time < next
      }).length,
    })
  }
  return { series, bucket: step === 7 ? 'week' : 'day' }
}

export const dashboard = {
  async get({ from, to }) {
    await delay(400)
    const founderId = currentFounderId()
    const all = ownEnquiries(founderId)
    const rows = all.filter((e) => inDateRange(e.created_at, from, to))

    const span = new Date(`${to}T00:00`) - new Date(`${from}T00:00`) + DAY_MS
    const prevFrom = new Date(new Date(`${from}T00:00`).getTime() - span)
    const previous = all.filter((e) => {
      const t = new Date(e.created_at).getTime()
      return t >= prevFrom.getTime() && t < new Date(`${from}T00:00`).getTime()
    })

    const count = (list, key, value) => list.filter((e) => e[key] === value).length
    const ids = new Set(all.map((e) => e.id))
    const pending = db.followUps
      .filter((f) => ids.has(f.enquiry_id) && f.status === 'pending')
      .sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at))

    const serviceCounts = {}
    for (const e of rows) serviceCounts[e.service_id] = (serviceCounts[e.service_id] ?? 0) + 1

    const { series, bucket } = buildActivitySeries(rows, from, to)

    return {
      stats: {
        total: rows.length,
        new: count(rows, 'status', 'new'),
        pending_follow_ups: pending.length,
        converted: count(rows, 'status', 'converted'),
      },
      comparison: previous.length ? { total: previous.length, converted: count(previous, 'status', 'converted') } : null,
      activity: series,
      activity_bucket: bucket,
      status_breakdown: STATUS_ORDER.map((status) => ({ status, count: count(rows, 'status', status) })),
      services: Object.entries(serviceCounts)
        .map(([service_id, value]) => ({ service_id, service_name: getService(service_id)?.name ?? service_id, count: value }))
        .sort((a, b) => b.count - a.count),
      sources: Object.keys(ENQUIRY_SOURCES)
        .map((source) => ({ source, count: count(rows, 'source', source) }))
        .sort((a, b) => b.count - a.count),
      upcoming_follow_ups: pending.slice(0, 20).map(withEnquiry),
      recent_enquiries: clone([...rows].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5)),
    }
  },
}

/* --------------------------------------------------------- notifications */

export const notifications = {
  async list() {
    await delay(200)
    const founderId = currentFounderId()
    return db.notifications
      .filter((n) => n.founder_id === founderId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 15)
      .map(clone)
  },
  markRead: persisted(async (id) => {
    await delay(100)
    const founderId = currentFounderId()
    const n = db.notifications.find((x) => x.id === Number(id) && x.founder_id === founderId)
    if (!n) throw httpError(404, 'Notification not found.')
    n.read_at ??= nowIso()
    return clone(n)
  }),
}

/* --------------------------------------------------------------- profile */

export const profile = {
  async get() {
    await delay(200)
    return clone(db.profiles[currentFounderId()])
  },
  update: persisted(async ({ name, phone, designation, profile_image }) => {
    await delay(500)
    const p = db.profiles[currentFounderId()]
    Object.assign(p, { name, phone, designation, ...(profile_image !== undefined && { profile_image }) })
    return clone(p)
  }),
  async changePassword() {
    await delay(400)
    throw httpError(503, 'Password changes need the live server. Nothing was changed.')
  },
}
