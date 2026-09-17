import { useNavigate } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { FASHION_ORDER_STATUS_LABELS } from '../../constants'
import { mockUsers } from '../../data/mock'
import { formatDate, formatINR } from '../../lib/format'
import { DesignerService } from '../../services/designerService'
import { OrderService } from '../../services/orderService'
import { useAuthStore } from '../../stores/authStore'
import { useOrderStore } from '../../stores/orderStore'

export function DesignerOrdersPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  useOrderStore((state) => state.orders)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  const orders = designer ? OrderService.listForDesigner(designer.id) : []

  return (
    <div>
      <PageHeader title="Orders" subtitle="Custom styling and fashion orders." backTo="/designer" />
      {orders.length === 0 ? (
        <EmptyState title="No orders yet" body="Custom orders from clients will appear here." />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const customer = mockUsers.find((item) => item.id === order.customerId)
            return (
              <Card
                key={order.id}
                className="cursor-pointer p-4"
                onClick={() => navigate(`/designer/orders/${order.id}`)}
              >
                <div className="flex items-start gap-3">
                  <Avatar src={customer?.avatarUrl ?? ''} alt={customer?.name ?? ''} size={48} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-muted">{order.id}</p>
                        <p className="font-medium">{order.title}</p>
                        <p className="text-sm text-muted">{customer?.name}</p>
                      </div>
                      <Badge>{FASHION_ORDER_STATUS_LABELS[order.status]}</Badge>
                    </div>
                    <p className="mt-2 text-sm">
                      {formatDate(order.orderDate)} → {formatDate(order.deliveryDate)} · {formatINR(order.total)}
                    </p>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
