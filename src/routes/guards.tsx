import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import type { Role } from '../types'

export function RequireAuth() {
  const user = useAuthStore((state) => state.user)
  const location = useLocation()
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

export function RequireRole({ role }: { role: Role }) {
  const user = useAuthStore((state) => state.user)
  if (!user) {
    return <Navigate to="/login" replace />
  }
  if (user.role !== role) {
    return <Navigate to={user.role === 'DESIGNER' ? '/designer' : '/home'} replace />
  }
  return <Outlet />
}

export function GuestOnly() {
  const user = useAuthStore((state) => state.user)
  if (user) {
    return <Navigate to={user.role === 'DESIGNER' ? '/designer' : '/home'} replace />
  }
  return <Outlet />
}

export function RoleHomeRedirect() {
  const user = useAuthStore((state) => state.user)
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={user.role === 'DESIGNER' ? '/designer' : '/home'} replace />
}
