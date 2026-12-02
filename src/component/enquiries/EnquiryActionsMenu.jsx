import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { CalendarPlus, Ellipsis, Eye, MessageCircle, Phone, RefreshCw } from 'lucide-react'
import { useDismiss } from '../../hooks/useDismiss'
import { phoneHref, whatsappHref } from '../../utils/format'

const MENU_WIDTH = 224
const MENU_HEIGHT = 230

const itemClass =
  'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-body outline-none hover:bg-slate-50 hover:text-heading focus-visible:bg-lavender focus-visible:text-primary focus-visible:outline-none'

export default function EnquiryActionsMenu({ enquiry, onUpdateStatus, onScheduleFollowUp }) {
  const navigate = useNavigate()
  const [position, setPosition] = useState(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const open = position !== null

  const close = (focusTrigger = false) => {
    setPosition(null)
    if (focusTrigger) triggerRef.current?.focus()
  }

  // Fixed positioning keeps the menu from being clipped by scrolling tables.
  const toggle = () => {
    if (open) return close()
    const rect = triggerRef.current.getBoundingClientRect()
    const openUp = window.innerHeight - rect.bottom < MENU_HEIGHT && rect.top > MENU_HEIGHT
    setPosition({
      left: Math.max(8, Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - 8)),
      ...(openUp ? { bottom: window.innerHeight - rect.top + 4 } : { top: rect.bottom + 4 }),
    })
  }

  useDismiss([triggerRef, menuRef], (event) => close(event.type === 'keydown'), open)

  useEffect(() => {
    if (!open) return
    menuRef.current?.querySelector('[role="menuitem"]')?.focus()
    const handleScroll = () => setPosition(null)
    window.addEventListener('scroll', handleScroll, true)
    window.addEventListener('resize', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll, true)
      window.removeEventListener('resize', handleScroll)
    }
  }, [open])

  const handleMenuKey = (event) => {
    const items = [...menuRef.current.querySelectorAll('[role="menuitem"]')]
    const index = items.indexOf(document.activeElement)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      items[(index + 1) % items.length].focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      items[(index - 1 + items.length) % items.length].focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      items[0].focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      items[items.length - 1].focus()
    } else if (event.key === 'Tab') {
      close()
    }
  }

  // Return focus to the trigger first, so a dialog opened next can restore it.
  const run = (action) => () => {
    close(true)
    action()
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Actions for ${enquiry.name}`}
        className="rounded-lg p-1.5 text-muted transition-colors hover:bg-slate-100 hover:text-heading"
      >
        <Ellipsis className="size-5" aria-hidden="true" />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={`Actions for ${enquiry.name}`}
            onKeyDown={handleMenuKey}
            style={{ ...position, width: MENU_WIDTH }}
            className="fixed z-50 rounded-xl border border-line bg-white p-1.5 shadow-pop"
          >
            <button role="menuitem" type="button" tabIndex={-1} className={itemClass} onClick={run(() => navigate(`/enquiries/${enquiry.id}`))}>
              <Eye className="size-4 text-muted" aria-hidden="true" />
              View Details
            </button>
            <a role="menuitem" tabIndex={-1} href={phoneHref(enquiry.phone)} className={itemClass} onClick={() => close()}>
              <Phone className="size-4 text-muted" aria-hidden="true" />
              Call Client
            </a>
            <a
              role="menuitem"
              tabIndex={-1}
              href={whatsappHref(enquiry.phone)}
              target="_blank"
              rel="noopener noreferrer"
              className={itemClass}
              onClick={() => close()}
            >
              <MessageCircle className="size-4 text-muted" aria-hidden="true" />
              Send WhatsApp Message
            </a>
            <div className="my-1 border-t border-line" role="separator" />
            <button role="menuitem" type="button" tabIndex={-1} className={itemClass} onClick={run(onUpdateStatus)}>
              <RefreshCw className="size-4 text-muted" aria-hidden="true" />
              Update Status
            </button>
            <button role="menuitem" type="button" tabIndex={-1} className={itemClass} onClick={run(onScheduleFollowUp)}>
              <CalendarPlus className="size-4 text-muted" aria-hidden="true" />
              Schedule Follow-up
            </button>
          </div>,
          document.body,
        )}
    </>
  )
}
