// Demo data for frontend development only. Used when VITE_USE_MOCK_API is not
// "false". Nothing here is secure: the Laravel API must enforce that each
// account only sees its own enquiries.

import { SERVICE_OPTIONS } from '../config/constants'

export const MOCK_PASSWORD = 'password123'

export const MOCK_USERS = [
  { id: 1, name: 'Sarah Thomas', email: 'consultant@example.com', role: 'consultant', profile_image: null },
  { id: 2, name: 'Arjun Menon', email: 'yoga@example.com', role: 'yoga', profile_image: null },
]

// Small seeded random generator so the demo data is the same on every load.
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
  'Sneha', 'Nikhil', 'Kavya', 'Arun', 'Pooja', 'Suresh', 'Neha', 'Manoj', 'Aishwarya', 'Varun',
  'Deepa', 'Sanjay', 'Riya', 'Harish', 'Anjali', 'Gautham', 'Shreya', 'Naveen', 'Fathima', 'Joseph',
]
const LAST_NAMES = [
  'Nair', 'Sharma', 'Iyer', 'Reddy', 'Menon', 'Pillai', 'Kumar', 'Rao', 'Das', 'Krishnan',
  'Varma', 'Joshi', 'George', 'Kapoor', 'Mathew', 'Shetty', 'Banerjee', 'Thomas', 'Gupta', 'Hegde',
]

const SOURCE_WEIGHTS = [
  ['Website', 24], ['Instagram', 22], ['WhatsApp', 18], ['Phone Call', 12],
  ['Referral', 10], ['Facebook', 8], ['Direct Contact', 6],
]
const STATUS_WEIGHTS = [
  ['contacted', 18], ['follow_up', 12], ['converted', 38], ['not_interested', 16], ['new', 6],
]
const PRIORITY_WEIGHTS = [['high', 3], ['medium', 5], ['low', 2]]

const NOTES = {
  consultant: [
    'Looking for help managing work stress and sleep.',
    'Wants to know session duration and pricing.',
    'Asked about online consultation availability.',
    'Referred by a friend, interested in a healing session.',
    'Prefers weekend appointments.',
  ],
  yoga: [
    'Beginner, wants to improve flexibility.',
    'Asked about morning batch timings.',
    'Interested in yoga for back pain.',
    'Wants a corporate workshop for 15 people.',
    'Prefers personal sessions at home.',
  ],
}

function pickWeighted(rand, weighted) {
  const total = weighted.reduce((sum, [, weight]) => sum + weight, 0)
  let roll = rand() * total
  for (const [value, weight] of weighted) {
    roll -= weight
    if (roll <= 0) return value
  }
  return weighted[0][0]
}

const pick = (rand, list) => list[Math.floor(rand() * list.length)]
const digits = (rand, count) => Array.from({ length: count }, () => Math.floor(rand() * 10)).join('')

function generateEnquiries({ role, count, seed, idStart }) {
  const rand = seededRandom(seed)
  const now = new Date()
  const list = []

  for (let i = 0; i < count; i += 1) {
    // Skewed towards recent dates so the trend gently rises.
    const daysAgo = Math.floor(Math.pow(rand(), 1.5) * 180)
    const receivedAt = new Date(now)
    receivedAt.setDate(now.getDate() - daysAgo)
    receivedAt.setHours(8 + Math.floor(rand() * 12), Math.floor(rand() * 4) * 15, 0, 0)
    if (receivedAt > now) receivedAt.setTime(now.getTime() - Math.floor(rand() * 3 * 3600000))

    const first = pick(rand, FIRST_NAMES)
    const last = pick(rand, LAST_NAMES)
    const status = daysAgo <= 4 && rand() < 0.75 ? 'new' : pickWeighted(rand, STATUS_WEIGHTS)

    const enquiry = {
      name: `${first} ${last}`,
      phone: `+91 9${digits(rand, 4)} ${digits(rand, 5)}`,
      email: rand() < 0.6 ? `${first}.${last}@example.com`.toLowerCase() : null,
      service: pick(rand, SERVICE_OPTIONS[role]),
      source: pickWeighted(rand, SOURCE_WEIGHTS),
      status,
      received_at: receivedAt.toISOString(),
      notes: pick(rand, NOTES[role]),
      follow_up_at: null,
      priority: null,
    }

    if (status === 'follow_up') {
      const followUp = new Date(now)
      followUp.setDate(now.getDate() + Math.floor(rand() * 12) - 3)
      followUp.setHours(9 + Math.floor(rand() * 9), rand() < 0.5 ? 0 : 30, 0, 0)
      enquiry.follow_up_at = followUp.toISOString()
      enquiry.priority = pickWeighted(rand, PRIORITY_WEIGHTS)
    }

    list.push(enquiry)
  }

  return list
    .sort((a, b) => new Date(a.received_at) - new Date(b.received_at))
    .map((enquiry, index) => ({ id: `ENQ-${idStart + index}`, ...enquiry }))
    .reverse()
}

// Mutable in-memory store, so demo changes last until the page is reloaded.
export const mockEnquiries = {
  consultant: generateEnquiries({ role: 'consultant', count: 128, seed: 11, idStart: 1001 }),
  yoga: generateEnquiries({ role: 'yoga', count: 96, seed: 29, idStart: 2001 }),
}
