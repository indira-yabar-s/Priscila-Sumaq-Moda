import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'

export default function NotFoundPage() {
  usePageTitle('Página no encontrada')
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="font-display text-[40px] font-semibold">Esta página no existe</h1>
      <p className="mt-3 text-tinta-suave">Puede que la prenda ya no esté publicada o que el enlace esté incompleto.</p>
      <Link to="/descubrir" className="btn-primary mt-7">Ver prendas disponibles</Link>
    </div>
  )
}
