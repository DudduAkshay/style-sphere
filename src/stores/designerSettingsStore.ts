import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface DesignerSettings {
  emailAlerts: boolean
  smsAlerts: boolean
  callAlerts: boolean
  reviewAlerts: boolean
  availableForChat: boolean
  availableForVoice: boolean
  availableForVideo: boolean
  showOnlineStatus: boolean
  sharePortfolioPublicly: boolean
}

const defaults: DesignerSettings = {
  emailAlerts: true,
  smsAlerts: false,
  callAlerts: true,
  reviewAlerts: true,
  availableForChat: true,
  availableForVoice: true,
  availableForVideo: true,
  showOnlineStatus: true,
  sharePortfolioPublicly: true,
}

interface DesignerSettingsState {
  byUser: Record<string, DesignerSettings>
  clientNotes: Record<string, Record<string, string>>
  get: (userId: string) => DesignerSettings
  patch: (userId: string, patch: Partial<DesignerSettings>) => void
  getClientNote: (userId: string, clientId: string) => string
  setClientNote: (userId: string, clientId: string, note: string) => void
}

export const useDesignerSettingsStore = create<DesignerSettingsState>()(
  persist(
    (set, get) => ({
      byUser: {},
      clientNotes: {},
      get: (userId) => get().byUser[userId] ?? defaults,
      patch: (userId, patch) =>
        set((state) => ({
          byUser: {
            ...state.byUser,
            [userId]: { ...(state.byUser[userId] ?? defaults), ...patch },
          },
        })),
      getClientNote: (userId, clientId) => get().clientNotes[userId]?.[clientId] ?? '',
      setClientNote: (userId, clientId, note) =>
        set((state) => ({
          clientNotes: {
            ...state.clientNotes,
            [userId]: { ...(state.clientNotes[userId] ?? {}), [clientId]: note },
          },
        })),
    }),
    { name: 'ss-designer-settings' },
  ),
)
