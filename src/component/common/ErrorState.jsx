import { CircleAlert } from 'lucide-react'
import EmptyState from './EmptyState'
import Button from './Button'
import { getErrorMessage } from '../../services/api'

export default function ErrorState({ error, title = 'Something went wrong', onRetry, className }) {
  return (
    <EmptyState
      icon={CircleAlert}
      title={title}
      description={getErrorMessage(error)}
      className={className}
      action={
        onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        )
      }
    />
  )
}
