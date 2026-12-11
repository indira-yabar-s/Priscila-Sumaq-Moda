import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import ShopLayout from './components/layout/ShopLayout'
import AccountPage from './pages/AccountPage'
import CatalogPage from './pages/CatalogPage'
import CheckoutPage from './pages/CheckoutPage'
import ComplaintPage from './pages/ComplaintPage'
import DiscoverPage from './pages/DiscoverPage'
import FavoritesPage from './pages/FavoritesPage'
import HomePage from './pages/HomePage'
import LivePage from './pages/LivePage'
import NewArrivalsPage from './pages/NewArrivalsPage'
import NotFoundPage from './pages/NotFoundPage'
import OrderPage from './pages/OrderPage'
import ProductPage from './pages/ProductPage'
import TrackPage from './pages/TrackPage'
import VisitPage from './pages/VisitPage'
import AdminCategories from './pages/admin/AdminCategories'
import AdminComplaints from './pages/admin/AdminComplaints'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminDrops from './pages/admin/AdminDrops'
import AdminLayout from './pages/admin/AdminLayout'
import AdminLive from './pages/admin/AdminLive'
import AdminLogin from './pages/admin/AdminLogin'
import AdminOrderDetail from './pages/admin/AdminOrderDetail'
import AdminOrders from './pages/admin/AdminOrders'
import AdminProductForm from './pages/admin/AdminProductForm'
import AdminProducts from './pages/admin/AdminProducts'
import AdminShipping from './pages/admin/AdminShipping'

export default function App() {
  return (
    <Routes>
      {/* Tienda */}
      <Route element={<ShopLayout />}>
        <Route index element={<HomePage />} />
        <Route path="catalogo" element={<CatalogPage />} />
        <Route path="catalogo/:category" element={<CatalogPage />} />
        <Route path="prenda/:slug" element={<ProductPage />} />
        <Route path="nuevo-ingreso" element={<NewArrivalsPage />} />
        <Route path="en-vivo" element={<LivePage />} />
        <Route path="favoritos" element={<FavoritesPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="pedido/:code" element={<OrderPage />} />
        <Route path="rastrear" element={<TrackPage />} />
        <Route path="cuenta" element={<AccountPage />} />
        <Route path="visitanos" element={<VisitPage />} />
        <Route path="libro-de-reclamaciones" element={<ComplaintPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      {/* Descubrir va a pantalla completa (sin header ni footer) */}
      <Route path="descubrir" element={<DiscoverPage />} />

      {/* Panel */}
      <Route path="admin/login" element={<AdminLogin />} />
      <Route path="admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="pedidos" element={<AdminOrders />} />
        <Route path="pedidos/:id" element={<AdminOrderDetail />} />
        <Route path="prendas" element={<AdminProducts />} />
        <Route path="prendas/nueva" element={<AdminProductForm />} />
        <Route path="prendas/:id" element={<AdminProductForm />} />
        <Route path="ingresos" element={<AdminDrops />} />
        <Route path="en-vivo" element={<AdminLive />} />
        <Route path="envios" element={<AdminShipping />} />
        <Route path="categorias" element={<AdminCategories />} />
        <Route path="reclamos" element={<AdminComplaints />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  )
}
