/** Etiqueta pequeña sobre la foto: "Vendida" o "Apartada". */
export default function Stamp({ label, tone = 'terracota', className = '' }: {
  label: string
  tone?: 'terracota' | 'oliva'
  className?: string
}) {
  const color = tone === 'terracota' ? 'bg-white text-terracota' : 'bg-white text-oliva'
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-[12.5px] font-bold ${color} ${className}`}>
      {label}
    </span>
  )
}
