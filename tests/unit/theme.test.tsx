import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { readFileSync } from 'node:fs'
import { ThemeToggle } from '@/components/docs/ThemeToggle'
import { resolveTheme, themeScript } from '@/lib/theme'
import { mockMedia } from '../helpers/match-media'

const DARK = '(prefers-color-scheme: dark)'
const html = () => document.documentElement

beforeEach(() => {
  html().className = ''
  localStorage.clear()
})

test('a stored choice wins, otherwise the system preference', () => {
  expect(resolveTheme(null, true)).toBe('dark')
  expect(resolveTheme('light', true)).toBe('light')
  expect(resolveTheme('junk', false)).toBe('light')
})

test('the head script applies the theme before React loads', () => {
  mockMedia({ [DARK]: true })
  new Function(themeScript)()
  expect(html()).toHaveClass('dark')
})

test('the head script survives blocked storage', () => {
  mockMedia({ [DARK]: true })
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  new Function(themeScript)()
  expect(html()).toHaveClass('dark')
})

test('the toggle flips the theme and remembers it', async () => {
  render(<ThemeToggle />)
  await userEvent.click(screen.getByRole('button', { name: /theme/i }))
  expect(html()).toHaveClass('dark')
  expect(localStorage.getItem('theme')).toBe('dark')
})

test('the toggle still works when storage throws', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked')
  })
  render(<ThemeToggle />)
  await userEvent.click(screen.getByRole('button', { name: /theme/i }))
  expect(html()).toHaveClass('dark')
})

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

test.each([':root', '.dark'])('%s text colours have at least 4.5:1 contrast', (selector) => {
  const css = readFileSync('src/app/globals.css', 'utf8')
  const block = css.slice(css.indexOf(`${selector} {`)).split('}')[0]
  const token = (name: string) => block.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))![1]
  for (const text of ['fg', 'muted', 'accent']) {
    for (const surface of ['bg', 'surface', 'raised']) {
      const [light, dark] = [luminance(token(text)), luminance(token(surface))].sort((a, b) => b - a)
      expect((light + 0.05) / (dark + 0.05), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5)
    }
  }
})
