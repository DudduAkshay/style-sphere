import { create } from 'zustand'
import { persist } from 'zustand/middleware'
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
  setUser: (user: SessionUser | null) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
    }),
    { name: 'ss-auth' },
  ),
)
