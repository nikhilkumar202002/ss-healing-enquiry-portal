import { LoaderCircle } from 'lucide-react'
import { cn } from '../../utils/classes'

const VARIANTS = {
  primary: 'bg-primary text-white shadow-card hover:bg-primary-hover',
  secondary: 'border border-line bg-white text-heading shadow-card hover:bg-slate-50',
  ghost: 'text-body hover:bg-slate-100 hover:text-heading',
  danger: 'bg-error text-white shadow-card hover:bg-red-700',
}

const SIZES = {
  sm: 'h-8 gap-1.5 px-3 text-[13px]',
  md: 'h-10 gap-2 px-4 text-sm',
  icon: 'size-9',
}

export default function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  type,
  className,
  children,
  ...props
}) {
  const isButton = Component === 'button'

  return (
    <Component
      type={isButton ? (type ?? 'button') : type}
      disabled={isButton ? disabled || loading : undefined}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-lg font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </Component>
  )
}
