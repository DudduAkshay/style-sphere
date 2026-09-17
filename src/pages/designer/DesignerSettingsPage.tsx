import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextInput } from '../../components/ui/Fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { AuthService } from '../../services/authService'
import { DesignerService } from '../../services/designerService'
import { PersonaService } from '../../services/personaService'
import { useAuthStore } from '../../stores/authStore'
import { useDesignerSettingsStore } from '../../stores/designerSettingsStore'
import { useUiStore } from '../../stores/uiStore'

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label className="flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-line bg-cream px-4 text-sm">
      {label}
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  )
}

export function DesignerSettingsPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const pushToast = useUiStore((state) => state.pushToast)
  const settings = useDesignerSettingsStore((state) => (user ? state.get(user.id) : undefined))
  const patch = useDesignerSettingsStore((state) => state.patch)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined

  if (!user || !settings || !designer) return null

  return (
    <div>
      <PageHeader title="Settings" backTo="/designer/profile" />
      <Card className="p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Profile</p>
        <p className="mt-2 font-medium">{user.name}</p>
        <p className="text-sm text-muted">{user.email}</p>
        <Button className="mt-3" variant="soft" onClick={() => navigate('/designer/onboarding?edit=1')}>
          Edit studio persona
        </Button>
      </Card>
      <Card className="mt-3 space-y-2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Account</p>
        <Field label="Display name">
          <TextInput value={user.name} readOnly />
        </Field>
      </Card>
      <div className="mt-4 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Notifications</p>
        <Toggle label="Email alerts" checked={settings.emailAlerts} onChange={(value) => patch(user.id, { emailAlerts: value })} />
        <Toggle label="SMS alerts" checked={settings.smsAlerts} onChange={(value) => patch(user.id, { smsAlerts: value })} />
        <Toggle label="Incoming call alerts" checked={settings.callAlerts} onChange={(value) => patch(user.id, { callAlerts: value })} />
        <Toggle label="Review alerts" checked={settings.reviewAlerts} onChange={(value) => patch(user.id, { reviewAlerts: value })} />
      </div>
      <div className="mt-4 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Availability</p>
        <Toggle label="Chat" checked={settings.availableForChat} onChange={(value) => patch(user.id, { availableForChat: value })} />
        <Toggle label="Voice" checked={settings.availableForVoice} onChange={(value) => patch(user.id, { availableForVoice: value })} />
        <Toggle label="Video" checked={settings.availableForVideo} onChange={(value) => patch(user.id, { availableForVideo: value })} />
        <Button variant="secondary" fullWidth onClick={() => navigate('/designer/availability')}>
          Edit calendar hours
        </Button>
      </div>
      <Card className="mt-4 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Consultation pricing (INR)</p>
        <p className="mt-2 text-sm">Chat {designer.pricing.CHAT} · Voice {designer.pricing.VOICE} · Video {designer.pricing.VIDEO}</p>
        <Button className="mt-3" variant="secondary" onClick={() => navigate('/designer/profile')}>
          Edit pricing
        </Button>
      </Card>
      <div className="mt-4 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Privacy</p>
        <Toggle label="Show online status" checked={settings.showOnlineStatus} onChange={(value) => patch(user.id, { showOnlineStatus: value })} />
        <Toggle
          label="Share portfolio publicly"
          checked={settings.sharePortfolioPublicly}
          onChange={(value) => patch(user.id, { sharePortfolioPublicly: value })}
        />
      </div>
      <Button
        className="mt-6"
        fullWidth
        onClick={async () => {
          const next = await AuthService.switchPortal('CUSTOMER')
          pushToast(`Switched to Customer Portal as ${next.name.split(' ')[0]}`, 'success')
          navigate(PersonaService.startPath(next), { replace: true })
        }}
      >
        Switch Portal
      </Button>
      <Button
        className="mt-2"
        variant="secondary"
        fullWidth
        onClick={async () => {
          await AuthService.logout()
          navigate('/', { replace: true })
        }}
      >
        Sign out
      </Button>
    </div>
  )
}
