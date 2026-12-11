// Iconos SVG propios (sin librerias externas). Trazo de 1.7 para que se vean bien en celular.
interface P {
  className?: string
}
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

export const BagIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><path d="M5.5 8h13l-1 12.5h-11z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>
)
export const HeartIcon = ({ className = 'h-6 w-6', filled = false }: P & { filled?: boolean }) => (
  <svg className={className} viewBox="0 0 24 24" {...base} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 20s-7.5-4.4-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.6 12 20 12 20z" />
  </svg>
)
export const HomeIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><path d="M4 11 12 4.5 20 11v8.5h-5.5v-5h-5v5H4z" /></svg>
)
export const SwipeIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><rect x="6.5" y="3" width="11" height="18" rx="2.5" /><path d="m10 10 2-2 2 2M10 14l2 2 2-2" /></svg>
)
export const GridIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg>
)
export const SearchIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>
)
export const UserIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" /></svg>
)
export const CloseIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><path d="M6 6l12 12M18 6 6 18" /></svg>
)
export const MenuIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><path d="M4 7h16M4 12h16M4 17h10" /></svg>
)
export const CheckIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base} strokeWidth={2.2}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
)
export const ChevronIcon = ({ className = 'h-5 w-5', dir = 'right' }: P & { dir?: 'right' | 'left' | 'down' | 'up' }) => {
  const r = { right: 0, down: 90, left: 180, up: 270 }[dir]
  return (
    <svg className={className} viewBox="0 0 24 24" {...base} style={{ transform: `rotate(${r}deg)` }}><path d="m9 5 7 7-7 7" /></svg>
  )
}
export const PinIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>
)
export const ClockIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
)
export const TruckIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><path d="M3 6.5h11v9H3zM14 9.5h3.8l3.2 3.2v2.8H14" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17.5" cy="17.5" r="1.8" /></svg>
)
export const StallIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><path d="M4 9 5.5 4h13L20 9M4 9h16M4 9c0 1.4 1 2.5 2.7 2.5S9.3 10.4 9.3 9c0 1.4 1.1 2.5 2.7 2.5s2.7-1.1 2.7-2.5c0 1.4 1 2.5 2.6 2.5S20 10.4 20 9M5.5 11.5V20h13v-8.5" /><path d="M10 20v-4.5h4V20" /></svg>
)
export const BoxIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><path d="m4 7.5 8-4 8 4v9l-8 4-8-4z" /><path d="m4 7.5 8 4 8-4M12 11.5v9" /></svg>
)
export const PlayIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z" /></svg>
)
export const CameraIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
)
export const FilterIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
)
export const RulerIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><rect x="2.5" y="8" width="19" height="8" rx="1.5" /><path d="M6.5 8v3M10 8v4M13.5 8v3M17 8v4" /></svg>
)
export const EyeIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" /></svg>
)
export const WhatsappIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5a9.4 9.4 0 0 0-8 14.3L2.6 21.5l4.8-1.3A9.4 9.4 0 1 0 12 2.5zm0 17.1a7.7 7.7 0 0 1-3.9-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A7.7 7.7 0 1 1 12 19.6zm4.3-5.8c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.3 6.3 0 0 1-3.1-2.7c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3z" /></svg>
)
export const TikTokIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 3h-3.2v12.2a2.7 2.7 0 1 1-2.7-2.7c.3 0 .5 0 .8.1V9.4a6 6 0 1 0 5.1 5.9V9.1a7.8 7.8 0 0 0 4.4 1.4V7.3A4.5 4.5 0 0 1 16.6 3z" /></svg>
)
export const ArrowIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
)
export const LogoutIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg className={className} viewBox="0 0 24 24" {...base}><path d="M10 5H5v14h5M14 8l4 4-4 4M18 12H9" /></svg>
)
