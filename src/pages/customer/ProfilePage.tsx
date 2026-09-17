import {
  Bell,
  CalendarCheck,
  CreditCard,
  Heart,
  HelpCircle,
  LogOut,
  MessageCircle,
  Settings,
  UserRound,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { COMPLEXIONS, STYLE_PREFERENCES } from '../../constants'
import { AuthService } from '../../services/authService'
import { BookingService } from '../../services/bookingService'
import { FavoritesService } from '../../services/favoritesService'
import { NotificationService } from '../../services/notificationService'
import { PersonaService } from '../../services/personaService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { useFavoritesStore } from '../../stores/favoritesStore'
import { useNotificationStore } from '../../stores/notificationStore'
import { usePersonaStore } from '../../stores/personaStore'
import { useUiStore } from '../../stores/uiStore'

const links = [
  { to: '/onboarding?edit=1', label: 'Personal details', icon: UserRound, hint: 'Photo, age, complexion, and style' },
  { to: '/bookings', label: 'My Bookings', icon: CalendarCheck, hint: 'Upcoming and past consultations' },
  { to: '/messages', label: 'Messages', icon: MessageCircle, hint: 'Chats and scheduled calls' },
  { to: '/favorites', label: 'Favorites', icon: Heart, hint: 'Designers you love' },
  { to: '/notifications', label: 'Notifications', icon: Bell, hint: 'Booking and style updates' },
]

export function ProfilePage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const pushToast = useUiStore((state) => state.pushToast)
  useFavoritesStore((state) => state.favorites)
  useNotificationStore((state) => state.notifications)
  useBookingStore((state) => state.bookings)
  usePersonaStore((state) => state.personas)

  if (!user) return null

  const favoritesCount = FavoritesService.list(user.id).length
  const unread = NotificationService.unreadCount(user.id)
  const bookingsCount = BookingService.listForCustomer(user.id).length
  const persona = PersonaService.get(user.id)

  return (
    <div>
      <PageHeader title="Profile" />
      <div className="mb-5 hidden md:block">
        <h2 className="font-display text-3xl">Your account</h2>
      </div>

      <Card className="flex items-center gap-4 p-4">
        <Avatar src={user.avatarUrl} alt={user.name} size={72} />
        <div>
          <p className="font-display text-2xl">{user.name}</p>
          <p className="text-sm text-muted">{user.email}</p>
          {user.phone ? <p className="mt-1 text-xs text-muted">{user.phone}</p> : null}
        </div>
      </Card>

      {persona ? (
        <Card className="mt-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-wide text-muted uppercase">Style profile</p>
              <p className="mt-1 text-sm font-semibold">{persona.name || user.name}</p>
              <p className="mt-1 text-sm">
                Age {persona.age} · {COMPLEXIONS.find((item) => item.id === persona.complexion)?.label}
              </p>
              <p className="mt-1 text-xs text-muted">
                {persona.stylePreferences
                  .map((id) => STYLE_PREFERENCES.find((item) => item.id === id)?.label)
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <Link to="/onboarding?edit=1" className="text-sm font-semibold text-lavender">
              Edit
            </Link>
          </div>
        </Card>
      ) : null}

      <section className="mt-5">
        <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Overview</h3>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Bookings', value: bookingsCount, to: '/bookings' },
            { label: 'Favorites', value: favoritesCount, to: '/favorites' },
            { label: 'Alerts', value: unread, to: '/notifications' },
          ].map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="rounded-[1.1rem] border border-line bg-cream py-3 text-center"
            >
              <p className="font-display text-2xl">{item.value}</p>
              <p className="text-[11px] text-muted">{item.label}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-6 space-y-2">
        <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Personal</h3>
        {links.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-3 rounded-[1.2rem] border border-line bg-cream px-4 py-3"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-lavender-soft text-lavender">
                <Icon size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{item.label}</span>
                <span className="block text-xs text-muted">{item.hint}</span>
              </span>
            </Link>
          )
        })}
      </section>

      <section className="mt-6 space-y-2">
        <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Settings</h3>
        {[
          {
            label: 'Payment Methods',
            icon: CreditCard,
            onClick: () => navigate('/explore'),
          },
          {
            label: 'Preferences',
            icon: Settings,
            onClick: () => pushToast('Notification preferences saved for this session', 'success'),
          },
          {
            label: 'Help & Support',
            icon: HelpCircle,
            onClick: () => pushToast('Email hello@stylesphere.app for support (demo)', 'info'),
          },
        ].map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className="flex w-full items-center gap-3 rounded-[1.2rem] border border-line bg-cream px-4 py-3 text-left"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ivory text-ink">
                <Icon size={18} />
              </span>
              <span className="text-sm font-semibold">{item.label}</span>
            </button>
          )
        })}
      </section>

      <Button
        className="mt-4"
        fullWidth
        onClick={async () => {
          const next = await AuthService.switchPortal('DESIGNER')
          pushToast(`Switched to Designer Portal as ${next.name.split(' ')[0]}`, 'success')
          navigate(PersonaService.startPath(next), { replace: true })
        }}
      >
        Switch Portal
      </Button>
      <Button
        className="mt-8"
        variant="secondary"
        fullWidth
        onClick={async () => {
          await AuthService.logout()
          navigate('/', { replace: true })
        }}
      >
        <LogOut size={16} /> Sign out
      </Button>
    </div>
  )
}
