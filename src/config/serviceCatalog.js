/*
 * SS Healing Rays service catalogue.
 *
 * `founders` lists who can receive enquiries for each service (1 = Sreeparvathy,
 * 2 = Sravanti). These assignments are PROPOSED and awaiting client
 * confirmation: change them here only. When the Laravel API serves GET /services,
 * this file becomes the fallback.
 */

export const BOTH = [1, 2]
const SREEPARVATHY = [1]
const SRAVANTI = [2]

export const CATEGORIES = [
  { id: 'healings', name: 'Healings' },
  { id: 'training', name: 'Training' },
  { id: 'courses', name: 'Courses on Wellness' },
  { id: 'workshops', name: 'Workshops' },
  { id: 'consultations', name: 'Consultations & Calls' },
]

export const SERVICES = [
  // Healings
  { id: 'reiki-healing', slug: 'reiki-healing', category_id: 'healings', name: 'Reiki Healing', founders: BOTH },
  { id: 'crystal-healing', slug: 'crystal-healing', category_id: 'healings', name: 'Crystal Healing', founders: BOTH },
  { id: 'angel-healing', slug: 'angel-healing', category_id: 'healings', name: 'Angel Healing', founders: BOTH },
  { id: 'energy-healing', slug: 'energy-healing', category_id: 'healings', name: 'Energy Healing', founders: BOTH },
  { id: 'eft', slug: 'eft', category_id: 'healings', name: 'EFT', founders: SREEPARVATHY },
  { id: 'counselling', slug: 'counselling', category_id: 'healings', name: 'Counselling', founders: SREEPARVATHY },
  { id: 'trauma-healing', slug: 'trauma-healing', category_id: 'healings', name: 'Trauma Healing', founders: SREEPARVATHY },
  {
    id: 'personal-transformation-healing',
    slug: 'personal-transformation-healing',
    category_id: 'healings',
    name: 'Personal Transformation Healing',
    founders: BOTH,
  },
  { id: 'meditations', slug: 'meditations', category_id: 'healings', name: 'Meditations', founders: SRAVANTI },
  { id: 'tarot-card-reading', slug: 'tarot-card-reading', category_id: 'healings', name: 'Tarot Card Reading', founders: BOTH },
  { id: 'therapeutic-yoga', slug: 'therapeutic-yoga', category_id: 'healings', name: 'Therapeutic Yoga', founders: SRAVANTI },

  // Training
  {
    id: 'reiki-training',
    slug: 'reiki-shiki-ryoho-karuna-reiki',
    category_id: 'training',
    name: 'Reiki – Shiki Ryoho & Karuna Reiki – All Levels',
    founders: BOTH,
  },
  { id: 'crystal-therapy', slug: 'crystal-therapy', category_id: 'training', name: 'Crystal Therapy', founders: BOTH },
  { id: 'angel-therapy', slug: 'angel-therapy', category_id: 'training', name: 'Angel Therapy', founders: BOTH },
  { id: 'eft-training', slug: 'eft-training', category_id: 'training', name: 'EFT', founders: SREEPARVATHY },

  // Courses on Wellness
  { id: 'spandan', slug: 'spandan', category_id: 'courses', name: 'Spandan', founders: BOTH },
  { id: 'chetan', slug: 'chetan', category_id: 'courses', name: 'Chetan', founders: SRAVANTI },

  // Workshops
  { id: 'energy-reset', slug: 'energy-reset', category_id: 'workshops', name: 'Energy Reset', founders: BOTH },
  { id: 'language-of-crystals', slug: 'language-of-crystals', category_id: 'workshops', name: 'Language of Crystals', founders: BOTH },
  { id: 'gratitude', slug: 'gratitude', category_id: 'workshops', name: 'Gratitude', founders: BOTH },
  { id: 'loving-yourself', slug: 'loving-yourself', category_id: 'workshops', name: 'Loving Yourself', founders: BOTH },
  { id: 'breath-work', slug: 'breath-work', category_id: 'workshops', name: 'Breath Work', founders: SRAVANTI },
  { id: 'mudras', slug: 'mudras', category_id: 'workshops', name: 'Mudras', founders: SRAVANTI },
  { id: 'relaxation', slug: 'relaxation', category_id: 'workshops', name: 'Relaxation', founders: SRAVANTI },
  { id: 'money-manifestation', slug: 'money-manifestation', category_id: 'workshops', name: 'Money Manifestation', founders: BOTH },
  { id: 'energy-routine', slug: 'energy-routine', category_id: 'workshops', name: 'Energy Routine', founders: BOTH },
  { id: 'abundance-program', slug: 'abundance-program', category_id: 'workshops', name: 'Abundance Program', founders: BOTH },
  {
    id: 'reprogram-with-meditation',
    slug: 'reprogram-with-meditation',
    category_id: 'workshops',
    name: 'Reprogram with Meditation',
    founders: SRAVANTI,
  },
  { id: 'colour-meditation', slug: 'colour-meditation', category_id: 'workshops', name: 'Colour Meditation', founders: SRAVANTI },

  // Founder-specific enquiry types (not website services)
  { id: 'coaching-consultation', slug: 'coaching-consultation', category_id: 'consultations', name: 'Coaching Consultation', founders: SREEPARVATHY },
  {
    id: 'corporate-training-discussion',
    slug: 'corporate-training-discussion',
    category_id: 'consultations',
    name: 'Corporate Training Discussion',
    founders: SREEPARVATHY,
  },
  {
    id: 'institutional-training-discussion',
    slug: 'institutional-training-discussion',
    category_id: 'consultations',
    name: 'Educational / Institutional Training',
    founders: SREEPARVATHY,
  },
  { id: 'face-yoga-enquiry', slug: 'face-yoga', category_id: 'consultations', name: 'Face Yoga Enquiry', founders: SRAVANTI },
  { id: 'clarity-call', slug: 'clarity-call', category_id: 'consultations', name: 'Clarity Call', founders: BOTH },
]

const SERVICE_MAP = Object.fromEntries(SERVICES.map((s) => [s.id, s]))
const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))

export const getService = (id) => SERVICE_MAP[id] ?? null
export const getCategory = (id) => CATEGORY_MAP[id] ?? null
export const getCategoryName = (id) => CATEGORY_MAP[id]?.name ?? '—'

export const getServicesForFounder = (founderId, categoryId) =>
  SERVICES.filter((s) => s.founders.includes(founderId) && (!categoryId || s.category_id === categoryId))

export const getCategoriesForFounder = (founderId) =>
  CATEGORIES.filter((c) => SERVICES.some((s) => s.category_id === c.id && s.founders.includes(founderId)))
