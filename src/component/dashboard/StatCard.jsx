import { Link } from 'react-router-dom'
import { ArrowDownRight, ArrowUpRight, ChevronRight } from 'lucide-react'
import { cn } from '../../utils/classes'

const TONES = {
  purple: 'bg-lavender text-primary',
  blue: 'bg-blue-50 text-info',
  amber: 'bg-amber-50 text-warning',
  green: 'bg-emerald-50 text-success',
}

// `comparison` is { current, previous, label } and is only shown when the
// previous period has data, so no growth figure is ever invented.
function Comparison({ current, previous, label }) {
  if (!previous) return null
  const change = Math.round(((current - previous) / previous) * 100)
  const up = change > 0
  const down = change < 0
  const Icon = down ? ArrowDownRight : ArrowUpRight

  return (
    <span className="inline-flex items-center gap-1 text-xs">
      <span
        className={cn(
          'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium',
          up && 'bg-emerald-50 text-emerald-800',
          down && 'bg-red-50 text-red-700',
          !up && !down && 'bg-slate-100 text-slate-600',
        )}
      >
        {(up || down) && <Icon className="size-3.5" aria-hidden="true" />}
        {up ? '+' : ''}
        {change}%
      </span>
      <span className="text-muted">{label}</span>
    </span>
  )
}

export default function StatCard({ title, value, icon: Icon, tone = 'purple', description, comparison, to }) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-body">{title}</p>
        <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-lg', TONES[tone])}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-1 text-[30px] leading-none font-semibold tracking-tight text-heading tabular-nums">{value}</p>
      <div className="mt-3 flex min-h-6 flex-wrap items-center justify-between gap-x-3 gap-y-1">
        {comparison?.previous ? <Comparison {...comparison} /> : <p className="text-[13px] text-muted">{description}</p>}
        {to && (
          <ChevronRight
            className="size-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
            aria-hidden="true"
          />
        )}
      </div>
    </>
  )

  const className = 'group block rounded-xl border border-line bg-card p-5 shadow-card'

  return to ? (
    <Link to={to} className={cn(className, 'transition-colors hover:border-primary/30')}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  )
}
