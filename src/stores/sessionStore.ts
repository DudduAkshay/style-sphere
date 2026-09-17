import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { consultationPrice, createId } from '../lib/format'
import { useUiStore } from './uiStore'
import { useNotificationStore } from './notificationStore'
import type { Booking, Designer } from '../types'

export interface LiveSession {
  bookingId: string
  customerId: string
  designerUserId: string
  designerId: string
  type: Booking['type']
  startedAt: number
  endsAt: number
  /** Elapsed 5-min milestones already notified (5, 10, 15…) */
  elapsedNotified: number[]
  /** Remaining-minute warnings already sent (5, 1) */
  remainingNotified: number[]
  expiredNotified: boolean
}

interface SessionState {
  sessions: Record<string, LiveSession>
  startFromBooking: (booking: Booking, designer: Designer) => LiveSession
  extend: (bookingId: string, extraMinutes: number) => LiveSession | null
  get: (bookingId: string) => LiveSession | undefined
  tick: (bookingId: string) => void
  clear: (bookingId: string) => void
}

function pushNotice(userId: string, title: string, body: string, href?: string) {
  const note = {
    id: createId('ntf'),
    userId,
    kind: 'reminder' as const,
    title,
    body,
    href,
    read: false,
    createdAt: new Date().toISOString(),
  }
  useNotificationStore.setState((state) => ({
    notifications: [note, ...state.notifications],
  }))
}

export function extensionPrice(designer: Designer, type: Booking['type'], minutes: number) {
  return consultationPrice(designer.pricing[type], minutes, designer.priceBasisMinutes || 15)
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      sessions: {},

      startFromBooking: (booking, designer) => {
        const existing = get().sessions[booking.id]
        if (existing && existing.endsAt > Date.now()) return existing
        const now = Date.now()
        const session: LiveSession = {
          bookingId: booking.id,
          customerId: booking.customerId,
          designerUserId: designer.userId,
          designerId: designer.id,
          type: booking.type,
          startedAt: now,
          endsAt: now + booking.duration * 60_000,
          elapsedNotified: [],
          remainingNotified: [],
          expiredNotified: false,
        }
        set((state) => ({ sessions: { ...state.sessions, [booking.id]: session } }))
        pushNotice(
          booking.customerId,
          'Session started',
          `${booking.duration} min ${booking.type.toLowerCase()} with ${designer.name} has begun.`,
          `/bookings/${booking.id}`,
        )
        pushNotice(
          designer.userId,
          'Session started',
          `${booking.duration} min ${booking.type.toLowerCase()} consultation is live.`,
          `/designer/bookings`,
        )
        useUiStore.getState().pushToast(`Session timer started · ${booking.duration} min`, 'info')
        return session
      },

      extend: (bookingId, extraMinutes) => {
        const current = get().sessions[bookingId]
        if (!current) return null
        const base = current.endsAt > Date.now() ? current.endsAt : Date.now()
        const next: LiveSession = {
          ...current,
          endsAt: base + extraMinutes * 60_000,
          expiredNotified: false,
          remainingNotified: current.remainingNotified.filter((m) => m < 5),
        }
        set((state) => ({ sessions: { ...state.sessions, [bookingId]: next } }))
        return next
      },

      get: (bookingId) => get().sessions[bookingId],

      tick: (bookingId) => {
        const session = get().sessions[bookingId]
        if (!session) return
        const now = Date.now()
        const elapsedMin = Math.floor((now - session.startedAt) / 60_000)
        const remainingMs = session.endsAt - now
        const remainingMin = Math.ceil(remainingMs / 60_000)

        // Notify both sides every 5 minutes of elapsed time
        const milestones = []
        for (let m = 5; m <= elapsedMin; m += 5) milestones.push(m)
        const newElapsed = milestones.filter((m) => !session.elapsedNotified.includes(m))
        if (newElapsed.length) {
          const latest = newElapsed[newElapsed.length - 1]
          const msg = `${latest} minutes into your ${session.type.toLowerCase()} session · ${Math.max(0, remainingMin)} min left`
          pushNotice(session.customerId, 'Session update', msg, `/bookings/${session.bookingId}`)
          pushNotice(session.designerUserId, 'Session update', msg, `/designer/bookings`)
          useUiStore.getState().pushToast(msg, 'info')
          set((state) => ({
            sessions: {
              ...state.sessions,
              [bookingId]: {
                ...session,
                elapsedNotified: [...session.elapsedNotified, ...newElapsed],
              },
            },
          }))
        }

        const refreshed = get().sessions[bookingId] ?? session
        if (remainingMs <= 0 && !refreshed.expiredNotified) {
          const msg = 'Paid time is over. Extend 5 / 10 / 15 min to continue.'
          pushNotice(refreshed.customerId, 'Time ended', msg, `/bookings/${bookingId}`)
          pushNotice(refreshed.designerUserId, 'Time ended', msg, `/designer/bookings`)
          useUiStore.getState().pushToast(msg, 'info')
          set((state) => ({
            sessions: {
              ...state.sessions,
              [bookingId]: { ...refreshed, expiredNotified: true },
            },
          }))
          return
        }

        for (const warn of [5, 1]) {
          if (remainingMin === warn && !refreshed.remainingNotified.includes(warn) && remainingMs > 0) {
            const msg = `${warn} minute${warn === 1 ? '' : 's'} left in this session`
            pushNotice(refreshed.customerId, 'Time check', msg, `/bookings/${bookingId}`)
            pushNotice(refreshed.designerUserId, 'Time check', msg, `/designer/bookings`)
            useUiStore.getState().pushToast(msg, 'info')
            set((state) => ({
              sessions: {
                ...state.sessions,
                [bookingId]: {
                  ...refreshed,
                  remainingNotified: [...refreshed.remainingNotified, warn],
                },
              },
            }))
          }
        }
      },

      clear: (bookingId) =>
        set((state) => {
          const next = { ...state.sessions }
          delete next[bookingId]
          return { sessions: next }
        }),
    }),
    { name: 'ss-live-sessions' },
  ),
)
