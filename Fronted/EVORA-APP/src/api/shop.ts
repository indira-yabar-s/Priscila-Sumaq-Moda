import { api } from './client'
import type {
  AuthResponse, Category, CreateOrderRequest, DeliveryType, DropOverview, Live, Me, Order,
  GarmentStyle, PageResponse, Product, ProductCard, QuoteResponse, StoreInfo,
} from '../types'

export interface CatalogParams {
  category?: string
  style?: GarmentStyle
  q?: string
  size?: string
  minPrice?: number
  maxPrice?: number
  sort?: 'newest' | 'price_asc' | 'price_desc'
  includeSold?: boolean
  page?: number
  pageSize?: number
}

export const shopApi = {
  storeInfo: () => api.get<StoreInfo>('/store/info').then((r) => r.data),
  live: () => api.get<Live>('/store/live').then((r) => r.data),
  categories: () => api.get<Category[]>('/categories').then((r) => r.data),
  drops: () => api.get<DropOverview>('/drops/overview').then((r) => r.data),

  catalog: (params: CatalogParams) =>
    api.get<PageResponse<ProductCard>>('/products', { params }).then((r) => r.data),
  discover: (page: number, category?: string) =>
    api.get<PageResponse<ProductCard>>('/products/discover', { params: { page, pageSize: 8, category } }).then((r) => r.data),
  sizes: () => api.get<string[]>('/products/sizes').then((r) => r.data),
  recentlySold: (limit = 8) =>
    api.get<ProductCard[]>('/products/recently-sold', { params: { limit } }).then((r) => r.data),
  product: (slug: string) => api.get<Product>(`/products/${slug}`).then((r) => r.data),
  related: (slug: string) => api.get<ProductCard[]>(`/products/${slug}/related`).then((r) => r.data),
  registerView: (slug: string) =>
    api.post<{ viewsToday: number }>(`/products/${slug}/view`).then((r) => r.data.viewsToday),

  quote: (productIds: number[], deliveryType?: DeliveryType, zoneId?: number) =>
    api.post<QuoteResponse>('/orders/quote', { productIds, deliveryType, zoneId }).then((r) => r.data),
  createOrder: (req: CreateOrderRequest) => api.post<Order>('/orders', req).then((r) => r.data),
  track: (code: string, phone: string) =>
    api.get<Order>('/orders/track', { params: { code, phone } }).then((r) => r.data),
  submitPayment: (code: string, phone: string, operationNumber: string) =>
    api.post<Order>(`/orders/${code}/payment`, { phone, operationNumber }).then((r) => r.data),
  myOrders: () => api.get<PageResponse<Order>>('/orders/me', { params: { size: 20 } }).then((r) => r.data),

  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }).then((r) => r.data),
  register: (fullName: string, email: string, password: string, phone?: string) =>
    api.post<AuthResponse>('/auth/register', { fullName, email, password, phone: phone || undefined }).then((r) => r.data),
  me: () => api.get<Me>('/me').then((r) => r.data),
  favorites: () => api.get<ProductCard[]>('/me/favorites').then((r) => r.data),
  addFavorite: (id: number) => api.put(`/me/favorites/${id}`),
  removeFavorite: (id: number) => api.delete(`/me/favorites/${id}`),

  sendComplaint: (data: unknown) => api.post<{ code: string }>('/complaints', data).then((r) => r.data),
}
