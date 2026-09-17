import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, Select, TextArea } from '../../components/ui/Fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { FASHION_ORDER_STATUSES, FASHION_ORDER_STATUS_LABELS } from '../../constants'
import { mockUsers } from '../../data/mock'
import { formatDate, formatINR } from '../../lib/format'
import { OrderService } from '../../services/orderService'
import { useOrderStore } from '../../stores/orderStore'
import { useUiStore } from '../../stores/uiStore'
import type { FashionOrderStatus } from '../../types'

export function DesignerOrderDetailPage() {
  const { orderId = '' } = useParams()
  const pushToast = useUiStore((state) => state.pushToast)
  useOrderStore((state) => state.orders)
  const order = OrderService.getById(orderId)
  const customer = order ? mockUsers.find((item) => item.id === order.customerId) : undefined
  const [status, setStatus] = useState<FashionOrderStatus>(order?.status ?? 'NEW')
  const [note, setNote] = useState('')
  const [preview, setPreview] = useState('')

  if (!order || !customer) return <p className="text-sm">Order not found.</p>

  const remaining = OrderService.remaining(order)

  return (
    <div>
      <PageHeader title="Order" backTo="/designer/orders" />
      <Card className="flex items-center gap-3 p-4">
        <Avatar src={customer.avatarUrl} alt={customer.name} size={56} />
        <div>
          <p className="text-xs text-muted">{order.id}</p>
          <p className="font-display text-2xl">{order.title}</p>
          <p className="text-sm text-muted">{customer.name}</p>
        </div>
        <Badge className="ml-auto">{FASHION_ORDER_STATUS_LABELS[order.status]}</Badge>
      </Card>
      {order.referenceImageUrl ? (
        <img src={order.referenceImageUrl} alt="" className="mt-3 h-40 w-full rounded-2xl object-cover" />
      ) : null}
      <Card className="mt-3 space-y-1 p-4 text-sm">
        <p>{order.serviceType}</p>
        <p>
          Ordered {formatDate(order.orderDate)} · Delivery {formatDate(order.deliveryDate)}
        </p>
        <p>Total {formatINR(order.total)}</p>
        <p>Advance {formatINR(order.advance)}</p>
        <p>Remaining {formatINR(remaining)}</p>
        <p className="text-muted">{order.notes}</p>
        <p className="text-xs text-muted">Payment gateway is a placeholder — no live charge is processed.</p>
      </Card>
      {order.previewImageUrl ? (
        <img src={order.previewImageUrl} alt="Design preview" className="mt-3 h-36 w-full rounded-2xl object-cover" />
      ) : null}
      <div className="mt-4 space-y-3">
        <Field label="Status">
          <Select value={status} onChange={(event) => setStatus(event.target.value as FashionOrderStatus)}>
            {FASHION_ORDER_STATUSES.map((item) => (
              <option key={item} value={item}>
                {FASHION_ORDER_STATUS_LABELS[item]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Progress note">
          <TextArea value={note} onChange={(event) => setNote(event.target.value)} />
        </Field>
        <Field label="Preview image URL">
          <input
            value={preview}
            onChange={(event) => setPreview(event.target.value)}
            className="min-h-12 w-full rounded-2xl border border-line bg-cream px-4 text-sm"
            placeholder="/images/..."
          />
        </Field>
        <Button
          fullWidth
          onClick={async () => {
            await OrderService.setStatus(order.id, status)
            if (note.trim()) await OrderService.addProgress(order.id, note.trim(), preview || undefined)
            pushToast('Order updated', 'success')
            setNote('')
          }}
        >
          Save updates
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="soft"
            onClick={async () => {
              await OrderService.setStatus(order.id, 'ACCEPTED')
              pushToast('Order accepted', 'success')
            }}
          >
            Accept
          </Button>
          <Button
            variant="secondary"
            onClick={async () => {
              await OrderService.setStatus(order.id, 'CANCELLED')
              pushToast('Order rejected', 'success')
            }}
          >
            Reject
          </Button>
        </div>
        <Button
          variant="secondary"
          fullWidth
          onClick={async () => {
            await OrderService.setStatus(order.id, 'COMPLETED')
            pushToast('Order completed', 'success')
          }}
        >
          Mark completed
        </Button>
      </div>
      {order.progressNotes.length > 0 ? (
        <div className="mt-5">
          <p className="text-sm font-semibold">Progress</p>
          <ul className="mt-2 space-y-2 text-sm text-muted">
            {order.progressNotes.map((item) => (
              <li key={item} className="rounded-xl bg-cream px-3 py-2">
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
