import { useUiStore } from '../../stores/uiStore'

export function ToastHost() {
  const toasts = useUiStore((state) => state.toasts)
  return (
    <div className="pointer-events-none fixed top-[max(1rem,env(safe-area-inset-top))] right-4 z-[70] flex w-[min(92vw,22rem)] flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto rounded-2xl px-4 py-3 text-sm shadow-lg animate-fade-up ${
            toast.tone === 'success'
              ? 'bg-success text-white'
              : toast.tone === 'error'
                ? 'bg-danger text-white'
                : 'bg-ink text-cream'
          }`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  )
}
