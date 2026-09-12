import type { ReactNode } from 'react'

export function StickyCta({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-line/70 bg-ivory/95 px-4 py-3 backdrop-blur safe-bottom md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:py-0">
      {children}
    </div>
  )
}
