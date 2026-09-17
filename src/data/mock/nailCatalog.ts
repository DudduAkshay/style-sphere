import type {
  NailArtCategory,
  NailArtDesign,
  NailOccasion,
  NailPattern,
  SkinToneId,
} from '../../types'

const TONES: SkinToneId[] = ['fair', 'light', 'medium', 'tan', 'deep']
const OCCASIONS: NailOccasion[] = ['Everyday', 'Work', 'Date Night', 'Festive', 'Bridal', 'Party']
const TONE_PAIRS: SkinToneId[][] = [
  ['fair', 'light'],
  ['light', 'medium'],
  ['medium', 'tan'],
  ['tan', 'deep'],
  ['deep', 'medium'],
]

function skinToneScores(preferred: SkinToneId[]): Record<SkinToneId, number> {
  const primary = preferred[0]
  const primaryIndex = TONES.indexOf(primary)
  return Object.fromEntries(
    TONES.map((tone, index) => {
      const distance = Math.abs(index - primaryIndex)
      const isPreferred = preferred.includes(tone)
      const score = isPreferred ? 97 - preferred.indexOf(tone) * 2 : 86 - distance * 12
      return [tone, Math.max(52, score)]
    }),
  ) as Record<SkinToneId, number>
}

type Spec = {
  slug: string
  name: string
  color: string
  style: string
  pattern: NailPattern
  accent?: string
}

function buildCategory(
  category: NailArtCategory,
  specs: Spec[],
): NailArtDesign[] {
  return specs.map((spec, index) => {
    const preferred = TONE_PAIRS[index % TONE_PAIRS.length]
    const primaryOccasion = OCCASIONS[index % OCCASIONS.length]
    const secondaryOccasion = OCCASIONS[(index + 2) % OCCASIONS.length]
    const occasions =
      primaryOccasion === secondaryOccasion
        ? [primaryOccasion]
        : [primaryOccasion, secondaryOccasion]

    return {
      id: spec.slug.startsWith('art_') ? spec.slug : `art_${spec.slug}`,
      name: spec.name,
      category,
      imageUrl: `/images/nails/designs/${spec.pattern}.svg`,
      matchingColorId: spec.color,
      accentHex: spec.accent,
      style: spec.style,
      matchScore: 88 + (index % 10),
      pattern: spec.pattern,
      occasions,
      preferredTones: preferred,
      skinToneScores: skinToneScores(preferred),
    }
  })
}

const minimal: Spec[] = [
  { slug: 'art_blush_solid', name: 'Sheer Blush', color: 'col_blush', style: 'Sheer', pattern: 'solid' },
  { slug: 'art_nude_negative', name: 'Nude Negative Space', color: 'col_nude', style: 'Negative space', pattern: 'line', accent: '#F7F1EA' },
  { slug: 'art_pearl_dot', name: 'Pearl Micro Dots', color: 'col_pearl', style: 'Minimal', pattern: 'dots', accent: '#FFFFFF' },
  { slug: 'art_gold_line', name: 'Single Gold Line', color: 'col_nude', style: 'Linear', pattern: 'line', accent: '#D4B896' },
  { slug: 'art_ink_line', name: 'Ink Accent Line', color: 'col_pearl', style: 'Linear', pattern: 'line', accent: '#3D2C3A' },
  { slug: 'bare_canvas', name: 'Bare Canvas', color: 'col_nude', style: 'Sheer', pattern: 'solid' },
  { slug: 'soft_ivory_wash', name: 'Soft Ivory Wash', color: 'col_ivory', style: 'Sheer', pattern: 'solid' },
  { slug: 'quiet_taupe', name: 'Quiet Taupe', color: 'col_mauve', style: 'Solid', pattern: 'solid' },
  { slug: 'milk_glass', name: 'Milk Glass', color: 'col_pearl', style: 'Sheer', pattern: 'solid' },
  { slug: 'one_dot_nude', name: 'One Dot Nude', color: 'col_nude', style: 'Minimal', pattern: 'dots', accent: '#FFFFFF' },
  { slug: 'hairline_silver', name: 'Hairline Silver', color: 'col_nude', style: 'Linear', pattern: 'line', accent: '#C9CDD4' },
  { slug: 'blush_half_moon', name: 'Blush Half Moon', color: 'col_blush', style: 'French', pattern: 'french', accent: '#F7F1EA' },
  { slug: 'caramel_sheer', name: 'Caramel Sheer', color: 'col_caramel', style: 'Sheer', pattern: 'solid' },
  { slug: 'sage_whisper_line', name: 'Sage Whisper Line', color: 'col_sage', style: 'Linear', pattern: 'line', accent: '#F7F1EA' },
  { slug: 'office_nude', name: 'Office Nude', color: 'col_nude', style: 'Solid', pattern: 'solid' },
  { slug: 'clean_french', name: 'Clean French', color: 'col_pearl', style: 'French', pattern: 'french', accent: '#FFFFFF' },
  { slug: 'pale_rose_wash', name: 'Pale Rose Wash', color: 'col_dusty', style: 'Sheer', pattern: 'solid' },
  { slug: 'mint_air', name: 'Mint Air', color: 'col_mint', style: 'Sheer', pattern: 'solid' },
  { slug: 'espresso_line', name: 'Espresso Line', color: 'col_nude', style: 'Linear', pattern: 'line', accent: '#5C3A2A' },
  { slug: 'sky_dot', name: 'Sky Dot', color: 'col_sky', style: 'Minimal', pattern: 'dots', accent: '#FFFFFF' },
  { slug: 'warm_sand', name: 'Warm Sand', color: 'col_caramel', style: 'Solid', pattern: 'solid' },
  { slug: 'porcelain_tip', name: 'Porcelain Tip', color: 'col_ivory', style: 'French', pattern: 'french', accent: '#FFFFFF' },
  { slug: 'barely_there_mauve', name: 'Barely There Mauve', color: 'col_mauve', style: 'Sheer', pattern: 'solid' },
  { slug: 'single_pearl', name: 'Single Pearl', color: 'col_pearl', style: 'Minimal', pattern: 'dots', accent: '#F7F1EA' },
  { slug: 'linen_solid', name: 'Linen Solid', color: 'col_ivory', style: 'Solid', pattern: 'solid' },
  { slug: 'tea_rose_line', name: 'Tea Rose Line', color: 'col_blush', style: 'Linear', pattern: 'line', accent: '#E8B4B8' },
  { slug: 'almond_cream', name: 'Almond Cream', color: 'col_nude', style: 'Solid', pattern: 'solid' },
  { slug: 'fog_grey_wash', name: 'Fog Grey Wash', color: 'col_silver', style: 'Sheer', pattern: 'solid' },
  { slug: 'petit_dot_ivory', name: 'Petit Dot Ivory', color: 'col_ivory', style: 'Minimal', pattern: 'dots', accent: '#D4B896' },
  { slug: 'whisper_french', name: 'Whisper French', color: 'col_nude', style: 'French', pattern: 'french', accent: '#F5F0EB' },
]

const elegant: Spec[] = [
  { slug: 'art_french_lilac', name: 'Lilac French Tip', color: 'col_lavender', style: 'French', pattern: 'french', accent: '#F7F1EA' },
  { slug: 'art_rose_marble', name: 'Rose Marble', color: 'col_dusty', style: 'Marble', pattern: 'marble', accent: '#F7F1EA' },
  { slug: 'art_dusty_floral', name: 'Dusty Rose Bloom', color: 'col_dusty', style: 'Floral', pattern: 'floral', accent: '#F7F1EA' },
  { slug: 'velvet_mauve', name: 'Velvet Mauve', color: 'col_mauve', style: 'Solid', pattern: 'solid' },
  { slug: 'ivory_opera', name: 'Ivory Opera', color: 'col_ivory', style: 'French', pattern: 'french', accent: '#E8D5B7' },
  { slug: 'rose_gold_veil', name: 'Rose Gold Veil', color: 'col_rosegold', style: 'Chrome', pattern: 'chrome' },
  { slug: 'champagne_silk', name: 'Champagne Silk', color: 'col_champagne', style: 'Solid', pattern: 'solid' },
  { slug: 'pearl_column', name: 'Pearl Column', color: 'col_pearl', style: 'Linear', pattern: 'line', accent: '#D4B896' },
  { slug: 'dusty_ombre', name: 'Dusty Ombre', color: 'col_dusty', style: 'Marble', pattern: 'marble', accent: '#E8B4B8' },
  { slug: 'lilac_salon', name: 'Lilac Salon', color: 'col_lavender', style: 'Solid', pattern: 'solid' },
  { slug: 'blush_cameo', name: 'Blush Cameo', color: 'col_blush', style: 'Floral', pattern: 'floral', accent: '#FFFFFF' },
  { slug: 'gold_crescent', name: 'Gold Crescent', color: 'col_gold', style: 'French', pattern: 'french', accent: '#D4B896' },
  { slug: 'mauve_opera_dots', name: 'Mauve Opera Dots', color: 'col_mauve', style: 'Minimal', pattern: 'dots', accent: '#F7F1EA' },
  { slug: 'ivory_marble', name: 'Ivory Marble', color: 'col_ivory', style: 'Marble', pattern: 'marble', accent: '#D4B896' },
  { slug: 'burgundy_satin', name: 'Burgundy Satin', color: 'col_burgundy', style: 'Solid', pattern: 'solid' },
  { slug: 'soft_gold_french', name: 'Soft Gold French', color: 'col_gold', style: 'French', pattern: 'french', accent: '#F7F1EA' },
  { slug: 'rose_quartz', name: 'Rose Quartz', color: 'col_blush', style: 'Chrome', pattern: 'chrome' },
  { slug: 'taupe_drape', name: 'Taupe Drape', color: 'col_mauve', style: 'Marble', pattern: 'marble', accent: '#F5F0EB' },
  { slug: 'pearl_garden', name: 'Pearl Garden', color: 'col_pearl', style: 'Floral', pattern: 'floral', accent: '#E8B4B8' },
  { slug: 'lavender_letter', name: 'Lavender Letter', color: 'col_lavender', style: 'Linear', pattern: 'line', accent: '#FFFFFF' },
  { slug: 'caramel_gloss', name: 'Caramel Gloss', color: 'col_caramel', style: 'Solid', pattern: 'solid' },
  { slug: 'silver_opera', name: 'Silver Opera', color: 'col_silver', style: 'Chrome', pattern: 'chrome' },
  { slug: 'blush_french_luxe', name: 'Blush French Luxe', color: 'col_blush', style: 'French', pattern: 'french', accent: '#FFFFFF' },
  { slug: 'wine_velvet_line', name: 'Wine Velvet Line', color: 'col_berry', style: 'Linear', pattern: 'line', accent: '#D4B896' },
  { slug: 'ivory_blossom', name: 'Ivory Blossom', color: 'col_ivory', style: 'Floral', pattern: 'floral', accent: '#E8B4B8' },
  { slug: 'mauve_chrome_soft', name: 'Soft Mauve Chrome', color: 'col_mauve', style: 'Chrome', pattern: 'chrome' },
  { slug: 'dusty_pearl_dots', name: 'Dusty Pearl Dots', color: 'col_dusty', style: 'Minimal', pattern: 'dots', accent: '#F7F1EA' },
  { slug: 'espresso_satin', name: 'Espresso Satin', color: 'col_espresso', style: 'Solid', pattern: 'solid' },
  { slug: 'champagne_marble', name: 'Champagne Marble', color: 'col_champagne', style: 'Marble', pattern: 'marble', accent: '#FFFFFF' },
  { slug: 'lilac_lace_line', name: 'Lilac Lace Line', color: 'col_lavender', style: 'Linear', pattern: 'line', accent: '#F7F1EA' },
]

const trendy: Spec[] = [
  { slug: 'art_mauve_chrome', name: 'Mauve Chrome', color: 'col_mauve', style: 'Chrome', pattern: 'chrome' },
  { slug: 'art_sage_leaf', name: 'Sage Leaflet', color: 'col_sage', style: 'Botanical', pattern: 'floral', accent: '#F7F1EA' },
  { slug: 'art_sage_french', name: 'Garden French', color: 'col_sage', style: 'French', pattern: 'french', accent: '#F7F1EA' },
  { slug: 'cobalt_flash', name: 'Cobalt Flash', color: 'col_cobalt', style: 'Solid', pattern: 'solid' },
  { slug: 'mint_chrome', name: 'Mint Chrome', color: 'col_mint', style: 'Chrome', pattern: 'chrome' },
  { slug: 'sky_marble', name: 'Sky Marble', color: 'col_sky', style: 'Marble', pattern: 'marble', accent: '#FFFFFF' },
  { slug: 'olive_graphic', name: 'Olive Graphic', color: 'col_olive', style: 'Linear', pattern: 'line', accent: '#F7F1EA' },
  { slug: 'fuchsia_dot', name: 'Fuchsia Dot', color: 'col_fuchsia', style: 'Minimal', pattern: 'dots', accent: '#FFFFFF' },
  { slug: 'terracotta_block', name: 'Terracotta Block', color: 'col_terracotta', style: 'Solid', pattern: 'solid' },
  { slug: 'ink_chrome', name: 'Ink Chrome', color: 'col_ink', style: 'Chrome', pattern: 'chrome' },
  { slug: 'sage_negative', name: 'Sage Negative', color: 'col_sage', style: 'Negative space', pattern: 'line', accent: '#B7C4B0' },
  { slug: 'sky_french', name: 'Sky French', color: 'col_sky', style: 'French', pattern: 'french', accent: '#FFFFFF' },
  { slug: 'cobalt_line', name: 'Cobalt Line', color: 'col_nude', style: 'Linear', pattern: 'line', accent: '#3B5B8A' },
  { slug: 'mint_dots', name: 'Mint Dots', color: 'col_mint', style: 'Minimal', pattern: 'dots', accent: '#FFFFFF' },
  { slug: 'olive_marble', name: 'Olive Marble', color: 'col_olive', style: 'Marble', pattern: 'marble', accent: '#F7F1EA' },
  { slug: 'fuchsia_chrome', name: 'Fuchsia Chrome', color: 'col_fuchsia', style: 'Chrome', pattern: 'chrome' },
  { slug: 'terracotta_french', name: 'Terracotta French', color: 'col_terracotta', style: 'French', pattern: 'french', accent: '#F7F1EA' },
  { slug: 'lavender_pop', name: 'Lavender Pop', color: 'col_lavender', style: 'Solid', pattern: 'solid' },
  { slug: 'ink_dots', name: 'Ink Dots', color: 'col_ink', style: 'Minimal', pattern: 'dots', accent: '#F7F1EA' },
  { slug: 'mint_leaf', name: 'Mint Leaf', color: 'col_mint', style: 'Botanical', pattern: 'floral', accent: '#FFFFFF' },
  { slug: 'sky_chrome', name: 'Sky Chrome', color: 'col_sky', style: 'Chrome', pattern: 'chrome' },
  { slug: 'olive_french', name: 'Olive French', color: 'col_olive', style: 'French', pattern: 'french', accent: '#F5F0EB' },
  { slug: 'coral_graphic', name: 'Coral Graphic', color: 'col_coral', style: 'Linear', pattern: 'line', accent: '#FFFFFF' },
  { slug: 'cobalt_marble', name: 'Cobalt Marble', color: 'col_cobalt', style: 'Marble', pattern: 'marble', accent: '#C9CDD4' },
  { slug: 'fuchsia_french', name: 'Fuchsia French', color: 'col_fuchsia', style: 'French', pattern: 'french', accent: '#FFFFFF' },
  { slug: 'sage_chrome', name: 'Sage Chrome', color: 'col_sage', style: 'Chrome', pattern: 'chrome' },
  { slug: 'terracotta_dots', name: 'Terracotta Dots', color: 'col_terracotta', style: 'Minimal', pattern: 'dots', accent: '#F7F1EA' },
  { slug: 'ink_floral', name: 'Ink Floral', color: 'col_ink', style: 'Floral', pattern: 'floral', accent: '#E8B4B8' },
  { slug: 'mint_block', name: 'Mint Block', color: 'col_mint', style: 'Solid', pattern: 'solid' },
  { slug: 'sky_line_pop', name: 'Sky Line Pop', color: 'col_sky', style: 'Linear', pattern: 'line', accent: '#3B5B8A' },
]

const glitter: Spec[] = [
  { slug: 'art_champagne_glitter', name: 'Champagne Dust', color: 'col_champagne', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'art_lavender_glitter', name: 'Lavender Galaxy', color: 'col_lavender', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'art_berry_glitter', name: 'Berry Spark', color: 'col_berry', style: 'Glitter', pattern: 'glitter', accent: '#F7F1EA' },
  { slug: 'gold_stardust', name: 'Gold Stardust', color: 'col_gold', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'rose_gold_spark', name: 'Rose Gold Spark', color: 'col_rosegold', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'silver_frost', name: 'Silver Frost', color: 'col_silver', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'pearl_shimmer', name: 'Pearl Shimmer', color: 'col_pearl', style: 'Glitter', pattern: 'glitter', accent: '#D4B896' },
  { slug: 'burgundy_sparkle', name: 'Burgundy Sparkle', color: 'col_burgundy', style: 'Glitter', pattern: 'glitter', accent: '#F7F1EA' },
  { slug: 'coral_glitz', name: 'Coral Glitz', color: 'col_coral', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'fuchsia_flash', name: 'Fuchsia Flash', color: 'col_fuchsia', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'ink_starlight', name: 'Ink Starlight', color: 'col_ink', style: 'Glitter', pattern: 'glitter', accent: '#C9CDD4' },
  { slug: 'champagne_veil_spark', name: 'Champagne Veil Spark', color: 'col_champagne', style: 'French', pattern: 'french', accent: '#F7E7C7' },
  { slug: 'gold_dot_glitz', name: 'Gold Dot Glitz', color: 'col_gold', style: 'Minimal', pattern: 'dots', accent: '#FFFFFF' },
  { slug: 'mauve_stardust', name: 'Mauve Stardust', color: 'col_mauve', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'dusty_spark', name: 'Dusty Spark', color: 'col_dusty', style: 'Glitter', pattern: 'glitter', accent: '#F7F1EA' },
  { slug: 'cobalt_glitter', name: 'Cobalt Glitter', color: 'col_cobalt', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'espresso_spark', name: 'Espresso Spark', color: 'col_espresso', style: 'Glitter', pattern: 'glitter', accent: '#D4B896' },
  { slug: 'ivory_frost', name: 'Ivory Frost', color: 'col_ivory', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'berry_french_spark', name: 'Berry French Spark', color: 'col_berry', style: 'French', pattern: 'french', accent: '#F7F1EA' },
  { slug: 'rose_gold_line_spark', name: 'Rose Gold Spark Line', color: 'col_rosegold', style: 'Linear', pattern: 'line', accent: '#F7F1EA' },
  { slug: 'silver_chrome_dust', name: 'Silver Chrome Dust', color: 'col_silver', style: 'Chrome', pattern: 'chrome' },
  { slug: 'blush_glitter', name: 'Blush Glitter', color: 'col_blush', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'sage_spark', name: 'Sage Spark', color: 'col_sage', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'terracotta_glitz', name: 'Terracotta Glitz', color: 'col_terracotta', style: 'Glitter', pattern: 'glitter', accent: '#F7F1EA' },
  { slug: 'lavender_dot_spark', name: 'Lavender Dot Spark', color: 'col_lavender', style: 'Minimal', pattern: 'dots', accent: '#FFFFFF' },
  { slug: 'gold_marble_spark', name: 'Gold Marble Spark', color: 'col_gold', style: 'Marble', pattern: 'marble', accent: '#FFFFFF' },
  { slug: 'wine_stardust', name: 'Wine Stardust', color: 'col_burgundy', style: 'Glitter', pattern: 'glitter', accent: '#D4B896' },
  { slug: 'sky_glitter', name: 'Sky Glitter', color: 'col_sky', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'caramel_spark', name: 'Caramel Spark', color: 'col_caramel', style: 'Glitter', pattern: 'glitter', accent: '#F7F1EA' },
  { slug: 'pearl_frost_french', name: 'Pearl Frost French', color: 'col_pearl', style: 'French', pattern: 'french', accent: '#FFFFFF' },
]

const bridal: Spec[] = [
  { slug: 'art_bridal_lace', name: 'Ivory Lace Veil', color: 'col_pearl', style: 'Lace', pattern: 'floral', accent: '#E8B4B8' },
  { slug: 'art_bridal_pearl', name: 'Scattered Pearls', color: 'col_pearl', style: 'Pearl', pattern: 'dots', accent: '#FFFFFF' },
  { slug: 'art_bridal_chrome', name: 'Pearl Chrome Veil', color: 'col_pearl', style: 'Chrome', pattern: 'chrome' },
  { slug: 'ivory_veil_french', name: 'Ivory Veil French', color: 'col_ivory', style: 'French', pattern: 'french', accent: '#FFFFFF' },
  { slug: 'blush_bridal_wash', name: 'Blush Bridal Wash', color: 'col_blush', style: 'Sheer', pattern: 'solid' },
  { slug: 'champagne_vow', name: 'Champagne Vow', color: 'col_champagne', style: 'Solid', pattern: 'solid' },
  { slug: 'rose_gold_trousseau', name: 'Rose Gold Trousseau', color: 'col_rosegold', style: 'Chrome', pattern: 'chrome' },
  { slug: 'pearl_jaal', name: 'Pearl Jaal', color: 'col_pearl', style: 'Floral', pattern: 'floral', accent: '#D4B896' },
  { slug: 'nude_bridal_line', name: 'Nude Bridal Line', color: 'col_nude', style: 'Linear', pattern: 'line', accent: '#D4B896' },
  { slug: 'ivory_dot_veil', name: 'Ivory Dot Veil', color: 'col_ivory', style: 'Pearl', pattern: 'dots', accent: '#FFFFFF' },
  { slug: 'soft_gold_mehendi', name: 'Soft Gold Mehendi', color: 'col_gold', style: 'Floral', pattern: 'floral', accent: '#F7F1EA' },
  { slug: 'blush_french_vow', name: 'Blush French Vow', color: 'col_blush', style: 'French', pattern: 'french', accent: '#FFFFFF' },
  { slug: 'pearl_marble_veil', name: 'Pearl Marble Veil', color: 'col_pearl', style: 'Marble', pattern: 'marble', accent: '#E8D5B7' },
  { slug: 'champagne_lace', name: 'Champagne Lace', color: 'col_champagne', style: 'Lace', pattern: 'floral', accent: '#FFFFFF' },
  { slug: 'ivory_chrome_vow', name: 'Ivory Chrome Vow', color: 'col_ivory', style: 'Chrome', pattern: 'chrome' },
  { slug: 'dusty_rose_trousseau', name: 'Dusty Rose Trousseau', color: 'col_dusty', style: 'Solid', pattern: 'solid' },
  { slug: 'gold_dot_bridal', name: 'Gold Dot Bridal', color: 'col_gold', style: 'Pearl', pattern: 'dots', accent: '#FFFFFF' },
  { slug: 'mauve_veil', name: 'Mauve Veil', color: 'col_mauve', style: 'Sheer', pattern: 'solid' },
  { slug: 'pearl_line_vow', name: 'Pearl Line Vow', color: 'col_pearl', style: 'Linear', pattern: 'line', accent: '#FFFFFF' },
  { slug: 'blush_bloom_bridal', name: 'Blush Bloom Bridal', color: 'col_blush', style: 'Floral', pattern: 'floral', accent: '#FFFFFF' },
  { slug: 'ivory_glitter_veil', name: 'Ivory Glitter Veil', color: 'col_ivory', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'caramel_bridal_nude', name: 'Caramel Bridal Nude', color: 'col_caramel', style: 'Solid', pattern: 'solid' },
  { slug: 'rose_gold_french', name: 'Rose Gold French', color: 'col_rosegold', style: 'French', pattern: 'french', accent: '#F7F1EA' },
  { slug: 'champagne_dots', name: 'Champagne Dots', color: 'col_champagne', style: 'Pearl', pattern: 'dots', accent: '#FFFFFF' },
  { slug: 'pearl_satin', name: 'Pearl Satin', color: 'col_pearl', style: 'Solid', pattern: 'solid' },
  { slug: 'gold_veil_line', name: 'Gold Veil Line', color: 'col_ivory', style: 'Linear', pattern: 'line', accent: '#D4B896' },
  { slug: 'blush_chrome_vow', name: 'Blush Chrome Vow', color: 'col_blush', style: 'Chrome', pattern: 'chrome' },
  { slug: 'ivory_marble_vow', name: 'Ivory Marble Vow', color: 'col_ivory', style: 'Marble', pattern: 'marble', accent: '#FFFFFF' },
  { slug: 'deep_gold_bridal', name: 'Deep Gold Bridal', color: 'col_gold', style: 'Solid', pattern: 'solid' },
  { slug: 'pearl_frost_vow', name: 'Pearl Frost Vow', color: 'col_pearl', style: 'Glitter', pattern: 'glitter', accent: '#F7F1EA' },
]

const party: Spec[] = [
  { slug: 'art_berry_french', name: 'Wine French', color: 'col_berry', style: 'French', pattern: 'french', accent: '#F7F1EA' },
  { slug: 'art_party_chrome', name: 'Mirror Party', color: 'col_gold', style: 'Chrome', pattern: 'chrome' },
  { slug: 'art_coral_solid', name: 'Coral Glow', color: 'col_coral', style: 'Sheer', pattern: 'solid' },
  { slug: 'berry_block', name: 'Berry Block', color: 'col_berry', style: 'Solid', pattern: 'solid' },
  { slug: 'fuchsia_night', name: 'Fuchsia Night', color: 'col_fuchsia', style: 'Solid', pattern: 'solid' },
  { slug: 'cobalt_party', name: 'Cobalt Party', color: 'col_cobalt', style: 'Solid', pattern: 'solid' },
  { slug: 'ink_mirror', name: 'Ink Mirror', color: 'col_ink', style: 'Chrome', pattern: 'chrome' },
  { slug: 'gold_party_line', name: 'Gold Party Line', color: 'col_gold', style: 'Linear', pattern: 'line', accent: '#F7F1EA' },
  { slug: 'burgundy_night', name: 'Burgundy Night', color: 'col_burgundy', style: 'Solid', pattern: 'solid' },
  { slug: 'coral_french', name: 'Coral French', color: 'col_coral', style: 'French', pattern: 'french', accent: '#FFFFFF' },
  { slug: 'lavender_disco', name: 'Lavender Disco', color: 'col_lavender', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'rose_gold_party', name: 'Rose Gold Party', color: 'col_rosegold', style: 'Chrome', pattern: 'chrome' },
  { slug: 'fuchsia_dots', name: 'Fuchsia Dots', color: 'col_fuchsia', style: 'Minimal', pattern: 'dots', accent: '#FFFFFF' },
  { slug: 'berry_marble', name: 'Berry Marble', color: 'col_berry', style: 'Marble', pattern: 'marble', accent: '#F7F1EA' },
  { slug: 'gold_glitter_night', name: 'Gold Glitter Night', color: 'col_gold', style: 'Glitter', pattern: 'glitter', accent: '#FFFFFF' },
  { slug: 'ink_french_party', name: 'Ink French Party', color: 'col_ink', style: 'French', pattern: 'french', accent: '#C9CDD4' },
  { slug: 'coral_chrome', name: 'Coral Chrome', color: 'col_coral', style: 'Chrome', pattern: 'chrome' },
  { slug: 'burgundy_glitter', name: 'Burgundy Glitter', color: 'col_burgundy', style: 'Glitter', pattern: 'glitter', accent: '#D4B896' },
  { slug: 'cobalt_line_night', name: 'Cobalt Night Line', color: 'col_cobalt', style: 'Linear', pattern: 'line', accent: '#FFFFFF' },
  { slug: 'fuchsia_floral', name: 'Fuchsia Floral', color: 'col_fuchsia', style: 'Floral', pattern: 'floral', accent: '#FFFFFF' },
  { slug: 'berry_dots', name: 'Berry Dots', color: 'col_berry', style: 'Minimal', pattern: 'dots', accent: '#F7F1EA' },
  { slug: 'silver_party', name: 'Silver Party', color: 'col_silver', style: 'Chrome', pattern: 'chrome' },
  { slug: 'terracotta_night', name: 'Terracotta Night', color: 'col_terracotta', style: 'Solid', pattern: 'solid' },
  { slug: 'lavender_french_party', name: 'Lavender Party French', color: 'col_lavender', style: 'French', pattern: 'french', accent: '#FFFFFF' },
  { slug: 'gold_marble_night', name: 'Gold Marble Night', color: 'col_gold', style: 'Marble', pattern: 'marble', accent: '#FFFFFF' },
  { slug: 'ink_glitter_party', name: 'Ink Glitter Party', color: 'col_ink', style: 'Glitter', pattern: 'glitter', accent: '#C9CDD4' },
  { slug: 'coral_dots', name: 'Coral Dots', color: 'col_coral', style: 'Minimal', pattern: 'dots', accent: '#FFFFFF' },
  { slug: 'burgundy_french', name: 'Burgundy French', color: 'col_burgundy', style: 'French', pattern: 'french', accent: '#F7F1EA' },
  { slug: 'fuchsia_chrome_night', name: 'Fuchsia Chrome Night', color: 'col_fuchsia', style: 'Chrome', pattern: 'chrome' },
  { slug: 'espresso_party', name: 'Espresso Party', color: 'col_espresso', style: 'Solid', pattern: 'solid' },
]

export const catalogNailDesigns: NailArtDesign[] = [
  ...buildCategory('Minimal', minimal),
  ...buildCategory('Elegant', elegant),
  ...buildCategory('Trendy', trendy),
  ...buildCategory('Glitter', glitter),
  ...buildCategory('Bridal', bridal),
  ...buildCategory('Party', party),
]
