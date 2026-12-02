import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { LineChart } from 'lucide-react'
import Card from '../common/Card'
import EmptyState from '../common/EmptyState'
import { prefersReducedMotion } from '../../utils/motion'

function ChartTooltip({ active, payload, label, bucket }) {
  if (!active || !payload?.length) return null
  const count = payload[0].value
  return (
    <div className="rounded-lg border border-line bg-white px-3 py-2 shadow-pop">
      <p className="text-xs text-muted">{bucket === 'week' ? `Week of ${label}` : label}</p>
      <p className="text-sm font-semibold text-heading">
        {count} {count === 1 ? 'enquiry' : 'enquiries'}
      </p>
    </div>
  )
}

export default function EnquiryActivityChart({ data = [], bucket = 'day', rangeText }) {
  const total = data.reduce((sum, point) => sum + point.count, 0)
  const description = `Enquiries received per ${bucket}, ${rangeText.toLowerCase()}`

  return (
    <Card title="Enquiry Activity" titleId="activity-title" description={description} bodyClassName="flex flex-col">
      <div className="flex items-baseline gap-2">
        <p className="text-[28px] leading-none font-semibold tracking-tight text-heading tabular-nums">{total}</p>
        <p className="text-[13px] text-muted">enquiries in this period</p>
      </div>
      {total === 0 ? (
        <EmptyState icon={LineChart} title="No enquiries in this period" description="Try a longer date range." className="flex-1" />
      ) : (
        <div
          className="mt-4 h-[260px] w-full xl:h-auto xl:min-h-[260px] xl:flex-1"
          role="img"
          aria-label={`${description}: ${data.map((p) => `${p.label} ${p.count}`).join(', ')}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="enquiry-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#873D83" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="#873D83" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#EEEEF3" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#667085', fontSize: 12 }}
                tickMargin={10}
                interval="preserveStartEnd"
                minTickGap={20}
              />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#667085', fontSize: 12 }} width={40} />
              <Tooltip content={<ChartTooltip bucket={bucket} />} cursor={{ stroke: '#873D83', strokeOpacity: 0.25 }} />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#873D83"
                strokeWidth={2.5}
                fill="url(#enquiry-fill)"
                activeDot={{ r: 5, fill: '#873D83', stroke: '#fff', strokeWidth: 2 }}
                isAnimationActive={!prefersReducedMotion}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}
