import { Share2 } from 'lucide-react'
import Card from '../common/Card'
import EmptyState from '../common/EmptyState'
import { sourceLabel } from '../../config/statusConfig'
import { percent } from '../../utils/format'

export default function EnquirySources({ sources = [] }) {
  const total = sources.reduce((sum, s) => sum + s.count, 0)
  const max = Math.max(1, ...sources.map((s) => s.count))

  return (
    <Card title="Enquiry Sources" titleId="sources-title" description="Where your enquiries come from">
      {total === 0 ? (
        <EmptyState icon={Share2} title="No enquiries in this period" description="The source breakdown appears once enquiries arrive." />
      ) : (
        <ul className="space-y-3.5">
          {sources.map(({ source, label, count }) => (
            <li key={source}>
              <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                <span className="truncate text-body">{label ?? sourceLabel(source)}</span>
                <span className="shrink-0">
                  <span className="font-medium text-heading tabular-nums">{count}</span>
                  <span className="ml-1.5 inline-block w-8 text-right text-xs text-muted tabular-nums">{percent(count, total)}%</span>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-500"
                  style={{ width: `${(count / max) * 100}%`, opacity: count === max ? 1 : 0.55 }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
