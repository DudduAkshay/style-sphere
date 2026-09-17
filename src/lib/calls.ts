import type { Booking, ConsultationType, Role } from '../types'

export function chatPath(role: Role, bookingId: string) {
  return role === 'DESIGNER' ? `/designer/messages/${bookingId}` : `/chat/${bookingId}`
}

export function callPath(role: Role, type: Exclude<ConsultationType, 'CHAT'>, bookingId: string) {
  const prefix = role === 'DESIGNER' ? '/designer' : ''
  return type === 'VOICE' ? `${prefix}/call/voice/${bookingId}` : `${prefix}/call/video/${bookingId}`
}

export function canOpenChat(status: Booking['status']) {
  return ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED'].includes(status)
}

export function canStartCall(booking: Booking) {
  return (
    (booking.status === 'CONFIRMED' || booking.status === 'IN_PROGRESS') &&
    (booking.type === 'VOICE' || booking.type === 'VIDEO')
  )
}
