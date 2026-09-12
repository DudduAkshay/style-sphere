import type { Booking, DesignerAvailability, TimeSlot, Weekday } from '../types'
import { timeToMinutes, minutesToTime, weekdayFromISO } from './format'

export function generateAvailableSlots(
  availability: DesignerAvailability,
  date: string,
  duration: number,
  existingBookings: Booking[],
): TimeSlot[] {
  if (!availability.durations.includes(duration)) return []
  if (availability.blockedDates.includes(date)) return []

  const weekday = weekdayFromISO(date) as Weekday
  const day = availability.weekly[weekday]
  if (!day?.enabled) return []

  const start = timeToMinutes(day.start)
  const end = timeToMinutes(day.end)
  const buffer = availability.bufferMinutes
  const slots: TimeSlot[] = []

  const busy = existingBookings
    .filter(
      (booking) =>
        booking.date === date &&
        booking.status !== 'CANCELLED' &&
        booking.status !== 'REJECTED' &&
        booking.status !== 'NO_SHOW',
    )
    .map((booking) => ({
      start: timeToMinutes(booking.startTime),
      end: timeToMinutes(booking.endTime) + buffer,
    }))

  const breaks = day.breaks.map((item) => ({
    start: timeToMinutes(item.start),
    end: timeToMinutes(item.end),
  }))

  for (let cursor = start; cursor + duration <= end; cursor += 15) {
    const slotEnd = cursor + duration
    const overlapsBreak = breaks.some((item) => cursor < item.end && slotEnd > item.start)
    const overlapsBusy = busy.some((item) => cursor < item.end && slotEnd > item.start)
    if (!overlapsBreak && !overlapsBusy) {
      slots.push({
        startTime: minutesToTime(cursor),
        endTime: minutesToTime(slotEnd),
      })
    }
  }

  return slots
}

export function hasSlotsToday(
  availability: DesignerAvailability,
  date: string,
  bookings: Booking[],
): boolean {
  return availability.durations.some(
    (duration) => generateAvailableSlots(availability, date, duration, bookings).length > 0,
  )
}
