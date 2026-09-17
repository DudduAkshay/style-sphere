import {
  Bell,
  CalendarCheck,
  Camera,
  CreditCard,
  Heart,
  HelpCircle,
  LogOut,
  Settings,
  Sparkles,
  Shirt,
  Wallet,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { formatINR } from '../../lib/format'
import { AuthService } from '../../services/authService'
import { FavoritesService } from '../../services/favoritesService'
import { NotificationService } from '../../services/notificationService'
import { WalletService } from '../../services/walletService'
import { useAuthStore } from '../../stores/authStore'
import { useFavoritesStore } from '../../stores/favoritesStore'
import { useNailStudioStore } from '../../stores/nailStudioStore'
import { useNotificationStore } from '../../stores/notificationStore'
import { useUiStore } from '../../stores/uiStore'
import { useWalletStore } from '../../stores/walletStore'

const links = [
  { to: '/wallet', label: 'Wallet', icon: Wallet, hint: 'Balance, escrow, top-ups' },
  { to: '/wardrobe', label: 'Digital Wardrobe', icon: Shirt, hint: 'Try pieces in your fitting room' },
  { to: '/virtual-try-on', label: 'Virtual Try-On', icon: Camera, hint: 'Opaque Mode fashion try-on' },
  { to: '/bookings', label: 'My Bookings', icon: CalendarCheck, hint: 'Upcoming and past consultations' },
  { to: '/studio/looks', label: 'Saved Looks', icon: Sparkles, hint: 'Nail looks from the studio' },
  { to: '/favorites', label: 'Favorites', icon: Heart, hint: 'Designers and designs you love' },
  { to: '/notifications', label: 'Notifications', icon: Bell, hint: 'Booking and style updates' },
]

export function ProfilePage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const pushToast = useUiStore((state) => state.pushToast)
  useFavoritesStore((state) => state.favorites)
  useNotificationStore((state) => state.notifications)
  useWalletStore((state) => state.accounts)
  const looks = useNailStudioStore((state) => state.savedLooks).filter(
    (look) => look.customerId === user?.id,
  )

  if (!user) return null

  const wallet = WalletService.get(user.id)
  const favoritesCount = FavoritesService.list(user.id).length
  const unread = NotificationService.unreadCount(user.id)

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
          <p className="mt-1 text-xs font-medium text-gold-deep">Wallet {formatINR(wallet.balance)}</p>
          {user.phone ? <p className="mt-1 text-xs text-muted">{user.phone}</p> : null}
        </div>
      </Card>

      <section className="mt-5">
        <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Overview</h3>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Looks', value: looks.length, to: '/studio/looks' },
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
            onClick: () => navigate('/wallet'),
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
        className="mt-8"
        variant="secondary"
        fullWidth
        onClick={async () => {
          await AuthService.logout()
          navigate('/login', { replace: true })
        }}
      >
        <LogOut size={16} /> Sign out
      </Button>
    </div>
  )
}
