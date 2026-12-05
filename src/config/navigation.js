import { LayoutDashboard, Inbox, CalendarClock, Layers, UserRound } from 'lucide-react'

export const NAV_SECTIONS = [
  {
    label: 'Workspace',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/enquiries', label: 'Enquiries', icon: Inbox },
      { to: '/follow-ups', label: 'Follow-ups', icon: CalendarClock },
    ],
  },
  {
    label: 'Catalogue',
    items: [{ to: '/services', label: 'Services', icon: Layers }],
  },
  {
    label: 'Account',
    items: [{ to: '/profile', label: 'My Profile', icon: UserRound, end: true }],
  },
]

// Breadcrumb trail and page name for the header.
export function getPageMeta(pathname) {
  const [section, sub] = pathname.split('/').filter(Boolean)

  switch (section) {
    case 'enquiries':
      return sub
        ? { title: 'Enquiry details', crumbs: [{ label: 'Workspace' }, { label: 'Enquiries', to: '/enquiries' }, { label: 'Details' }] }
        : { title: 'Enquiries', crumbs: [{ label: 'Workspace' }, { label: 'Enquiries' }] }
    case 'follow-ups':
      return { title: 'Follow-ups', crumbs: [{ label: 'Workspace' }, { label: 'Follow-ups' }] }
    case 'services':
      return { title: 'Services', crumbs: [{ label: 'Catalogue' }, { label: 'Services' }] }
    case 'profile':
      return sub === 'change-password'
        ? { title: 'Change password', crumbs: [{ label: 'Account' }, { label: 'My Profile', to: '/profile' }, { label: 'Change password' }] }
        : { title: 'My Profile', crumbs: [{ label: 'Account' }, { label: 'My Profile' }] }
    default:
      return { title: 'Dashboard', crumbs: [{ label: 'Workspace' }, { label: 'Dashboard' }] }
  }
}
