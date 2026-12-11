import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { getApiError } from '../api/client'
import { shopApi } from '../api/shop'
import FormField from '../components/FormField'
import { LogoutIcon } from '../components/Icons'
import StatusBadge from '../components/StatusBadge'
import { useCustomer } from '../context/CustomerContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { formatDate, formatPrice } from '../lib/format'
import type { Order } from '../types'

/** Cuenta opcional: login/registro, y si ya entro, sus pedidos. */
export default function AccountPage() {
  usePageTitle('Mi cuenta')
  const { session, login, logout, favorites } = useCustomer()
  const [orders, setOrders] = useState<Order[] | null>(null)

  useEffect(() => {
    if (session) shopApi.myOrders().then((r) => setOrders(r.items)).catch(() => setOrders([]))
  }, [session])

  if (!session) return <AuthForms onLogged={login} />

  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[38px] font-semibold leading-tight">Hola, {session.fullName.split(' ')[0]}</h1>
          <p className="text-tinta-suave">{session.email}</p>
        </div>
        <button onClick={logout} className="btn-sm border border-arena bg-white"><LogoutIcon className="h-4 w-4" /> Salir</button>
      </div>

      <Link to="/favoritos" className="panel mt-6 flex items-center justify-between">
        <span className="font-semibold">Mis favoritos</span>
        <span className="text-tinta-suave">{favorites.length} guardadas</span>
      </Link>

      <h2 className="mt-10 font-display text-[28px] font-semibold">Mis pedidos</h2>
      {orders === null && <p className="mt-3 text-tinta-suave">Cargando…</p>}
      {orders?.length === 0 && <p className="mt-3 text-tinta-suave">Todavía no tienes pedidos con esta cuenta.</p>}
      <ul className="mt-4 space-y-3">
        {orders?.map((o) => (
          <li key={o.id}>
            <Link to={`/pedido/${o.code}?tel=${o.customerPhone}`} className="panel flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold tracking-wide">{o.code}</p>
                <p className="text-[14px] text-tinta-suave">{formatDate(o.createdAt)}, {o.items.length} {o.items.length === 1 ? 'prenda' : 'prendas'}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold">{formatPrice(Number(o.total))}</span>
                <StatusBadge status={o.status} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function AuthForms({ onLogged }: { onLogged: (s: Awaited<ReturnType<typeof shopApi.login>>) => Promise<void> }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      const s = mode === 'login'
        ? await shopApi.login(email.trim(), password)
        : await shopApi.register(fullName.trim(), email.trim(), password, phone.trim())
      await onLogged(s)
    } catch (err) {
      const apiErr = getApiError(err)
      setError(apiErr.fields ? Object.values(apiErr.fields)[0] : apiErr.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-display text-[38px] font-semibold leading-tight">{mode === 'login' ? 'Entrar a mi cuenta' : 'Crear mi cuenta'}</h1>
      <p className="mt-2 text-tinta-suave">Es opcional: sirve para guardar tus favoritos y ver tus pedidos desde cualquier celular.</p>
      <div className="mt-6 grid grid-cols-2 gap-2 rounded-full bg-salvia p-1">
        {(['login', 'register'] as const).map((m) => (
          <button key={m} onClick={() => { setMode(m); setError('') }} className={`min-h-11 rounded-full text-[15px] font-semibold ${mode === m ? 'bg-white shadow-sm' : 'text-tinta-suave'}`}>
            {m === 'login' ? 'Entrar' : 'Crear cuenta'}
          </button>
        ))}
      </div>
      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        {mode === 'register' && (
          <FormField label="Nombre y apellido" htmlFor="a-name">
            <input id="a-name" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" />
          </FormField>
        )}
        <FormField label="Correo" htmlFor="a-email">
          <input id="a-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </FormField>
        <FormField label="Contraseña" htmlFor="a-pass" hint={mode === 'register' ? 'Mínimo 8 caracteres' : undefined}>
          <input id="a-pass" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
        </FormField>
        {mode === 'register' && (
          <FormField label="Celular (opcional)" htmlFor="a-phone">
            <input id="a-phone" className="input" inputMode="tel" maxLength={9} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} />
          </FormField>
        )}
        {error && <p className="rounded-xl bg-terracota-claro p-3 text-[15px] text-terracota" role="alert">{error}</p>}
        <button disabled={sending} className="btn-primary w-full">{sending ? 'Un momento…' : mode === 'login' ? 'Entrar' : 'Crear cuenta'}</button>
      </form>
    </div>
  )
}
