import { mockNailColors, mockNailDesigns } from './nails'
import type {
  NailColorRecommendationProfile,
  NailOccasion,
  NailRecommendationProfile,
  SkinToneId,
} from '../../types'

export const NAIL_OCCASIONS: NailOccasion[] = [
  'Everyday',
  'Work',
  'Date Night',
  'Festive',
  'Bridal',
  'Party',
]

type ToneScores = Record<SkinToneId, number>

const scores = (
  fair: number,
  light: number,
  medium: number,
  tan: number,
  deep: number,
): ToneScores => ({ fair, light, medium, tan, deep })

export const nailColorRecommendationProfiles: NailColorRecommendationProfile[] = [
  { colorId: 'col_lavender', occasions: ['Everyday', 'Date Night', 'Party'], skinToneScores: scores(96, 94, 88, 78, 82) },
  { colorId: 'col_dusty', occasions: ['Everyday', 'Work', 'Date Night', 'Bridal'], skinToneScores: scores(94, 96, 95, 88, 80) },
  { colorId: 'col_blush', occasions: ['Everyday', 'Work', 'Bridal'], skinToneScores: scores(97, 95, 86, 74, 76) },
  { colorId: 'col_nude', occasions: ['Everyday', 'Work', 'Bridal'], skinToneScores: scores(90, 94, 97, 93, 86) },
  { colorId: 'col_pearl', occasions: ['Work', 'Festive', 'Bridal'], skinToneScores: scores(84, 88, 94, 97, 98) },
  { colorId: 'col_mauve', occasions: ['Work', 'Date Night', 'Party'], skinToneScores: scores(90, 93, 96, 94, 88) },
  { colorId: 'col_gold', occasions: ['Festive', 'Bridal', 'Party'], skinToneScores: scores(78, 86, 94, 98, 97) },
  { colorId: 'col_champagne', occasions: ['Date Night', 'Festive', 'Bridal'], skinToneScores: scores(88, 92, 96, 98, 94) },
  { colorId: 'col_berry', occasions: ['Date Night', 'Festive', 'Party'], skinToneScores: scores(92, 94, 96, 95, 98) },
  { colorId: 'col_sage', occasions: ['Everyday', 'Work', 'Festive'], skinToneScores: scores(86, 90, 94, 93, 96) },
  { colorId: 'col_coral', occasions: ['Everyday', 'Date Night', 'Party'], skinToneScores: scores(90, 96, 98, 94, 88) },
  { colorId: 'col_ink', occasions: ['Work', 'Date Night', 'Party'], skinToneScores: scores(97, 96, 90, 86, 84) },
  { colorId: 'col_ivory', occasions: ['Everyday', 'Work', 'Bridal'], skinToneScores: scores(92, 94, 96, 97, 98) },
  { colorId: 'col_rosegold', occasions: ['Festive', 'Bridal', 'Party'], skinToneScores: scores(82, 88, 95, 98, 97) },
  { colorId: 'col_terracotta', occasions: ['Everyday', 'Festive', 'Party'], skinToneScores: scores(74, 86, 95, 98, 96) },
  { colorId: 'col_burgundy', occasions: ['Date Night', 'Festive', 'Party'], skinToneScores: scores(88, 90, 94, 96, 98) },
  { colorId: 'col_espresso', occasions: ['Work', 'Festive', 'Party'], skinToneScores: scores(70, 80, 90, 96, 98) },
  { colorId: 'col_mint', occasions: ['Everyday', 'Work'], skinToneScores: scores(94, 92, 84, 76, 80) },
  { colorId: 'col_sky', occasions: ['Everyday', 'Work', 'Date Night'], skinToneScores: scores(95, 93, 86, 74, 78) },
  { colorId: 'col_cobalt', occasions: ['Work', 'Date Night', 'Party'], skinToneScores: scores(94, 92, 88, 86, 90) },
  { colorId: 'col_fuchsia', occasions: ['Date Night', 'Party'], skinToneScores: scores(90, 93, 95, 92, 88) },
  { colorId: 'col_caramel', occasions: ['Everyday', 'Work', 'Bridal'], skinToneScores: scores(76, 88, 96, 98, 97) },
  { colorId: 'col_olive', occasions: ['Everyday', 'Work', 'Festive'], skinToneScores: scores(80, 86, 94, 96, 95) },
  { colorId: 'col_silver', occasions: ['Work', 'Party', 'Festive'], skinToneScores: scores(90, 88, 92, 95, 97) },
]

export const nailDesignRecommendationProfiles: NailRecommendationProfile[] = mockNailDesigns.map(
  (design) => ({
    designId: design.id,
    occasions: design.occasions,
    skinToneScores: design.skinToneScores,
  }),
)

export const nailCatalogStats = {
  colors: mockNailColors.length,
  designs: mockNailDesigns.length,
  byCategory: mockNailDesigns.reduce<Record<string, number>>((acc, design) => {
    acc[design.category] = (acc[design.category] ?? 0) + 1
    return acc
  }, {}),
  byOccasion: NAIL_OCCASIONS.reduce<Record<string, number>>((acc, occasion) => {
    acc[occasion] = mockNailDesigns.filter((design) => design.occasions.includes(occasion)).length
    return acc
  }, {}),
}
