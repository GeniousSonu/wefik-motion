// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { publishReleases, snapshotRelease } from '../../scripts/releases'

const base = 'https://example.test'
let root: string
let built: string
let releases: string
let out: string
const item = { name: 'a', registryDependencies: ['utils', `${base}/r/b.json`] }
const read = (path: string) => readFileSync(path, 'utf8')

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'wefik-releases-'))
  built = join(root, 'built')
  releases = join(root, 'releases')
  out = join(root, 'out')
  snapshotDir()
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

function snapshotDir() {
  rmSync(built, { recursive: true, force: true })
  mkdirSync(built, { recursive: true })
  writeFileSync(join(built, 'a.json'), JSON.stringify(item))
}

test('a snapshot points its own dependencies at the same version, on whatever host serves it', () => {
  snapshotRelease(built, releases, '1.0.0', base)
  publishReleases(releases, out, 'https://live.test')
  const published = JSON.parse(read(join(out, '1.0.0', 'a.json')))
  expect(published.registryDependencies).toEqual(['utils', 'https://live.test/r/v/1.0.0/b.json'])
  expect(read(join(releases, '1.0.0', 'a.json'))).not.toContain(base)
})

test('refuses to overwrite a released version', () => {
  snapshotRelease(built, releases, '1.0.0', base)
  expect(() => snapshotRelease(built, releases, '1.0.0', base)).toThrow(/already exists/)
})

test.each(['../x', 'latest', '1.0', ''])('refuses %o as a version', (version) => {
  expect(() => snapshotRelease(built, releases, version, base)).toThrow(/version/i)
})

test('refuses to snapshot when nothing has been built', () => {
  rmSync(built, { recursive: true, force: true })
  expect(() => snapshotRelease(built, releases, '1.0.0', base)).toThrow(/pnpm registry/)
})

test('publishing with no releases yet does nothing', () => {
  expect(() => publishReleases(releases, out, base)).not.toThrow()
})

test('refuses a build made for another address, and leaves nothing behind', () => {
  expect(() => snapshotRelease(built, releases, '1.0.0', 'https://other.test')).toThrow(/pnpm registry/)
  expect(() => read(join(releases, '1.0.0', 'a.json'))).toThrow()
  snapshotRelease(built, releases, '1.0.0', base)
})
