import { createId, wait } from '../lib/format'
import { usePaymentStore } from '../stores/paymentStore'
import { WalletService } from './walletService'
import type { BookingDraft, Payment, PaymentMethod } from '../types'

export const PaymentService = {
  /**
   * Holds consultation total in the customer wallet escrow (prototype payment).
   * Designer receives funds only after a successful session release.
   */
  async chargeFromWallet(opts: {
    userId: string
    bookingId: string
    draft: BookingDraft
  }): Promise<Payment> {
    const { userId, bookingId, draft } = opts
    usePaymentStore.getState().setDraft(draft)
    usePaymentStore.getState().setStatus('loading')
    try {
      await wait(600)
      if (draft.total <= 0) throw new Error('Invalid payment amount.')
      WalletService.get(userId)
      WalletService.hold(
        userId,
        draft.total,
        bookingId,
        `${draft.type} consultation hold`,
      )
      const payment: Payment = {
        id: createId('pay'),
        bookingId,
        amount: draft.total,
        currency: 'INR',
        status: 'SUCCESS',
        provider: 'mock',
        createdAt: new Date().toISOString(),
      }
      usePaymentStore.getState().setPayment(payment)
      usePaymentStore.getState().setStatus('success')
      return payment
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Payment could not be processed.'
      usePaymentStore.getState().setStatus('error', message)
      throw new Error(message)
    }
  },

  /** @deprecated use chargeFromWallet */
  async charge(
    draft: BookingDraft,
    meta?: { method?: PaymentMethod; methodLabel?: string },
  ): Promise<Payment> {
    usePaymentStore.getState().setDraft(draft)
    usePaymentStore.getState().setStatus('loading')
    try {
      await wait(400)
      const payment: Payment = {
        id: createId('pay'),
        amount: draft.total,
        currency: 'INR',
        status: 'SUCCESS',
        provider: 'mock',
        method: meta?.method,
        methodLabel: meta?.methodLabel,
        createdAt: new Date().toISOString(),
      }
      usePaymentStore.getState().setPayment(payment)
      usePaymentStore.getState().setStatus('success')
      return payment
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Payment could not be processed.'
      usePaymentStore.getState().setStatus('error', message)
      throw new Error(message)
    }
  },
}
