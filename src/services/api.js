import axios from 'axios'

export const TOKEN_KEY = 'ssh_auth_token'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'https://api.sshealingrays.com/api/v1',
  headers: { Accept: 'application/json' },
})

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY)

export function storeToken(token, remember) {
  clearToken()
  ;(remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token)
}

// Swap in a re-issued token (e.g. after a password change) in the same storage.
export function replaceToken(token) {
  const remember = localStorage.getItem(TOKEN_KEY) !== null
  storeToken(token, remember)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(TOKEN_KEY)
}

api.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) window.dispatchEvent(new Event('auth:unauthorized'))
    return Promise.reject(error)
  },
)

// Laravel API resources wrap payloads in { data: ... }.
export const unwrap = (response) => response.data?.data ?? response.data
// Paginated resources keep both data and meta.
export const unwrapPage = (response) => ({ data: response.data.data, meta: response.data.meta })

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.response?.data?.message ?? (error?.request && !error?.response ? 'Could not reach the server. Check your connection.' : null) ?? error?.message ?? fallback

export const getStatusCode = (error) => error?.response?.status

// Laravel 422s: { message: 'Validation failed', errors: { field: ['…'] } } → { field: '…' }.
export const getFieldErrors = (error) =>
  Object.fromEntries(Object.entries(error?.response?.data?.errors ?? {}).map(([field, messages]) => [field, [].concat(messages)[0]]))

// The first field error when there is one (e.g. "This service has enquiries…"), else the usual message.
export const getFirstErrorMessage = (error, fallback) => Object.values(getFieldErrors(error))[0] ?? getErrorMessage(error, fallback)
