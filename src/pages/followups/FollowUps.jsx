import PageHeader from '../../component/common/PageHeader'
import UpcomingFollowUps from '../../component/dashboard/UpcomingFollowUps'
import { CardSkeleton } from '../../component/common/LoadingSkeleton'
import { useAuth } from '../../hooks/useAuth'
import { useAsyncData } from '../../hooks/useAsyncData'
import { enquiryService } from '../../services/enquiry.service'

export default function FollowUps() {
  const { user } = useAuth()
  const { data } = useAsyncData(() => enquiryService.listFollowUps({ role: user.role }), user.role)

  return (
    <div className="space-y-6">
      <PageHeader title="Follow-ups" description="Overdue, today's and upcoming client follow-ups." />
      {data ? (
        <UpcomingFollowUps followUps={data} limit={Infinity} showViewAll={false} title="All follow-ups" />
      ) : (
        <CardSkeleton lines={6} />
      )}
    </div>
  )
}
