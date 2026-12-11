import { Link } from 'react-router-dom'
import { useCustomer } from '../context/CustomerContext'
import type { ProductCard as Card } from '../types'
import { HeartIcon, PlayIcon } from './Icons'
import Media from './Media'
import PriceTag from './PriceTag'
import Stamp from './Stamp'

/** Tarjeta de prenda minimalista: foto, nombre, precio y talla. */
export default function ProductCard({ product, eager = false }: { product: Card; eager?: boolean }) {
  const { isFavorite, toggleFavorite } = useCustomer()
  const fav = isFavorite(product.id)
  const sold = product.status === 'SOLD'
  const reserved = product.status === 'RESERVED'

  return (
    <article className="group relative">
      <Link to={`/prenda/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-salvia">
          <Media
            url={product.mediaUrls[0]}
            alt={product.name}
            eager={eager}
            className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.02] ${sold ? 'opacity-60' : ''}`}
          />
          {(sold || reserved) && (
            <Stamp label={sold ? 'Vendida' : 'Apartada'} tone={sold ? 'terracota' : 'oliva'} className="absolute left-2 top-2" />
          )}
          {product.videoUrl && !sold && (
            <span className="absolute bottom-2 left-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-tinta" aria-label="Tiene video">
              <PlayIcon className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
        <p className="mt-2.5 line-clamp-1 text-[14.5px]">{product.name}</p>
        <div className="mt-0.5 flex items-baseline justify-between gap-2">
          <PriceTag price={product.price} size="sm" muted={sold} />
          {product.size && <span className="text-[13px] text-tinta-suave">Talla {product.size}</span>}
        </div>
      </Link>
      <button
        type="button"
        onClick={() => toggleFavorite(product)}
        className={`absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 transition ${fav ? 'text-terracota' : 'text-tinta'}`}
        aria-label={fav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
        aria-pressed={fav}
      >
        <HeartIcon className="h-[18px] w-[18px]" filled={fav} />
      </button>
    </article>
  )
}
