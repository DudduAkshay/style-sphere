import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { MessageCircle, Sparkles, Users } from 'lucide-react'

export function AuthHubPage() {
  return (
    <Card className="p-6">
      <p className="text-[11px] tracking-[0.2em] text-gold-deep uppercase">StyleSphere</p>
      <h1 className="mt-2 font-display text-3xl leading-tight">How do you want to continue?</h1>
      <p className="mt-2 text-sm text-muted">
        Separate portals for customers and fashion designers — like AstroTalk’s user vs pundit login.
      </p>

      <div className="mt-6 space-y-3">
        <Link
          to="/login/customer"
          className="block rounded-[1.25rem] border border-line bg-[linear-gradient(135deg,#fff8f4_0%,#fde8ef_100%)] p-4 transition hover:border-lavender/40"
        >
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream text-lavender">
              <Users size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Continue as Customer</p>
              <p className="mt-1 text-xs text-muted">
                Browse designers, book chat / voice / video, pay from your wallet.
              </p>
            </div>
          </div>
        </Link>

        <Link
          to="/login/designer"
          className="block rounded-[1.25rem] border border-lavender/30 bg-[linear-gradient(135deg,#2c1a22_0%,#6b3a4d_100%)] p-4 text-cream"
        >
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10">
              <Sparkles size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Login as Fashion Designer</p>
              <p className="mt-1 text-xs text-cream/70">
                Go online for chat, accept bookings, and collect weekly payouts.
              </p>
            </div>
          </div>
        </Link>
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-cream/80 p-3 text-xs text-muted">
        <p className="flex items-center gap-2 font-medium text-ink">
          <MessageCircle size={14} className="text-lavender" /> Prototype
        </p>
        <p className="mt-1">
          Designer credential checks are mocked. You can continue without uploading documents.
        </p>
      </div>

      <p className="mt-5 text-center text-sm text-muted">
        New here?{' '}
        <Link to="/signup/customer" className="font-medium text-lavender">
          Join as customer
        </Link>
        {' · '}
        <Link to="/signup/designer" className="font-medium text-lavender">
          Apply as designer
        </Link>
      </p>
    </Card>
  )
}
