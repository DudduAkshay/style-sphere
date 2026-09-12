import { mockUsers } from '../data/mock'
import { createId, wait } from '../lib/format'
import { useAuthStore, type SessionUser } from '../stores/authStore'
import type { User } from '../types'

function toSession(user: User): SessionUser {
  return {
    id: user.id,
    role: user.role,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    phone: user.phone,
  }
}

const extraUsers: User[] = []

export const AuthService = {
  async login(email: string, password: string): Promise<SessionUser> {
    await wait(700)
    const user = [...mockUsers, ...extraUsers].find(
      (item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password,
    )
    if (!user) {
      throw new Error('Those details do not match our records.')
    }
    const session = toSession(user)
    useAuthStore.getState().setUser(session)
    return session
  },

  async signup(name: string, email: string, password: string): Promise<SessionUser> {
    await wait(800)
    const exists = [...mockUsers, ...extraUsers].some(
      (item) => item.email.toLowerCase() === email.trim().toLowerCase(),
    )
    if (exists) {
      throw new Error('An account with this email already exists.')
    }
    const user: User = {
      id: createId('user'),
      role: 'CUSTOMER',
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      avatarUrl: '/images/customers/aisha.svg',
    }
    extraUsers.push(user)
    const session = toSession(user)
    useAuthStore.getState().setUser(session)
    return session
  },

  async logout(): Promise<void> {
    await wait(200)
    useAuthStore.getState().setUser(null)
  },

  getSession(): SessionUser | null {
    return useAuthStore.getState().user
  },
}
