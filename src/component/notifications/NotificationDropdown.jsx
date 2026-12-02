import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, BellOff, CalendarClock, CalendarX, Check, Inbox } from 'lucide-react'
import toast from 'react-hot-toast'
import EmptyState from '../common/EmptyState'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useDataVersion } from '../../hooks/useDataVersion'
import { useDismiss } from '../../hooks/useDismiss'
import { notificationService } from '../../services/notification.service'
import { getErrorMessage } from '../../services/api'
import { formatTimeAgo } from '../../utils/format'
import { cn } from '../../utils/classes'

const TYPES = {
  new_enquiry: { icon: Inbox, tone: 'bg-blue-50 text-info' },
  upcoming_follow_up: { icon: CalendarClock, tone: 'bg-amber-50 text-warning' },
  overdue_follow_up: { icon: CalendarX, tone: 'bg-red-50 text-error' },
}

export default function NotificationDropdown() {
  const navigate = useNavigate()
  const version = useDataVersion()
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  const { data: notifications = [], error } = useAsyncData(() => notificationService.list(), version)
  useDismiss([containerRef], () => setOpen(false), open)

  const unread = notifications.filter((n) => !n.read_at)

  const markRead = (id) => notificationService.markRead(id).catch((e) => toast.error(getErrorMessage(e)))
  const markAll = () =>
    notificationService.markAllRead(unread.map((n) => n.id)).catch((e) => toast.error(getErrorMessage(e)))

  const openNotification = (n) => {
    if (!n.read_at) markRead(n.id)
    setOpen(false)
    if (n.enquiry_id) navigate(`/enquiries/${n.enquiry_id}`)
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={unread.length ? `Notifications, ${unread.length} unread` : 'Notifications'}
        className="relative rounded-lg p-2 text-body transition-colors hover:bg-slate-100 hover:text-heading"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unread.length > 0 && (
          <span
            className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] leading-none font-semibold text-white ring-2 ring-white"
            aria-hidden="true"
          >
            {unread.length > 9 ? '9+' : unread.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute top-full -right-12 z-40 mt-2 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-line bg-white shadow-pop sm:right-0">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-semibold text-heading">
              Notifications
              {unread.length > 0 && <span className="ml-1.5 font-normal text-muted">({unread.length} unread)</span>}
            </p>
            {unread.length > 0 && (
              <button type="button" onClick={markAll} className="text-xs font-medium text-primary hover:text-primary-hover">
                Mark all as read
              </button>
            )}
          </div>

          {error && notifications.length === 0 ? (
            <EmptyState icon={BellOff} title="Couldn't load notifications" description={getErrorMessage(error)} />
          ) : notifications.length === 0 ? (
            <EmptyState icon={BellOff} title="You're all caught up" description="New enquiries and follow-up reminders will appear here." />
          ) : (
            <ul className="max-h-[26rem] divide-y divide-line overflow-y-auto">
              {notifications.map((n) => {
                const { icon: Icon, tone } = TYPES[n.type] ?? TYPES.new_enquiry
                const isUnread = !n.read_at
                return (
                  <li key={n.id} className={cn('group relative flex gap-3 px-4 py-3 transition-colors hover:bg-slate-50', isUnread && 'bg-lavender/40')}>
                    <span className={cn('mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full', tone)}>
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <button type="button" onClick={() => openNotification(n)} className="min-w-0 flex-1 text-left after:absolute after:inset-0">
                      <span className="block text-[13px] font-medium text-heading">{n.title}</span>
                      <span className="block truncate text-xs text-muted">{n.message}</span>
                      <span className="mt-0.5 block text-xs text-muted">
                        {formatTimeAgo(n.created_at)}
                        {isUnread && <span className="sr-only">, unread</span>}
                      </span>
                    </button>
                    {isUnread && (
                      <button
                        type="button"
                        onClick={() => markRead(n.id)}
                        aria-label={`Mark "${n.title}" as read`}
                        title="Mark as read"
                        className="relative z-10 -mr-1 self-start rounded-md p-1 text-muted hover:bg-white hover:text-primary"
                      >
                        <Check className="size-4" aria-hidden="true" />
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
