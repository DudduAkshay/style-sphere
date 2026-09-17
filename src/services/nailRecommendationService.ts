import {
  mockNailColors,
  mockNailDesigns,
  nailColorRecommendationProfiles,
} from '../data/mock'
import type { NailArtCategory, NailOccasion, SkinToneId } from '../types'

const CATEGORY_MINIMUM: Record<NailArtCategory | 'All', number> = {
  All: 30,
  Minimal: 20,
  Elegant: 30,
  Trendy: 30,
  Glitter: 30,
  Bridal: 30,
  Party: 30,
}

function rankScore(
  toneScore: number,
  baseScore: number,
  occasionMatch: boolean,
  colorMatch: boolean,
  preferred: boolean,
) {
  return Math.min(
    99,
    Math.round(
      toneScore * 0.62 +
        baseScore * 0.18 +
        (occasionMatch ? 10 : 0) +
        (colorMatch ? 4 : 0) +
        (preferred ? 8 : 0),
    ),
  )
}

function takeForTone<T extends { recommendationScore: number; toneScore: number }>(
  ranked: T[],
  minimum: number,
) {
  const preferred = ranked.filter((item) => item.toneScore >= 82)
  if (preferred.length >= minimum) return preferred
  return ranked.slice(0, Math.max(minimum, ranked.length))
}

export const NailRecommendationService = {
  colors(
    skinTone: SkinToneId,
    occasion: NailOccasion,
    outfitToneNames: string[] = [],
  ) {
    const ranked = mockNailColors
      .map((color) => {
        const profile = nailColorRecommendationProfiles.find((item) => item.colorId === color.id)
        const toneScore = profile?.skinToneScores[skinTone] ?? color.matchScore
        const recommended = profile?.occasions.includes(occasion) ?? false
        return {
          ...color,
          toneScore,
          recommended,
          recommendationScore: rankScore(
            toneScore,
            color.matchScore,
            recommended,
            outfitToneNames.includes(color.name),
            toneScore >= 90,
          ),
        }
      })
      .sort((a, b) => b.recommendationScore - a.recommendationScore)

    return takeForTone(ranked, 12)
  },

  designs(
    skinTone: SkinToneId,
    occasion: NailOccasion,
    category: NailArtCategory | 'All' = 'All',
    selectedColorId?: string | null,
  ) {
    const pool = mockNailDesigns.filter((design) => {
      if (category !== 'All' && design.category !== category) return false
      if (category === 'All' && !design.occasions.includes(occasion)) return false
      return true
    })

    const ranked = pool
      .map((design) => {
        const toneScore = design.skinToneScores[skinTone]
        const occasionMatch = design.occasions.includes(occasion)
        const preferred = design.preferredTones.includes(skinTone)
        return {
          ...design,
          toneScore,
          recommended: preferred || occasionMatch,
          recommendationScore: rankScore(
            toneScore,
            design.matchScore,
            occasionMatch,
            selectedColorId === design.matchingColorId,
            preferred,
          ),
        }
      })
      .sort(
        (a, b) =>
          Number(b.preferredTones.includes(skinTone)) - Number(a.preferredTones.includes(skinTone)) ||
          b.recommendationScore - a.recommendationScore,
      )

    const minimum =
      category === 'All' ? CATEGORY_MINIMUM.All : CATEGORY_MINIMUM[category]
    return takeForTone(ranked, minimum)
  },

  counts(skinTone: SkinToneId, occasion: NailOccasion, category: NailArtCategory | 'All' = 'All') {
    const designs = this.designs(skinTone, occasion, category)
    return {
      shown: designs.length,
      catalog: mockNailDesigns.length,
    }
  },
}
