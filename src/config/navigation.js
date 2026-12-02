import { LayoutDashboard, Inbox, CalendarClock, UserRound } from 'lucide-react'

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
    label: 'Account',
    items: [{ to: '/profile', label: 'My Profile', icon: UserRound }],
  },
]

// Breadcrumb trail and page name for the header.
export function getPageMeta(pathname) {
  const [section, id] = pathname.split('/').filter(Boolean)

  switch (section) {
    case 'enquiries':
      return id
        ? {
            title: 'Enquiry details',
            crumbs: [{ label: 'Workspace' }, { label: 'Enquiries', to: '/enquiries' }, { label: id }],
          }
        : { title: 'Enquiries', crumbs: [{ label: 'Workspace' }, { label: 'Enquiries' }] }
    case 'follow-ups':
      return { title: 'Follow-ups', crumbs: [{ label: 'Workspace' }, { label: 'Follow-ups' }] }
    case 'profile':
      return { title: 'My Profile', crumbs: [{ label: 'Account' }, { label: 'My Profile' }] }
    default:
      return { title: 'Dashboard', crumbs: [{ label: 'Workspace' }, { label: 'Dashboard' }] }
  }
}
