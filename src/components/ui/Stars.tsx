import { Star } from 'lucide-react'

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-gold-deep" aria-label={`${value} out of 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={size}
          fill={index < Math.round(value) ? 'currentColor' : 'none'}
          className={index < Math.round(value) ? '' : 'text-line'}
        />
      ))}
    </span>
  )
}
