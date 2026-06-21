import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const docPath = join(root, 'docs', 'api-doc-frontend.md')
const apiDir = join(root, 'src', 'api')

function walk(dir) {
  return readdirSync(dir)
    .flatMap((entry) => {
      const fullPath = join(dir, entry)
      return statSync(fullPath).isDirectory() ? walk(fullPath) : [fullPath]
    })
    .filter((path) => path.endsWith('.ts'))
}

function normalizePath(path) {
  return path
    .replace(/\$\{[^}]+\}/g, '{x}')
    .replace(/\{[^}/]+\}/g, '{x}')
    .replace(/\?.*$/, '')
}

const doc = readFileSync(docPath, 'utf8')
const appendix = doc.split('## 附录：完整接口清单')[1]

if (!appendix) {
  throw new Error('Cannot find API appendix in docs/api-doc-frontend.md')
}

const documented = [...appendix.matchAll(/- `(?<method>GET|POST|PUT|PATCH|DELETE) (?<path>\/api\/v1\/[^`]+)`/g)]
  .map((match) => ({
    method: match.groups.method,
    path: match.groups.path
  }))

const source = walk(apiDir)
  .map((path) => readFileSync(path, 'utf8'))
  .join('\n')

const implemented = new Set(
  [...source.matchAll(/request\.(?<method>get|post|put|patch|delete)\((?<quote>['"`])(?<path>\/v1\/[^'"`]+)\k<quote>/g)]
    .map((match) => `${match.groups.method.toUpperCase()} ${normalizePath(`/api${match.groups.path}`)}`)
)

const missing = documented.filter((endpoint) => {
  return !implemented.has(`${endpoint.method} ${normalizePath(endpoint.path)}`)
})

console.log(`Documented endpoints: ${documented.length}`)
console.log(`Implemented endpoints: ${implemented.size}`)
console.log(`Missing endpoints: ${missing.length}`)

if (missing.length > 0) {
  for (const endpoint of missing) {
    console.log(`- ${endpoint.method} ${endpoint.path}`)
  }
  process.exit(1)
}
