import { Link } from 'react-router-dom'
import { STORE, whatsappLink } from '../../config/store'
import { ClockIcon, PinIcon, TikTokIcon, WhatsappIcon } from '../Icons'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-arena pb-24 pt-12 md:pb-12">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <img src="/marca/logo.png" alt="Priscila Sumaq Moda" className="h-28 w-auto" loading="lazy" />
          <p className="mt-3 max-w-xs text-tinta-suave">{STORE.tagline}. De cada modelo llega una sola pieza.</p>
          <div className="mt-6 space-y-2 text-[15px] text-tinta-suave">
            <p className="flex gap-2"><PinIcon className="mt-0.5 h-5 w-5 shrink-0" />{STORE.stall.address}</p>
            <p className="flex gap-2"><ClockIcon className="mt-0.5 h-5 w-5 shrink-0" />{STORE.stall.hours}</p>
          </div>
        </div>
        <div>
          <p className="font-semibold text-oliva">Comprar</p>
          <ul className="mt-3 space-y-2 text-[15px] text-tinta-suave">
            <li><Link to="/nuevo-ingreso" className="hover:text-oliva">Nuevo ingreso</Link></li>
            <li><Link to="/catalogo" className="hover:text-oliva">Catálogo</Link></li>
            <li><Link to="/descubrir" className="hover:text-oliva">Descubrir</Link></li>
            <li><Link to="/rastrear" className="hover:text-oliva">Ver mi pedido</Link></li>
            <li><Link to="/visitanos" className="hover:text-oliva">Visítanos y envíos</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-oliva">Ayuda</p>
          <ul className="mt-3 space-y-2 text-[15px] text-tinta-suave">
            <li>
              <a href={whatsappLink('Hola, tengo una consulta sobre una prenda')} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-oliva">
                <WhatsappIcon /> Consultas por WhatsApp
              </a>
            </li>
            {STORE.tiktok && (<li>
              <a href={STORE.tiktok} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-oliva">
                <TikTokIcon /> Lives en TikTok
              </a>
            </li>)}
            <li><Link to="/cuenta" className="hover:text-oliva">Mi cuenta</Link></li>
            <li>
              <Link to="/libro-de-reclamaciones" className="inline-flex items-center gap-2 hover:text-oliva">
                <span aria-hidden className="inline-block h-4 w-3 rounded-[2px] border border-tinta-suave" /> Libro de Reclamaciones
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-6xl px-4 text-[13px] text-tinta-suave">
        © {new Date().getFullYear()} {STORE.name}. Precios en soles.
      </p>
    </footer>
  )
}
