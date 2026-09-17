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
import { BOOKING_STATUS_LABELS } from '../../constants'
import { consultationLabel, formatDate, formatINR, formatTime, todayISO } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { EarningsService } from '../../services/earningsService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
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
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  if (!designer) {
    return (
      <div>
        <PageHeader title="Dashboard" showMenu />
        <p className="text-sm text-muted">Complete your designer profile to open the portal.</p>
        <Link to="/designer/profile" className="mt-4 inline-flex text-sm font-semibold text-lavender">
          Complete profile
        </Link>
      </div>
    )
  }

  const bookings = BookingService.listForDesigner(designer.id)
  const today = todayISO()
  const todays = bookings.filter(
    (item) => item.date === today && ['CONFIRMED', 'IN_PROGRESS', 'PENDING'].includes(item.status),
  ).length
  const pending = bookings.filter((item) => item.status === 'PENDING').length
  const upcoming = bookings.filter((item) => item.status === 'CONFIRMED' && item.date >= today).length
  const summary = EarningsService.summary(designer.id)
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
          <p className="mt-1 text-sm text-muted">Here&apos;s what&apos;s happening today.</p>
        </div>
        <span className="shrink-0 rounded-full border border-line bg-cream px-3 py-1.5 text-xs font-semibold text-muted">
          This Month
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <MetricCard
          icon={<CalendarDays size={16} strokeWidth={1.8} />}
          label="Today's Consultations"
          value={String(todays)}
          actionLabel="View all"
          to="/designer/bookings"
        />
        <MetricCard
          icon={<Inbox size={16} strokeWidth={1.8} />}
          label="Pending Requests"
          value={String(pending)}
          actionLabel="View all"
          to="/designer/requests"
        />
        <MetricCard
          icon={<CalendarCheck size={16} strokeWidth={1.8} />}
          label="Upcoming Bookings"
          value={String(upcoming)}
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

      <h3 className="mt-7 font-display text-2xl">Quick Actions</h3>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        {[
          { to: '/designer/requests', label: 'View Requests', icon: Inbox },
          { to: '/designer/bookings', label: "Today's Bookings", icon: CalendarCheck },
          { to: '/designer/availability', label: 'Availability', icon: CalendarDays },
          { to: '/designer/messages', label: 'Messages', icon: MessageCircle },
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

      <h3 className="mt-7 font-display text-2xl">Recent Bookings</h3>
      <div className="mt-3 space-y-2.5">
          {recent.map((booking) => {
          const customerName = booking.customerName ?? 'Client'
          return (
            <Card key={booking.id} className="ss-card-hover p-3.5">
              <div className="flex items-center gap-3">
                <Avatar
                  src={booking.customerAvatarUrl ?? '/images/customers/aisha.svg'}
                  alt={customerName}
                  size={44}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate font-semibold">{customerName}</p>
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
