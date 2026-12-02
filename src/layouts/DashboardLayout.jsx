import { useCallback, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../component/layout/Sidebar'
import MobileSidebar from '../component/layout/MobileSidebar'
import Header from '../component/layout/Header'
import { cn } from '../utils/classes'

const COLLAPSE_KEY = 'ssh_sidebar_collapsed'

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === 'true')
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, String(collapsed))
  }, [collapsed])

  const closeMobile = useCallback(() => setMobileOpen(false), [])

  return (
    <div className="min-h-screen bg-app">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary focus:shadow-pop"
      >
        Skip to content
      </a>

      <Sidebar collapsed={collapsed} />
      <MobileSidebar open={mobileOpen} onClose={closeMobile} />

      <div className={cn('flex min-h-screen min-w-0 flex-col transition-[padding] duration-200 ease-out', collapsed ? 'lg:pl-20' : 'lg:pl-64')}>
        <Header collapsed={collapsed} onToggleCollapse={() => setCollapsed((v) => !v)} onOpenMobile={() => setMobileOpen(true)} />
        <main id="main-content" tabIndex={-1} className="flex-1 p-4 outline-none sm:p-6 lg:p-7">
          <div className="mx-auto w-full max-w-[1440px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
