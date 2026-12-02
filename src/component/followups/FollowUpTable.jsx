import { Link, useNavigate } from 'react-router-dom'
import Avatar from '../common/Avatar'
import StatusBadge from '../common/StatusBadge'
import ActionMenu from '../common/ActionMenu'
import { followUpMenuItems } from './followUpActions'
import { FOLLOW_UP_METHODS, FOLLOW_UP_OUTCOMES } from '../../config/statusConfig'
import { formatDate, formatRelativeDay, formatTime } from '../../utils/format'
import { followUpState } from '../../utils/followups'
import { cn } from '../../utils/classes'

const th = 'px-3 py-3 text-left text-xs font-medium whitespace-nowrap text-muted first:pl-5 last:pr-5'
const td = 'px-3 py-3.5 align-middle first:pl-5 last:pr-5'

// Badge state: pending follow-ups in the past show as Overdue.
const badgeState = (f) => (followUpState(f) === 'overdue' ? 'overdue' : f.status)

export default function FollowUpTable({ followUps, onAction }) {
  const navigate = useNavigate()
  const menu = (f) => <ActionMenu label={`Actions for follow-up with ${f.enquiry.name}`} items={followUpMenuItems(f, { open: onAction, navigate })} />

  return (
    <>
      <div className="relative hidden overflow-x-auto md:block">
        <table className="w-full border-t border-line text-sm">
          <thead className="bg-slate-50/70">
            <tr>
              <th scope="col" className={th}>Client Name</th>
              <th scope="col" className={th}>Interested Service</th>
              <th scope="col" className={cn(th, 'hidden lg:table-cell')}>Contact Number</th>
              <th scope="col" className={th}>Scheduled Date</th>
              <th scope="col" className={th}>Scheduled Time</th>
              <th scope="col" className={cn(th, 'hidden xl:table-cell')}>Follow-up Method</th>
              <th scope="col" className={th}>Status</th>
              <th scope="col" className={cn(th, 'text-right')}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {followUps.map((f) => {
              const overdue = badgeState(f) === 'overdue'
              return (
                <tr key={f.id} className={cn('transition-colors hover:bg-slate-50/60', overdue && 'bg-red-50/40')}>
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <Avatar name={f.enquiry.name} size="sm" />
                      <div className="min-w-0">
                        <Link to={`/enquiries/${f.enquiry_id}`} className="block max-w-44 truncate font-medium text-heading hover:text-primary">
                          {f.enquiry.name}
                        </Link>
                        <p className="text-xs text-muted">{f.enquiry.enquiry_no}</p>
                      </div>
                    </div>
                  </td>
                  <td className={td}>
                    <p className="max-w-52 truncate text-body">{f.enquiry.service_name}</p>
                    {f.outcome && <p className="max-w-52 truncate text-xs text-muted">{FOLLOW_UP_OUTCOMES[f.outcome]}</p>}
                  </td>
                  <td className={cn(td, 'hidden whitespace-nowrap text-body tabular-nums lg:table-cell')}>
                    {f.enquiry.phone || f.enquiry.whatsapp_number}
                  </td>
                  <td className={cn(td, 'whitespace-nowrap', overdue ? 'font-medium text-error' : 'text-body')}>
                    {f.status === 'pending' ? formatRelativeDay(f.scheduled_at) : formatDate(f.scheduled_at)}
                  </td>
                  <td className={cn(td, 'whitespace-nowrap tabular-nums', overdue ? 'font-medium text-error' : 'text-body')}>
                    {formatTime(f.scheduled_at)}
                  </td>
                  <td className={cn(td, 'hidden whitespace-nowrap text-body xl:table-cell')}>{FOLLOW_UP_METHODS[f.method]}</td>
                  <td className={td}>
                    <StatusBadge type="follow-up" status={badgeState(f)} />
                  </td>
                  <td className={cn(td, 'text-right')}>{menu(f)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line border-t border-line md:hidden">
        {followUps.map((f) => {
          const overdue = badgeState(f) === 'overdue'
          return (
            <li key={f.id} className={cn('flex gap-3 px-4 py-4', overdue && 'bg-red-50/40')}>
              <Avatar name={f.enquiry.name} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link to={`/enquiries/${f.enquiry_id}`} className="block truncate font-medium text-heading hover:text-primary">
                      {f.enquiry.name}
                    </Link>
                    <p className="truncate text-xs text-muted">{f.enquiry.service_name}</p>
                  </div>
                  <div className="-mt-1 -mr-1.5">{menu(f)}</div>
                </div>
                <p className={cn('mt-1.5 text-[13px]', overdue ? 'font-medium text-error' : 'text-body')}>
                  {formatRelativeDay(f.scheduled_at)}, {formatTime(f.scheduled_at)} · {FOLLOW_UP_METHODS[f.method]}
                </p>
                <div className="mt-2">
                  <StatusBadge type="follow-up" status={badgeState(f)} />
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
