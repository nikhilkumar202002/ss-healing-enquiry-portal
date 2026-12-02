import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth-context'
import { authService } from '../services/auth.service'
import { getFounder } from '../config/founders'

const signedOut = { status: 'unauthenticated', user: null }

// Fill in display details (designation etc.) the API might not return.
const withFounderDetails = (user) => ({ ...getFounder(user.id), ...user })

export function AuthProvider({ children }) {
  const [state, setState] = useState(() => (authService.hasSession() ? { status: 'loading', user: null } : signedOut))

  // Restore the session on page load.
  useEffect(() => {
    if (!authService.hasSession()) return
    authService.me().then(
      (user) => setState({ status: 'authenticated', user: withFounderDetails(user) }),
      () => {
        authService.clearSession()
        setState(signedOut)
      },
    )
  }, [])

  // The API client fires this when a request returns 401.
  useEffect(() => {
    const handleUnauthorized = () => {
      authService.clearSession()
      setState(signedOut)
    }
    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
  }, [])

  const login = useCallback(async (credentials) => {
    const user = withFounderDetails(await authService.login(credentials))
    setState({ status: 'authenticated', user })
    return user
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setState(signedOut)
  }, [])

  // After a profile edit.
  const updateUser = useCallback((user) => {
    setState((prev) => (prev.user ? { ...prev, user: withFounderDetails({ ...prev.user, ...user }) } : prev))
  }, [])

  const value = useMemo(() => ({ ...state, login, logout, updateUser }), [state, login, logout, updateUser])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
