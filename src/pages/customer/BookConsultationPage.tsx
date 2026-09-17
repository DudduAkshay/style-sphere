import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextArea } from '../../components/ui/Fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { StickyCta } from '../../components/ui/StickyCta'
import { CONSULTATION_TYPES, SERVICE_FEE_INR } from '../../constants'
import {
  addDaysISO,
  computeEndTime,
  consultationPrice,
  formatINR,
  formatTime,
  todayISO,
} from '../../lib/format'
import { DesignerService } from '../../services/designerService'
import { InstantConsultService } from '../../services/instantConsultService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { usePaymentStore } from '../../stores/paymentStore'
import { useUiStore } from '../../stores/uiStore'
import { WalletService } from '../../services/walletService'
import type { ConsultationType } from '../../types'

export function BookConsultationPage() {
  const { designerId = '' } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const pushToast = useUiStore((state) => state.pushToast)
  useBookingStore((state) => state.bookings)
  const designer = DesignerService.getById(designerId)
  const availability = DesignerService.getAvailability(designerId)
  const wallet = user ? WalletService.get(user.id) : null

  const initialType = (params.get('type') as ConsultationType | null) ?? 'CHAT'
  const [type, setType] = useState<ConsultationType>(
    initialType === 'CHAT' || initialType === 'VOICE' || initialType === 'VIDEO'
      ? initialType
      : 'CHAT',
  )
  const packs = designer ? InstantConsultService.packMinutes(designer) : [15, 30, 45]
  const [duration, setDuration] = useState(() => packs[0] ?? 15)
  const [date, setDate] = useState(todayISO())
  const [startTime, setStartTime] = useState('')
  const [note, setNote] = useState('')
  const [mode, setMode] = useState<'now' | 'schedule'>(() =>
    designer?.online ? 'now' : 'schedule',
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const dates = useMemo(() => Array.from({ length: 14 }, (_, index) => addDaysISO(todayISO(), index)), [])
  const slots = designer ? DesignerService.getSlots(designer.id, date, duration) : []

  if (!designer || !availability) {
    return <p className="text-sm text-muted">This designer cannot be booked right now.</p>
  }

  const online = designer.online
  const activeMode = online ? mode : 'schedule'
  const basis = designer.priceBasisMinutes || 15
  const price = consultationPrice(designer.pricing[type], duration, basis)
  const total = price + SERVICE_FEE_INR
  const selected = slots.find((slot) => slot.startTime === startTime)
  const nowLabel = InstantConsultService.ctaLabel(type)
  const requestLabel = InstantConsultService.requestLabel(type)

  async function startNow() {
    if (!user) {
      navigate('/login')
      return
    }
    const liveDesigner = DesignerService.getById(designerId)
    if (!liveDesigner) return
    setBusy(true)
    setError(null)
    try {
      const result = await InstantConsultService.requestNow({
        customerId: user.id,
        customerName: user.name,
        designer: liveDesigner,
        type,
        duration,
        note: note.trim() || undefined,
      })
      pushToast(`Request sent · ${formatINR(result.amount)} held`, 'success')
      navigate(result.path, { replace: true })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not start session.'
      setError(message)
      pushToast(message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <PageHeader
        title={online && activeMode === 'now' ? nowLabel : 'Book consultation'}
        subtitle={designer.name}
        backTo={`/designers/${designer.id}`}
      />

      {online ? (
        <div className="mb-5 rounded-[1.25rem] border border-success/25 bg-[linear-gradient(180deg,#f3fbf6_0%,#fffbf8_100%)] p-4">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-success uppercase">
            Online now
          </p>
          <p className="mt-1 font-display text-2xl text-ink">Send a request</p>
          <p className="mt-1 text-sm text-muted">
            Pay from your wallet. {designer.name.split(' ')[0]} accepts — then you both start
            together.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setMode('now')}
              className={`min-h-10 flex-1 rounded-full text-sm font-semibold ${
                activeMode === 'now' ? 'bg-lavender text-white' : 'bg-cream text-muted'
              }`}
            >
              Chat / Call now
            </button>
            <button
              type="button"
              onClick={() => setMode('schedule')}
              className={`min-h-10 flex-1 rounded-full text-sm font-semibold ${
                activeMode === 'schedule' ? 'bg-lavender text-white' : 'bg-cream text-muted'
              }`}
            >
              Schedule later
            </button>
          </div>
        </div>
      ) : (
        <Card className="mb-5 border-line/80 p-4">
          <p className="text-sm font-medium text-ink">Currently offline</p>
          <p className="mt-1 text-sm text-muted">
            Pick a time that works — {designer.name.split(' ')[0]} will confirm your booking.
          </p>
        </Card>
      )}

      <p className="mb-2 text-sm font-medium">How do you want to talk?</p>
      <div className="grid grid-cols-3 gap-2">
        {(Object.keys(CONSULTATION_TYPES) as ConsultationType[]).map((item) => {
          const selectedType = type === item
          return (
            <button
              key={item}
              type="button"
              onClick={() => setType(item)}
              className={`min-h-14 rounded-2xl px-2 text-sm transition ${
                selectedType ? 'bg-lavender text-white shadow-sm' : 'bg-cream text-muted'
              }`}
            >
              <span className="block font-semibold">
                {item === 'CHAT' ? 'Chat' : item === 'VOICE' ? 'Voice' : 'Video'}
              </span>
              <span className={`block text-[11px] ${selectedType ? 'text-white/85' : ''}`}>
                {formatINR(designer.pricing[item])}/{basis}m
              </span>
            </button>
          )
        })}
      </div>

      <p className="mt-5 mb-2 text-sm font-medium">Duration</p>
      <div className="flex flex-wrap gap-2">
        {(activeMode === 'now' ? packs : availability.durations).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setDuration(item)
              setStartTime('')
            }}
            className={`min-h-10 rounded-full px-4 text-sm ${
              duration === item ? 'bg-lavender-soft text-lavender' : 'bg-cream text-muted'
            }`}
          >
            {item} min · {formatINR(consultationPrice(designer.pricing[type], item, basis))}
          </button>
        ))}
      </div>

      {activeMode === 'schedule' ? (
        <>
          <p className="mt-5 mb-2 text-sm font-medium">Date</p>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            {dates.map((item) => {
              const label = new Date(`${item}T00:00:00`).toLocaleDateString('en-IN', {
                weekday: 'short',
                day: 'numeric',
              })
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setDate(item)
                    setStartTime('')
                  }}
                  className={`min-h-14 min-w-[4.5rem] rounded-2xl px-3 text-sm ${
                    date === item ? 'bg-lavender text-white' : 'bg-cream text-muted'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>

          <p className="mt-5 mb-2 text-sm font-medium">Time</p>
          {slots.length === 0 ? (
            <Card className="p-4 text-sm text-muted">No open slots for this date and duration.</Card>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {slots.map((slot) => (
                <button
                  key={slot.startTime}
                  type="button"
                  onClick={() => setStartTime(slot.startTime)}
                  className={`min-h-11 rounded-xl text-sm ${
                    startTime === slot.startTime ? 'bg-lavender text-white' : 'bg-cream text-ink'
                  }`}
                >
                  {formatTime(slot.startTime)}
                </button>
              ))}
            </div>
          )}
        </>
      ) : null}

      <div className="mt-5">
        <Field label="Note for designer (optional)">
          <TextArea value={note} onChange={(event) => setNote(event.target.value)} />
        </Field>
      </div>

      <Card className="mt-5 p-4 text-sm">
        <div className="flex justify-between">
          <span>Consultation</span>
          <span>{formatINR(price)}</span>
        </div>
        <div className="mt-1 flex justify-between text-muted">
          <span>Service fee</span>
          <span>{formatINR(SERVICE_FEE_INR)}</span>
        </div>
        <div className="mt-3 flex justify-between font-medium">
          <span>Total</span>
          <span className="text-gold-deep">{formatINR(total)}</span>
        </div>
        {wallet ? (
          <p className="mt-2 text-xs text-muted">Wallet balance {formatINR(wallet.balance)}</p>
        ) : null}
      </Card>

      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}

      <StickyCta>
        {activeMode === 'now' ? (
          <Button fullWidth variant="gold" loading={busy} onClick={() => void startNow()}>
            {busy ? 'Sending…' : `${requestLabel} · ${formatINR(total)}`}
          </Button>
        ) : (
          <Button
            fullWidth
            disabled={!selected}
            onClick={() => {
              if (!selected) return
              usePaymentStore.getState().setDraft({
                designerId: designer.id,
                type,
                duration,
                date,
                startTime: selected.startTime,
                endTime: selected.endTime || computeEndTime(selected.startTime, duration),
                price,
                serviceFee: SERVICE_FEE_INR,
                total,
                note: note.trim() || undefined,
              })
              navigate(`/designers/${designer.id}/review`)
            }}
          >
            Review booking
          </Button>
        )}
      </StickyCta>
    </div>
  )
}
