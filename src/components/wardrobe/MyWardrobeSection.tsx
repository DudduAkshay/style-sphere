import { ImagePlus, Sparkles } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { resizeImageFile } from '../../lib/image'
import { WardrobeService } from '../../services/wardrobeService'
import { useAuthStore } from '../../stores/authStore'
import { useUiStore } from '../../stores/uiStore'
import { useWardrobeStore } from '../../stores/wardrobeStore'

export function MyWardrobeSection() {
  const user = useAuthStore((state) => state.user)
  const pushToast = useUiStore((state) => state.pushToast)
  useWardrobeStore((state) => state.userClothes)
  const clothes = WardrobeService.listUserClothes(user?.id)
  const fileRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)

  async function onFile(file: File | undefined) {
    if (!file || !user) {
      pushToast('Sign in to save clothes to your wardrobe.', 'error')
      return
    }
    if (!file.type.startsWith('image/')) {
      pushToast('Choose an image of your clothing.', 'error')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      pushToast('Image must be under 8 MB.', 'error')
      return
    }
    setBusy(true)
    try {
      const imageDataUrl = await resizeImageFile(file, 900, 0.85)
      const item = WardrobeService.addUserClothes({
        customerId: user.id,
        name: name.trim() || file.name.replace(/\.[^.]+$/, '') || 'My outfit',
        imageDataUrl,
      })
      setName('')
      pushToast(`${item.name} saved to My Wardrobe.`, 'success')
    } catch {
      pushToast('Could not save that image.', 'error')
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <section className="mb-8">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl">My Wardrobe</h2>
          <p className="text-sm text-muted">Upload your clothes, then try them on.</p>
        </div>
      </div>

      <Card className="mb-4 space-y-3 p-4">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Outfit name (optional)"
          className="min-h-11 w-full rounded-2xl border border-line bg-ivory px-3 text-sm outline-none focus:border-lavender"
        />
        <Button
          variant="secondary"
          fullWidth
          loading={busy}
          onClick={() => fileRef.current?.click()}
        >
          <ImagePlus size={18} /> Upload clothing photo
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
      </Card>

      {clothes.length === 0 ? (
        <p className="rounded-[1.25rem] border border-dashed border-line bg-cream px-4 py-8 text-center text-sm text-muted">
          No uploaded clothes yet. Add a dress, shirt, or saree photo above.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {clothes.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-[1.25rem] border border-line bg-cream"
            >
              <img
                src={item.imageUrl}
                alt={item.name}
                className="aspect-[4/5] w-full object-cover"
              />
              <div className="space-y-2 p-3">
                <p className="truncate text-sm font-semibold">{item.name}</p>
                <Link
                  to={`/virtual-try-on?garment=${encodeURIComponent(item.id)}`}
                  className="inline-flex min-h-9 w-full items-center justify-center gap-1 rounded-full bg-lavender text-xs font-semibold text-white"
                >
                  <Sparkles size={12} /> Try On
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
