import { ChevronIcon } from './Icons'

export default function Pagination({ page, totalPages, onChange }: {
  page: number
  totalPages: number
  onChange: (page: number) => void
}) {
  if (totalPages <= 1) return null
  return (
    <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Paginación">
      <button className="btn-sm border border-arena bg-white" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronIcon dir="left" className="h-4 w-4" /> Anterior
      </button>
      <span className="text-[15px] text-tinta-suave">Página {page} de {totalPages}</span>
      <button className="btn-sm border border-arena bg-white" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Siguiente <ChevronIcon className="h-4 w-4" />
      </button>
    </nav>
  )
}
