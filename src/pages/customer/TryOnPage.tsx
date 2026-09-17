import { useState } from 'react'
import { Link } from 'react-router-dom'
import { HandPreview } from '../../components/nails/HandPreview'
import { NailPreferences } from '../../components/nails/NailPreferences'
import { Button } from '../../components/ui/Button'
import { Field, TextInput } from '../../components/ui/Fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { StickyCta } from '../../components/ui/StickyCta'
import { mockNailColors, mockNailDesigns } from '../../data/mock'
import { LooksService } from '../../services/looksService'
import { NailRecommendationService } from '../../services/nailRecommendationService'
import { MockTryOnRenderer } from '../../services/tryOnRenderer'
import { useAuthStore } from '../../stores/authStore'
import { useNailStudioStore } from '../../stores/nailStudioStore'
import { useUiStore } from '../../stores/uiStore'

export function TryOnPage() {
  const user = useAuthStore((state) => state.user)
  const skinTone = useNailStudioStore((state) => state.skinTone)
  const occasion = useNailStudioStore((state) => state.occasion)
  const selectedColorId = useNailStudioStore((state) => state.selectedColorId)
  const selectedDesignId = useNailStudioStore((state) => state.selectedDesignId)
  const selectColor = useNailStudioStore((state) => state.selectColor)
  const selectDesign = useNailStudioStore((state) => state.selectDesign)
  const outfitImageUrl = useNailStudioStore((state) => state.outfitImageUrl)
  const pushToast = useUiStore((state) => state.pushToast)
  const [lookName, setLookName] = useState('Lavender Evening Look')
  const [saving, setSaving] = useState(false)

  const color = mockNailColors.find((item) => item.id === selectedColorId) ?? mockNailColors[0]
  const design = mockNailDesigns.find((item) => item.id === selectedDesignId) ?? mockNailDesigns[0]
  const alternatives = NailRecommendationService.designs(skinTone, occasion).slice(0, 8)

  async function save() {
    if (!user || !color || !design) return
    setSaving(true)
    await MockTryOnRenderer.render({ skinTone, color, design })
    LooksService.save({
      customerId: user.id,
      name: lookName.trim() || 'Untitled look',
      outfitImageUrl: outfitImageUrl ?? undefined,
      colorId: color.id,
      designId: design.id,
      skinTone,
    })
    pushToast('Saved to My Looks', 'success')
    setSaving(false)
  }

  return (
    <div>
      <PageHeader
        title="Virtual try-on"
        subtitle="A prepared preview — not live computer vision."
        backTo="/studio/designs"
      />

      <HandPreview
        skinTone={skinTone}
        colorHex={color.hex}
        accentHex={design.accentHex}
        pattern={design.pattern}
        variant="full"
        className="mx-auto w-full max-w-xs rounded-[1.5rem]"
      />

      <p className="mt-3 text-center text-sm text-muted">
        {color.name} · {design.name}
      </p>

      <div className="mt-5">
        <NailPreferences compact />
      </div>

      <section className="mt-5">
        <h2 className="font-display text-2xl">Best matches for this preview</h2>
        <p className="mt-1 text-xs text-muted">
          Switch designs to compare complete hands for {occasion.toLowerCase()}.
        </p>
        <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
          {alternatives.map((item) => {
            const itemColor = mockNailColors.find((entry) => entry.id === item.matchingColorId)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  selectDesign(item.id)
                  selectColor(item.matchingColorId)
                }}
                className={`w-36 shrink-0 overflow-hidden rounded-[1.1rem] border bg-cream text-left ${
                  selectedDesignId === item.id ? 'border-lavender ring-2 ring-lavender/30' : 'border-line'
                }`}
              >
                <HandPreview
                  skinTone={skinTone}
                  colorHex={itemColor?.hex ?? '#E95778'}
                  accentHex={item.accentHex}
                  pattern={item.pattern}
                  className="w-full"
                />
                <span className="block p-2">
                  <span className="block truncate text-xs font-semibold">{item.name}</span>
                  <span className="text-[11px] text-gold-deep">{item.recommendationScore}% match</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <div className="mt-5">
        <Field label="Look name">
          <TextInput value={lookName} onChange={(event) => setLookName(event.target.value)} />
        </Field>
      </div>

      <StickyCta>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="gold" loading={saving} onClick={() => void save()}>
            Save Look
          </Button>
          <Link
            to="/studio"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-lavender/40 bg-cream text-sm font-semibold text-lavender"
          >
            Try Another
          </Link>
        </div>
      </StickyCta>
    </div>
  )
}
