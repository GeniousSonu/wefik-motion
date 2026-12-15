import { render, screen } from '@testing-library/react'
import { existsSync, readFileSync } from 'node:fs'
import { Header } from '@/components/docs/Header'
import { Logo } from '@/components/docs/Logo'

vi.mock('next/navigation', () => ({ usePathname: () => '/', useRouter: () => ({ push: vi.fn() }) }))

test('the mark is a ball with a trail behind it, and it is decorative', () => {
  const { container } = render(<Logo />)
  const svg = container.querySelector('svg')!
  expect(svg).toHaveAttribute('aria-hidden', 'true')
  const balls = [...svg.querySelectorAll('circle')]
  expect(balls).toHaveLength(3)
  // Each ball is bigger, nearer and stronger than the one before it.
  const radius = balls.map((ball) => Number(ball.getAttribute('r')))
  const centre = balls.map((ball) => Number(ball.getAttribute('cx')))
  const strength = balls.map((ball) => Number(ball.getAttribute('opacity') ?? 1))
  expect([...radius].sort((a, b) => a - b)).toEqual(radius)
  expect([...centre].sort((a, b) => a - b)).toEqual(centre)
  expect([...strength].sort((a, b) => a - b)).toEqual(strength)
  expect(strength.at(-1)).toBe(1)
})

test('the header shows that mark beside the name, not an image file', () => {
  const { container } = render(<Header />)
  const home = screen.getByRole('link', { name: 'Wefik Motion' })
  expect(home.querySelector('svg circle')).not.toBeNull()
  expect(container.querySelector('img')).toBeNull()
})

test('the website’s own logo files are no longer part of this site', () => {
  expect(existsSync('public/wefik-mark.png')).toBe(false)
  expect(existsSync('src/app/icon.png')).toBe(false)
  const icon = readFileSync('src/app/icon.svg', 'utf8')
  expect(icon).toContain('<circle')
  expect(icon).toContain('xmlns="http://www.w3.org/2000/svg"')
})
