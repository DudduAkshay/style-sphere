import { Camera, ChevronLeft, ImagePlus, X } from 'lucide-react'
import { useMemo, useRef, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextInput } from '../../components/ui/Fields'
import { COMPLEXIONS, STYLE_PREFERENCES } from '../../constants'
import { resizeImageFile } from '../../lib/image'
import { AuthService } from '../../services/authService'
import { PersonaService } from '../../services/personaService'
import { useAuthStore } from '../../stores/authStore'
import { usePersonaStore } from '../../stores/personaStore'
import { useUiStore } from '../../stores/uiStore'
import type { ComplexionId, StylePreferenceId } from '../../types'

export function PersonaDetailsPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const editing = params.get('edit') === '1'
  const fromSignup = Boolean((location.state as { fromSignup?: boolean } | null)?.fromSignup)
  const pushToast = useUiStore((state) => state.pushToast)
  usePersonaStore((state) => state.personas)
  const saved = user ? PersonaService.get(user.id) : undefined

  const galleryRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(saved?.name ?? user?.name ?? '')
  const [age, setAge] = useState(saved?.age ? String(saved.age) : '')
  const [complexion, setComplexion] = useState<ComplexionId | ''>(saved?.complexion ?? '')
  const [styles, setStyles] = useState<StylePreferenceId[]>(saved?.stylePreferences ?? [])
  const [photoUrl, setPhotoUrl] = useState(saved?.photoUrl ?? '')
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const complete = useMemo(
    () =>
      name.trim().length >= 2 &&
      Number(age) >= 16 &&
      Number(age) <= 80 &&
      Boolean(complexion) &&
      styles.length > 0 &&
      Boolean(photoUrl),
    [name, age, complexion, styles, photoUrl],
  )

  if (!user) return null
  if (!editing && PersonaService.isComplete(user.id)) {
    return <Navigate to="/home" replace />
  }
  const currentUser = user

  function toggleStyle(id: StylePreferenceId) {
    setStyles((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a photo file.')
      return
    }
    setPhotoError(null)
    try {
      const dataUrl = await resizeImageFile(file, 720, 0.78)
      setPhotoUrl(dataUrl)
    } catch {
      setPhotoError('We could not read that photo. Try another image.')
    }
  }

  async function goBack() {
    if (editing) {
      navigate('/profile')
      return
    }
    await AuthService.logout()
    navigate(fromSignup ? '/signup' : '/login', { replace: true })
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const parsedAge = Number(age)
    if (!complete || !complexion) return
    setSaving(true)
    PersonaService.save({
      userId: currentUser.id,
      name: name.trim(),
      age: parsedAge,
      complexion,
      stylePreferences: styles,
      photoUrl,
      updatedAt: new Date().toISOString(),
    })
    pushToast(editing ? 'Your style profile is updated' : 'Your style profile is ready', 'success')
    setSaving(false)
    navigate(editing ? '/profile' : '/home', { replace: true })
  }

  return (
    <div className="min-h-dvh bg-ivory px-4 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
      <div className="mx-auto w-full max-w-lg">
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label="Go back"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-muted"
            onClick={() => void goBack()}
          >
            <ChevronLeft size={18} />
            {editing ? 'Back to profile' : fromSignup ? 'Back to sign up' : 'Back to sign in'}
          </button>
        </div>
        <p className="mt-4 text-center font-display text-3xl text-ink">StyleSphere</p>
        <p className="mt-1 text-center text-sm text-muted">Your style profile</p>

        <Card className="mt-6 p-5 md:p-6">
          <p className="text-[11px] tracking-[0.18em] text-gold-deep uppercase">
            {editing ? 'Update details' : 'Step 2 of 2'}
          </p>
          <h1 className="mt-2 font-display text-[2rem] leading-tight">Tell us about you</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Designers use this to know your name, age, complexion, and the looks you like. Add a recent photo so they can
            style you more accurately.
          </p>

          <form className="mt-6 space-y-6" onSubmit={(event) => void submit(event)}>
            <Field label="Recent photo" hint="A clear, current photo of you — gallery or camera.">
              <div className="flex items-center gap-4">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[1.25rem] border border-line bg-lavender-soft">
                  {photoUrl ? (
                    <>
                      <img src={photoUrl} alt="Your recent photo" className="h-full w-full object-cover" />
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
                  <input
                    ref={galleryRef}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => void onPhoto(event.target.files?.[0])}
                  />
                  <input
                    ref={cameraRef}
                    type="file"
                    accept="image/*"
                    capture="user"
                    className="sr-only"
                    onChange={(event) => void onPhoto(event.target.files?.[0])}
                  />
                  <Button type="button" variant="secondary" onClick={() => galleryRef.current?.click()}>
                    <ImagePlus size={16} /> Choose from gallery
                  </Button>
                  <Button type="button" variant="soft" onClick={() => cameraRef.current?.click()}>
                    <Camera size={16} /> Take a photo
                  </Button>
                </div>
              </div>
              {photoError ? <p className="mt-2 text-xs text-danger">{photoError}</p> : null}
            </Field>

            <Field label="Full name" hint="This is how designers will greet you.">
              <TextInput
                required
                minLength={2}
                value={name}
                placeholder="Your name"
                autoComplete="name"
                onChange={(event) => setName(event.target.value)}
              />
            </Field>

            <Field label="Age" hint="Used to suggest age-appropriate silhouettes. 16–80.">
              <TextInput
                type="number"
                inputMode="numeric"
                min={16}
                max={80}
                required
                value={age}
                placeholder="e.g. 28"
                onChange={(event) => setAge(event.target.value)}
              />
            </Field>

            <fieldset>
              <legend className="mb-2 text-sm font-medium text-ink">Colour complexion</legend>
              <p className="mb-3 text-xs text-muted">Pick the shade closest to your skin in natural light.</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {COMPLEXIONS.map((item) => {
                  const selected = complexion === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setComplexion(item.id)}
                      className={`rounded-[1.15rem] border px-3 py-3 text-left ${
                        selected ? 'border-lavender bg-lavender-soft' : 'border-line bg-cream'
                      }`}
                    >
                      <span
                        className="mb-2 block h-8 w-full rounded-full border border-black/5"
                        style={{ background: item.hex }}
                      />
                      <span className="block text-sm font-semibold">{item.label}</span>
                      <span className="block text-[11px] text-muted">{item.hint}</span>
                    </button>
                  )
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm font-medium text-ink">Style preference</legend>
              <p className="mb-3 text-xs text-muted">Select every look you want help with. You can change this later.</p>
              <div className="flex flex-wrap gap-2">
                {STYLE_PREFERENCES.map((item) => {
                  const selected = styles.includes(item.id)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleStyle(item.id)}
                      className={`rounded-full border px-3.5 py-2 text-left ${
                        selected ? 'border-lavender bg-lavender text-white' : 'border-line bg-cream text-ink'
                      }`}
                    >
                      <span className="block text-sm font-semibold">{item.label}</span>
                      <span className={`block text-[10px] ${selected ? 'text-white/80' : 'text-muted'}`}>
                        {item.hint}
                      </span>
                    </button>
                  )
                })}
              </div>
            </fieldset>

            <Button type="submit" fullWidth disabled={!complete} loading={saving}>
              {editing ? 'Save profile' : 'Continue to StyleSphere'}
            </Button>
            {editing ? (
              <Button type="button" variant="ghost" fullWidth onClick={() => navigate('/profile')}>
                Cancel
              </Button>
            ) : (
              <p className="text-center text-xs text-muted">
                Required before you browse designers, chat, or schedule calls.
              </p>
            )}
          </form>
        </Card>
      </div>
    </div>
  )
}
