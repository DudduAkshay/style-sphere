import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Field, TextArea, TextInput } from '../../components/ui/Fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { AuthService } from '../../services/authService'
import { DesignerService } from '../../services/designerService'
import { PersonaService } from '../../services/personaService'
import { useAuthStore } from '../../stores/authStore'
import { useDesignerStore } from '../../stores/designerStore'
import { useUiStore } from '../../stores/uiStore'

export function DesignerProfileManagePage() {
  const user = useAuthStore((state) => state.user)
  useDesignerStore((state) => state.designers)
  const navigate = useNavigate()
  const pushToast = useUiStore((state) => state.pushToast)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  const [title, setTitle] = useState(designer?.professionalTitle ?? '')
  const [bio, setBio] = useState(designer?.bio ?? '')
  const [languages, setLanguages] = useState(designer?.languages.join(', ') ?? '')
  const [chat, setChat] = useState(String(designer?.pricing.CHAT ?? 0))
  const [voice, setVoice] = useState(String(designer?.pricing.VOICE ?? 0))
  const [video, setVideo] = useState(String(designer?.pricing.VIDEO ?? 0))

  if (!designer) return null

  return (
    <div>
      <PageHeader title="Profile" showMenu />
      <div className="mb-4 grid grid-cols-2 gap-2">
        <button type="button" className="rounded-full border border-line bg-cream py-3 text-sm font-semibold" onClick={() => navigate('/designer/onboarding?edit=1')}>
          Studio persona
        </button>
        <button type="button" className="rounded-full border border-line bg-cream py-3 text-sm font-semibold" onClick={() => navigate('/designer/earnings')}>
          Earnings
        </button>
        <button type="button" className="rounded-full border border-line bg-cream py-3 text-sm font-semibold" onClick={() => navigate('/designer/orders')}>
          Orders
        </button>
        <button type="button" className="rounded-full border border-line bg-cream py-3 text-sm font-semibold" onClick={() => navigate('/designer/reviews')}>
          Reviews
        </button>
        <button type="button" className="rounded-full border border-line bg-cream py-3 text-sm font-semibold" onClick={() => navigate('/designer/clients')}>
          Clients
        </button>
        <button type="button" className="rounded-full border border-line bg-cream py-3 text-sm font-semibold" onClick={() => navigate('/designer/settings')}>
          Settings
        </button>
      </div>
      <div className="space-y-4">
        <Field label="Professional title">
          <TextInput value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
        <Field label="Bio">
          <TextArea value={bio} onChange={(event) => setBio(event.target.value)} />
        </Field>
        <Field label="Languages">
          <TextInput value={languages} onChange={(event) => setLanguages(event.target.value)} />
        </Field>
        <div className="grid grid-cols-3 gap-2">
          <Field label="Chat ₹">
            <TextInput value={chat} onChange={(event) => setChat(event.target.value)} />
          </Field>
          <Field label="Voice ₹">
            <TextInput value={voice} onChange={(event) => setVoice(event.target.value)} />
          </Field>
          <Field label="Video ₹">
            <TextInput value={video} onChange={(event) => setVideo(event.target.value)} />
          </Field>
        </div>
      </div>
      <Button
        className="mt-6"
        fullWidth
        onClick={() => {
          DesignerService.updateProfile(designer.id, {
            professionalTitle: title,
            bio,
            languages: languages.split(',').map((item) => item.trim()).filter(Boolean),
          })
          DesignerService.updatePricing(designer.id, {
            CHAT: Number(chat) || designer.pricing.CHAT,
            VOICE: Number(voice) || designer.pricing.VOICE,
            VIDEO: Number(video) || designer.pricing.VIDEO,
          })
          pushToast('Profile updated', 'success')
        }}
      >
        Save profile
      </Button>
      <Button
        className="mt-3"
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
        className="mt-3"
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
