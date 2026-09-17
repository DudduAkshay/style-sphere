import { Navigate, useParams } from 'react-router-dom'
import { ChatThread } from '../../components/chat/ChatThread'
import { PageHeader } from '../../components/ui/PageHeader'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { useChatStore } from '../../stores/chatStore'

export function ChatPage() {
  const { bookingId = '' } = useParams()
  const user = useAuthStore((state) => state.user)
  useBookingStore((state) => state.bookings)
  useChatStore((state) => state.messages)
  const booking = BookingService.getById(bookingId)
  const designer = booking ? DesignerService.getById(booking.designerId) : undefined

  if (!user) return <Navigate to="/login" replace />
  if (!booking || !designer) return <p className="text-sm text-muted">Conversation not found.</p>

  return (
    <div>
      <PageHeader title="Chat" backTo={`/bookings/${booking.id}`} />
      <ChatThread
        booking={booking}
        selfId={user.id}
        role="CUSTOMER"
        peerName={designer.name}
        peerAvatar={designer.avatarUrl}
        peerOnline={designer.online}
      />
    </div>
  )
}
