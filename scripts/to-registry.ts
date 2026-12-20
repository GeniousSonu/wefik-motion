import type { ComponentMeta, SharedItem } from '../catalog/types'

export function resolveBaseUrl(env: Record<string, string | undefined>): string {
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL
  const url = env.REGISTRY_URL || (vercel ? `https://${vercel}` : 'http://localhost:3000')
  return url.replace(/\/+$/, '')
}

/** Turns catalog data into a shadcn registry.json. */
export function toRegistry(catalog: ComponentMeta[], shared: SharedItem[], baseUrl: string, blocks: SharedItem[] = []) {
  const own = new Set([...catalog, ...shared, ...blocks].map((item) => item.name))

  const toItem = (item: SharedItem, type: string) => ({
    name: item.name,
    type,
    title: item.title,
    description: item.description,
    dependencies: item.dependencies,
    // A bare name would resolve to shadcn's own registry, so ours need full URLs.
    registryDependencies: item.registryDependencies.map((name) =>
      own.has(name) ? `${baseUrl}/r/${name}.json` : name,
    ),
    files: item.files,
    ...(item.css && { css: item.css }),
  })

  return {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'wefik-motion',
    homepage: baseUrl,
    items: [
      ...catalog.map((item) => toItem(item, 'registry:ui')),
      ...shared.map((item) => toItem(item, item.files[0].type)),
      ...blocks.map((item) => toItem(item, 'registry:block')),
    ],
  }
}
