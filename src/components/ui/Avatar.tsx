type AvatarProps = {
  src: string
  alt: string
  size?: number
  online?: boolean
  className?: string
}

export function Avatar({ src, alt, size = 48, online, className = '' }: AvatarProps) {
  return (
    <span className={`relative inline-flex shrink-0 ${className}`} style={{ width: size, height: size }}>
      <img
        src={src}
        alt={alt}
        width={size}
        height={size}
        className="h-full w-full rounded-full border border-line object-cover bg-lavender-soft"
      />
      {online !== undefined && (
        <span
          className={`absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-cream ${online ? 'bg-success' : 'bg-muted'}`}
          aria-label={online ? 'Online' : 'Offline'}
        />
      )}
    </span>
  )
}
