import { render, screen } from '@testing-library/react'
import { existsSync, readFileSync } from 'node:fs'
import { Header } from '@/components/docs/Header'
import { Logo } from '@/components/docs/Logo'

vi.mock('next/navigation', () => ({ usePathname: () => '/', useRouter: () => ({ push: vi.fn() }) }))

test('the mark is three stacked diamonds, each stronger and lower than the one behind, and it is decorative', () => {
  const { container } = render(<Logo />)
  const svg = container.querySelector('svg')!
  expect(svg).toHaveAttribute('aria-hidden', 'true')
  const layers = [...svg.querySelectorAll('path')]
  expect(layers).toHaveLength(3)
  const strength = layers.map((layer) => Number(layer.getAttribute('opacity') ?? 1))
  expect([...strength].sort((a, b) => a - b)).toEqual(strength)
  expect(strength.at(-1)).toBe(1)
  // Lower on the page means a larger first y in each path.
  const top = layers.map((layer) => Number(layer.getAttribute('d')!.match(/^M[\d.]+ ?([\d.]+)/)![1]))
  expect([...top].sort((a, b) => a - b)).toEqual(top)
})

test('every layer is painted with a gradient that the mark itself defines', () => {
  const { container } = render(<Logo />)
  const svg = container.querySelector('svg')!
  const gradient = svg.querySelector('linearGradient')!
  expect(gradient.querySelectorAll('stop')).toHaveLength(2)
  for (const layer of svg.querySelectorAll('path')) expect(layer.getAttribute('fill')).toBe(`url(#${gradient.id})`)
})

test('the header shows that mark beside the name, not an image file', () => {
  const { container } = render(<Header />)
  const home = screen.getByRole('link', { name: 'Wefik Motion' })
  expect(home.querySelector('svg path')).not.toBeNull()
  expect(container.querySelector('img')).toBeNull()
})

test('the website’s own logo files are no longer part of this site', () => {
  expect(existsSync('public/wefik-mark.png')).toBe(false)
  expect(existsSync('src/app/icon.png')).toBe(false)
  const icon = readFileSync('src/app/icon.svg', 'utf8')
  expect(icon).toContain('xmlns="http://www.w3.org/2000/svg"')
  expect(icon.match(/<path/g)).toHaveLength(3)
  expect(icon).not.toContain('<circle')
})
