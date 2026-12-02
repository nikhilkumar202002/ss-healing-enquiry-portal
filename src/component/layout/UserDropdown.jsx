import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, KeyRound, LogOut, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import Avatar from '../common/Avatar'
import { useAuth } from '../../hooks/useAuth'
import { useDismiss } from '../../hooks/useDismiss'
import { ROLE_LABELS } from '../../config/constants'

const itemClass =
  'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-body transition-colors hover:bg-slate-50 hover:text-heading'

export default function UserDropdown() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useDismiss([containerRef], () => setOpen(false), open)

  const handleLogout = async () => {
    setOpen(false)
    await logout()
    toast.success('You have been signed out')
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Account menu"
        className="flex items-center gap-2.5 rounded-lg p-1 transition-colors hover:bg-slate-100 sm:pr-2"
      >
        <Avatar name={user.name} src={user.profile_image} />
        <span className="hidden text-left sm:block">
          <span className="block max-w-36 truncate text-sm font-medium text-heading">{user.name}</span>
          <span className="block text-xs text-muted">{ROLE_LABELS[user.role]}</span>
        </span>
        <ChevronDown className="hidden size-4 text-muted sm:block" aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-60 rounded-xl border border-line bg-white p-1.5 shadow-pop">
          <div className="border-b border-line px-2.5 pt-1.5 pb-3">
            <p className="truncate text-sm font-semibold text-heading">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
          <div className="py-1.5">
            <Link to="/profile" onClick={() => setOpen(false)} className={itemClass}>
              <UserRound className="size-4 text-muted" aria-hidden="true" />
              My Profile
            </Link>
            <Link to="/profile#change-password" onClick={() => setOpen(false)} className={itemClass}>
              <KeyRound className="size-4 text-muted" aria-hidden="true" />
              Change Password
            </Link>
          </div>
          <div className="border-t border-line pt-1.5">
            <button type="button" onClick={handleLogout} className={`${itemClass} hover:bg-red-50 hover:text-error`}>
              <LogOut className="size-4" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
