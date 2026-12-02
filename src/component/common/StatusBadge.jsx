import { STATUSES } from '../../config/constants'
import { cn } from '../../utils/classes'

export default function StatusBadge({ status, className }) {
  const config = STATUSES[status] ?? STATUSES.closed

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
