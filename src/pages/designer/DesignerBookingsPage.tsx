import { useNavigate } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { BOOKING_STATUS_LABELS } from '../../constants'
import { mockUsers } from '../../data/mock'
import { consultationLabel, formatDate, formatTime } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'

export function DesignerBookingsPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  useBookingStore((state) => state.bookings)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  const bookings = designer
    ? BookingService.listForDesigner(designer.id).filter((item) =>
        ['CONFIRMED', 'IN_PROGRESS'].includes(item.status),
      )
    : []

  return (
    <div>
      <PageHeader title="Bookings" subtitle="Upcoming consultations." />
      {bookings.length === 0 ? (
        <EmptyState title="No upcoming sessions" body="Accepted requests will land here." />
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => {
            const customer = mockUsers.find((item) => item.id === booking.customerId)
            return (
              <Card key={booking.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{customer?.name}</p>
                    <p className="text-sm text-muted">{consultationLabel(booking.type)}</p>
                    <p className="mt-1 text-sm">
                      {formatDate(booking.date)} · {formatTime(booking.startTime)} · {booking.duration} min
                    </p>
                  </div>
                  <Badge>{BOOKING_STATUS_LABELS[booking.status]}</Badge>
                </div>
                <div className="mt-3">
                  {booking.type === 'CHAT' && (
                    <Button fullWidth onClick={() => navigate(`/designer/messages/${booking.id}`)}>
                      Start Chat
                    </Button>
                  )}
                  {booking.type === 'VOICE' && (
                    <Button fullWidth onClick={() => navigate(`/designer/call/voice/${booking.id}`)}>
                      Start Voice Call
                    </Button>
                  )}
                  {booking.type === 'VIDEO' && (
                    <Button fullWidth onClick={() => navigate(`/designer/call/video/${booking.id}`)}>
                      Start Video Call
                    </Button>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
