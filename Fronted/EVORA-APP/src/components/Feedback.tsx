import type { ReactNode } from 'react'

export function Spinner({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-tinta-suave" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-arena border-t-oliva" />
      {label}
    </div>
  )
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-lg border border-terracota/30 bg-terracota-claro/60 p-5 text-[15px]" role="alert">
      <p>{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-sm mt-3 border border-tinta/20 bg-white">
          Intentar de nuevo
        </button>
      )}
    </div>
  )
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-arena px-6 py-12 text-center">
      <p className="font-display text-2xl">{title}</p>
      {children && <div className="mt-3 text-tinta-suave">{children}</div>}
    </div>
  )
}
