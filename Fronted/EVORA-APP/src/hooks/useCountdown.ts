import { useEffect, useState } from 'react'

/** Milisegundos que faltan hasta `target` (se actualiza cada segundo). 0 si ya paso. */
export function useCountdown(target: string | null | undefined): number {
  const calc = () => (target ? Math.max(0, new Date(target).getTime() - Date.now()) : 0)
  const [left, setLeft] = useState(calc)
  useEffect(() => {
    setLeft(calc())
    if (!target) return
    const timer = setInterval(() => setLeft(calc()), 1000)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target])
  return left
}

/** 93784000 -> { d: 1, h: 2, m: 3, s: 4 } */
export function splitTime(ms: number) {
  const total = Math.floor(ms / 1000)
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  }
}
