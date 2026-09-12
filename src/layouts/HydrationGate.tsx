import { useEffect, useState, type ReactNode } from 'react'
import { useAuthStore } from '../stores/authStore'
import { useBookingStore } from '../stores/bookingStore'
import { useChatStore } from '../stores/chatStore'
import { useDesignerStore } from '../stores/designerStore'
import { useEarningsStore } from '../stores/earningsStore'
import { useFavoritesStore } from '../stores/favoritesStore'
import { useNailStudioStore } from '../stores/nailStudioStore'
import { useNotificationStore } from '../stores/notificationStore'

function allHydrated() {
  return (
    useAuthStore.persist.hasHydrated() &&
    useBookingStore.persist.hasHydrated() &&
    useDesignerStore.persist.hasHydrated() &&
    useNailStudioStore.persist.hasHydrated() &&
    useChatStore.persist.hasHydrated() &&
    useEarningsStore.persist.hasHydrated() &&
    useFavoritesStore.persist.hasHydrated() &&
    useNotificationStore.persist.hasHydrated()
  )
}

export function HydrationGate({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(allHydrated)

  useEffect(() => {
    if (ready) return
    const unsubs = [
      useAuthStore.persist.onFinishHydration(() => setReady(allHydrated())),
      useBookingStore.persist.onFinishHydration(() => setReady(allHydrated())),
      useDesignerStore.persist.onFinishHydration(() => setReady(allHydrated())),
      useNailStudioStore.persist.onFinishHydration(() => setReady(allHydrated())),
      useChatStore.persist.onFinishHydration(() => setReady(allHydrated())),
      useEarningsStore.persist.onFinishHydration(() => setReady(allHydrated())),
      useFavoritesStore.persist.onFinishHydration(() => setReady(allHydrated())),
      useNotificationStore.persist.onFinishHydration(() => setReady(allHydrated())),
    ]
    setReady(allHydrated())
    return () => unsubs.forEach((unsub) => unsub())
  }, [ready])

  if (!ready) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-ivory px-6 text-center">
        <p className="font-display text-4xl text-ink">StyleSphere</p>
        <p className="mt-3 text-sm text-muted animate-pulse-soft">Preparing your studio…</p>
      </div>
    )
  }

  return children
}
