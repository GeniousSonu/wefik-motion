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
