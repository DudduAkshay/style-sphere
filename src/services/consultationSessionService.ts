import { consultationPrice, createId, formatINR } from '../lib/format'
import { useEarningsStore } from '../stores/earningsStore'
import { extensionPrice, useSessionStore } from '../stores/sessionStore'
import { WalletService } from './walletService'
import { DesignerService } from './designerService'
import type { Booking, Designer } from '../types'

export const ConsultationSessionService = {
  ensureStarted(booking: Booking, designer: Designer) {
    return useSessionStore.getState().startFromBooking(booking, designer)
  },

  get(bookingId: string) {
    return useSessionStore.getState().get(bookingId)
  },

  remainingMs(bookingId: string) {
    const session = this.get(bookingId)
    if (!session) return 0
    return Math.max(0, session.endsAt - Date.now())
  },

  isExpired(bookingId: string) {
    const session = this.get(bookingId)
    if (!session) return false
    return session.endsAt <= Date.now()
  },

  tick(bookingId: string) {
    useSessionStore.getState().tick(bookingId)
  },

  rateLabel(designer: Designer, type: Booking['type']) {
    const basis = designer.priceBasisMinutes || 15
    return `${formatINR(designer.pricing[type])} / ${basis} min`
  },

  quoteExtension(designer: Designer, type: Booking['type'], minutes: number) {
    return extensionPrice(designer, type, minutes)
  },

  /**
   * Customer pays extension from wallet → designer pending payout immediately.
   * Session clock extends by the purchased minutes.
   */
  purchaseExtension(opts: {
    booking: Booking
    designer: Designer
    minutes: 5 | 10 | 15
    customerId: string
  }) {
    const { booking, designer, minutes, customerId } = opts
    const amount = consultationPrice(
      designer.pricing[booking.type],
      minutes,
      designer.priceBasisMinutes || 15,
    )
    if (amount <= 0) throw new Error('Invalid extension price.')
    WalletService.get(customerId)
    const holdId = `${booking.id}-ext-${createId('x')}`
    WalletService.hold(customerId, amount, holdId, `+${minutes} min ${booking.type.toLowerCase()} extension`)
    WalletService.releaseConsultation({
      customerId,
      designerUserId: designer.userId,
      bookingId: holdId,
      designerAmount: amount,
      platformFee: 0,
    })
    useEarningsStore.getState().addFromBooking({
      ...booking,
      id: holdId,
      duration: minutes,
      price: amount,
      serviceFee: 0,
      total: amount,
      status: 'COMPLETED',
    })
    const session = useSessionStore.getState().extend(booking.id, minutes)
    if (!session) {
      // Start if somehow missing
      this.ensureStarted({ ...booking, duration: minutes }, designer)
      useSessionStore.getState().extend(booking.id, minutes)
    }
    return { amount, minutes }
  },

  designerForBooking(booking: Booking) {
    return DesignerService.getById(booking.designerId)
  },
}
