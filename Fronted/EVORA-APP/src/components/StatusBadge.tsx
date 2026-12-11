import { ORDER_STATUS_LABEL } from '../lib/format'
import type { OrderStatus } from '../types'

const STYLES: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'bg-terracota-claro text-terracota',
  PAYMENT_REVIEW: 'bg-amber-100 text-amber-800',
  PAID: 'bg-salvia text-oliva',
  SHIPPED: 'bg-sky-100 text-sky-800',
  DELIVERED: 'bg-oliva text-algodon',
  CANCELLED: 'bg-arena text-tinta',
}

export default function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-[13px] font-semibold ${STYLES[status]}`}>
      {ORDER_STATUS_LABEL[status]}
    </span>
  )
}
