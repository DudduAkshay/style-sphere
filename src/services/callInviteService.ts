import { createId, wait } from '../lib/format'
import { useCallInviteStore } from '../stores/callInviteStore'
import { NotificationService } from './notificationService'
import type { CallInvite, CallInviteStatus } from '../types'

export const CallInviteService = {
  list() {
    return useCallInviteStore.getState().invites
  },

  ringingFor(userId: string): CallInvite | undefined {
    return useCallInviteStore
      .getState()
      .invites.find((item) => item.toUserId === userId && item.status === 'ringing')
  },

  forBooking(bookingId: string): CallInvite | undefined {
    return useCallInviteStore.getState().invites.find((item) => item.bookingId === bookingId)
  },

  async ring(input: {
    bookingId: string
    type: 'VOICE' | 'VIDEO'
    fromUserId: string
    toUserId: string
  }): Promise<CallInvite> {
    const existing = this.forBooking(input.bookingId)
    if (existing && existing.status === 'ringing') return existing
    const invite: CallInvite = {
      id: createId('call'),
      status: 'ringing',
      createdAt: new Date().toISOString(),
      ...input,
    }
    useCallInviteStore.getState().upsert(invite)
    NotificationService.push({
      userId: input.toUserId,
      kind: 'call',
      title: input.type === 'VIDEO' ? 'Incoming video call' : 'Incoming voice call',
      body: 'A customer is requesting a simulated consultation. This is not a live phone or WebRTC call.',
      href: input.type === 'VIDEO' ? `/designer/call/video/${input.bookingId}` : `/designer/call/voice/${input.bookingId}`,
    })
    return invite
  },

  async setStatus(id: string, status: CallInviteStatus): Promise<CallInvite> {
    await wait(120)
    const current = useCallInviteStore.getState().invites.find((item) => item.id === id)
    if (!current) throw new Error('Call request not found.')
    const next = { ...current, status }
    useCallInviteStore.getState().upsert(next)
    return next
  },
}
