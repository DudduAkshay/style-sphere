import {
  CalendarCheck,
  CalendarDays,
  Inbox,
  MessageCircle,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { MetricCard } from '../../components/ui/MetricCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { Stars } from '../../components/ui/Stars'
import { mockUsers } from '../../data/mock'
import { BOOKING_STATUS_LABELS } from '../../constants'
import { consultationLabel, formatDate, formatINR, formatTime, todayISO } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { DesignerPersonaService } from '../../services/designerPersonaService'
import { DesignerService } from '../../services/designerService'
import { EarningsService } from '../../services/earningsService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { useDesignerPersonaStore } from '../../stores/designerPersonaStore'
import { useEarningsStore } from '../../stores/earningsStore'

function statusTone(status: string) {
  if (status === 'CONFIRMED' || status === 'IN_PROGRESS') return 'success' as const
  if (status === 'PENDING') return 'warning' as const
  if (status === 'CANCELLED' || status === 'REJECTED') return 'danger' as const
  return 'lavender' as const
}

export function DashboardPage() {
  const user = useAuthStore((state) => state.user)
  useBookingStore((state) => state.bookings)
  useEarningsStore((state) => state.transactions)
  useDesignerPersonaStore((state) => state.personas)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  if (!designer) return <p>Designer profile missing.</p>

  const persona = user ? DesignerPersonaService.get(user.id) ?? DesignerPersonaService.draft(user.id) : undefined
  const bookings = BookingService.listForDesigner(designer.id)
  const today = todayISO()
  const todays = bookings.filter(
    (item) => item.date === today && ['CONFIRMED', 'IN_PROGRESS', 'PENDING'].includes(item.status),
  )
  const pending = bookings.filter((item) => item.status === 'PENDING')
  const upcoming = bookings.filter((item) => item.status === 'CONFIRMED' && item.date >= today)
  const completed = bookings.filter((item) => item.status === 'COMPLETED')
  const summary = EarningsService.summary(designer.id)
  const completionRate = bookings.length
    ? Math.round((completed.length / bookings.length) * 100)
    : 0
  const recent = bookings.slice(0, 4)

  return (
    <div>
      <PageHeader
        title="Dashboard"
        showMenu
        action={<Avatar src={designer.avatarUrl} alt={designer.name} size={40} />}
      />

      <div className="mb-1 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[2rem] leading-tight">
            Welcome back, {designer.name.split(' ')[0]}
            <Sparkles className="ml-2 inline text-gold" size={18} />
          </h2>
          <p className="mt-1 text-sm text-muted">
            {persona?.title} · {persona?.city} · {designer.experienceYears} yrs
          </p>
          <div className="mt-2 flex items-center gap-2 text-sm">
            <Stars value={designer.rating} />
            <span>
              {designer.rating} · {designer.reviewCount} ratings · {designer.clientsServed} clients
            </span>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-line bg-cream px-3 py-1.5 text-xs font-semibold text-muted">
          This Month
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <MetricCard
          icon={<CalendarDays size={16} strokeWidth={1.8} />}
          label="Today's Consultations"
          value={String(todays.length)}
          actionLabel="View all"
          to="/designer/bookings"
        />
        <MetricCard
          icon={<Inbox size={16} strokeWidth={1.8} />}
          label="Pending Requests"
          value={String(pending.length)}
          actionLabel="View all"
          to="/designer/requests"
        />
        <MetricCard
          icon={<CalendarCheck size={16} strokeWidth={1.8} />}
          label="Upcoming Bookings"
          value={String(upcoming.length)}
          actionLabel="View all"
          to="/designer/bookings"
        />
        <MetricCard
          icon={<Wallet size={16} strokeWidth={1.8} />}
          label="This Month's Earnings"
          value={formatINR(summary.thisMonth)}
          actionLabel="View earnings"
          to="/designer/earnings"
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <MetricCard
          icon={<Sparkles size={16} />}
          label="Client rating"
          value={designer.rating.toFixed(1)}
          actionLabel={`${designer.reviewCount} reviews`}
          to="/designer/profile"
        />
        <MetricCard
          icon={<CalendarCheck size={16} />}
          label="Orders completed"
          value={String(completed.length)}
          actionLabel={`${completionRate}% success`}
          to="/designer/bookings"
        />
      </div>

      <h3 className="mt-7 font-display text-2xl">Quick Actions</h3>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        {[
          { to: '/designer/requests', label: 'View Requests', icon: Inbox },
          { to: '/designer/bookings', label: "Today's Bookings", icon: CalendarCheck },
          { to: '/designer/availability', label: 'Availability', icon: CalendarDays },
          { to: '/designer/messages', label: 'Messages', icon: MessageCircle },
          { to: '/designer/orders', label: 'Orders', icon: CalendarCheck },
          { to: '/designer/onboarding?edit=1', label: 'Studio persona', icon: Sparkles },
        ].map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.to}
              to={item.to}
              className="ss-card-hover flex min-h-[4.5rem] flex-col items-start justify-center gap-2 rounded-[1.25rem] border border-lavender/25 bg-cream px-4 py-3 text-sm font-semibold text-ink"
            >
              <Icon size={18} className="text-lavender" strokeWidth={1.8} />
              {item.label}
            </Link>
          )
        })}
      </div>

      <h3 className="mt-7 font-display text-2xl">Happening today</h3>
      <div className="mt-3 space-y-2.5">
        {todays.length === 0 ? (
          <Card className="p-4 text-sm text-muted">No consultations on the calendar today.</Card>
        ) : (
          todays.map((booking) => {
            const customer = mockUsers.find((item) => item.id === booking.customerId)
            return (
              <Card key={booking.id} className="p-3.5">
                <p className="font-semibold">{customer?.name}</p>
                <p className="text-xs text-muted">
                  {consultationLabel(booking.type)} · {formatTime(booking.startTime)} · {BOOKING_STATUS_LABELS[booking.status]}
                </p>
              </Card>
            )
          })
        )}
      </div>

      <h3 className="mt-7 font-display text-2xl">Recent Bookings</h3>
      <div className="mt-3 space-y-2.5">
        {recent.map((booking) => {
          const customer = mockUsers.find((item) => item.id === booking.customerId)
          return (
            <Card key={booking.id} className="ss-card-hover p-3.5">
              <div className="flex items-center gap-3">
                <Avatar
                  src={customer?.avatarUrl ?? '/images/customers/aisha.svg'}
                  alt={customer?.name ?? 'Client'}
                  size={44}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate font-semibold">{customer?.name}</p>
                    <Badge tone={statusTone(booking.status)}>
                      {BOOKING_STATUS_LABELS[booking.status]}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    {consultationLabel(booking.type)} · {formatDate(booking.date)} ·{' '}
                    {formatTime(booking.startTime)}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gold-deep">
                    {formatINR(booking.price)}
                  </p>
                </div>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
