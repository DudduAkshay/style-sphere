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

export const VideoCallService = {
  async join(bookingId: string): Promise<void> {
    clearTimers()
    useCallStore.getState().patchVideo({
      bookingId,
      status: 'connecting',
      muted: false,
      speakerOn: true,
      cameraOn: true,
      startedAt: null,
      durationSeconds: 0,
    })
    connectTimer = window.setTimeout(() => {
      useCallStore.getState().patchVideo({
        status: 'connected',
        startedAt: Date.now(),
      })
      timer = window.setInterval(() => {
        const session = useCallStore.getState().video
        if (session.status !== 'connected' || !session.startedAt) return
        useCallStore.getState().patchVideo({
          durationSeconds: Math.floor((Date.now() - session.startedAt) / 1000),
        })
      }, 1000)
    }, 1800)
  },

  prepare(bookingId: string) {
    useCallStore.getState().patchVideo({
      bookingId,
      status: 'waiting',
      durationSeconds: 0,
      startedAt: null,
    })
  },

  toggleMute() {
    const session = useCallStore.getState().video
    useCallStore.getState().patchVideo({ muted: !session.muted })
  },

  toggleCamera() {
    const session = useCallStore.getState().video
    useCallStore.getState().patchVideo({ cameraOn: !session.cameraOn })
  },

  toggleSpeaker() {
    const session = useCallStore.getState().video
    useCallStore.getState().patchVideo({ speakerOn: !session.speakerOn })
  },

  async leave(): Promise<void> {
    clearTimers()
    useCallStore.getState().patchVideo({ status: 'ended' })
  },

  reset() {
    clearTimers()
    useCallStore.getState().resetVideo()
  },

  getStatus(): CallStatus {
    return useCallStore.getState().video.status
  },
}
