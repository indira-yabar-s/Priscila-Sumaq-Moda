import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { adminApi } from '../../api/admin'
import { getApiError } from '../../api/client'
import { Empty, ErrorBox, Spinner } from '../../components/Feedback'
import { CameraIcon, SearchIcon } from '../../components/Icons'
import Media from '../../components/Media'
import Pagination from '../../components/Pagination'
import { formatPriceShort } from '../../lib/format'
import type { PageResponse, Product, ProductStatus } from '../../types'

const TABS: { key: ProductStatus | ''; label: string }[] = [
  { key: 'AVAILABLE', label: 'Disponibles' },
  { key: 'RESERVED', label: 'Apartadas' },
  { key: 'SOLD', label: 'Vendidas' },
  { key: '', label: 'Todas' },
]

const STATUS_LABEL: Record<ProductStatus, string> = { AVAILABLE: 'Disponible', RESERVED: 'Apartada', SOLD: 'Vendida' }

export default function AdminProducts() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('estado')
  const status = (raw === 'todas' ? '' : raw ?? 'AVAILABLE') as ProductStatus | ''
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<PageResponse<Product> | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<number | null>(null)

  const load = useCallback(() => {
    setError('')
    adminApi.products({ status: status || undefined, q: search || undefined, page, size: 20 })
      .then(setData)
      .catch((e) => setError(getApiError(e).message))
  }, [status, search, page])

  useEffect(() => { load() }, [load])

  const replace = (p: Product) => setData((d) => d && { ...d, items: d.items.map((x) => (x.id === p.id ? p : x)) })

  const act = async (p: Product, action: () => Promise<Product>) => {
    setBusy(p.id)
    try {
      replace(await action())
    } catch (e) {
      alert(getApiError(e).message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[34px] font-semibold">Prendas</h1>
        <Link to="/admin/prendas/nueva" className="btn-primary"><CameraIcon className="h-5 w-5" /> Cargar prenda</Link>
      </div>

      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t.key || 'all'} onClick={() => { setParams(t.key === 'AVAILABLE' ? {} : { estado: t.key || 'todas' }); setPage(1) }}
            className={`chip shrink-0 ${status === t.key ? 'chip-on' : ''}`}>
            {t.label}
          </button>
        ))}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); setSearch(q.trim()); setPage(1) }} className="mt-4 flex gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-tinta-suave" />
          <input className="input pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre" />
        </div>
        <button className="btn-outline">Buscar</button>
      </form>

      <div className="mt-6">
        {error && <ErrorBox message={error} onRetry={load} />}
        {!data && !error && <Spinner />}
        {data && data.items.length === 0 && <Empty title="No hay prendas aquí" />}
        <ul className="space-y-2">
          {data?.items.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-arena bg-white p-3">
              <Media url={p.mediaUrls[0]} alt="" className="aspect-[4/5] w-14 rounded-lg object-cover" />
              <div className="min-w-40 flex-1">
                <Link to={`/admin/prendas/${p.id}`} className="font-semibold hover:underline">{p.name}</Link>
                <p className="text-[14px] text-tinta-suave">
                  {formatPriceShort(Number(p.price))}, talla {p.size}{p.dropTitle ? `, ${p.dropTitle}` : ''}{!p.active ? ', oculta' : ''}
                </p>
                <p className="text-[13px] text-tinta-suave">
                  {STATUS_LABEL[p.status]}{p.reservedCount > 0 ? `, apartada ${p.reservedCount} ${p.reservedCount === 1 ? 'vez' : 'veces'}` : ''}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {p.status === 'AVAILABLE' && (
                  <button disabled={busy === p.id} onClick={() => act(p, () => adminApi.setProductStatus(p.id, 'SOLD'))} className="btn-sm border border-arena">
                    Vendida en el puesto
                  </button>
                )}
                {p.status === 'SOLD' && (
                  <button disabled={busy === p.id} onClick={() => act(p, () => adminApi.setProductStatus(p.id, 'AVAILABLE'))} className="btn-sm border border-arena">
                    Volver a disponible
                  </button>
                )}
                {p.status !== 'SOLD' && (
                  <button disabled={busy === p.id} onClick={() => act(p, () => adminApi.setProductLive(p.id, !p.inLive))}
                    className={`btn-sm border ${p.inLive ? 'border-terracota bg-terracota-claro text-terracota' : 'border-arena'}`}>
                    {p.inLive ? 'En el live' : 'Mostrar en live'}
                  </button>
                )}
                <Link to={`/admin/prendas/${p.id}`} className="btn-sm bg-salvia">Editar</Link>
              </div>
            </li>
          ))}
        </ul>
        {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
      </div>
    </div>
  )
}
