import { Plus } from 'lucide-react'
import Button from '../common/Button'
import DateRangeFilter from '../common/DateRangeFilter'
import { formatFullDate, getFirstName, getGreeting } from '../../utils/format'

export default function WelcomeHeader({ user, range, onRangeChange, onAddEnquiry }) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-muted">{formatFullDate()}</p>
        <h1 className="mt-1 text-[26px] leading-tight font-semibold tracking-tight text-heading lg:text-[28px]">
          {getGreeting()}, {getFirstName(user.name)}
        </h1>
        <p className="mt-1 text-sm text-muted">
          <span className="font-medium text-primary">{user.short_designation}</span>
          <span aria-hidden="true"> · </span>
          Here's an overview of your enquiries and upcoming follow-ups.
        </p>
      </div>
      <div className="grid grid-cols-[1fr_auto] gap-2 sm:flex sm:items-center">
        <DateRangeFilter value={range} onChange={onRangeChange} className="sm:w-56" />
        <Button onClick={onAddEnquiry}>
          <Plus className="size-4" aria-hidden="true" />
          Add Enquiry
        </Button>
      </div>
    </div>
  )
}
