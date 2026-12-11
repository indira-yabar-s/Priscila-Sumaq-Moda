import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { shopApi } from '../../api/shop'
import { useBag } from '../../context/BagContext'
import { useStore } from '../../context/StoreContext'
import { formatPrice } from '../../lib/format'
import { CloseIcon } from '../Icons'
import Media from '../Media'
import PriceTag from '../PriceTag'
import TapeMeasure from '../TapeMeasure'

/**
 * La bolsa como panel lateral. Al abrirse pregunta al backend si las prendas
 * siguen disponibles (otra persona pudo apartarlas mientras tanto).
 */
export default function BagDrawer() {
  const { items, isOpen, close, remove, subtotal } = useBag()
  const { info } = useStore()
  const [unavailable, setUnavailable] = useState<number[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    if (!isOpen || items.length === 0) return
    shopApi.quote(items.map((i) => i.id)).then((q) => setUnavailable(q.unavailableIds)).catch(() => {})
  }, [isOpen, items])

  // Cerrar con Escape
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, close])

  if (!isOpen) return null
  const available = items.filter((i) => !unavailable.includes(i.id))
  const availableTotal = available.reduce((s, i) => s + Number(i.price), 0)
  const minutes = info?.reservationMinutes ?? 30

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Tu bolsa">
      <button className="absolute inset-0 bg-tinta/40" onClick={close} aria-label="Cerrar bolsa" />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-algodon shadow-2xl">
        <div className="flex items-center justify-between border-b border-arena px-5 py-4">
          <h2 className="font-display text-2xl font-semibold">Tu bolsa</h2>
          <button onClick={close} className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-salvia" aria-label="Cerrar">
            <CloseIcon />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <p className="font-display text-2xl">Tu bolsa está vacía</p>
            <p className="mt-2 text-tinta-suave">Cada prenda es única. Si te gusta una, agrégala antes que alguien más.</p>
            <Link to="/descubrir" onClick={close} className="btn-primary mt-6">Descubrir prendas</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-arena overflow-y-auto px-5">
              {items.map((item) => {
                const gone = unavailable.includes(item.id)
                return (
                  <li key={item.id} className="flex gap-4 py-4">
                    <Link to={`/prenda/${item.slug}`} onClick={close} className="w-20 shrink-0">
                      <Media url={item.mediaUrls[0]} alt={item.name} className={`aspect-[4/5] w-full rounded-lg object-cover ${gone ? 'opacity-50 grayscale' : ''}`} />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 font-medium leading-snug">{item.name}</p>
                      {item.size && <p className="text-[14px] text-tinta-suave">Talla {item.size}</p>}
                      <div className="mt-2 flex items-center justify-between">
                        <PriceTag price={item.price} size="sm" muted={gone} />
                        <button onClick={() => remove(item.id)} className="text-[14px] text-tinta-suave underline underline-offset-4">Quitar</button>
                      </div>
                      {gone && <p className="mt-2 text-[14px] text-terracota">Alguien la apartó o ya se vendió.</p>}
                    </div>
                  </li>
                )
              })}
            </ul>

            <div className="space-y-4 border-t border-arena bg-white px-5 pb-[max(env(safe-area-inset-bottom),20px)] pt-4">
              <TapeMeasure subtotal={availableTotal || subtotal} goal={info?.freeShippingFrom ?? null} />
              <div className="flex items-baseline justify-between">
                <span className="text-tinta-suave">Subtotal ({available.length} {available.length === 1 ? 'prenda' : 'prendas'})</span>
                <span className="font-display text-2xl font-semibold">{formatPrice(availableTotal)}</span>
              </div>
              <button
                className="btn-primary w-full"
                disabled={available.length === 0}
                onClick={() => { close(); navigate('/checkout') }}
              >
                Apartar mis prendas
              </button>
              <p className="text-center text-[13.5px] text-tinta-suave">
                Al apartarlas tienes {minutes} minutos para pagar con Yape, Plin o transferencia.
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
