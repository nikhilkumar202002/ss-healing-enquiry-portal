import { useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import Card from '../common/Card'
import { cn } from '../../utils/classes'
import { prefersReducedMotion } from '../../utils/motion'

const PERIODS = [
  { value: 'weekly', label: 'Weekly', description: 'Enquiries received per week, last 12 weeks' },
  { value: 'monthly', label: 'Monthly', description: 'Enquiries received per month, last 6 months' },
]

function ChartTooltip({ active, payload, label, period }) {
  if (!active || !payload?.length) return null
  const count = payload[0].value
  return (
    <div className="rounded-lg border border-line bg-white px-3 py-2 shadow-pop">
      <p className="text-xs text-muted">{period === 'weekly' ? `Week of ${label}` : label}</p>
      <p className="text-sm font-semibold text-heading">
        {count} {count === 1 ? 'enquiry' : 'enquiries'}
      </p>
    </div>
  )
}

export default function EnquiryOverviewChart({ trend }) {
  const [period, setPeriod] = useState('weekly')
  const data = trend?.[period] ?? []
  const total = data.reduce((sum, point) => sum + point.count, 0)
  const current = PERIODS.find((p) => p.value === period)

  return (
    <Card
      title="Enquiry Overview"
      titleId="overview-title"
      bodyClassName="flex flex-col"
      description={current.description}
      action={
        <div role="group" aria-label="Chart period" className="inline-flex rounded-lg border border-line bg-slate-50 p-0.5">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPeriod(p.value)}
              aria-pressed={period === p.value}
              className={cn(
                'rounded-md px-3 py-1 text-[13px] font-medium transition-colors',
                period === p.value ? 'bg-white text-heading shadow-card' : 'text-muted hover:text-heading',
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="flex items-baseline gap-2">
        <p className="text-[28px] leading-none font-semibold tracking-tight text-heading tabular-nums">{total}</p>
        <p className="text-[13px] text-muted">total enquiries</p>
      </div>
      <div
        className="mt-4 h-[260px] w-full xl:h-auto xl:min-h-[260px] xl:flex-1"
        role="img"
        aria-label={`${current.description}: ${data.map((p) => `${p.label} ${p.count}`).join(', ')}`}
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
              minTickGap={16}
            />
            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#667085', fontSize: 12 }} width={40} />
            <Tooltip content={<ChartTooltip period={period} />} cursor={{ stroke: '#873D83', strokeOpacity: 0.25, strokeWidth: 1 }} />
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
    </Card>
  )
}
