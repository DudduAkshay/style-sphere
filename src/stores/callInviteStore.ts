import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CallInvite } from '../types'

interface CallInviteState {
  invites: CallInvite[]
  upsert: (invite: CallInvite) => void
}

export const useCallInviteStore = create<CallInviteState>()(
  persist(
    (set) => ({
      invites: [],
      upsert: (invite) =>
        set((state) => ({
          invites: state.invites.some((item) => item.id === invite.id)
            ? state.invites.map((item) => (item.id === invite.id ? invite : item))
            : [invite, ...state.invites],
        })),
    }),
    { name: 'ss-call-invites' },
  ),
)
