import { useEffect, useState, type FormEvent } from 'react'
import { adminApi } from '../../api/admin'
import { getApiError } from '../../api/client'
import { ErrorBox, Spinner } from '../../components/Feedback'
import FormField from '../../components/FormField'
import { formatDate } from '../../lib/format'
import type { Drop } from '../../types'

/** datetime-local usa la hora del celular: "2026-12-12T18:00" <-> ISO */
const toLocalInput = (iso: string) => {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** Ingresos: lotes de prendas que se publican solos en una fecha (con cuenta regresiva en la tienda). */
export default function AdminDrops() {
  const [drops, setDrops] = useState<Drop[] | null>(null)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<Drop | 'new' | null>(null)

  const load = () => adminApi.drops().then(setDrops).catch((e) => setError(getApiError(e).message))
  useEffect(() => { load() }, [])

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-[34px] font-semibold">Ingresos</h1>
        <button onClick={() => setEditing('new')} className="btn-primary">Nuevo ingreso</button>
      </div>
      <p className="mt-1 text-tinta-suave">Carga las prendas antes y elige el ingreso: aparecen todas juntas en la fecha y hora indicadas.</p>

      {editing && <DropForm drop={editing === 'new' ? null : editing} onDone={() => { setEditing(null); load() }} />}

      <div className="mt-6 space-y-2">
        {error && <ErrorBox message={error} />}
        {!drops && !error && <Spinner />}
        {drops?.map((d) => (
          <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-arena bg-white p-4">
            <div>
              <p className="font-semibold">{d.title}</p>
              <p className="text-[14px] text-tinta-suave">
                {d.released ? 'Publicado' : 'Se publica'} el {formatDate(d.releaseAt)}. {d.totalProducts} prendas, {d.soldProducts} vendidas.
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditing(d)} className="btn-sm bg-salvia">Editar</button>
              {d.totalProducts === 0 && (
                <button onClick={async () => { if (confirm('¿Borrar este ingreso vacío?')) { await adminApi.deleteDrop(d.id).catch(() => {}); load() } }} className="btn-sm text-terracota">Borrar</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function DropForm({ drop, onDone }: { drop: Drop | null; onDone: () => void }) {
  const [title, setTitle] = useState(drop?.title ?? 'Ingreso del viernes')
  const [description, setDescription] = useState(drop?.description ?? '')
  const [releaseAt, setReleaseAt] = useState(drop ? toLocalInput(drop.releaseAt) : '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !releaseAt) { setError('Completa título y fecha'); return }
    setSaving(true)
    const data = { title: title.trim(), description: description.trim() || undefined, releaseAt: new Date(releaseAt).toISOString() }
    try {
      if (drop) await adminApi.updateDrop(drop.id, data)
      else await adminApi.createDrop(data)
      onDone()
    } catch (err) {
      setError(getApiError(err).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="panel mt-6 space-y-4">
      <h2 className="font-semibold">{drop ? 'Editar ingreso' : 'Nuevo ingreso'}</h2>
      <FormField label="Título" htmlFor="d-title"><input id="d-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></FormField>
      <FormField label="Fecha y hora de publicación" htmlFor="d-date"><input id="d-date" type="datetime-local" className="input" value={releaseAt} onChange={(e) => setReleaseAt(e.target.value)} /></FormField>
      <FormField label="Descripción (opcional)" htmlFor="d-desc" hint="Se ve junto a la cuenta regresiva: “Llegan vestidos de verano y casacas”">
        <input id="d-desc" className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
      </FormField>
      {error && <p className="text-terracota">{error}</p>}
      <div className="flex gap-2">
        <button disabled={saving} className="btn-primary">{saving ? 'Guardando…' : 'Guardar'}</button>
        <button type="button" onClick={onDone} className="btn-outline">Cancelar</button>
      </div>
    </form>
  )
}
