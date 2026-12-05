import { ArrowDown, ArrowUp, EyeOff, Pencil, Plus, Power, PowerOff, Sparkles, Trash2 } from 'lucide-react'
import ActionMenu from '../common/ActionMenu'
import { cn } from '../../utils/classes'

export function ActiveBadge({ active }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        active ? 'bg-emerald-50 text-success ring-emerald-200' : 'bg-slate-100 text-muted ring-slate-200',
      )}
    >
      <span className={cn('size-1.5 rounded-full', active ? 'bg-success' : 'bg-slate-400')} aria-hidden="true" />
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}

function MoveButtons({ label, canUp, canDown, onMove, disabled }) {
  const button = 'rounded-md p-1 text-muted transition-colors hover:bg-slate-100 hover:text-heading disabled:pointer-events-none disabled:opacity-30'
  return (
    <div className="flex shrink-0 items-center">
      <button type="button" className={button} disabled={disabled || !canUp} onClick={() => onMove(-1)} aria-label={`Move ${label} up`}>
        <ArrowUp className="size-4" aria-hidden="true" />
      </button>
      <button type="button" className={button} disabled={disabled || !canDown} onClick={() => onMove(1)} aria-label={`Move ${label} down`}>
        <ArrowDown className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}

// Why an active service still isn't on the website, if it isn't.
// `activeFounderIds` is null until the founder list loads.
function hiddenReason(service, category, activeFounderIds) {
  if (!service.is_active) return null
  if (!category.is_active) return 'Hidden: category is inactive'
  if (service.founders.length === 0) return 'Hidden: no founder assigned'
  if (activeFounderIds && !service.founders.some((f) => activeFounderIds.has(f.id))) return 'Hidden: no active founder'
  return null
}

/*
 * One category card with its services. `reorder` is null while filters are
 * applied (ordering a filtered view would be ambiguous); otherwise
 * { busy, moveCategory(delta), moveService(index, delta), first, last }.
 */
export default function CategorySection({ category, services, activeFounderIds, reorder, onAction }) {
  const titleId = `category-${category.id}`

  return (
    <section aria-labelledby={titleId} className="rounded-xl border border-line bg-card shadow-card">
      <header className="flex flex-wrap items-start gap-3 border-b border-line px-4 py-4 sm:px-5">
        {reorder && (
          <MoveButtons
            label={category.name}
            canUp={!reorder.first}
            canDown={!reorder.last}
            disabled={reorder.busy}
            onMove={reorder.moveCategory}
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id={titleId} className="text-base font-semibold text-heading">
              {category.name}
            </h2>
            <ActiveBadge active={category.is_active} />
            <span className="text-[13px] text-muted">
              {category.services.length} {category.services.length === 1 ? 'service' : 'services'}
            </span>
          </div>
          {category.description && <p className="mt-0.5 line-clamp-2 text-[13px] text-muted">{category.description}</p>}
        </div>
        <ActionMenu
          label={`Actions for ${category.name}`}
          items={[
            { label: 'Add service', icon: Plus, onClick: () => onAction('service', { categoryId: category.id }) },
            { label: 'Edit category', icon: Pencil, onClick: () => onAction('category', { category }) },
            category.is_active
              ? { label: 'Deactivate', icon: PowerOff, onClick: () => onAction('toggle-category', { category }) }
              : { label: 'Activate', icon: Power, onClick: () => onAction('toggle-category', { category }) },
            { label: 'Delete category', icon: Trash2, danger: true, separatorBefore: true, onClick: () => onAction('delete-category', { category }) },
          ]}
        />
      </header>

      {services.length === 0 ? (
        <p className="px-5 py-6 text-center text-[13px] text-muted">
          {category.services.length === 0 ? 'No services in this category yet.' : 'No services here match your filters.'}
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {services.map((service, index) => {
            const hidden = hiddenReason(service, category, activeFounderIds)
            return (
              <li key={service.id} className="flex items-start gap-3 px-4 py-3 sm:px-5">
                {reorder && (
                  <MoveButtons
                    label={service.name}
                    canUp={index > 0}
                    canDown={index < services.length - 1}
                    disabled={reorder.busy}
                    onMove={(delta) => reorder.moveService(index, delta)}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className={cn('text-sm font-medium', service.is_active ? 'text-heading' : 'text-muted')}>{service.name}</p>
                    {!service.is_active && <ActiveBadge active={false} />}
                    {hidden && (
                      <span className="inline-flex items-center gap-1 text-xs text-warning">
                        <EyeOff className="size-3.5" aria-hidden="true" />
                        {hidden}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-muted">/{service.slug}</span>
                    {service.founders.map((f) => (
                      <span key={f.id} className="inline-flex items-center gap-1 rounded-full bg-lavender px-2 py-0.5 text-xs font-medium text-primary">
                        <Sparkles className="size-3" aria-hidden="true" />
                        {f.name}
                      </span>
                    ))}
                  </div>
                </div>
                <ActionMenu
                  label={`Actions for ${service.name}`}
                  items={[
                    { label: 'Edit service', icon: Pencil, onClick: () => onAction('service', { service }) },
                    service.is_active
                      ? { label: 'Deactivate', icon: PowerOff, onClick: () => onAction('toggle-service', { service }) }
                      : { label: 'Activate', icon: Power, onClick: () => onAction('toggle-service', { service }) },
                    { label: 'Delete service', icon: Trash2, danger: true, separatorBefore: true, onClick: () => onAction('delete-service', { service }) },
                  ]}
                />
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
