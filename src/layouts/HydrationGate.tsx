import { useEffect, useState, type ReactNode } from 'react'
import { AuthService } from '../services/authService'
import { BookingService } from '../services/bookingService'
import { DesignerService } from '../services/designerService'
import { useAuthStore } from '../stores/authStore'
import { useBookingStore } from '../stores/bookingStore'
import { useDesignerStore } from '../stores/designerStore'
import { useEarningsStore } from '../stores/earningsStore'
import { useFavoritesStore } from '../stores/favoritesStore'
import { useNailStudioStore } from '../stores/nailStudioStore'
import { useNotificationStore } from '../stores/notificationStore'
import { useVirtualTryOnStore } from '../stores/virtualTryOnStore'
import { useWardrobeStore } from '../stores/wardrobeStore'

function storesHydrated() {
  return (
    useDesignerStore.persist.hasHydrated() &&
    useNailStudioStore.persist.hasHydrated() &&
    useEarningsStore.persist.hasHydrated() &&
    useFavoritesStore.persist.hasHydrated() &&
    useNotificationStore.persist.hasHydrated() &&
    useBookingStore.persist.hasHydrated() &&
    useWardrobeStore.persist.hasHydrated() &&
    useVirtualTryOnStore.persist.hasHydrated()
  )
}

export function HydrationGate({ children }: { children: ReactNode }) {
  const authInitialized = useAuthStore((state) => state.initialized)
  const [storesReady, setStoresReady] = useState(storesHydrated)

  useEffect(() => {
    void AuthService.initialize()
  }, [])

  // Designers/bookings require an authenticated session (RLS + GRANT to authenticated only).
  // Skip while logged out — anon correctly receives 401/permission denied by schema design.
  const userId = useAuthStore((state) => state.user?.id)
  useEffect(() => {
    if (!authInitialized || !userId) return
    void Promise.all([DesignerService.refreshFromSupabase(), BookingService.refreshFromSupabase()])
  }, [authInitialized, userId])

  useEffect(() => {
    if (storesReady) return
    const unsubs = [
      useDesignerStore.persist.onFinishHydration(() => setStoresReady(storesHydrated())),
      useNailStudioStore.persist.onFinishHydration(() => setStoresReady(storesHydrated())),
      useEarningsStore.persist.onFinishHydration(() => setStoresReady(storesHydrated())),
      useFavoritesStore.persist.onFinishHydration(() => setStoresReady(storesHydrated())),
      useNotificationStore.persist.onFinishHydration(() => setStoresReady(storesHydrated())),
      useBookingStore.persist.onFinishHydration(() => setStoresReady(storesHydrated())),
      useWardrobeStore.persist.onFinishHydration(() => setStoresReady(storesHydrated())),
      useVirtualTryOnStore.persist.onFinishHydration(() => setStoresReady(storesHydrated())),
    ]
    setStoresReady(storesHydrated())
    return () => unsubs.forEach((unsub) => unsub())
  }, [storesReady])

  if (!storesReady || !authInitialized) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-ivory px-6 text-center">
        <p className="font-display text-4xl text-ink">StyleSphere</p>
        <p className="mt-3 text-sm text-muted animate-pulse-soft">Preparing your studio…</p>
      </div>
    )
  }

  return children
}
