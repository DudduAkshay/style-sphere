import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { DesignerPersonaService } from '../services/designerPersonaService'
import { PersonaService } from '../services/personaService'
import { useAuthStore } from '../stores/authStore'
import { useDesignerPersonaStore } from '../stores/designerPersonaStore'
import { usePersonaStore } from '../stores/personaStore'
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
    return <Navigate to={PersonaService.startPath(user)} replace />
  }
  return <Outlet />
}

export function RequireCustomerPersona() {
  const user = useAuthStore((state) => state.user)
  usePersonaStore((state) => state.personas)
  if (!user) {
    return <Navigate to="/login" replace />
  }
  if (user.role === 'CUSTOMER' && !PersonaService.isComplete(user.id)) {
    return <Navigate to="/onboarding" replace />
  }
  return <Outlet />
}

export function RequireDesignerPersona() {
  const user = useAuthStore((state) => state.user)
  useDesignerPersonaStore((state) => state.personas)
  if (!user) {
    return <Navigate to="/login" replace />
  }
  if (user.role === 'DESIGNER' && !DesignerPersonaService.isComplete(user.id)) {
    return <Navigate to="/designer/onboarding" replace />
  }
  return <Outlet />
}

export function GuestOnly() {
  const user = useAuthStore((state) => state.user)
  usePersonaStore((state) => state.personas)
  useDesignerPersonaStore((state) => state.personas)
  if (user) {
    return <Navigate to={PersonaService.startPath(user)} replace />
  }
  return <Outlet />
}

export function RoleHomeRedirect() {
  const user = useAuthStore((state) => state.user)
  usePersonaStore((state) => state.personas)
  useDesignerPersonaStore((state) => state.personas)
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={PersonaService.startPath(user)} replace />
}
