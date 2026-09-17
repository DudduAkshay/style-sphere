import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { isUuid } from '../lib/ids'
import type { Booking, BookingStatus } from '../types'

interface BookingState {
  bookings: Booking[]
  setBookings: (bookings: Booking[]) => void
  upsert: (booking: Booking) => void
  setStatus: (id: string, status: BookingStatus) => void
  /** Local (non-UUID) bookings that should survive Supabase refreshes */
  localBookings: () => Booking[]
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      bookings: [],
      setBookings: (bookings) => set({ bookings }),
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
          bookings: state.bookings.map((item) =>
            item.id === id ? { ...item, status } : item,
          ),
        })),
      localBookings: () => get().bookings.filter((booking) => !isUuid(booking.id)),
    }),
    {
      name: 'ss-bookings-local',
      partialize: (state) => ({
        bookings: state.bookings.filter((booking) => !isUuid(booking.id)),
      }),
      merge: (persisted, current) => {
        const saved = persisted as { bookings?: Booking[] } | undefined
        const local = saved?.bookings ?? []
        return {
          ...current,
          bookings: local,
        }
      },
    },
  ),
)
