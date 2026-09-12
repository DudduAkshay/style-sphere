import { Link } from 'react-router-dom'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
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

export function NotificationsPage() {
  const user = useAuthStore((state) => state.user)
  useNotificationStore((state) => state.notifications)
  if (!user) return null

  const items = NotificationService.list(user.id)
  const unread = NotificationService.unreadCount(user.id)

  return (
    <div>
      <PageHeader
        title="Notifications"
        backTo="/home"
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
      <div className="mb-4 hidden items-center justify-between md:flex">
        <h2 className="font-display text-3xl">Notifications</h2>
        {unread > 0 ? (
          <Button variant="secondary" onClick={() => NotificationService.markAllRead(user.id)}>
            Mark all read
          </Button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="You're all caught up"
          body="Booking updates, messages, and style tips will appear here."
        />
      ) : (
        <div className="space-y-2">
          {items.map((item) => {
            const content = (
              <div
                className={`rounded-[1.2rem] border px-4 py-3 ${
                  item.read ? 'border-line bg-cream' : 'border-lavender/25 bg-lavender-soft/40'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mt-1 text-sm text-muted">{item.body}</p>
                  </div>
                  {!item.read ? <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-lavender" /> : null}
                </div>
                <p className="mt-2 text-[11px] text-muted">{relativeTime(item.createdAt)}</p>
              </div>
            )
            if (item.href) {
              return (
                <Link
                  key={item.id}
                  to={item.href}
                  onClick={() => NotificationService.markRead(item.id)}
                  className="block"
                >
                  {content}
                </Link>
              )
            }
            return (
              <button
                key={item.id}
                type="button"
                className="block w-full text-left"
                onClick={() => NotificationService.markRead(item.id)}
              >
                {content}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
