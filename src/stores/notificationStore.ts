import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mockNotifications } from '../data/mock'
import type { AppNotification } from '../types'

interface NotificationState {
  notifications: AppNotification[]
  push: (item: AppNotification) => void
  markRead: (id: string) => void
  markAllRead: (userId: string) => void
  unreadCount: (userId: string) => number
  listForUser: (userId: string) => AppNotification[]
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: mockNotifications,
      push: (item) => set((state) => ({ notifications: [item, ...state.notifications] })),
      markRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((item) =>
            item.id === id ? { ...item, read: true } : item,
          ),
        })),
      markAllRead: (userId) =>
        set((state) => ({
          notifications: state.notifications.map((item) =>
            item.userId === userId ? { ...item, read: true } : item,
          ),
        })),
      unreadCount: (userId) =>
        get().notifications.filter((item) => item.userId === userId && !item.read).length,
      listForUser: (userId) =>
        get()
          .notifications.filter((item) => item.userId === userId)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    }),
    { name: 'ss-notifications' },
  ),
)
