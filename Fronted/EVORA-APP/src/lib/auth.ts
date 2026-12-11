import type { AuthResponse } from '../types'

// Dos sesiones separadas: la del panel (admin) y la del cliente (cuenta opcional).
const ADMIN_KEY = 'evora-admin-session'
const CUSTOMER_KEY = 'evora-customer-session'

function read(key: string): AuthResponse | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as AuthResponse) : null
  } catch {
    return null // localStorage bloqueado o JSON roto
  }
}

function write(key: string, value: AuthResponse | null): void {
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value))
    else localStorage.removeItem(key)
  } catch {
    /* sin almacenamiento: la sesion dura solo mientras la pestaña este abierta */
  }
}

export const adminSession = {
  get: () => read(ADMIN_KEY),
  save: (s: AuthResponse) => write(ADMIN_KEY, s),
  clear: () => write(ADMIN_KEY, null),
  token: () => read(ADMIN_KEY)?.token ?? null,
  isAdmin: () => read(ADMIN_KEY)?.role === 'ADMIN',
}

export const customerSession = {
  get: () => read(CUSTOMER_KEY),
  save: (s: AuthResponse) => write(CUSTOMER_KEY, s),
  clear: () => write(CUSTOMER_KEY, null),
  token: () => read(CUSTOMER_KEY)?.token ?? null,
}
