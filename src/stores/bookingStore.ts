import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mockBookings } from '../data/mock'
import type { Booking, BookingStatus } from '../types'

interface BookingState {
  bookings: Booking[]
  upsert: (booking: Booking) => void
  setStatus: (id: string, status: BookingStatus) => void
  patch: (id: string, patch: Partial<Booking>) => void
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      bookings: mockBookings,
      upsert: (booking) =>
        set((state) => {
          const exists = state.bookings.some((item) => item.id === booking.id)
          return {
            bookings: exists
              ? state.bookings.map((item) => (item.id === booking.id ? booking : item))
              : [booking, ...state.bookings],
          }
        }),
      setStatus: (id, status) =>
        set((state) => ({
          bookings: state.bookings.map((item) => (item.id === id ? { ...item, status } : item)),
        })),
      patch: (id, patch) =>
        set((state) => ({
          bookings: state.bookings.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        })),
    }),
    { name: 'ss-bookings' },
  ),
)
