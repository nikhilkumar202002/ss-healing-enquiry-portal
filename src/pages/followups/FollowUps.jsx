import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarCheck, CalendarClock, CalendarPlus, CalendarX, CircleCheck } from 'lucide-react'
import PageHeader from '../../component/common/PageHeader'
import Card from '../../component/common/Card'
import Button from '../../component/common/Button'
import EmptyState from '../../component/common/EmptyState'
import ErrorState from '../../component/common/ErrorState'
import SearchInput from '../../component/common/SearchInput'
import Skeleton, { StatCardSkeleton } from '../../component/common/LoadingSkeleton'
import FollowUpTable from '../../component/followups/FollowUpTable'
import ActionDialogs from '../../component/enquiries/ActionDialogs'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useDataVersion } from '../../hooks/useDataVersion'
import { useActionDialogs } from '../../hooks/useActionDialogs'
import { followUpService } from '../../services/followup.service'
import { cn } from '../../utils/classes'

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'today', label: 'Today' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completed', label: 'Completed' },
]

const SUMMARY = [
  { key: 'today', label: "Today's Follow-ups", icon: CalendarCheck, tone: 'bg-lavender text-primary', hint: 'Still to do today' },
  { key: 'upcoming', label: 'Upcoming', icon: CalendarClock, tone: 'bg-blue-50 text-info', hint: 'Scheduled after today' },
  { key: 'overdue', label: 'Overdue', icon: CalendarX, tone: 'bg-red-50 text-error', hint: 'Past their scheduled time' },
  { key: 'completed', label: 'Completed', icon: CircleCheck, tone: 'bg-emerald-50 text-success', hint: 'Done and recorded' },
]

const EMPTY = {
  all: ['No follow-ups yet', 'Schedule a follow-up from any enquiry to keep the conversation going.'],
  today: ['Nothing due today', 'Enjoy the breathing space, or check what’s coming up.'],
  upcoming: ['No upcoming follow-ups', 'Follow-ups scheduled after today will appear here.'],
  overdue: ['No overdue follow-ups', 'You’re on top of every conversation.'],
  completed: ['No completed follow-ups yet', 'Completed follow-ups are kept here as history.'],
}

export default function FollowUps() {
  const version = useDataVersion()
  const [searchParams, setSearchParams] = useSearchParams()
  const [retry, setRetry] = useState(0)
  const { dialog, open, close } = useActionDialogs()

  const tab = TABS.some((t) => t.key === searchParams.get('tab')) ? searchParams.get('tab') : 'all'
  const q = searchParams.get('q') ?? ''

  const { data, error, loading } = useAsyncData(() => followUpService.list({ tab, q }), `${tab}:${q}:${version}:${retry}`)

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value && !(key === 'tab' && value === 'all')) next.set(key, value)
    else next.delete(key)
    setSearchParams(next, { replace: key === 'q' })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Follow-ups"
        description="Stay organised and keep track of your client conversations."
        actions={
          <Button onClick={() => open('schedule')}>
            <CalendarPlus className="size-4" aria-hidden="true" />
            Schedule follow-up
          </Button>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        {!data?.summary
          ? Array.from({ length: 4 }, (_, i) => <StatCardSkeleton key={i} />)
          : SUMMARY.map(({ key, label, icon: Icon, tone, hint }) => (
              <button
                key={key}
                type="button"
                onClick={() => setParam('tab', key)}
                aria-pressed={tab === key}
                className={cn(
                  'rounded-xl border bg-card p-4 text-left shadow-card transition-colors hover:border-primary/30 sm:p-5',
                  tab === key ? 'border-primary/40 ring-1 ring-primary/20' : 'border-line',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-medium text-body sm:text-sm">{label}</p>
                  <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg sm:size-10', tone)}>
                    <Icon className="size-[18px] sm:size-5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-1 text-[26px] leading-none font-semibold tracking-tight text-heading tabular-nums sm:text-[30px]">{data.summary[key]}</p>
                <p className="mt-2 hidden text-[13px] text-muted sm:block">{hint}</p>
              </button>
            ))}
      </div>

      <Card bodyClassName="p-0">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1" role="tablist" aria-label="Follow-up views">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setParam('tab', t.key)}
                className={cn(
                  'shrink-0 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors',
                  tab === t.key ? 'bg-lavender text-primary' : 'text-muted hover:bg-slate-50 hover:text-heading',
                )}
              >
                {t.label}
                {data?.summary && t.key !== 'all' && <span className="ml-1.5 text-xs opacity-70">{data.summary[t.key]}</span>}
              </button>
            ))}
          </div>
          <SearchInput value={q} onChange={(v) => setParam('q', v)} placeholder="Search client or service" label="Search follow-ups" className="lg:w-72" />
        </div>

        <div role="tabpanel" aria-label={TABS.find((t) => t.key === tab).label}>
          {!data && loading ? (
            <div className="space-y-3 p-5" aria-busy="true" aria-label="Loading follow-ups">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-11 w-full" />
              ))}
            </div>
          ) : !data && error ? (
            <ErrorState title="We couldn't load your follow-ups" error={error} onRetry={() => setRetry((r) => r + 1)} />
          ) : data.data.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title={q ? 'No follow-ups match your search' : EMPTY[tab][0]}
              description={q ? 'Try a different name or service.' : EMPTY[tab][1]}
            />
          ) : (
            <div className={cn('transition-opacity', loading && 'opacity-60')} aria-busy={loading}>
              <FollowUpTable followUps={data.data} onAction={open} />
              <p className="border-t border-line px-5 py-3.5 text-[13px] text-muted" aria-live="polite">
                {data.data.length} {data.data.length === 1 ? 'follow-up' : 'follow-ups'}
              </p>
            </div>
          )}
        </div>
      </Card>

      <ActionDialogs dialog={dialog} onClose={close} />
    </div>
  )
}
