import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Button from '../../component/common/Button'

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-app px-4 py-12 text-center">
      <img src="/main-logo.png" alt="SS Healing Rays" className="mb-8 h-24 w-auto object-contain" />
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-heading">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">The page you’re looking for doesn’t exist or may have moved.</p>
      <Button as={Link} to="/dashboard" className="mt-6">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to dashboard
      </Button>
    </main>
  )
}
