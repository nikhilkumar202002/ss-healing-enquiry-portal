import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth-context'
import { authService, clearSession } from '../services/auth.service'

const signedOut = { status: 'unauthenticated', user: null }

export function AuthProvider({ children }) {
  const [state, setState] = useState(() =>
    authService.hasSession() ? { status: 'loading', user: null } : signedOut,
  )

  // Restore the session on page load.
  useEffect(() => {
    if (!authService.hasSession()) return
    authService.me().then(
      (user) => setState({ status: 'authenticated', user }),
      () => {
        clearSession()
        setState(signedOut)
      },
    )
  }, [])

  // The API client fires this when a request returns 401.
  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession()
      setState(signedOut)
    }
    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
  }, [])

  const login = useCallback(async (credentials) => {
    const user = await authService.login(credentials)
    setState({ status: 'authenticated', user })
    return user
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setState(signedOut)
  }, [])

  const value = useMemo(() => ({ ...state, login, logout }), [state, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
