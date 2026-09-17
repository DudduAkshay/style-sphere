import { LiveKitCallService } from './livekitCallService'
import { useCallStore } from '../stores/callStore'
import type { CallStatus } from '../types'

export const VoiceCallService = {
  async join(bookingId: string): Promise<void> {
    try {
      await LiveKitCallService.join(bookingId, 'VOICE', 'join')
    } catch (error) {
      useCallStore.getState().patchVoice({
        status: 'ended',
        error: error instanceof Error ? error.message : 'Voice call failed',
      })
      throw error
    }
  },

  async accept(bookingId: string): Promise<void> {
    await LiveKitCallService.accept(bookingId, 'VOICE')
  },

  async reject(bookingId: string): Promise<void> {
    await LiveKitCallService.reject(bookingId, 'VOICE')
  },

  async miss(bookingId: string): Promise<void> {
    await LiveKitCallService.miss(bookingId, 'VOICE')
  },

  toggleMute() {
    void LiveKitCallService.toggleMute('VOICE')
  },

  toggleSpeaker() {
    LiveKitCallService.toggleSpeaker('VOICE')
  },

  async leave(): Promise<void> {
    await LiveKitCallService.leave('VOICE')
  },

  reset() {
    void LiveKitCallService.reset('VOICE')
  },

  softDisconnect() {
    void LiveKitCallService.softDisconnect()
  },

  getStatus(): CallStatus {
    return useCallStore.getState().voice.status
  },
}
