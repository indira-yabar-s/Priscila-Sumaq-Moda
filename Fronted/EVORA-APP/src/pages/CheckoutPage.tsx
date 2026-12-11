import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getApiError } from '../api/client'
import { shopApi } from '../api/shop'
import { Empty } from '../components/Feedback'
import FormField from '../components/FormField'
import { BoxIcon, StallIcon, TruckIcon } from '../components/Icons'
import Media from '../components/Media'
import PriceTag from '../components/PriceTag'
import TapeMeasure from '../components/TapeMeasure'
import { STORE } from '../config/store'
import { useBag } from '../context/BagContext'
import { useCustomer } from '../context/CustomerContext'
import { useStore } from '../context/StoreContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { saveJson } from '../lib/storage'
import { formatPrice, formatPriceShort } from '../lib/format'
import type { DeliveryType, PaymentMethod, QuoteResponse } from '../types'

const AGENCIES = ['Shalom', 'Olva Courier', 'Marvisur', 'Flores']
type Errors = Record<string, string>

/** Checkout en una sola pagina: entrega, datos y pago. Al confirmar se apartan las prendas. */
export default function CheckoutPage() {
  usePageTitle('Apartar prendas')
  const { items, removeMany, clear } = useBag()
  const { info } = useStore()
  const { session } = useCustomer()
  const navigate = useNavigate()

  const [delivery, setDelivery] = useState<DeliveryType>('PICKUP')
  const [zoneId, setZoneId] = useState<number | ''>('')
  const [district, setDistrict] = useState('')
  const [address, setAddress] = useState('')
  const [reference, setReference] = useState('')
  const [department, setDepartment] = useState('')
  const [province, setProvince] = useState('')
  const [agency, setAgency] = useState(AGENCIES[0])
  const [dni, setDni] = useState('')
  const [name, setName] = useState(session?.fullName ?? '')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState(session?.email ?? '')
  const [method, setMethod] = useState<PaymentMethod>('YAPE')
  const [quote, setQuote] = useState<QuoteResponse | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  const ids = useMemo(() => items.map((i) => i.id), [items])
  const zones = info?.zones ?? []
  const minutes = info?.reservationMinutes ?? 30

  // Recalcular total cada vez que cambia la entrega o la zona (el backend manda)
  useEffect(() => {
    if (ids.length === 0) return
    shopApi.quote(ids, delivery, delivery === 'LIMA' && zoneId ? Number(zoneId) : undefined)
      .then(setQuote)
      .catch(() => {})
  }, [ids, delivery, zoneId])

  const unavailable = quote?.unavailableIds ?? []

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Empty title="Tu bolsa está vacía">
          <Link to="/descubrir" className="btn-primary mt-2">Descubrir prendas</Link>
        </Empty>
      </div>
    )
  }

  const validate = (): Errors => {
    const e: Errors = {}
    if (!name.trim()) e.name = 'Escribe tu nombre'
    if (!/^9\d{8}$/.test(phone.trim())) e.phone = 'Celular de 9 dígitos que empiece con 9'
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Correo inválido'
    if (delivery === 'LIMA') {
      if (!zoneId) e.zone = 'Elige tu zona'
      if (!district.trim()) e.district = 'Escribe tu distrito'
      if (!address.trim()) e.address = 'Escribe tu dirección'
    }
    if (delivery === 'PROVINCE') {
      if (!department.trim()) e.department = 'Obligatorio'
      if (!province.trim()) e.province = 'Obligatorio'
      if (!/^\d{8}$/.test(dni.trim())) e.dni = 'DNI de 8 dígitos'
    }
    return e
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) {
      document.getElementById(`f-${Object.keys(found)[0]}`)?.focus()
      return
    }
    if (unavailable.length > 0) {
      setServerError('Quita de tu bolsa las prendas que ya no están disponibles.')
      return
    }
    setSending(true)
    setServerError('')
    try {
      const order = await shopApi.createOrder({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        customerEmail: email.trim() || undefined,
        deliveryType: delivery,
        zoneId: delivery === 'LIMA' ? Number(zoneId) : undefined,
        district: delivery === 'LIMA' ? district.trim() : undefined,
        address: delivery === 'LIMA' ? address.trim() : undefined,
        reference: delivery === 'LIMA' ? reference.trim() || undefined : undefined,
        department: delivery === 'PROVINCE' ? department.trim() : undefined,
        province: delivery === 'PROVINCE' ? province.trim() : undefined,
        agency: delivery === 'PROVINCE' ? agency : undefined,
        recipientDni: delivery === 'PROVINCE' ? dni.trim() : undefined,
        paymentMethod: method,
        productIds: ids,
      })
      saveJson('evora-last-order', { code: order.code, phone: order.customerPhone })
      clear()
      navigate(`/pedido/${order.code}?tel=${order.customerPhone}`, { replace: true })
    } catch (err) {
      const apiErr = getApiError(err)
      setServerError(apiErr.message)
      // si alguna prenda ya no esta, refrescar para marcarla
      shopApi.quote(ids, delivery, zoneId ? Number(zoneId) : undefined).then(setQuote).catch(() => {})
    } finally {
      setSending(false)
    }
  }

  const selectedZone = zones.find((z) => z.id === zoneId)

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8">
      <h1 className="font-display text-[38px] font-semibold leading-tight">Apartar mis prendas</h1>
      <p className="mt-1 text-tinta-suave">Al confirmar, las prendas quedan separadas para ti {minutes} minutos mientras pagas.</p>

      <form onSubmit={submit} noValidate className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* ---- Entrega ---- */}
          <Section title="¿Cómo la recibes?">
            <div className="grid gap-3 sm:grid-cols-3">
              <Option on={delivery === 'PICKUP'} onClick={() => setDelivery('PICKUP')} icon={<StallIcon />} title="Recojo en el puesto" note="Gratis. Puedes probártela." />
              <Option on={delivery === 'LIMA'} onClick={() => setDelivery('LIMA')} icon={<TruckIcon />} title="Delivery en Lima" note={info?.freeShippingFrom ? `Gratis desde ${formatPriceShort(Number(info.freeShippingFrom))}` : 'Según tu zona'} />
              <Option on={delivery === 'PROVINCE'} onClick={() => setDelivery('PROVINCE')} icon={<BoxIcon />} title="Envío a provincia" note="Pagas el envío en la agencia" />
            </div>

            {delivery === 'PICKUP' && (
              <p className="mt-4 rounded-xl bg-salvia p-4 text-[15px]">
                {STORE.stall.address}. {STORE.stall.hours}. Te avisamos por WhatsApp cuando esté lista.
              </p>
            )}

            {delivery === 'LIMA' && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <FormField label="Zona" htmlFor="f-zone" error={errors.zone} hint={selectedZone?.districts ?? undefined}>
                  <select id="f-zone" className="input" value={zoneId} onChange={(e) => setZoneId(e.target.value ? Number(e.target.value) : '')}>
                    <option value="">Elige tu zona</option>
                    {zones.map((z) => <option key={z.id} value={z.id}>{z.name}: {formatPriceShort(Number(z.price))}</option>)}
                  </select>
                </FormField>
                <FormField label="Distrito" htmlFor="f-district" error={errors.district}>
                  <input id="f-district" className="input" value={district} onChange={(e) => setDistrict(e.target.value)} autoComplete="address-level2" />
                </FormField>
                <div className="sm:col-span-2">
                  <FormField label="Dirección" htmlFor="f-address" error={errors.address}>
                    <input id="f-address" className="input" value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" placeholder="Av., calle, número, dpto." />
                  </FormField>
                </div>
                <div className="sm:col-span-2">
                  <FormField label="Referencia (opcional)" htmlFor="f-reference">
                    <input id="f-reference" className="input" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Frente al parque, puerta verde…" />
                  </FormField>
                </div>
              </div>
            )}

            {delivery === 'PROVINCE' && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <FormField label="Departamento" htmlFor="f-department" error={errors.department}>
                  <input id="f-department" className="input" value={department} onChange={(e) => setDepartment(e.target.value)} />
                </FormField>
                <FormField label="Provincia o ciudad" htmlFor="f-province" error={errors.province}>
                  <input id="f-province" className="input" value={province} onChange={(e) => setProvince(e.target.value)} />
                </FormField>
                <FormField label="Agencia" htmlFor="f-agency">
                  <select id="f-agency" className="input" value={agency} onChange={(e) => setAgency(e.target.value)}>
                    {AGENCIES.map((a) => <option key={a}>{a}</option>)}
                  </select>
                </FormField>
                <FormField label="DNI de quien recoge" htmlFor="f-dni" error={errors.dni} hint="La agencia lo pide al entregar">
                  <input id="f-dni" className="input" inputMode="numeric" maxLength={8} value={dni} onChange={(e) => setDni(e.target.value.replace(/\D/g, ''))} />
                </FormField>
              </div>
            )}
          </Section>

          {/* ---- Datos ---- */}
          <Section title="Tus datos">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Nombre y apellido" htmlFor="f-name" error={errors.name}>
                <input id="f-name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </FormField>
              <FormField label="Celular (WhatsApp)" htmlFor="f-phone" error={errors.phone} hint="Con este número ves tu pedido">
                <input id="f-phone" className="input" inputMode="tel" maxLength={9} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} autoComplete="tel-national" placeholder="9XXXXXXXX" />
              </FormField>
              <div className="sm:col-span-2">
                <FormField label="Correo (opcional)" htmlFor="f-email" error={errors.email}>
                  <input id="f-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                </FormField>
              </div>
            </div>
            {!session && (
              <p className="mt-3 text-[14px] text-tinta-suave">
                No necesitas cuenta. Si quieres guardar tus pedidos y favoritos, <Link to="/cuenta" className="text-oliva underline underline-offset-4">crea una aquí</Link>.
              </p>
            )}
          </Section>

          {/* ---- Pago ---- */}
          <Section title="¿Cómo vas a pagar?">
            <div className="grid grid-cols-3 gap-3">
              {(['YAPE', 'PLIN', 'TRANSFER'] as PaymentMethod[]).map((m) => (
                <Option key={m} on={method === m} onClick={() => setMethod(m)} title={{ YAPE: 'Yape', PLIN: 'Plin', TRANSFER: 'Transferencia', CARD: 'Tarjeta' }[m]} />
              ))}
            </div>
            {info?.payment.cardEnabled ? (
              <button type="button" onClick={() => setMethod('CARD')} className={`chip mt-3 ${method === 'CARD' ? 'chip-on' : ''}`}>Tarjeta</button>
            ) : (
              <p className="mt-3 text-[14px] text-tinta-suave">Pago con tarjeta: muy pronto.</p>
            )}
            <p className="mt-3 text-[15px] text-tinta-suave">En el siguiente paso te mostramos el número para pagar.</p>
          </Section>
        </div>

        {/* ---- Resumen ---- */}
        <aside className="h-fit space-y-5 rounded-lg border border-arena bg-white p-5 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-semibold">Resumen</h2>
          <ul className="space-y-3">
            {items.map((i) => {
              const gone = unavailable.includes(i.id)
              return (
                <li key={i.id} className="flex gap-3">
                  <Media url={i.mediaUrls[0]} alt="" className={`aspect-[4/5] w-14 shrink-0 rounded-md object-cover ${gone ? 'opacity-40 grayscale' : ''}`} />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[15px] font-medium">{i.name}</p>
                    {i.size && <p className="text-[13px] text-tinta-suave">Talla {i.size}</p>}
                    {gone && <p className="text-[13px] text-terracota">Ya no está disponible</p>}
                  </div>
                  <PriceTag price={i.price} size="sm" muted={gone} />
                </li>
              )
            })}
          </ul>
          {unavailable.length > 0 && (
            <button type="button" onClick={() => removeMany(unavailable)} className="btn-sm w-full border border-terracota/40 text-terracota">
              Quitar las que no están disponibles
            </button>
          )}

          {delivery === 'LIMA' && quote && <TapeMeasure subtotal={Number(quote.subtotal)} goal={quote.freeShippingFrom ? Number(quote.freeShippingFrom) : null} />}

          <dl className="space-y-2 border-t border-arena pt-4 text-[15px]">
            <div className="flex justify-between"><dt className="text-tinta-suave">Subtotal</dt><dd>{quote ? formatPrice(Number(quote.subtotal)) : '…'}</dd></div>
            <div className="flex justify-between">
              <dt className="text-tinta-suave">Envío</dt>
              <dd>
                {delivery === 'PICKUP' && 'Gratis'}
                {delivery === 'PROVINCE' && 'Se paga en la agencia'}
                {delivery === 'LIMA' && (!zoneId ? 'Elige tu zona' : quote?.freeShippingApplied ? 'Gratis' : quote ? formatPrice(Number(quote.shippingCost)) : '…')}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-arena pt-3">
              <dt className="font-semibold">Total a pagar</dt>
              <dd className="font-display text-[28px] font-semibold">{quote ? formatPrice(Number(quote.total)) : '…'}</dd>
            </div>
          </dl>

          {serverError && <p className="rounded-xl bg-terracota-claro p-3 text-[15px] text-terracota" role="alert">{serverError}</p>}
          <button type="submit" disabled={sending} className="btn-primary w-full">
            {sending ? 'Apartando…' : `Apartar por ${minutes} minutos`}
          </button>
          <p className="text-center text-[13px] text-tinta-suave">
            Al confirmar aceptas que las prendas se liberan si no se paga a tiempo.
          </p>
        </aside>
      </form>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel">
      <h2 className="mb-4 font-display text-[24px] font-semibold">{title}</h2>
      {children}
    </section>
  )
}

function Option({ on, onClick, title, note, icon }: { on: boolean; onClick: () => void; title: string; note?: string; icon?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`flex min-h-14 flex-col items-start gap-1 rounded-xl border-2 p-3.5 text-left transition ${on ? 'border-oliva bg-salvia' : 'border-arena bg-white hover:border-tinta/30'}`}
    >
      {icon && <span className="text-oliva">{icon}</span>}
      <span className="font-semibold leading-tight">{title}</span>
      {note && <span className="text-[13px] text-tinta-suave">{note}</span>}
    </button>
  )
}
