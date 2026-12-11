import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { CameraIcon, CloseIcon, LogoutIcon, MenuIcon } from '../../components/Icons'
import { adminSession } from '../../lib/auth'

const LINKS = [
  { to: '/admin', label: 'Resumen', end: true },
  { to: '/admin/pedidos', label: 'Pedidos' },
  { to: '/admin/prendas', label: 'Prendas' },
  { to: '/admin/ingresos', label: 'Ingresos' },
  { to: '/admin/en-vivo', label: 'En vivo' },
  { to: '/admin/envios', label: 'Envíos' },
  { to: '/admin/categorias', label: 'Categorías' },
  { to: '/admin/reclamos', label: 'Reclamos' },
]

/** Panel: menu lateral en computadora, menu desplegable + boton de carga rapida en celular. */
export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  useEffect(() => { setMenuOpen(false) }, [pathname])

  const logout = () => {
    adminSession.clear()
    navigate('/admin/login', { replace: true })
  }

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `block rounded-xl px-4 py-2.5 text-[15px] ${isActive ? 'bg-oliva text-algodon font-semibold' : 'text-tinta hover:bg-salvia'}`

  const nav = (
    <nav className="space-y-1" aria-label="Panel">
      {LINKS.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>{l.label}</NavLink>)}
    </nav>
  )

  return (
    <div className="min-h-screen bg-algodon md:flex">
      <aside className="hidden w-60 shrink-0 border-r border-arena bg-white p-5 md:block">
        <Link to="/admin" aria-label="Priscila Sumaq Moda"><img src="/marca/logo-horizontal.png" alt="Priscila Sumaq Moda" className="h-11 w-auto" /></Link>
        <p className="mb-6 text-[13px] text-tinta-suave">Panel de la tienda</p>
        <Link to="/admin/prendas/nueva" className="btn-primary mb-6 w-full"><CameraIcon className="h-5 w-5" /> Cargar prenda</Link>
        {nav}
        <div className="mt-8 space-y-2 border-t border-arena pt-5 text-[14px]">
          <Link to="/" className="block text-tinta-suave hover:text-tinta">Ver la tienda</Link>
          <button onClick={logout} className="inline-flex items-center gap-2 text-tinta-suave hover:text-tinta"><LogoutIcon className="h-4 w-4" /> Salir</button>
        </div>
      </aside>

      {/* Celular */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-arena bg-white px-4 md:hidden">
        <button onClick={() => setMenuOpen(true)} className="inline-flex h-11 w-11 items-center justify-center" aria-label="Menú"><MenuIcon /></button>
        <Link to="/admin" aria-label="Priscila Sumaq Moda"><img src="/marca/logo-horizontal.png" alt="Priscila Sumaq Moda" className="h-9 w-auto" /></Link>
        <Link to="/admin/prendas/nueva" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-oliva text-algodon" aria-label="Cargar prenda">
          <CameraIcon className="h-5 w-5" />
        </Link>
      </header>
      {menuOpen && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true">
          <button className="absolute inset-0 bg-tinta/40" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú" />
          <div className="absolute inset-y-0 left-0 w-72 bg-white p-5">
            <button onClick={() => setMenuOpen(false)} className="mb-4 inline-flex h-11 w-11 items-center justify-center" aria-label="Cerrar"><CloseIcon /></button>
            {nav}
            <div className="mt-6 space-y-3 border-t border-arena pt-5 text-[15px]">
              <Link to="/" className="block">Ver la tienda</Link>
              <button onClick={logout} className="inline-flex items-center gap-2"><LogoutIcon className="h-4 w-4" /> Salir</button>
            </div>
          </div>
        </div>
      )}

      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
        <Outlet />
      </main>
    </div>
  )
}
