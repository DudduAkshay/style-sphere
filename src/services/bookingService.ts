import { BOOKING_STATUSES, SERVICE_FEE_INR } from '../constants'
import { createId, wait } from '../lib/format'
import { useBookingStore } from '../stores/bookingStore'
import { useEarningsStore } from '../stores/earningsStore'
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

  async setStatus(id: string, status: BookingStatus): Promise<Booking> {
    await wait(400)
    const current = this.getById(id)
    if (!current) throw new Error('Booking not found.')
    useBookingStore.getState().setStatus(id, status)
    const updated = { ...current, status }
    if (status === BOOKING_STATUSES.COMPLETED) {
      useEarningsStore.getState().addFromBooking(updated)
    }
    return updated
  },

  async accept(id: string) {
    return this.setStatus(id, BOOKING_STATUSES.CONFIRMED)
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
}
