import { analysisPresets } from '../data/mock'
import { wait } from '../lib/format'
import { useNailStudioStore } from '../stores/nailStudioStore'
import type { OutfitAnalysis } from '../types'

export const AIAnalysisService = {
  async analyzeOutfit(imageDataUrl: string): Promise<OutfitAnalysis> {
    useNailStudioStore.getState().setOutfit(imageDataUrl)
    useNailStudioStore.getState().setAnalysisStatus('loading')
    try {
      await wait(1800)
      const index = imageDataUrl.length % analysisPresets.length
      const analysis = analysisPresets[index] ?? analysisPresets[0]
      useNailStudioStore.getState().setAnalysis(analysis)
      return analysis
    } catch {
      useNailStudioStore.getState().setAnalysisStatus('error', 'We could not analyse this look.')
      throw new Error('We could not analyse this look.')
    }
  },
}
