import { useNavigate } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { mockUsers } from '../../data/mock'
import { formatDate, formatINR } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { OrderService } from '../../services/orderService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { useOrderStore } from '../../stores/orderStore'

export function DesignerClientsPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  useBookingStore((state) => state.bookings)
  useOrderStore((state) => state.orders)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  const bookings = designer ? BookingService.listForDesigner(designer.id) : []
  const orders = designer ? OrderService.listForDesigner(designer.id) : []
  const ids = [...new Set([...bookings.map((item) => item.customerId), ...orders.map((item) => item.customerId)])]

  return (
    <div>
      <PageHeader title="Clients" backTo="/designer" />
      <p className="mb-4 text-xs text-muted">Only consultation and order history needed for studio work is shown.</p>
      <div className="space-y-3">
        {ids.map((id) => {
          const customer = mockUsers.find((item) => item.id === id)
          if (!customer) return null
          const theirs = bookings.filter((item) => item.customerId === id)
          const theirsOrders = orders.filter((item) => item.customerId === id)
          const spent = theirs.reduce((sum, item) => sum + item.total, 0) + theirsOrders.reduce((sum, item) => sum + item.advance, 0)
          const last = [...theirs].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
          return (
            <Card key={id} className="cursor-pointer p-4" onClick={() => navigate(`/designer/clients/${id}`)}>
              <div className="flex items-center gap-3">
                <Avatar src={customer.avatarUrl} alt={customer.name} size={52} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{customer.name}</p>
                  <p className="text-sm text-muted">
                    {theirsOrders.length} orders · {theirs.filter((item) => item.status === 'COMPLETED').length} consults · {formatINR(spent)}
                  </p>
                  {last ? <p className="text-xs text-muted">Last {formatDate(last.date)}</p> : null}
                </div>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
