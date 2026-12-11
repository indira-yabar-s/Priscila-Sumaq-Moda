import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { adminSession } from '../lib/auth'

/** Solo deja pasar al panel si hay sesion de ADMIN. */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  return adminSession.isAdmin() ? <>{children}</> : <Navigate to="/admin/login" replace />
}
