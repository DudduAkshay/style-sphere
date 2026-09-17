import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { StickyCta } from '../../components/ui/StickyCta'
import { consultationLabel, formatDate, formatINR, formatTime } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { PaymentService } from '../../services/paymentService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { usePaymentStore } from '../../stores/paymentStore'

export function BookingReviewPage() {
  const { designerId = '' } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const draft = usePaymentStore((state) => state.draft)
  const status = usePaymentStore((state) => state.status)
  const [error, setError] = useState<string | null>(null)
  const designer = DesignerService.getById(designerId)

  if (!draft || !designer || draft.designerId !== designerId) {
    return <Navigate to={`/designers/${designerId}/book`} replace />
  }

  async function confirm() {
    if (!user || !draft) return
    setError(null)
    try {
      const booking = await BookingService.create(user.id, draft)
      try {
        const payment = await PaymentService.chargeFromWallet({
          userId: user.id,
          bookingId: booking.id,
          draft,
        })
        usePaymentStore.getState().setPayment({ ...payment, bookingId: booking.id })
      } catch (payError) {
        await BookingService.cancel(booking.id)
        throw payError
      }
      navigate(`/bookings/${booking.id}/confirmed`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete booking.')
    }
  }

  return (
    <div>
      <PageHeader title="Review booking" backTo={`/designers/${designerId}/book`} />
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <Avatar src={designer.avatarUrl} alt={designer.name} size={56} />
          <div>
            <p className="font-medium">{designer.name}</p>
            <p className="text-sm text-muted">{consultationLabel(draft.type)}</p>
          </div>
        </div>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Date</dt>
            <dd>{formatDate(draft.date)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Time</dt>
            <dd>
              {formatTime(draft.startTime)} – {formatTime(draft.endTime)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Duration</dt>
            <dd>{draft.duration} min</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Consultation</dt>
            <dd>{formatINR(draft.price)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Service fee</dt>
            <dd>{formatINR(draft.serviceFee)}</dd>
          </div>
          <div className="flex justify-between font-medium">
            <dt>Total</dt>
            <dd className="text-gold-deep">{formatINR(draft.total)}</dd>
          </div>
        </dl>
      </Card>
      {draft.note ? <p className="mt-3 text-sm text-muted">Note: {draft.note}</p> : null}
      <p className="mt-4 text-xs text-muted">
        Pay from your StyleSphere wallet. Funds stay in escrow until the session finishes. Complaints
        can refund you; successful sessions pay the designer on the weekly cycle.
      </p>
      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
      <StickyCta>
        <Button fullWidth variant="gold" loading={status === 'loading'} onClick={() => void confirm()}>
          {status === 'loading' ? 'Processing payment…' : 'Confirm & Pay'}
        </Button>
      </StickyCta>
    </div>
  )
}
