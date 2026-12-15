import { snapshotRelease } from './releases'
import { resolveBaseUrl } from './to-registry'

// Usage: pnpm release:snapshot 1.0.0  (after pnpm registry)
snapshotRelease('public/r', 'releases', process.argv[2] ?? '', resolveBaseUrl(process.env))
console.log(`releases/${process.argv[2]} written. Commit it.`)
