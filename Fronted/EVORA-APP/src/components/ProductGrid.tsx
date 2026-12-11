import type { ProductCard as Card } from '../types'
import ProductCard from './ProductCard'

export function ProductGrid({ products, eagerCount = 4 }: { products: Card[]; eagerCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4">
      {products.map((p, i) => <ProductCard key={p.id} product={p} eager={i < eagerCount} />)}
    </div>
  )
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse rounded-md bg-salvia" />
          <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-salvia" />
          <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-salvia" />
        </div>
      ))}
    </div>
  )
}

/** Fila horizontal deslizable (en celular) de tarjetas. */
export function ProductRail({ products }: { products: Card[] }) {
  return (
    <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-5 sm:overflow-visible sm:px-0">
      {products.map((p, i) => (
        <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-auto">
          <ProductCard product={p} eager={i < 2} />
        </div>
      ))}
    </div>
  )
}
