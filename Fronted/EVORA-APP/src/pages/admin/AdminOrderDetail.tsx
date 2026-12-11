import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { adminApi } from '../../api/admin'
import { getApiError } from '../../api/client'
import Countdown from '../../components/Countdown'
import { ErrorBox, Spinner } from '../../components/Feedback'
import { ChevronIcon, WhatsappIcon } from '../../components/Icons'
import Media from '../../components/Media'
import StatusBadge from '../../components/StatusBadge'
import { DELIVERY_LABEL, formatDate, formatPrice, PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from '../../lib/format'
import type { Order, OrderStatus } from '../../types'

export default function AdminOrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [reason, setReason] = useState('')
  const [rejecting, setRejecting] = useState(false)

  useEffect(() => {
    adminApi.order(Number(id)).then(setOrder).catch((e) => setError(getApiError(e).message))
  }, [id])

  const run = async (fn: () => Promise<Order>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return
    setBusy(true)
    setError('')
    try {
      setOrder(await fn())
      setRejecting(false)
    } catch (e) {
      setError(getApiError(e).message)
    } finally {
      setBusy(false)
    }
  }

  if (!order) return error ? <ErrorBox message={error} /> : <Spinner />
  const o = order
  const setStatus = (s: OrderStatus, text?: string) => run(() => adminApi.updateOrderStatus(o.id, s), text)
  const waText = `Hola ${o.customerName.split(' ')[0]}, te escribimos de Priscila Sumaq Moda por tu pedido ${o.code}.`

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/admin/pedidos" className="inline-flex items-center gap-1 text-tinta-suave"><ChevronIcon dir="left" className="h-4 w-4" /> Pedidos</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[34px] font-semibold tracking-wide">{o.code}</h1>
        <StatusBadge status={o.status} />
      </div>
      {error && <ErrorBox message={error} />}

      {/* Acciones segun el estado */}
      <section className="panel space-y-3">
        {(o.status === 'PAYMENT_REVIEW' || o.status === 'PENDING_PAYMENT') && (
          <>
            <p>
              Pago por <strong>{PAYMENT_METHOD_LABEL[o.paymentMethod]}</strong>: {formatPrice(Number(o.total))}.{' '}
              {o.operationNumber ? <>N.º de operación: <strong className="tabular-nums">{o.operationNumber}</strong></> : 'Aún no envía el número de operación.'}
            </p>
            {o.status === 'PENDING_PAYMENT' && o.expiresAt && (
              <p className="text-[15px] text-tinta-suave">El apartado vence en <Countdown target={o.expiresAt} compact /> min.</p>
            )}
            <p className="text-[14px] text-tinta-suave">Revisa en tu app de Yape/Plin o banco que el pago haya llegado antes de aprobar.</p>
            <div className="flex flex-wrap gap-2">
              <button disabled={busy} onClick={() => run(() => adminApi.approvePayment(o.id), '¿El pago llegó? Las prendas pasarán a vendidas.')} className="btn-primary">Aprobar pago</button>
              {o.status === 'PAYMENT_REVIEW' && <button disabled={busy} onClick={() => setRejecting((v) => !v)} className="btn-outline">No llegó el pago</button>}
              <button disabled={busy} onClick={() => setStatus('CANCELLED', '¿Cancelar? Las prendas vuelven a estar disponibles.')} className="btn-sm text-terracota">Cancelar apartado</button>
            </div>
            {rejecting && (
              <div className="flex flex-col gap-2 sm:flex-row">
                <input className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Motivo, ej. no encontramos el pago con ese número" />
                <button disabled={busy || !reason.trim()} onClick={() => run(() => adminApi.rejectPayment(o.id, reason.trim()))} className="btn-primary shrink-0">Enviar</button>
              </div>
            )}
          </>
        )}
        {o.status === 'PAID' && (
          <div className="flex flex-wrap gap-2">
            <button disabled={busy} onClick={() => setStatus('SHIPPED')} className="btn-primary">
              {o.deliveryType === 'PICKUP' ? 'Marcar lista para recoger' : 'Marcar como enviado'}
            </button>
            <button disabled={busy} onClick={() => setStatus('CANCELLED', '¿Cancelar un pedido pagado? Recuerda devolver el dinero.')} className="btn-sm text-terracota">Cancelar</button>
          </div>
        )}
        {o.status === 'SHIPPED' && <button disabled={busy} onClick={() => setStatus('DELIVERED')} className="btn-primary">Marcar como entregado</button>}
        {(o.status === 'DELIVERED' || o.status === 'CANCELLED') && <p className="text-tinta-suave">No hay acciones pendientes.</p>}
        <a href={`https://wa.me/51${o.customerPhone}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noreferrer" className="btn-sm border border-arena">
          <WhatsappIcon className="h-4 w-4" /> Escribir a {o.customerPhone}
        </a>
      </section>

      <section className="panel">
        <h2 className="font-semibold">Prendas</h2>
        <ul className="mt-3 divide-y divide-arena">
          {o.items.map((i) => (
            <li key={i.productId} className="flex items-center gap-3 py-2">
              <Media url={i.imageUrl} alt="" className="aspect-[4/5] w-12 rounded-md object-cover" />
              <Link to={`/admin/prendas/${i.productId}`} className="flex-1 hover:underline">{i.productName} <span className="text-tinta-suave">(talla {i.size})</span></Link>
              <span>{formatPrice(Number(i.price))}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 border-t border-arena pt-3 text-right">
          Envío: {o.deliveryType === 'PROVINCE' ? 'paga en agencia' : formatPrice(Number(o.shippingCost))}. <strong>Total {formatPrice(Number(o.total))}</strong>
        </p>
      </section>

      <section className="panel grid gap-4 text-[15px] sm:grid-cols-2">
        <div>
          <h2 className="font-semibold">Cliente</h2>
          <p className="mt-1">{o.customerName}</p>
          <p className="text-tinta-suave">{o.customerPhone}{o.customerEmail ? `, ${o.customerEmail}` : ''}</p>
        </div>
        <div>
          <h2 className="font-semibold">{DELIVERY_LABEL[o.deliveryType]}</h2>
          {o.deliveryType === 'LIMA' && <p className="mt-1 text-tinta-suave">{o.address}, {o.district} ({o.zoneName}). {o.reference}</p>}
          {o.deliveryType === 'PROVINCE' && <p className="mt-1 text-tinta-suave">{o.agency}: {o.province}, {o.department}. DNI {o.recipientDni}</p>}
          {o.deliveryType === 'PICKUP' && <p className="mt-1 text-tinta-suave">Recoge en el puesto.</p>}
        </div>
        <p className="text-tinta-suave sm:col-span-2">Creado {formatDate(o.createdAt)}. Pago: {PAYMENT_STATUS_LABEL[o.paymentStatus]}.</p>
      </section>
    </div>
  )
}
