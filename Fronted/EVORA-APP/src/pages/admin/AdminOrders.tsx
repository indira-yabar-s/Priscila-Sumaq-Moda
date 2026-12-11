import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { adminApi } from '../../api/admin'
import { getApiError } from '../../api/client'
import { Empty, ErrorBox, Spinner } from '../../components/Feedback'
import Pagination from '../../components/Pagination'
import StatusBadge from '../../components/StatusBadge'
import { DELIVERY_LABEL, formatPrice, timeAgo } from '../../lib/format'
import type { OrderStatus, PageResponse, Order } from '../../types'

const TABS: { key: OrderStatus | ''; label: string }[] = [
  { key: '', label: 'Todos' },
  { key: 'PAYMENT_REVIEW', label: 'Pagos por revisar' },
  { key: 'PENDING_PAYMENT', label: 'Apartados' },
  { key: 'PAID', label: 'Por entregar' },
  { key: 'SHIPPED', label: 'Enviados' },
  { key: 'DELIVERED', label: 'Entregados' },
  { key: 'CANCELLED', label: 'Cancelados' },
]

export default function AdminOrders() {
  const [params, setParams] = useSearchParams()
  const status = (params.get('estado') ?? '') as OrderStatus | ''
  const [page, setPage] = useState(1)
  const [data, setData] = useState<PageResponse<Order> | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setData(null)
    adminApi.orders(status || undefined, page).then(setData).catch((e) => setError(getApiError(e).message))
  }, [status, page])

  return (
    <div>
      <h1 className="font-display text-[34px] font-semibold">Pedidos</h1>
      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t.key || 'all'} onClick={() => { setParams(t.key ? { estado: t.key } : {}); setPage(1) }} className={`chip shrink-0 ${status === t.key ? 'chip-on' : ''}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {error && <ErrorBox message={error} />}
        {!data && !error && <Spinner />}
        {data?.items.length === 0 && <Empty title="No hay pedidos aquí" />}
        <ul className="space-y-2">
          {data?.items.map((o) => (
            <li key={o.id}>
              <Link to={`/admin/pedidos/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-arena bg-white p-4">
                <div>
                  <p className="font-semibold tracking-wide">{o.code}<span className="ml-2 font-normal">{o.customerName}</span></p>
                  <p className="text-[14px] text-tinta-suave">{timeAgo(o.createdAt)}, {o.items.length} prendas, {DELIVERY_LABEL[o.deliveryType]}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{formatPrice(Number(o.total))}</span>
                  <StatusBadge status={o.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
        {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
      </div>
    </div>
  )
}
