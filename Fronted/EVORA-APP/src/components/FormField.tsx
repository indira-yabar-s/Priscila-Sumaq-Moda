import type { ReactNode } from 'react'

export default function FormField({ label, error, hint, children, htmlFor }: {
  label: string
  error?: string
  hint?: string
  htmlFor?: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[15px] font-medium">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-sm text-tinta-suave">{hint}</p>}
      {error && <p className="mt-1 text-sm text-terracota">{error}</p>}
    </div>
  )
}
