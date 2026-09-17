import { create } from 'zustand'
import type { Role } from '../types'

export interface SessionUser {
  id: string
  role: Role
  name: string
  email: string
  avatarUrl: string
  phone?: string
}

interface AuthState {
  user: SessionUser | null
  initialized: boolean
  setUser: (user: SessionUser | null) => void
  setInitialized: (initialized: boolean) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  initialized: false,
  setUser: (user) => set({ user }),
  setInitialized: (initialized) => set({ initialized }),
}))
