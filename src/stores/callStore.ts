import { create } from 'zustand'
import type { CallStatus } from '../types'

interface CallSession {
  bookingId: string | null
  status: CallStatus
  muted: boolean
  speakerOn: boolean
  cameraOn: boolean
  startedAt: number | null
  durationSeconds: number
}

interface CallState {
  voice: CallSession
  video: CallSession
  patchVoice: (patch: Partial<CallSession>) => void
  patchVideo: (patch: Partial<CallSession>) => void
  resetVoice: () => void
  resetVideo: () => void
}

const idleSession: CallSession = {
  bookingId: null,
  status: 'idle',
  muted: false,
  speakerOn: true,
  cameraOn: true,
  startedAt: null,
  durationSeconds: 0,
}

export const useCallStore = create<CallState>((set) => ({
  voice: idleSession,
  video: idleSession,
  patchVoice: (patch) => set((state) => ({ voice: { ...state.voice, ...patch } })),
  patchVideo: (patch) => set((state) => ({ video: { ...state.video, ...patch } })),
  resetVoice: () => set({ voice: { ...idleSession } }),
  resetVideo: () => set({ video: { ...idleSession } }),
}))
