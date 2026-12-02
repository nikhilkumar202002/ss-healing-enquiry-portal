import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, BellOff, CalendarClock, Inbox } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useDismiss } from '../../hooks/useDismiss'
import { dashboardService } from '../../services/dashboard.service'
import { formatTimeAgo } from '../../utils/format'
import { cn } from '../../utils/classes'
import EmptyState from '../common/EmptyState'

export default function NotificationDropdown() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [readIds, setReadIds] = useState(() => new Set())
  const containerRef = useRef(null)

  const { data: notifications = [] } = useAsyncData(
    () => dashboardService.getNotifications({ role: user.role }),
    user.role,
  )

  useDismiss([containerRef], () => setOpen(false), open)

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length
  const markRead = (ids) => setReadIds((prev) => new Set([...prev, ...ids]))

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        className="relative rounded-lg p-2 text-body transition-colors hover:bg-slate-100 hover:text-heading"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-accent ring-2 ring-white" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-line bg-white shadow-pop">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-semibold text-heading">Notifications</p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markRead(notifications.map((n) => n.id))}
                className="text-xs font-medium text-primary hover:text-primary-hover"
              >
                Mark all as read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <EmptyState icon={BellOff} title="You're all caught up" description="New enquiries and follow-up reminders will appear here." />
          ) : (
            <ul className="max-h-96 divide-y divide-line overflow-y-auto">
              {notifications.map((n) => {
                const unread = !readIds.has(n.id)
                const Icon = n.type === 'follow_up' ? CalendarClock : Inbox
                return (
                  <li key={n.id}>
                    <Link
                      to={n.href}
                      onClick={() => {
                        markRead([n.id])
                        setOpen(false)
                      }}
                      className={cn('flex gap-3 px-4 py-3 transition-colors hover:bg-slate-50', unread && 'bg-lavender/40')}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full',
                          n.type === 'follow_up' ? 'bg-red-50 text-error' : 'bg-blue-50 text-info',
                        )}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-medium text-heading">{n.title}</span>
                        <span className="block truncate text-xs text-muted">{n.description}</span>
                        <span className="mt-0.5 block text-xs text-muted">{formatTimeAgo(n.time)}</span>
                      </span>
                      {unread && (
                        <>
                          <span className="mt-2 size-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                          <span className="sr-only">Unread</span>
                        </>
                      )}
                    </Link>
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
