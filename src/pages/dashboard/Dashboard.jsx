import { useState } from 'react'
import { CalendarClock, CircleCheck, Inbox, Users } from 'lucide-react'
import WelcomeHeader from '../../component/dashboard/WelcomeHeader'
import StatCard from '../../component/dashboard/StatCard'
import EnquiryActivityChart from '../../component/dashboard/EnquiryActivityChart'
import EnquiryStatusChart from '../../component/dashboard/EnquiryStatusChart'
import ServiceBreakdownChart from '../../component/dashboard/ServiceBreakdownChart'
import UpcomingFollowUps from '../../component/dashboard/UpcomingFollowUps'
import EnquirySources from '../../component/dashboard/EnquirySources'
import RecentEnquiries from '../../component/dashboard/RecentEnquiries'
import ActionDialogs from '../../component/enquiries/ActionDialogs'
import ErrorState from '../../component/common/ErrorState'
import { CardSkeleton, StatCardSkeleton } from '../../component/common/LoadingSkeleton'
import { useAuth } from '../../hooks/useAuth'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useDataVersion } from '../../hooks/useDataVersion'
import { useActionDialogs } from '../../hooks/useActionDialogs'
import { dashboardService } from '../../services/dashboard.service'
import { rangeLabel, rangeToParams } from '../../config/dateRanges'

const twoColumn = 'grid gap-5 xl:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]'

function DashboardSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
      <div className={twoColumn}>
        <CardSkeleton lines={6} />
        <CardSkeleton lines={6} />
      </div>
      <CardSkeleton lines={5} />
    </div>
  )
}

// Query string for links from the stat cards, matching the dashboard's period.
const toQuery = (params) => new URLSearchParams(params).toString()

export default function Dashboard() {
  const { user } = useAuth()
  const version = useDataVersion()
  const [range, setRange] = useState({ preset: '30d' })
  const [retry, setRetry] = useState(0)
  const { dialog, open, close } = useActionDialogs()

  const params = rangeToParams(range)
  const { data, error, loading } = useAsyncData(() => dashboardService.get(params), `${params.from}:${params.to}:${version}:${retry}`)

  const label = rangeLabel(range)
  const periodQuery = range.preset === 'custom' ? { range: 'custom', from: range.from, to: range.to } : { range: range.preset }
  const compare = (key) =>
    data?.comparison ? { current: data.stats[key], previous: data.comparison[key], label: 'vs previous period' } : null

  return (
    <div className="space-y-6">
      <WelcomeHeader user={user} range={range} onRangeChange={setRange} onAddEnquiry={() => open('add')} />

      {!data && loading && <DashboardSkeleton />}

      {!data && error && (
        <div className="rounded-xl border border-line bg-white">
          <ErrorState title="We couldn't load your dashboard" error={error} onRetry={() => setRetry((r) => r + 1)} />
        </div>
      )}

      {data && (
        <div className={`space-y-5 transition-opacity ${loading ? 'opacity-60' : ''}`} aria-busy={loading}>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Enquiries"
              value={data.stats.total}
              icon={Users}
              tone="purple"
              description={`Received · ${label.toLowerCase()}`}
              comparison={compare('total')}
              to={`/enquiries?${toQuery(periodQuery)}`}
            />
            <StatCard
              title="New Enquiries"
              value={data.stats.new}
              icon={Inbox}
              tone="blue"
              description="Awaiting your response"
              to={`/enquiries?${toQuery({ ...periodQuery, status: 'new' })}`}
            />
            <StatCard
              title="Pending Follow-ups"
              value={data.stats.pending_follow_ups}
              icon={CalendarClock}
              tone="amber"
              description="Scheduled, not yet done"
              to="/follow-ups"
            />
            <StatCard
              title="Converted Clients"
              value={data.stats.converted}
              icon={CircleCheck}
              tone="green"
              description="Successfully converted"
              comparison={compare('converted')}
              to={`/enquiries?${toQuery({ ...periodQuery, status: 'converted' })}`}
            />
          </div>

          <div className={twoColumn}>
            <EnquiryActivityChart data={data.activity} bucket={data.activity_bucket} rangeText={label} />
            <EnquiryStatusChart breakdown={data.status_breakdown} />
          </div>

          <div className={twoColumn}>
            <ServiceBreakdownChart services={data.services} />
            <EnquirySources sources={data.sources} />
          </div>

          <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.85fr)]">
            <UpcomingFollowUps followUps={data.upcoming_follow_ups} />
            <RecentEnquiries enquiries={data.recent_enquiries} onAction={open} />
          </div>
        </div>
      )}

      <ActionDialogs dialog={dialog} onClose={close} />
    </div>
  )
}
