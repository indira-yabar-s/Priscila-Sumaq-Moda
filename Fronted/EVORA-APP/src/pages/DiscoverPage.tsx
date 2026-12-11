import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { shopApi } from '../api/shop'
import { BagIcon, CheckIcon, ChevronIcon, CloseIcon, HeartIcon } from '../components/Icons'
import SwipeGallery from '../components/SwipeGallery'
import BagDrawer from '../components/layout/BagDrawer'
import BottomTabs from '../components/layout/BottomTabs'
import { useBag } from '../context/BagContext'
import { useCustomer } from '../context/CustomerContext'
import { useStore } from '../context/StoreContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { CONDITION_LABEL, formatPriceShort } from '../lib/format'
import { onceThisSession } from '../lib/storage'
import type { ProductCard } from '../types'

/**
 * "Descubrir": una prenda a pantalla completa, se desliza hacia arriba como en TikTok.
 * Carga de 8 en 8 a medida que avanzas.
 */
export default function DiscoverPage() {
  usePageTitle('Descubrir')
  const [params, setParams] = useSearchParams()
  const category = params.get('c') ?? ''
  const { mainCategories } = useStore()
  const [items, setItems] = useState<ProductCard[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(false)
  const [showHint, setShowHint] = useState(() => onceThisSession('evora-discover-hint'))
  const loadingRef = useRef(false)

  const load = useCallback(async (p: number, reset: boolean) => {
    if (loadingRef.current) return
    loadingRef.current = true
    setLoading(true)
    try {
      const res = await shopApi.discover(p, category || undefined)
      setItems((prev) => (reset ? res.items : [...prev, ...res.items]))
      setHasMore(res.page < res.totalPages)
      setPage(p)
    } finally {
      loadingRef.current = false
      setLoading(false)
    }
  }, [category])

  // Al cambiar de categoria, empezar de cero
  useEffect(() => {
    setItems([])
    load(1, true)
  }, [load])

  const onSlideVisible = (index: number) => {
    if (index >= 1) setShowHint(false)
    if (hasMore && index >= items.length - 3) load(page + 1, false) // pedir mas antes de llegar al final
  }

  return (
    <div className="fixed inset-0 z-20 bg-tinta text-algodon">
      {/* Barra superior flotante: cerrar + filtro por categoria */}
      <div className="absolute inset-x-0 top-0 z-30 flex items-center gap-2 bg-gradient-to-b from-tinta/70 to-transparent px-3 pb-6 pt-[max(env(safe-area-inset-top),12px)]">
        <Link to="/" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tinta/40" aria-label="Volver al inicio">
          <CloseIcon className="h-5 w-5" />
        </Link>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {[{ slug: '', name: 'Todo' }, ...mainCategories].map((c) => (
            <button
              key={c.slug}
              onClick={() => setParams(c.slug ? { c: c.slug } : {})}
              className={`min-h-9 shrink-0 rounded-full px-4 text-[14px] font-semibold ${
                category === c.slug ? 'bg-algodon text-tinta' : 'bg-tinta/40 text-algodon'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="no-scrollbar mx-auto h-[calc(100dvh-64px)] max-w-[480px] snap-y snap-mandatory overflow-y-scroll md:h-dvh">
        {items.map((p, i) => (
          <Slide key={p.id} product={p} index={i} onVisible={onSlideVisible} />
        ))}
        {!loading && items.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center px-8 text-center">
            <p className="font-display text-2xl">No hay prendas disponibles aquí</p>
            <Link to="/catalogo" className="btn-light mt-6">Ver el catálogo</Link>
          </div>
        )}
        {!hasMore && items.length > 0 && (
          <div className="flex h-full snap-start flex-col items-center justify-center px-8 text-center">
            <p className="font-display text-[28px]">Viste todas las prendas disponibles</p>
            <p className="mt-2 text-algodon/75">Revisa tus favoritos o mira cuándo llega el próximo ingreso.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/favoritos" className="btn-light">Mis favoritos</Link>
              <Link to="/nuevo-ingreso" className="btn border border-algodon/40 text-algodon">Próximo ingreso</Link>
            </div>
          </div>
        )}
      </div>

      {showHint && items.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 top-[38%] z-30 flex flex-col items-center text-algodon">
          <span className="animate-bounce"><ChevronIcon dir="up" className="h-9 w-9" /></span>
          <span className="rounded-2xl bg-tinta/60 px-4 py-2 text-center text-[14px] leading-snug">Desliza hacia arriba para ver otra prenda<br />y a los lados para ver más fotos</span>
        </div>
      )}

      <div className="md:hidden"><BottomTabs /></div>
      <BagDrawer />
    </div>
  )
}

function Slide({ product, index, onVisible }: { product: ProductCard; index: number; onVisible: (i: number) => void }) {
  const ref = useRef<HTMLElement>(null)
  const { has, add, open } = useBag()
  const { isFavorite, toggleFavorite } = useCustomer()
  const inBag = has(product.id)
  const fav = isFavorite(product.id)
  // fotos + video (el video va primero si existe)
  const media = product.videoUrl ? [product.videoUrl, ...product.mediaUrls] : product.mediaUrls

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        onVisible(index)
        if (onceThisSession(`evora-view-${product.slug}`)) shopApi.registerView(product.slug).catch(() => {})
      }
    }, { threshold: 0.6 })
    obs.observe(el)
    return () => obs.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index])

  return (
    <section ref={ref} className="relative h-full snap-start snap-always overflow-hidden" aria-label={product.name}>
      {/* desliza a los lados para ver mas fotos de la misma prenda */}
      <SwipeGallery urls={media} alt={product.name} eager={index < 2} className="absolute inset-0" dotsClassName="top-[72px]" />

      {/* acciones a la derecha, al alcance del pulgar */}
      <div className="absolute bottom-48 right-3 z-20 flex flex-col items-center gap-5 [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">
        <button
          onClick={() => toggleFavorite(product)}
          className={`flex flex-col items-center gap-1 text-[12px] ${fav ? 'text-terracota-claro' : ''}`}
          aria-pressed={fav}
          aria-label={fav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-tinta/45">
            <HeartIcon className="h-7 w-7" filled={fav} />
          </span>
        </button>
        <button
          onClick={() => (inBag ? open() : add(product))}
          className="flex flex-col items-center gap-1 text-[12px]"
          aria-label={inBag ? 'Ver bolsa' : 'Agregar a la bolsa'}
        >
          <span className={`inline-flex h-12 w-12 items-center justify-center rounded-full ${inBag ? 'bg-oliva' : 'bg-tinta/45'}`}>
            {inBag ? <CheckIcon className="h-6 w-6" /> : <BagIcon className="h-7 w-7" />}
          </span>
        </button>
      </div>

      {/* datos de la prenda sobre un degradado para que se lean */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-tinta/90 via-tinta/55 to-transparent px-4 pb-6 pt-24 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <p className="text-[26px] font-bold text-white">{formatPriceShort(product.price)}</p>
        <h2 className="mt-1 pr-16 font-display text-[24px] font-semibold leading-tight">{product.name}</h2>
        <p className="mt-1 text-algodon/85">
          {[product.size && `Talla ${product.size}`, product.brand, CONDITION_LABEL[product.garmentCondition]].filter(Boolean).join(' · ')}
        </p>
        <div className="mt-4 flex gap-3">
          <Link to={`/prenda/${product.slug}`} className="btn-light flex-1">Ver detalles</Link>
          <button onClick={() => (inBag ? open() : add(product))} className="btn flex-1 bg-oliva text-white hover:bg-oliva-oscuro">
            {inBag ? 'Ir a mi bolsa' : 'La quiero'}
          </button>
        </div>
      </div>
    </section>
  )
}
