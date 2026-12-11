import { useEffect, useState } from 'react'
import { adminApi } from '../../api/admin'
import { getApiError } from '../../api/client'
import { ErrorBox, Spinner } from '../../components/Feedback'
import type { ShippingZone } from '../../types'

type ZoneDraft = Omit<ShippingZone, 'id'> & { id?: number }

/** Envio gratis desde X soles + zonas de delivery con su precio. */
export default function AdminShipping() {
  const [freeFrom, setFreeFrom] = useState('')
  const [zones, setZones] = useState<ZoneDraft[] | null>(null)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    adminApi.settings().then((s) => setFreeFrom(s.freeShippingFrom ? String(Number(s.freeShippingFrom)) : '')).catch(() => {})
    adminApi.zones().then(setZones).catch((e) => setError(getApiError(e).message))
  }, [])

  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(''), 2500) }

  const saveFree = async () => {
    try {
      await adminApi.updateSettings(freeFrom.trim() ? Number(freeFrom) : null)
      flash('Monto de envío gratis guardado')
    } catch (e) { setError(getApiError(e).message) }
  }

  const saveZone = async (z: ZoneDraft, i: number) => {
    const data = { name: z.name, price: Number(z.price), districts: z.districts, sortOrder: z.sortOrder, active: z.active }
    try {
      const saved = z.id ? await adminApi.updateZone(z.id, data) : await adminApi.createZone(data)
      setZones((list) => list && list.map((x, j) => (j === i ? saved : x)))
      flash(`Zona "${saved.name}" guardada`)
    } catch (e) { setError(getApiError(e).message) }
  }

  const edit = (i: number, patch: Partial<ZoneDraft>) => setZones((list) => list && list.map((x, j) => (j === i ? { ...x, ...patch } : x)))

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-display text-[34px] font-semibold">Envíos</h1>
      {error && <ErrorBox message={error} />}
      {msg && <p className="rounded-xl bg-salvia p-3 text-oliva" role="status">{msg}</p>}

      <section className="panel">
        <h2 className="font-semibold">Delivery gratis en Lima desde</h2>
        <p className="text-[14px] text-tinta-suave">Déjalo vacío si el delivery nunca es gratis.</p>
        <div className="mt-3 flex gap-2">
          <span className="inline-flex items-center px-2 text-tinta-suave">S/</span>
          <input className="input max-w-40" inputMode="decimal" value={freeFrom} onChange={(e) => setFreeFrom(e.target.value)} />
          <button onClick={saveFree} className="btn-primary">Guardar</button>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[24px] font-semibold">Zonas de Lima</h2>
          <button onClick={() => setZones((l) => [...(l ?? []), { name: '', price: 10, districts: '', sortOrder: (l?.length ?? 0) + 1, active: true }])} className="btn-sm border border-arena bg-white">Agregar zona</button>
        </div>
        {!zones && !error && <Spinner />}
        <div className="mt-3 space-y-3">
          {zones?.map((z, i) => (
            <div key={z.id ?? `new-${i}`} className="panel grid gap-3 sm:grid-cols-[1fr_110px]">
              <input className="input" value={z.name} onChange={(e) => edit(i, { name: e.target.value })} placeholder="Nombre de la zona" aria-label="Nombre de la zona" />
              <input className="input" inputMode="decimal" value={z.price} onChange={(e) => edit(i, { price: e.target.value as unknown as number })} aria-label="Precio" />
              <input className="input sm:col-span-2" value={z.districts ?? ''} onChange={(e) => edit(i, { districts: e.target.value })} placeholder="Distritos, separados por coma" aria-label="Distritos" />
              <div className="flex items-center justify-between sm:col-span-2">
                <label className="flex items-center gap-2 text-[15px]">
                  <input type="checkbox" checked={z.active} onChange={(e) => edit(i, { active: e.target.checked })} className="h-5 w-5 accent-oliva" /> Activa
                </label>
                <button onClick={() => saveZone(z, i)} className="btn-sm bg-oliva text-algodon">Guardar zona</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
