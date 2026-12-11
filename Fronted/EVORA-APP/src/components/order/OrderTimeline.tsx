import type { DeliveryType, OrderStatus } from '../../types'
import { CheckIcon } from '../Icons'

/** Linea de tiempo del pedido. El ultimo paso cambia segun la entrega. */
export default function OrderTimeline({ status, delivery }: { status: OrderStatus; delivery: DeliveryType }) {
  if (status === 'CANCELLED') {
    return <p className="rounded-xl bg-arena/60 p-4 text-center text-tinta">Este apartado se canceló y las prendas volvieron a la tienda.</p>
  }
  const steps: { status: OrderStatus; label: string }[] = [
    { status: 'PENDING_PAYMENT', label: 'Apartado' },
    { status: 'PAYMENT_REVIEW', label: 'Pago enviado' },
    { status: 'PAID', label: 'Pago confirmado' },
    { status: 'SHIPPED', label: delivery === 'PICKUP' ? 'Lista para recoger' : 'En camino' },
    { status: 'DELIVERED', label: 'Entregado' },
  ]
  const current = steps.findIndex((s) => s.status === status)
  return (
    <ol className="grid grid-cols-5 gap-1">
      {steps.map((step, i) => {
        const done = i <= current
        return (
          <li key={step.status} className="flex flex-col items-center gap-2 text-center">
            <span className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-[14px] ${done ? 'border-oliva bg-oliva text-algodon' : 'border-arena bg-white text-tinta-suave'}`}>
              {done ? <CheckIcon className="h-4 w-4" /> : i + 1}
            </span>
            <span className={`text-[12px] leading-tight sm:text-[13px] ${done ? 'font-semibold' : 'text-tinta-suave'}`}>{step.label}</span>
          </li>
        )
      })}
    </ol>
  )
}
