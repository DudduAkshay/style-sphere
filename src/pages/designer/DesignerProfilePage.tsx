import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Field, TextArea, TextInput } from '../../components/ui/Fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { AuthService } from '../../services/authService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useDesignerStore } from '../../stores/designerStore'
import { useUiStore } from '../../stores/uiStore'

export function DesignerProfileManagePage() {
  const user = useAuthStore((state) => state.user)
  useDesignerStore((state) => state.designers)
  const navigate = useNavigate()
  const pushToast = useUiStore((state) => state.pushToast)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  const isOnboarding = !designer

  const [fullName, setFullName] = useState(designer?.name ?? user?.name ?? '')
  const [avatarUrl, setAvatarUrl] = useState(designer?.avatarUrl ?? user?.avatarUrl ?? '')
  const [title, setTitle] = useState(designer?.professionalTitle ?? '')
  const [bio, setBio] = useState(designer?.bio ?? '')
  const [specialties, setSpecialties] = useState(designer?.specialties.join(', ') ?? '')
  const [experienceYears, setExperienceYears] = useState(String(designer?.experienceYears ?? 1))
  const [languages, setLanguages] = useState(designer?.languages.join(', ') ?? 'English')
  const [location, setLocation] = useState(designer?.location ?? '')
  const [chat, setChat] = useState(String(designer?.pricing.CHAT ?? 299))
  const [voice, setVoice] = useState(String(designer?.pricing.VOICE ?? 499))
  const [video, setVideo] = useState(String(designer?.pricing.VIDEO ?? 799))
  const [online, setOnline] = useState(designer?.online ?? true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!user) return null

  async function save() {
    if (!user) return
    const sessionUser = user
    setSaving(true)
    setError(null)
    const parsedSpecialties = specialties.split(',').map((item) => item.trim()).filter(Boolean)
    const parsedLanguages = languages.split(',').map((item) => item.trim()).filter(Boolean)
    const pricing = {
      CHAT: Number(chat) || 0,
      VOICE: Number(voice) || 0,
      VIDEO: Number(video) || 0,
    }

    try {
      if (isOnboarding) {
        await DesignerService.registerAsDesigner({
          fullName: fullName.trim() || sessionUser.name,
          avatarUrl: avatarUrl.trim() || undefined,
          professionalTitle: title.trim(),
          bio: bio.trim(),
          specialties: parsedSpecialties,
          experienceYears: Number(experienceYears) || 0,
          languages: parsedLanguages,
          location: location.trim(),
          pricing,
          online,
        })
        pushToast('Designer profile created', 'success')
        navigate('/designer', { replace: true })
      } else if (designer) {
        await DesignerService.updateProfile(designer.id, {
          name: fullName.trim() || designer.name,
          avatarUrl: avatarUrl.trim() || designer.avatarUrl,
          professionalTitle: title,
          bio,
          specialties: parsedSpecialties,
          experienceYears: Number(experienceYears) || designer.experienceYears,
          languages: parsedLanguages,
          location: location.trim(),
          online,
        })
        await DesignerService.updatePricing(designer.id, {
          CHAT: pricing.CHAT || designer.pricing.CHAT,
          VOICE: pricing.VOICE || designer.pricing.VOICE,
          VIDEO: pricing.VIDEO || designer.pricing.VIDEO,
        })
        pushToast('Profile updated', 'success')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader title="Profile" showMenu />
      {isOnboarding ? (
        <p className="mb-4 text-sm text-muted">Complete your designer profile to appear in the marketplace.</p>
      ) : (
        <div className="mb-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            className="rounded-full border border-line bg-cream py-3 text-sm font-semibold"
            onClick={() => navigate('/designer/availability')}
          >
            Availability
          </button>
          <button
            type="button"
            className="rounded-full border border-line bg-cream py-3 text-sm font-semibold"
            onClick={() => navigate('/designer/earnings')}
          >
            Earnings
          </button>
        </div>
      )}
      <div className="space-y-4">
        <Field label="Full name">
          <TextInput value={fullName} onChange={(event) => setFullName(event.target.value)} />
        </Field>
        <Field label="Avatar URL">
          <TextInput value={avatarUrl} onChange={(event) => setAvatarUrl(event.target.value)} />
        </Field>
        <Field label="Professional title">
          <TextInput value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>
        <Field label="Bio">
          <TextArea value={bio} onChange={(event) => setBio(event.target.value)} />
        </Field>
        <Field label="Specialties" hint="Comma separated">
          <TextInput value={specialties} onChange={(event) => setSpecialties(event.target.value)} />
        </Field>
        <Field label="Experience (years)">
          <TextInput
            type="number"
            min={0}
            value={experienceYears}
            onChange={(event) => setExperienceYears(event.target.value)}
          />
        </Field>
        <Field label="Languages" hint="Comma separated">
          <TextInput value={languages} onChange={(event) => setLanguages(event.target.value)} />
        </Field>
        <Field label="Location">
          <TextInput value={location} onChange={(event) => setLocation(event.target.value)} />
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
        <label className="flex min-h-10 items-center gap-2 text-sm">
          <input type="checkbox" checked={online} onChange={(event) => setOnline(event.target.checked)} />
          Online now
        </label>
      </div>
      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
      <Button className="mt-6" fullWidth loading={saving} onClick={() => void save()}>
        {isOnboarding ? 'Create designer profile' : 'Save profile'}
      </Button>
      <Button
        className="mt-3"
        variant="secondary"
        fullWidth
        onClick={async () => {
          await AuthService.logout()
          navigate('/login', { replace: true })
        }}
      >
        Sign out
      </Button>
    </div>
  )
}
