import { api, unwrap, getStoredToken, storeToken, clearToken } from './api'

export const authService = {
  hasSession: () => Boolean(getStoredToken()),

  async login({ email, password, remember }) {
    const { token, user } = await apiLogin(email, password)
    storeToken(token, remember)
    return user
  },

  async me() {
    // GET /auth/me returns { data: { user } }.
    return unwrap(await api.get('/auth/me')).user
  },

  async logout() {
    try {
      await api.post('/auth/logout')
    } catch {
      // Sign out locally even if the request fails.
    }
    clearToken()
  },

  clearSession: clearToken,
}

// POST /auth/login returns { data: { user, access_token, token_type, expires_at } }.
async function apiLogin(email, password) {
  const { user, access_token } = unwrap(await api.post('/auth/login', { email, password }))
  return { token: access_token, user }
}
