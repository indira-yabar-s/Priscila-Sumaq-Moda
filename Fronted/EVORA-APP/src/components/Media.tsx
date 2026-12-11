import { isVideoUrl, mediaSrc } from '../lib/media'

/** Foto o video de una prenda. Los videos se reproducen solos, sin sonido y en bucle. */
export default function Media({ url, alt, className = '', eager = false }: {
  url: string | null | undefined
  alt: string
  className?: string
  eager?: boolean
}) {
  if (isVideoUrl(url)) {
    return <video src={mediaSrc(url)} className={className} autoPlay muted loop playsInline aria-label={alt} />
  }
  return <img src={mediaSrc(url)} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} decoding="async" />
}
