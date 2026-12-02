import { Link } from 'react-router-dom'
import { ArrowRight, CalendarClock, Clock, Eye, Phone } from 'lucide-react'
import Card from '../common/Card'
import Avatar from '../common/Avatar'
import EmptyState from '../common/EmptyState'
import { FOLLOW_UP_METHODS } from '../../config/statusConfig'
import { formatRelativeDay, formatShortDate, formatTime } from '../../utils/format'
import { followUpState } from '../../utils/followups'
import { callNumber, phoneHref } from '../../utils/contact'
import { cn } from '../../utils/classes'

const GROUPS = [
  { key: 'overdue', label: 'Overdue' },
  { key: 'today', label: 'Today' },
  { key: 'upcoming', label: 'Upcoming' },
]

const iconLink = 'rounded-lg p-2 text-muted transition-colors hover:bg-white hover:text-primary'

function FollowUpItem({ followUp, overdue }) {
  const { enquiry } = followUp
  const call = phoneHref(callNumber(enquiry))
  const when = overdue
    ? `Overdue · ${formatShortDate(followUp.scheduled_at)}, ${formatTime(followUp.scheduled_at)}`
    : `${formatRelativeDay(followUp.scheduled_at)}, ${formatTime(followUp.scheduled_at)}`

  return (
    <li className={cn('flex items-center gap-3 rounded-lg border px-3 py-2.5', overdue ? 'border-red-100 bg-red-50/50' : 'border-transparent bg-slate-50/70')}>
      <Avatar name={enquiry.name} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-heading">{enquiry.name}</p>
        <p className="truncate text-xs text-muted">
          {enquiry.service_name} · {FOLLOW_UP_METHODS[followUp.method]}
        </p>
        <p className={cn('mt-0.5 flex items-center gap-1 text-xs sm:hidden', overdue ? 'font-medium text-error' : 'text-body')}>
          <Clock className="size-3 shrink-0" aria-hidden="true" />
          {when}
        </p>
      </div>
      <p className={cn('hidden shrink-0 items-center gap-1.5 text-xs sm:flex', overdue ? 'font-medium text-error' : 'text-body')}>
        <Clock className="size-3.5" aria-hidden="true" />
        {when}
      </p>
      <div className="flex shrink-0 items-center">
        {call && (
          <a href={call} className={iconLink} aria-label={`Call ${enquiry.name}`} title="Call">
            <Phone className="size-4" aria-hidden="true" />
          </a>
        )}
        <Link to={`/enquiries/${followUp.enquiry_id}`} className={iconLink} aria-label={`View enquiry from ${enquiry.name}`} title="View details">
          <Eye className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </li>
  )
}

// Pending follow-ups, grouped into Overdue / Today / Upcoming.
export default function UpcomingFollowUps({ followUps = [], limit = 6 }) {
  const states = followUps.map((f) => [f, followUpState(f)])
  const visible = states.slice(0, limit)
  const groups = GROUPS.map((g) => ({
    ...g,
    items: visible.filter(([, s]) => s === g.key).map(([f]) => f),
    total: states.filter(([, s]) => s === g.key).length,
  })).filter((g) => g.items.length > 0)

  return (
    <Card
      title="Upcoming Follow-ups"
      titleId="follow-ups-title"
      description={followUps.length ? `${followUps.length} pending` : 'Your scheduled client conversations'}
      action={
        <Link to="/follow-ups" className="inline-flex items-center gap-1 text-[13px] font-medium text-primary hover:text-primary-hover">
          View all follow-ups
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      }
    >
      {groups.length === 0 ? (
        <EmptyState icon={CalendarClock} title="No follow-ups scheduled" description="When you schedule a follow-up for an enquiry, it will show up here." />
      ) : (
        <div className="space-y-5">
          {groups.map((g) => (
            <div key={g.key}>
              <p className={cn('mb-2 text-xs font-semibold', g.key === 'overdue' ? 'text-error' : 'text-muted')}>
                {g.label} <span className="font-normal">({g.total})</span>
              </p>
              <ul className="space-y-2">
                {g.items.map((f) => (
                  <FollowUpItem key={f.id} followUp={f} overdue={g.key === 'overdue'} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
