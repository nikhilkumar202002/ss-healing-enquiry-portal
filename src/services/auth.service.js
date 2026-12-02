import { api, unwrap, USE_MOCK_DATA, loadMock, getStoredToken, storeToken, clearToken } from './api'

export const authService = {
  hasSession: () => Boolean(getStoredToken()),

  async login({ email, password, remember }) {
    const { token, user } = USE_MOCK_DATA
      ? await (await loadMock()).auth.login({ email, password })
      : // Assumed endpoint: POST /auth/login returning { token, user }.
        unwrap(await api.post('/auth/login', { email, password }))
    storeToken(token, remember)
    return user
  },

  async me() {
    if (USE_MOCK_DATA) return (await loadMock()).auth.me()
    return unwrap(await api.get('/auth/me'))
  },

  async logout() {
    try {
      if (USE_MOCK_DATA) await (await loadMock()).auth.logout()
      else await api.post('/auth/logout')
    } catch {
      // Sign out locally even if the request fails.
    }
    clearToken()
  },

  clearSession: clearToken,
}
