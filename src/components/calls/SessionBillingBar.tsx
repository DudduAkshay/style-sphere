import { useEffect, useState } from 'react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { formatINR } from '../../lib/format'
import { ConsultationSessionService } from '../../services/consultationSessionService'
import { useSessionStore } from '../../stores/sessionStore'
import { useUiStore } from '../../stores/uiStore'
import type { Booking, Designer } from '../../types'

function formatClock(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}

export function SessionBillingBar({
  booking,
  designer,
  customerId,
  canPay,
}: {
  booking: Booking
  designer: Designer
  customerId: string
  /** Only the customer can purchase extensions */
  canPay: boolean
}) {
  const pushToast = useUiStore((state) => state.pushToast)
  const session = useSessionStore((state) => state.sessions[booking.id])
  const [remaining, setRemaining] = useState(0)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (booking.status !== 'CONFIRMED' && booking.status !== 'IN_PROGRESS') return
    ConsultationSessionService.ensureStarted(booking, designer)
  }, [booking.id, booking.status, designer.id])

  useEffect(() => {
    if (booking.status !== 'CONFIRMED' && booking.status !== 'IN_PROGRESS') {
      setRemaining(0)
      return
    }
    const id = window.setInterval(() => {
      ConsultationSessionService.tick(booking.id)
      setRemaining(ConsultationSessionService.remainingMs(booking.id))
    }, 1000)
    setRemaining(ConsultationSessionService.remainingMs(booking.id))
    return () => window.clearInterval(id)
  }, [booking.id, booking.status])

  if (booking.status === 'PENDING') {
    return (
      <Card className="mb-3 border-lavender/20 bg-cream p-3">
        <p className="text-[11px] tracking-wide text-gold-deep uppercase">Waiting</p>
        <p className="mt-1 text-sm text-ink">
          Request sent — session starts for both of you after the designer accepts.
        </p>
      </Card>
    )
  }

  if (booking.status !== 'CONFIRMED' && booking.status !== 'IN_PROGRESS') {
    return null
  }

  const expired = remaining <= 0
  const basis = designer.priceBasisMinutes || 15
  const packs: Array<5 | 10 | 15> = [5, 10, 15]

  async function buy(minutes: 5 | 10 | 15) {
    setBusy(true)
    try {
      const result = ConsultationSessionService.purchaseExtension({
        booking,
        designer,
        minutes,
        customerId,
      })
      pushToast(`Extended +${minutes} min · ${formatINR(result.amount)} paid`, 'success')
      setRemaining(ConsultationSessionService.remainingMs(booking.id))
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not extend session', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="mb-3 border-lavender/25 bg-[linear-gradient(180deg,#fffbf8_0%,#fdecef_120%)] p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] tracking-wide text-gold-deep uppercase">Live session</p>
          <p className="font-display text-2xl tabular-nums">{formatClock(remaining)}</p>
          <p className="text-xs text-muted">
            Rate {formatINR(designer.pricing[booking.type])} / {basis} min · alerts every 5 min
          </p>
        </div>
        <div className="text-right text-xs text-muted">
          {session ? (
            <p>
              Started{' '}
              {new Date(session.startedAt).toLocaleTimeString('en-IN', {
                hour: 'numeric',
                minute: '2-digit',
              })}
            </p>
          ) : null}
          <p className={expired ? 'font-semibold text-danger' : 'font-semibold text-lavender'}>
            {expired ? 'Time over' : 'In progress'}
          </p>
        </div>
      </div>

      {(expired || remaining < 5 * 60_000) && canPay ? (
        <div className="mt-3">
          <p className="mb-2 text-xs font-medium text-ink">
            {expired ? 'Continue chatting — pick more time' : 'Low on time — add minutes'}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {packs.map((minutes) => {
              const price = ConsultationSessionService.quoteExtension(designer, booking.type, minutes)
              return (
                <Button
                  key={minutes}
                  variant={minutes === 15 ? 'primary' : 'soft'}
                  disabled={busy}
                  className="!min-h-11 !px-2 text-xs"
                  onClick={() => void buy(minutes)}
                >
                  +{minutes}m
                  <span className="block font-normal opacity-80">{formatINR(price)}</span>
                </Button>
              )
            })}
          </div>
          <p className="mt-2 text-[11px] text-muted">
            Price is proportional to the {basis}-minute rate (e.g. 5 min = 1/3 of {basis} min).
          </p>
        </div>
      ) : null}

      {!canPay && expired ? (
        <p className="mt-2 text-xs text-muted">Waiting for customer to buy more time…</p>
      ) : null}
    </Card>
  )
}
