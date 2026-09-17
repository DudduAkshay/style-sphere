import {
  Bell,
  CalendarCheck,
  Clock3,
  Inbox,
  LayoutDashboard,
  MessageCircle,
  Package,
  Settings,
  Star,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { FloralDecor } from '../ui/FloralDecor'

const mobileItems = [
  { to: '/designer', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/designer/bookings', label: 'Bookings', icon: CalendarCheck, end: false },
  { to: '/designer/orders', label: 'Orders', icon: Package, end: false },
  { to: '/designer/messages', label: 'Messages', icon: MessageCircle, end: false },
  { to: '/designer/profile', label: 'Profile', icon: UserRound, end: false },
]

const desktopItems = [
  ...mobileItems,
  { to: '/designer/requests', label: 'Requests', icon: Inbox, end: false },
  { to: '/designer/clients', label: 'Clients', icon: Users, end: false },
  { to: '/designer/reviews', label: 'Reviews', icon: Star, end: false },
  { to: '/designer/availability', label: 'Availability', icon: Clock3, end: false },
  { to: '/designer/earnings', label: 'Earnings', icon: Wallet, end: false },
  { to: '/designer/notifications', label: 'Alerts', icon: Bell, end: false },
  { to: '/designer/settings', label: 'Settings', icon: Settings, end: false },
]

export function DesignerNav() {
  return (
    <nav
      aria-label="Designer portal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-cream/95 backdrop-blur safe-bottom md:static md:z-0 md:flex md:h-full md:w-64 md:flex-col md:border-t-0 md:border-r md:border-line"
    >
      <div className="hidden h-full flex-col px-4 pt-8 md:flex">
        <p className="mb-8 px-2 font-display text-[1.85rem] text-ink">StyleSphere</p>
        <div className="flex flex-1 flex-col gap-1">
          {desktopItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex min-h-12 items-center gap-3 rounded-2xl px-3 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-lavender-soft text-lavender'
                      : 'text-muted hover:bg-ivory hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon size={18} strokeWidth={isActive ? 2.1 : 1.7} />
                    {item.label}
                  </>
                )}
              </NavLink>
            )
          })}
        </div>
        <div className="relative mt-auto overflow-hidden pb-6 pt-8">
          <FloralDecor className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full opacity-90" />
          <p className="relative px-2 font-display text-lg leading-snug text-ink/80">
            Your talent.
            <br />
            Your style.
            <br />
            Your success.
          </p>
        </div>
      </div>

      <div className="mx-auto flex max-w-lg items-stretch justify-around px-1 pt-1.5 md:hidden">
        {mobileItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex min-h-12 min-w-[56px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
                  isActive ? 'text-lavender' : 'text-muted'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={20} strokeWidth={isActive ? 2.2 : 1.7} />
                  {item.label}
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
