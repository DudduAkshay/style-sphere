import type {
  VirtualTryOnProviderId,
  VirtualTryOnRequest,
  VirtualTryOnResult,
  WardrobeItem,
} from '../types'
import { WardrobeService } from './wardrobeService'

const PROCESSING_STAGES = [
  'Preparing your look',
  'Analyzing your photo',
  'Fitting your wardrobe outfit',
  'Creating your try-on',
] as const

export type VirtualTryOnProcessingStage = (typeof PROCESSING_STAGES)[number]

export function getVirtualTryOnProcessingStages(): readonly VirtualTryOnProcessingStage[] {
  return PROCESSING_STAGES
}

export interface VirtualTryOnProvider {
  readonly id: VirtualTryOnProviderId
  readonly label: string
  process(request: VirtualTryOnRequest): Promise<VirtualTryOnResult>
}

/** Prefer opaque layer asset when present; fall back to product image. */
export function wardrobeGarmentImage(item: WardrobeItem): string {
  return item.layerUrl || item.imageUrl
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not load try-on image asset'))
    img.src = src
  })
}

/**
 * Demo opaque composite: user photo + wardrobe garment as a solid clothing layer.
 * Not real AI inference — replace via VirtualTryOnProvider when a backend is ready.
 */
async function composeOpaqueDemo(userImage: string, garmentImage: string): Promise<string> {
  const [person, garment] = await Promise.all([loadImage(userImage), loadImage(garmentImage)])

  const canvas = document.createElement('canvas')
  const maxSide = 900
  const scale = Math.min(1, maxSide / Math.max(person.width, person.height))
  canvas.width = Math.max(1, Math.round(person.width * scale))
  canvas.height = Math.max(1, Math.round(person.height * scale))

  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable for virtual try-on')

  ctx.drawImage(person, 0, 0, canvas.width, canvas.height)

  const garmentWidth = canvas.width * 0.72
  const garmentHeight = canvas.height * 0.52
  const gx = (canvas.width - garmentWidth) / 2
  const gy = canvas.height * 0.22

  ctx.save()
  ctx.globalAlpha = 1
  ctx.drawImage(garment, gx, gy, garmentWidth, garmentHeight)
  ctx.restore()

  return canvas.toDataURL('image/jpeg', 0.88)
}

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export const MockDemoVirtualTryOnProvider: VirtualTryOnProvider = {
  id: 'mock-demo',
  label: 'Demo composite (not AI inference)',

  async process(request) {
    if (request.mode !== 'opaque') {
      throw new Error('Only opaque try-on mode is supported in this module.')
    }
    if (!request.userImage) {
      throw new Error('A user photo is required for virtual try-on.')
    }
    if (!request.wardrobeItemId || !request.garmentImage) {
      throw new Error('A wardrobe garment is required for virtual try-on.')
    }

    await delay(450)
    await delay(500)
    await delay(550)
    const resultImage = await composeOpaqueDemo(request.userImage, request.garmentImage)
    await delay(350)

    return {
      resultImage,
      wardrobeItemId: request.wardrobeItemId,
      status: 'ready',
      provider: 'mock-demo',
      mode: 'opaque',
      note: 'Demo opaque composite from your wardrobe item — not AI-generated. Connect a real provider to replace this service.',
      processedAt: new Date().toISOString(),
    }
  },
}

function resolveProvider(): VirtualTryOnProvider {
  // Future: switch on server-backed provider when configured (never put secrets in VITE_*).
  return MockDemoVirtualTryOnProvider
}

export const VirtualTryOnService = {
  /** Personal uploaded wardrobe clothes only — never the store catalog. */
  listUserClothes(customerId?: string): WardrobeItem[] {
    return WardrobeService.listUserClothes(customerId)
  },

  getWardrobeItem(id: string): WardrobeItem | undefined {
    const item = WardrobeService.getById(id)
    return item?.userUploaded ? item : undefined
  },

  getActiveProvider(): VirtualTryOnProvider {
    return resolveProvider()
  },

  isRealAiConfigured(): boolean {
    return resolveProvider().id !== 'mock-demo'
  },

  async process(request: VirtualTryOnRequest): Promise<VirtualTryOnResult> {
    return resolveProvider().process(request)
  },
}
