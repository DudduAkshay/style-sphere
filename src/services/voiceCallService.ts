import { useCallStore } from '../stores/callStore'
import type { CallStatus } from '../types'

let timer: number | undefined
let connectTimer: number | undefined

function clearTimers() {
  if (timer) window.clearInterval(timer)
  if (connectTimer) window.clearTimeout(connectTimer)
  timer = undefined
  connectTimer = undefined
}

export const VoiceCallService = {
  async join(bookingId: string): Promise<void> {
    clearTimers()
    useCallStore.getState().patchVoice({
      bookingId,
      status: 'connecting',
      muted: false,
      speakerOn: true,
      startedAt: null,
      durationSeconds: 0,
    })
    connectTimer = window.setTimeout(() => {
      useCallStore.getState().patchVoice({
        status: 'connected',
        startedAt: Date.now(),
      })
      timer = window.setInterval(() => {
        const session = useCallStore.getState().voice
        if (session.status !== 'connected' || !session.startedAt) return
        useCallStore.getState().patchVoice({
          durationSeconds: Math.floor((Date.now() - session.startedAt) / 1000),
        })
      }, 1000)
    }, 1600)
  },

  simulateReconnect() {
    useCallStore.getState().patchVoice({ status: 'reconnecting' })
    window.setTimeout(() => {
      const session = useCallStore.getState().voice
      if (session.status === 'reconnecting') {
        useCallStore.getState().patchVoice({ status: 'connected' })
      }
    }, 1400)
  },

  toggleMute() {
    const session = useCallStore.getState().voice
    useCallStore.getState().patchVoice({ muted: !session.muted })
  },

  toggleSpeaker() {
    const session = useCallStore.getState().voice
    useCallStore.getState().patchVoice({ speakerOn: !session.speakerOn })
  },

  async leave(): Promise<void> {
    clearTimers()
    useCallStore.getState().patchVoice({ status: 'ended' })
  },

  reset() {
    clearTimers()
    useCallStore.getState().resetVoice()
  },

  getStatus(): CallStatus {
    return useCallStore.getState().voice.status
  },
}
