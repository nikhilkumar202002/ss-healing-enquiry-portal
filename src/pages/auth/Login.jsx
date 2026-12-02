import { useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import LoginForm from '../../component/sections/auth/LoginForm'
import { useAuth } from '../../hooks/useAuth'
import { USE_MOCK_API } from '../../services/api'
import { MOCK_PASSWORD, MOCK_USERS } from '../../data/mockData'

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

      {USE_MOCK_API && (
        <div className="mt-4 rounded-xl border border-dashed border-line bg-white/60 px-4 py-3 text-xs text-muted">
          <p className="font-medium text-body">Demo mode: sign in with either account</p>
          <ul className="mt-1.5 space-y-0.5">
            {MOCK_USERS.map((u) => (
              <li key={u.id}>
                <span className="font-medium text-heading">{u.email}</span> · {u.role === 'yoga' ? 'Yoga Trainer' : 'Consultant'}
              </li>
            ))}
          </ul>
          <p className="mt-1">
            Password: <span className="font-medium text-heading">{MOCK_PASSWORD}</span>
          </p>
        </div>
      )}
    </>
  )
}
