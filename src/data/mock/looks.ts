import type { NailLook, OutfitAnalysis } from '../../types'

export const mockLooks: NailLook[] = [
  {
    id: 'look_lavender_evening',
    customerId: 'user_aisha',
    name: 'Lavender Evening Look',
    outfitImageUrl: '/images/outfits/lavender-evening.svg',
    colorId: 'col_lavender',
    designId: 'art_french_lilac',
    skinTone: 'medium',
    createdAt: '2026-08-04T18:20:00.000Z',
  },
  {
    id: 'look_bridal_rose',
    customerId: 'user_aisha',
    name: 'Bridal Rose Look',
    outfitImageUrl: '/images/outfits/bridal-rose.svg',
    colorId: 'col_dusty',
    designId: 'art_bridal_lace',
    skinTone: 'light',
    createdAt: '2026-07-30T11:05:00.000Z',
  },
]

export const analysisPresets: OutfitAnalysis[] = [
  {
    dominantColors: [
      { name: 'Lavender', hex: '#C5B4E3' },
      { name: 'Dusty Rose', hex: '#D4A5A5' },
      { name: 'Cream', hex: '#F3EBE1' },
    ],
    style: 'Elegant + Feminine',
    pattern: 'Solid',
    occasion: 'Party / Evening',
    vibe: 'Soft + Graceful + Chic',
    recommendedNailTones: ['Lavender Mist', 'Dusty Rose', 'Pearl White', 'Mauve Taupe'],
  },
  {
    dominantColors: [
      { name: 'Ivory', hex: '#F5F0EB' },
      { name: 'Blush', hex: '#E8B4B8' },
      { name: 'Soft Gold', hex: '#D4B896' },
    ],
    style: 'Bridal + Romantic',
    pattern: 'Embroidered',
    occasion: 'Wedding / Engagement',
    vibe: 'Luminous + Tender + Formal',
    recommendedNailTones: ['Pearl White', 'Blush Pink', 'Champagne Glow', 'Nude Beige'],
  },
  {
    dominantColors: [
      { name: 'Sage', hex: '#B7C4B0' },
      { name: 'Sand', hex: '#E6D5C3' },
      { name: 'Olive', hex: '#8A9A7B' },
    ],
    style: 'Contemporary + Relaxed',
    pattern: 'Textured',
    occasion: 'Daytime / Garden',
    vibe: 'Airy + Grounded + Fresh',
    recommendedNailTones: ['Sage Whisper', 'Nude Beige', 'Pearl White'],
  },
]
