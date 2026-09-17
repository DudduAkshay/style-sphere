import { Calendar, MessageCircle, RefreshCcw, Share2, XCircle } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { StickyCta } from '../../components/ui/StickyCta'
import { BOOKING_STATUS_LABELS } from '../../constants'
import { callPath, canStartCall } from '../../lib/calls'
import { consultationLabel, formatDate, formatINR, formatTime } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { useBookingStore } from '../../stores/bookingStore'
import { useUiStore } from '../../stores/uiStore'

export function BookingDetailPage() {
  const { bookingId = '' } = useParams()
  const navigate = useNavigate()
  useBookingStore((state) => state.bookings)
  const pushToast = useUiStore((state) => state.pushToast)
  const [busy, setBusy] = useState(false)
  const booking = BookingService.getById(bookingId)
  const designer = booking ? DesignerService.getById(booking.designerId) : undefined

  if (!booking || !designer) {
    return <p className="text-sm text-muted">Booking not found.</p>
  }

  const activeBooking = booking
  const canJoin = canStartCall(activeBooking)
  const canChat =
    activeBooking.status === 'CONFIRMED' || activeBooking.status === 'IN_PROGRESS'
  const canCancel = activeBooking.status === 'PENDING' || activeBooking.status === 'CONFIRMED'
  const waitingAccept = activeBooking.status === 'PENDING' && BookingService.isInstant(activeBooking)

  async function cancel() {
    setBusy(true)
    try {
      await BookingService.cancel(activeBooking.id)
      pushToast('Booking cancelled', 'info')
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not cancel booking', 'error')
    } finally {
      setBusy(false)
    }
  }

  const tone =
    booking.status === 'PENDING'
      ? 'warning'
      : booking.status === 'CANCELLED' || booking.status === 'REJECTED'
        ? 'danger'
        : booking.status === 'COMPLETED'
          ? 'lavender'
          : 'success'

  return (
    <div>
      <PageHeader
        title="Booking Details"
        backTo="/bookings"
        action={
          <button
            type="button"
            aria-label="Share"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream"
            onClick={() => {
              void navigator.clipboard?.writeText(`${designer.name} · ${formatDate(booking.date)} ${formatTime(booking.startTime)}`)
              pushToast('Booking details copied', 'success')
            }}
          >
            <Share2 size={18} />
          </button>
        }
      />

      <Card className="p-4">
        <div className="flex items-center gap-3">
          <Avatar src={designer.avatarUrl} alt={designer.name} size={64} online={designer.online} />
          <div>
            <p className="font-semibold">{designer.name}</p>
            <p className="text-sm text-muted">{consultationLabel(booking.type)}</p>
            <p className="mt-1 text-sm text-muted">
              {formatDate(booking.date)} · {formatTime(booking.startTime)} · {booking.duration} min
            </p>
          </div>
        </div>
        <div className="mt-3">
          <Badge tone={tone}>{BOOKING_STATUS_LABELS[booking.status]}</Badge>
        </div>
      </Card>

      <div className="mt-4 grid grid-cols-4 gap-2 text-center">
        {[
          {
            label: 'Reschedule',
            icon: RefreshCcw,
            onClick: () => navigate(`/designers/${designer.id}/book?type=${booking.type}`),
          },
          {
            label: 'Cancel',
            icon: XCircle,
            onClick: () => {
              if (canCancel) void cancel()
              else pushToast('This booking cannot be cancelled', 'info')
            },
          },
          {
            label: 'Calendar',
            icon: Calendar,
            onClick: () => pushToast(`${formatDate(booking.date)} at ${formatTime(booking.startTime)}`, 'info'),
          },
          {
            label: 'Chat',
            icon: MessageCircle,
            onClick: () => {
              if (canChat) navigate(`/chat/${booking.id}`)
            },
          },
        ].map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.label}
              type="button"
              disabled={busy}
              onClick={item.onClick}
              className="rounded-[1.1rem] border border-line bg-cream py-3"
            >
              <Icon className="mx-auto text-lavender" size={18} strokeWidth={1.7} />
              <span className="mt-1 block text-[11px] font-semibold">{item.label}</span>
            </button>
          )
        })}
      </div>

      <h2 className="mt-6 font-display text-2xl">Booking Summary</h2>
      <Card className="mt-3 divide-y divide-line p-4 text-sm">
        {[
          ['Service', consultationLabel(booking.type)],
          ['Expert', designer.name],
          ['Date & Time', `${formatDate(booking.date)} · ${formatTime(booking.startTime)}`],
          ['Duration', `${booking.duration} min`],
          ['Amount', formatINR(booking.total)],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
            <span className="text-muted">{label}</span>
            <span className="text-right font-medium">{value}</span>
          </div>
        ))}
      </Card>

      <h2 className="mt-6 font-display text-2xl">How it works</h2>
      <ol className="mt-3 space-y-3">
        {[
          'Join the scheduled chat or call at the booked time.',
          'Discuss your style, outfit or occasion.',
          'Receive personalized recommendations.',
        ].map((step, index) => (
          <li key={step} className="flex gap-3 text-sm">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lavender-soft text-xs font-semibold text-lavender">
              {index + 1}
            </span>
            <span className="pt-1 text-muted">{step}</span>
          </li>
        ))}
      </ol>

      <h2 className="mt-6 font-display text-2xl">Payment & outcome</h2>
      <Card className="mt-3 space-y-3 p-4 text-sm">
        <p className="text-muted">
          Escrow total {formatINR(booking.total)}. Release pays the designer (weekly payout). Complaint
          refunds your wallet.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button
            variant="secondary"
            disabled={busy || booking.status === 'COMPLETED' || booking.status === 'CANCELLED'}
            onClick={() => {
              setBusy(true)
              void BookingService.complete(activeBooking.id)
                .then(() => pushToast('Session completed — designer payout queued', 'success'))
                .catch((err) =>
                  pushToast(err instanceof Error ? err.message : 'Could not complete', 'error'),
                )
                .finally(() => setBusy(false))
            }}
          >
            Mark successful & pay designer
          </Button>
          <Button
            variant="danger"
            disabled={busy || booking.status === 'CANCELLED'}
            onClick={() => {
              setBusy(true)
              void BookingService.complainAndRefund(activeBooking.id)
                .then(() => pushToast('Complaint filed — amount refunded to wallet', 'info'))
                .catch((err) =>
                  pushToast(err instanceof Error ? err.message : 'Refund failed', 'error'),
                )
                .finally(() => setBusy(false))
            }}
          >
            Complaint / refund to me
          </Button>
        </div>
      </Card>

      {waitingAccept ? (
        <StickyCta>
          <Button fullWidth onClick={() => navigate(`/bookings/${booking.id}/waiting`)}>
            Waiting for designer…
          </Button>
        </StickyCta>
      ) : canJoin ? (
        <StickyCta>
          <Button
            fullWidth
            onClick={() =>
              navigate(callPath('CUSTOMER', activeBooking.type === 'VOICE' ? 'VOICE' : 'VIDEO', activeBooking.id))
            }
          >
            {activeBooking.type === 'VIDEO' ? 'Join Video Call' : 'Join Voice Call'}
          </Button>
        </StickyCta>
      ) : canChat && activeBooking.type === 'CHAT' ? (
        <StickyCta>
          <Button fullWidth onClick={() => navigate(`/chat/${activeBooking.id}`)}>
            Open Chat
          </Button>
        </StickyCta>
      ) : canChat && booking.type === 'CHAT' ? (
        <StickyCta>
          <Button fullWidth onClick={() => navigate(`/chat/${booking.id}`)}>
            Open chat
          </Button>
        </StickyCta>
      ) : null}
    </div>
  )
}
