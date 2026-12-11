import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { shopApi, type CatalogParams } from '../api/shop'
import { getApiError } from '../api/client'
import { Empty, ErrorBox } from '../components/Feedback'
import { CloseIcon, FilterIcon } from '../components/Icons'
import { ProductGrid, ProductGridSkeleton } from '../components/ProductGrid'
import { useStore } from '../context/StoreContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { STYLES } from '../lib/format'
import type { ProductCard } from '../types'

const PRICE_RANGES = [
  { key: '', label: 'Todos', min: undefined, max: undefined },
  { key: '0-30', label: 'Hasta S/ 30', min: 0, max: 30 },
  { key: '30-60', label: 'S/ 30 a 60', min: 30, max: 60 },
  { key: '60-', label: 'Más de S/ 60', min: 60, max: undefined },
]

export default function CatalogPage() {
  const { category = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const { findCategory, childrenOf, mainCategories, categories } = useStore()
  const q = params.get('q') ?? ''
  const style = STYLES.find((s) => s.slug === params.get('estilo'))
  const size = params.get('talla') ?? ''
  const price = params.get('precio') ?? ''
  const sort = (params.get('orden') ?? 'newest') as CatalogParams['sort']
  const includeSold = params.get('vendidas') === '1'

  const current = findCategory(category)
  const parent = current?.parentId ? categories.find((c) => c.id === current.parentId) : current
  const subcategories = parent ? childrenOf(parent.id) : []
  usePageTitle(current?.name ?? (q ? `Buscar "${q}"` : style?.label ?? 'Catálogo'))

  const [items, setItems] = useState<ProductCard[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sizes, setSizes] = useState<string[]>([])
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => { shopApi.sizes().then(setSizes).catch(() => {}) }, [])

  const range = PRICE_RANGES.find((r) => r.key === price) ?? PRICE_RANGES[0]
  const query = useMemo<CatalogParams>(() => ({
    category: category || undefined, style: style?.key, q: q || undefined, size: size || undefined,
    minPrice: range.min, maxPrice: range.max, sort, includeSold, pageSize: 24,
  }), [category, style?.key, q, size, range.min, range.max, sort, includeSold])

  // Cualquier cambio de filtro: volver a la pagina 1
  useEffect(() => {
    setLoading(true)
    setError('')
    shopApi.catalog({ ...query, page: 1 })
      .then((r) => { setItems(r.items); setPage(1); setTotal(r.totalItems); setTotalPages(r.totalPages) })
      .catch((e) => setError(getApiError(e).message))
      .finally(() => setLoading(false))
  }, [query])

  const loadMore = () => {
    setLoading(true)
    shopApi.catalog({ ...query, page: page + 1 })
      .then((r) => { setItems((prev) => [...prev, ...r.items]); setPage(r.page) })
      .catch((e) => setError(getApiError(e).message))
      .finally(() => setLoading(false))
  }

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  // Al cambiar de categoria se conservan la busqueda y el estilo
  const keptQuery = new URLSearchParams({ ...(q && { q }), ...(style && { estilo: style.slug }) }).toString()

  const activeFilters = [size, price, includeSold ? '1' : ''].filter(Boolean).length
  const title = q ? `Resultados para "${q}"` : current?.name ?? style?.label ?? 'Todo el catálogo'

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-8">
      <nav className="text-[14px] text-tinta-suave" aria-label="Ruta">
        <Link to="/" className="hover:text-tinta">Inicio</Link>
        {' / '}
        <Link to="/catalogo" className="hover:text-tinta">Catálogo</Link>
        {current?.parentId && parent && (<>{' / '}<Link to={`/catalogo/${parent.slug}`} className="hover:text-tinta">{parent.name}</Link></>)}
      </nav>
      <h1 className="mt-2 font-display text-[38px] font-semibold leading-tight sm:text-[46px]">{title}</h1>
      <p className="text-tinta-suave">{loading && items.length === 0 ? 'Buscando…' : `${total} ${total === 1 ? 'prenda' : 'prendas'}`}</p>

      {/* Subcategorias o categorias principales como chips */}
      <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4">
        {(parent ? [{ id: 0, name: `Todo ${parent.name}`, slug: parent.slug }, ...subcategories] : [{ id: 0, name: 'Todo', slug: '' }, ...mainCategories]).map((c) => {
          const on = c.slug === category
          return (
            <Link key={c.slug || 'all'} to={`/catalogo/${c.slug}${keptQuery ? `?${keptQuery}` : ''}`} className={`chip shrink-0 ${on ? 'chip-on' : ''}`}>
              {c.name}
            </Link>
          )
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Estilo">
        <span className="text-[14px] text-tinta-suave">Estilo</span>
        <button onClick={() => setParam('estilo', '')} aria-pressed={!style} className={`chip ${!style ? 'chip-on' : ''}`}>Todos</button>
        {STYLES.map((s) => (
          <button key={s.key} onClick={() => setParam('estilo', s.slug)} aria-pressed={style?.key === s.key} className={`chip ${style?.key === s.key ? 'chip-on' : ''}`}>{s.label}</button>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-y border-arena py-3">
        <button onClick={() => setFiltersOpen(true)} className="chip gap-2">
          <FilterIcon /> Filtrar {activeFilters > 0 && <span className="rounded-full bg-terracota px-2 text-[12px] font-bold text-white">{activeFilters}</span>}
        </button>
        <label className="flex items-center gap-2 text-[15px]">
          <span className="text-tinta-suave">Ordenar</span>
          <select value={sort} onChange={(e) => setParam('orden', e.target.value === 'newest' ? '' : e.target.value)} className="min-h-10 rounded-full border border-arena bg-white px-3 text-[15px]">
            <option value="newest">Lo más nuevo</option>
            <option value="price_asc">Menor precio</option>
            <option value="price_desc">Mayor precio</option>
          </select>
        </label>
      </div>

      <div className="mt-8">
        {error && <ErrorBox message={error} />}
        {!error && loading && items.length === 0 && <ProductGridSkeleton />}
        {!error && !loading && items.length === 0 && (
          <Empty title="No encontramos prendas con esos filtros">
            <button onClick={() => setParams({}, { replace: true })} className="btn-outline mt-2">Quitar filtros</button>
          </Empty>
        )}
        {items.length > 0 && <ProductGrid products={items} />}
        {page < totalPages && (
          <div className="mt-10 text-center">
            <button onClick={loadMore} disabled={loading} className="btn-outline">{loading ? 'Cargando…' : 'Ver más prendas'}</button>
          </div>
        )}
      </div>

      {/* Panel de filtros (hoja inferior en celular) */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Filtros">
          <button className="absolute inset-0 bg-tinta/40" onClick={() => setFiltersOpen(false)} aria-label="Cerrar filtros" />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-algodon p-5 pb-[max(env(safe-area-inset-bottom),20px)] md:inset-x-auto md:right-0 md:top-0 md:h-full md:w-96 md:rounded-none">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">Filtrar</h2>
              <button onClick={() => setFiltersOpen(false)} className="inline-flex h-11 w-11 items-center justify-center" aria-label="Cerrar"><CloseIcon /></button>
            </div>

            <h3 className="mt-5 font-semibold">Talla</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => setParam('talla', '')} className={`chip ${!size ? 'chip-on' : ''}`}>Todas</button>
              {sizes.map((s) => (
                <button key={s} onClick={() => setParam('talla', s)} className={`chip min-w-12 justify-center ${size === s ? 'chip-on' : ''}`}>{s}</button>
              ))}
            </div>

            <h3 className="mt-6 font-semibold">Precio</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {PRICE_RANGES.map((r) => (
                <button key={r.key || 'all'} onClick={() => setParam('precio', r.key)} className={`chip ${price === r.key ? 'chip-on' : ''}`}>{r.label}</button>
              ))}
            </div>

            <label className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-arena bg-white p-4">
              <span>
                <span className="block font-semibold">Mostrar también las vendidas</span>
                <span className="text-[14px] text-tinta-suave">Para ver qué tipo de prendas llegan</span>
              </span>
              <input type="checkbox" checked={includeSold} onChange={(e) => setParam('vendidas', e.target.checked ? '1' : '')} className="h-6 w-6 accent-oliva" />
            </label>

            <button onClick={() => setFiltersOpen(false)} className="btn-primary mt-6 w-full">Ver {total} {total === 1 ? 'prenda' : 'prendas'}</button>
          </div>
        </div>
      )}
    </div>
  )
}
