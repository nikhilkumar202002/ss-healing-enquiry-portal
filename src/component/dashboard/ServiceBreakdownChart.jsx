import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Sparkles } from 'lucide-react'
import Card from '../common/Card'
import EmptyState from '../common/EmptyState'
import { prefersReducedMotion } from '../../utils/motion'

const MAX_SERVICES = 8

function ServiceTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { service_name, count } = payload[0].payload
  return (
    <div className="rounded-lg border border-line bg-white px-3 py-2 shadow-pop">
      <p className="text-xs text-muted">{service_name}</p>
      <p className="text-sm font-semibold text-heading">
        {count} {count === 1 ? 'enquiry' : 'enquiries'}
      </p>
    </div>
  )
}

// Wraps long service names onto two lines.
function ServiceTick({ x, y, payload }) {
  const words = payload.value.split(' ')
  const lines = []
  let line = ''
  for (const word of words) {
    if ((line + ' ' + word).trim().length > 22 && line) {
      lines.push(line)
      line = word
    } else line = `${line} ${word}`.trim()
  }
  lines.push(line)
  const shown = lines.slice(0, 2)
  if (lines.length > 2) shown[1] = `${shown[1].slice(0, 20)}…`
  return (
    <text x={x - 8} y={y} textAnchor="end" fill="#475467" fontSize={12}>
      {shown.map((l, i) => (
        <tspan key={i} x={x - 8} dy={i === 0 ? (shown.length > 1 ? -4 : 4) : 14}>
          {l}
        </tspan>
      ))}
    </text>
  )
}

export default function ServiceBreakdownChart({ services = [] }) {
  const shown = services.slice(0, MAX_SERVICES)
  const others = services.slice(MAX_SERVICES).reduce((sum, s) => sum + s.count, 0)

  return (
    <Card
      title="Enquiries by Service"
      titleId="services-title"
      description={services.length > MAX_SERVICES ? `Top ${MAX_SERVICES} of ${services.length} services · ${others} more in other services` : 'Which services clients ask about'}
    >
      {shown.length === 0 ? (
        <EmptyState icon={Sparkles} title="No enquiries in this period" description="Service demand appears once enquiries arrive." />
      ) : (
        <div
          style={{ height: shown.length * 44 + 24 }}
          role="img"
          aria-label={`Enquiries by service: ${shown.map((s) => `${s.service_name} ${s.count}`).join(', ')}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={shown} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }} barCategoryGap={10}>
              <CartesianGrid horizontal={false} stroke="#EEEEF3" />
              <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#667085', fontSize: 12 }} />
              <YAxis type="category" dataKey="service_name" width={160} axisLine={false} tickLine={false} tick={<ServiceTick />} interval={0} />
              <Tooltip content={<ServiceTooltip />} cursor={{ fill: '#F5EDF5', opacity: 0.6 }} />
              <Bar dataKey="count" fill="#873D83" radius={[0, 4, 4, 0]} maxBarSize={22} isAnimationActive={!prefersReducedMotion} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}
