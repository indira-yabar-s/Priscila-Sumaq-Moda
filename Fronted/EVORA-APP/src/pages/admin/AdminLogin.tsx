import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { adminApi } from '../../api/admin'
import { getApiError } from '../../api/client'
import FormField from '../../components/FormField'
import { adminSession } from '../../lib/auth'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (adminSession.isAdmin()) return <Navigate to="/admin" replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Completa correo y contraseña')
      return
    }
    setLoading(true)
    setError('')
    try {
      const session = await adminApi.login(email.trim(), password)
      if (session.role !== 'ADMIN') {
        setError('Esta cuenta no es de administrador')
        return
      }
      adminSession.save(session)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(getApiError(err).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-salvia px-4">
      <form onSubmit={submit} noValidate className="w-full max-w-sm space-y-4 rounded-lg bg-white p-7">
        <img src="/marca/logo-horizontal.png" alt="Priscila Sumaq Moda" className="h-14 w-auto" />
        <p className="text-tinta-suave">Panel de la tienda</p>
        <FormField label="Correo" htmlFor="l-email">
          <input id="l-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
        </FormField>
        <FormField label="Contraseña" htmlFor="l-pass">
          <input id="l-pass" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </FormField>
        {error && <p className="rounded-xl bg-terracota-claro p-3 text-[15px] text-terracota" role="alert">{error}</p>}
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </div>
  )
}
