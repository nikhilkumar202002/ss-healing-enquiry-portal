import { cn } from '../../utils/classes'

export default function Card({ title, description, action, children, className, bodyClassName, titleId }) {
  return (
    <section
      aria-labelledby={title ? titleId : undefined}
      className={cn('flex min-w-0 flex-col rounded-xl border border-line bg-card shadow-card', className)}
    >
      {(title || action) && (
        <header className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
          <div className="min-w-0">
            {title && (
              <h2 id={titleId} className="text-base font-semibold text-heading">
                {title}
              </h2>
            )}
            {description && <p className="mt-0.5 text-[13px] text-muted">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={cn('flex-1 p-5', bodyClassName)}>{children}</div>
    </section>
  )
}
