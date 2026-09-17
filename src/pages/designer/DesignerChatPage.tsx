import { Navigate, useParams } from 'react-router-dom'
import { ChatThread } from '../../components/chat/ChatThread'
import { PageHeader } from '../../components/ui/PageHeader'
import { mockUsers } from '../../data/mock'
import { BookingService } from '../../services/bookingService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'

export function DesignerChatPage() {
  const { bookingId = '' } = useParams()
  const user = useAuthStore((state) => state.user)
  useBookingStore((state) => state.bookings)
  const booking = BookingService.getById(bookingId)
  const customer = booking ? mockUsers.find((item) => item.id === booking.customerId) : undefined

  if (!user) return <Navigate to="/login" replace />
  if (!booking || !customer) return <p>Conversation not found.</p>

  return (
    <div>
      <PageHeader title="Chat" backTo="/designer/messages" />
      <ChatThread
        booking={booking}
        selfId={user.id}
        role="DESIGNER"
        peerName={customer.name}
        peerAvatar={customer.avatarUrl}
        peerOnline
      />
    </div>
  )
}
