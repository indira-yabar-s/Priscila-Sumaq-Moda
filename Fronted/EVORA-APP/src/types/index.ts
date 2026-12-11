// Tipos que coinciden con los DTO del backend (pe.evora.dto.*)

export type ProductStatus = 'AVAILABLE' | 'RESERVED' | 'SOLD'
export type GarmentCondition = 'NEW_WITH_TAGS' | 'NEW_WITHOUT_TAGS' | 'SELECTED'
export type GarmentStyle = 'TRENDING' | 'CLASSIC'
export type DeliveryType = 'PICKUP' | 'LIMA' | 'PROVINCE'
export type PaymentMethod = 'YAPE' | 'PLIN' | 'TRANSFER' | 'CARD'
export type PaymentStatus = 'PENDING' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED'
export type OrderStatus = 'PENDING_PAYMENT' | 'PAYMENT_REVIEW' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
export type ComplaintType = 'RECLAMO' | 'QUEJA'
export type ComplaintStatus = 'OPEN' | 'ANSWERED'

export interface ApiError {
  code: string
  message: string
  fields?: Record<string, string>
}

export interface PageResponse<T> {
  items: T[]
  page: number
  size: number
  totalItems: number
  totalPages: number
}

export interface Category {
  id: number
  name: string
  slug: string
  description: string | null
  imageUrl: string | null
  parentId: number | null
  parentSlug: string | null
  sortOrder: number
  active: boolean
  productCount: number
}

/** Tarjeta de prenda (listas, Descubrir, bolsa). */
export interface ProductCard {
  id: number
  slug: string
  name: string
  price: number
  size: string
  garmentCondition: GarmentCondition
  brand: string | null
  mediaUrls: string[]
  videoUrl: string | null
  status: ProductStatus
  categoryName: string | null
  categorySlug: string | null
  createdAt: string
}

/** Ficha completa. */
export interface Product extends ProductCard {
  description: string | null
  model: string | null
  chestCm: number | null
  waistCm: number | null
  lengthCm: number | null
  categoryId: number | null
  parentCategoryName: string | null
  parentCategorySlug: string | null
  dropId: number | null
  dropTitle: string | null
  inLive: boolean
  active: boolean
  viewsToday: number
  reservedCount: number
  soldAt: string | null
  style: GarmentStyle | null
  details: string | null
  detailsPhotoUrl: string | null
}

export interface Drop {
  id: number
  title: string
  description: string | null
  releaseAt: string
  released: boolean
  totalProducts: number
  soldProducts: number
}

export interface DropOverview {
  current: Drop | null
  currentProducts: ProductCard[]
  next: Drop | null
}

export interface ShippingZone {
  id: number
  name: string
  price: number
  districts: string | null
  sortOrder: number
  active: boolean
}

export interface PaymentInfo {
  yapeNumber: string
  plinNumber: string
  accountHolder: string
  bankName: string
  bankAccount: string
  bankCci: string
  cardEnabled: boolean
}

export interface StoreInfo {
  freeShippingFrom: number | null
  reservationMinutes: number
  zones: ShippingZone[]
  payment: PaymentInfo
  liveActive: boolean
  liveUrl: string | null
  liveTitle: string | null
}

export interface Live {
  active: boolean
  url: string | null
  title: string | null
  startedAt: string | null
  products: ProductCard[]
}

export interface QuoteResponse {
  subtotal: number
  shippingCost: number
  total: number
  freeShippingFrom: number | null
  missingForFreeShipping: number
  freeShippingApplied: boolean
  shippingNote: string | null
  unavailableIds: number[]
}

export interface CreateOrderRequest {
  customerName: string
  customerPhone: string
  customerEmail?: string
  deliveryType: DeliveryType
  zoneId?: number
  address?: string
  district?: string
  reference?: string
  department?: string
  province?: string
  agency?: string
  recipientDni?: string
  paymentMethod: PaymentMethod
  productIds: number[]
}

export interface OrderItem {
  productId: number
  productSlug: string
  productName: string
  size: string
  imageUrl: string | null
  price: number
}

export interface Order {
  id: number
  code: string
  status: OrderStatus
  customerName: string
  customerPhone: string
  customerEmail: string | null
  deliveryType: DeliveryType
  zoneName: string | null
  address: string | null
  district: string | null
  reference: string | null
  department: string | null
  province: string | null
  agency: string | null
  recipientDni: string | null
  items: OrderItem[]
  subtotal: number
  shippingCost: number
  total: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  operationNumber: string | null
  proofUrl: string | null
  rejectionReason: string | null
  expiresAt: string | null
  createdAt: string
}

export interface AuthResponse {
  token: string
  email: string
  fullName: string
  role: 'ADMIN' | 'CUSTOMER'
}

export interface Me {
  id: number
  fullName: string
  email: string
  phone: string | null
  role: string
}

export interface Complaint {
  id: number
  code: string
  type: ComplaintType
  status: ComplaintStatus
  consumerName: string
  documentType: string
  documentNumber: string
  email: string
  phone: string | null
  address: string | null
  orderCode: string | null
  itemDescription: string
  amount: number | null
  detail: string
  consumerRequest: string
  response: string | null
  createdAt: string
  answeredAt: string | null
}

export interface ProductMetric {
  productId: number
  slug: string
  name: string
  imageUrl: string | null
  value: number
}

export interface Dashboard {
  salesToday: number
  salesMonth: number
  paidOrdersMonth: number
  paymentsToReview: number
  activeReservations: number
  ordersToShip: number
  openComplaints: number
  inventory: { available: number; reserved: number; soldThisMonth: number }
  reservations: { total: number; converted: number; cancelled: number; conversionRate: number }
  reservedButNotSold: ProductMetric[]
  mostViewedToday: ProductMetric[]
  recentOrders: Order[]
}

export interface ProductRequest {
  name: string
  description?: string
  price: number
  size: string
  garmentCondition: GarmentCondition
  brand?: string
  model?: string
  chestCm?: number | null
  waistCm?: number | null
  lengthCm?: number | null
  mediaUrls: string[]
  videoUrl?: string
  categoryId: number
  dropId?: number | null
  active?: boolean
  style?: GarmentStyle | null
  details?: string
  detailsPhotoUrl?: string
}

export interface MediaResponse {
  id: number
  url: string
  contentType: string
  sizeBytes: number
}
