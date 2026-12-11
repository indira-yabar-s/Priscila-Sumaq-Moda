import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadJson, saveJson } from '../lib/storage'
import type { ProductCard } from '../types'

/**
 * La "bolsa" (carrito). Como cada prenda es unica, no hay cantidades:
 * una prenda esta o no esta en la bolsa. Se guarda en localStorage.
 * Ojo: estar en la bolsa NO la aparta; se aparta al confirmar en el checkout.
 */
interface BagState {
  items: ProductCard[]
  count: number
  subtotal: number
  isOpen: boolean
  has: (id: number) => boolean
  add: (p: ProductCard) => void
  remove: (id: number) => void
  removeMany: (ids: number[]) => void
  clear: () => void
  open: () => void
  close: () => void
}

const KEY = 'evora-bag'
const BagContext = createContext<BagState | null>(null)

export function BagProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ProductCard[]>(() => loadJson<ProductCard[]>(KEY, []))
  const [isOpen, setOpen] = useState(false)

  useEffect(() => { saveJson(KEY, items) }, [items])

  const add = useCallback((p: ProductCard) => {
    setItems((prev) => (prev.some((i) => i.id === p.id) ? prev : [...prev, p]))
    setOpen(true) // abrir la bolsa confirma visualmente que se agrego
  }, [])
  const remove = useCallback((id: number) => setItems((prev) => prev.filter((i) => i.id !== id)), [])
  const removeMany = useCallback((ids: number[]) => setItems((prev) => prev.filter((i) => !ids.includes(i.id))), [])

  const value = useMemo<BagState>(() => ({
    items,
    count: items.length,
    subtotal: items.reduce((sum, i) => sum + Number(i.price), 0),
    isOpen,
    has: (id) => items.some((i) => i.id === id),
    add,
    remove,
    removeMany,
    clear: () => setItems([]),
    open: () => setOpen(true),
    close: () => setOpen(false),
  }), [items, isOpen, add, remove, removeMany])

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBag(): BagState {
  const ctx = useContext(BagContext)
  if (!ctx) throw new Error('useBag debe usarse dentro de <BagProvider>')
  return ctx
}
