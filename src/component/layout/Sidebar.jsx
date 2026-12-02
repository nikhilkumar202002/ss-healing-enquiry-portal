import SidebarContent from './SidebarContent'
import { cn } from '../../utils/classes'

export default function Sidebar({ collapsed }) {
  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-30 hidden border-r border-line bg-white transition-[width] duration-200 ease-out lg:block',
        collapsed ? 'w-20' : 'w-64',
      )}
    >
      <SidebarContent collapsed={collapsed} />
    </aside>
  )
}
