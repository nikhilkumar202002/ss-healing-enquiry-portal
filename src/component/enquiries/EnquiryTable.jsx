import { useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../common/Avatar'
import StatusBadge from '../common/StatusBadge'
import EnquiryActionsMenu from './EnquiryActionsMenu'
import UpdateStatusModal from './UpdateStatusModal'
import ScheduleFollowUpModal from './ScheduleFollowUpModal'
import { formatDate, formatTime } from '../../utils/format'

const th = 'px-4 py-3 text-left text-xs font-medium whitespace-nowrap text-muted first:pl-5 last:pr-5'
const td = 'px-4 py-3.5 align-middle first:pl-5 last:pr-5'

export default function EnquiryTable({ enquiries, onChanged }) {
  const [action, setAction] = useState(null) // { type: 'status' | 'follow-up', enquiry }

  const actionsFor = (enquiry) => (
    <EnquiryActionsMenu
      enquiry={enquiry}
      onUpdateStatus={() => setAction({ type: 'status', enquiry })}
      onScheduleFollowUp={() => setAction({ type: 'follow-up', enquiry })}
    />
  )

  return (
    <>
      {/* Tablet and desktop */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[960px] border-t border-line text-sm">
          <thead className="bg-slate-50/70">
            <tr>
              <th scope="col" className={th}>Enquiry ID</th>
              <th scope="col" className={th}>Client Name</th>
              <th scope="col" className={th}>Contact Number</th>
              <th scope="col" className={th}>Interested Service</th>
              <th scope="col" className={th}>Source</th>
              <th scope="col" className={th}>Received Date</th>
              <th scope="col" className={th}>Status</th>
              <th scope="col" className={`${th} text-right`}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {enquiries.map((enquiry) => (
              <tr key={enquiry.id} className="transition-colors hover:bg-slate-50/60">
                <td className={td}>
                  <Link to={`/enquiries/${enquiry.id}`} className="font-medium whitespace-nowrap text-heading hover:text-primary">
                    {enquiry.id}
                  </Link>
                </td>
                <td className={td}>
                  <div className="flex items-center gap-3">
                    <Avatar name={enquiry.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-heading">{enquiry.name}</p>
                      {enquiry.email && <p className="max-w-48 truncate text-xs text-muted">{enquiry.email}</p>}
                    </div>
                  </div>
                </td>
                <td className={`${td} whitespace-nowrap text-body tabular-nums`}>{enquiry.phone}</td>
                <td className={`${td} text-body`}>{enquiry.service}</td>
                <td className={`${td} whitespace-nowrap text-body`}>{enquiry.source}</td>
                <td className={`${td} whitespace-nowrap`}>
                  <p className="text-body">{formatDate(enquiry.received_at)}</p>
                  <p className="text-xs text-muted">{formatTime(enquiry.received_at)}</p>
                </td>
                <td className={td}>
                  <StatusBadge status={enquiry.status} />
                </td>
                <td className={`${td} text-right`}>{actionsFor(enquiry)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <ul className="divide-y divide-line border-t border-line md:hidden">
        {enquiries.map((enquiry) => (
          <li key={enquiry.id} className="flex gap-3 px-4 py-4">
            <Avatar name={enquiry.name} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link to={`/enquiries/${enquiry.id}`} className="block truncate font-medium text-heading hover:text-primary">
                    {enquiry.name}
                  </Link>
                  <p className="text-xs text-muted">
                    {enquiry.id} · {formatDate(enquiry.received_at)}
                  </p>
                </div>
                <div className="-mt-1 -mr-1.5">{actionsFor(enquiry)}</div>
              </div>
              <p className="mt-1.5 truncate text-[13px] text-body">
                {enquiry.service} · via {enquiry.source}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <StatusBadge status={enquiry.status} />
                <span className="text-xs text-muted tabular-nums">{enquiry.phone}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {action?.type === 'status' && (
        <UpdateStatusModal key={action.enquiry.id} enquiry={action.enquiry} onClose={() => setAction(null)} onUpdated={onChanged} />
      )}
      {action?.type === 'follow-up' && (
        <ScheduleFollowUpModal key={action.enquiry.id} enquiry={action.enquiry} onClose={() => setAction(null)} onUpdated={onChanged} />
      )}
    </>
  )
}
