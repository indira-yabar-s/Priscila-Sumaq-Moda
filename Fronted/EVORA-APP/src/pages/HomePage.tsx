import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { shopApi } from '../api/shop'
import Countdown from '../components/Countdown'
import { ArrowIcon, BoxIcon, ClockIcon, PinIcon, StallIcon, SwipeIcon, TruckIcon } from '../components/Icons'
import Media from '../components/Media'
import { ProductGrid, ProductGridSkeleton, ProductRail } from '../components/ProductGrid'
import { STORE } from '../config/store'
import { useStore } from '../context/StoreContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { formatPriceShort, STYLES } from '../lib/format'
import type { DropOverview, ProductCard } from '../types'

// Foto de ejemplo para cada categoria principal (si la categoria no tiene imagen propia)
const CATEGORY_FALLBACK: Record<string, string> = {
  mujer: '/placeholders/vestido-2.svg',
  hombre: '/placeholders/camisa-h.svg',
  zapatillas: '/placeholders/zapatilla-1.svg',
}

export default function HomePage() {
  usePageTitle('')
  const { mainCategories, info } = useStore()
  const [latest, setLatest] = useState<ProductCard[]>([])
  const [drops, setDrops] = useState<DropOverview | null>(null)
  const [sold, setSold] = useState<ProductCard[]>([])
  const [byStyle, setByStyle] = useState<Record<string, ProductCard[]>>({})

  useEffect(() => {
    shopApi.discover(1).then((r) => setLatest(r.items)).catch(() => {})
    shopApi.drops().then(setDrops).catch(() => {})
    shopApi.recentlySold(8).then(setSold).catch(() => {})
    STYLES.forEach((s) => {
      shopApi.catalog({ style: s.key, pageSize: 8 })
        .then((r) => setByStyle((prev) => ({ ...prev, [s.key]: r.items })))
        .catch(() => {})
    })
  }, [])

  const hero = latest[0]
  const dropProducts = drops?.currentProducts ?? []
  const newArrivals = (dropProducts.length ? dropProducts : latest).slice(0, 8)

  return (
    <div className="mx-auto max-w-6xl px-4">
      {/* ===== Portada ===== */}
      <section className="grid items-center gap-8 pb-12 pt-10 md:grid-cols-2 md:pt-14">
        <div>
          <h1 className="font-display text-[36px] font-semibold leading-[1.08] text-oliva sm:text-[52px]">
            Ropa americana, elegida prenda por prenda.
          </h1>
          <p className="mt-4 max-w-md text-[17px] text-tinta-suave">
            Piezas únicas para mujer y hombre. Cuando se venden, no vuelven.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <Link to="/descubrir" className="btn-primary"><SwipeIcon className="h-5 w-5" /> Deslizar prendas</Link>
            <Link to="/catalogo" className="inline-flex items-center gap-1.5 font-semibold text-oliva">
              Ver catálogo <ArrowIcon className="h-4 w-4" />
            </Link>
          </div>
          <div className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4">
            {mainCategories.map((c) => (
              <Link key={c.id} to={`/catalogo/${c.slug}`} className="chip shrink-0">{c.name}</Link>
            ))}
            <Link to="/nuevo-ingreso" className="chip shrink-0">Nuevo ingreso</Link>
          </div>
        </div>

        {/* Foto grande solo en computadora; en celular las fotos empiezan justo abajo */}
        <Link to="/descubrir" className="relative hidden md:block" aria-label="Abrir Descubrir">
          {hero ? (
            <>
              <Media url={hero.mediaUrls[0]} alt={hero.name} eager className="aspect-[4/5] w-full rounded-md object-cover" />
              <span className="absolute bottom-4 left-4 rounded-full bg-white px-4 py-2 text-[14px] font-semibold">
                {hero.name}, {formatPriceShort(hero.price)}
              </span>
            </>
          ) : (
            <div className="aspect-[4/5] w-full animate-pulse rounded-md bg-salvia" />
          )}
        </Link>
      </section>

      {/* ===== Nuevo ingreso ===== */}
      <section className="pb-14">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-[24px] font-semibold text-oliva sm:text-[28px]">Nuevo ingreso</h2>
            {drops?.next && (
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-[14px] text-tinta-suave">
                <ClockIcon className="h-4 w-4" /> Próximo ingreso en <Countdown target={drops.next.releaseAt} />
              </p>
            )}
          </div>
          <Link to="/nuevo-ingreso" className="shrink-0 text-[14.5px] font-semibold text-oliva underline underline-offset-4">Ver todo</Link>
        </div>
        {drops === null ? <ProductGridSkeleton count={4} /> : <ProductGrid products={newArrivals} />}
      </section>

      {/* ===== Estilos: una seccion por cada uno (solo si tiene prendas) ===== */}
      {STYLES.map((s) => (byStyle[s.key]?.length ? (
        <section key={s.key} className="pb-14">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-[24px] font-semibold text-oliva sm:text-[28px]">{s.label}</h2>
              <p className="mt-0.5 text-[14px] text-tinta-suave">{s.intro}</p>
            </div>
            <Link to={`/catalogo?estilo=${s.slug}`} className="shrink-0 text-[14.5px] font-semibold text-oliva underline underline-offset-4">Ver todo</Link>
          </div>
          <ProductGrid products={byStyle[s.key]} />
        </section>
      ) : null))}

      {/* ===== Categorias ===== */}
      <section className="pb-14">
        <h2 className="mb-5 font-display text-[24px] font-semibold text-oliva sm:text-[28px]">Categorías</h2>
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {mainCategories.map((c) => (
            <Link key={c.id} to={`/catalogo/${c.slug}`} className="group">
              <div className="overflow-hidden rounded-md bg-salvia">
                <img src={c.imageUrl || CATEGORY_FALLBACK[c.slug] || '/placeholders/blusa-1.svg'} alt="" loading="lazy"
                  className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
              </div>
              <p className="mt-2 text-[15px] font-semibold">{c.name}</p>
              <p className="text-[13px] text-tinta-suave">{c.productCount} {c.productCount === 1 ? 'disponible' : 'disponibles'}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ===== Vendidas esta semana ===== */}
      {sold.length > 0 && (
        <section className="pb-14">
          <h2 className="font-display text-[24px] font-semibold text-oliva sm:text-[28px]">Se fueron esta semana</h2>
          <p className="mb-5 mt-0.5 text-[14px] text-tinta-suave">Lo que ves hoy puede no estar mañana.</p>
          <ProductRail products={sold} />
        </section>
      )}

      {/* ===== Entregas: tres datos claros ===== */}
      <section className="grid gap-px overflow-hidden rounded-md border border-arena bg-arena sm:grid-cols-3">
        <Info icon={<StallIcon className="h-6 w-6" />} title="Recojo gratis" text="En el puesto. Puedes probártela antes de pagar." />
        <Info icon={<TruckIcon className="h-6 w-6" />} title="Delivery en Lima" text={info?.freeShippingFrom ? `Según tu zona. Gratis desde ${formatPriceShort(Number(info.freeShippingFrom))}.` : 'Según tu zona.'} />
        <Info icon={<BoxIcon className="h-6 w-6" />} title="Envíos a provincia" text="Por agencia. Pagas el envío al recoger." />
      </section>

      {/* ===== El puesto ===== */}
      <section className="grid items-center gap-6 py-14 md:grid-cols-2">
        <img src={STORE.stall.image} alt="Nuestro puesto en el mercado" className="aspect-[3/2] w-full rounded-md object-cover" loading="lazy" />
        <div>
          <h2 className="font-display text-[24px] font-semibold text-oliva sm:text-[28px]">Visítanos en el puesto</h2>
          <p className="mt-2 text-tinta-suave">Aparta aquí y pruébate la prenda antes de pagar.</p>
          <div className="mt-4 space-y-2 text-[15px]">
            <p className="flex gap-2.5"><PinIcon className="mt-0.5 h-5 w-5 shrink-0 text-oliva" />{STORE.stall.address}</p>
            <p className="flex gap-2.5"><ClockIcon className="mt-0.5 h-5 w-5 shrink-0 text-oliva" />{STORE.stall.hours}</p>
          </div>
          <a href={STORE.stall.mapsUrl} target="_blank" rel="noreferrer" className="btn-outline mt-6">Cómo llegar</a>
        </div>
      </section>
    </div>
  )
}

function Info({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex gap-3 bg-white p-5">
      <span className="text-oliva">{icon}</span>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-[14px] text-tinta-suave">{text}</p>
      </div>
    </div>
  )
}
