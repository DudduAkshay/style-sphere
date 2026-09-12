export function FloralDecor({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 140"
      className={className}
      aria-hidden="true"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M24 112c18-10 28-28 24-46 16 8 28 24 28 42-18 2-36 8-52 4Z"
        fill="#FDE7ED"
      />
      <path
        d="M118 118c22-18 34-40 28-62 20 12 30 34 26 54-18 6-36 12-54 8Z"
        fill="#FBEFEA"
      />
      <path
        d="M86 34c8 10 8 22 0 30-8-8-8-20 0-30Z"
        fill="#E8A48F"
        opacity="0.75"
      />
      <path
        d="M86 34c-10 8-22 8-30 0 8-10 20-8 30 0Z"
        fill="#E95778"
        opacity="0.55"
      />
      <path
        d="M86 34c10 8 22 8 30 0-8-10-20-8-30 0Z"
        fill="#E95778"
        opacity="0.4"
      />
      <path
        d="M86 34c8-10 8-22 0-30-8 8-8 20 0 30Z"
        fill="#E8A48F"
        opacity="0.55"
      />
      <circle cx="86" cy="34" r="6" fill="#FFFBF7" />
      <path
        d="M48 78c10-18 28-26 42-20"
        stroke="#E8A48F"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M132 70c-8 16-22 28-40 30"
        stroke="#E95778"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.35"
      />
      <circle cx="148" cy="36" r="2" fill="#E8A48F" />
      <circle cx="36" cy="42" r="1.5" fill="#E95778" opacity="0.7" />
      <circle cx="160" cy="88" r="1.5" fill="#E8A48F" />
    </svg>
  )
}
