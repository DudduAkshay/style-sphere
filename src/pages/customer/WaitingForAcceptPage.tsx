import { useEffect } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { StickyCta } from '../../components/ui/StickyCta'
import { consultationLabel, formatINR } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { useUiStore } from '../../stores/uiStore'

export function WaitingForAcceptPage() {
  const { bookingId = '' } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const pushToast = useUiStore((state) => state.pushToast)
  useBookingStore((state) => state.bookings)
  const booking = BookingService.getById(bookingId)
  const designer = booking ? DesignerService.getById(booking.designerId) : undefined

  useEffect(() => {
    if (!booking || !user) return
    if (booking.status === 'IN_PROGRESS' || booking.status === 'CONFIRMED') {
      pushToast('Designer accepted — starting together', 'success')
      navigate(BookingService.sessionPath(booking, 'CUSTOMER'), { replace: true })
    }
  }, [booking?.status, booking?.id, user, navigate, pushToast])

  if (!user) return <Navigate to="/login" replace />
  if (!booking || !designer) {
    return <p className="text-sm text-muted">Request not found.</p>
  }

  if (booking.status === 'REJECTED' || booking.status === 'CANCELLED') {
    return (
      <div className="text-center">
        <PageHeader title="Request closed" backTo="/bookings" />
        <p className="mt-6 font-display text-3xl">
          {booking.status === 'REJECTED' ? 'Declined' : 'Cancelled'}
        </p>
        <p className="mt-2 text-sm text-muted">
          {booking.status === 'REJECTED'
            ? 'The designer declined. Your wallet was refunded.'
            : 'This request was cancelled.'}
        </p>
        <StickyCta>
          <Link
            to="/explore"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-lavender text-sm font-semibold text-white"
          >
            Find another designer
          </Link>
        </StickyCta>
      </div>
    )
  }

  return (
    <div className="text-center">
      <PageHeader title="Waiting" backTo={`/bookings/${booking.id}`} />
      <div className="mx-auto mt-2 flex h-20 w-20 items-center justify-center">
        <Avatar src={designer.avatarUrl} alt={designer.name} size={80} online={designer.online} />
      </div>
      <p className="mt-5 font-display text-3xl">Request sent</p>
      <p className="mt-2 text-sm text-muted">
        Waiting for <span className="font-medium text-ink">{designer.name}</span> to accept your{' '}
        {consultationLabel(booking.type).toLowerCase()}.
      </p>

      <Card className="mt-6 p-4 text-left text-sm">
        <div className="flex justify-between">
          <span className="text-muted">Type</span>
          <span className="font-medium">{consultationLabel(booking.type)}</span>
        </div>
        <div className="mt-2 flex justify-between">
          <span className="text-muted">Duration</span>
          <span className="font-medium">{booking.duration} min</span>
        </div>
        <div className="mt-2 flex justify-between">
          <span className="text-muted">Held in wallet</span>
          <span className="font-medium text-gold-deep">{formatINR(booking.total)}</span>
        </div>
        <p className="mt-3 text-xs text-muted">
          Session timer starts for both of you only after she accepts. If she declines, you are
          refunded automatically.
        </p>
      </Card>

      <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted">
        <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-lavender" />
        Waiting for acceptance…
      </div>

      <StickyCta>
        <Button
          fullWidth
          variant="soft"
          onClick={() => {
            void BookingService.cancel(booking.id)
              .then(() => {
                pushToast('Request cancelled — wallet refunded', 'info')
                navigate('/bookings', { replace: true })
              })
              .catch((err) =>
                pushToast(err instanceof Error ? err.message : 'Could not cancel', 'error'),
              )
          }}
        >
          Cancel request
        </Button>
      </StickyCta>
    </div>
  )
}
