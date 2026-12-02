import { KeyRound } from 'lucide-react'
import PageHeader from '../../component/common/PageHeader'
import Card from '../../component/common/Card'
import Avatar from '../../component/common/Avatar'
import EmptyState from '../../component/common/EmptyState'
import { useAuth } from '../../hooks/useAuth'
import { ROLE_LABELS } from '../../config/constants'

export default function Profile() {
  const { user } = useAuth()

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" description="Your account details." />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Account" titleId="account-title">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} src={user.profile_image} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-heading">{user.name}</p>
              <p className="truncate text-sm text-muted">{user.email}</p>
              <span className="mt-1.5 inline-flex rounded-full bg-lavender px-2 py-0.5 text-xs font-medium text-primary">
                {ROLE_LABELS[user.role]}
              </span>
            </div>
          </div>
        </Card>

        <div id="change-password" className="scroll-mt-24">
          <Card title="Change password" titleId="password-title">
            <EmptyState
              icon={KeyRound}
              title="Coming soon"
              description="Changing your password will be available once the account API is connected."
              className="py-6"
            />
          </Card>
        </div>
      </div>
    </div>
  )
}
