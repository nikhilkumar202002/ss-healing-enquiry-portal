import { DAY_MS, startOfDay } from './format'

// pending → overdue / today / upcoming, derived from the scheduled time.
export function followUpState(followUp, now = Date.now()) {
  if (followUp.status !== 'pending') return followUp.status
  const time = new Date(followUp.scheduled_at).getTime()
  if (time < now) return 'overdue'
  const today = startOfDay(now).getTime()
  return time < today + DAY_MS ? 'today' : 'upcoming'
}
