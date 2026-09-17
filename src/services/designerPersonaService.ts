import { STYLE_PREFERENCES, STYLE_TO_SPECIALTIES } from '../constants'
import { useAuthStore } from '../stores/authStore'
import { useDesignerPersonaStore } from '../stores/designerPersonaStore'
import { useDesignerStore } from '../stores/designerStore'
import type { Designer, DesignerPersona, StylePreferenceId } from '../types'

function stylesFromSpecialties(specialties: string[]): StylePreferenceId[] {
  return STYLE_PREFERENCES.filter((item) =>
    STYLE_TO_SPECIALTIES[item.id].some((specialty) => specialties.includes(specialty)),
  ).map((item) => item.id)
}

export function personaFromDesigner(designer: Designer): DesignerPersona {
  return {
    userId: designer.userId,
    name: designer.name,
    photoUrl: designer.avatarUrl,
    title: designer.professionalTitle,
    city: designer.location,
    yearsExperience: designer.experienceYears,
    languages: designer.languages,
    specialties: designer.specialties,
    styleFocus: stylesFromSpecialties(designer.specialties),
    bio: designer.bio,
    aboutStudio: designer.expertise.join(' · '),
    updatedAt: new Date().toISOString(),
  }
}

export function isDesignerPersonaComplete(persona: DesignerPersona | undefined): persona is DesignerPersona {
  return Boolean(
    persona &&
      persona.name?.trim().length >= 2 &&
      persona.photoUrl &&
      persona.title.trim() &&
      persona.city.trim() &&
      persona.yearsExperience >= 0 &&
      persona.languages.length > 0 &&
      persona.specialties.length > 0 &&
      persona.styleFocus.length > 0 &&
      persona.bio.trim(),
  )
}

export const DesignerPersonaService = {
  get(userId: string): DesignerPersona | undefined {
    return useDesignerPersonaStore.getState().personas[userId]
  },

  draft(userId: string): DesignerPersona | undefined {
    const stored = this.get(userId)
    if (stored) return stored
    const designer = useDesignerStore.getState().designers.find((item) => item.userId === userId)
    return designer ? personaFromDesigner(designer) : undefined
  },

  isComplete(userId: string) {
    return isDesignerPersonaComplete(this.get(userId))
  },

  save(persona: DesignerPersona) {
    useDesignerPersonaStore.getState().upsert(persona)
    const designer = useDesignerStore.getState().designers.find((item) => item.userId === persona.userId)
    if (designer) {
      useDesignerStore.getState().updateDesigner(designer.id, {
        name: persona.name.trim(),
        professionalTitle: persona.title,
        bio: persona.bio,
        location: persona.city,
        experienceYears: persona.yearsExperience,
        languages: persona.languages,
        specialties: persona.specialties,
        avatarUrl: persona.photoUrl,
        expertise: persona.aboutStudio
          ? persona.aboutStudio.split('·').map((item) => item.trim()).filter(Boolean)
          : designer.expertise,
      })
    }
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
}
