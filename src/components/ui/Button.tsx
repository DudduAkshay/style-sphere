import type { ButtonHTMLAttributes, ReactNode } from 'react'

const variants = {
  primary: 'bg-lavender text-white hover:bg-lavender-deep active:scale-[0.98] shadow-[0_8px_20px_rgba(233,87,120,0.22)]',
  secondary:
    'bg-cream text-lavender border border-lavender/35 hover:bg-lavender-soft active:scale-[0.98]',
  gold: 'bg-gold text-ink hover:bg-gold-deep hover:text-white active:scale-[0.98]',
  ghost: 'bg-transparent text-lavender hover:bg-lavender-soft/80',
  danger: 'bg-danger/10 text-danger hover:bg-danger/15',
  soft: 'bg-lavender-soft text-lavender hover:bg-lavender/15',
} as const

type Variant = keyof typeof variants

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  fullWidth?: boolean
  loading?: boolean
  pill?: boolean
  children: ReactNode
}

export function Button({
  variant = 'primary',
  fullWidth,
  loading,
  pill,
  className = '',
  disabled,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex min-h-12 items-center justify-center gap-2 px-5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${pill || variant === 'primary' ? 'rounded-full' : 'rounded-2xl'} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading ? 'Please wait…' : children}
    </button>
  )
}
