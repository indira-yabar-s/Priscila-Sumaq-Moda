import { Link } from 'react-router-dom'
import { Empty } from '../components/Feedback'
import { ProductGrid } from '../components/ProductGrid'
import { useCustomer } from '../context/CustomerContext'
import { usePageTitle } from '../hooks/usePageTitle'

export default function FavoritesPage() {
  usePageTitle('Favoritos')
  const { favorites, session } = useCustomer()
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-8">
      <h1 className="font-display text-[40px] font-semibold">Favoritos</h1>
      <p className="mt-1 text-tinta-suave">
        {session
          ? 'Guardados en tu cuenta.'
          : <>Guardados en este celular. <Link to="/cuenta" className="text-oliva underline underline-offset-4">Crea una cuenta</Link> para no perderlos.</>}
      </p>
      <div className="mt-8">
        {favorites.length === 0 ? (
          <Empty title="Aún no guardas prendas">
            <p>Toca el corazón en una prenda para guardarla. Recuerda: son únicas, la que te guste puede irse rápido.</p>
            <Link to="/descubrir" className="btn-primary mt-5">Descubrir prendas</Link>
          </Empty>
        ) : (
          <ProductGrid products={favorites} />
        )}
      </div>
    </div>
  )
}
