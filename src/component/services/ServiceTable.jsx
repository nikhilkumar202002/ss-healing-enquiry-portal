import { Fragment } from 'react'
import { ArrowDown, ArrowUp, EyeOff, Pencil, Plus, Power, PowerOff, Trash2 } from 'lucide-react'
import ActionMenu from '../common/ActionMenu'
import { cn } from '../../utils/classes'

function ActiveBadge({ active }) {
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
    <div className="inline-flex shrink-0 items-center">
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
  if (!category.is_active) return 'Category is inactive'
  if (service.founders.length === 0) return 'No founder assigned'
  if (activeFounderIds && !service.founders.some((f) => activeFounderIds.has(f.id))) return 'No active founder'
  return null
}

function Founders({ founders }) {
  if (founders.length === 0) return <span className="text-muted">—</span>
  return (
    <div className="flex flex-wrap gap-1">
      {founders.map((f) => (
        <span key={f.id} className="rounded-full bg-lavender px-2 py-0.5 text-xs font-medium whitespace-nowrap text-primary">
          {f.name}
        </span>
      ))}
    </div>
  )
}

function Status({ service, category, activeFounderIds }) {
  const hidden = hiddenReason(service, category, activeFounderIds)
  return (
    <div className="flex flex-col items-start gap-1">
      <ActiveBadge active={service.is_active} />
      {hidden && (
        <span className="inline-flex items-center gap-1 text-xs whitespace-nowrap text-warning" title="Not shown on the website">
          <EyeOff className="size-3.5" aria-hidden="true" />
          {hidden}
        </span>
      )}
    </div>
  )
}

const categoryMenu = (category, onAction) => (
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
)

const serviceMenu = (service, onAction) => (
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
)

const emptyText = (category) => (category.services.length === 0 ? 'No services in this category yet.' : 'No services here match your filters.')

const th = 'px-3 py-3 text-left text-xs font-medium whitespace-nowrap text-muted first:pl-5 last:pr-5'
const td = 'px-3 py-3 align-middle first:pl-5 last:pr-5'

/*
 * The catalogue as one table, grouped by category. `groups`:
 * [{ category, services, reorder }] where `reorder` is null while filters
 * are applied, else { busy, first, last, moveCategory(delta), moveService(index, delta) }.
 */
export default function ServiceTable({ groups, activeFounderIds, onAction }) {
  const ordering = groups.some((g) => g.reorder)
  const columns = 4 + (ordering ? 1 : 0)

  return (
    <>
      {/* Tablet and desktop */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead className="bg-slate-50/70">
            <tr>
              {ordering && (
                <th scope="col" className={cn(th, 'w-20')}>
                  Order
                </th>
              )}
              <th scope="col" className={th}>
                Service
              </th>
              <th scope="col" className={cn(th, 'hidden lg:table-cell')}>
                Offered by
              </th>
              <th scope="col" className={th}>
                Status
              </th>
              <th scope="col" className={cn(th, 'w-12 text-right')}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          {groups.map(({ category, services, reorder }) => (
            <tbody key={category.id} className="border-t border-line">
              {/* Category header row */}
              <tr className="bg-lavender/40">
                {ordering && (
                  <td className={td}>
                    {reorder && (
                      <MoveButtons label={category.name} canUp={!reorder.first} canDown={!reorder.last} disabled={reorder.busy} onMove={reorder.moveCategory} />
                    )}
                  </td>
                )}
                <th scope="rowgroup" colSpan={columns - (ordering ? 2 : 1)} className={cn(td, 'text-left font-normal')}>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="font-semibold text-heading">{category.name}</span>
                    <ActiveBadge active={category.is_active} />
                    <span className="text-xs text-muted">
                      {category.services.length} {category.services.length === 1 ? 'service' : 'services'}
                    </span>
                  </div>
                  {category.description && <p className="mt-0.5 line-clamp-1 max-w-2xl text-xs text-muted">{category.description}</p>}
                </th>
                <td className={cn(td, 'text-right')}>{categoryMenu(category, onAction)}</td>
              </tr>

              {services.length === 0 ? (
                <tr>
                  <td colSpan={columns} className="px-5 py-4 text-center text-[13px] text-muted">
                    {emptyText(category)}
                  </td>
                </tr>
              ) : (
                services.map((service, index) => (
                  <tr key={service.id} className="border-t border-line transition-colors hover:bg-slate-50/60">
                    {ordering && (
                      <td className={td}>
                        {reorder && (
                          <MoveButtons
                            label={service.name}
                            canUp={index > 0}
                            canDown={index < services.length - 1}
                            disabled={reorder.busy}
                            onMove={(delta) => reorder.moveService(index, delta)}
                          />
                        )}
                      </td>
                    )}
                    <td className={td}>
                      <p className={cn('font-medium', service.is_active ? 'text-heading' : 'text-muted')}>{service.name}</p>
                      <p className="text-xs text-muted">/{service.slug}</p>
                      {/* Founders move under the name until their column appears */}
                      <div className="mt-1.5 lg:hidden">
                        <Founders founders={service.founders} />
                      </div>
                    </td>
                    <td className={cn(td, 'hidden lg:table-cell')}>
                      <Founders founders={service.founders} />
                    </td>
                    <td className={td}>
                      <Status service={service} category={category} activeFounderIds={activeFounderIds} />
                    </td>
                    <td className={cn(td, 'text-right')}>{serviceMenu(service, onAction)}</td>
                  </tr>
                ))
              )}
            </tbody>
          ))}
        </table>
      </div>

      {/* Mobile */}
      <div className="md:hidden">
        {groups.map(({ category, services, reorder }) => (
          <Fragment key={category.id}>
            <div className="flex items-center gap-2 border-t border-line bg-lavender/40 px-4 py-3">
              {reorder && (
                <MoveButtons label={category.name} canUp={!reorder.first} canDown={!reorder.last} disabled={reorder.busy} onMove={reorder.moveCategory} />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-heading">{category.name}</p>
                <p className="text-xs text-muted">
                  {category.is_active ? 'Active' : 'Inactive'} · {category.services.length} {category.services.length === 1 ? 'service' : 'services'}
                </p>
              </div>
              {categoryMenu(category, onAction)}
            </div>
            {services.length === 0 ? (
              <p className="border-t border-line px-4 py-4 text-center text-[13px] text-muted">{emptyText(category)}</p>
            ) : (
              <ul className="divide-y divide-line border-t border-line">
                {services.map((service, index) => (
                  <li key={service.id} className="flex items-start gap-2 px-4 py-3.5">
                    {reorder && (
                      <MoveButtons
                        label={service.name}
                        canUp={index > 0}
                        canDown={index < services.length - 1}
                        disabled={reorder.busy}
                        onMove={(delta) => reorder.moveService(index, delta)}
                      />
                    )}
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div>
                        <p className={cn('font-medium', service.is_active ? 'text-heading' : 'text-muted')}>{service.name}</p>
                        <p className="text-xs text-muted">/{service.slug}</p>
                      </div>
                      <Founders founders={service.founders} />
                      <Status service={service} category={category} activeFounderIds={activeFounderIds} />
                    </div>
                    {serviceMenu(service, onAction)}
                  </li>
                ))}
              </ul>
            )}
          </Fragment>
        ))}
      </div>
    </>
  )
}
