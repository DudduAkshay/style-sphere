import { DesignerPersonaService } from './designerPersonaService'
import { useAuthStore, type SessionUser } from '../stores/authStore'
import { usePersonaStore } from '../stores/personaStore'
import type { CustomerPersona } from '../types'

export function isPersonaComplete(persona: CustomerPersona | undefined): persona is CustomerPersona {
  return Boolean(
    persona &&
      persona.name?.trim().length >= 2 &&
      persona.age >= 16 &&
      persona.age <= 80 &&
      persona.complexion &&
      persona.stylePreferences.length > 0 &&
      persona.photoUrl,
  )
}

export const PersonaService = {
  get(userId: string): CustomerPersona | undefined {
    return usePersonaStore.getState().personas[userId]
  },

  isComplete(userId: string) {
    return isPersonaComplete(this.get(userId))
  },

  save(persona: CustomerPersona) {
    usePersonaStore.getState().upsert(persona)
    const user = useAuthStore.getState().user
    if (user && user.id === persona.userId) {
      useAuthStore.getState().setUser({
        ...user,
        name: persona.name.trim(),
        avatarUrl: persona.photoUrl || user.avatarUrl,
      })
    }
    return persona
  },

  startPath(user: SessionUser) {
    if (user.role === 'DESIGNER') {
      return DesignerPersonaService.isComplete(user.id) ? '/designer' : '/designer/onboarding'
    }
    return this.isComplete(user.id) ? '/home' : '/onboarding'
  },
}
