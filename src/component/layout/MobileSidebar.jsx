import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import SidebarContent from './SidebarContent'
import { cn } from '../../utils/classes'

export default function MobileSidebar({ open, onClose }) {
  const panelRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()

    const handleKey = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', handleKey)
    }
  }, [open, onClose])

  return (
    <div className={cn('fixed inset-0 z-40 lg:hidden', !open && 'pointer-events-none')} inert={!open}>
      <div
        className={cn('absolute inset-0 bg-heading/40 transition-opacity duration-200', open ? 'opacity-100' : 'opacity-0')}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        tabIndex={-1}
        className={cn(
          'absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-pop outline-none transition-transform duration-200 ease-out',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="absolute top-5 right-3 z-10 rounded-lg p-1.5 text-muted hover:bg-slate-100 hover:text-heading"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
        <SidebarContent onNavigate={onClose} />
      </div>
    </div>
  )
}
