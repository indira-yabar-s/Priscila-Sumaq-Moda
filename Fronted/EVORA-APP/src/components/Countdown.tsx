import { useEffect } from 'react'
import { splitTime, useCountdown } from '../hooks/useCountdown'

/** Cuenta regresiva: "2 d 14 h 05 min" (o "14:05" si falta menos de una hora). */
export default function Countdown({ target, onDone, compact = false }: {
  target: string
  onDone?: () => void
  compact?: boolean
}) {
  const left = useCountdown(target)
  const finished = left === 0

  // Avisar una sola vez cuando llega a cero (fuera del render)
  useEffect(() => {
    if (finished) onDone?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])

  if (finished) return <span>0:00</span>
  const { d, h, m, s } = splitTime(left)
  const pad = (n: number) => String(n).padStart(2, '0')
  if (compact || (d === 0 && h === 0)) {
    return <span className="tabular-nums">{pad(m + h * 60)}:{pad(s)}</span>
  }
  return (
    <span className="tabular-nums">
      {d > 0 && <>{d} d </>}
      {h} h {pad(m)} min
    </span>
  )
}
