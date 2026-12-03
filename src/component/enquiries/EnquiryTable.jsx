import { Link, useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import Avatar from '../common/Avatar'
import StatusBadge from '../common/StatusBadge'
import ActionMenu from '../common/ActionMenu'
import { enquiryMenuItems } from './enquiryActions'
import { sourceLabel } from '../../config/statusConfig'
import { formatDate, formatDateTime, formatRelativeDay, formatTime } from '../../utils/format'
import { cn } from '../../utils/classes'

/*
 * Columns drop out as the screen narrows (details move under the name / service):
 *   md:  ID, name (+ WhatsApp underneath), service, received, status
 *   lg:  + WhatsApp, phone, source     xl: + next follow-up     2xl: + email, location, category
 * Below md, rows become cards.
 */
const COLUMNS = [
  { key: 'enquiry_no', label: 'Enquiry ID', sortable: true },
  { key: 'name', label: 'Full Name', sortable: true },
  { key: 'whatsapp', label: 'WhatsApp Number', className: 'hidden lg:table-cell' },
  { key: 'phone', label: 'Phone Number', className: 'hidden lg:table-cell', full: true },
  { key: 'email', label: 'Email', className: 'hidden 2xl:table-cell', full: true },
  { key: 'location', label: 'Location', className: 'hidden 2xl:table-cell', full: true },
  { key: 'category', label: 'Service Category', className: 'hidden 2xl:table-cell', full: true },
  { key: 'service_name', label: 'Interested Service' },
  { key: 'source', label: 'Source', className: 'hidden lg:table-cell' },
  { key: 'created_at', label: 'Received Date', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'next_follow_up', label: 'Next Follow-up', className: 'hidden xl:table-cell', full: true },
]

const th = 'px-3 py-3 text-left text-xs font-medium whitespace-nowrap text-muted first:pl-5 last:pr-5'
const td = 'px-3 py-3.5 align-middle first:pl-5 last:pr-5'

function SortHeader({ column, sort, onSort }) {
  if (!column.sortable || !onSort) return column.label
  const active = sort?.key === column.key
  const Icon = !active ? ArrowUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown
  return (
    <button
      type="button"
      onClick={() => onSort(column.key)}
      className={cn('-mx-1 inline-flex items-center gap-1 rounded px-1 hover:text-heading', active && 'text-heading')}
    >
      {column.label}
      <Icon className={cn('size-3.5', !active && 'opacity-50')} aria-hidden="true" />
    </button>
  )
}

const ariaSort = (column, sort) =>
  column.sortable && sort?.key === column.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined

export default function EnquiryTable({ enquiries, onAction, sort, onSort, compact = false }) {
  const navigate = useNavigate()
  const columns = compact ? COLUMNS.filter((c) => !c.full) : COLUMNS
  const menu = (enquiry) => <ActionMenu label={`Actions for ${enquiry.name}`} items={enquiryMenuItems(enquiry, { open: onAction, navigate })} />

  return (
    <>
      {/* Tablet and desktop */}
      <div className="relative hidden overflow-x-auto md:block">
        <table className="w-full border-t border-line text-sm">
          <thead className="bg-slate-50/70">
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" aria-sort={ariaSort(column, sort)} className={cn(th, column.className)}>
                  <SortHeader column={column} sort={sort} onSort={onSort} />
                </th>
              ))}
              <th scope="col" className={cn(th, 'text-right')}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {enquiries.map((e) => (
              <tr key={e.id} className="transition-colors hover:bg-slate-50/60">
                <td className={td}>
                  <Link to={`/enquiries/${e.id}`} className="font-medium whitespace-nowrap text-heading hover:text-primary">
                    {e.enquiry_no}
                  </Link>
                </td>
                <td className={td}>
                  <div className="flex items-center gap-3">
                    <Avatar name={e.name} size="sm" />
                    <div className="min-w-0">
                      <p className="max-w-44 truncate font-medium text-heading">{e.name}</p>
                      {/* Secondary line: WhatsApp until its column appears, then email / location until theirs do */}
                      <p className="max-w-44 truncate text-xs text-muted tabular-nums lg:hidden">{e.whatsapp_number}</p>
                      {(e.email || e.location) && (
                        <p className="hidden max-w-44 truncate text-xs text-muted lg:block 2xl:hidden">{e.email ?? e.location}</p>
                      )}
                    </div>
                  </div>
                </td>
                <td className={cn(td, 'hidden whitespace-nowrap text-body tabular-nums lg:table-cell')}>{e.whatsapp_number}</td>
                {!compact && (
                  <>
                    <td className={cn(td, 'hidden whitespace-nowrap text-body tabular-nums lg:table-cell')}>{e.phone || '—'}</td>
                    <td className={cn(td, 'hidden max-w-52 truncate text-body 2xl:table-cell')}>{e.email ?? '—'}</td>
                    <td className={cn(td, 'hidden whitespace-nowrap text-body 2xl:table-cell')}>{e.location ?? '—'}</td>
                    <td className={cn(td, 'hidden whitespace-nowrap text-body 2xl:table-cell')}>{e.category_name ?? '—'}</td>
                  </>
                )}
                <td className={td}>
                  <p className="max-w-52 truncate text-body" title={e.service_name}>
                    {e.service_name}
                  </p>
                  <p className={cn('text-xs text-muted', !compact && '2xl:hidden')}>{e.category_name ?? '—'}</p>
                </td>
                <td className={cn(td, 'hidden whitespace-nowrap text-body lg:table-cell')}>{sourceLabel(e.source)}</td>
                <td className={cn(td, 'whitespace-nowrap')}>
                  <p className="text-body">{formatDate(e.created_at)}</p>
                  <p className="text-xs text-muted">{formatTime(e.created_at)}</p>
                </td>
                <td className={td}>
                  <StatusBadge status={e.status} />
                </td>
                {!compact && (
                  <td className={cn(td, 'hidden whitespace-nowrap xl:table-cell')}>
                    {e.next_follow_up ? (
                      <span className={cn('text-body', new Date(e.next_follow_up) < new Date() && 'font-medium text-error')} title={formatDateTime(e.next_follow_up)}>
                        {formatRelativeDay(e.next_follow_up)}, {formatTime(e.next_follow_up)}
                      </span>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                )}
                <td className={cn(td, 'text-right')}>{menu(e)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <ul className="divide-y divide-line border-t border-line md:hidden">
        {enquiries.map((e) => (
          <li key={e.id} className="flex gap-3 px-4 py-4">
            <Avatar name={e.name} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link to={`/enquiries/${e.id}`} className="block truncate font-medium text-heading hover:text-primary">
                    {e.name}
                  </Link>
                  <p className="text-xs text-muted">
                    {e.enquiry_no} · {formatDate(e.created_at)}
                  </p>
                </div>
                <div className="-mt-1 -mr-1.5">{menu(e)}</div>
              </div>
              <p className="mt-1.5 truncate text-[13px] text-body">
                {e.service_name} · via {sourceLabel(e.source)}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <StatusBadge status={e.status} />
                <span className="text-xs text-muted tabular-nums">
                  {[e.whatsapp_number && `WhatsApp ${e.whatsapp_number}`, e.phone && e.phone !== e.whatsapp_number && `Phone ${e.phone}`].filter(Boolean).join(' · ')}
                </span>
              </div>
              {e.next_follow_up && !compact && (
                <p className={cn('mt-1.5 text-xs', new Date(e.next_follow_up) < new Date() ? 'font-medium text-error' : 'text-muted')}>
                  Next follow-up: {formatRelativeDay(e.next_follow_up)}, {formatTime(e.next_follow_up)}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
