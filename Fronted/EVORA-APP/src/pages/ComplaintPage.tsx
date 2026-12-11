import { useState } from 'react'
import type { FormEvent } from 'react'
import { shopApi } from '../api/shop'
import { getApiError } from '../api/client'
import type { Complaint, ComplaintType } from '../types'
import { STORE } from '../config/store'
import FormField from '../components/FormField'
import { usePageTitle } from '../hooks/usePageTitle'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Errors = Partial<Record<'consumerName' | 'documentNumber' | 'email' | 'itemDescription' | 'detail' | 'consumerRequest', string>>

/** Libro de Reclamaciones virtual. */
export default function ComplaintPage() {
  usePageTitle('Libro de Reclamaciones')
  const [type, setType] = useState<ComplaintType>('RECLAMO')
  const [consumerName, setConsumerName] = useState('')
  const [documentType, setDocumentType] = useState('DNI')
  const [documentNumber, setDocumentNumber] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [orderCode, setOrderCode] = useState('')
  const [itemDescription, setItemDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [detail, setDetail] = useState('')
  const [consumerRequest, setConsumerRequest] = useState('')

  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<Complaint | null>(null)

  const validate = (): Errors => {
    const e: Errors = {}
    if (!consumerName.trim()) e.consumerName = 'Obligatorio'
    if (!documentNumber.trim()) e.documentNumber = 'Obligatorio'
    if (!EMAIL_RE.test(email.trim())) e.email = 'Correo inválido'
    if (!itemDescription.trim()) e.itemDescription = 'Obligatorio'
    if (!detail.trim()) e.detail = 'Cuéntanos que paso'
    if (!consumerRequest.trim()) e.consumerRequest = 'Indica que solicitas'
    return e
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setSending(true)
    setServerError('')
    try {
      const saved = (await shopApi.sendComplaint({
        type,
        consumerName: consumerName.trim(),
        documentType,
        documentNumber: documentNumber.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        orderCode: orderCode.trim().toUpperCase() || undefined,
        itemDescription: itemDescription.trim(),
        amount: amount ? Number(amount) : undefined,
        detail: detail.trim(),
        consumerRequest: consumerRequest.trim(),
      })) as Complaint
      setResult(saved)
    } catch (err) {
      setServerError(getApiError(err).message)
    } finally {
      setSending(false)
    }
  }

  if (result) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Registramos tu {result.type === 'RECLAMO' ? 'reclamo' : 'queja'}</h1>
        <p className="mt-4">Número de hoja: <strong className="tracking-wider">{result.code}</strong></p>
        <p className="mt-2 text-sm text-tinta-suave">Guarda este numero. Te responderemos al correo {result.email}.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-3xl">Libro de Reclamaciones</h1>
      <p className="mt-2 text-sm text-tinta-suave">Proveedor: {STORE.legalName}</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-8">
        <section className="panel space-y-4">
          <h2 className="font-display text-xl">1. Tus datos</h2>
          <FormField label="Nombre completo" htmlFor="c-name" error={errors.consumerName}>
            <input id="c-name" className="input" value={consumerName} onChange={(e) => setConsumerName(e.target.value)} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
            <FormField label="Documento" htmlFor="c-doctype">
              <select id="c-doctype" className="input" value={documentType} onChange={(e) => setDocumentType(e.target.value)}>
                <option>DNI</option>
                <option>CE</option>
                <option>Pasaporte</option>
              </select>
            </FormField>
            <FormField label="Número de documento" htmlFor="c-doc" error={errors.documentNumber}>
              <input id="c-doc" className="input" value={documentNumber} onChange={(e) => setDocumentNumber(e.target.value)} />
            </FormField>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Correo" htmlFor="c-email" error={errors.email}>
              <input id="c-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </FormField>
            <FormField label="Teléfono (opcional)" htmlFor="c-phone">
              <input id="c-phone" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </FormField>
          </div>
          <FormField label="Dirección (opcional)" htmlFor="c-address">
            <input id="c-address" className="input" value={address} onChange={(e) => setAddress(e.target.value)} />
          </FormField>
        </section>

        <section className="panel space-y-4">
          <h2 className="font-display text-xl">2. Detalle</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {(['RECLAMO', 'QUEJA'] as ComplaintType[]).map((t) => (
              <label key={t} className={`cursor-pointer rounded-xl border-2 p-4 transition ${type === t ? 'border-oliva bg-salvia' : 'border-arena'}`}>
                <input type="radio" name="ctype" className="sr-only" checked={type === t} onChange={() => setType(t)} />
                <p className="font-semibold">{t === 'RECLAMO' ? 'Reclamo' : 'Queja'}</p>
                <p className="text-[13px] text-tinta-suave">
                  {t === 'RECLAMO' ? 'Disconformidad con el producto' : 'Malestar con la atención'}
                </p>
              </label>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Codigo de pedido (opcional)" htmlFor="c-order">
              <input id="c-order" className="input uppercase" value={orderCode} onChange={(e) => setOrderCode(e.target.value)} />
            </FormField>
            <FormField label="Monto reclamado S/ (opcional)" htmlFor="c-amount">
              <input id="c-amount" type="number" min="0" step="0.01" className="input" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </FormField>
          </div>
          <FormField label="Producto o servicio" htmlFor="c-item" error={errors.itemDescription}>
            <input id="c-item" className="input" value={itemDescription} onChange={(e) => setItemDescription(e.target.value)} />
          </FormField>
          <FormField label="¿Que paso?" htmlFor="c-detail" error={errors.detail}>
            <textarea id="c-detail" className="input min-h-28" value={detail} onChange={(e) => setDetail(e.target.value)} maxLength={3000} />
          </FormField>
          <FormField label="¿Que solicitas?" htmlFor="c-request" error={errors.consumerRequest}>
            <textarea id="c-request" className="input min-h-20" value={consumerRequest} onChange={(e) => setConsumerRequest(e.target.value)} maxLength={2000} />
          </FormField>
        </section>

        <p className="text-[13px] text-tinta-suave">
          La formulación del reclamo no impide acudir a otras vías de solucion de controversias ni es requisito previo
          para interponer una denuncia ante el INDECOPI. El proveedor debe dar respuesta en un plazo no mayor a 15 días hábiles.
        </p>
        {serverError && <p className="rounded-lg bg-terracota-claro p-3 text-sm text-terracota">{serverError}</p>}
        <button type="submit" disabled={sending} className="btn-primary w-full py-4">
          {sending ? 'Enviando…' : 'Enviar'}
        </button>
      </form>
    </div>
  )
}
