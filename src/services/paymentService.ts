import { createId, wait } from '../lib/format'
import { usePaymentStore } from '../stores/paymentStore'
import type { BookingDraft, Payment } from '../types'

export const PaymentService = {
  async charge(draft: BookingDraft): Promise<Payment> {
    usePaymentStore.getState().setDraft(draft)
    usePaymentStore.getState().setStatus('loading')
    try {
      await wait(1400)
      if (draft.total <= 0) {
        throw new Error('Invalid payment amount.')
      }
      const payment: Payment = {
        id: createId('pay'),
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
}
