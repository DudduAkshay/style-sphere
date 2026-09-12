import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Segmented } from '../../components/ui/Segmented'
import { BOOKING_STATUS_LABELS } from '../../constants'
import { consultationLabel, formatDate, formatINR, formatTime } from '../../lib/format'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import type { Booking } from '../../types'

type Tab = 'upcoming' | 'confirmed' | 'completed' | 'cancelled'

function group(bookings: Booking[], tab: Tab) {
  return bookings.filter((booking) => {
    if (tab === 'upcoming') return ['PENDING', 'CONFIRMED', 'IN_PROGRESS'].includes(booking.status)
    if (tab === 'confirmed') return booking.status === 'CONFIRMED' || booking.status === 'IN_PROGRESS'
    if (tab === 'completed') return booking.status === 'COMPLETED' || booking.status === 'NO_SHOW'
    return booking.status === 'CANCELLED' || booking.status === 'REJECTED'
  })
}

function statusTone(status: Booking['status']) {
  if (status === 'CONFIRMED' || status === 'IN_PROGRESS') return 'success' as const
  if (status === 'PENDING') return 'warning' as const
  if (status === 'CANCELLED' || status === 'REJECTED') return 'danger' as const
  return 'lavender' as const
}

export function BookingsPage() {
  const user = useAuthStore((state) => state.user)
  const [tab, setTab] = useState<Tab>('upcoming')
  const allBookings = useBookingStore((state) => state.bookings)
  const mine = useMemo(
    () => (user ? allBookings.filter((item) => item.customerId === user.id) : []),
    [user, allBookings],
  )
  const bookings = useMemo(() => group(mine, tab), [mine, tab])
  const next = mine
    .filter((item) => ['CONFIRMED', 'PENDING', 'IN_PROGRESS'].includes(item.status))
    .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))[0]
  const nextDesigner = next ? DesignerService.getById(next.designerId) : undefined

  return (
    <div>
      <PageHeader title="Bookings" showMenu />
      {next && nextDesigner ? (
        <Link to={`/bookings/${next.id}`} className="mb-5 block">
          <div className="relative overflow-hidden rounded-[1.5rem] border border-lavender/20 bg-[linear-gradient(160deg,#fde7ed_0%,#fffbf7_70%)] p-5">
            <p className="text-[11px] tracking-[0.18em] text-lavender uppercase">Your next booking</p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar src={nextDesigner.avatarUrl} alt={nextDesigner.name} size={56} />
              <div>
                <p className="font-semibold text-ink">{nextDesigner.name}</p>
                <p className="text-sm text-muted">{consultationLabel(next.type)}</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-ink/85">
              {formatDate(next.date)} · {formatTime(next.startTime)} · {next.duration} min
            </p>
            <p className="mt-1 text-xs uppercase tracking-wide text-gold-deep">
              {BOOKING_STATUS_LABELS[next.status]}
            </p>
          </div>
        </Link>
      ) : null}

      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'upcoming', label: 'Upcoming' },
          { value: 'confirmed', label: 'Confirmed' },
          { value: 'completed', label: 'Completed' },
          { value: 'cancelled', label: 'Cancelled' },
        ]}
      />

      <h2 className="mt-5 mb-3 font-display text-[1.65rem] font-semibold tracking-tight">
        {tab === 'upcoming'
          ? 'Upcoming Bookings'
          : tab === 'confirmed'
            ? 'Confirmed Bookings'
            : tab === 'completed'
              ? 'Completed Bookings'
              : 'Cancelled Bookings'}
      </h2>
      <div className="space-y-3">
        {bookings.length === 0 ? (
          <EmptyState
            title="No bookings yet"
            body="Your next style consultation starts here."
            action={
              <Link to="/designers" className="inline-flex min-h-11 items-center rounded-full bg-lavender px-5 text-sm font-semibold text-white">
                Explore Designers
              </Link>
            }
          />
        ) : (
          bookings.map((booking) => {
            const designer = DesignerService.getById(booking.designerId)
            return (
              <Link key={booking.id} to={`/bookings/${booking.id}`}>
                <Card className="p-4">
                  <div className="flex items-start gap-3">
                    {designer ? <Avatar src={designer.avatarUrl} alt={designer.name} size={48} /> : null}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold">{designer?.name}</p>
                          <p className="text-sm text-muted">{consultationLabel(booking.type)}</p>
                        </div>
                        <Badge tone={statusTone(booking.status)}>{BOOKING_STATUS_LABELS[booking.status]}</Badge>
                      </div>
                      <p className="mt-1 text-sm">
                        {formatDate(booking.date)} · {formatTime(booking.startTime)}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-gold-deep">{formatINR(booking.total)}</p>
                    </div>
                  </div>
                </Card>
              </Link>
            )
          })
        )}
      </div>
    </div>
  )
}
