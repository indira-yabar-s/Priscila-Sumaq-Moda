import { useRef, useState } from 'react'
import Media from './Media'

/**
 * Fotos de una prenda que se deslizan a los lados (otro ángulo, otra pose).
 * Usa scroll con "snap" del navegador: funciona con el dedo y con el trackpad.
 */
export default function SwipeGallery({ urls, alt, className = '', eager = false, dotsClassName = 'bottom-3' }: {
  urls: string[]
  alt: string
  className?: string
  eager?: boolean
  dotsClassName?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  const onScroll = () => {
    const el = ref.current
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }

  const goTo = (i: number) => {
    const el = ref.current
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
  }

  return (
    <div className={className}>
      <div className="relative h-full w-full">
      <div ref={ref} onScroll={onScroll} className="no-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto">
        {urls.map((url, i) => (
          <div key={url + i} className="h-full w-full shrink-0 snap-center">
            <Media url={url} alt={i === 0 ? alt : `${alt}, foto ${i + 1}`} eager={eager && i === 0} className="h-full w-full object-cover" />
          </div>
        ))}
      </div>
      {urls.length > 1 && (
        <div className={`absolute inset-x-0 flex justify-center gap-1.5 ${dotsClassName}`}>
          {urls.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`h-1.5 rounded-full transition-all ${i === index ? 'w-5 bg-white' : 'w-1.5 bg-white/60'}`}
              aria-label={`Ver foto ${i + 1} de ${urls.length}`}
            />
          ))}
        </div>
      )}
      </div>
    </div>
  )
}
