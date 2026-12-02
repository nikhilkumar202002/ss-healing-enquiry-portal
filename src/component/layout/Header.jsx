import { useLocation } from 'react-router-dom'
import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import Breadcrumb from './Breadcrumb'
import NotificationDropdown from '../notifications/NotificationDropdown'
import UserDropdown from './UserDropdown'
import { getPageMeta } from '../../config/navigation'

const iconButton = 'rounded-lg p-2 text-body transition-colors hover:bg-slate-100 hover:text-heading'

export default function Header({ collapsed, onToggleCollapse, onOpenMobile }) {
  const { pathname } = useLocation()
  const { title, crumbs } = getPageMeta(pathname)

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:h-[72px] lg:px-7">
      <button type="button" onClick={onOpenMobile} aria-label="Open navigation" className={`${iconButton} -ml-1 lg:hidden`}>
        <Menu className="size-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className={`${iconButton} -ml-2 hidden lg:inline-flex`}
      >
        {collapsed ? <PanelLeftOpen className="size-5" aria-hidden="true" /> : <PanelLeftClose className="size-5" aria-hidden="true" />}
      </button>

      <div className="hidden h-6 w-px bg-line lg:block" aria-hidden="true" />

      <div className="min-w-0 flex-1">
        <div className="hidden sm:block">
          <Breadcrumb crumbs={crumbs} />
        </div>
        <p className="truncate text-[15px] font-semibold text-heading">{title}</p>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <NotificationDropdown />
        <div className="h-6 w-px bg-line" aria-hidden="true" />
        <UserDropdown />
      </div>
    </header>
  )
}
