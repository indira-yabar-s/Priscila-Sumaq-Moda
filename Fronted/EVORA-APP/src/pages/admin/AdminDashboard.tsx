import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../api/admin'
import { getApiError } from '../../api/client'
import { ErrorBox, Spinner } from '../../components/Feedback'
import Media from '../../components/Media'
import StatusBadge from '../../components/StatusBadge'
import { formatPrice, timeAgo } from '../../lib/format'
import type { Dashboard, ProductMetric } from '../../types'

export default function AdminDashboard() {
  const [data, setData] = useState<Dashboard | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi.dashboard().then(setData).catch((e) => setError(getApiError(e).message))
  }, [])

  if (error) return <ErrorBox message={error} />
  if (!data) return <Spinner />
  const r = data.reservations

  return (
    <div className="space-y-8">
      <h1 className="font-display text-[34px] font-semibold">Resumen</h1>

      {/* Lo que hay que hacer ahora: va primero */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Todo to="/admin/pedidos?estado=PAYMENT_REVIEW" n={data.paymentsToReview} label="Pagos por revisar" urgent />
        <Todo to="/admin/pedidos?estado=PAID" n={data.ordersToShip} label="Por entregar o enviar" urgent />
        <Todo to="/admin/pedidos?estado=PENDING_PAYMENT" n={data.activeReservations} label="Apartados esperando pago" />
        <Todo to="/admin/reclamos" n={data.openComplaints} label="Reclamos sin responder" urgent />
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="Ventas de hoy" value={formatPrice(Number(data.salesToday))} />
        <Stat label="Ventas del mes" value={formatPrice(Number(data.salesMonth))} note={`${data.paidOrdersMonth} ${data.paidOrdersMonth === 1 ? 'pedido pagado' : 'pedidos pagados'}`} />
        <Stat
          label="Prendas"
          value={`${data.inventory.available} disponibles`}
          note={`${data.inventory.reserved} apartadas, ${data.inventory.soldThisMonth} vendidas este mes`}
        />
      </section>

      {/* Metrica de apartados: cuantos terminan en compra */}
      <section className="panel">
        <h2 className="font-display text-[24px] font-semibold">Apartados de los últimos 30 días</h2>
        {r.total === 0 ? (
          <p className="mt-2 text-tinta-suave">Todavía no hay apartados.</p>
        ) : (
          <>
            <p className="mt-2 text-[17px]">
              De <strong>{r.total}</strong> apartados, <strong>{r.converted}</strong> terminaron en compra
              (<strong>{r.conversionRate}%</strong>) y <strong>{r.cancelled}</strong> vencieron o se cancelaron.
            </p>
            <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-arena" aria-hidden>
              <div className="bg-oliva" style={{ width: `${(r.converted / r.total) * 100}%` }} />
              <div className="bg-terracota/70" style={{ width: `${(r.cancelled / r.total) * 100}%` }} />
            </div>
            <p className="mt-2 flex gap-5 text-[13px] text-tinta-suave">
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-oliva" /> Compraron</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-terracota/70" /> Vencieron o cancelados</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-arena" /> En curso</span>
            </p>
          </>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <MetricList
          title="Las apartan pero no las compran"
          hint="Se apartaron 2 o más veces y siguen disponibles. Revisa el precio, las fotos o las medidas."
          items={data.reservedButNotSold}
          unit="veces apartada"
          empty="Ninguna por ahora."
        />
        <MetricList title="Más vistas hoy" items={data.mostViewedToday} unit="vistas" empty="Aún no hay visitas hoy." />
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-[24px] font-semibold">Últimos pedidos</h2>
          <Link to="/admin/pedidos" className="font-semibold text-oliva">Ver todos</Link>
        </div>
        <ul className="space-y-2">
          {data.recentOrders.map((o) => (
            <li key={o.id}>
              <Link to={`/admin/pedidos/${o.id}`} className="panel flex flex-wrap items-center justify-between gap-3 !py-3">
                <div>
                  <p className="font-semibold tracking-wide">{o.code}<span className="ml-2 font-normal text-tinta-suave">{o.customerName}</span></p>
                  <p className="text-[13px] text-tinta-suave">{timeAgo(o.createdAt)}, {o.items.length} prendas</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{formatPrice(Number(o.total))}</span>
                  <StatusBadge status={o.status} />
                </div>
              </Link>
            </li>
          ))}
          {data.recentOrders.length === 0 && <p className="text-tinta-suave">Aún no hay pedidos.</p>}
        </ul>
      </section>
    </div>
  )
}

function Todo({ to, n, label, urgent = false }: { to: string; n: number; label: string; urgent?: boolean }) {
  const hot = urgent && n > 0
  return (
    <Link to={to} className={`rounded-lg border p-4 ${hot ? 'border-terracota bg-terracota-claro/50' : 'border-arena bg-white'}`}>
      <p className={`font-display text-[36px] font-semibold leading-none ${hot ? 'text-terracota' : ''}`}>{n}</p>
      <p className="mt-1 text-[15px]">{label}</p>
    </Link>
  )
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="panel">
      <p className="text-[14px] text-tinta-suave">{label}</p>
      <p className="mt-1 font-display text-[26px] font-semibold">{value}</p>
      {note && <p className="text-[13px] text-tinta-suave">{note}</p>}
    </div>
  )
}

function MetricList({ title, hint, items, unit, empty }: { title: string; hint?: string; items: ProductMetric[]; unit: string; empty: string }) {
  return (
    <section className="panel">
      <h2 className="font-display text-[22px] font-semibold">{title}</h2>
      {hint && <p className="mt-1 text-[14px] text-tinta-suave">{hint}</p>}
      <ul className="mt-4 space-y-3">
        {items.map((m) => (
          <li key={m.productId} className="flex items-center gap-3">
            <Media url={m.imageUrl} alt="" className="aspect-[4/5] w-11 rounded-md object-cover" />
            <Link to={`/admin/prendas/${m.productId}`} className="flex-1 font-medium hover:underline">{m.name}</Link>
            <span className="text-[14px] text-tinta-suave">{m.value} {unit}</span>
          </li>
        ))}
        {items.length === 0 && <li className="text-tinta-suave">{empty}</li>}
      </ul>
    </section>
  )
}
