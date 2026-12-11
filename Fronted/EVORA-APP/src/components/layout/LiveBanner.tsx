import { Link } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import { ArrowIcon } from '../Icons'

/** Aparece en toda la tienda solo mientras tus tíos están en vivo en TikTok. */
export default function LiveBanner() {
  const { info } = useStore()
  if (!info?.liveActive) return null
  return (
    <Link to="/en-vivo" className="flex items-center justify-center gap-3 bg-oliva px-4 py-2.5 text-[15px] text-algodon">
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-salvia opacity-75" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-salvia" />
      </span>
      <span>
        <strong className="font-semibold">Estamos en vivo</strong>
        <span className="hidden sm:inline">: {info.liveTitle || 'mira las prendas del live y apártalas aquí'}</span>
      </span>
      <ArrowIcon className="h-4 w-4" />
    </Link>
  )
}
