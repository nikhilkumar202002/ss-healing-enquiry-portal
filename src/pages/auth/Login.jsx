import LoginForm from '../component/sections/auth/LoginForm'

const Login = () => {
  const handleLogin = async (data) => {
    // TODO: replace with the real auth API call
    console.log('Login data:', data)
  }

  return <LoginForm onSubmit={handleLogin} />
}

export default Login
