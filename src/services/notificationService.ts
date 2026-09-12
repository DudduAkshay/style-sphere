import { useNotificationStore } from '../stores/notificationStore'

export const NotificationService = {
  list(userId: string) {
    return useNotificationStore.getState().listForUser(userId)
  },
  unreadCount(userId: string) {
    return useNotificationStore.getState().unreadCount(userId)
  },
  markRead(id: string) {
    useNotificationStore.getState().markRead(id)
  },
  markAllRead(userId: string) {
    useNotificationStore.getState().markAllRead(userId)
  },
}
