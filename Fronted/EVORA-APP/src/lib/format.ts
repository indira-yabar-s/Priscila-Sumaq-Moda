import type { DeliveryType, GarmentCondition, GarmentStyle, OrderStatus, PaymentMethod, PaymentStatus } from '../types'

const money = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
const moneyShort = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', maximumFractionDigits: 0 })

/** 49 -> "S/ 49.00" */
export function formatPrice(value: number): string {
  return money.format(value)
}

/** 49 -> "S/ 49" (para etiquetas cortas cuando no hay centimos) */
export function formatPriceShort(value: number): string {
  return Number.isInteger(Number(value)) ? moneyShort.format(value) : money.format(value)
}

export function formatDate(iso: string | null): string {
  if (!iso) return '-'
  return new Date(iso).toLocaleString('es-PE', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_PAYMENT: 'Apartado, falta pagar',
  PAYMENT_REVIEW: 'Pago en revisión',
  PAID: 'Pagado',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
}

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  PENDING: 'Pendiente',
  IN_REVIEW: 'En revisión',
  APPROVED: 'Aprobado',
  REJECTED: 'Rechazado',
}

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  YAPE: 'Yape',
  PLIN: 'Plin',
  TRANSFER: 'Transferencia',
  CARD: 'Tarjeta',
}

export const DELIVERY_LABEL: Record<DeliveryType, string> = {
  PICKUP: 'Recojo en el puesto',
  LIMA: 'Delivery en Lima',
  PROVINCE: 'Envío a provincia',
}

export const CONDITION_LABEL: Record<GarmentCondition, string> = {
  NEW_WITH_TAGS: 'Nueva con etiqueta',
  NEW_WITHOUT_TAGS: 'Nueva sin etiqueta',
  SELECTED: 'Americana seleccionada',
}

/** Estilos de prenda. "slug" es como aparece en la URL del catalogo (?estilo=...). */
export const STYLES: { key: GarmentStyle; slug: string; label: string; intro: string }[] = [
  { key: 'TRENDING', slug: 'tendencia', label: 'Tendencia', intro: 'Lo que se está usando ahora.' },
  { key: 'CLASSIC', slug: 'clasicos', label: 'Clásicos', intro: 'Prendas que combinan con todo y no pasan de moda.' },
]

/** "hace 5 min", "hace 2 h", "hace 3 días" */
export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.round(diff / 60000)
  if (min < 60) return `hace ${Math.max(min, 1)} min`
  const h = Math.round(min / 60)
  if (h < 24) return `hace ${h} h`
  const d = Math.round(h / 24)
  return `hace ${d} ${d === 1 ? 'día' : 'días'}`
}
