import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { consultationLabel, formatDate, formatINR, formatTime } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { mockUsers } from '../../data/mock'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { useUiStore } from '../../stores/uiStore'

export function RequestsPage() {
  const user = useAuthStore((state) => state.user)
  useBookingStore((state) => state.bookings)
  const pushToast = useUiStore((state) => state.pushToast)
  const [busyId, setBusyId] = useState<string | null>(null)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  const requests = designer
    ? BookingService.listForDesigner(designer.id).filter((item) => item.status === 'PENDING')
    : []

  async function act(id: string, action: 'accept' | 'reject') {
    setBusyId(id)
    if (action === 'accept') {
      await BookingService.accept(id)
      pushToast('Request accepted', 'success')
    } else {
      await BookingService.reject(id)
      pushToast('Request declined', 'info')
    }
    setBusyId(null)
  }

  return (
    <div>
      <PageHeader title="Requests" subtitle="Accept or decline incoming consultations." />
      {requests.length === 0 ? (
        <EmptyState title="No pending requests" body="New booking requests will appear here." />
      ) : (
        <div className="space-y-3">
          {requests.map((booking) => {
            const customer = mockUsers.find((item) => item.id === booking.customerId)
            return (
              <Card key={booking.id} className="p-4">
                <p className="font-medium">{customer?.name ?? 'Client'}</p>
                <p className="text-sm text-muted">
                  {consultationLabel(booking.type)} · {booking.duration} minutes
                </p>
                <p className="mt-1 text-sm">
                  {formatDate(booking.date)} · {formatTime(booking.startTime)}
                </p>
                <p className="mt-1 text-gold-deep">{formatINR(booking.price)}</p>
                {booking.note ? <p className="mt-2 text-sm text-muted">“{booking.note}”</p> : null}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Button loading={busyId === booking.id} onClick={() => void act(booking.id, 'accept')}>
                    Accept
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
