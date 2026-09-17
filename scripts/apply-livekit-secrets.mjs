/**
 * Reads livekit.secrets.local (gitignored) and applies Supabase Edge secrets.
 * Never prints secret values.
 *
 * Usage:
 *   1. Copy livekit.secrets.local.example → livekit.secrets.local
 *   2. Paste real Key + Secret from cloud.livekit.io (same project as URL)
 *   3. node scripts/apply-livekit-secrets.mjs
 *   4. npx supabase functions deploy livekit-token --project-ref geygxcnrxhzbisrhvhwf
 */
import { execFileSync } from 'child_process'
import { existsSync, readFileSync } from 'fs'
import { resolve } from 'path'

const file = resolve(process.cwd(), 'livekit.secrets.local')
if (!existsSync(file)) {
  console.error('Missing livekit.secrets.local')
  console.error('Copy livekit.secrets.local.example → livekit.secrets.local and fill real keys.')
  process.exit(1)
}

const env = Object.fromEntries(
  readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .filter((l) => !l.startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=')
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^['"]|['"]$/g, '')]
    }),
)

const url = env.LIVEKIT_URL
const key = env.LIVEKIT_API_KEY
const secret = env.LIVEKIT_API_SECRET

function bad(msg) {
  console.error('FAIL', msg)
  process.exit(1)
}

if (!url || !/^wss:\/\//i.test(url) || !url.includes('livekit.cloud')) {
  bad('LIVEKIT_URL must look like wss://<project>.livekit.cloud')
}
if (!key || !/^API[A-Za-z0-9]+$/.test(key) || /YOUR_|xxx|placeholder/i.test(key)) {
  bad('LIVEKIT_API_KEY must be the real key from LiveKit Cloud (starts with API…)')
}
if (!secret || secret.length < 20 || /your_|placeholder|changeme|xxx/i.test(secret)) {
  bad('LIVEKIT_API_SECRET must be the real secret from the same LiveKit project')
}

console.log('Applying LiveKit secrets to Supabase (values not printed)…')
console.log('URL host:', url.replace(/^wss:\/\//i, '').split('/')[0])
console.log('API key prefix:', key.slice(0, 3) + '…')
console.log('API key length:', key.length)
console.log('Secret length:', secret.length)

execFileSync(
  'npx',
  [
    'supabase',
    'secrets',
    'set',
    `LIVEKIT_URL=${url}`,
    `LIVEKIT_API_KEY=${key}`,
    `LIVEKIT_API_SECRET=${secret}`,
    '--project-ref',
    'geygxcnrxhzbisrhvhwf',
  ],
  { stdio: 'inherit', shell: true },
)

console.log('PASS secrets set')
console.log('Next: npx supabase functions deploy livekit-token --project-ref geygxcnrxhzbisrhvhwf')
