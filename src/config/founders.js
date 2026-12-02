// The two founder accounts. Ids must match the Laravel users table.
// Display details only: the server decides who is signed in.

export const ROLE_LABELS = {
  consultant: 'Consultant',
  yoga: 'Yoga & Healing',
}

export const FOUNDERS = {
  1: {
    id: 1,
    name: 'Sreeparvathy C M',
    role: 'consultant',
    designation: 'Trauma-Informed Wellness Coach, Emotional Wellness Practitioner, Educator & Mentor',
    short_designation: 'Trauma-Informed Wellness Coach',
    profile_url: 'https://sshealingrays.com/sreeparvathy',
    areas: [
      'Trauma-Informed Coaching',
      'Emotional Wellness',
      'EFT',
      'Reiki & Energy Healing',
      'Personal Coaching',
      'Corporate Training',
      'Emotional Intelligence',
      'Workplace Wellbeing',
      'Educational and Institutional Training',
    ],
  },
  2: {
    id: 2,
    name: 'Sravanti',
    role: 'yoga',
    designation: 'Energy Healing Practitioner, Inner Transformation Coach & Therapeutic Yoga Teacher',
    short_designation: 'Therapeutic Yoga Teacher',
    profile_url: 'https://sshealingrays.com/sravanti',
    areas: [
      'Therapeutic Yoga',
      'Face Yoga',
      'Asana & Mindful Movement',
      'Pranayama & Breathwork',
      'Mudras',
      'Relaxation Techniques',
      'Guided Meditation',
      'Energy Healing',
      'Personal Transformation',
      'CHETAN Programme',
    ],
  },
}

export const getFounder = (id) => FOUNDERS[id] ?? null
export const getFounderName = (id) => FOUNDERS[id]?.name ?? 'Unassigned'
