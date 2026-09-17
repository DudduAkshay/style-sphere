import { Camera, ImagePlus, Sparkles, Upload } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { HandPreview } from '../../components/nails/HandPreview'
import { NailPreferences } from '../../components/nails/NailPreferences'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { StickyCta } from '../../components/ui/StickyCta'
import { mockNailColors } from '../../data/mock'
import { resizeImageFile } from '../../lib/image'
import { AIAnalysisService } from '../../services/aiAnalysisService'
import { NailRecommendationService } from '../../services/nailRecommendationService'
import { useAuthStore } from '../../stores/authStore'
import { useNailStudioStore } from '../../stores/nailStudioStore'

export function NailStudioPage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const fileRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const outfitImageUrl = useNailStudioStore((state) => state.outfitImageUrl)
  const skinTone = useNailStudioStore((state) => state.skinTone)
  const occasion = useNailStudioStore((state) => state.occasion)
  const analysis = useNailStudioStore((state) => state.analysis)
  const setOutfit = useNailStudioStore((state) => state.setOutfit)
  const looks = useNailStudioStore((state) => state.savedLooks).filter(
    (look) => !user || look.customerId === user.id,
  )
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const recommendedColors = NailRecommendationService.colors(
    skinTone,
    occasion,
    analysis?.recommendedNailTones ?? [],
  )
  const recommendedDesigns = NailRecommendationService.designs(skinTone, occasion)

  async function handleFile(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose a photo of your outfit.')
      return
    }
    setError(null)
    setOutfit(await resizeImageFile(file))
  }

  return (
    <div>
      <PageHeader title="AI Nail Studio" showMenu />
      <div className="relative -mt-1 mb-5 text-center md:text-left">
        <p className="text-[11px] tracking-[0.18em] text-gold-deep uppercase">Nail Studio</p>
        <p className="font-display text-[1.9rem] leading-tight md:text-[2.4rem]">
          Your Outfit.
          <br />
          Your Perfect Nails.
        </p>
        <p className="mt-1 text-sm text-muted">Upload an outfit to begin your beauty match.</p>
      </div>

      <NailPreferences />

      <Card
        className={`mt-4 border-dashed p-4 ${dragging ? 'border-lavender bg-lavender-soft/40' : ''}`}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event: DragEvent) => {
          event.preventDefault()
          setDragging(false)
          void handleFile(event.dataTransfer.files[0])
        }}
      >
        {outfitImageUrl ? (
          <img src={outfitImageUrl} alt="Uploaded outfit" className="h-56 w-full rounded-[1.1rem] object-cover" />
        ) : (
          <div className="flex min-h-48 flex-col items-center justify-center px-4 text-center">
            <Upload className="text-lavender" strokeWidth={1.6} />
            <p className="mt-3 font-display text-2xl">Upload Your Outfit</p>
            <p className="mt-1 max-w-xs text-sm text-muted">Camera, gallery, or drag and drop.</p>
          </div>
        )}
      </Card>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => cameraRef.current?.click()}>
          <Camera size={18} /> Camera
        </Button>
        <Button variant="secondary" onClick={() => fileRef.current?.click()}>
          <ImagePlus size={18} /> Gallery
        </Button>
      </div>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => void handleFile(e.target.files?.[0])} />
      <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => void handleFile(e.target.files?.[0])} />
      {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}

      <section className="mt-7">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-display text-2xl">Recent Looks</h2>
          <Link to="/studio/looks" className="text-sm font-semibold text-lavender">See all</Link>
        </div>
        <div className="no-scrollbar flex gap-3 overflow-x-auto">
          {looks.slice(0, 6).map((look) => (
            <Link key={look.id} to="/studio/looks" className="w-36 shrink-0">
              <img src={look.outfitImageUrl} alt="" className="h-28 w-full rounded-[1.1rem] object-cover bg-lavender-soft" />
              <p className="mt-2 truncate text-sm font-semibold">{look.name}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-7">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl">Recommended Nail Colors</h2>
            <p className="text-xs text-muted">{occasion} · {skinTone} hand preview</p>
          </div>
          <Link to="/studio/colors" className="text-sm font-semibold text-lavender">See all</Link>
        </div>
        <div className="no-scrollbar flex gap-3 overflow-x-auto">
          {recommendedColors.slice(0, 6).map((color) => (
            <Link key={color.id} to="/studio/colors" className="w-36 shrink-0">
              <HandPreview
                skinTone={skinTone}
                colorHex={color.hex}
                pattern="solid"
                className="w-full rounded-[1.1rem] border border-line"
              />
              <p className="mt-2 text-sm font-semibold">{color.name}</p>
              <p className="text-xs text-gold-deep">{color.recommendationScore}% match</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-7 mb-2">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl">Complete Nail Looks</h2>
            <p className="text-xs text-muted">Full-hand designs selected for {occasion.toLowerCase()}</p>
          </div>
          <Link to="/studio/designs" className="text-sm font-semibold text-lavender">See all</Link>
        </div>
        <div className="no-scrollbar flex gap-3 overflow-x-auto">
          {recommendedDesigns.slice(0, 6).map((design) => {
            const color = mockNailColors.find((item) => item.id === design.matchingColorId)
            return (
              <Link key={design.id} to="/studio/designs" className="w-44 shrink-0 overflow-hidden rounded-[1.15rem] border border-line bg-cream">
                <HandPreview
                  skinTone={skinTone}
                  colorHex={color?.hex ?? '#C5B4E3'}
                  accentHex={design.accentHex}
                  pattern={design.pattern}
                  className="w-full"
                />
                <div className="p-2.5">
                  <p className="truncate text-sm font-semibold">{design.name}</p>
                  <p className="text-xs text-gold-deep">{design.recommendationScore}% match</p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <StickyCta>
        <Button
          fullWidth
          disabled={!outfitImageUrl}
          onClick={() => {
            if (!outfitImageUrl) return
            void AIAnalysisService.analyzeOutfit(outfitImageUrl)
            navigate('/studio/analyze')
          }}
        >
          <Sparkles size={18} /> Analyze My Look
        </Button>
      </StickyCta>
    </div>
  )
}
