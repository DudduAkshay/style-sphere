import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { useUiStore } from '../../stores/uiStore'

/** Designer-side alert when a new PENDING consult request arrives. */
export function IncomingRequestListener() {
  const user = useAuthStore((state) => state.user)
  const bookings = useBookingStore((state) => state.bookings)
  const pushToast = useUiStore((state) => state.pushToast)
  const navigate = useNavigate()
  const seen = useRef<Set<string>>(new Set())
  const ready = useRef(false)

  useEffect(() => {
    if (!user || user.role !== 'DESIGNER') return
    const designer = DesignerService.getByUserId(user.id)
    if (!designer) return

    const pending = bookings.filter(
      (b) => b.designerId === designer.id && b.status === 'PENDING',
    )

    if (!ready.current) {
      pending.forEach((b) => seen.current.add(b.id))
      ready.current = true
      return
    }

    for (const booking of pending) {
      if (seen.current.has(booking.id)) continue
      seen.current.add(booking.id)
      const label =
        booking.type === 'CHAT' ? 'chat' : booking.type === 'VOICE' ? 'voice' : 'video'
      pushToast(
        `New ${label} request from ${booking.customerName ?? 'a client'}`,
        'info',
      )
      // Soft nudge toward Requests if not already there
      if (!window.location.pathname.includes('/designer/requests')) {
        navigate('/designer/requests')
      }
    }
  }, [bookings, user, pushToast, navigate])

  return null
}
