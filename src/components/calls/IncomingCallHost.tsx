import { Phone, PhoneOff, Video } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { mockUsers } from '../../data/mock'
import { callPath } from '../../lib/calls'
import { BookingService } from '../../services/bookingService'
import { CallInviteService } from '../../services/callInviteService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useCallInviteStore } from '../../stores/callInviteStore'
import { Button } from '../ui/Button'

export function IncomingCallHost() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  useCallInviteStore((state) => state.invites)
  if (!user) return null
  const invite = CallInviteService.ringingFor(user.id)
  if (!invite) return null
  const activeUser = user
  const activeInvite = invite
  const booking = BookingService.getById(activeInvite.bookingId)
  const from =
    mockUsers.find((item) => item.id === activeInvite.fromUserId) ??
    DesignerService.list().find((item) => item.userId === activeInvite.fromUserId)

  async function accept() {
    await CallInviteService.setStatus(activeInvite.id, 'accepted')
    if (booking) await BookingService.start(booking.id)
    navigate(callPath(activeUser.role, activeInvite.type, activeInvite.bookingId))
  }

  async function decline() {
    await CallInviteService.setStatus(activeInvite.id, 'declined')
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/45 p-4 md:items-center">
      <div className="w-full max-w-md rounded-[1.6rem] bg-cream p-5 shadow-2xl">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-gold-deep uppercase">Incoming call · Demo Mode</p>
        <div className="mt-3 flex items-center gap-3">
          {activeInvite.type === 'VIDEO' ? <Video className="text-lavender" /> : <Phone className="text-lavender" />}
          <div>
            <p className="font-display text-2xl">{from?.name ?? 'Customer'}</p>
            <p className="text-sm text-muted">
              Simulated {activeInvite.type === 'VIDEO' ? 'video' : 'voice'} consultation — not a live call.
            </p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => void decline()}>
            <PhoneOff size={16} /> Decline
          </Button>
          <Button onClick={() => void accept()}>Accept</Button>
        </div>
      </div>
    </div>
  )
}
