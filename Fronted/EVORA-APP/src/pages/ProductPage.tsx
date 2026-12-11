import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getApiError } from '../api/client'
import { shopApi } from '../api/shop'
import { ErrorBox, Spinner } from '../components/Feedback'
import { BoxIcon, EyeIcon, HeartIcon, RulerIcon, StallIcon, TruckIcon, WhatsappIcon } from '../components/Icons'
import Media from '../components/Media'
import PriceTag from '../components/PriceTag'
import { ProductRail } from '../components/ProductGrid'
import Stamp from '../components/Stamp'
import SwipeGallery from '../components/SwipeGallery'
import { whatsappLink } from '../config/store'
import { useBag } from '../context/BagContext'
import { useCustomer } from '../context/CustomerContext'
import { useStore } from '../context/StoreContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { CONDITION_LABEL, formatPriceShort } from '../lib/format'
import { isTikTok, mediaSrc } from '../lib/media'
import { onceThisSession } from '../lib/storage'
import type { Product, ProductCard } from '../types'

const MIN_VIEWS_TO_SHOW = 5 // "Vista 1 vez hoy" desanima; solo se muestra desde 5

export default function ProductPage() {
  const { slug = '' } = useParams()
  const [product, setProduct] = useState<Product | null>(null)
  const [related, setRelated] = useState<ProductCard[]>([])
  const [error, setError] = useState('')
  const [active, setActive] = useState(0)
  const [views, setViews] = useState(0)
  const { has, add, open } = useBag()
  const { isFavorite, toggleFavorite } = useCustomer()
  const { info } = useStore()
  usePageTitle(product?.name ?? 'Prenda')

  useEffect(() => {
    setProduct(null)
    setError('')
    setActive(0)
    shopApi.product(slug)
      .then((p) => {
        setProduct(p)
        setViews(p.viewsToday)
        // contar la vista una vez por sesion
        if (onceThisSession(`evora-view-${slug}`)) shopApi.registerView(slug).then(setViews).catch(() => {})
      })
      .catch((e) => setError(getApiError(e).message))
    shopApi.related(slug).then(setRelated).catch(() => {})
  }, [slug])

  if (error) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorBox message={error} /><Link to="/catalogo" className="btn-outline mt-6">Ver el catálogo</Link></div>
  if (!product) return <Spinner />

  const inBag = has(product.id)
  const fav = isFavorite(product.id)
  const card: ProductCard = product
  const gallery = [...product.mediaUrls, ...(product.videoUrl && !isTikTok(product.videoUrl) ? [product.videoUrl] : [])]
  const measures = [
    product.chestCm && { label: 'Ancho de pecho', value: product.chestCm },
    product.waistCm && { label: 'Cintura', value: product.waistCm },
    product.lengthCm && { label: 'Largo', value: product.lengthCm },
  ].filter(Boolean) as { label: string; value: number }[]

  const facts = [
    product.size && { label: 'Talla', value: product.size },
    { label: 'Estado', value: CONDITION_LABEL[product.garmentCondition] },
    product.brand && { label: 'Marca', value: product.brand },
    product.model && { label: 'Modelo', value: product.model },
  ].filter(Boolean) as { label: string; value: string }[]

  const cta = (
    <>
      {product.status === 'AVAILABLE' && (
        <div className="flex gap-3">
          <button onClick={() => (inBag ? open() : add(card))} className={`btn flex-1 ${inBag ? 'border border-oliva text-oliva' : 'bg-oliva text-white hover:bg-oliva-oscuro'}`}>
            {inBag ? 'Está en tu bolsa: ver bolsa' : 'Agregar a mi bolsa'}
          </button>
          <button
            onClick={() => toggleFavorite(card)}
            className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border ${fav ? 'border-terracota text-terracota' : 'border-tinta/25'}`}
            aria-pressed={fav}
            aria-label={fav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          >
            <HeartIcon filled={fav} />
          </button>
        </div>
      )}
      {product.status === 'RESERVED' && (
        <div className="rounded-xl bg-salvia p-4 text-[15px]">
          <p className="font-semibold text-oliva">Alguien la tiene apartada.</p>
          <p className="mt-1 text-tinta-suave">Si no la paga a tiempo, vuelve a estar disponible. Guárdala en favoritos y revisa en un rato.</p>
          <button onClick={() => toggleFavorite(card)} className="btn-sm mt-3 border border-oliva/30 bg-white">
            <HeartIcon className="h-4 w-4" filled={fav} /> {fav ? 'En favoritos' : 'Guardar en favoritos'}
          </button>
        </div>
      )}
      {product.status === 'SOLD' && (
        <div className="rounded-xl bg-terracota-claro/60 p-4 text-[15px]">
          <p className="font-semibold text-terracota">Esta prenda ya se vendió.</p>
          <p className="mt-1 text-tinta-suave">Era pieza única. Mira otras parecidas aquí abajo.</p>
        </div>
      )}
    </>
  )

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 md:pb-10">
      <nav className="text-[14px] text-tinta-suave" aria-label="Ruta">
        <Link to="/" className="hover:text-tinta">Inicio</Link>
        {product.parentCategorySlug && (<>{' / '}<Link to={`/catalogo/${product.parentCategorySlug}`} className="hover:text-tinta">{product.parentCategoryName}</Link></>)}
        {product.categorySlug && (<>{' / '}<Link to={`/catalogo/${product.categorySlug}`} className="hover:text-tinta">{product.categoryName}</Link></>)}
      </nav>

      <div className="mt-4 grid gap-8 md:grid-cols-[1.1fr_1fr] md:gap-12">
        {/* Galeria: en celular se desliza a los lados; en computadora, foto grande + miniaturas */}
        <div>
          <div className="relative overflow-hidden rounded-md bg-salvia">
            <SwipeGallery urls={gallery} alt={product.name} eager className="aspect-[4/5] md:hidden" />
            <Media url={gallery[active]} alt={product.name} eager className="hidden aspect-[4/5] w-full object-cover md:block" />
            {product.status !== 'AVAILABLE' && (
              <Stamp label={product.status === 'SOLD' ? 'Vendida' : 'Apartada'} tone={product.status === 'SOLD' ? 'terracota' : 'oliva'} className="absolute left-3 top-3" />
            )}
          </div>
          {gallery.length > 1 && (
            <div className="no-scrollbar mt-3 hidden gap-2 overflow-x-auto md:flex">
              {gallery.map((url, i) => (
                <button key={url + i} onClick={() => setActive(i)} className={`w-20 shrink-0 overflow-hidden rounded border-2 ${i === active ? 'border-oliva' : 'border-transparent'}`} aria-label={`Ver foto ${i + 1}`}>
                  <Media url={url} alt="" className="aspect-[4/5] w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          {gallery.length > 1 && <p className="mt-2 text-center text-[13px] text-tinta-suave md:hidden">Desliza para ver {gallery.length} fotos</p>}
          {product.videoUrl && isTikTok(product.videoUrl) && (
            <a href={product.videoUrl} target="_blank" rel="noreferrer" className="btn-outline mt-3 w-full">Ver video en TikTok</a>
          )}
        </div>

        {/* Datos */}
        <div>
          <h1 className="font-display text-[26px] font-semibold leading-tight sm:text-[32px]">{product.name}</h1>
          <div className="mt-2"><PriceTag price={product.price} size="lg" muted={product.status === 'SOLD'} /></div>

          {product.status === 'AVAILABLE' && (
            <p className="mt-4 text-[15px] text-tinta-suave">
              Pieza única: no hay otra igual.
              {views >= MIN_VIEWS_TO_SHOW && (
                <span className="ml-1 inline-flex items-center gap-1 text-oliva">
                  <EyeIcon className="h-4 w-4" /> Vista {views} veces hoy.
                </span>
              )}
            </p>
          )}

          <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-arena bg-arena">
            {facts.map((f, i) => (
              // si queda un dato suelto al final, ocupa todo el ancho
              <div key={f.label} className={`bg-white px-4 py-3 ${facts.length % 2 === 1 && i === facts.length - 1 ? 'col-span-2' : ''}`}>
                <dt className="text-[13px] text-tinta-suave">{f.label}</dt>
                <dd className="font-semibold">{f.value}</dd>
              </div>
            ))}
          </dl>

          {(product.details || product.detailsPhotoUrl) && (
            <section className="mt-5 rounded-2xl border border-malva bg-salvia/40 p-4" aria-labelledby="detalles">
              <h2 id="detalles" className="font-semibold">Detalles</h2>
              <p className="text-[13px] text-tinta-suave">Míralos antes de apartar la prenda.</p>
              {product.details && <p className="mt-2 whitespace-pre-line">{product.details}</p>}
              {product.detailsPhotoUrl && (
                <a href={mediaSrc(product.detailsPhotoUrl)} target="_blank" rel="noreferrer" className="mt-3 block" aria-label="Ver la foto del detalle en grande">
                  <Media url={product.detailsPhotoUrl} alt={`Detalle de ${product.name}`} className="max-h-80 w-full rounded-xl bg-white object-contain" />
                </a>
              )}
            </section>
          )}

          <div className="mt-5">
            {measures.length > 0 ? (
              <div className="rounded-md bg-salvia p-4">
                <p className="flex items-center gap-2 font-semibold"><RulerIcon className="h-5 w-5 text-oliva" /> Medidas reales</p>
                <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
                  {measures.map((m) => (
                    <li key={m.label}>{m.label}: <strong className="font-semibold">{m.value} cm</strong></li>
                  ))}
                </ul>
                <p className="mt-2 text-[13px] text-tinta-suave">Tomadas con la prenda extendida sobre una mesa.</p>
              </div>
            ) : (
              <a href={whatsappLink(`Hola, ¿me pueden dar las medidas de "${product.name}"${product.size ? ` (talla ${product.size})` : ''}?`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[15px] text-oliva underline underline-offset-4">
                <WhatsappIcon /> ¿Necesitas una medida? Pregúntanos
              </a>
            )}
          </div>

          <div className="mt-6 hidden md:block">{cta}</div>

          {product.description && <p className="mt-7 whitespace-pre-line text-tinta-suave">{product.description}</p>}

          <ul className="mt-7 space-y-3 border-t border-arena pt-6 text-[15px]">
            <li className="flex gap-3"><StallIcon className="h-6 w-6 shrink-0 text-oliva" /><span><strong className="font-semibold">Recojo gratis</strong> en el puesto. Puedes probártela antes de pagar.</span></li>
            <li className="flex gap-3"><TruckIcon className="h-6 w-6 shrink-0 text-oliva" /><span><strong className="font-semibold">Delivery en Lima</strong> según tu zona{info?.freeShippingFrom ? `, gratis desde ${formatPriceShort(Number(info.freeShippingFrom))}` : ''}.</span></li>
            <li className="flex gap-3"><BoxIcon className="h-6 w-6 shrink-0 text-oliva" /><span><strong className="font-semibold">Envío a provincia</strong> por agencia; pagas el envío al recoger.</span></li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-[30px] font-semibold">Más {product.categoryName?.toLowerCase() ?? 'prendas'}</h2>
          <ProductRail products={related} />
        </section>
      )}

      {/* Boton fijo en celular, encima de la barra inferior */}
      <div className="fixed inset-x-0 bottom-[60px] z-20 border-t border-arena bg-algodon/95 px-4 py-3 backdrop-blur md:hidden">
        {cta}
      </div>
    </div>
  )
}
