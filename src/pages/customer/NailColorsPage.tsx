import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { HandPreview } from '../../components/nails/HandPreview'
import { NailPreferences } from '../../components/nails/NailPreferences'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { StickyCta } from '../../components/ui/StickyCta'
import { NailRecommendationService } from '../../services/nailRecommendationService'
import { useNailStudioStore } from '../../stores/nailStudioStore'
import { useUiStore } from '../../stores/uiStore'

export function NailColorsPage() {
  const selectedColorId = useNailStudioStore((state) => state.selectedColorId)
  const skinTone = useNailStudioStore((state) => state.skinTone)
  const occasion = useNailStudioStore((state) => state.occasion)
  const analysis = useNailStudioStore((state) => state.analysis)
  const savedColorIds = useNailStudioStore((state) => state.savedColorIds)
  const selectColor = useNailStudioStore((state) => state.selectColor)
  const toggleSavedColor = useNailStudioStore((state) => state.toggleSavedColor)
  const pushToast = useUiStore((state) => state.pushToast)
  const colors = NailRecommendationService.colors(
    skinTone,
    occasion,
    analysis?.recommendedNailTones ?? [],
  )

  return (
    <div>
      <PageHeader title="Perfect Nail Matches" backTo="/studio/analyze" />
      <NailPreferences />
      <div className="mt-5 mb-3">
        <h2 className="font-display text-2xl">{occasion} colours for your preview</h2>
        <p className="mt-1 text-xs text-muted">Ranked by outfit, occasion, and selected hand tone.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {colors.map((color, index) => {
          const selected = selectedColorId === color.id
          const saved = savedColorIds.includes(color.id)
          return (
            <Card
              key={color.id}
              className={`p-3 transition ${selected ? 'ring-2 ring-lavender' : ''}`}
            >
              <button
                type="button"
                className="w-full text-left"
                onClick={() => selectColor(color.id)}
              >
                <HandPreview
                  skinTone={skinTone}
                  colorHex={color.hex}
                  pattern="solid"
                  className="w-full rounded-[1rem]"
                />
                <div className="mt-2 flex items-start justify-between gap-2">
                  <p className="font-medium">{color.name}</p>
                  {index < 3 ? (
                    <span className="shrink-0 rounded-full bg-lavender-soft px-2 py-1 text-[10px] font-semibold text-lavender">
                      Top match
                    </span>
                  ) : null}
                </div>
                <p className="text-xs uppercase tracking-wide text-muted">{color.hex}</p>
                <p className="mt-1 text-xs font-semibold text-gold-deep">
                  {color.recommendationScore}% match · {occasion}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-muted">{color.description}</p>
              </button>
              <button
                type="button"
                aria-label={saved ? `Unsave ${color.name}` : `Save ${color.name}`}
                className={`mt-2 inline-flex h-10 w-10 items-center justify-center rounded-full ${saved ? 'bg-lavender-soft text-lavender animate-save-pop' : 'bg-ivory text-muted'}`}
                onClick={() => {
                  toggleSavedColor(color.id)
                  pushToast(saved ? 'Removed from saved colours' : 'Saved to My Looks', 'success')
                }}
              >
                <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
              </button>
            </Card>
          )
        })}
      </div>
      <StickyCta>
        <Link
          to="/studio/designs"
          className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-lavender text-sm font-semibold text-white"
        >
          View matching nail art
        </Link>
      </StickyCta>
    </div>
  )
}
