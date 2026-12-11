import { NavLink } from 'react-router-dom'
import { useBag } from '../../context/BagContext'
import { useCustomer } from '../../context/CustomerContext'
import { BagIcon, GridIcon, HeartIcon, HomeIcon, SwipeIcon } from '../Icons'

/** Barra inferior en celular: lo que mas se usa siempre a un toque del pulgar. */
export default function BottomTabs() {
  const { count, open } = useBag()
  const { favorites } = useCustomer()
  const cls = ({ isActive }: { isActive: boolean }) =>
    `flex flex-1 flex-col items-center gap-0.5 pt-2 text-[11.5px] ${isActive ? 'text-oliva font-semibold' : 'text-tinta-suave'}`

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-arena bg-algodon/95 pb-[max(env(safe-area-inset-bottom),6px)] backdrop-blur md:hidden"
      aria-label="Navegación inferior"
    >
      <NavLink to="/" end className={cls}><HomeIcon className="h-6 w-6" />Inicio</NavLink>
      <NavLink to="/descubrir" className={cls}><SwipeIcon className="h-6 w-6" />Descubrir</NavLink>
      <NavLink to="/catalogo" className={cls}><GridIcon className="h-6 w-6" />Catálogo</NavLink>
      <NavLink to="/favoritos" className={cls}>
        <span className="relative">
          <HeartIcon className="h-6 w-6" />
          {favorites.length > 0 && <Badge n={favorites.length} />}
        </span>
        Favoritos
      </NavLink>
      <button onClick={open} className="flex flex-1 flex-col items-center gap-0.5 pt-2 text-[11.5px] text-tinta-suave">
        <span className="relative">
          <BagIcon className="h-6 w-6" />
          {count > 0 && <Badge n={count} />}
        </span>
        Bolsa
      </button>
    </nav>
  )
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute -right-2.5 -top-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-terracota px-1 text-[10.5px] font-bold text-white">
      {n}
    </span>
  )
}
