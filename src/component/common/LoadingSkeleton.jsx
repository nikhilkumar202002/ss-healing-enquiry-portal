import { cn } from '../../utils/classes'

export default function Skeleton({ className }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-slate-100', className)} />
}

export function CardSkeleton({ className, lines = 3 }) {
  return (
    <div aria-hidden="true" className={cn('rounded-xl border border-line bg-white p-5 shadow-card', className)}>
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-2 h-3 w-48" />
      <div className="mt-6 space-y-3">
        {Array.from({ length: lines }, (_, i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </div>
    </div>
  )
}

export function StatCardSkeleton() {
  return (
    <div aria-hidden="true" className="rounded-xl border border-line bg-white p-5 shadow-card">
      <div className="flex items-start justify-between">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="size-10 rounded-lg" />
      </div>
      <Skeleton className="mt-3 h-8 w-16" />
      <Skeleton className="mt-3 h-3 w-36" />
    </div>
  )
}
