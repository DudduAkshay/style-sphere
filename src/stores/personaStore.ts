import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CustomerPersona } from '../types'

interface PersonaState {
  personas: Record<string, CustomerPersona>
  upsert: (persona: CustomerPersona) => void
}

export const usePersonaStore = create<PersonaState>()(
  persist(
    (set) => ({
      personas: {},
      upsert: (persona) =>
        set((state) => ({
          personas: { ...state.personas, [persona.userId]: persona },
        })),
    }),
    { name: 'ss-customer-persona' },
  ),
)
