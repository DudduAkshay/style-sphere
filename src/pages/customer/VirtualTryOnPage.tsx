import { Camera, ImagePlus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CameraCapture } from '../../components/virtualTryOn/CameraCapture'
import { PhotoUploader } from '../../components/virtualTryOn/PhotoUploader'
import { TryOnProcessing } from '../../components/virtualTryOn/TryOnProcessing'
import { TryOnResult } from '../../components/virtualTryOn/TryOnResult'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { StickyCta } from '../../components/ui/StickyCta'
import { FashionTryOnLooksService } from '../../services/fashionTryOnLooksService'
import { resizeImageFile } from '../../lib/image'
import {
  getVirtualTryOnProcessingStages,
  VirtualTryOnService,
  wardrobeGarmentImage,
} from '../../services/virtualTryOnService'
import { useAuthStore } from '../../stores/authStore'
import { useUiStore } from '../../stores/uiStore'
import { useVirtualTryOnStore } from '../../stores/virtualTryOnStore'

export function VirtualTryOnPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const garmentParam = params.get('garment')
  const user = useAuthStore((state) => state.user)
  const pushToast = useUiStore((state) => state.pushToast)

  const sourceMode = useVirtualTryOnStore((s) => s.sourceMode)
  const sourceImageDataUrl = useVirtualTryOnStore((s) => s.sourceImageDataUrl)
  const selectedWardrobeItemId = useVirtualTryOnStore((s) => s.selectedWardrobeItemId)
  const step = useVirtualTryOnStore((s) => s.step)
  const processingStage = useVirtualTryOnStore((s) => s.processingStage)
  const result = useVirtualTryOnStore((s) => s.result)
  const error = useVirtualTryOnStore((s) => s.error)
  const setSourceMode = useVirtualTryOnStore((s) => s.setSourceMode)
  const setSourceImage = useVirtualTryOnStore((s) => s.setSourceImage)
  const clearSourceImage = useVirtualTryOnStore((s) => s.clearSourceImage)
  const selectWardrobeItem = useVirtualTryOnStore((s) => s.selectWardrobeItem)
  const setStep = useVirtualTryOnStore((s) => s.setStep)
  const setProcessingStage = useVirtualTryOnStore((s) => s.setProcessingStage)
  const setResult = useVirtualTryOnStore((s) => s.setResult)
  const setError = useVirtualTryOnStore((s) => s.setError)
  const resetResult = useVirtualTryOnStore((s) => s.resetResult)

  const [busy, setBusy] = useState(false)
  const galleryRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!garmentParam) return
    const item = VirtualTryOnService.getWardrobeItem(garmentParam)
    if (item) selectWardrobeItem(item.id)
  }, [garmentParam, selectWardrobeItem])

  const selectedItem = selectedWardrobeItemId
    ? VirtualTryOnService.getWardrobeItem(selectedWardrobeItemId) ?? null
    : null
  const isDemo = !VirtualTryOnService.isRealAiConfigured()
  const canTryOn = Boolean(sourceImageDataUrl && selectedItem && !busy)

  async function runTryOn() {
    if (!sourceImageDataUrl || !selectedItem) return
    setBusy(true)
    setError(null)
    setResult(null)
    setStep('processing')
    const stages = getVirtualTryOnProcessingStages()
    let i = 0
    setProcessingStage(stages[0])
    const timer = window.setInterval(() => {
      i = Math.min(i + 1, stages.length - 1)
      setProcessingStage(stages[i])
    }, 480)
    try {
      const next = await VirtualTryOnService.process({
        sourceKind: sourceMode === 'camera' ? 'camera-frame' : 'upload',
        userImage: sourceImageDataUrl,
        wardrobeItemId: selectedItem.id,
        garmentImage: wardrobeGarmentImage(selectedItem),
        mode: 'opaque',
      })
      setProcessingStage(stages[stages.length - 1])
      setResult(next)
      setStep('result')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Try-on failed.')
      setStep('ready')
      setResult(null)
    } finally {
      window.clearInterval(timer)
      setProcessingStage(null)
      setBusy(false)
    }
  }

  function saveLook() {
    if (!result || !selectedItem || !user) {
      pushToast('Sign in to save this look.', 'error')
      return
    }
    FashionTryOnLooksService.save({
      customerId: user.id,
      wardrobeItemId: selectedItem.id,
      garmentName: selectedItem.name,
      garmentImageUrl: selectedItem.imageUrl,
      resultImage: result.resultImage,
    })
    pushToast(
      isDemo ? 'Look saved (demo composite — not AI).' : 'Look saved.',
      'success',
    )
  }

  if (!selectedItem) {
    return (
      <div className="pb-4">
        <PageHeader title="Virtual Try-On" backTo="/wardrobe" />
        <Card className="p-6 text-center">
          <p className="font-display text-2xl">Select a wardrobe outfit</p>
          <p className="mt-2 text-sm text-muted">
            Upload your clothing in My Wardrobe, then tap Try On.
          </p>
          <Link
            to="/wardrobe"
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-lavender px-5 text-sm font-semibold text-white"
          >
            Go to My Wardrobe
          </Link>
        </Card>
      </div>
    )
  }

  return (
    <div className="pb-4">
      <PageHeader title="Virtual Try-On" backTo="/wardrobe" />

      {step === 'result' && result ? (
        <TryOnResult
          result={result}
          item={selectedItem}
          onTryAgain={() => {
            resetResult()
            void runTryOn()
          }}
          onChangeOutfit={() => {
            resetResult()
            navigate('/wardrobe')
          }}
          onChangePhoto={() => {
            clearSourceImage()
            setResult(null)
            setStep('capture')
          }}
          onSaveLook={saveLook}
        />
      ) : step === 'processing' ? (
        <TryOnProcessing stage={processingStage} isDemo={isDemo} />
      ) : (
        <div className="space-y-6">
          <section>
            <p className="text-[11px] tracking-[0.18em] text-gold-deep uppercase">Selected Outfit</p>
            <Card className="mt-2 flex gap-3 p-3">
              <img
                src={selectedItem.imageUrl}
                alt={selectedItem.name}
                className="h-24 w-20 rounded-xl object-cover"
              />
              <div>
                <p className="font-semibold">{selectedItem.name}</p>
                <p className="text-sm text-muted">From your wardrobe</p>
                <Link to="/wardrobe" className="mt-2 inline-block text-xs font-semibold text-lavender">
                  Change Outfit
                </Link>
              </div>
            </Card>
          </section>

          <section>
            <h2 className="mb-3 font-display text-2xl">Choose Your Photo</h2>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={sourceMode === 'camera' ? 'primary' : 'secondary'}
                onClick={() => setSourceMode('camera')}
              >
                <Camera size={18} /> Take Live Photo
              </Button>
              <Button
                variant={sourceMode === 'upload' ? 'primary' : 'secondary'}
                onClick={() => {
                  setSourceMode('upload')
                  galleryRef.current?.click()
                }}
              >
                <ImagePlus size={18} /> Select From Gallery
              </Button>
            </div>
            <input
              ref={galleryRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                setSourceImage(await resizeImageFile(file, 900, 0.85), 'upload')
              }}
            />
          </section>

          {sourceMode === 'camera' ? (
            <CameraCapture
              previewUrl={sourceImageDataUrl}
              onFrameReady={(dataUrl) => setSourceImage(dataUrl, 'camera-frame')}
            />
          ) : null}

          {sourceMode === 'upload' && sourceImageDataUrl ? (
            <PhotoUploader
              previewUrl={sourceImageDataUrl}
              onUpload={(dataUrl) => setSourceImage(dataUrl, 'upload')}
              onReplace={clearSourceImage}
            />
          ) : null}

          {sourceMode === 'upload' && !sourceImageDataUrl ? (
            <p className="text-sm text-muted">Pick a photo from your gallery to continue.</p>
          ) : null}

          {error ? <p className="text-sm text-danger">{error}</p> : null}

          <StickyCta>
            <Button fullWidth disabled={!canTryOn} loading={busy} onClick={() => void runTryOn()}>
              Try It On
            </Button>
          </StickyCta>
        </div>
      )}
    </div>
  )
}
