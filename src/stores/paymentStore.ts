import { create } from 'zustand'
import type { AsyncStatus, BookingDraft, Payment } from '../types'

interface PaymentState {
  draft: BookingDraft | null
  lastPayment: Payment | null
  status: AsyncStatus
  error: string | null
  setDraft: (draft: BookingDraft | null) => void
  setStatus: (status: AsyncStatus, error?: string | null) => void
  setPayment: (payment: Payment | null) => void
}

export const usePaymentStore = create<PaymentState>((set) => ({
  draft: null,
  lastPayment: null,
  status: 'idle',
  error: null,
  setDraft: (draft) => set({ draft }),
  setStatus: (status, error = null) => set({ status, error }),
  setPayment: (lastPayment) => set({ lastPayment }),
}))
