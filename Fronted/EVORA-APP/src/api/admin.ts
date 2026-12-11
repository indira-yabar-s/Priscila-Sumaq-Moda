import { api } from './client'
import type {
  AuthResponse, Category, Complaint, Dashboard, Drop, Live, MediaResponse, Order, OrderStatus,
  PageResponse, Product, ProductRequest, ProductStatus, ShippingZone, StoreInfo,
} from '../types'

export const adminApi = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }).then((r) => r.data),

  dashboard: () => api.get<Dashboard>('/admin/dashboard').then((r) => r.data),

  // Prendas
  products: (params: { status?: ProductStatus; q?: string; page?: number; size?: number }) =>
    api.get<PageResponse<Product>>('/admin/products', { params }).then((r) => r.data),
  product: (id: number) => api.get<Product>(`/admin/products/${id}`).then((r) => r.data),
  createProduct: (req: ProductRequest) => api.post<Product>('/admin/products', req).then((r) => r.data),
  updateProduct: (id: number, req: ProductRequest) => api.put<Product>(`/admin/products/${id}`, req).then((r) => r.data),
  setProductStatus: (id: number, status: ProductStatus) =>
    api.patch<Product>(`/admin/products/${id}/status`, { status }).then((r) => r.data),
  setProductLive: (id: number, inLive: boolean) =>
    api.patch<Product>(`/admin/products/${id}/live`, { inLive }).then((r) => r.data),

  upload: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post<MediaResponse>('/admin/media', form).then((r) => r.data)
  },

  // Pedidos
  orders: (status: OrderStatus | undefined, page: number) =>
    api.get<PageResponse<Order>>('/admin/orders', { params: { status, page, size: 15 } }).then((r) => r.data),
  order: (id: number) => api.get<Order>(`/admin/orders/${id}`).then((r) => r.data),
  approvePayment: (id: number) => api.patch<Order>(`/admin/orders/${id}/payment/approve`).then((r) => r.data),
  rejectPayment: (id: number, reason: string) =>
    api.patch<Order>(`/admin/orders/${id}/payment/reject`, { reason }).then((r) => r.data),
  updateOrderStatus: (id: number, status: OrderStatus) =>
    api.patch<Order>(`/admin/orders/${id}/status`, { status }).then((r) => r.data),

  // Ingresos
  drops: () => api.get<Drop[]>('/admin/drops').then((r) => r.data),
  createDrop: (data: { title: string; description?: string; releaseAt: string }) =>
    api.post<Drop>('/admin/drops', data).then((r) => r.data),
  updateDrop: (id: number, data: { title: string; description?: string; releaseAt: string }) =>
    api.put<Drop>(`/admin/drops/${id}`, data).then((r) => r.data),
  deleteDrop: (id: number) => api.delete(`/admin/drops/${id}`),

  // Envios y ajustes
  zones: () => api.get<ShippingZone[]>('/admin/shipping-zones').then((r) => r.data),
  createZone: (data: Omit<ShippingZone, 'id'>) => api.post<ShippingZone>('/admin/shipping-zones', data).then((r) => r.data),
  updateZone: (id: number, data: Omit<ShippingZone, 'id'>) =>
    api.put<ShippingZone>(`/admin/shipping-zones/${id}`, data).then((r) => r.data),
  settings: () => api.get<StoreInfo>('/admin/store/settings').then((r) => r.data),
  updateSettings: (freeShippingFrom: number | null) =>
    api.put<StoreInfo>('/admin/store/settings', { freeShippingFrom }).then((r) => r.data),

  // En vivo
  live: () => api.get<Live>('/admin/store/live').then((r) => r.data),
  setLive: (active: boolean, url: string, title: string) =>
    api.put<Live>('/admin/store/live', { active, url, title }).then((r) => r.data),

  // Categorias
  categories: () => api.get<Category[]>('/admin/categories').then((r) => r.data),
  createCategory: (data: unknown) => api.post<Category>('/admin/categories', data).then((r) => r.data),
  updateCategory: (id: number, data: unknown) => api.put<Category>(`/admin/categories/${id}`, data).then((r) => r.data),

  // Reclamos
  complaints: (page: number) =>
    api.get<PageResponse<Complaint>>('/admin/complaints', { params: { page, size: 10 } }).then((r) => r.data),
  answerComplaint: (id: number, response: string) =>
    api.patch<Complaint>(`/admin/complaints/${id}/answer`, { response }).then((r) => r.data),
}
