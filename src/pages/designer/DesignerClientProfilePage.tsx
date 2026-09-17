import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextArea } from '../../components/ui/Fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { BOOKING_STATUS_LABELS, STYLE_PREFERENCES } from '../../constants'
import { mockUsers } from '../../data/mock'
import { consultationLabel, formatDate, formatINR, formatTime } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { OrderService } from '../../services/orderService'
import { PersonaService } from '../../services/personaService'
import { useAuthStore } from '../../stores/authStore'
import { useDesignerSettingsStore } from '../../stores/designerSettingsStore'
import { useUiStore } from '../../stores/uiStore'

export function DesignerClientProfilePage() {
  const { clientId = '' } = useParams()
  const user = useAuthStore((state) => state.user)
  const pushToast = useUiStore((state) => state.pushToast)
  const getNote = useDesignerSettingsStore((state) => state.getClientNote)
  const setNote = useDesignerSettingsStore((state) => state.setClientNote)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  const customer = mockUsers.find((item) => item.id === clientId)
  const persona = PersonaService.get(clientId)
  const bookings = designer ? BookingService.listForDesigner(designer.id).filter((item) => item.customerId === clientId) : []
  const orders = designer ? OrderService.listForDesigner(designer.id).filter((item) => item.customerId === clientId) : []
  const [notes, setNotes] = useState(user ? getNote(user.id, clientId) : '')

  if (!customer) return <p>Client not found.</p>

  const styles = persona
    ? persona.stylePreferences
        .map((id) => STYLE_PREFERENCES.find((item) => item.id === id)?.label ?? id)
        .join(', ')
    : 'Not shared'

  return (
    <div>
      <PageHeader title="Client" backTo="/designer/clients" />
      <Card className="flex items-center gap-3 p-4">
        <Avatar src={customer.avatarUrl} alt={customer.name} size={64} />
        <div>
          <p className="font-display text-2xl">{customer.name}</p>
          <p className="text-sm text-muted">{customer.email}</p>
          <p className="mt-1 text-xs text-muted">Preferred styles: {styles}</p>
        </div>
      </Card>
      <h2 className="mt-5 font-display text-2xl">Consultation history</h2>
      <div className="mt-2 space-y-2">
        {bookings.map((item) => (
          <Card key={item.id} className="flex items-center justify-between p-3 text-sm">
            <div>
              <p>{consultationLabel(item.type)}</p>
              <p className="text-xs text-muted">
                {formatDate(item.date)} · {formatTime(item.startTime)} · {formatINR(item.total)}
              </p>
            </div>
            <Badge>{BOOKING_STATUS_LABELS[item.status]}</Badge>
          </Card>
        ))}
      </div>
      <h2 className="mt-5 font-display text-2xl">Orders</h2>
      <div className="mt-2 space-y-2 text-sm">
        {orders.map((item) => (
          <Card key={item.id} className="p-3">
            {item.title} · {formatINR(item.total)}
          </Card>
        ))}
      </div>
      <div className="mt-4">
        <Field label="Client notes (studio only)">
          <TextArea value={notes} onChange={(event) => setNotes(event.target.value)} />
        </Field>
        <Button
          className="mt-2"
          onClick={() => {
            if (!user) return
            setNote(user.id, clientId, notes)
            pushToast('Note saved on this device', 'success')
          }}
        >
          Save note
        </Button>
      </div>
    </div>
  )
}
