import { getInitials } from '../../utils/format'
import { cn } from '../../utils/classes'

const SIZES = {
  sm: 'size-8 text-xs',
  md: 'size-9 text-[13px]',
  lg: 'size-14 text-lg',
}

const TINTS = [
  'bg-lavender text-primary',
  'bg-blue-50 text-blue-700',
  'bg-amber-50 text-amber-800',
  'bg-emerald-50 text-emerald-800',
  'bg-pink-50 text-[#A33A6C]',
  'bg-slate-100 text-slate-700',
]

const tintFor = (name = '') => TINTS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % TINTS.length]

// Decorative by default: the name is always shown as text next to it.
export default function Avatar({ name, src, size = 'md', className }) {
  const base = cn('inline-flex shrink-0 items-center justify-center rounded-full font-semibold', SIZES[size], className)

  if (src) return <img src={src} alt="" className={cn(base, 'object-cover')} />

  return (
    <span aria-hidden="true" className={cn(base, tintFor(name))}>
      {getInitials(name)}
    </span>
  )
}
