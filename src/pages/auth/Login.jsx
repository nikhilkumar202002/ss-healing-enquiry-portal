import { useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import LoginForm from '../../component/sections/auth/LoginForm'
import { useAuth } from '../../hooks/useAuth'
import { USE_MOCK_DATA } from '../../services/api'
import { getFounderName } from '../../config/founders'
import { DEMO_ACCOUNTS } from '../../data/mock/demoAccounts'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogin = async (values) => {
    const user = await login(values)
    toast.success(`Welcome, ${user.name.split(' ')[0]}`)
    navigate(location.state?.from?.pathname ?? '/dashboard', { replace: true })
  }

  return (
    <>
      <LoginForm onSubmit={handleLogin} />

      {USE_MOCK_DATA && (
        <div className="mt-4 rounded-xl border border-dashed border-line bg-white/60 px-4 py-3 text-xs text-muted">
          <p className="font-medium text-body">Development demo mode</p>
          <ul className="mt-1.5 space-y-0.5">
            {DEMO_ACCOUNTS.map((a) => (
              <li key={a.email}>
                <span className="font-medium text-heading">{a.email}</span> · {getFounderName(a.founderId)}
              </li>
            ))}
          </ul>
          <p className="mt-1">Any password of 6+ characters works. Demo data is fictional.</p>
        </div>
      )}
    </>
  )
}
