import { useState } from 'react'
import { CalendarClock, CircleAlert, CircleCheck, Inbox, Users } from 'lucide-react'
import WelcomeHeader from '../../component/dashboard/WelcomeHeader'
import StatCard from '../../component/dashboard/StatCard'
import EnquiryOverviewChart from '../../component/dashboard/EnquiryOverviewChart'
import EnquiryStatusChart from '../../component/dashboard/EnquiryStatusChart'
import UpcomingFollowUps from '../../component/dashboard/UpcomingFollowUps'
import EnquirySources from '../../component/dashboard/EnquirySources'
import RecentEnquiries from '../../component/dashboard/RecentEnquiries'
import AddEnquiryModal from '../../component/enquiries/AddEnquiryModal'
import EmptyState from '../../component/common/EmptyState'
import Button from '../../component/common/Button'
import { CardSkeleton, StatCardSkeleton } from '../../component/common/LoadingSkeleton'
import { useAuth } from '../../hooks/useAuth'
import { useAsyncData } from '../../hooks/useAsyncData'
import { dashboardService } from '../../services/dashboard.service'
import { getErrorMessage } from '../../services/api'
import { DATE_RANGES } from '../../config/constants'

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

export default function Dashboard() {
  const { user } = useAuth()
  const [range, setRange] = useState('all')
  const [version, setVersion] = useState(0)
  const [addOpen, setAddOpen] = useState(false)

  const { data, error, loading } = useAsyncData(
    () => dashboardService.getDashboard({ role: user.role, range }),
    `${user.role}:${range}:${version}`,
  )
  const reload = () => setVersion((v) => v + 1)

  const rangeConfig = DATE_RANGES.find((r) => r.value === range)
  const comparisonLabel = rangeConfig?.days ? `vs previous ${rangeConfig.days} days` : null
  const compare = (key) =>
    data?.comparison && comparisonLabel
      ? { current: data.stats[key], previous: data.comparison[key], label: comparisonLabel }
      : null

  return (
    <div className="space-y-6">
      <WelcomeHeader name={user.name} range={range} onRangeChange={setRange} onAddEnquiry={() => setAddOpen(true)} />

      {!data && loading && <DashboardSkeleton />}

      {!data && error && (
        <div className="rounded-xl border border-line bg-white">
          <EmptyState
            icon={CircleAlert}
            title="We couldn't load your dashboard"
            description={getErrorMessage(error)}
            action={<Button variant="secondary" onClick={reload}>Try again</Button>}
          />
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
              description="All received enquiries"
              comparison={compare('total')}
              to="/enquiries"
            />
            <StatCard
              title="New Enquiries"
              value={data.stats.new}
              icon={Inbox}
              tone="blue"
              description="Awaiting response"
              to="/enquiries?status=new"
            />
            <StatCard
              title="Pending Follow-ups"
              value={data.stats.pending_follow_ups}
              icon={CalendarClock}
              tone="amber"
              description="Scheduled follow-ups"
              to="/follow-ups"
            />
            <StatCard
              title="Converted Clients"
              value={data.stats.converted}
              icon={CircleCheck}
              tone="green"
              description="Successfully converted"
              comparison={compare('converted')}
              to="/enquiries?status=converted"
            />
          </div>

          <div className={twoColumn}>
            <EnquiryOverviewChart trend={data.trend} />
            <EnquiryStatusChart breakdown={data.status_breakdown} />
          </div>

          <div className={twoColumn}>
            <UpcomingFollowUps followUps={data.follow_ups} />
            <EnquirySources sources={data.sources} />
          </div>

          <RecentEnquiries enquiries={data.recent_enquiries} onChanged={reload} />
        </div>
      )}

      {addOpen && <AddEnquiryModal onClose={() => setAddOpen(false)} onCreated={reload} />}
    </div>
  )
}
