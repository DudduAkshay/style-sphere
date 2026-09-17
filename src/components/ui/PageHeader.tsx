import { Bell, ChevronLeft, Heart, Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { useNotificationStore } from '../../stores/notificationStore'

export function PageHeader({
  title,
  subtitle,
  backTo,
  action,
  showMenu,
}: {
  title: string
  subtitle?: string
  backTo?: string | number
  action?: ReactNode
  showMenu?: boolean
}) {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const unread = useNotificationStore((state) =>
    user ? state.unreadCount(user.id) : 0,
  )

  function goBack() {
    if (typeof backTo === 'number') navigate(backTo)
    else if (backTo) navigate(backTo)
  }

  return (
    <>
      {backTo !== undefined ? (
        <div className="mb-4 hidden items-center gap-3 md:flex">
          <button
            type="button"
            aria-label="Go back"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-cream text-ink"
            onClick={goBack}
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <h1 className="font-display text-2xl leading-tight">{title}</h1>
            {subtitle ? <p className="text-sm text-muted">{subtitle}</p> : null}
          </div>
          {action ? <div className="ml-auto">{action}</div> : null}
        </div>
      ) : null}

      <header className="mb-5 md:hidden">
        <div className="relative flex min-h-11 items-center justify-between">
          {backTo !== undefined ? (
            <button
              type="button"
              aria-label="Go back"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream text-ink"
              onClick={goBack}
            >
              <ChevronLeft size={20} />
            </button>
          ) : showMenu ? (
            <Link
              to={user?.role === 'DESIGNER' ? '/designer/bookings' : '/search'}
              aria-label={user?.role === 'DESIGNER' ? 'Bookings' : 'Search'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream text-ink"
            >
              <Search size={18} />
            </Link>
          ) : (
            <span className="h-11 w-11" />
          )}
          <h1 className="pointer-events-none absolute inset-x-14 truncate text-center text-[17px] font-semibold tracking-tight">
            {title}
          </h1>
          <div className="flex min-w-11 items-center justify-end gap-1">
            {action ?? (
              <>
                {user?.role === 'CUSTOMER' ? (
                  <Link
                    to="/favorites"
                    aria-label="Favorites"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream text-ink"
                  >
                    <Heart size={17} />
                  </Link>
                ) : null}
                <Link
                  to={user?.role === 'DESIGNER' ? '/designer/notifications' : '/notifications'}
                  aria-label="Notifications"
                  className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream text-ink"
                >
                  <Bell size={18} />
                  {unread > 0 ? (
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-lavender" />
                  ) : null}
                </Link>
              </>
            )}
          </div>
        </div>
        {subtitle ? <p className="mt-3 text-center text-sm text-muted">{subtitle}</p> : null}
      </header>
    </>
  )
}
