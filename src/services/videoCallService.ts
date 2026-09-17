import { LiveKitCallService } from './livekitCallService'
import { useCallStore } from '../stores/callStore'
import type { CallStatus } from '../types'

export const VideoCallService = {
  prepare(bookingId: string) {
    useCallStore.getState().patchVideo({
      bookingId,
      status: 'waiting',
      durationSeconds: 0,
      startedAt: null,
      error: null,
    })
  },

  bindElements(localVideo: HTMLVideoElement | null, remoteVideo: HTMLVideoElement | null) {
    LiveKitCallService.bindElements({ localVideo, remoteVideo })
  },

  async join(bookingId: string): Promise<void> {
    try {
      await LiveKitCallService.join(bookingId, 'VIDEO', 'join')
    } catch (error) {
      useCallStore.getState().patchVideo({
        status: 'ended',
        error: error instanceof Error ? error.message : 'Video call failed',
      })
      throw error
    }
  },

  async accept(bookingId: string): Promise<void> {
    await LiveKitCallService.accept(bookingId, 'VIDEO')
  },

  async reject(bookingId: string): Promise<void> {
    await LiveKitCallService.reject(bookingId, 'VIDEO')
  },

  async miss(bookingId: string): Promise<void> {
    await LiveKitCallService.miss(bookingId, 'VIDEO')
  },

  toggleMute() {
    void LiveKitCallService.toggleMute('VIDEO')
  },

  toggleCamera() {
    void LiveKitCallService.toggleCamera()
  },

  toggleSpeaker() {
    LiveKitCallService.toggleSpeaker('VIDEO')
  },

  async leave(): Promise<void> {
    await LiveKitCallService.leave('VIDEO')
  },

  reset() {
    void LiveKitCallService.reset('VIDEO')
  },

  softDisconnect() {
    void LiveKitCallService.softDisconnect()
  },

  getStatus(): CallStatus {
    return useCallStore.getState().video.status
  },
}
