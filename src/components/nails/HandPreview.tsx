import { useId } from 'react'
import { mockSkinTones } from '../../data/mock'
import type { NailArtDesign, SkinToneId } from '../../types'

const IMAGE_WIDTH = 620
const IMAGE_HEIGHT = 930
const IMAGE_PADDING = `${(IMAGE_HEIGHT / IMAGE_WIDTH) * 100}%`

/**
 * Centers are the midpoint of each nail bed on the 620×930 hand photos.
 * Percentages are of the full portrait image, not the cropped card frame.
 */
const NAIL_ANCHORS = [
  { id: 'pinky', x: 17.8, y: 28.8, w: 6.1, h: 10.8, rotate: -8 },
  { id: 'ring', x: 35.8, y: 17.3, w: 7.0, h: 11.8, rotate: -2 },
  { id: 'middle', x: 49.0, y: 13.5, w: 7.4, h: 13.2, rotate: 0 },
  { id: 'index', x: 65.3, y: 16.5, w: 7.0, h: 12.2, rotate: 4 },
  { id: 'thumb', x: 84.8, y: 43.3, w: 8.8, h: 12.2, rotate: 21 },
] as const

const TONE_SHIFT: Record<SkinToneId, { x: number; y: number }> = {
  fair: { x: -1.6, y: 1.0 },
  light: { x: -0.7, y: 0.4 },
  medium: { x: 0, y: 0 },
  tan: { x: 0.1, y: 0 },
  deep: { x: -0.3, y: 0 },
}

const nailPath =
  'M20 0.4 C 31.6 0.4 37.6 7.2 38 16.8 L 36.8 40.6 C 36.4 49.4 28.8 51.6 20 51.6 C 11.2 51.6 3.6 49.4 3.2 40.6 L 2 16.8 C 2.4 7.2 8.4 0.4 20 0.4 Z'

function NailArtOverlay({
  pattern,
  chromeGradientId,
  accent,
}: {
  pattern: NailArtDesign['pattern']
  chromeGradientId: string
  accent: string
}) {
  if (pattern === 'french') {
    return (
      <path
        d="M5.6 14.8 C 8.4 6 13.8 0.4 20 0.4 C 26.2 0.4 31.6 6 34.4 14.8 C 29.6 19.8 24.2 22 20 22 C 15.8 22 10.4 19.8 5.6 14.8 Z"
        fill={accent}
        opacity="0.94"
      />
    )
  }
  if (pattern === 'dots') {
    return (
      <g fill={accent}>
        <circle cx="20" cy="11" r="1.7" />
        <circle cx="14.2" cy="19" r="1.2" />
        <circle cx="25.8" cy="19" r="1.2" />
        <circle cx="20" cy="28" r="1.3" />
      </g>
    )
  }
  if (pattern === 'glitter') {
    return (
      <g fill="#FFFFFF">
        <circle cx="14" cy="11" r="0.95" opacity="0.9" />
        <circle cx="24" cy="9" r="0.7" opacity="0.72" />
        <circle cx="19" cy="17" r="1.15" opacity="0.82" />
        <circle cx="27" cy="20" r="0.75" opacity="0.68" />
        <circle cx="12.5" cy="24" r="0.85" opacity="0.6" />
        <circle cx="22" cy="29" r="0.95" opacity="0.78" />
        <circle cx="16" cy="35" r="0.7" opacity="0.55" />
        <circle cx="26" cy="37" r="0.8" opacity="0.5" />
      </g>
    )
  }
  if (pattern === 'line') {
    return <path d="M20 4.2v43.5" stroke={accent} strokeWidth="1.45" strokeLinecap="round" opacity="0.92" />
  }
  if (pattern === 'floral') {
    return (
      <g stroke={accent} strokeWidth="1" fill="none" opacity="0.9">
        <circle cx="20" cy="19" r="2.9" />
        <path d="M20 13.2V9.6M20 24.8V28.4M14.6 19h-3.4M25.4 19h3.4" />
      </g>
    )
  }
  if (pattern === 'chrome') {
    return <path d={nailPath} fill={`url(#${chromeGradientId})`} opacity="0.62" />
  }
  if (pattern === 'marble') {
    return (
      <path
        d="M6.5 17c3.6-5.2 7.8 2.5 11.6-1.9 3.3 3.5 7 1 10.8 4.6-3.8 4.8-7.7-.6-11.6 3.8-2.7-1.7-6.6.8-10.8-6.5Z"
        stroke={accent}
        strokeWidth="1.15"
        fill="none"
        opacity="0.78"
      />
    )
  }
  return null
}

function PaintedNail({
  colorHex,
  accentHex,
  pattern,
  chromeGradientId,
  glossGradientId,
}: {
  colorHex: string
  accentHex?: string
  pattern: NailArtDesign['pattern']
  chromeGradientId: string
  glossGradientId: string
}) {
  const accent = accentHex ?? '#F7F1EA'

  return (
    <svg viewBox="0 0 40 52" className="h-full w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id={chromeGradientId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="48%" stopColor={colorHex} stopOpacity="0.18" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id={glossGradientId} x1="0.18" x2="0.9" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
          <stop offset="42%" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#2a1818" stopOpacity="0.14" />
        </linearGradient>
      </defs>
      <path d={nailPath} fill={colorHex} />
      <NailArtOverlay pattern={pattern} chromeGradientId={chromeGradientId} accent={accent} />
      <path d={nailPath} fill={`url(#${glossGradientId})`} />
      <ellipse cx="14.2" cy="15" rx="3.5" ry="7" fill="#ffffff" opacity="0.18" transform="rotate(-16 14.2 15)" />
    </svg>
  )
}

export function HandPreview({
  skinTone,
  colorHex,
  accentHex,
  pattern,
  variant = 'tips',
  className = '',
}: {
  skinTone: SkinToneId
  colorHex: string
  accentHex?: string
  pattern: NailArtDesign['pattern']
  variant?: 'tips' | 'full'
  className?: string
}) {
  const tone = mockSkinTones.find((item) => item.id === skinTone) ?? mockSkinTones[2]
  const uid = useId().replace(/:/g, '')
  const shift = TONE_SHIFT[skinTone] ?? TONE_SHIFT.medium

  return (
    <div
      className={`relative overflow-hidden bg-[#F2E9E1] ${className}`}
      style={{ aspectRatio: variant === 'full' ? `${IMAGE_WIDTH} / ${IMAGE_HEIGHT}` : '4 / 3' }}
    >
      {/*
        Padding-bottom (not aspect-ratio on an abspos box) gives the portrait a
        definite height, so nail top/height percentages resolve against the photo
        instead of the cropped 4:3 card.
      */}
      <div className="absolute left-0 top-0 w-full" style={{ paddingBottom: IMAGE_PADDING }}>
        <div className="absolute inset-0">
          <img
            src={tone.handImageUrl}
            alt={`${tone.label} skin tone hand with painted nails`}
            className="absolute inset-0 h-full w-full object-fill"
            draggable={false}
          />
          {NAIL_ANCHORS.map((anchor, index) => (
            <div
              key={anchor.id}
              aria-hidden
              className="pointer-events-none absolute"
              style={{
                left: `${anchor.x + shift.x}%`,
                top: `${anchor.y + shift.y}%`,
                width: `${anchor.w}%`,
                height: `${anchor.h}%`,
                transform: `translate(-50%, -50%) rotate(${anchor.rotate}deg)`,
                transformOrigin: 'center center',
              }}
            >
              <PaintedNail
                colorHex={colorHex}
                accentHex={accentHex}
                pattern={pattern}
                chromeGradientId={`chrome-${uid}-${index}`}
                glossGradientId={`gloss-${uid}-${index}`}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
