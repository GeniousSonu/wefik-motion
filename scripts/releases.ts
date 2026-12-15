import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// Committed snapshots do not know which host will serve them.
const HOST = '__REGISTRY_URL__'
const jsonFiles = (dir: string) => readdirSync(dir).filter((file) => file.endsWith('.json'))

/** Freezes the built registry as releases/<version>/. */
export function snapshotRelease(builtDir: string, releasesDir: string, version: string, baseUrl: string) {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`Not a version like 1.2.3: "${version}"`)
  if (!existsSync(builtDir)) throw new Error(`Nothing built in ${builtDir}. Run pnpm registry first.`)
  const target = join(releasesDir, version)
  if (existsSync(target)) throw new Error(`Release ${version} already exists`)
  const files = jsonFiles(builtDir).map((file) => {
    const content = readFileSync(join(builtDir, file), 'utf8').replaceAll(`${baseUrl}/r/`, `${HOST}/r/v/${version}/`)
    // A release is permanent, so check it all before writing anything.
    if (/https?:\/\/[^"\s]+\/r\/(?!v\/)[a-z0-9-]+\.json/.test(content)) {
      throw new Error(`${file} was built for another address than ${baseUrl}. Run pnpm registry with the same REGISTRY_URL.`)
    }
    return [file, content]
  })
  mkdirSync(target, { recursive: true })
  for (const [file, content] of files) writeFileSync(join(target, file), content)
}

/** Copies every release to where the site serves it, filling in the host. */
export function publishReleases(releasesDir: string, outDir: string, baseUrl: string) {
  if (!existsSync(releasesDir)) return
  for (const version of readdirSync(releasesDir)) {
    mkdirSync(join(outDir, version), { recursive: true })
    for (const file of jsonFiles(join(releasesDir, version))) {
      const content = readFileSync(join(releasesDir, version, file), 'utf8').replaceAll(HOST, baseUrl)
      writeFileSync(join(outDir, version, file), content)
    }
  }
}
