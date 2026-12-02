import axios from 'axios'

// Demo mode stays on until VITE_USE_MOCK_API is set to "false".
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false'

export const TOKEN_KEY = 'ssh_auth_token'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1',
  headers: { Accept: 'application/json' },
})

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY)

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

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.response?.data?.message ?? error?.message ?? fallback

// Short delay so loading states behave like a real request in demo mode.
export const mockDelay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms))

// Success messages must not claim data was saved when it wasn't.
export const savedMessage = (message) => (USE_MOCK_API ? `${message} (demo data only, not saved to a server)` : message)
