import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DesignerPersona } from '../types'

interface DesignerPersonaState {
  personas: Record<string, DesignerPersona>
  upsert: (persona: DesignerPersona) => void
}

export const useDesignerPersonaStore = create<DesignerPersonaState>()(
  persist(
    (set) => ({
      personas: {},
      upsert: (persona) =>
        set((state) => ({
          personas: { ...state.personas, [persona.userId]: persona },
        })),
    }),
    { name: 'ss-designer-persona' },
  ),
)
