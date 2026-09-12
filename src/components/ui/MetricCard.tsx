import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function MetricCard({
  icon,
  label,
  value,
  actionLabel,
  to,
}: {
  icon: ReactNode
  label: string
  value: string
  actionLabel: string
  to: string
}) {
  return (
    <Link
      to={to}
      className="ss-card-hover block rounded-[1.35rem] border border-lavender/20 bg-cream p-4 shadow-[0_10px_28px_rgba(32,24,32,0.04)]"
    >
      <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-lavender-soft text-lavender">
        {icon}
      </div>
      <p className="text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">{label}</p>
      <p className="mt-1 font-display text-[2rem] leading-none text-ink">{value}</p>
      <p className="mt-3 text-xs font-semibold text-lavender">{actionLabel} →</p>
    </Link>
  )
}
