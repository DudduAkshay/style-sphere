import { CreditCard, Landmark, Smartphone, Wallet } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, Select, TextInput } from '../../components/ui/Fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { StickyCta } from '../../components/ui/StickyCta'
import { BANKS, PAYMENT_METHODS, WALLETS } from '../../constants'
import { consultationLabel, formatDate, formatINR, formatTime } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { PaymentService } from '../../services/paymentService'
import { useAuthStore } from '../../stores/authStore'
import { usePaymentStore } from '../../stores/paymentStore'
import type { PaymentMethod } from '../../types'

const methodIcon = {
  UPI: Smartphone,
  CARD: CreditCard,
  NETBANKING: Landmark,
  WALLET: Wallet,
}

export function PaymentCheckoutPage() {
  const { designerId = '' } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const draft = usePaymentStore((state) => state.draft)
  const status = usePaymentStore((state) => state.status)
  const designer = DesignerService.getById(designerId)
  const [method, setMethod] = useState<PaymentMethod>('UPI')
  const [upi, setUpi] = useState('aisha@okaxis')
  const [cardName, setCardName] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [bank, setBank] = useState<string>(BANKS[0])
  const [wallet, setWallet] = useState<string>(WALLETS[0])
  const [error, setError] = useState<string | null>(null)

  if (!draft || !designer || draft.designerId !== designerId) {
    return <Navigate to={`/designers/${designerId}/book`} replace />
  }

  const methodLabel =
    method === 'UPI'
      ? `UPI · ${upi || 'VPA'}`
      : method === 'CARD'
        ? 'Card'
        : method === 'NETBANKING'
          ? bank
          : wallet

  async function pay(event: FormEvent) {
    event.preventDefault()
    if (!user || !draft) return
    if (method === 'UPI' && !upi.includes('@')) {
      setError('Enter a valid UPI ID such as name@okaxis.')
      return
    }
    if (method === 'CARD' && (cardNumber.replace(/\s/g, '').length < 12 || cvv.length < 3 || !expiry)) {
      setError('Enter card number, expiry, and CVV to continue this demo checkout.')
      return
    }
    setError(null)
    try {
      const payment = await PaymentService.charge(draft, { method, methodLabel })
      const booking = await BookingService.create(user.id, draft)
      usePaymentStore.getState().setPayment({ ...payment, bookingId: booking.id })
      usePaymentStore.getState().setDraft(null)
      navigate(`/bookings/${booking.id}/confirmed`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed. Try another method.')
    }
  }

  return (
    <div>
      <PageHeader title="Payment" subtitle="Secure checkout" backTo={`/designers/${designerId}/review`} />

      <Card className="p-4">
        <div className="flex items-center gap-3">
          <Avatar src={designer.avatarUrl} alt={designer.name} size={52} />
          <div>
            <p className="font-semibold">{designer.name}</p>
            <p className="text-sm text-muted">
              {draft.packageName} · {consultationLabel(draft.type)}
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted">
          {formatDate(draft.date)} · {formatTime(draft.startTime)} · {draft.duration} min
        </p>
        <div className="mt-3 flex justify-between text-sm">
          <span className="text-muted">Amount payable</span>
          <span className="font-display text-2xl text-gold-deep">{formatINR(draft.total)}</span>
        </div>
      </Card>

      <form className="mt-5 space-y-4" onSubmit={(event) => void pay(event)}>
        <p className="text-sm font-medium">Payment method</p>
        <div className="grid grid-cols-2 gap-2">
          {PAYMENT_METHODS.map((item) => {
            const Icon = methodIcon[item.id]
            const selected = method === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMethod(item.id)}
                className={`rounded-[1.15rem] border p-3 text-left ${
                  selected ? 'border-lavender bg-lavender-soft' : 'border-line bg-cream'
                }`}
              >
                <Icon size={16} className="text-lavender" />
                <p className="mt-2 text-sm font-semibold">{item.label}</p>
                <p className="text-[11px] text-muted">{item.hint}</p>
              </button>
            )
          })}
        </div>

        {method === 'UPI' ? (
          <Field label="UPI ID" hint="You will receive a collect request in this demo.">
            <TextInput value={upi} onChange={(event) => setUpi(event.target.value)} placeholder="name@okaxis" />
          </Field>
        ) : null}

        {method === 'CARD' ? (
          <div className="space-y-3">
            <Field label="Name on card">
              <TextInput value={cardName} onChange={(event) => setCardName(event.target.value)} />
            </Field>
            <Field label="Card number">
              <TextInput
                inputMode="numeric"
                autoComplete="cc-number"
                value={cardNumber}
                placeholder="4111 1111 1111 1111"
                onChange={(event) => setCardNumber(event.target.value)}
              />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Expiry">
                <TextInput
                  placeholder="MM/YY"
                  value={expiry}
                  onChange={(event) => setExpiry(event.target.value)}
                />
              </Field>
              <Field label="CVV">
                <TextInput
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  value={cvv}
                  onChange={(event) => setCvv(event.target.value)}
                />
              </Field>
            </div>
            <p className="text-xs text-muted">Demo checkout only. Card details stay in this session and are not stored.</p>
          </div>
        ) : null}

        {method === 'NETBANKING' ? (
          <Field label="Bank">
            <Select value={bank} onChange={(event) => setBank(event.target.value)}>
              {BANKS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </Field>
        ) : null}

        {method === 'WALLET' ? (
          <Field label="Wallet">
            <Select value={wallet} onChange={(event) => setWallet(event.target.value)}>
              {WALLETS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </Field>
        ) : null}

        {error ? <p className="text-sm text-danger">{error}</p> : null}

        <StickyCta>
          <Button type="submit" fullWidth variant="gold" loading={status === 'loading'}>
            {status === 'loading' ? 'Processing payment…' : `Pay ${formatINR(draft.total)}`}
          </Button>
        </StickyCta>
      </form>
    </div>
  )
}
