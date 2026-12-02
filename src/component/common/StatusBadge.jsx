import { FOLLOW_UP_STATUSES, STATUSES } from '../../config/statusConfig'
import { cn } from '../../utils/classes'

// Enquiry status by default; pass type="follow-up" for follow-up states.
export default function StatusBadge({ status, type = 'enquiry', className }) {
  const map = type === 'follow-up' ? FOLLOW_UP_STATUSES : STATUSES
  const config = map[status] ?? map.closed ?? map.cancelled

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        config.badge,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', config.dot)} aria-hidden="true" />
      {config.label}
    </span>
  )
}
