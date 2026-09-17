import { create } from 'zustand'
import type { CallStatus } from '../types'

interface CallSession {
  bookingId: string | null
  callId: string | null
  status: CallStatus
  muted: boolean
  speakerOn: boolean
  cameraOn: boolean
  startedAt: number | null
  durationSeconds: number
  error: string | null
}

interface CallState {
  voice: CallSession
  video: CallSession
  incoming: {
    bookingId: string
    callId: string
    callType: 'VOICE' | 'VIDEO'
    customerName?: string
  } | null
  patchVoice: (patch: Partial<CallSession>) => void
  patchVideo: (patch: Partial<CallSession>) => void
  setIncoming: (incoming: CallState['incoming']) => void
  resetVoice: () => void
  resetVideo: () => void
}

const idleSession: CallSession = {
  bookingId: null,
  callId: null,
  status: 'idle',
  muted: false,
  speakerOn: true,
  cameraOn: true,
  startedAt: null,
  durationSeconds: 0,
  error: null,
}

export const useCallStore = create<CallState>((set) => ({
  voice: idleSession,
  video: idleSession,
  incoming: null,
  patchVoice: (patch) => set((state) => ({ voice: { ...state.voice, ...patch } })),
  patchVideo: (patch) => set((state) => ({ video: { ...state.video, ...patch } })),
  setIncoming: (incoming) => set({ incoming }),
  resetVoice: () => set({ voice: { ...idleSession } }),
  resetVideo: () => set({ video: { ...idleSession } }),
}))
