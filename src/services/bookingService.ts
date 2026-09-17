import { BOOKING_STATUSES, SERVICE_FEE_INR } from '../constants'
import { createId, wait } from '../lib/format'
import { useBookingStore } from '../stores/bookingStore'
import { useEarningsStore } from '../stores/earningsStore'
import { NotificationService } from './notificationService'
import type { Booking, BookingDraft, BookingStatus } from '../types'

export const BookingService = {
  listForCustomer(customerId: string): Booking[] {
    return useBookingStore
      .getState()
      .bookings.filter((booking) => booking.customerId === customerId)
      .sort((a, b) => `${b.date}${b.startTime}`.localeCompare(`${a.date}${a.startTime}`))
  },

  listForDesigner(designerId: string): Booking[] {
    return useBookingStore
      .getState()
      .bookings.filter((booking) => booking.designerId === designerId)
      .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
  },

  getById(id: string): Booking | undefined {
    return useBookingStore.getState().bookings.find((booking) => booking.id === id)
  },

  async create(customerId: string, draft: BookingDraft): Promise<Booking> {
    await wait(700)
    const booking: Booking = {
      id: createId('bk'),
      customerId,
      designerId: draft.designerId,
      type: draft.type,
      duration: draft.duration,
      date: draft.date,
      startTime: draft.startTime,
      endTime: draft.endTime,
      price: draft.price,
      serviceFee: draft.serviceFee ?? SERVICE_FEE_INR,
      total: draft.total,
      status: BOOKING_STATUSES.PENDING,
      note: draft.note,
      createdAt: new Date().toISOString(),
    }
    useBookingStore.getState().upsert(booking)
    return booking
  },

  async patch(id: string, patch: Partial<Booking>): Promise<Booking> {
    await wait(200)
    const current = this.getById(id)
    if (!current) throw new Error('Booking not found.')
    const updated = { ...current, ...patch, id }
    useBookingStore.getState().upsert(updated)
    return updated
  },

  async setStatus(id: string, status: BookingStatus): Promise<Booking> {
    await wait(400)
    const current = this.getById(id)
    if (!current) throw new Error('Booking not found.')
    const extra: Partial<Booking> = { status }
    if (status === BOOKING_STATUSES.IN_PROGRESS && !current.consultationStartedAt) {
      extra.consultationStartedAt = new Date().toISOString()
    }
    if (status === BOOKING_STATUSES.COMPLETED) {
      extra.consultationEndedAt = new Date().toISOString()
    }
    const updated = { ...current, ...extra }
    useBookingStore.getState().upsert(updated)
    if (status === BOOKING_STATUSES.COMPLETED) {
      useEarningsStore.getState().addFromBooking(updated)
    }
    return updated
  },

  async accept(id: string) {
    const booking = await this.setStatus(id, BOOKING_STATUSES.CONFIRMED)
    NotificationService.push({
      userId: booking.customerId,
      kind: 'booking',
      title: 'Booking confirmed',
      body: 'Your designer accepted the consultation request.',
      href: `/bookings/${booking.id}`,
    })
    return booking
  },

  async reject(id: string) {
    return this.setStatus(id, BOOKING_STATUSES.REJECTED)
  },

  async cancel(id: string) {
    return this.setStatus(id, BOOKING_STATUSES.CANCELLED)
  },

  async start(id: string) {
    return this.setStatus(id, BOOKING_STATUSES.IN_PROGRESS)
  },

  async complete(id: string) {
    return this.setStatus(id, BOOKING_STATUSES.COMPLETED)
  },

  async reschedule(id: string, date: string, startTime: string, endTime: string) {
    return this.patch(id, { date, startTime, endTime, status: BOOKING_STATUSES.CONFIRMED })
  },
}
