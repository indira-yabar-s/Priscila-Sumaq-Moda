import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { shopApi } from '../api/shop'
import type { Category, StoreInfo } from '../types'

// Datos generales que usan muchas pantallas: envios, pagos, live y categorias.
interface StoreState {
  info: StoreInfo | null
  categories: Category[]
  /** Categorias principales (Mujer, Hombre, Zapatillas) */
  mainCategories: Category[]
  childrenOf: (parentId: number) => Category[]
  findCategory: (slug: string) => Category | undefined
}

const StoreContext = createContext<StoreState | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [info, setInfo] = useState<StoreInfo | null>(null)
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    shopApi.storeInfo().then(setInfo).catch(() => {})
    shopApi.categories().then(setCategories).catch(() => {})
    // El estado del live cambia en cualquier momento: lo refrescamos cada minuto
    const timer = setInterval(() => shopApi.storeInfo().then(setInfo).catch(() => {}), 60000)
    return () => clearInterval(timer)
  }, [])

  const mainCategories = categories.filter((c) => c.parentId === null)
  const value: StoreState = {
    info,
    categories,
    mainCategories,
    childrenOf: (parentId) => categories.filter((c) => c.parentId === parentId),
    findCategory: (slug) => categories.find((c) => c.slug === slug),
  }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore(): StoreState {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore debe usarse dentro de <StoreProvider>')
  return ctx
}
