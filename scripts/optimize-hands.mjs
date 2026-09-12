import { readdir, unlink } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const handsDir = path.join(process.cwd(), 'public', 'images', 'hands')
const TONES = ['fair', 'light', 'medium', 'tan', 'deep']

for (const tone of TONES) {
  const source = path.join(handsDir, `${tone}.png`)
  const target = path.join(handsDir, `${tone}.webp`)

  await sharp(source)
    .resize({ width: 620, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(target)

  console.log(`optimized ${tone}.webp`)
}

const files = await readdir(handsDir)
for (const file of files) {
  if (file.endsWith('.png') || file.endsWith('.svg')) {
    await unlink(path.join(handsDir, file))
    console.log(`removed ${file}`)
  }
}
