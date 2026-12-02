import { Link } from 'react-router-dom'
import { ArrowRight, Inbox } from 'lucide-react'
import Card from '../common/Card'
import EmptyState from '../common/EmptyState'
import EnquiryTable from '../enquiries/EnquiryTable'

export default function RecentEnquiries({ enquiries = [], onChanged }) {
  return (
    <Card
      title="Recent Enquiries"
      titleId="recent-title"
      description="The latest enquiries in the selected period"
      bodyClassName="p-0 pt-4"
      action={
        <Link to="/enquiries" className="inline-flex items-center gap-1 text-[13px] font-medium text-primary hover:text-primary-hover">
          View all enquiries
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      }
    >
      {enquiries.length === 0 ? (
        <EmptyState icon={Inbox} title="No enquiries in this period" description="Try a longer date range, or add an enquiry manually." />
      ) : (
        <EnquiryTable enquiries={enquiries} onChanged={onChanged} />
      )}
    </Card>
  )
}
