import { CircleAlert } from 'lucide-react'
import { cn } from '../../utils/classes'

// Form-level error banner for the catalogue dialogs.
export default function FormAlert({ message, className }) {
  if (!message) return null
  return (
    <div role="alert" className={cn('flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700', className)}>
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {message}
    </div>
  )
}
