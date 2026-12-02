import { Link } from 'react-router-dom'
import { ArrowRight, CalendarClock, Clock, Eye, Phone } from 'lucide-react'
import Card from '../common/Card'
import Avatar from '../common/Avatar'
import EmptyState from '../common/EmptyState'
import { PRIORITIES } from '../../config/constants'
import { formatRelativeDay, formatShortDate, formatTime, phoneHref, startOfDay, DAY_MS } from '../../utils/format'
import { cn } from '../../utils/classes'

const GROUPS = [
  { key: 'overdue', label: 'Overdue' },
  { key: 'today', label: 'Today' },
  { key: 'upcoming', label: 'Upcoming' },
]

function groupOf(followUpAt) {
  const today = startOfDay().getTime()
  const time = new Date(followUpAt).getTime()
  if (time < today) return 'overdue'
  if (time < today + DAY_MS) return 'today'
  return 'upcoming'
}

const iconLink = 'rounded-lg p-2 text-muted transition-colors hover:bg-white hover:text-primary'

function FollowUpItem({ enquiry, overdue }) {
  const priority = PRIORITIES[enquiry.priority]

  return (
    <li
      className={cn(
        'flex items-center gap-3 rounded-lg border px-3 py-2.5',
        overdue ? 'border-red-100 bg-red-50/50' : 'border-transparent bg-slate-50/70',
      )}
    >
      <Avatar name={enquiry.name} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium text-heading">{enquiry.name}</p>
          {priority && (
            <span className={cn('hidden rounded-md px-1.5 py-px text-[11px] font-medium sm:inline', priority.badge)}>
              {priority.label}
            </span>
          )}
        </div>
        <p className="truncate text-xs text-muted">{enquiry.service}</p>
        {/* Time on small screens */}
        <p className={cn('mt-0.5 flex items-center gap-1 text-xs sm:hidden', overdue ? 'font-medium text-error' : 'text-body')}>
          <Clock className="size-3 shrink-0" aria-hidden="true" />
          {overdue ? `Overdue · ${formatShortDate(enquiry.follow_up_at)}` : formatRelativeDay(enquiry.follow_up_at)}, {formatTime(enquiry.follow_up_at)}
        </p>
      </div>
      <p className={cn('hidden shrink-0 items-center gap-1.5 text-xs sm:flex', overdue ? 'font-medium text-error' : 'text-body')}>
        <Clock className="size-3.5" aria-hidden="true" />
        {overdue ? formatShortDate(enquiry.follow_up_at) : formatRelativeDay(enquiry.follow_up_at)}, {formatTime(enquiry.follow_up_at)}
      </p>
      <div className="flex shrink-0 items-center">
        <a href={phoneHref(enquiry.phone)} className={iconLink} aria-label={`Call ${enquiry.name}`} title="Call">
          <Phone className="size-4" aria-hidden="true" />
        </a>
        <Link to={`/enquiries/${enquiry.id}`} className={iconLink} aria-label={`View details for ${enquiry.name}`} title="View details">
          <Eye className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </li>
  )
}

export default function UpcomingFollowUps({ followUps = [], limit = 6, showViewAll = true, title = 'Upcoming Follow-ups' }) {
  const visible = followUps.slice(0, limit)
  const grouped = GROUPS.map((group) => ({
    ...group,
    items: visible.filter((e) => groupOf(e.follow_up_at) === group.key),
    total: followUps.filter((e) => groupOf(e.follow_up_at) === group.key).length,
  })).filter((group) => group.items.length > 0)

  return (
    <Card
      title={title}
      titleId="follow-ups-title"
      description={followUps.length ? `${followUps.length} scheduled` : 'Your scheduled client follow-ups'}
      action={
        showViewAll &&
        followUps.length > 0 && (
          <Link to="/follow-ups" className="inline-flex items-center gap-1 text-[13px] font-medium text-primary hover:text-primary-hover">
            View all follow-ups
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        )
      }
    >
      {grouped.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No follow-ups scheduled"
          description="When you schedule a follow-up for an enquiry, it will show up here."
        />
      ) : (
        <div className="space-y-5">
          {grouped.map((group) => (
            <div key={group.key}>
              <p className={cn('mb-2 text-xs font-semibold', group.key === 'overdue' ? 'text-error' : 'text-muted')}>
                {group.label} <span className="font-normal">({group.total})</span>
              </p>
              <ul className="space-y-2">
                {group.items.map((enquiry) => (
                  <FollowUpItem key={enquiry.id} enquiry={enquiry} overdue={group.key === 'overdue'} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
