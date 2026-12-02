export const cn = (...classes) => classes.filter(Boolean).join(' ')

export const inputClasses = (hasError) =>
  cn(
    'block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-heading shadow-card outline-none transition placeholder:text-slate-400 focus:ring-4 focus-visible:outline-none',
    hasError
      ? 'border-red-400 focus:border-error focus:ring-red-100'
      : 'border-line focus:border-primary focus:ring-primary/10',
  )
