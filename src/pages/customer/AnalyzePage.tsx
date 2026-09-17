import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { Skeleton } from '../../components/ui/Skeleton'
import { StickyCta } from '../../components/ui/StickyCta'
import { useNailStudioStore } from '../../stores/nailStudioStore'

export function AnalyzePage() {
  const navigate = useNavigate()
  const outfitImageUrl = useNailStudioStore((state) => state.outfitImageUrl)
  const analysis = useNailStudioStore((state) => state.analysis)
  const status = useNailStudioStore((state) => state.analysisStatus)
  const error = useNailStudioStore((state) => state.analysisError)

  useEffect(() => {
    if (!outfitImageUrl) navigate('/studio', { replace: true })
  }, [outfitImageUrl, navigate])

  if (status === 'loading' || (!analysis && status !== 'error')) {
    return (
      <div>
        <PageHeader title="Analyzing your look..." backTo="/studio" />
        <div className="space-y-3">
          <Skeleton className="h-48" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <p className="mt-6 text-center text-sm text-muted animate-pulse-soft">
          Reading colour, silhouette, and occasion from your photo. This is a prototype analysis —
          a live model can be connected later.
        </p>
      </div>
    )
  }

  if (status === 'error' || !analysis) {
    return (
      <div>
        <PageHeader title="Analysis unavailable" backTo="/studio" />
        <p className="text-sm text-danger">{error ?? 'Something went wrong.'}</p>
        <Button className="mt-4" onClick={() => navigate('/studio')}>
          Try another photo
        </Button>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Your Style Analysis" backTo="/studio" />
      {outfitImageUrl ? (
        <img src={outfitImageUrl} alt="Outfit" className="mb-4 h-40 w-full rounded-[1.2rem] object-cover" />
      ) : null}

      <Card className="p-4">
        <p className="text-xs tracking-[0.16em] text-muted uppercase">Dominant colours</p>
        <div className="mt-3 flex gap-3">
          {analysis.dominantColors.map((color) => (
            <div key={color.hex} className="text-center">
              <span
                className="mx-auto block h-12 w-12 rounded-full border border-line"
                style={{ background: color.hex }}
              />
              <p className="mt-1 text-xs">{color.name}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <Card className="p-4">
          <p className="text-xs text-muted">Style</p>
          <p className="mt-1 font-medium">{analysis.style}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Pattern</p>
          <p className="mt-1 font-medium">{analysis.pattern}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Occasion</p>
          <p className="mt-1 font-medium">{analysis.occasion}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted">Vibe</p>
          <p className="mt-1 font-medium">{analysis.vibe}</p>
        </Card>
      </div>

      <Card className="mt-3 p-4">
        <p className="text-xs text-muted">Recommended nail tones</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {analysis.recommendedNailTones.map((tone) => (
            <span key={tone} className="rounded-full bg-lavender-soft px-3 py-1 text-xs text-lavender">
              {tone}
            </span>
          ))}
        </div>
      </Card>

      <StickyCta>
        <Link
          to="/studio/colors"
          className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-lavender text-sm font-semibold text-white"
        >
          View nail colours
        </Link>
      </StickyCta>
    </div>
  )
}
