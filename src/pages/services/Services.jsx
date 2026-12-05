import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FolderPlus, Layers, Plus } from 'lucide-react'
import PageHeader from '../../component/common/PageHeader'
import Button from '../../component/common/Button'
import EmptyState from '../../component/common/EmptyState'
import ErrorState from '../../component/common/ErrorState'
import SearchInput from '../../component/common/SearchInput'
import ConfirmDialog from '../../component/common/ConfirmDialog'
import Skeleton from '../../component/common/LoadingSkeleton'
import Card from '../../component/common/Card'
import ServiceTable from '../../component/services/ServiceTable'
import CategoryFormModal from '../../component/services/CategoryFormModal'
import ServiceFormModal from '../../component/services/ServiceFormModal'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useDataVersion } from '../../hooks/useDataVersion'
import { useActionDialogs } from '../../hooks/useActionDialogs'
import { catalogueService } from '../../services/catalogue.service'
import { getFirstErrorMessage } from '../../services/api'
import { cn } from '../../utils/classes'

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'inactive', label: 'Inactive' },
]

// Returns a copy of `list` with the item at `index` moved by `delta`.
function move(list, index, delta) {
  const next = [...list]
  const [item] = next.splice(index, 1)
  next.splice(index + delta, 0, item)
  return next
}

const includes = (text, q) => (text ?? '').toLowerCase().includes(q)

export default function Services() {
  const version = useDataVersion()
  const [searchParams, setSearchParams] = useSearchParams()
  const [retry, setRetry] = useState(0)
  const { dialog, open, close } = useActionDialogs()
  // Optimistic order while an arrangement saves; dropped as soon as fresh data arrives.
  const [pending, setPending] = useState(null)

  const status = STATUS_TABS.some((t) => t.key === searchParams.get('status')) ? searchParams.get('status') : 'all'
  const q = searchParams.get('q') ?? ''
  const filtered = status !== 'all' || q.trim() !== ''

  const { data, error, loading } = useAsyncData(() => catalogueService.get(), `catalogue:${version}:${retry}`)
  const { data: founders } = useAsyncData(() => catalogueService.founders(), `founders:${version}`)

  const catalogue = pending && pending.base === data ? pending.tree : data
  const saving = Boolean(pending && pending.base === data)

  const activeFounderIds = useMemo(() => founders && new Set(founders.filter((f) => f.is_active).map((f) => f.id)), [founders])

  const counts = useMemo(() => {
    const all = (catalogue ?? []).flatMap((c) => c.services)
    return { all: all.length, active: all.filter((s) => s.is_active).length, inactive: all.filter((s) => !s.is_active).length }
  }, [catalogue])

  // Each category with the services that pass the filters; a category whose
  // name matches the search shows all of its services (within the status tab).
  const visible = useMemo(() => {
    if (!catalogue) return []
    const term = q.trim().toLowerCase()
    const statusOk = (s) => status === 'all' || (status === 'active') === s.is_active
    return catalogue
      .map((category) => {
        const categoryHit = term && includes(category.name, term)
        const services = category.services.filter((s) => statusOk(s) && (!term || categoryHit || includes(s.name, term) || includes(s.slug, term)))
        return { category, services, show: !filtered || services.length > 0 || (categoryHit && status === 'all') }
      })
      .filter((row) => row.show)
  }, [catalogue, q, status, filtered])

  const groups = visible.map(({ category, services }) => {
    const index = catalogue.indexOf(category)
    return {
      category,
      services,
      reorder: filtered
        ? null
        : {
            busy: saving,
            first: index === 0,
            last: index === catalogue.length - 1,
            moveCategory: (delta) => arrange(move(catalogue, index, delta)),
            moveService: (serviceIndex, delta) =>
              arrange(catalogue.map((c) => (c === category ? { ...c, services: move(c.services, serviceIndex, delta) } : c))),
          },
    }
  })
  const shownServices = visible.reduce((sum, g) => sum + g.services.length, 0)

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value && !(key === 'status' && value === 'all')) next.set(key, value)
    else next.delete(key)
    setSearchParams(next, { replace: key === 'q' })
  }

  const arrange = async (tree) => {
    setPending({ base: data, tree })
    try {
      await catalogueService.arrange(tree)
    } catch (err) {
      setPending(null)
      toast.error(getFirstErrorMessage(err, 'Could not save the new order.'))
    }
  }

  const toggleActive = async (kind, item) => {
    const next = !item.is_active
    try {
      if (kind === 'category') await catalogueService.setCategoryActive(item.id, next)
      else await catalogueService.setServiceActive(item.id, next)
      toast.success(`${item.name} ${next ? 'activated' : 'deactivated'}`)
    } catch (err) {
      toast.error(getFirstErrorMessage(err, 'Could not update the status.'))
    }
  }

  const remove = (kind, item) => async () => {
    try {
      if (kind === 'category') await catalogueService.deleteCategory(item.id)
      else await catalogueService.deleteService(item.id)
      toast.success(`${item.name} deleted`)
    } catch (err) {
      toast.error(getFirstErrorMessage(err, `Could not delete the ${kind}.`))
      throw err
    }
  }

  const handleAction = (type, payload) => {
    if (type === 'toggle-category') return toggleActive('category', payload.category)
    if (type === 'toggle-service') return toggleActive('service', payload.service)
    open(type, payload)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Services"
        description="Manage the categories and services clients can enquire about, and who offers them."
        actions={
          <>
            <Button variant="secondary" onClick={() => open('category')}>
              <FolderPlus className="size-4" aria-hidden="true" />
              Add category
            </Button>
            <Button onClick={() => open('service')} disabled={!data || data.length === 0}>
              <Plus className="size-4" aria-hidden="true" />
              Add service
            </Button>
          </>
        }
      />

      <Card bodyClassName="p-0">
        <div className="flex flex-col gap-3 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1" role="group" aria-label="Filter by status">
            {STATUS_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                aria-pressed={status === t.key}
                onClick={() => setParam('status', t.key)}
                className={cn(
                  'shrink-0 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors',
                  status === t.key ? 'bg-lavender text-primary' : 'text-muted hover:bg-slate-50 hover:text-heading',
                )}
              >
                {t.label}
                {catalogue && <span className="ml-1.5 text-xs opacity-70">{counts[t.key]}</span>}
              </button>
            ))}
          </div>
          <SearchInput value={q} onChange={(v) => setParam('q', v)} placeholder="Search services or categories" label="Search services" className="lg:w-80" />
        </div>

        {!data && loading ? (
          <div className="space-y-3 border-t border-line p-5" aria-busy="true" aria-label="Loading services">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        ) : !data && error ? (
          <ErrorState className="border-t border-line" title="We couldn't load the services" error={error} onRetry={() => setRetry((r) => r + 1)} />
        ) : catalogue.length === 0 ? (
          <EmptyState
            className="border-t border-line"
            icon={Layers}
            title="No categories yet"
            description="Start by adding a category, then add the services within it."
            action={<Button onClick={() => open('category')}>Add category</Button>}
          />
        ) : visible.length === 0 ? (
          <EmptyState className="border-t border-line" icon={Layers} title="No services match your filters" description="Try a different name or status." />
        ) : (
          <div className={cn('transition-opacity', loading && !saving && 'opacity-60')} aria-busy={loading || saving}>
            <ServiceTable groups={groups} activeFounderIds={activeFounderIds} onAction={handleAction} />
            <p className="border-t border-line px-5 py-3.5 text-[13px] text-muted" aria-live="polite">
              {shownServices} {shownServices === 1 ? 'service' : 'services'} in {visible.length} {visible.length === 1 ? 'category' : 'categories'}
              {filtered && ' · Clear the search and status filter to change the order.'}
            </p>
          </div>
        )}
      </Card>

      {dialog?.type === 'category' && <CategoryFormModal category={dialog.category} onClose={close} />}
      {dialog?.type === 'service' && (
        <ServiceFormModal service={dialog.service} categoryId={dialog.categoryId} categories={data ?? []} founders={founders} onClose={close} />
      )}
      {dialog?.type === 'delete-category' && (
        <ConfirmDialog
          title="Delete category?"
          message={
            dialog.category.services.length > 0
              ? `“${dialog.category.name}” still has ${dialog.category.services.length} service(s). Move or delete them first, or deactivate the category instead.`
              : `“${dialog.category.name}” will be removed permanently.`
          }
          confirmLabel="Delete category"
          onConfirm={remove('category', dialog.category)}
          onClose={close}
        />
      )}
      {dialog?.type === 'delete-service' && (
        <ConfirmDialog
          title="Delete service?"
          message={`“${dialog.service.name}” will be removed permanently. Services that already have enquiries can’t be deleted; deactivate them instead.`}
          confirmLabel="Delete service"
          onConfirm={remove('service', dialog.service)}
          onClose={close}
        />
      )}
    </div>
  )
}
