import { api, unwrap, mockDelay, USE_MOCK_API, TOKEN_KEY, getStoredToken } from './api'
import { MOCK_USERS, MOCK_PASSWORD } from '../data/mockData'

function storeToken(token, remember) {
  clearSession()
  ;(remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token)
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
}

export const authService = {
  hasSession: () => Boolean(getStoredToken()),

  async login({ email, password, remember }) {
    if (USE_MOCK_API) {
      await mockDelay(600)
      const user = MOCK_USERS.find((u) => u.email === email.trim().toLowerCase())
      if (!user || password !== MOCK_PASSWORD) throw new Error('Incorrect email or password.')
      storeToken(`mock-token-${user.id}`, remember)
      return user
    }

    // Assumed endpoint: POST /auth/login returning { token, user }.
    const data = unwrap(await api.post('/auth/login', { email, password }))
    storeToken(data.token, remember)
    return data.user
  },

  async me() {
    if (USE_MOCK_API) {
      await mockDelay(200)
      const id = Number(getStoredToken()?.replace('mock-token-', ''))
      const user = MOCK_USERS.find((u) => u.id === id)
      if (!user) throw new Error('Session expired')
      return user
    }
    return unwrap(await api.get('/auth/me'))
  },

  async logout() {
    if (!USE_MOCK_API) {
      // Assumed endpoint. Sign out locally even if the request fails.
      await api.post('/auth/logout').catch(() => {})
    }
    clearSession()
  },
}
