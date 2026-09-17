import { execSync } from 'child_process'

const out = execSync('npx supabase secrets list -o json', { encoding: 'utf8' })
const parsed = JSON.parse(out)
const names = (parsed.secrets || []).map((s) => s.name).sort()
console.log(names.join('\n'))
for (const n of ['LIVEKIT_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET']) {
  console.log(`${n}_present=${names.includes(n)}`)
}
