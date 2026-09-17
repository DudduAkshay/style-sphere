import { CalendarPlus, Check, MessageCircle } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { consultationLabel, formatDate, formatINR, formatTime } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { useBookingStore } from '../../stores/bookingStore'
import { usePaymentStore } from '../../stores/paymentStore'
import { useUiStore } from '../../stores/uiStore'

export function BookingConfirmedPage() {
  const { bookingId = '' } = useParams()
  const pushToast = useUiStore((state) => state.pushToast)
  useBookingStore((state) => state.bookings)
  const payment = usePaymentStore((state) => state.lastPayment)
  const booking = BookingService.getById(bookingId)
  const designer = booking ? DesignerService.getById(booking.designerId) : undefined

  if (!booking || !designer) {
    return <p className="text-sm text-muted">Booking not found.</p>
  }

  return (
    <div className="text-center">
      <PageHeader title="Confirmed" backTo="/bookings" />
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success animate-fade-up">
        <Check size={28} />
      </div>
      <p className="mt-4 font-display text-3xl">You&apos;re Booked!</p>
      <p className="mt-2 text-sm text-muted">
        {designer.name} will confirm shortly. Your consultation is on your calendar.
      </p>
      <Card className="mt-6 p-4 text-left text-sm">
        <p className="font-medium">{designer.name}</p>
        <p className="mt-1 text-muted">{consultationLabel(booking.type)}</p>
        <p className="mt-1 text-muted">
          {formatDate(booking.date)} · {formatTime(booking.startTime)} · {booking.duration} min
        </p>
        <p className="mt-2 text-gold-deep">{formatINR(booking.total)} paid</p>
        {payment?.methodLabel ? (
          <p className="mt-1 text-xs text-muted">via {payment.methodLabel} · {payment.id}</p>
        ) : null}
      </Card>

      <div className="mt-6 grid gap-2">
        <button
          type="button"
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-line bg-cream text-sm font-semibold"
          onClick={() =>
            pushToast(
              `Added: ${formatDate(booking.date)} at ${formatTime(booking.startTime)} (demo calendar)`,
              'success',
            )
          }
        >
          <CalendarPlus size={18} /> Add to Calendar
        </button>
        <Link
          to={`/bookings/${booking.id}`}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-lavender text-sm font-semibold text-white"
        >
          Open Booking
        </Link>
        <Link
          to={`/chat/${booking.id}`}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-line bg-cream text-sm font-semibold"
        >
          <MessageCircle size={18} /> Message Designer
        </Link>
      </div>
    </div>
  )
}
