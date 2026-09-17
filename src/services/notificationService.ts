import { createId } from '../lib/format'
import { useNotificationStore } from '../stores/notificationStore'
import type { AppNotification, NotificationKind } from '../types'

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
  push(input: {
    userId: string
    kind: NotificationKind
    title: string
    body: string
    href?: string
  }) {
    const item: AppNotification = {
      id: createId('ntf'),
      read: false,
      createdAt: new Date().toISOString(),
      ...input,
    }
    useNotificationStore.getState().push(item)
    return item
  },
}
