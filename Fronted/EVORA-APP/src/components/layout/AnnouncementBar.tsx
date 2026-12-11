import { useEffect, useState } from 'react'
import { STORE } from '../../config/store'

/** Una linea discreta arriba, que cambia cada 5 segundos. */
export default function AnnouncementBar() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % STORE.announcements.length), 5000)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="border-b border-arena px-4 py-2 text-center text-[12.5px] text-tinta-suave" aria-live="polite">
      {STORE.announcements[i]}
    </div>
  )
}
