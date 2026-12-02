import { NavLink } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import toast from 'react-hot-toast'
import Avatar from '../common/Avatar'
import { NAV_SECTIONS } from '../../config/navigation'
import { ROLE_LABELS } from '../../config/constants'
import { useAuth } from '../../hooks/useAuth'
import { cn } from '../../utils/classes'

// Shared by the desktop sidebar and the mobile drawer.
export default function SidebarContent({ collapsed = false, onNavigate }) {
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    toast.success('You have been signed out')
  }

  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className={cn('flex h-[72px] shrink-0 items-center border-b border-line', collapsed ? 'justify-center px-3' : 'gap-3 px-5')}>
        <img
          src="/main-logo.png"
          alt="SS Healing Rays"
          className={cn('shrink-0 object-contain', collapsed ? 'size-11' : 'size-12')}
        />
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold text-heading">SS Healing Rays</p>
            <p className="truncate text-xs text-muted">Enquiry Management Portal</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav aria-label="Main" className={cn('flex-1 overflow-y-auto py-5', collapsed ? 'px-3' : 'px-4')}>
        {NAV_SECTIONS.map((section, index) => (
          <div key={section.label} className={index > 0 ? 'mt-6' : undefined}>
            {collapsed ? (
              index > 0 && <div className="mx-2 mb-4 border-t border-line" aria-hidden="true" />
            ) : (
              <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-muted uppercase">{section.label}</p>
            )}
            <ul className="space-y-1">
              {section.items.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={onNavigate}
                    title={collapsed ? label : undefined}
                    className={({ isActive }) =>
                      cn(
                        'group relative flex h-10 items-center rounded-lg text-sm font-medium transition-colors',
                        collapsed ? 'justify-center' : 'gap-3 px-3',
                        isActive ? 'bg-lavender text-primary' : 'text-body hover:bg-slate-50 hover:text-heading',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span
                            className={cn('absolute top-2 bottom-2 w-[3px] rounded-full bg-primary', collapsed ? '-left-3' : '-left-4')}
                            aria-hidden="true"
                          />
                        )}
                        <Icon
                          className={cn('size-[18px] shrink-0', isActive ? 'text-primary' : 'text-muted group-hover:text-heading')}
                          aria-hidden="true"
                        />
                        <span className={collapsed ? 'sr-only' : 'truncate'}>{label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Signed-in user */}
      {user && (
        <div className={cn('shrink-0 border-t border-line p-3', collapsed && 'flex flex-col items-center gap-2')}>
          <div className={cn('flex items-center', collapsed ? 'flex-col gap-2' : 'gap-3 rounded-lg px-2 py-1.5')}>
            <Avatar name={user.name} src={user.profile_image} />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-heading">{user.name}</p>
                <p className="truncate text-xs text-muted">{ROLE_LABELS[user.role]}</p>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              title="Log out"
              className="rounded-lg p-2 text-muted transition-colors hover:bg-red-50 hover:text-error"
            >
              <LogOut className="size-[18px]" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
