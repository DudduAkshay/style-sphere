import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images')

function write(rel, svg) {
  const path = join(root, rel)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, svg)
}

function portrait({ bg, skin, hair, cloth, accent }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" fill="none">
  <rect width="200" height="240" rx="28" fill="${bg}"/>
  <path d="M30 240c10-78 40-118 70-124 32 6 64 46 74 124" fill="${cloth}"/>
  <circle cx="100" cy="96" r="40" fill="${skin}"/>
  <path d="M62 92c6-40 70-46 78-6 2 14-8 22-18 18-12 18-40 20-54 4-8 2-14-4-6-16Z" fill="${hair}"/>
  <circle cx="86" cy="98" r="3.2" fill="#2C2420"/>
  <circle cx="114" cy="98" r="3.2" fill="#2C2420"/>
  <path d="M90 116c6 6 14 6 20 0" stroke="#2C2420" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="158" cy="42" r="10" fill="${accent}" opacity=".55"/>
</svg>`
}

function garment({ bg, a, b, title }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 400" fill="none">
  <rect width="320" height="400" fill="${bg}"/>
  <path d="M90 70c30-28 110-28 140 0l24 40-40 18-14-20c-20 70-46 210-30 250H140c16-40-8-180-28-250l-14 20-32-18 24-40Z" fill="${a}"/>
  <path d="M128 128h64v210c-10 18-54 18-64 0V128Z" fill="${b}" opacity=".85"/>
  <text x="24" y="372" fill="#2C2420" font-size="16" font-family="Georgia, serif">${title}</text>
</svg>`
}

const people = {
  'designers/meera-kapoor.svg': portrait({ bg: '#E8E2F4', skin: '#E6B89C', hair: '#2C2420', cloth: '#5C4E86', accent: '#C4A574' }),
  'designers/ananya-shah.svg': portrait({ bg: '#F3EBE1', skin: '#C88B63', hair: '#4A3020', cloth: '#C4A574', accent: '#7C6BA8' }),
  'designers/riya-menon.svg': portrait({ bg: '#EDE4D8', skin: '#A66A42', hair: '#1A1210', cloth: '#2C2420', accent: '#C5B4E3' }),
  'designers/zara-ahmed.svg': portrait({ bg: '#E8E0D6', skin: '#6B3B24', hair: '#1A1210', cloth: '#B08999', accent: '#C4A574' }),
  'designers/ishita-rao.svg': portrait({ bg: '#F6EFE4', skin: '#E6B89C', hair: '#6B3B24', cloth: '#8B4B6B', accent: '#E8D5B7' }),
  'designers/kabir-malhotra.svg': portrait({ bg: '#E7E3DC', skin: '#C88B63', hair: '#2C2420', cloth: '#3D4A5C', accent: '#C4A574' }),
  'designers/sana-qureshi.svg': portrait({ bg: '#F0E4F2', skin: '#A66A42', hair: '#2C2420', cloth: '#7C6BA8', accent: '#F5F0EB' }),
  'designers/tara-desai.svg': portrait({ bg: '#E6EDE4', skin: '#E6B89C', hair: '#4A3020', cloth: '#B7C4B0', accent: '#C4A574' }),
  'customers/aisha.svg': portrait({ bg: '#F3EBE1', skin: '#C88B63', hair: '#2C2420', cloth: '#C5B4E3', accent: '#C4A574' }),
  'customers/priya.svg': portrait({ bg: '#EDE6F4', skin: '#E6B89C', hair: '#4A3020', cloth: '#5C4E86', accent: '#E8B4B8' }),
  'customers/neha.svg': portrait({ bg: '#F6F1EA', skin: '#A66A42', hair: '#1A1210', cloth: '#D4A5A5', accent: '#7C6BA8' }),
  'customers/diya.svg': portrait({ bg: '#F4E8E2', skin: '#E6B89C', hair: '#6B3B24', cloth: '#E8D5B7', accent: '#8B4B6B' }),
}

const garments = {
  'outfits/lavender-evening.svg': garment({ bg: '#EFE7FB', a: '#C5B4E3', b: '#F5F0EB', title: 'Lavender evening' }),
  'outfits/bridal-rose.svg': garment({ bg: '#F6EEE8', a: '#D4A5A5', b: '#F5F0EB', title: 'Bridal rose' }),
  'portfolio/ivory-lehenga.svg': garment({ bg: '#F6F1EA', a: '#F5F0EB', b: '#C4A574', title: 'Ivory lehenga' }),
  'portfolio/blush-drape.svg': garment({ bg: '#F4E8E2', a: '#E8B4B8', b: '#F5F0EB', title: 'Blush drape' }),
  'portfolio/gold-anarkali.svg': garment({ bg: '#F3E8D4', a: '#D4B896', b: '#F5F0EB', title: 'Gold anarkali' }),
  'portfolio/city-tailoring.svg': garment({ bg: '#E8E4DE', a: '#C4B8A8', b: '#F5F0EB', title: 'City tailoring' }),
  'portfolio/linen-set.svg': garment({ bg: '#EEE8DC', a: '#E6D5C3', b: '#B7C4B0', title: 'Linen set' }),
  'portfolio/carpet-gown.svg': garment({ bg: '#2C2420', a: '#3D2A4A', b: '#C4A574', title: 'Column gown' }),
  'portfolio/jewel-edit.svg': garment({ bg: '#1F3A32', a: '#2F6B55', b: '#C4A574', title: 'Jewel edit' }),
  'portfolio/satin-slip.svg': garment({ bg: '#F3EBE1', a: '#E8D5B7', b: '#C4A574', title: 'Satin slip' }),
  'portfolio/ivory-blazer.svg': garment({ bg: '#EDE8E1', a: '#F5F0EB', b: '#8A7F78', title: 'Ivory blazer' }),
  'portfolio/banarasi.svg': garment({ bg: '#F6EFE4', a: '#C4A574', b: '#8B4B6B', title: 'Banarasi drape' }),
  'portfolio/pastel-kurta.svg': garment({ bg: '#EAF3EA', a: '#B7C4B0', b: '#F5F0EB', title: 'Pastel kurta' }),
  'portfolio/bandhgala.svg': garment({ bg: '#E7E3DC', a: '#6B6258', b: '#C4A574', title: 'Bandhgala' }),
  'portfolio/sangeet-gown.svg': garment({ bg: '#2A2430', a: '#7C6BA8', b: '#C4A574', title: 'Sangeet gown' }),
  'portfolio/cocktail.svg': garment({ bg: '#F0E4F2', a: '#B08999', b: '#F5F0EB', title: 'Cocktail co-ord' }),
  'portfolio/khadi.svg': garment({ bg: '#EFE8DA', a: '#D8C7A8', b: '#8A7F78', title: 'Khadi wrap' }),
  'portfolio/indigo.svg': garment({ bg: '#E4EAF2', a: '#4A6280', b: '#F5F0EB', title: 'Indigo dress' }),
}

const tones = {
  fair: '#F3D7C6',
  light: '#E6B89C',
  medium: '#C88B63',
  tan: '#A66A42',
  deep: '#6B3B24',
}

for (const [id, hex] of Object.entries(tones)) {
  write(
    `hands/${id}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 280"><rect width="220" height="280" rx="28" fill="#F3EBE3"/><path d="M40 250c8-88 18-132 70-150 52 12 68 62 78 150" fill="${hex}"/></svg>`,
  )
}

const nailColors = [
  ['lavender-mist', '#C5B4E3'],
  ['dusty-rose', '#D4A5A5'],
  ['blush-pink', '#E8B4B8'],
  ['nude-beige', '#E6D5C3'],
  ['pearl-white', '#F5F0EB'],
  ['mauve-taupe', '#B08999'],
  ['soft-gold', '#D4B896'],
  ['champagne-glow', '#E8D5B7'],
  ['berry-wine', '#8B4B6B'],
  ['sage-whisper', '#B7C4B0'],
]

for (const [name, hex] of nailColors) {
  write(
    `nails/${name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140"><rect width="120" height="140" rx="28" fill="#F3EBE3"/><path d="M44 22c10-12 22-12 32 0 8 8 10 24 8 42s-8 34-16 42c-5 6-11 8-16 8s-11-2-16-8c-8-8-14-24-16-42s0-34 8-42Z" fill="${hex}"/></svg>`,
  )
}

const designs = [
  'french-lilac',
  'pearl-dots',
  'rose-marble',
  'gold-line',
  'bridal-lace',
  'champagne-glitter',
  'mauve-chrome',
  'sheer-blush',
  'wine-french',
  'sage-leaf',
  'nude-space',
  'lavender-galaxy',
  'scattered-pearls',
  'mirror-party',
  'dusty-bloom',
]

for (const name of designs) {
  write(
    `nails/designs/${name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 180"><rect width="160" height="180" rx="32" fill="#F3EBE3"/><path d="M58 30c14-16 30-16 44 0 10 10 14 30 11 52s-10 42-20 52c-6 8-14 12-22 12s-16-4-22-12c-10-10-17-30-20-52s1-42 11-52Z" fill="#C5B4E3"/><circle cx="80" cy="78" r="6" fill="#F7F1EA"/></svg>`,
  )
}

for (const [rel, svg] of Object.entries(people)) write(rel, svg)
for (const [rel, svg] of Object.entries(garments)) write(rel, svg)

write(
  'brand/mark.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#F6F1EA"/><path d="M32 12c8 8 12 14 12 22a12 12 0 1 1-24 0c0-8 4-14 12-22Z" fill="#7C6BA8"/><circle cx="32" cy="34" r="5" fill="#C4A574"/></svg>`,
)

console.log('StyleSphere image assets written.')
