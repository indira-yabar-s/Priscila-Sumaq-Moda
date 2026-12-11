import { useEffect, useState } from 'react'
import { adminApi } from '../../api/admin'
import { getApiError } from '../../api/client'
import { ErrorBox, Spinner } from '../../components/Feedback'
import Media from '../../components/Media'
import { formatPriceShort } from '../../lib/format'
import type { Live, Product } from '../../types'

/**
 * Control del live: prender/apagar el aviso "Estamos en vivo" en la tienda
 * y elegir qué prendas aparecen en la página del live.
 */
export default function AdminLive() {
  const [live, setLive] = useState<Live | null>(null)
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [q, setQ] = useState('')
  const [error, setError] = useState('')

  const loadProducts = (query = q) =>
    adminApi.products({ status: 'AVAILABLE', q: query || undefined, size: 50 }).then((r) => setProducts(r.items)).catch(() => {})

  useEffect(() => {
    adminApi.live().then((l) => { setLive(l); setUrl(l.url ?? ''); setTitle(l.title ?? '') }).catch((e) => setError(getApiError(e).message))
    loadProducts('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggleLive = async (active: boolean) => {
    try {
      setLive(await adminApi.setLive(active, url.trim(), title.trim()))
      if (!active) loadProducts()
    } catch (e) { setError(getApiError(e).message) }
  }

  const toggleProduct = async (p: Product) => {
    try {
      const updated = await adminApi.setProductLive(p.id, !p.inLive)
      setProducts((list) => list.map((x) => (x.id === p.id ? updated : x)))
    } catch (e) { setError(getApiError(e).message) }
  }

  if (!live) return error ? <ErrorBox message={error} /> : <Spinner />
  const inLive = products.filter((p) => p.inLive)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-display text-[34px] font-semibold">En vivo</h1>
      {error && <ErrorBox message={error} />}

      <section className={`rounded-lg p-5 ${live.active ? 'bg-oliva text-algodon' : 'border border-arena bg-white'}`}>
        <p className="font-semibold">{live.active ? 'La tienda muestra "Estamos en vivo"' : 'El live está apagado'}</p>
        <div className="mt-3 grid gap-3">
          <input className="input text-tinta" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título, ej. Live de vestidos de verano" />
          <input className="input text-tinta" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Enlace del live o del perfil de TikTok" />
        </div>
        <div className="mt-4 flex gap-2">
          {live.active ? (
            <>
              <button onClick={() => toggleLive(true)} className="btn-light">Actualizar datos</button>
              <button onClick={() => toggleLive(false)} className="btn border border-algodon/40 text-algodon">Terminar live</button>
            </>
          ) : (
            <button onClick={() => toggleLive(true)} className="btn-primary">Empezar live</button>
          )}
        </div>
        {live.active && <p className="mt-3 text-[14px] text-algodon/80">Al terminar el live, las prendas se quitan solas de la lista.</p>}
      </section>

      <section>
        <h2 className="font-display text-[24px] font-semibold">Prendas en el live ({inLive.length})</h2>
        <p className="text-[14px] text-tinta-suave">Marca las que van mostrando. En la tienda aparecen en la página “En vivo” para apartarlas.</p>
        <form onSubmit={(e) => { e.preventDefault(); loadProducts() }} className="mt-3 flex gap-2">
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar prenda disponible" />
          <button className="btn-outline">Buscar</button>
        </form>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {products.map((p) => (
            <li key={p.id}>
              <button onClick={() => toggleProduct(p)} className={`w-full rounded-xl border-2 p-2 text-left ${p.inLive ? 'border-terracota bg-terracota-claro/50' : 'border-arena bg-white'}`} aria-pressed={p.inLive}>
                <Media url={p.mediaUrls[0]} alt="" className="aspect-[4/5] w-full rounded-lg object-cover" />
                <p className="mt-2 line-clamp-1 text-[14px] font-medium">{p.name}</p>
                <p className="text-[13px] text-tinta-suave">{formatPriceShort(Number(p.price))}, talla {p.size}</p>
                <p className={`mt-1 text-[13px] font-semibold ${p.inLive ? 'text-terracota' : 'text-oliva'}`}>{p.inLive ? 'En el live (quitar)' : 'Agregar al live'}</p>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
