import type { User as AuthUser } from '@supabase/supabase-js'
import { CUSTOMER_DEMO_EMAIL, DEMO_PASSWORD, DESIGNER_DEMO_EMAIL } from '../constants'
import { supabase } from '../lib/supabaseClient'
import { useAuthStore, type SessionUser } from '../stores/authStore'
import type { Role } from '../types'

type ProfileRow = {
  id: string
  role: Role
  full_name: string
  avatar_url: string | null
}

function authErrorMessage(error: { message?: string } | null, fallback: string): string {
  const message = error?.message?.trim()
  if (!message) return fallback
  if (/invalid login credentials/i.test(message)) {
    return 'Those details do not match our records.'
  }
  if (/email not confirmed/i.test(message)) {
    return 'Email confirmation is disabled for this app. Try signing up again or use Demo customer/designer.'
  }
  if (/already registered/i.test(message)) {
    return 'An account with this email already exists. Sign in instead.'
  }
  return message
}

async function loadProfile(userId: string): Promise<ProfileRow> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, role, full_name, avatar_url')
    .eq('id', userId)
    .single()

  if (error || !data) {
    throw new Error('Your account profile could not be loaded.')
  }

  return data as ProfileRow
}

async function toSession(authUser: AuthUser): Promise<SessionUser> {
  const profile = await loadProfile(authUser.id)
  return {
    id: profile.id,
    role: profile.role,
    name: profile.full_name,
    email: authUser.email ?? '',
    avatarUrl: profile.avatar_url || '/images/customers/aisha.svg',
  }
}

let authListenerBound = false

export const AuthService = {
  async initialize(): Promise<void> {
    if (!authListenerBound) {
      authListenerBound = true
      supabase.auth.onAuthStateChange((_event, session) => {
        void (async () => {
          if (!session?.user) {
            useAuthStore.getState().setUser(null)
            return
          }
          try {
            const sessionUser = await toSession(session.user)
            useAuthStore.getState().setUser(sessionUser)
          } catch {
            useAuthStore.getState().setUser(null)
          }
        })()
      })
    }

    try {
      const { data, error } = await supabase.auth.getSession()
      if (error) throw error
      if (data.session?.user) {
        const sessionUser = await toSession(data.session.user)
        useAuthStore.getState().setUser(sessionUser)
      } else {
        useAuthStore.getState().setUser(null)
      }
    } catch {
      useAuthStore.getState().setUser(null)
    } finally {
      useAuthStore.getState().setInitialized(true)
    }
  },

  async login(email: string, password: string): Promise<SessionUser> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })
    if (error || !data.user) {
      throw new Error(authErrorMessage(error, 'Sign in failed.'))
    }
    const sessionUser = await toSession(data.user)
    useAuthStore.getState().setUser(sessionUser)
    return sessionUser
  },

  async signup(name: string, email: string, password: string): Promise<SessionUser> {
    const normalizedEmail = email.trim().toLowerCase()
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          full_name: name.trim(),
        },
      },
    })
    if (error || !data.user) {
      throw new Error(authErrorMessage(error, 'Could not create account.'))
    }

    // Prefer immediate session (confirmations disabled). Fall back to password sign-in.
    if (!data.session) {
      const { data: signedIn, error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      })
      if (signInError || !signedIn.user) {
        throw new Error(
          authErrorMessage(
            signInError,
            'Account created. You can sign in now with the same email and password.',
          ),
        )
      }
      const sessionUser = await toSession(signedIn.user)
      useAuthStore.getState().setUser(sessionUser)
      return sessionUser
    }

    const sessionUser = await toSession(data.user)
    useAuthStore.getState().setUser(sessionUser)
    return sessionUser
  },

  async logout(): Promise<void> {
    const { error } = await supabase.auth.signOut()
    useAuthStore.getState().setUser(null)
    if (error) {
      throw new Error(authErrorMessage(error, 'Sign out failed.'))
    }
  },

  getSession(): SessionUser | null {
    return useAuthStore.getState().user
  },

  async switchPortal(target: Role): Promise<SessionUser> {
    await this.logout()
    const email = target === 'DESIGNER' ? DESIGNER_DEMO_EMAIL : CUSTOMER_DEMO_EMAIL
    return this.login(email, DEMO_PASSWORD)
  },
}
