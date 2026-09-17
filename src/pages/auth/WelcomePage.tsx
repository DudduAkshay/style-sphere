import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'

export function WelcomePage() {
  return (
    <Card className="p-6">
      <p className="text-[11px] tracking-[0.18em] text-gold-deep uppercase">Welcome</p>
      <h1 className="mt-2 font-display text-3xl">Choose your portal</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        StyleSphere has a Customer Portal for booking consultations and a Fashion Designer Portal for studio work.
      </p>
      <div className="mt-6 grid gap-3">
        <Link
          to="/login?portal=customer"
          className="rounded-[1.2rem] border border-line bg-cream px-4 py-4"
        >
          <p className="font-semibold">Customer Portal</p>
          <p className="mt-1 text-sm text-muted">Explore designers, book chat, voice, or video, and manage your wardrobe looks.</p>
        </Link>
        <Link
          to="/login?portal=designer"
          className="rounded-[1.2rem] border border-lavender/30 bg-lavender-soft px-4 py-4"
        >
          <p className="font-semibold">Fashion Designer Portal</p>
          <p className="mt-1 text-sm text-muted">Onboard your studio, accept bookings, and run demo consultations.</p>
        </Link>
      </div>
      <div className="mt-6 grid gap-2">
        <Link
          to="/signup"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-lavender text-sm font-semibold text-white"
        >
          Create account
        </Link>
        <Link
          to="/login"
          className="inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-cream text-sm font-semibold text-ink"
        >
          Sign in
        </Link>
      </div>
    </Card>
  )
}
