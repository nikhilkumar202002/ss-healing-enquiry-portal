import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarPlus, MessageCircle, Phone, RefreshCw, SearchX } from 'lucide-react'
import Card from '../../component/common/Card'
import Button from '../../component/common/Button'
import Avatar from '../../component/common/Avatar'
import StatusBadge from '../../component/common/StatusBadge'
import EmptyState from '../../component/common/EmptyState'
import { CardSkeleton } from '../../component/common/LoadingSkeleton'
import UpdateStatusModal from '../../component/enquiries/UpdateStatusModal'
import ScheduleFollowUpModal from '../../component/enquiries/ScheduleFollowUpModal'
import { useAuth } from '../../hooks/useAuth'
import { useAsyncData } from '../../hooks/useAsyncData'
import { enquiryService } from '../../services/enquiry.service'
import { PRIORITIES } from '../../config/constants'
import { formatDateTime, phoneHref, whatsappHref } from '../../utils/format'

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm text-heading">{children || '—'}</dd>
    </div>
  )
}

export default function EnquiryDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const [version, setVersion] = useState(0)
  const [action, setAction] = useState(null)

  const { data: enquiry, error } = useAsyncData(() => enquiryService.get(id, user.role), `${user.role}:${id}:${version}`)
  const reload = () => setVersion((v) => v + 1)

  const backLink = (
    <Link to="/enquiries" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-primary">
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back to enquiries
    </Link>
  )

  if (error && !enquiry) {
    return (
      <div className="space-y-4">
        {backLink}
        <div className="rounded-xl border border-line bg-white">
          <EmptyState icon={SearchX} title="Enquiry not found" description="It may have been removed, or it belongs to another account." />
        </div>
      </div>
    )
  }

  if (!enquiry) return <CardSkeleton lines={5} />

  const priority = PRIORITIES[enquiry.priority]

  return (
    <div className="space-y-6">
      {backLink}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={enquiry.name} size="lg" />
          <div className="min-w-0">
            <h1 className="text-[26px] leading-tight font-semibold tracking-tight text-heading">{enquiry.name}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-muted">
              <span>{enquiry.id}</span>
              <StatusBadge status={enquiry.status} />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button as="a" href={phoneHref(enquiry.phone)} variant="secondary">
            <Phone className="size-4" aria-hidden="true" />
            Call
          </Button>
          <Button as="a" href={whatsappHref(enquiry.phone)} target="_blank" rel="noopener noreferrer" variant="secondary">
            <MessageCircle className="size-4" aria-hidden="true" />
            WhatsApp
          </Button>
          <Button variant="secondary" onClick={() => setAction('status')}>
            <RefreshCw className="size-4" aria-hidden="true" />
            Update status
          </Button>
          <Button onClick={() => setAction('follow-up')}>
            <CalendarPlus className="size-4" aria-hidden="true" />
            Schedule follow-up
          </Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <Card title="Contact" titleId="contact-title">
          <dl className="space-y-4">
            <Detail label="Phone number">{enquiry.phone}</Detail>
            <Detail label="Email address">{enquiry.email}</Detail>
          </dl>
        </Card>
        <Card title="Enquiry" titleId="enquiry-title">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Interested service">{enquiry.service}</Detail>
            <Detail label="Source">{enquiry.source}</Detail>
            <Detail label="Received">{formatDateTime(enquiry.received_at)}</Detail>
            <Detail label="Next follow-up">
              {enquiry.follow_up_at && (
                <>
                  {formatDateTime(enquiry.follow_up_at)}
                  {priority && <span className="text-muted"> · {priority.label} priority</span>}
                </>
              )}
            </Detail>
            <div className="sm:col-span-2">
              <Detail label="Message or notes">{enquiry.notes}</Detail>
            </div>
          </dl>
        </Card>
      </div>

      {action === 'status' && <UpdateStatusModal enquiry={enquiry} onClose={() => setAction(null)} onUpdated={reload} />}
      {action === 'follow-up' && <ScheduleFollowUpModal enquiry={enquiry} onClose={() => setAction(null)} onUpdated={reload} />}
    </div>
  )
}
