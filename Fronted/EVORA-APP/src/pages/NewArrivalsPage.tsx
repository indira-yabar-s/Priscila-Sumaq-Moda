import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { shopApi } from '../api/shop'
import Countdown from '../components/Countdown'
import { Empty } from '../components/Feedback'
import { WhatsappIcon } from '../components/Icons'
import { ProductGrid, ProductGridSkeleton } from '../components/ProductGrid'
import { whatsappLink } from '../config/store'
import { usePageTitle } from '../hooks/usePageTitle'
import { formatDay } from '../lib/format'
import type { DropOverview, ProductCard } from '../types'

/** El ingreso de la semana completo (con las vendidas, para que se note el movimiento). */
export default function NewArrivalsPage() {
  usePageTitle('Nuevo ingreso')
  const [data, setData] = useState<DropOverview | null>(null)
  const [latest, setLatest] = useState<ProductCard[]>([])
  const load = () => shopApi.drops().then(setData).catch(() => setData({ current: null, currentProducts: [], next: null }))
  useEffect(() => {
    load()
    shopApi.discover(1).then((r) => setLatest(r.items)).catch(() => {})
  }, [])

  const drop = data?.current
  // Sin un ingreso publicado, mostramos las prendas más recientes
  const products = data?.currentProducts?.length ? data.currentProducts : latest
  const available = products.filter((p) => p.status !== 'SOLD').length

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-8">
      <h1 className="font-display text-[40px] font-semibold leading-tight sm:text-[48px]">{drop?.title ?? 'Nuevo ingreso'}</h1>
      {!drop && <p className="mt-1 text-tinta-suave">Las últimas prendas que llegaron.</p>}
      {drop && (
        <p className="mt-1 text-tinta-suave">
          Llegó el {formatDay(drop.releaseAt)}. Quedan {available} de {products.length} piezas.
        </p>
      )}

      {data?.next && (
        <div className="mt-6 flex flex-col gap-3 rounded-lg border border-arena bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span className="text-tinta-suave">Próximo ingreso en </span>
            <strong className="font-display text-[24px] font-semibold text-oliva"><Countdown target={data.next.releaseAt} onDone={load} /></strong>
            {data.next.description && <span className="block text-[15px] text-tinta-suave">{data.next.description}</span>}
          </p>
          <a href={whatsappLink('Hola, quiero que me avisen cuando llegue el próximo ingreso de Priscila Sumaq Moda')} target="_blank" rel="noreferrer" className="btn-outline">
            <WhatsappIcon /> Avísame
          </a>
        </div>
      )}

      <div className="mt-8">
        {data === null && <ProductGridSkeleton />}
        {data && products.length > 0 && <ProductGrid products={products} />}
        {data && products.length === 0 && latest.length === 0 && (
          <Empty title="Aún no hay un ingreso publicado">
            <Link to="/catalogo" className="btn-primary mt-2">Ver todo el catálogo</Link>
          </Empty>
        )}
      </div>
    </div>
  )
}
