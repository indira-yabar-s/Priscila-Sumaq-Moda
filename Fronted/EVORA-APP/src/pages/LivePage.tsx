import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { shopApi } from '../api/shop'
import { Spinner } from '../components/Feedback'
import { TikTokIcon } from '../components/Icons'
import { ProductGrid } from '../components/ProductGrid'
import { STORE } from '../config/store'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Live } from '../types'

/**
 * Pagina del live: muestra las prendas que se estan mostrando en TikTok
 * para apartarlas aqui mismo. Se actualiza sola cada 20 segundos.
 */
export default function LivePage() {
  usePageTitle('En vivo')
  const [live, setLive] = useState<Live | null>(null)

  useEffect(() => {
    const load = () => shopApi.live().then(setLive).catch(() => {})
    load()
    const t = setInterval(load, 20000)
    return () => clearInterval(t)
  }, [])

  if (!live) return <Spinner />

  if (!live.active) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-[38px] font-semibold">Ahora no estamos en vivo</h1>
        <p className="mt-3 text-tinta-suave">Avisaremos por nuestras redes cuando haya un próximo live. Mientras tanto, mira las prendas disponibles.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {STORE.tiktok && <a href={STORE.tiktok} target="_blank" rel="noreferrer" className="btn-primary"><TikTokIcon /> Seguir en TikTok</a>}
          <Link to="/descubrir" className="btn-outline">Descubrir prendas</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-8">
      <div className="flex flex-col gap-4 rounded-lg bg-oliva p-6 text-algodon sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-[15px]">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-salvia" /> En vivo ahora
          </p>
          <h1 className="mt-1 font-display text-[32px] font-semibold leading-tight">{live.title || `Live de ${STORE.name}`}</h1>
          <p className="mt-1 text-algodon/80">Toca la prenda que están mostrando y apártala aquí antes que otra persona.</p>
        </div>
        {live.url && (
          <a href={live.url} target="_blank" rel="noreferrer" className="btn-light shrink-0"><TikTokIcon /> Ver el live</a>
        )}
      </div>

      <h2 className="mt-10 font-display text-[28px] font-semibold">Prendas del live</h2>
      <div className="mt-5">
        {live.products.length > 0
          ? <ProductGrid products={live.products} />
          : <p className="text-tinta-suave">En unos momentos aparecerán aquí las prendas que muestren en el live.</p>}
      </div>
    </div>
  )
}
