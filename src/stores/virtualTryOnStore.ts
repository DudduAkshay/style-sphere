import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  SavedVirtualTryOnLook,
  VirtualTryOnResult,
  VirtualTryOnSourceKind,
} from '../types'
import type { VirtualTryOnProcessingStage } from '../services/virtualTryOnService'

export type VirtualTryOnStep =
  | 'source'
  | 'capture'
  | 'garment'
  | 'ready'
  | 'processing'
  | 'result'

export type VirtualTryOnSourceMode = 'camera' | 'upload'

interface VirtualTryOnState {
  step: VirtualTryOnStep
  sourceMode: VirtualTryOnSourceMode | null
  sourceKind: VirtualTryOnSourceKind | null
  /** Session-only person image — not persisted */
  sourceImageDataUrl: string | null
  selectedWardrobeItemId: string | null
  processingStage: VirtualTryOnProcessingStage | null
  result: VirtualTryOnResult | null
  error: string | null
  savedLooks: SavedVirtualTryOnLook[]
  setSourceMode: (mode: VirtualTryOnSourceMode) => void
  setSourceImage: (dataUrl: string, kind: VirtualTryOnSourceKind) => void
  clearSourceImage: () => void
  selectWardrobeItem: (id: string) => void
  setStep: (step: VirtualTryOnStep) => void
  setProcessingStage: (stage: VirtualTryOnProcessingStage | null) => void
  setResult: (result: VirtualTryOnResult | null) => void
  setError: (error: string | null) => void
  addSavedLook: (look: SavedVirtualTryOnLook) => void
  removeSavedLook: (id: string) => void
  resetResult: () => void
  resetSession: () => void
}

const sessionInitial = {
  step: 'source' as VirtualTryOnStep,
  sourceMode: null as VirtualTryOnSourceMode | null,
  sourceKind: null as VirtualTryOnSourceKind | null,
  sourceImageDataUrl: null as string | null,
  selectedWardrobeItemId: null as string | null,
  processingStage: null as VirtualTryOnProcessingStage | null,
  result: null as VirtualTryOnResult | null,
  error: null as string | null,
}

export const useVirtualTryOnStore = create<VirtualTryOnState>()(
  persist(
    (set, get) => ({
      ...sessionInitial,
      savedLooks: [],

      setSourceMode: (sourceMode) =>
        set({
          sourceMode,
          step: 'capture',
          sourceImageDataUrl: null,
          sourceKind: null,
          result: null,
          error: null,
        }),

      setSourceImage: (sourceImageDataUrl, sourceKind) =>
        set({
          sourceImageDataUrl,
          sourceKind,
          step: get().selectedWardrobeItemId ? 'ready' : 'garment',
          result: null,
          error: null,
        }),

      clearSourceImage: () =>
        set({
          sourceImageDataUrl: null,
          sourceKind: null,
          result: null,
          step: get().sourceMode ? 'capture' : 'source',
        }),

      selectWardrobeItem: (selectedWardrobeItemId) =>
        set({
          selectedWardrobeItemId,
          step: get().sourceImageDataUrl ? 'ready' : get().sourceMode ? 'garment' : 'source',
          result: null,
        }),

      setStep: (step) => set({ step }),
      setProcessingStage: (processingStage) => set({ processingStage }),
      setResult: (result) => set({ result, step: result ? 'result' : get().step }),
      setError: (error) => set({ error }),

      addSavedLook: (look) =>
        set((state) => ({ savedLooks: [look, ...state.savedLooks].slice(0, 24) })),

      removeSavedLook: (id) =>
        set((state) => ({
          savedLooks: state.savedLooks.filter((look) => look.id !== id),
        })),

      resetResult: () =>
        set({
          result: null,
          processingStage: null,
          error: null,
          step:
            get().sourceImageDataUrl && get().selectedWardrobeItemId
              ? 'ready'
              : get().sourceMode
                ? 'capture'
                : 'source',
        }),

      resetSession: () => set({ ...sessionInitial, savedLooks: get().savedLooks }),
    }),
    {
      name: 'ss-fashion-virtual-try-on',
      partialize: (state) => ({ savedLooks: state.savedLooks }),
    },
  ),
)
