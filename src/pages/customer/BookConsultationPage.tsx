import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextArea } from '../../components/ui/Fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { StickyCta } from '../../components/ui/StickyCta'
import { CONSULTATION_PACKAGES, SERVICE_FEE_INR } from '../../constants'
import { addDaysISO, computeEndTime, consultationPrice, formatINR, formatTime, todayISO } from '../../lib/format'
import { DesignerService } from '../../services/designerService'
import { useBookingStore } from '../../stores/bookingStore'
import { usePaymentStore } from '../../stores/paymentStore'
import type { ConsultationType } from '../../types'

export function BookConsultationPage() {
  const { designerId = '' } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  useBookingStore((state) => state.bookings)
  const designer = DesignerService.getById(designerId)
  const availability = DesignerService.getAvailability(designerId)
  const initialType = (params.get('type') as ConsultationType | null) ?? 'VIDEO'
  const defaultPackage =
    CONSULTATION_PACKAGES.find((item) => item.type === initialType) ?? CONSULTATION_PACKAGES[4]
  const [packageId, setPackageId] = useState(defaultPackage.id)
  const [date, setDate] = useState(todayISO())
  const [startTime, setStartTime] = useState('')
  const [note, setNote] = useState('')

  const selectedPackage = CONSULTATION_PACKAGES.find((item) => item.id === packageId) ?? defaultPackage
  const duration = selectedPackage.duration
  const dates = useMemo(() => Array.from({ length: 14 }, (_, index) => addDaysISO(todayISO(), index)), [])
  const slots = designer ? DesignerService.getSlots(designer.id, date, duration) : []

  if (!designer || !availability) {
    return <p className="text-sm text-muted">This designer cannot be booked right now.</p>
  }

  const price = consultationPrice(
    designer.pricing[selectedPackage.type],
    duration,
    designer.priceBasisMinutes,
  )
  const total = price + SERVICE_FEE_INR
  const selected = slots.find((slot) => slot.startTime === startTime)

  return (
    <div>
      <PageHeader title="Book consultation" subtitle={`Schedule chat, voice, or video with ${designer.name}`} backTo={`/designers/${designer.id}`} />

      <p className="mb-2 text-sm font-medium">Choose a package</p>
      <div className="grid gap-2">
        {CONSULTATION_PACKAGES.map((item) => {
          const itemPrice = consultationPrice(
            designer.pricing[item.type],
            item.duration,
            designer.priceBasisMinutes,
          )
          const selected = packageId === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPackageId(item.id)
                setStartTime('')
              }}
              className={`rounded-[1.2rem] border p-4 text-left ${
                selected ? 'border-lavender bg-lavender-soft' : 'border-line bg-cream'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {item.type === 'CHAT' ? 'Chat' : item.type === 'VOICE' ? 'Voice call' : 'Video call'} · {item.duration} min
                  </p>
                  <p className="mt-1 text-sm text-muted">{item.blurb}</p>
                </div>
                <p className="shrink-0 font-semibold text-gold-deep">{formatINR(itemPrice)}</p>
              </div>
            </button>
          )
        })}
      </div>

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
              className={`min-h-14 min-w-[4.5rem] rounded-2xl px-3 text-sm ${date === item ? 'bg-lavender text-white' : 'bg-cream text-muted'}`}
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
              className={`min-h-11 rounded-xl text-sm ${startTime === slot.startTime ? 'bg-lavender text-white' : 'bg-cream text-ink'}`}
            >
              {formatTime(slot.startTime)}
            </button>
          ))}
        </div>
      )}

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
      </Card>

      <StickyCta>
        <Button
          fullWidth
          disabled={!selected}
          onClick={() => {
            if (!selected) return
            usePaymentStore.getState().setDraft({
              designerId: designer.id,
              type: selectedPackage.type,
              packageId: selectedPackage.id,
              packageName: selectedPackage.name,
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
      </StickyCta>
    </div>
  )
}
