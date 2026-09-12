import { readFileSync, writeFileSync } from 'node:fs'

const path = 'src/data/mock/designers.ts'
let s = readFileSync(path, 'utf8')
s = s.replace(/featured: (true|false),\r?\n    location:/g, (_, featured) => {
  const clients = featured === 'true' ? 180 : 95
  return `featured: ${featured},\n    verified: true,\n    clientsServed: ${clients},\n    location:`
})
writeFileSync(path, s)
console.log('patched')
