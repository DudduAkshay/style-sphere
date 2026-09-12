export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-2xl bg-gradient-to-r from-lavender-soft via-cream to-lavender-soft ${className}`}
    />
  )
}
