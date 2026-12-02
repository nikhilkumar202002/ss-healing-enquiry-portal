import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Inbox, Plus } from 'lucide-react'
import PageHeader from '../../component/common/PageHeader'
import Card from '../../component/common/Card'
import Button from '../../component/common/Button'
import EmptyState from '../../component/common/EmptyState'
import Skeleton from '../../component/common/LoadingSkeleton'
import EnquiryTable from '../../component/enquiries/EnquiryTable'
import AddEnquiryModal from '../../component/enquiries/AddEnquiryModal'
import { useAuth } from '../../hooks/useAuth'
import { useAsyncData } from '../../hooks/useAsyncData'
import { enquiryService } from '../../services/enquiry.service'
import { STATUSES, STATUS_ORDER } from '../../config/constants'
import { cn } from '../../utils/classes'

const FILTERS = [{ value: '', label: 'All' }, ...STATUS_ORDER.map((value) => ({ value, label: STATUSES[value].label }))]

export default function Enquiries() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const status = STATUSES[searchParams.get('status')] ? searchParams.get('status') : ''
  const [version, setVersion] = useState(0)
  const [addOpen, setAddOpen] = useState(false)

  const { data, loading } = useAsyncData(
    () => enquiryService.list({ role: user.role, status }),
    `${user.role}:${status}:${version}`,
  )
  const reload = () => setVersion((v) => v + 1)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enquiries"
        description="Every enquiry received for your services."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Add Enquiry
          </Button>
        }
      />

      <Card bodyClassName="p-0">
        <div className="flex gap-1 overflow-x-auto border-b border-line px-3 py-2.5" role="group" aria-label="Filter by status">
          {FILTERS.map((filter) => (
            <button
              key={filter.value || 'all'}
              type="button"
              aria-pressed={status === filter.value}
              onClick={() => setSearchParams(filter.value ? { status: filter.value } : {})}
              className={cn(
                'shrink-0 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors',
                status === filter.value ? 'bg-lavender text-primary' : 'text-muted hover:bg-slate-50 hover:text-heading',
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {!data ? (
          <div className="space-y-3 p-5" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : data.length === 0 ? (
          <EmptyState icon={Inbox} title="No enquiries here yet" description="Enquiries with this status will appear here." />
        ) : (
          <div className={loading ? 'opacity-60 transition-opacity' : undefined}>
            <p className="px-5 py-3 text-[13px] text-muted">
              {data.length} {data.length === 1 ? 'enquiry' : 'enquiries'}
            </p>
            <EnquiryTable enquiries={data} onChanged={reload} />
          </div>
        )}
      </Card>

      {addOpen && <AddEnquiryModal onClose={() => setAddOpen(false)} onCreated={reload} />}
    </div>
  )
}
