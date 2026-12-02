import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FilterX, Inbox, Plus, SearchX } from 'lucide-react'
import PageHeader from '../../component/common/PageHeader'
import Card from '../../component/common/Card'
import Button from '../../component/common/Button'
import EmptyState from '../../component/common/EmptyState'
import ErrorState from '../../component/common/ErrorState'
import Pagination from '../../component/common/Pagination'
import SearchInput from '../../component/common/SearchInput'
import DateRangeFilter from '../../component/common/DateRangeFilter'
import Skeleton from '../../component/common/LoadingSkeleton'
import EnquiryTable from '../../component/enquiries/EnquiryTable'
import ActionDialogs from '../../component/enquiries/ActionDialogs'
import { useAuth } from '../../hooks/useAuth'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useDataVersion } from '../../hooks/useDataVersion'
import { useActionDialogs } from '../../hooks/useActionDialogs'
import { enquiryService } from '../../services/enquiry.service'
import { getCategoriesForFounder, getService, getServicesForFounder } from '../../config/serviceCatalog'
import { ENQUIRY_SOURCES, STATUSES, STATUS_ORDER } from '../../config/statusConfig'
import { DATE_PRESETS, rangeToParams } from '../../config/dateRanges'
import { cn, inputClasses } from '../../utils/classes'

const PER_PAGE = 10
const FILTER_KEYS = ['q', 'category', 'service', 'status', 'source', 'range', 'from', 'to']
const selectClass = cn(inputClasses(false), 'h-10 py-0 pr-8')

export default function Enquiries() {
  const { user } = useAuth()
  const version = useDataVersion()
  const [searchParams, setSearchParams] = useSearchParams()
  const { dialog, open, close } = useActionDialogs()
  const [retry, setRetry] = useState(0)

  // Filters live in the URL, so links, refresh and back all work.
  const get = (key) => searchParams.get(key) ?? ''
  const categories = getCategoriesForFounder(user.id)
  const category = categories.some((c) => c.id === get('category')) ? get('category') : ''
  const services = getServicesForFounder(user.id, category || undefined)
  const service = services.some((s) => s.id === get('service')) ? get('service') : ''
  const status = STATUSES[get('status')] ? get('status') : ''
  const source = ENQUIRY_SOURCES[get('source')] ? get('source') : ''
  const range = { preset: DATE_PRESETS[get('range')] ? get('range') : 'all', from: get('from') || undefined, to: get('to') || undefined }
  const sort = { key: get('sort') || 'created_at', dir: get('dir') === 'asc' ? 'asc' : 'desc' }
  const page = Math.max(1, Number(get('page')) || 1)
  const q = get('q')

  const apiParams = { q, category, service, status, source, ...rangeToParams(range), sort: sort.key, dir: sort.dir, page, per_page: PER_PAGE }
  const { data, error, loading } = useAsyncData(() => enquiryService.list(apiParams), `${JSON.stringify(apiParams)}:${version}:${retry}`)

  const hasFilters = FILTER_KEYS.some((key) => searchParams.get(key))

  const update = (changes, { keepPage = false } = {}) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    if (!keepPage) next.delete('page')
    setSearchParams(next, { replace: !keepPage })
  }

  const setCategory = (value) => {
    const keepService = value && getService(service)?.category_id === value
    update({ category: value, service: keepService ? service : '' })
  }

  const setRange = (value) => update({ range: value.preset === 'all' ? '' : value.preset, from: value.from, to: value.to })

  const onSort = (key) => {
    const dir = sort.key === key ? (sort.dir === 'asc' ? 'desc' : 'asc') : key === 'created_at' ? 'desc' : 'asc'
    update({ sort: key, dir })
  }

  const resetFilters = () => {
    const next = new URLSearchParams(searchParams)
    FILTER_KEYS.forEach((key) => next.delete(key))
    next.delete('page')
    setSearchParams(next)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enquiries"
        description="Manage and track enquiries assigned to you."
        actions={
          <Button onClick={() => open('add')}>
            <Plus className="size-4" aria-hidden="true" />
            Add Enquiry
          </Button>
        }
      />

      <Card bodyClassName="p-0">
        {/* Toolbar */}
        <div className="space-y-3 border-b border-line p-4 sm:p-5" role="search" aria-label="Filter enquiries">
          <SearchInput
            value={q}
            onChange={(value) => update({ q: value })}
            placeholder="Search by name, enquiry ID, phone, email or location"
            label="Search enquiries"
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-[repeat(5,minmax(0,1fr))_auto]">
            <label className="sr-only" htmlFor="filter-category">Service category</label>
            <select id="filter-category" value={category} onChange={(e) => setCategory(e.target.value)} className={selectClass}>
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <label className="sr-only" htmlFor="filter-service">Interested service</label>
            <select id="filter-service" value={service} onChange={(e) => update({ service: e.target.value })} className={selectClass}>
              <option value="">All services</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>

            <label className="sr-only" htmlFor="filter-status">Status</label>
            <select id="filter-status" value={status} onChange={(e) => update({ status: e.target.value })} className={selectClass}>
              <option value="">All statuses</option>
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>{STATUSES[s].label}</option>
              ))}
            </select>

            <label className="sr-only" htmlFor="filter-source">Enquiry source</label>
            <select id="filter-source" value={source} onChange={(e) => update({ source: e.target.value })} className={selectClass}>
              <option value="">All sources</option>
              {Object.entries(ENQUIRY_SOURCES).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>

            <DateRangeFilter value={range} onChange={setRange} presets={['all', '7d', '30d', 'this_month', 'custom']} align="left" />

            <Button variant="ghost" onClick={resetFilters} disabled={!hasFilters} className="h-10">
              <FilterX className="size-4" aria-hidden="true" />
              Reset filters
            </Button>
          </div>
        </div>

        {/* Results */}
        {!data && loading ? (
          <div className="space-y-3 p-5" aria-busy="true" aria-label="Loading enquiries">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        ) : !data && error ? (
          <ErrorState title="We couldn't load your enquiries" error={error} onRetry={() => setRetry((r) => r + 1)} />
        ) : data.meta.total === 0 ? (
          hasFilters ? (
            <EmptyState
              icon={SearchX}
              title="No enquiries match your filters"
              description="Try a different search, or clear the filters to see everything."
              action={<Button variant="secondary" size="sm" onClick={resetFilters}>Reset filters</Button>}
            />
          ) : (
            <EmptyState
              icon={Inbox}
              title="No enquiries yet"
              description="Enquiries from the website appear here automatically. You can also add ones you received offline."
              action={<Button size="sm" onClick={() => open('add')}>Add Enquiry</Button>}
            />
          )
        ) : (
          <div className={cn('transition-opacity', loading && 'opacity-60')} aria-busy={loading}>
            <EnquiryTable enquiries={data.data} onAction={open} sort={sort} onSort={onSort} />
            <Pagination meta={data.meta} itemLabel="enquiries" onPageChange={(p) => update({ page: p > 1 ? String(p) : '' }, { keepPage: true })} />
          </div>
        )}
      </Card>

      <ActionDialogs dialog={dialog} onClose={close} />
    </div>
  )
}
