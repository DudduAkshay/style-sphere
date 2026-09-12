import type { ConsultationType } from '../types'
import { CONSULTATION_LABELS } from '../constants'

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(isoDate: string, options?: Intl.DateTimeFormatOptions): string {
  const date = new Date(`${isoDate}T00:00:00`)
  return new Intl.DateTimeFormat(
    'en-IN',
    options ?? { weekday: 'short', day: 'numeric', month: 'short' },
  ).format(date)
}

export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const date = new Date()
  date.setHours(h ?? 0, m ?? 0, 0, 0)
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function consultationLabel(type: ConsultationType): string {
  return CONSULTATION_LABELS[type]
}

export function todayISO(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addDaysISO(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00`)
  date.setDate(date.getDate() + days)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function weekdayFromISO(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`)
    .toLocaleDateString('en-US', { weekday: 'long' })
    .toLowerCase()
}

export function minutesToLabel(mins: number): string {
  return `${mins} min`
}

export function computeEndTime(startTime: string, durationMinutes: number): string {
  const [h, m] = startTime.split(':').map(Number)
  const total = (h ?? 0) * 60 + (m ?? 0) + durationMinutes
  const hh = String(Math.floor(total / 60) % 24).padStart(2, '0')
  const mm = String(total % 60).padStart(2, '0')
  return `${hh}:${mm}`
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return (h ?? 0) * 60 + (m ?? 0)
}

export function minutesToTime(mins: number): string {
  const hh = String(Math.floor(mins / 60)).padStart(2, '0')
  const mm = String(mins % 60).padStart(2, '0')
  return `${hh}:${mm}`
}

export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`
}

export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export function consultationPrice(
  basePrice: number,
  duration: number,
  basisMinutes: number,
): number {
  return Math.round((basePrice * duration) / basisMinutes)
}
