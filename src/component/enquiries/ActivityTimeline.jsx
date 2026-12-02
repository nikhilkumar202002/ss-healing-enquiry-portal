import { BadgeCheck, CalendarClock, CalendarPlus, CircleCheck, CircleX, Inbox, Pencil, PhoneCall, RefreshCw, StickyNote } from 'lucide-react'
import { FOLLOW_UP_METHODS, FOLLOW_UP_OUTCOMES, STATUSES, sourceLabel } from '../../config/statusConfig'
import { formatDate, formatDateTime } from '../../utils/format'
import { cn } from '../../utils/classes'

const statusName = (s) => STATUSES[s]?.label ?? s

function describe(activity) {
  const { type, meta = {} } = activity
  switch (type) {
    case 'received':
      return {
        icon: Inbox,
        tone: 'bg-blue-50 text-info',
        title: meta.manual ? `Enquiry added manually · ${sourceLabel(meta.source)}` : `Enquiry received via ${sourceLabel(meta.source)}`,
      }
    case 'contacted':
      return { icon: PhoneCall, tone: 'bg-lavender text-primary', title: 'Client contacted' }
    case 'status_changed':
      return { icon: RefreshCw, tone: 'bg-slate-100 text-slate-600', title: `Status changed from ${statusName(meta.from)} to ${statusName(meta.to)}` }
    case 'converted':
      return {
        icon: BadgeCheck,
        tone: 'bg-emerald-50 text-success',
        title: 'Client converted',
        detail: meta.converted_at ? `Conversion date: ${formatDate(meta.converted_at)}` : null,
      }
    case 'follow_up_scheduled':
      return {
        icon: CalendarPlus,
        tone: 'bg-amber-50 text-warning',
        title: `Follow-up scheduled for ${formatDateTime(meta.scheduled_at)}`,
        detail: meta.method ? FOLLOW_UP_METHODS[meta.method] : null,
      }
    case 'follow_up_rescheduled':
      return { icon: CalendarClock, tone: 'bg-amber-50 text-warning', title: `Follow-up moved to ${formatDateTime(meta.scheduled_at)}` }
    case 'follow_up_completed':
      return {
        icon: CircleCheck,
        tone: 'bg-emerald-50 text-success',
        title: 'Follow-up completed',
        detail: meta.outcome ? FOLLOW_UP_OUTCOMES[meta.outcome] : null,
      }
    case 'follow_up_cancelled':
      return { icon: CircleX, tone: 'bg-slate-100 text-slate-600', title: 'Follow-up cancelled' }
    case 'note':
      return { icon: StickyNote, tone: 'bg-pink-50 text-[#A33A6C]', title: 'Note added' }
    case 'details_updated':
      return { icon: Pencil, tone: 'bg-slate-100 text-slate-600', title: 'Enquiry details updated' }
    default:
      return { icon: RefreshCw, tone: 'bg-slate-100 text-slate-600', title: 'Updated' }
  }
}

export default function ActivityTimeline({ activities }) {
  return (
    <ol className="relative">
      {activities.map((activity, index) => {
        const { icon: Icon, tone, title, detail } = describe(activity)
        const last = index === activities.length - 1
        return (
          <li key={activity.id} className="relative flex gap-3 pb-5 last:pb-0">
            {!last && <span className="absolute top-8 bottom-0 left-4 w-px -translate-x-1/2 bg-line" aria-hidden="true" />}
            <span className={cn('relative flex size-8 shrink-0 items-center justify-center rounded-full ring-4 ring-white', tone)}>
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <p className="text-sm font-medium text-heading">{title}</p>
              {detail && <p className="text-[13px] text-body">{detail}</p>}
              {activity.body && (
                <p className="mt-1.5 rounded-lg bg-slate-50 px-3 py-2 text-[13px] whitespace-pre-line text-body">{activity.body}</p>
              )}
              <p className="mt-0.5 text-xs text-muted">
                <time dateTime={activity.created_at}>{formatDateTime(activity.created_at)}</time>
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
