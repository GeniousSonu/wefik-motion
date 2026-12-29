import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

const walk = (folder: string): string[] => readdirSync(folder).flatMap((name) => (statSync(join(folder, name)).isDirectory() ? walk(join(folder, name)) : [join(folder, name)]))

test('nothing the site serves names our repository', ({}, { project }) => {
  test.skip(project.name !== 'desktop', 'The files are the same for every browser.')
  const files = ['.next/static', '.next/server/app', 'public'].flatMap(walk).filter((file) => /\.(html|js|mjs|css|json|txt|xml|md|rsc|body|meta|svg|map)$/.test(file) && !file.endsWith('.nft.json'))
  expect(files.length).toBeGreaterThan(500)
  expect(files.filter((file) => /github\.com\/[\w-]*wefik|wefikofficial|GeniousSonu/i.test(readFileSync(file, 'utf8')))).toEqual([])
})

test('the old contributing page leads to the request page', async ({ page }) => {
  await page.goto('/docs/contributing')
  await expect(page).toHaveURL('/docs/request-a-component')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Request a component')
})

test('every page in the sitemap has one heading, a title, a description, its own address and valid structured data', async ({ request }, { project }) => {
  test.skip(project.name !== 'desktop', 'The files are the same for every browser.')
  test.setTimeout(120_000)
  const paths = [...(await (await request.get('/sitemap.xml')).text()).matchAll(/<loc>([^<]+)/g)].map(([, url]) => new URL(url).pathname)
  expect(paths.length).toBeGreaterThan(300)
  const faults: string[] = []
  for (const path of paths) {
    const response = await request.get(path)
    const html = await response.text()
    const wrong = (what: string) => faults.push(`${path}: ${what}`)
    if (response.status() !== 200) wrong(`status ${response.status()}`)
    if (html.match(/<h1[\s>]/g)?.length !== 1) wrong('not one h1')
    if (!/<title>[^<]{10,}/.test(html)) wrong('no title')
    if (!/name="description" content="[^"]{30,}/.test(html)) wrong('no description')
    const canonical = html.match(/rel="canonical" href="([^"]+)/)?.[1]
    if (!canonical || new URL(canonical).pathname !== path) wrong(`canonical ${canonical}`)
    if (/name="robots" content="[^"]*noindex/.test(html)) wrong('noindex')
    const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    if (!data.length) wrong('no structured data')
    for (const [, text] of data) if (!JSON.parse(text)['@context']) wrong('structured data without a context')
  }
  expect(faults).toEqual([])
})
