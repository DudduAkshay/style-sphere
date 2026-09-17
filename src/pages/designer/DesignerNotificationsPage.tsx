import { Link } from 'react-router-dom'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { NotificationService } from '../../services/notificationService'
import { useAuthStore } from '../../stores/authStore'
import { useNotificationStore } from '../../stores/notificationStore'

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${Math.max(1, mins)}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export function DesignerNotificationsPage() {
  const user = useAuthStore((state) => state.user)
  useNotificationStore((state) => state.notifications)
  if (!user) return null
  const items = NotificationService.list(user.id)
  const unread = NotificationService.unreadCount(user.id)

  return (
    <div>
      <PageHeader
        title="Notifications"
        backTo="/designer"
        action={
          unread > 0 ? (
            <button
              type="button"
              className="px-2 text-xs font-semibold text-lavender"
              onClick={() => NotificationService.markAllRead(user.id)}
            >
              Mark all read
            </button>
          ) : undefined
        }
      />
      {items.length === 0 ? (
        <EmptyState title="You're all caught up" body="Booking, chat, call, and order alerts will land here." />
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <Link
              key={item.id}
              to={item.href ?? '/designer'}
              onClick={() => NotificationService.markRead(item.id)}
              className={`block rounded-2xl border border-line px-4 py-3 ${item.read ? 'bg-cream' : 'bg-lavender-soft'}`}
            >
              <p className="text-sm font-semibold">{item.title}</p>
              <p className="mt-1 text-sm text-muted">{item.body}</p>
              <p className="mt-1 text-[11px] uppercase tracking-wide text-muted">
                {item.kind} · {relativeTime(item.createdAt)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
