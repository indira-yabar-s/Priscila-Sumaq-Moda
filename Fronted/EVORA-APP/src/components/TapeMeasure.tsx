import { formatPriceShort } from '../lib/format'

/** Barra fina de avance hacia el delivery gratis. */
export default function TapeMeasure({ subtotal, goal }: { subtotal: number; goal: number | null }) {
  if (!goal || goal <= 0) return null
  const pct = Math.min(100, (subtotal / goal) * 100)
  const missing = Math.max(0, goal - subtotal)
  return (
    <div>
      <p className="mb-2 text-[14px]">
        {missing === 0
          ? <strong className="font-semibold text-oliva">Tu delivery en Lima es gratis</strong>
          : <>Te faltan <strong className="font-semibold">{formatPriceShort(missing)}</strong> para el delivery gratis en Lima</>}
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-arena" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(subtotal, goal)} aria-label="Avance para el delivery gratis">
        <div className="h-full rounded-full bg-oliva transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
