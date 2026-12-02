import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-app px-4 py-12">
      <main className="w-full max-w-md">
        <Outlet />
      </main>
      <p className="mt-8 text-center text-xs text-muted">© {new Date().getFullYear()} SS Healing Rays. All rights reserved.</p>
    </div>
  )
}
