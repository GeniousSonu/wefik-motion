import { catalog, sharedItems } from '@/catalog/index'
import { resolveBaseUrl, toRegistry } from '../../scripts/to-registry'

const registry = toRegistry(catalog, sharedItems, 'https://x.test')
const item = (name: string) => registry.items.find((entry) => entry.name === name)!

test('own dependencies are full URLs, shadcn ones stay bare', () => {
  expect(item('magnetic-button').registryDependencies).toContain('utils')
  expect(item('magnetic-button').registryDependencies).toContain('https://x.test/r/use-motion-safe.json')
  expect(item('magnetic-button').dependencies).toEqual(['motion'])
})

test('components are ui items and lib files keep their target', () => {
  expect(item('magnetic-button').type).toBe('registry:ui')
  expect(item('use-motion-safe').type).toBe('registry:hook')
  expect(item('springs').files[0].target).toBe('@lib/wefik/springs.ts')
})

test('every catalog and shared item is published once', () => {
  expect(registry.items).toHaveLength(catalog.length + sharedItems.length)
  expect(registry.homepage).toBe('https://x.test')
})

test('base URL comes from REGISTRY_URL, then Vercel, then localhost', () => {
  expect(resolveBaseUrl({ REGISTRY_URL: 'https://a.test/', VERCEL_PROJECT_PRODUCTION_URL: 'b.test' })).toBe('https://a.test')
  expect(resolveBaseUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'b.test' })).toBe('https://b.test')
  expect(resolveBaseUrl({})).toBe('http://localhost:3000')
})

test('keyframes travel with the component that needs them', () => {
  const needy = { ...catalog[0], name: 'needy', css: { '@keyframes wefik-spin': { to: { transform: 'rotate(1turn)' } } } }
  const needed = toRegistry([needy], sharedItems, 'https://x.test').items.find((entry) => entry.name === 'needy')!
  expect(needed.css).toHaveProperty('@keyframes wefik-spin')
  expect(item('magnetic-button').css).toBeUndefined()
})
