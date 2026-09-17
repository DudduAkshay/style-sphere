import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { BOOKING_STATUS_LABELS } from '../../constants'
import { mockUsers } from '../../data/mock'
import { canStartCall, callPath } from '../../lib/calls'
import { consultationLabel, formatDate, formatINR, formatTime, todayISO } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import type { BookingStatus } from '../../types'

const TABS: { id: string; label: string; match: (status: BookingStatus, date: string) => boolean }[] = [
  { id: 'upcoming', label: 'Upcoming', match: (status, date) => ['CONFIRMED', 'IN_PROGRESS'].includes(status) && date >= todayISO() },
  { id: 'today', label: 'Today', match: (_s, date) => date === todayISO() },
  { id: 'pending', label: 'Pending', match: (status) => status === 'PENDING' },
  { id: 'completed', label: 'Completed', match: (status) => status === 'COMPLETED' },
  { id: 'cancelled', label: 'Cancelled', match: (status) => status === 'CANCELLED' || status === 'REJECTED' },
]

export function DesignerBookingsPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  useBookingStore((state) => state.bookings)
  const [tab, setTab] = useState('upcoming')
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  const all = designer ? BookingService.listForDesigner(designer.id) : []
  const filter = TABS.find((item) => item.id === tab) ?? TABS[0]
  const bookings = useMemo(() => all.filter((item) => filter.match(item.status, item.date)), [all, filter])

  return (
    <div>
      <PageHeader title="Bookings" subtitle="Manage requests, sessions, and notes." backTo="/designer" />
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-full px-3 py-2 text-xs font-semibold whitespace-nowrap ${
              tab === item.id ? 'bg-lavender text-white' : 'bg-cream text-muted'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      {bookings.length === 0 ? (
        <EmptyState title="Nothing in this list" body="Switch tabs to see other booking states." />
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => {
            const customer = mockUsers.find((item) => item.id === booking.customerId)
            const live = canStartCall(booking)
            return (
              <Card key={booking.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{customer?.name}</p>
                    <p className="text-sm text-muted">{consultationLabel(booking.type)}</p>
                    <p className="mt-1 text-sm">
                      {formatDate(booking.date)} · {formatTime(booking.startTime)} · {booking.duration} min ·{' '}
                      {formatINR(booking.price)}
                    </p>
                  </div>
                  <Badge>{BOOKING_STATUS_LABELS[booking.status]}</Badge>
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <Button variant="secondary" onClick={() => navigate(`/designer/bookings/${booking.id}`)}>
                    Details
                  </Button>
                  <Button variant="soft" onClick={() => navigate(`/designer/messages/${booking.id}`)}>
                    Open Chat
                  </Button>
                  {live && booking.type === 'VOICE' ? (
                    <Button onClick={() => navigate(callPath('DESIGNER', 'VOICE', booking.id))}>Start Voice</Button>
                  ) : null}
                  {live && booking.type === 'VIDEO' ? (
                    <Button onClick={() => navigate(callPath('DESIGNER', 'VIDEO', booking.id))}>Start Video</Button>
                  ) : null}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
