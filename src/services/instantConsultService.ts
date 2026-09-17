import { SERVICE_FEE_INR } from '../constants'
import {
  computeEndTime,
  consultationPrice,
  createId,
  formatINR,
  todayISO,
} from '../lib/format'
import { useBookingStore } from '../stores/bookingStore'
import { useNotificationStore } from '../stores/notificationStore'
import type { Booking, BookingDraft, ConsultationType, Designer } from '../types'
import { BookingService } from './bookingService'
import { PaymentService } from './paymentService'
import { WalletService } from './walletService'

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function nowStartTime() {
  const now = new Date()
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`
}

function pushNotice(
  userId: string,
  title: string,
  body: string,
  href?: string,
  kind: 'booking' | 'payment' | 'reminder' = 'booking',
) {
  const note = {
    id: createId('ntf'),
    userId,
    kind,
    title,
    body,
    href,
    read: false,
    createdAt: new Date().toISOString(),
  }
  useNotificationStore.setState((state) => ({
    notifications: [note, ...state.notifications],
  }))
}

export const InstantConsultService = {
  packMinutes(designer: Designer): number[] {
    const basis = designer.priceBasisMinutes || 15
    const packs = [basis, basis * 2, basis * 3].filter((m) => m <= 60)
    return packs.length ? packs : [15, 30, 45]
  },

  buildDraft(opts: {
    designer: Designer
    type: ConsultationType
    duration: number
    note?: string
  }): BookingDraft {
    const { designer, type, duration, note } = opts
    const startTime = nowStartTime()
    const price = consultationPrice(
      designer.pricing[type],
      duration,
      designer.priceBasisMinutes || 15,
    )
    return {
      designerId: designer.id,
      type,
      duration,
      date: todayISO(),
      startTime,
      endTime: computeEndTime(startTime, duration),
      price,
      serviceFee: SERVICE_FEE_INR,
      total: price + SERVICE_FEE_INR,
      note,
      instant: true,
    }
  },

  sessionPath(booking: Booking, role: 'CUSTOMER' | 'DESIGNER' = 'CUSTOMER'): string {
    if (booking.type === 'CHAT') {
      return role === 'DESIGNER' ? `/designer/messages/${booking.id}` : `/chat/${booking.id}`
    }
    if (booking.type === 'VOICE') {
      return role === 'DESIGNER'
        ? `/designer/call/voice/${booking.id}`
        : `/call/voice/${booking.id}`
    }
    return role === 'DESIGNER'
      ? `/designer/call/video/${booking.id}`
      : `/call/video/${booking.id}`
  },

  waitingPath(bookingId: string): string {
    return `/bookings/${bookingId}/waiting`
  },

  ctaLabel(type: ConsultationType): string {
    if (type === 'CHAT') return 'Chat now'
    if (type === 'VOICE') return 'Voice now'
    return 'Video now'
  },

  requestLabel(type: ConsultationType): string {
    if (type === 'CHAT') return 'Send chat request'
    if (type === 'VOICE') return 'Send voice request'
    return 'Send video request'
  },

  /**
   * Customer pays into escrow and sends a PENDING request.
   * Live session starts only after the designer accepts.
   */
  async requestNow(opts: {
    customerId: string
    customerName?: string
    designer: Designer
    type: ConsultationType
    duration: number
    note?: string
  }): Promise<{ booking: Booking; path: string; amount: number }> {
    const { customerId, customerName, designer, type, duration, note } = opts
    if (!designer.online) {
      throw new Error(`${designer.name} is offline. Schedule a session instead.`)
    }

    const draft = this.buildDraft({ designer, type, duration, note })
    const wallet = WalletService.get(customerId)
    if (wallet.balance < draft.total) {
      throw new Error(
        `Need ${formatINR(draft.total)} in wallet (you have ${formatINR(wallet.balance)}). Top up to continue.`,
      )
    }

    // Always PENDING — designer must accept before either side goes live.
    let booking = await BookingService.create(customerId, draft)
    booking = {
      ...booking,
      instant: true,
      customerName: customerName ?? booking.customerName,
    }
    useBookingStore.getState().upsert(booking)

    try {
      await PaymentService.chargeFromWallet({
        userId: customerId,
        bookingId: booking.id,
        draft,
      })
    } catch (err) {
      await BookingService.cancel(booking.id)
      throw err
    }

    pushNotice(
      designer.userId,
      'New consult request',
      `${customerName ?? 'A client'} wants ${this.ctaLabel(type).toLowerCase()} · ${duration} min · ${formatINR(draft.total)}`,
      '/designer/requests',
    )
    pushNotice(
      customerId,
      'Request sent',
      `Waiting for ${designer.name} to accept your ${type.toLowerCase()} request.`,
      this.waitingPath(booking.id),
      'payment',
    )

    return { booking, path: this.waitingPath(booking.id), amount: draft.total }
  },
}
