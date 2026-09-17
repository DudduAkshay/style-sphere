import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextArea, TextInput } from '../../components/ui/Fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { BOOKING_STATUS_LABELS } from '../../constants'
import { mockUsers } from '../../data/mock'
import { consultationLabel, formatDate, formatINR, formatTime } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { useBookingStore } from '../../stores/bookingStore'
import { useUiStore } from '../../stores/uiStore'

export function DesignerBookingDetailPage() {
  const { bookingId = '' } = useParams()
  const navigate = useNavigate()
  const pushToast = useUiStore((state) => state.pushToast)
  useBookingStore((state) => state.bookings)
  const booking = BookingService.getById(bookingId)
  const customer = booking ? mockUsers.find((item) => item.id === booking.customerId) : undefined
  const [notes, setNotes] = useState(booking?.designerNotes ?? '')
  const [date, setDate] = useState(booking?.date ?? '')
  const [time, setTime] = useState(booking?.startTime ?? '')

  if (!booking || !customer) return <p className="text-sm">Booking not found.</p>

  return (
    <div>
      <PageHeader title="Booking details" backTo="/designer/bookings" />
      <Card className="flex items-center gap-3 p-4">
        <Avatar src={customer.avatarUrl} alt={customer.name} size={56} />
        <div>
          <p className="font-display text-2xl">{customer.name}</p>
          <p className="text-sm text-muted">{customer.email}</p>
        </div>
        <Badge className="ml-auto">{BOOKING_STATUS_LABELS[booking.status]}</Badge>
      </Card>
      <Card className="mt-3 space-y-1 p-4 text-sm">
        <p>{consultationLabel(booking.type)}</p>
        <p>
          {formatDate(booking.date)} · {formatTime(booking.startTime)} · {booking.duration} min
        </p>
        <p>
          {formatINR(booking.price)} + {formatINR(booking.serviceFee)} fee
        </p>
        {booking.note ? <p className="text-muted">Customer note: {booking.note}</p> : null}
      </Card>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Reschedule date">
          <TextInput type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </Field>
        <Field label="Start time">
          <TextInput type="time" value={time} onChange={(event) => setTime(event.target.value)} />
        </Field>
      </div>
      <div className="mt-3">
        <Field label="Designer notes">
          <TextArea value={notes} onChange={(event) => setNotes(event.target.value)} rows={4} />
        </Field>
      </div>
      <div className="mt-4 grid gap-2">
        {booking.status === 'PENDING' ? (
          <div className="grid grid-cols-2 gap-2">
            <Button
              onClick={async () => {
                await BookingService.accept(booking.id)
                pushToast('Booking accepted', 'success')
              }}
            >
              Accept
            </Button>
            <Button
              variant="secondary"
              onClick={async () => {
                await BookingService.reject(booking.id)
                pushToast('Booking declined', 'success')
              }}
            >
              Decline
            </Button>
          </div>
        ) : null}
        <Button
          variant="soft"
          onClick={async () => {
            await BookingService.reschedule(booking.id, date, time, booking.endTime)
            pushToast('Rescheduled', 'success')
          }}
        >
          Save reschedule
        </Button>
        <Button
          variant="secondary"
          onClick={async () => {
            await BookingService.patch(booking.id, { designerNotes: notes })
            pushToast('Notes saved', 'success')
          }}
        >
          Save notes
        </Button>
        {booking.status === 'IN_PROGRESS' || booking.status === 'CONFIRMED' ? (
          <Button
            onClick={async () => {
              await BookingService.complete(booking.id)
              pushToast('Marked complete', 'success')
            }}
          >
            Mark completed
          </Button>
        ) : null}
        {booking.status !== 'CANCELLED' && booking.status !== 'COMPLETED' ? (
          <Button
            variant="secondary"
            onClick={async () => {
              await BookingService.cancel(booking.id)
              pushToast('Booking cancelled', 'success')
            }}
          >
            Cancel booking
          </Button>
        ) : null}
        <Button variant="secondary" onClick={() => navigate(`/designer/clients/${customer.id}`)}>
          View customer
        </Button>
        <Button variant="secondary" onClick={() => navigate(`/designer/messages/${booking.id}`)}>
          Open chat
        </Button>
      </div>
    </div>
  )
}
