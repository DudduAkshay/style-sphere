import type { ReactNode } from 'react'

const tones = {
  lavender: 'bg-lavender-soft text-lavender',
  gold: 'bg-[#f8ebe4] text-gold-deep',
  muted: 'bg-line/80 text-muted',
  success: 'bg-[#e7f2ec] text-success',
  warning: 'bg-[#f8edd9] text-warning',
  danger: 'bg-[#f8e6ea] text-danger',
} as const

export function Badge({
  children,
  tone = 'lavender',
  className = '',
}: {
  children: ReactNode
  tone?: keyof typeof tones
  className?: string
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  )
}
