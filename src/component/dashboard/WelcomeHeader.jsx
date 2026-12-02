import { Plus } from 'lucide-react'
import Button from '../common/Button'
import DateRangeSelect from './DateRangeSelect'
import { getFirstName, getGreeting } from '../../utils/format'

export default function WelcomeHeader({ name, range, onRangeChange, onAddEnquiry }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <h1 className="text-[26px] leading-tight font-semibold tracking-tight text-heading lg:text-[28px]">
          {getGreeting()}, {getFirstName(name)}
        </h1>
        <p className="mt-1 text-sm text-muted">Here's an overview of your enquiries and upcoming follow-ups.</p>
      </div>
      <div className="grid grid-cols-[1fr_auto] gap-2 sm:flex sm:items-center">
        <div className="sm:w-44">
          <DateRangeSelect value={range} onChange={onRangeChange} />
        </div>
        <Button onClick={onAddEnquiry}>
          <Plus className="size-4" aria-hidden="true" />
          Add Enquiry
        </Button>
      </div>
    </div>
  )
}
