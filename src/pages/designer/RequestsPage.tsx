import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { consultationLabel, formatDate, formatINR, formatTime } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { useUiStore } from '../../stores/uiStore'

export function RequestsPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  useBookingStore((state) => state.bookings)
  const pushToast = useUiStore((state) => state.pushToast)
  const [busyId, setBusyId] = useState<string | null>(null)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  const requests = designer
    ? BookingService.listForDesigner(designer.id).filter((item) => item.status === 'PENDING')
    : []

  async function act(id: string, action: 'accept' | 'reject') {
    setBusyId(id)
    try {
      if (action === 'accept') {
        const booking = await BookingService.accept(id)
        pushToast(
          BookingService.isInstant(booking)
            ? 'Accepted — starting together now'
            : 'Request accepted',
          'success',
        )
        if (BookingService.isInstant(booking)) {
          navigate(BookingService.sessionPath(booking, 'DESIGNER'), { replace: true })
        }
      } else {
        await BookingService.reject(id)
        pushToast('Request declined — client refunded', 'info')
      }
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not update request', 'error')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="Requests"
        subtitle="Accept to start together. Decline refunds the client."
      />
      {requests.length === 0 ? (
        <EmptyState title="No pending requests" body="New chat, voice, or video requests appear here." />
      ) : (
        <div className="space-y-3">
          {requests.map((booking) => {
            const instant = BookingService.isInstant(booking)
            return (
              <Card key={booking.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{booking.customerName ?? 'Client'}</p>
                    <p className="text-sm text-muted">
                      {consultationLabel(booking.type)} · {booking.duration} minutes
                    </p>
                  </div>
                  {instant ? (
                    <span className="rounded-full bg-success/15 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-success uppercase">
                      Now
                    </span>
                  ) : null}
                </div>
                {instant ? (
                  <p className="mt-2 text-sm text-ink">
                    Wants to start as soon as you accept — both of you go live together.
                  </p>
                ) : (
                  <p className="mt-1 text-sm">
                    {formatDate(booking.date)} · {formatTime(booking.startTime)}
                  </p>
                )}
                <p className="mt-1 text-gold-deep">{formatINR(booking.total)}</p>
                {booking.note ? <p className="mt-2 text-sm text-muted">“{booking.note}”</p> : null}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Button
                    loading={busyId === booking.id}
                    onClick={() => void act(booking.id, 'accept')}
                  >
                    {instant ? 'Accept & start' : 'Accept'}
                  </Button>
                  <Button
                    variant="danger"
                    loading={busyId === booking.id}
                    onClick={() => void act(booking.id, 'reject')}
                  >
                    Decline
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
