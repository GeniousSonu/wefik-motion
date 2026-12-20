import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { GlassSurface } from '@/components/ui/glass-surface'
import { useRefraction } from '@/hooks/wefik/use-refraction'
import { mockMedia } from '../helpers/match-media'

vi.mock('@/hooks/wefik/use-refraction', () => ({ useRefraction: vi.fn(() => null) }))

const refraction = vi.mocked(useRefraction)
const map = { url: 'data:x', scale: 10, width: 44, height: 28 }
const root = () => screen.getByTestId('surface')
const backdrop = () => root().querySelector<HTMLElement>('[data-layer=backdrop]')!

beforeEach(() => {
  refraction.mockReset()
  refraction.mockReturnValue(null)
  mockMedia({})
})

test('is lite glass by default, with no filter markup', () => {
  render(<GlassSurface data-testid="surface">hello</GlassSurface>)
  expect(root()).toHaveAttribute('data-glass', 'lite')
  expect(root()).toHaveTextContent('hello')
  expect(root().querySelector('svg')).toBeNull()
})

test('refracts when asked and the hook returns a map', () => {
  refraction.mockReturnValue(map)
  render(<GlassSurface data-testid="surface" refract />)
  expect(root()).toHaveAttribute('data-glass', 'refract')
  expect(root().querySelector('feImage')).toHaveAttribute('href', 'data:x')
  // Pixels, not percentages: a percentage is measured against the zero-size svg and smears the lens.
  expect(root().querySelector('feImage')).toHaveAttribute('width', '44')
  expect(root().querySelector('feImage')).toHaveAttribute('height', '28')
  expect(root().querySelector('feDisplacementMap')).toHaveAttribute('scale', '10')
  const id = root().querySelector('filter')!.id
  expect(backdrop().style.backdropFilter).toContain(`url("#${id}")`)
})

test('without refract the hook is told to stay off', () => {
  render(<GlassSurface data-testid="surface" radius={20} />)
  expect(refraction).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ enabled: false, radius: 20 }))
  expect(root()).toHaveAttribute('data-glass', 'lite')
})

test('under reduced transparency it is solid, with no backdrop filter', () => {
  mockMedia({ '(prefers-reduced-transparency: reduce)': true })
  refraction.mockReturnValue(map)
  render(<GlassSurface data-testid="surface" refract />)
  expect(root()).toHaveAttribute('data-glass', 'solid')
  expect(backdrop().style.backdropFilter).toBe('')
  expect(root().querySelector('svg')).toBeNull()
})

test('the server markup is the lite markup even when refraction is asked for', async () => {
  const actual = await vi.importActual<typeof import('@/hooks/wefik/use-refraction')>('@/hooks/wefik/use-refraction')
  refraction.mockImplementation(actual.useRefraction)
  const html = renderToString(<GlassSurface refract>x</GlassSurface>)
  expect(html).toContain('data-glass="lite"')
  expect(html).not.toContain('<svg')
})

test('passes theme, className and props to the root', () => {
  render(<GlassSurface data-testid="surface" theme="dark" className="extra" id="panel" />)
  expect(root()).toHaveAttribute('data-theme', 'dark')
  expect(root()).toHaveClass('extra')
  expect(root()).toHaveAttribute('id', 'panel')
})

test('a lens splits colour: one bend per channel, red further than blue, added back together', () => {
  refraction.mockReturnValue(map)
  render(<GlassSurface data-testid="surface" refract dispersion={0.2} />)
  const scales = [...root().querySelectorAll('feDisplacementMap')].map((node) => Number(node.getAttribute('scale')))
  expect(scales).toEqual([10, 12, 8])
  expect(root().querySelectorAll('feColorMatrix')).toHaveLength(3)
  expect(root().querySelectorAll('feBlend')).toHaveLength(2)
})

test('no layer uses a blend mode, which would hide the backdrop from the glass', () => {
  refraction.mockReturnValue(map)
  render(<GlassSurface data-testid="surface" refract />)
  for (const layer of root().querySelectorAll<HTMLElement>('[data-layer]')) expect(layer.style.mixBlendMode).toBe('')
})

test('the glint follows the pointer over its host, and fades when it leaves', () => {
  mockMedia({ '(hover: hover) and (pointer: fine)': true })
  render(
    <div data-glass-host="" data-testid="host">
      <GlassSurface data-testid="surface" />
    </div>,
  )
  vi.spyOn(root(), 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 200, height: 100 } as DOMRect)
  fireEvent.pointerMove(screen.getByTestId('host'), { clientX: 50, clientY: 25 })
  expect(root().style.getPropertyValue('--glass-lx')).toBe('25%')
  expect(root().style.getPropertyValue('--glass-ly')).toBe('25%')
  expect(root().style.getPropertyValue('--glass-glint')).toBe('1')
  fireEvent.pointerLeave(screen.getByTestId('host'))
  expect(root().style.getPropertyValue('--glass-glint')).toBe('0')
})

test('can render as a span, so it can sit inside a button', () => {
  render(<GlassSurface data-testid="surface" as="span" />)
  expect(root().tagName).toBe('SPAN')
})
