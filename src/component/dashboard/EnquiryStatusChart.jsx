import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { PieChart as PieIcon } from 'lucide-react'
import Card from '../common/Card'
import EmptyState from '../common/EmptyState'
import { STATUSES } from '../../config/statusConfig'
import { percent } from '../../utils/format'
import { prefersReducedMotion } from '../../utils/motion'

function StatusTooltip({ active, payload, total }) {
  if (!active || !payload?.length) return null
  const { status, count } = payload[0].payload
  return (
    <div className="rounded-lg border border-line bg-white px-3 py-2 shadow-pop">
      <p className="text-xs text-muted">{STATUSES[status].label}</p>
      <p className="text-sm font-semibold text-heading">
        {count} · {percent(count, total)}%
      </p>
    </div>
  )
}

export default function EnquiryStatusChart({ breakdown = [] }) {
  const total = breakdown.reduce((sum, item) => sum + item.count, 0)
  const slices = breakdown.filter((item) => item.count > 0)

  return (
    <Card title="Enquiry Status" titleId="status-title" description="Enquiries received in this period, by current status">
      {total === 0 ? (
        <EmptyState icon={PieIcon} title="No enquiries in this period" description="Try a longer date range." />
      ) : (
        <div className="flex flex-col items-center gap-5 sm:flex-row xl:flex-col 2xl:flex-row">
          <div className="relative size-[188px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={64}
                  outerRadius={90}
                  paddingAngle={2}
                  cornerRadius={4}
                  stroke="none"
                  isAnimationActive={!prefersReducedMotion}
                >
                  {slices.map((item) => (
                    <Cell key={item.status} fill={STATUSES[item.status].color} />
                  ))}
                </Pie>
                <Tooltip content={<StatusTooltip total={total} />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[26px] leading-none font-semibold text-heading tabular-nums">{total}</span>
              <span className="mt-1 text-xs text-muted">Total</span>
            </div>
          </div>

          <ul className="w-full min-w-0 flex-1 space-y-2.5">
            {breakdown.map(({ status, count }) => (
              <li key={status} className="flex items-center gap-2.5 text-sm">
                <span className={`size-2.5 shrink-0 rounded-full ${STATUSES[status].dot}`} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-body">{STATUSES[status].label}</span>
                <span className="font-medium text-heading tabular-nums">{count}</span>
                <span className="w-10 text-right text-xs text-muted tabular-nums">{percent(count, total)}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}
