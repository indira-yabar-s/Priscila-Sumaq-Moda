import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import AnnouncementBar from './AnnouncementBar'
import BagDrawer from './BagDrawer'
import BottomTabs from './BottomTabs'
import Footer from './Footer'
import Header from './Header'
import LiveBanner from './LiveBanner'

export default function ShopLayout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname]) // cada pagina nueva empieza arriba

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Saltar al contenido
      </a>
      <AnnouncementBar />
      <LiveBanner />
      <Header />
      <main id="contenido" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <BottomTabs />
      <BagDrawer />
    </div>
  )
}
