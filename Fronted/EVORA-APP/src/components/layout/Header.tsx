import { useState, type FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useBag } from '../../context/BagContext'
import { useCustomer } from '../../context/CustomerContext'
import { useStore } from '../../context/StoreContext'
import { BagIcon, CloseIcon, HeartIcon, SearchIcon, UserIcon } from '../Icons'

export default function Header() {
  const { count, open } = useBag()
  const { favorites } = useCustomer()
  const { mainCategories, info } = useStore()
  const [searching, setSearching] = useState(false)
  const [q, setQ] = useState('')
  const navigate = useNavigate()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSearching(false)
    navigate(`/catalogo?q=${encodeURIComponent(q.trim())}`)
  }

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-[14.5px] transition ${isActive ? 'text-oliva font-semibold' : 'text-tinta-suave hover:text-oliva'}`

  return (
    <header className="sticky top-0 z-30 border-b border-arena bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Link to="/" className="shrink-0" aria-label="Priscila Sumaq Moda, inicio">
          <img src="/marca/logo-horizontal.png" alt="Priscila Sumaq Moda" className="h-11 w-auto sm:h-12" />
        </Link>

        <nav className="hidden flex-1 items-center gap-6 md:flex" aria-label="Principal">
          <NavLink to="/nuevo-ingreso" className={navClass}>Nuevo ingreso</NavLink>
          {mainCategories.map((c) => (
            <NavLink key={c.id} to={`/catalogo/${c.slug}`} className={navClass}>{c.name}</NavLink>
          ))}
          <NavLink to="/descubrir" className={navClass}>Descubrir</NavLink>
          {info?.liveActive && (
            <NavLink to="/en-vivo" className={({ isActive }) => `${navClass({ isActive })} inline-flex items-center gap-1.5`}>
              <span className="h-2 w-2 rounded-full bg-terracota" /> En vivo
            </NavLink>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <button onClick={() => setSearching(true)} className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-salvia" aria-label="Buscar">
            <SearchIcon className="h-[22px] w-[22px]" />
          </button>
          <Link to="/favoritos" className="relative hidden h-11 w-11 items-center justify-center rounded-full hover:bg-salvia md:inline-flex" aria-label="Favoritos">
            <HeartIcon className="h-[22px] w-[22px]" />
            {favorites.length > 0 && <Dot n={favorites.length} />}
          </Link>
          <Link to="/cuenta" className="hidden h-11 w-11 items-center justify-center rounded-full hover:bg-salvia md:inline-flex" aria-label="Mi cuenta">
            <UserIcon className="h-[22px] w-[22px]" />
          </Link>
          <button onClick={open} className="relative inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-salvia" aria-label={`Bolsa, ${count} prendas`}>
            <BagIcon className="h-[22px] w-[22px]" />
            {count > 0 && <Dot n={count} />}
          </button>
        </div>
      </div>

      {searching && (
        <form onSubmit={submit} className="absolute inset-x-0 top-0 z-40 flex h-16 items-center gap-2 border-b border-arena bg-algodon px-4">
          <SearchIcon className="h-5 w-5 text-tinta-suave" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Busca: vestido, blusa, body…"
            className="h-12 flex-1 bg-transparent text-[17px] outline-none"
            aria-label="Buscar prendas"
            enterKeyHint="search"
          />
          <button type="button" onClick={() => setSearching(false)} className="inline-flex h-11 w-11 items-center justify-center" aria-label="Cerrar búsqueda">
            <CloseIcon />
          </button>
        </form>
      )}
    </header>
  )
}

function Dot({ n }: { n: number }) {
  return (
    <span className="absolute right-0.5 top-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-terracota px-1 text-[11px] font-bold text-white">
      {n}
    </span>
  )
}
