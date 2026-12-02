import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../utils/classes'

// Page numbers with ellipses: 1 … 4 5 6 … 12
function pageList(current, last) {
  const pages = new Set([1, last, current - 1, current, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= last).sort((a, b) => a - b)
  const out = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push(`gap-${p}`)
    out.push(p)
  })
  return out
}

const navButton =
  'inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-white px-2.5 text-[13px] font-medium text-body transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50'

export default function Pagination({ meta, onPageChange, itemLabel = 'results' }) {
  if (!meta || meta.total === 0) return null
  const { current_page: page, last_page: last, per_page: perPage, total } = meta
  const from = (page - 1) * perPage + 1
  const to = Math.min(page * perPage, total)

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-5 py-3.5 sm:flex-row">
      <p className="text-[13px] text-muted" aria-live="polite">
        Showing <span className="font-medium text-heading">{from}</span>–<span className="font-medium text-heading">{to}</span> of{' '}
        <span className="font-medium text-heading">{total}</span> {itemLabel}
      </p>
      {last > 1 && (
        <nav aria-label="Pagination" className="flex items-center gap-1">
          <button type="button" className={navButton} onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Previous</span>
          </button>
          <div className="hidden items-center gap-1 sm:flex">
            {pageList(page, last).map((p) =>
              typeof p === 'string' ? (
                <span key={p} className="px-1 text-muted" aria-hidden="true">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPageChange(p)}
                  aria-current={p === page ? 'page' : undefined}
                  aria-label={`Page ${p}`}
                  className={cn(
                    'size-8 rounded-lg text-[13px] font-medium tabular-nums transition-colors',
                    p === page ? 'bg-lavender text-primary' : 'text-body hover:bg-slate-50',
                  )}
                >
                  {p}
                </button>
              ),
            )}
          </div>
          <span className="px-2 text-[13px] text-muted sm:hidden">
            {page} / {last}
          </span>
          <button type="button" className={navButton} onClick={() => onPageChange(page + 1)} disabled={page >= last} aria-label="Next page">
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  )
}
