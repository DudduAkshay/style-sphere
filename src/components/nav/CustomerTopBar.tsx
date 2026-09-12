import { Bell, Search } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { useNotificationStore } from '../../stores/notificationStore'
import { Avatar } from '../ui/Avatar'

const links = [
  { to: '/home', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/studio', label: 'Nail Studio' },
  { to: '/designers', label: 'Designers' },
  { to: '/bookings', label: 'Bookings' },
]

export function CustomerTopBar() {
  const user = useAuthStore((state) => state.user)
  const unread = useNotificationStore((state) =>
    user ? state.unreadCount(user.id) : 0,
  )

  return (
    <header className="sticky top-0 z-40 hidden border-b border-line/80 bg-cream/90 backdrop-blur-md md:block">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-6 lg:px-8">
        <Link to="/home" className="shrink-0 font-display text-2xl tracking-tight text-ink">
          StyleSphere
        </Link>
        <nav aria-label="Primary" className="flex flex-1 items-center gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-3 py-2 text-sm font-semibold transition ${
                  isActive ? 'bg-lavender-soft text-lavender' : 'text-muted hover:text-ink'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            to="/search"
            aria-label="Search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ivory text-ink"
          >
            <Search size={18} />
          </Link>
          <Link
            to="/notifications"
            aria-label="Notifications"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-ivory text-ink"
          >
            <Bell size={18} />
            {unread > 0 ? (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-lavender" />
            ) : null}
          </Link>
          <Link
            to="/explore"
            className="hidden items-center rounded-full bg-lavender px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(233,87,120,0.2)] lg:inline-flex"
          >
            Talk to an Expert
          </Link>
          <Link to="/profile" className="ml-1" aria-label="Profile">
            <Avatar src={user?.avatarUrl ?? ''} alt={user?.name ?? 'Profile'} size={36} />
          </Link>
        </div>
      </div>
    </header>
  )
}
