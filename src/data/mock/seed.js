// Fictional development data. No real clients or testimonial names.
// Seeded so every page load produces the same records.

import { FOUNDERS } from '../../config/founders'
import { DEMO_ACCOUNTS } from './demoAccounts'
import { getServicesForFounder } from '../../config/serviceCatalog'
import { DAY_MS, startOfDay } from '../../utils/format'

const HOUR = 3600000

function seededRandom(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const FIRST_NAMES = [
  'Ananya', 'Rahul', 'Priya', 'Vikram', 'Meera', 'Karthik', 'Divya', 'Rohan', 'Lakshmi', 'Aditya',
  'Sneha', 'Nitin', 'Kavya', 'Arun', 'Pooja', 'Suresh', 'Neha', 'Manoj', 'Aishwarya', 'Varun',
  'Deepa', 'Sanjay', 'Riya', 'Harish', 'Anjali', 'Gautham', 'Shreya', 'Naveen', 'Farah', 'Jomon',
  'Tara', 'Imran', 'Nandini', 'Kiran', 'Revathi', 'Abhay',
]
const LAST_NAMES = [
  'Nair', 'Sharma', 'Iyer', 'Reddy', 'Menon', 'Pillai', 'Kumar', 'Rao', 'Das', 'Krishnan',
  'Varma', 'Joshi', 'George', 'Kapoor', 'Mathew', 'Shetty', 'Banerjee', 'Thomas', 'Gupta', 'Hegde',
]
const LOCATIONS = [
  'Hyderabad', 'Bengaluru', 'Kochi', 'Chennai', 'Thiruvananthapuram', 'Mumbai', 'Pune',
  'Coimbatore', 'Kozhikode', 'Thrissur', 'Delhi', 'Dubai',
]
const MESSAGES = [
  'Would like to know the session timings and fees.',
  'Is this available online, or only in person?',
  'Interested in joining the next batch. Please share details.',
  'Could you call me back to discuss which option suits me?',
  'A friend recommended you. I want to understand how the sessions work.',
  'Looking for a weekend slot if possible.',
  'Please share the schedule and duration.',
  null,
]
const NOTES = [
  'Shared fees and timings on WhatsApp.',
  'Prefers calls after 6 pm on weekdays.',
  'Asked about online session options.',
  'Will confirm after checking their schedule.',
  'Sent the programme details by email.',
]

// Services each founder hears about most often (fictional weighting).
const CORE_SERVICES = {
  1: ['counselling', 'trauma-healing', 'eft', 'reiki-healing', 'coaching-consultation', 'corporate-training-discussion', 'personal-transformation-healing', 'spandan'],
  2: ['therapeutic-yoga', 'chetan', 'energy-healing', 'meditations', 'breath-work', 'face-yoga-enquiry', 'reiki-healing', 'mudras'],
}

const SOURCE_WEIGHTS = [
  ['website', 26], ['instagram', 20], ['whatsapp', 18], ['phone_call', 10],
  ['referral', 10], ['facebook', 7], ['direct_contact', 6], ['other', 3],
]
const STATUS_WEIGHTS = [
  ['contacted', 18], ['follow_up', 14], ['converted', 30], ['not_interested', 14], ['closed', 6], ['new', 4],
]
const METHODS = ['whatsapp', 'whatsapp', 'phone_call', 'phone_call', 'email', 'online_meeting', 'in_person']
const FOLLOW_UP_DAY_OFFSETS = [-3, -2, -1, 0, 0, 0, 1, 1, 2, 3, 5, 7, 10]

function pickWeighted(rand, weighted) {
  const total = weighted.reduce((sum, [, w]) => sum + w, 0)
  let roll = rand() * total
  for (const [value, w] of weighted) {
    roll -= w
    if (roll <= 0) return value
  }
  return weighted[0][0]
}
const pick = (rand, list) => list[Math.floor(rand() * list.length)]
const digits = (rand, n) => Array.from({ length: n }, () => Math.floor(rand() * 10)).join('')
const iso = (time) => new Date(time).toISOString()

function makeEnquiry(rand, founderId, now) {
  const services = getServicesForFounder(founderId)
  const core = services.filter((s) => CORE_SERVICES[founderId].includes(s.id))
  const service = rand() < 0.75 ? pick(rand, core) : pick(rand, services)

  const daysAgo = Math.floor(Math.pow(rand(), 1.6) * 120)
  const created = new Date(now - daysAgo * DAY_MS)
  created.setHours(8 + Math.floor(rand() * 13), Math.floor(rand() * 4) * 15, 0, 0)
  if (created.getTime() > now) created.setTime(now - Math.floor(rand() * 4 * HOUR) - 60000)

  const first = pick(rand, FIRST_NAMES)
  const last = pick(rand, LAST_NAMES)
  const whatsapp = `+91 ${pick(rand, ['9', '8', '7'])}${digits(rand, 4)} ${digits(rand, 5)}`
  const source = pickWeighted(rand, SOURCE_WEIGHTS)
  const fromCampaign = source === 'website' && rand() < 0.3

  return {
    name: `${first} ${last}`,
    email: rand() < 0.55 ? `${first}.${last}@example.com`.toLowerCase() : null,
    phone: rand() < 0.35 ? `+91 ${pick(rand, ['9', '8'])}${digits(rand, 4)} ${digits(rand, 5)}` : null,
    whatsapp_number: whatsapp,
    location: rand() < 0.85 ? pick(rand, LOCATIONS) : null,
    category: service.category_id,
    service_id: service.id,
    service_name: service.name,
    assigned_to: founderId,
    source,
    origin_page: source === 'website' ? (rand() < 0.8 ? `/${service.slug}` : '/contact') : null,
    utm_source: fromCampaign ? pick(rand, ['instagram', 'facebook', 'google']) : null,
    utm_medium: fromCampaign ? pick(rand, ['social', 'cpc']) : null,
    utm_campaign: fromCampaign ? pick(rand, ['workshop-launch', 'healing-awareness', 'chetan-batch']) : null,
    message: pick(rand, MESSAGES),
    status: daysAgo <= 3 && rand() < 0.7 ? 'new' : pickWeighted(rand, STATUS_WEIGHTS),
    converted_at: null,
    next_follow_up: null,
    created_at: iso(created),
    updated_at: iso(created),
  }
}

export function createSeed() {
  const now = Date.now()
  const clamp = (t) => Math.min(t, now - 60000)
  const between = (rand, a, b) => a + rand() * Math.max(0, b - a)

  // 1. Enquiries for both founders, numbered in date order.
  const raw = []
  for (const [founderId, count, seed] of [[1, 84, 17], [2, 72, 41]]) {
    const rand = seededRandom(seed)
    for (let i = 0; i < count; i += 1) raw.push(makeEnquiry(rand, founderId, now))
  }
  raw.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
  const enquiries = raw.map((e, i) => ({ id: i + 1, enquiry_no: `SSR-${String(i + 1).padStart(4, '0')}`, ...e }))

  // 2. Follow-ups, activity history and notes for each enquiry.
  const rand = seededRandom(99)
  const followUps = []
  const activities = []
  let followUpId = 0
  let activityId = 0

  const addActivity = (enquiry, type, time, extra = {}) => {
    activityId += 1
    activities.push({ id: activityId, enquiry_id: enquiry.id, type, body: null, meta: {}, created_at: iso(clamp(time)), ...extra })
  }
  const addFollowUp = (enquiry, fields) => {
    followUpId += 1
    const followUp = {
      id: followUpId,
      enquiry_id: enquiry.id,
      method: pick(rand, METHODS),
      notes: null,
      reminder: pick(rand, ['none', '1h', '1d']),
      outcome: null,
      outcome_note: null,
      completed_at: null,
      cancelled_at: null,
      ...fields,
    }
    followUps.push(followUp)
    return followUp
  }

  for (const enquiry of enquiries) {
    const created = new Date(enquiry.created_at).getTime()
    addActivity(enquiry, 'received', created, { meta: { source: enquiry.source } })
    if (enquiry.status === 'new') continue

    const contacted = clamp(created + (2 + rand() * 30) * HOUR)
    addActivity(enquiry, 'contacted', contacted)
    let last = contacted

    const completeOne = (outcome) => {
      const scheduled = between(rand, contacted + HOUR, now - HOUR)
      addActivity(enquiry, 'follow_up_scheduled', contacted + 30 * 60000, { meta: { scheduled_at: iso(scheduled) } })
      const f = addFollowUp(enquiry, {
        scheduled_at: iso(scheduled),
        status: 'completed',
        outcome,
        completed_at: iso(clamp(scheduled + 20 * 60000)),
        created_at: iso(clamp(contacted + 30 * 60000)),
      })
      addActivity(enquiry, 'follow_up_completed', scheduled + 20 * 60000, { meta: { outcome, follow_up_id: f.id } })
      last = Math.max(last, clamp(scheduled + 20 * 60000))
      return scheduled
    }

    switch (enquiry.status) {
      case 'follow_up': {
        if (rand() < 0.4) completeOne('needs_time')
        let scheduled = startOfDay(now).getTime() + pick(rand, FOLLOW_UP_DAY_OFFSETS) * DAY_MS + (9 + Math.floor(rand() * 9)) * HOUR + (rand() < 0.5 ? 0 : 30 * 60000)
        if (scheduled < last + HOUR) scheduled = now + (2 + Math.floor(rand() * 48)) * HOUR
        const scheduledAt = clamp(last + 15 * 60000)
        addFollowUp(enquiry, { scheduled_at: iso(scheduled), status: 'pending', created_at: iso(scheduledAt) })
        addActivity(enquiry, 'follow_up_scheduled', scheduledAt, { meta: { scheduled_at: iso(scheduled) } })
        addActivity(enquiry, 'status_changed', scheduledAt, { meta: { from: 'contacted', to: 'follow_up' } })
        enquiry.next_follow_up = iso(scheduled)
        last = scheduledAt
        break
      }
      case 'converted': {
        const at = clamp(completeOne('booked') + HOUR)
        enquiry.converted_at = iso(at)
        addActivity(enquiry, 'converted', at)
        last = at
        break
      }
      case 'not_interested': {
        const at = clamp(completeOne('not_interested') + 30 * 60000)
        addActivity(enquiry, 'status_changed', at, { meta: { from: 'contacted', to: 'not_interested' } })
        last = at
        break
      }
      case 'closed': {
        const at = clamp(last + 3 * DAY_MS)
        if (rand() < 0.5) {
          addFollowUp(enquiry, { scheduled_at: iso(at), status: 'cancelled', cancelled_at: iso(at), created_at: iso(last) })
          addActivity(enquiry, 'follow_up_cancelled', at)
        }
        addActivity(enquiry, 'status_changed', at, { meta: { from: 'contacted', to: 'closed' } })
        last = at
        break
      }
      default:
        if (rand() < 0.4) completeOne(pick(rand, ['needs_time', 'interested', 'no_response']))
    }

    if (rand() < 0.35) addActivity(enquiry, 'note', contacted + HOUR, { body: pick(rand, NOTES) })
    enquiry.updated_at = iso(last)
  }

  // 3. Notifications, built from each founder's own records.
  let notificationId = 0
  const notifications = []
  const byId = Object.fromEntries(enquiries.map((e) => [e.id, e]))

  for (const e of enquiries) {
    const age = now - new Date(e.created_at).getTime()
    if (e.status === 'new' && age < 4 * DAY_MS) {
      notificationId += 1
      notifications.push({
        id: notificationId,
        founder_id: e.assigned_to,
        type: 'new_enquiry',
        enquiry_id: e.id,
        title: `New enquiry from ${e.name}`,
        message: `${e.service_name} · via ${e.source.replace('_', ' ')}`,
        read_at: age > DAY_MS ? iso(now - HOUR) : null,
        created_at: e.created_at,
      })
    }
  }
  for (const f of followUps.filter((x) => x.status === 'pending')) {
    const e = byId[f.enquiry_id]
    const time = new Date(f.scheduled_at).getTime()
    const overdue = time < now
    if (!overdue && time - now > DAY_MS) continue
    notificationId += 1
    notifications.push({
      id: notificationId,
      founder_id: e.assigned_to,
      type: overdue ? 'overdue_follow_up' : 'upcoming_follow_up',
      enquiry_id: e.id,
      title: overdue ? `Overdue follow-up with ${e.name}` : `Follow-up with ${e.name} coming up`,
      message: e.service_name,
      read_at: null,
      created_at: iso(overdue ? time : Math.max(now - 2 * HOUR, time - DAY_MS)),
    })
  }

  // 4. Profiles. Fictional contact details; the founders can edit them.
  const profiles = {
    1: { ...FOUNDERS[1], email: DEMO_ACCOUNTS[0].email, phone: '+91 90000 00001', profile_image: null },
    2: { ...FOUNDERS[2], email: DEMO_ACCOUNTS[1].email, phone: '+91 90000 00002', profile_image: null },
  }

  return {
    enquiries,
    followUps,
    activities,
    notifications,
    profiles,
    counters: { enquiry: enquiries.length, followUp: followUpId, activity: activityId },
  }
}
