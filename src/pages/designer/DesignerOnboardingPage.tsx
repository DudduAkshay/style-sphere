import { Camera, ChevronLeft, ImagePlus, X } from 'lucide-react'
import { useMemo, useRef, useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextArea, TextInput } from '../../components/ui/Fields'
import { DESIGNER_LANGUAGES, SPECIALTIES, STYLE_PREFERENCES } from '../../constants'
import { resizeImageFile } from '../../lib/image'
import { AuthService } from '../../services/authService'
import { DesignerPersonaService } from '../../services/designerPersonaService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useDesignerPersonaStore } from '../../stores/designerPersonaStore'
import { useDesignerStore } from '../../stores/designerStore'
import { useUiStore } from '../../stores/uiStore'
import type { StylePreferenceId } from '../../types'

export function DesignerOnboardingPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const editing = params.get('edit') === '1'
  const pushToast = useUiStore((state) => state.pushToast)
  useDesignerPersonaStore((state) => state.personas)
  useDesignerStore((state) => state.designers)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  const saved = user ? DesignerPersonaService.draft(user.id) : undefined
  const galleryRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)

  const [photoUrl, setPhotoUrl] = useState(saved?.photoUrl ?? designer?.avatarUrl ?? '')
  const [name, setName] = useState(saved?.name ?? designer?.name ?? user?.name ?? '')
  const [title, setTitle] = useState(saved?.title ?? '')
  const [city, setCity] = useState(saved?.city ?? '')
  const [years, setYears] = useState(String(saved?.yearsExperience ?? ''))
  const [bio, setBio] = useState(saved?.bio ?? '')
  const [aboutStudio, setAboutStudio] = useState(saved?.aboutStudio ?? '')
  const [languages, setLanguages] = useState<string[]>(saved?.languages ?? [])
  const [specialties, setSpecialties] = useState<string[]>(saved?.specialties ?? [])
  const [styleFocus, setStyleFocus] = useState<StylePreferenceId[]>(saved?.styleFocus ?? [])
  const [saving, setSaving] = useState(false)

  const complete = useMemo(
    () =>
      Boolean(name.trim().length >= 2 && photoUrl && title.trim() && city.trim() && Number(years) >= 0 && bio.trim()) &&
      languages.length > 0 &&
      specialties.length > 0 &&
      styleFocus.length > 0,
    [name, photoUrl, title, city, years, bio, languages, specialties, styleFocus],
  )

  if (!user) return null
  if (!editing && DesignerPersonaService.isComplete(user.id)) {
    return <Navigate to="/designer" replace />
  }
  const currentUser = user

  function toggle(list: string[], value: string, set: (next: string[]) => void) {
    set(list.includes(value) ? list.filter((item) => item !== value) : [...list, value])
  }

  async function goBack() {
    if (editing) {
      navigate('/designer/profile')
      return
    }
    await AuthService.logout()
    navigate('/login', { replace: true })
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!complete) return
    setSaving(true)
    DesignerPersonaService.save({
      userId: currentUser.id,
      name: name.trim(),
      photoUrl,
      title: title.trim(),
      city: city.trim(),
      yearsExperience: Number(years) || 0,
      languages,
      specialties,
      styleFocus,
      bio: bio.trim(),
      aboutStudio: aboutStudio.trim(),
      updatedAt: new Date().toISOString(),
    })
    pushToast('Your designer studio profile is ready', 'success')
    setSaving(false)
    navigate(editing ? '/designer/profile' : '/designer', { replace: true })
  }

  return (
    <div className="min-h-dvh bg-ivory px-4 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
      <div className="mx-auto w-full max-w-lg">
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-muted"
          onClick={() => void goBack()}
        >
          <ChevronLeft size={18} />
          {editing ? 'Back to profile' : 'Back to sign in'}
        </button>
        <p className="mt-4 text-center font-display text-3xl">StyleSphere</p>
        <p className="mt-1 text-center text-sm text-muted">Designer studio profile</p>

        <Card className="mt-6 p-5">
          <p className="text-[11px] tracking-[0.18em] text-gold-deep uppercase">
            {editing ? 'Update studio' : 'Set up your studio'}
          </p>
          <h1 className="mt-2 font-display text-[2rem] leading-tight">Your designer persona</h1>
          <p className="mt-2 text-sm text-muted">
            Clients use this to choose you. Add your name, a photo, your craft, and the styles you love to work on.
          </p>

          <form className="mt-6 space-y-5" onSubmit={(event) => void submit(event)}>
            <Field label="Studio photo">
              <div className="flex items-center gap-4">
                <div className="relative h-24 w-24 overflow-hidden rounded-[1.25rem] border border-line bg-lavender-soft">
                  {photoUrl ? (
                    <>
                      <img src={photoUrl} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        aria-label="Remove photo"
                        className="absolute right-1 top-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-ink/70 text-cream"
                        onClick={() => setPhotoUrl('')}
                      >
                        <X size={14} />
                      </button>
                    </>
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-xs text-muted">No photo</span>
                  )}
                </div>
                <div className="grid flex-1 gap-2">
                  <input ref={galleryRef} type="file" accept="image/*" className="sr-only" onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) void resizeImageFile(file, 720, 0.78).then(setPhotoUrl)
                  }} />
                  <input ref={cameraRef} type="file" accept="image/*" capture="user" className="sr-only" onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) void resizeImageFile(file, 720, 0.78).then(setPhotoUrl)
                  }} />
                  <Button type="button" variant="secondary" onClick={() => galleryRef.current?.click()}>
                    <ImagePlus size={16} /> Gallery
                  </Button>
                  <Button type="button" variant="soft" onClick={() => cameraRef.current?.click()}>
                    <Camera size={16} /> Camera
                  </Button>
                </div>
              </div>
            </Field>

            <Field label="Full name" hint="This is the name clients will see.">
              <TextInput
                required
                minLength={2}
                value={name}
                placeholder="Your name"
                autoComplete="name"
                onChange={(event) => setName(event.target.value)}
              />
            </Field>

            <Field label="Professional title">
              <TextInput value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Bridal Fashion Designer" />
            </Field>
            <Field label="City">
              <TextInput value={city} onChange={(event) => setCity(event.target.value)} placeholder="Mumbai" />
            </Field>
            <Field label="Years of experience">
              <TextInput type="number" min={0} max={50} value={years} onChange={(event) => setYears(event.target.value)} />
            </Field>
            <Field label="About you">
              <TextArea value={bio} onChange={(event) => setBio(event.target.value)} />
            </Field>
            <Field label="What you offer in studio" hint="Short line on your craft.">
              <TextInput value={aboutStudio} onChange={(event) => setAboutStudio(event.target.value)} />
            </Field>

            <fieldset>
              <legend className="mb-2 text-sm font-medium">Languages</legend>
              <div className="flex flex-wrap gap-2">
                {DESIGNER_LANGUAGES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggle(languages, item, setLanguages)}
                    className={`rounded-full px-3 py-1.5 text-sm ${languages.includes(item) ? 'bg-lavender text-white' : 'bg-cream text-muted'}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm font-medium">Specialties</legend>
              <div className="flex flex-wrap gap-2">
                {SPECIALTIES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggle(specialties, item, setSpecialties)}
                    className={`rounded-full px-3 py-1.5 text-sm ${specialties.includes(item) ? 'bg-lavender text-white' : 'bg-cream text-muted'}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm font-medium">Clients you love styling</legend>
              <div className="flex flex-wrap gap-2">
                {STYLE_PREFERENCES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setStyleFocus((current) =>
                        current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id],
                      )
                    }
                    className={`rounded-full px-3 py-1.5 text-sm ${styleFocus.includes(item.id) ? 'bg-lavender text-white' : 'bg-cream text-muted'}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <Button type="submit" fullWidth disabled={!complete} loading={saving}>
              {editing ? 'Save studio profile' : 'Enter my studio'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
