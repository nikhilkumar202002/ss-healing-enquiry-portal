import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft, CalendarClock, CalendarPlus, CircleCheck, CircleX, ExternalLink, Mail, MessageCircle, Pencil, Phone, RefreshCw, SearchX,
} from 'lucide-react'
import Card from '../../component/common/Card'
import Button from '../../component/common/Button'
import Avatar from '../../component/common/Avatar'
import StatusBadge from '../../component/common/StatusBadge'
import EmptyState from '../../component/common/EmptyState'
import ErrorState from '../../component/common/ErrorState'
import Skeleton, { CardSkeleton } from '../../component/common/LoadingSkeleton'
import ActionDialogs from '../../component/enquiries/ActionDialogs'
import ActivityTimeline from '../../component/enquiries/ActivityTimeline'
import AddNoteForm from '../../component/enquiries/AddNoteForm'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useDataVersion } from '../../hooks/useDataVersion'
import { useActionDialogs } from '../../hooks/useActionDialogs'
import { enquiryService } from '../../services/enquiry.service'
import { getStatusCode } from '../../services/api'
import { getCategoryName } from '../../config/serviceCatalog'
import { getFounderName } from '../../config/founders'
import { FOLLOW_UP_METHODS, FOLLOW_UP_OUTCOMES, REMINDER_OPTIONS, sourceLabel } from '../../config/statusConfig'
import { formatDate, formatDateTime, formatRelativeDay, formatTime } from '../../utils/format'
import { followUpState } from '../../utils/followups'
import { callNumber, emailHref, phoneHref, whatsappHref } from '../../utils/contact'
import { cn } from '../../utils/classes'

const WEBSITE = 'https://sshealingrays.com'

function Detail({ label, children, className }) {
  return (
    <div className={className}>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm break-words text-heading">{children || <span className="text-muted">—</span>}</dd>
    </div>
  )
}

// "Today, 2 Dec 2026" for nearby days, otherwise just the date.
function scheduledDate(value) {
  const relative = formatRelativeDay(value)
  return ['Today', 'Tomorrow', 'Yesterday'].includes(relative) ? `${relative}, ${formatDate(value)}` : formatDate(value)
}

function ContactButtons({ enquiry }) {
  const links = [
    { label: 'Call Client', icon: Phone, href: phoneHref(callNumber(enquiry)) },
    { label: 'Open WhatsApp', icon: MessageCircle, href: whatsappHref(enquiry.whatsapp_number), external: true },
    { label: 'Send Email', icon: Mail, href: emailHref(enquiry.email) },
  ].filter((l) => l.href)

  if (!links.length) return <p className="text-xs text-muted">No valid contact details to reach this client.</p>
  return (
    <div className="flex flex-wrap gap-2">
      {links.map(({ label, icon: Icon, href, external }) => (
        <Button key={label} as="a" href={href} size="sm" variant="secondary" {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </Button>
      ))}
    </div>
  )
}

function FollowUpCard({ enquiry, open }) {
  const pending = enquiry.follow_ups.find((f) => f.status === 'pending')
  const history = enquiry.follow_ups.filter((f) => f.status !== 'pending')
  const withEnquiry = (f) => ({ ...f, enquiry })
  const overdue = pending && followUpState(pending) === 'overdue'

  return (
    <Card title="Follow-up" titleId="follow-up-card-title">
      {pending ? (
        <div className={cn('rounded-lg border p-4', overdue ? 'border-red-200 bg-red-50/60' : 'border-amber-200 bg-amber-50/60')}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className={cn('text-xs font-semibold', overdue ? 'text-error' : 'text-amber-800')}>{overdue ? 'Overdue' : 'Upcoming follow-up'}</p>
              <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-2">
                <Detail label="Scheduled date">{scheduledDate(pending.scheduled_at)}</Detail>
                <Detail label="Scheduled time">{formatTime(pending.scheduled_at)}</Detail>
                <Detail label="Method">{FOLLOW_UP_METHODS[pending.method]}</Detail>
                <Detail label="Reminder">{REMINDER_OPTIONS[pending.reminder] ?? '—'}</Detail>
                {pending.notes && <Detail label="Notes" className="col-span-2">{pending.notes}</Detail>}
              </dl>
            </div>
            <CalendarClock className={cn('size-5 shrink-0', overdue ? 'text-error' : 'text-warning')} aria-hidden="true" />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => open('complete', { followUp: withEnquiry(pending) })}>
              <CircleCheck className="size-4" aria-hidden="true" />
              Mark completed
            </Button>
            <Button size="sm" variant="secondary" onClick={() => open('reschedule', { followUp: withEnquiry(pending) })}>
              <CalendarClock className="size-4" aria-hidden="true" />
              Reschedule
            </Button>
            <Button size="sm" variant="ghost" className="text-error hover:bg-red-50 hover:text-error" onClick={() => open('cancel', { followUp: withEnquiry(pending) })}>
              <CircleX className="size-4" aria-hidden="true" />
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={CalendarClock}
          title="No follow-up scheduled"
          description="Plan your next conversation with this client."
          className="py-6"
          action={
            <Button size="sm" onClick={() => open('schedule', { enquiry })}>
              <CalendarPlus className="size-4" aria-hidden="true" />
              Schedule follow-up
            </Button>
          }
        />
      )}

      {history.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold text-muted">History</p>
          <ul className="divide-y divide-line rounded-lg border border-line">
            {history.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-[13px]">
                <div className="min-w-0">
                  <p className="text-heading">
                    {formatDateTime(f.scheduled_at)} · {FOLLOW_UP_METHODS[f.method]}
                  </p>
                  {f.outcome && <p className="truncate text-xs text-muted">{FOLLOW_UP_OUTCOMES[f.outcome]}</p>}
                </div>
                <StatusBadge type="follow-up" status={f.status} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}

export default function EnquiryDetails() {
  const { id } = useParams()
  const version = useDataVersion()
  const [retry, setRetry] = useState(0)
  const { dialog, open, close } = useActionDialogs()

  const { data: enquiry, error } = useAsyncData(() => enquiryService.get(id), `${id}:${version}:${retry}`)

  const backLink = (
    <Link to="/enquiries" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-primary">
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back to enquiries
    </Link>
  )

  // Ignore a previous enquiry's data while a different one loads.
  const current = enquiry && String(enquiry.id) === String(id) ? enquiry : null

  if (error && !current) {
    const notFound = getStatusCode(error) === 404
    return (
      <div className="space-y-4">
        {backLink}
        <div className="rounded-xl border border-line bg-white">
          {notFound ? (
            <EmptyState icon={SearchX} title="Enquiry not found" description="It may have been removed, or it isn’t assigned to you." />
          ) : (
            <ErrorState title="We couldn't load this enquiry" error={error} onRetry={() => setRetry((r) => r + 1)} />
          )}
        </div>
      </div>
    )
  }

  if (!current) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading enquiry">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-14 w-72" />
        <div className="grid gap-5 lg:grid-cols-2">
          <CardSkeleton lines={5} />
          <CardSkeleton lines={5} />
        </div>
      </div>
    )
  }

  const e = current
  const hasPending = e.follow_ups.some((f) => f.status === 'pending')
  const showProgramme = ['courses', 'workshops'].includes(e.category)
  const campaign = [e.utm_source, e.utm_medium, e.utm_campaign].filter(Boolean).join(' · ')

  return (
    <div className="space-y-6">
      {backLink}

      {/* Top section */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={e.name} size="lg" />
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-muted">{e.enquiry_no}</p>
            <h1 className="text-[26px] leading-tight font-semibold tracking-tight text-heading">{e.name}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <StatusBadge status={e.status} />
              <span className="text-[13px] text-muted">Received {formatDate(e.created_at)}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => open('edit', { enquiry: e })}>
            <Pencil className="size-4" aria-hidden="true" />
            Edit
          </Button>
          <Button variant="secondary" onClick={() => open('status', { enquiry: e })}>
            <RefreshCw className="size-4" aria-hidden="true" />
            Update status
          </Button>
          {hasPending ? (
            <Button onClick={() => open('reschedule', { followUp: { ...e.follow_ups.find((f) => f.status === 'pending'), enquiry: e } })}>
              <CalendarClock className="size-4" aria-hidden="true" />
              Reschedule follow-up
            </Button>
          ) : (
            <Button onClick={() => open('schedule', { enquiry: e })}>
              <CalendarPlus className="size-4" aria-hidden="true" />
              Schedule follow-up
            </Button>
          )}
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        {/* Left column */}
        <div className="space-y-5">
          <Card title="Client Information" titleId="client-title">
            <dl className="grid gap-4 sm:grid-cols-2">
              <Detail label="Full name">{e.name}</Detail>
              <Detail label="WhatsApp number">{e.whatsapp_number}</Detail>
              <Detail label="Phone number">{e.phone}</Detail>
              <Detail label="Email">{e.email}</Detail>
              <Detail label="Location">{e.location}</Detail>
              <Detail label="Received">{formatDateTime(e.created_at)}</Detail>
              <Detail label="Enquiry source">{sourceLabel(e.source)}</Detail>
              {campaign && <Detail label="Campaign">{campaign}</Detail>}
            </dl>
            <div className="mt-5 border-t border-line pt-4">
              <ContactButtons enquiry={e} />
            </div>
          </Card>

          <Card title="Service Information" titleId="service-title">
            <dl className="grid gap-4 sm:grid-cols-2">
              <Detail label="Category">{getCategoryName(e.category)}</Detail>
              <Detail label="Interested service">{e.service_name}</Detail>
              {showProgramme && <Detail label={e.category === 'courses' ? 'Programme' : 'Workshop'}>{e.service_name}</Detail>}
              <Detail label="Assigned to">{getFounderName(e.assigned_to)}</Detail>
              <Detail label="Originating page">
                {e.origin_page && (
                  <a href={`${WEBSITE}${e.origin_page}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                    {e.origin_page}
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                )}
              </Detail>
              {e.converted_at && <Detail label="Converted on">{formatDate(e.converted_at)}</Detail>}
              <Detail label="Enquiry message" className="sm:col-span-2">
                {e.message && <span className="whitespace-pre-line">{e.message}</span>}
              </Detail>
            </dl>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          <FollowUpCard enquiry={e} open={open} />

          <Card title="Notes & Activity" titleId="activity-title">
            <AddNoteForm enquiryId={e.id} />
            <div className="mt-6">
              <ActivityTimeline activities={e.activities} />
            </div>
          </Card>
        </div>
      </div>

      <ActionDialogs dialog={dialog} onClose={close} />
    </div>
  )
}
