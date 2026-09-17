import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export function AuthBack({ to, label = 'Back' }: { to: string; label?: string }) {
  return (
    <Link
      to={to}
      className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-muted"
    >
      <ChevronLeft size={18} />
      {label}
    </Link>
  )
}
