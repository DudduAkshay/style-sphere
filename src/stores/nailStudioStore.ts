import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mockLooks } from '../data/mock'
import type { AsyncStatus, NailLook, NailOccasion, OutfitAnalysis, SkinToneId } from '../types'

interface NailStudioState {
  outfitImageUrl: string | null
  analysis: OutfitAnalysis | null
  analysisStatus: AsyncStatus
  analysisError: string | null
  selectedColorId: string | null
  selectedDesignId: string | null
  skinTone: SkinToneId
  occasion: NailOccasion
  savedLooks: NailLook[]
  savedColorIds: string[]
  savedDesignIds: string[]
  setOutfit: (url: string | null) => void
  setAnalysisStatus: (status: AsyncStatus, error?: string | null) => void
  setAnalysis: (analysis: OutfitAnalysis | null) => void
  selectColor: (id: string | null) => void
  selectDesign: (id: string | null) => void
  setSkinTone: (tone: SkinToneId) => void
  setOccasion: (occasion: NailOccasion) => void
  toggleSavedColor: (id: string) => void
  toggleSavedDesign: (id: string) => void
  addLook: (look: NailLook) => void
  removeLook: (id: string) => void
  resetFlow: () => void
}

function occasionFromAnalysis(analysis: OutfitAnalysis): NailOccasion {
  const value = `${analysis.occasion} ${analysis.style} ${analysis.vibe}`.toLowerCase()
  if (value.includes('wedding') || value.includes('bridal') || value.includes('engagement')) return 'Bridal'
  if (value.includes('party') || value.includes('evening')) return 'Party'
  if (value.includes('festive') || value.includes('traditional')) return 'Festive'
  if (value.includes('date') || value.includes('romantic')) return 'Date Night'
  if (value.includes('work') || value.includes('office')) return 'Work'
  return 'Everyday'
}

export const useNailStudioStore = create<NailStudioState>()(
  persist(
    (set) => ({
      outfitImageUrl: null,
      analysis: null,
      analysisStatus: 'idle',
      analysisError: null,
      selectedColorId: 'col_lavender',
      selectedDesignId: 'art_french_lilac',
      skinTone: 'medium',
      occasion: 'Everyday',
      savedLooks: mockLooks,
      savedColorIds: ['col_lavender'],
      savedDesignIds: ['art_french_lilac'],
      setOutfit: (outfitImageUrl) => set({ outfitImageUrl }),
      setAnalysisStatus: (analysisStatus, analysisError = null) =>
        set({ analysisStatus, analysisError }),
      setAnalysis: (analysis) =>
        set({
          analysis,
          analysisStatus: analysis ? 'success' : 'idle',
          ...(analysis ? { occasion: occasionFromAnalysis(analysis) } : {}),
        }),
      selectColor: (selectedColorId) => set({ selectedColorId }),
      selectDesign: (selectedDesignId) => set({ selectedDesignId }),
      setSkinTone: (skinTone) => set({ skinTone }),
      setOccasion: (occasion) => set({ occasion }),
      toggleSavedColor: (id) =>
        set((state) => ({
          savedColorIds: state.savedColorIds.includes(id)
            ? state.savedColorIds.filter((item) => item !== id)
            : [...state.savedColorIds, id],
        })),
      toggleSavedDesign: (id) =>
        set((state) => ({
          savedDesignIds: state.savedDesignIds.includes(id)
            ? state.savedDesignIds.filter((item) => item !== id)
            : [...state.savedDesignIds, id],
        })),
      addLook: (look) => set((state) => ({ savedLooks: [look, ...state.savedLooks] })),
      removeLook: (id) =>
        set((state) => ({ savedLooks: state.savedLooks.filter((look) => look.id !== id) })),
      resetFlow: () =>
        set({
          outfitImageUrl: null,
          analysis: null,
          analysisStatus: 'idle',
          analysisError: null,
        }),
    }),
    {
      name: 'ss-nail-studio',
      partialize: (state) => ({
        savedLooks: state.savedLooks,
        savedColorIds: state.savedColorIds,
        savedDesignIds: state.savedDesignIds,
        selectedColorId: state.selectedColorId,
        selectedDesignId: state.selectedDesignId,
        skinTone: state.skinTone,
        occasion: state.occasion,
      }),
    },
  ),
)
