import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getApiError } from '../api/client'
import { shopApi } from '../api/shop'
import Countdown from '../components/Countdown'
import { ErrorBox, Spinner } from '../components/Feedback'
import { ClockIcon, WhatsappIcon } from '../components/Icons'
import Media from '../components/Media'
import OrderTimeline from '../components/order/OrderTimeline'
import PaymentBox from '../components/order/PaymentBox'
import StatusBadge from '../components/StatusBadge'
import { STORE, whatsappLink } from '../config/store'
import { usePageTitle } from '../hooks/usePageTitle'
import { DELIVERY_LABEL, formatDate, formatPrice } from '../lib/format'
import type { Order } from '../types'

/** Pagina del pedido: cuenta regresiva del apartado, datos para pagar y seguimiento. */
export default function OrderPage() {
  const { code = '' } = useParams()
  const [params] = useSearchParams()
  const phone = params.get('tel') ?? ''
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState('')
  usePageTitle(`Pedido ${code}`)

  const load = useCallback(() => {
    shopApi.track(code, phone).then(setOrder).catch((e) => setError(getApiError(e).message))
  }, [code, phone])

  useEffect(() => { load() }, [load])

  if (!phone) return <div className="mx-auto max-w-xl px-4 py-16"><ErrorBox message="Falta el celular para ver el pedido." /><Link to="/rastrear" className="btn-outline mt-6">Buscar mi pedido</Link></div>
  if (error) return <div className="mx-auto max-w-xl px-4 py-16"><ErrorBox message={error} /><Link to="/rastrear" className="btn-outline mt-6">Buscar mi pedido</Link></div>
  if (!order) return <Spinner />

  const pending = order.status === 'PENDING_PAYMENT'

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-tinta-suave">Pedido</p>
          <h1 className="font-display text-[36px] font-semibold leading-none tracking-wide">{order.code}</h1>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* Cuenta regresiva del apartado: el momento mas importante de la compra */}
      {pending && order.expiresAt && (
        <div className="mt-6 flex items-center gap-4 rounded-lg bg-oliva p-5 text-algodon">
          <ClockIcon className="h-9 w-9 shrink-0" />
          <div>
            <p className="text-algodon/80">Tus prendas están apartadas por</p>
            <p className="font-display text-[40px] font-semibold leading-none">
              <Countdown target={order.expiresAt} compact onDone={() => setTimeout(load, 70000)} />
            </p>
            <p className="mt-1 text-[14px] text-algodon/80">Paga y envía el número de operación antes de que termine.</p>
          </div>
        </div>
      )}

      {order.status === 'PAYMENT_REVIEW' && (
        <p className="mt-6 rounded-lg bg-salvia p-5 text-[16px]">
          <strong className="font-semibold">Recibimos tu número de operación.</strong> Estamos revisando el pago; tus prendas siguen apartadas. Te escribiremos al {order.customerPhone}.
        </p>
      )}
      {order.status === 'CANCELLED' && (
        <p className="mt-6 rounded-lg bg-terracota-claro p-5 text-[16px]">
          Este apartado venció o se canceló. Si la prenda sigue disponible, puedes volver a apartarla.
        </p>
      )}

      <div className="mt-8"><OrderTimeline status={order.status} delivery={order.deliveryType} /></div>

      {pending && <div className="mt-8"><PaymentBox order={order} onUpdated={setOrder} /></div>}

      <section className="panel mt-8">
        <h2 className="font-display text-2xl font-semibold">Tus prendas</h2>
        <ul className="mt-4 divide-y divide-arena">
          {order.items.map((i) => (
            <li key={i.productId} className="flex items-center gap-4 py-3">
              <Link to={`/prenda/${i.productSlug}`} className="w-16 shrink-0">
                <Media url={i.imageUrl} alt="" className="aspect-[4/5] w-full rounded-md object-cover" />
              </Link>
              <div className="flex-1">
                <p className="font-medium">{i.productName}</p>
                {i.size && <p className="text-[14px] text-tinta-suave">Talla {i.size}</p>}
              </div>
              <p className="font-semibold">{formatPrice(Number(i.price))}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1.5 border-t border-arena pt-4 text-[15px]">
          <div className="flex justify-between"><dt className="text-tinta-suave">Subtotal</dt><dd>{formatPrice(Number(order.subtotal))}</dd></div>
          <div className="flex justify-between">
            <dt className="text-tinta-suave">Envío</dt>
            <dd>{order.deliveryType === 'PROVINCE' ? 'Se paga en la agencia' : Number(order.shippingCost) === 0 ? 'Gratis' : formatPrice(Number(order.shippingCost))}</dd>
          </div>
          <div className="flex justify-between text-[17px] font-semibold"><dt>Total</dt><dd>{formatPrice(Number(order.total))}</dd></div>
        </dl>
      </section>

      <section className="panel mt-6 text-[15px]">
        <h2 className="font-display text-2xl font-semibold">Entrega</h2>
        <p className="mt-2 font-semibold">{DELIVERY_LABEL[order.deliveryType]}</p>
        {order.deliveryType === 'PICKUP' && <p className="text-tinta-suave">{STORE.stall.address}. {STORE.stall.hours}.</p>}
        {order.deliveryType === 'LIMA' && <p className="text-tinta-suave">{order.address}, {order.district} ({order.zoneName}){order.reference ? `. ${order.reference}` : ''}</p>}
        {order.deliveryType === 'PROVINCE' && <p className="text-tinta-suave">{order.agency}, {order.province} ({order.department}). Recoge: DNI {order.recipientDni}</p>}
        <p className="mt-3 text-tinta-suave">A nombre de {order.customerName}, cel. {order.customerPhone}. Creado el {formatDate(order.createdAt)}</p>
      </section>

      <a href={whatsappLink(`Hola, tengo una consulta sobre mi pedido ${order.code}`)} target="_blank" rel="noreferrer" className="btn-outline mt-6 w-full">
        <WhatsappIcon /> Consultar por WhatsApp
      </a>
    </div>
  )
}
