import axios from 'axios'
import { adminSession, customerSession } from '../lib/auth'
import type { ApiError } from '../types'

// URL del backend: se configura en .env (VITE_API_URL). Por defecto, el backend local.
export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api'

export const api = axios.create({ baseURL: API_URL })

/**
 * Que token se envia:
 * - rutas /admin: el del panel
 * - /me, /orders y /orders/me: el del cliente (si inicio sesion), para asociar sus pedidos
 */
api.interceptors.request.use((config) => {
  const url = config.url ?? ''
  const token = url.startsWith('/admin')
    ? adminSession.token()
    : url.startsWith('/me') || url.startsWith('/orders')
      ? customerSession.token()
      : null
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url: string = error.config?.url ?? ''
    if (error.response?.status === 401) {
      if (url.startsWith('/admin')) {
        adminSession.clear()
        window.location.href = '/admin/login'
      } else if (url.startsWith('/me')) {
        customerSession.clear() // token vencido: vuelve a ser invitado
      }
    }
    return Promise.reject(error)
  },
)

/** Saca el mensaje de error que manda el backend ({ code, message, fields }). */
export function getApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiError | undefined
    if (data?.message) return data
    if (!error.response) {
      return { code: 'NETWORK', message: 'No se pudo conectar con la tienda. Revisa tu internet e intenta de nuevo.' }
    }
  }
  return { code: 'UNKNOWN', message: 'Ocurrió un error inesperado.' }
}
