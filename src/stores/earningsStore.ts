import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mockEarnings } from '../data/mock'
import { createId } from '../lib/format'
import type { Booking, EarningTransaction } from '../types'

interface EarningsState {
  transactions: EarningTransaction[]
  addFromBooking: (booking: Booking) => void
}

export const useEarningsStore = create<EarningsState>()(
  persist(
    (set, get) => ({
      transactions: mockEarnings,
      addFromBooking: (booking) => {
        if (get().transactions.some((item) => item.bookingId === booking.id)) return
        const labels = {
          CHAT: 'Chat Consultation',
          VOICE: 'Voice Consultation',
          VIDEO: 'Video Consultation',
        } as const
        const transaction: EarningTransaction = {
          id: createId('earn'),
          designerId: booking.designerId,
          bookingId: booking.id,
          amount: booking.price,
          type: booking.type,
          status: 'PENDING_PAYOUT',
          createdAt: new Date().toISOString(),
          label: labels[booking.type],
        }
        set((state) => ({ transactions: [transaction, ...state.transactions] }))
      },
    }),
    { name: 'ss-earnings' },
  ),
)
