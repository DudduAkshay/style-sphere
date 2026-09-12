import type { HTMLAttributes, ReactNode } from 'react'

export function Card({
  className = '',
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div
      className={`rounded-[1.35rem] border border-line bg-cream shadow-[0_10px_28px_rgba(32,24,32,0.05)] ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
