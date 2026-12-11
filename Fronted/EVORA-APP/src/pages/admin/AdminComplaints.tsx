import { useCallback, useEffect, useState } from 'react'
import { adminApi } from '../../api/admin'
import { getApiError } from '../../api/client'
import type { Complaint, PageResponse } from '../../types'
import { formatDate, formatPrice } from '../../lib/format'
import Pagination from '../../components/Pagination'
import { Empty, ErrorBox, Spinner } from '../../components/Feedback'

export default function AdminComplaints() {
  const [page, setPage] = useState(1)
  const [data, setData] = useState<PageResponse<Complaint> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await adminApi.complaints(page))
    } catch (err) {
      setError(getApiError(err).message)
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div>
      <h1 className="mb-2 font-display text-3xl">Libro de Reclamaciones</h1>
      <p className="mb-6 text-sm text-tinta-suave">Responde cada hoja dentro del plazo legal.</p>
      {loading && <Spinner />}
      {error && <ErrorBox message={error} onRetry={load} />}
      {!loading && !error && data && (data.items.length === 0 ? (
        <Empty title="No hay reclamos registrados" />
      ) : (
        <>
          <div className="space-y-4">
            {data.items.map((c) => <ComplaintCard key={c.id} complaint={c} onAnswered={load} />)}
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </>
      ))}
    </div>
  )
}

function ComplaintCard({ complaint: c, onAnswered }: { complaint: Complaint; onAnswered: () => void }) {
  const [response, setResponse] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const send = async () => {
    if (!response.trim()) return
    setSending(true)
    setError('')
    try {
      await adminApi.answerComplaint(c.id, response.trim())
      onAnswered()
    } catch (err) {
      setError(getApiError(err).message)
    } finally {
      setSending(false)
    }
  }

  return (
    <details className="panel" open={c.status === 'OPEN'}>
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2">
        <span className="font-semibold tracking-wider">{c.code} · {c.type === 'RECLAMO' ? 'Reclamo' : 'Queja'}</span>
        <span className={`btn-small ${c.status === 'OPEN' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
          {c.status === 'OPEN' ? 'Por responder' : 'Respondido'} · {formatDate(c.createdAt)}
        </span>
      </summary>
      <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
        <p><strong>{c.consumerName}</strong> · {c.documentType} {c.documentNumber}</p>
        <p>{c.email}{c.phone && ` · ${c.phone}`}</p>
        <p>Producto: {c.itemDescription}{c.orderCode && ` (pedido ${c.orderCode})`}</p>
        {c.amount != null && <p>Monto: {formatPrice(c.amount)}</p>}
      </div>
      <p className="mt-3 text-sm"><strong>Detalle:</strong> {c.detail}</p>
      <p className="mt-1 text-sm"><strong>Solicita:</strong> {c.consumerRequest}</p>
      {c.status === 'ANSWERED' ? (
        <p className="mt-3 rounded-lg bg-salvia p-3 text-sm"><strong>Respuesta ({formatDate(c.answeredAt)}):</strong> {c.response}</p>
      ) : (
        <div className="mt-4 space-y-2">
          <textarea className="input min-h-24" placeholder="Escribe la respuesta al consumidor" value={response} onChange={(e) => setResponse(e.target.value)} />
          {error && <p className="text-sm text-terracota">{error}</p>}
          <button onClick={send} disabled={sending || !response.trim()} className="btn-primary">{sending ? 'Enviando...' : 'Responder'}</button>
        </div>
      )}
    </details>
  )
}
