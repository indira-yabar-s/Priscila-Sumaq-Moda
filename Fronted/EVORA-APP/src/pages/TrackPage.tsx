import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import FormField from '../components/FormField'
import { usePageTitle } from '../hooks/usePageTitle'
import { loadJson } from '../lib/storage'

export default function TrackPage() {
  usePageTitle('Ver mi pedido')
  const last = loadJson<{ code: string; phone: string } | null>('evora-last-order', null)
  const [code, setCode] = useState(last?.code ?? '')
  const [phone, setPhone] = useState(last?.phone ?? '')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!code.trim() || !/^9\d{8}$/.test(phone.trim())) {
      setError('Escribe el código (EV-XXXXXX) y el celular con el que apartaste.')
      return
    }
    navigate(`/pedido/${code.trim().toUpperCase()}?tel=${phone.trim()}`)
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-[38px] font-semibold">Ver mi pedido</h1>
      <p className="mt-2 text-tinta-suave">Con el código de tu pedido y tu celular.</p>
      <form onSubmit={submit} noValidate className="panel mt-8 space-y-4">
        <FormField label="Código del pedido" htmlFor="t-code">
          <input id="t-code" className="input uppercase tracking-wide" value={code} onChange={(e) => setCode(e.target.value)} placeholder="EV-XXXXXX" />
        </FormField>
        <FormField label="Celular" htmlFor="t-phone" error={error}>
          <input id="t-phone" className="input" inputMode="tel" maxLength={9} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} />
        </FormField>
        <button className="btn-primary w-full">Ver pedido</button>
      </form>
    </div>
  )
}
