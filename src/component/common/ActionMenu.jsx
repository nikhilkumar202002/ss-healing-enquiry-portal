import { Fragment, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Ellipsis } from 'lucide-react'
import { useDismiss } from '../../hooks/useDismiss'
import { cn } from '../../utils/classes'

const MENU_WIDTH = 228

const itemClass =
  'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm outline-none focus-visible:outline-none'

/*
 * Three-dot row menu. `items`: [{ label, icon, onClick } | { label, icon, href, external }],
 * with optional `danger` and `separatorBefore`. Items with neither onClick nor
 * href are skipped (for example a WhatsApp link without a valid number).
 */
export default function ActionMenu({ label, items }) {
  const [position, setPosition] = useState(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const open = position !== null
  const visible = items.filter((item) => item.onClick || item.href)

  const close = (focusTrigger = false) => {
    setPosition(null)
    if (focusTrigger) triggerRef.current?.focus()
  }

  // Fixed positioning keeps the menu from being clipped by scrolling tables.
  const toggle = () => {
    if (open) return close()
    const rect = triggerRef.current.getBoundingClientRect()
    const height = visible.length * 38 + 16
    const openUp = window.innerHeight - rect.bottom < height + 8 && rect.top > height + 8
    setPosition({
      left: Math.max(8, Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - 8)),
      ...(openUp ? { bottom: window.innerHeight - rect.top + 4 } : { top: rect.bottom + 4 }),
    })
  }

  useDismiss([triggerRef, menuRef], (event) => close(event.type === 'keydown'), open)

  useEffect(() => {
    if (!open) return
    menuRef.current?.querySelector('[role="menuitem"]')?.focus()
    const handleScroll = (event) => {
      if (!menuRef.current?.contains(event.target)) setPosition(null)
    }
    window.addEventListener('scroll', handleScroll, true)
    window.addEventListener('resize', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll, true)
      window.removeEventListener('resize', handleScroll)
    }
  }, [open])

  const handleMenuKey = (event) => {
    const entries = [...menuRef.current.querySelectorAll('[role="menuitem"]')]
    const index = entries.indexOf(document.activeElement)
    const focusAt = (i) => {
      event.preventDefault()
      entries[(i + entries.length) % entries.length].focus()
    }
    if (event.key === 'ArrowDown') focusAt(index + 1)
    else if (event.key === 'ArrowUp') focusAt(index - 1)
    else if (event.key === 'Home') focusAt(0)
    else if (event.key === 'End') focusAt(entries.length - 1)
    else if (event.key === 'Tab') close()
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        className="rounded-lg p-1.5 text-muted transition-colors hover:bg-slate-100 hover:text-heading"
      >
        <Ellipsis className="size-5" aria-hidden="true" />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={label}
            onKeyDown={handleMenuKey}
            style={{ ...position, width: MENU_WIDTH }}
            className="fixed z-50 rounded-xl border border-line bg-white p-1.5 shadow-pop"
          >
            {visible.map(({ label: text, icon: Icon, onClick, href, external, danger, separatorBefore }) => {
              const className = cn(
                itemClass,
                danger
                  ? 'text-error hover:bg-red-50 focus-visible:bg-red-50'
                  : 'text-body hover:bg-slate-50 hover:text-heading focus-visible:bg-lavender focus-visible:text-primary',
              )
              const icon = <Icon className={cn('size-4 shrink-0', danger ? 'text-error' : 'text-muted')} aria-hidden="true" />
              return (
                <Fragment key={text}>
                  {separatorBefore && <div className="my-1 border-t border-line" role="separator" />}
                  {href ? (
                    <a
                      role="menuitem"
                      tabIndex={-1}
                      href={href}
                      className={className}
                      onClick={() => close()}
                      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
                    >
                      {icon}
                      {text}
                    </a>
                  ) : (
                    <button
                      role="menuitem"
                      type="button"
                      tabIndex={-1}
                      className={className}
                      onClick={() => {
                        // Return focus to the trigger first so a dialog opened next can restore it.
                        close(true)
                        onClick()
                      }}
                    >
                      {icon}
                      {text}
                    </button>
                  )}
                </Fragment>
              )
            })}
          </div>,
          document.body,
        )}
    </>
  )
}
