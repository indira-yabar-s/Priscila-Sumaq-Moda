import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { shopApi } from '../api/shop'
import { customerSession } from '../lib/auth'
import { loadJson, saveJson } from '../lib/storage'
import type { AuthResponse, ProductCard } from '../types'

/**
 * Cuenta opcional del cliente + favoritos.
 * Sin cuenta, los favoritos viven en este celular (localStorage).
 * Al iniciar sesion, se suben a la cuenta y quedan guardados para siempre.
 */
interface CustomerState {
  session: AuthResponse | null
  favorites: ProductCard[]
  isFavorite: (id: number) => boolean
  toggleFavorite: (p: ProductCard) => void
  login: (s: AuthResponse) => Promise<void>
  logout: () => void
}

const FAV_KEY = 'evora-favorites'
const CustomerContext = createContext<CustomerState | null>(null)

export function CustomerProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthResponse | null>(() => customerSession.get())
  const [favorites, setFavorites] = useState<ProductCard[]>(() => loadJson<ProductCard[]>(FAV_KEY, []))

  useEffect(() => { saveJson(FAV_KEY, favorites) }, [favorites])

  // Con sesion, la lista oficial es la del servidor
  useEffect(() => {
    if (!session) return
    shopApi.favorites().then(setFavorites).catch(() => {})
  }, [session])

  const toggleFavorite = useCallback((p: ProductCard) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.id === p.id)
      if (session) {
        // optimista: cambiamos la pantalla al toque y avisamos al servidor
        ;(exists ? shopApi.removeFavorite(p.id) : shopApi.addFavorite(p.id)).catch(() => {})
      }
      return exists ? prev.filter((f) => f.id !== p.id) : [p, ...prev]
    })
  }, [session])

  const login = useCallback(async (s: AuthResponse) => {
    customerSession.save(s)
    // subir los favoritos que tenia como invitado
    const local = loadJson<ProductCard[]>(FAV_KEY, [])
    await Promise.all(local.map((f) => shopApi.addFavorite(f.id).catch(() => {})))
    setSession(s)
  }, [])

  const logout = useCallback(() => {
    customerSession.clear()
    setSession(null)
    setFavorites([])
  }, [])

  const value = useMemo<CustomerState>(() => ({
    session,
    favorites,
    isFavorite: (id) => favorites.some((f) => f.id === id),
    toggleFavorite,
    login,
    logout,
  }), [session, favorites, toggleFavorite, login, logout])

  return <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCustomer(): CustomerState {
  const ctx = useContext(CustomerContext)
  if (!ctx) throw new Error('useCustomer debe usarse dentro de <CustomerProvider>')
  return ctx
}
