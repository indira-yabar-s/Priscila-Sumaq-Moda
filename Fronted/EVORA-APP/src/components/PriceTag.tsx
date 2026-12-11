import { formatPriceShort } from '../lib/format'

/** Precio en texto simple. muted = prenda vendida (gris). */
export default function PriceTag({ price, size = 'md', muted = false }: {
  price: number
  size?: 'sm' | 'md' | 'lg'
  muted?: boolean
}) {
  const sizes = { sm: 'text-[15px]', md: 'text-[16px]', lg: 'text-[26px]' }
  return (
    <span className={`font-bold tabular-nums ${muted ? 'text-tinta-suave' : 'text-tinta'} ${sizes[size]}`}>
      <span className="sr-only">Precio: </span>
      {formatPriceShort(price)}
    </span>
  )
}
