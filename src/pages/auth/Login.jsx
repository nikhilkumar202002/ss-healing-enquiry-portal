import { useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import LoginForm from '../../component/sections/auth/LoginForm'
import { useAuth } from '../../hooks/useAuth'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogin = async (values) => {
    const user = await login(values)
    toast.success(`Welcome, ${user.name.split(' ')[0]}`)
    navigate(location.state?.from?.pathname ?? '/dashboard', { replace: true })
  }

  return <LoginForm onSubmit={handleLogin} />
}
