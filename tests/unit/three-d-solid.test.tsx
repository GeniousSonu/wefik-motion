import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CarouselRing, ringRadius } from '@/components/ui/carousel-ring'
import { CubeGallery, nearestTurn } from '@/components/ui/cube-gallery'
import { evenDots, toBall } from '@/components/ui/dot-globe'
import { FoldPanel } from '@/components/ui/fold-panel'
import { IsometricStack } from '@/components/ui/isometric-stack'
import { LayeredText } from '@/components/ui/layered-text'
import { PixelImage, pixelSteps } from '@/components/ui/pixel-image'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'
import { mockRaf } from '../helpers/raf'

beforeEach(() => {
  mockMedia({ '(prefers-reduced-motion: reduce)': true })
  mockObserver()
})

const faces = ['A', 'B', 'C', 'D', 'E', 'F'].map((alt) => ({ src: `/${alt}.webp`, alt }))

test.each([
  [350, 0, 360],
  [-350, 0, -360],
  [24, -66, -66],
  [200, -156, 204],
])('from %d the shortest way to %d is %d', (from, to, result) => {
  expect(nearestTurn(from, to)).toBe(result)
})

test('the cube is stepped by buttons and arrow keys, wraps round, and names one face at a time', async () => {
  const { container } = render(<CubeGallery faces={faces} />)
  await userEvent.click(screen.getByRole('button', { name: 'Previous picture' }))
  expect(container.querySelector('[aria-live]')).toHaveTextContent('F')
  await userEvent.keyboard('{ArrowRight}{ArrowRight}')
  expect(container.querySelector('[aria-live]')).toHaveTextContent('B')
  expect(screen.getAllByRole('img').map((image) => image.getAttribute('alt'))).toEqual(['B'])
})

test('ring cards meet with the gap asked for', () => {
  const radius = ringRadius(9, 170, 18)
  // The chord between the middles of two neighbours, measured on the flat faces.
  expect(2 * radius * Math.tan(Math.PI / 9)).toBeCloseTo(188)
})

test('only the front card of the ring can be reached, and the buttons bring the next one round', () => {
  const raf = mockRaf()
  const observer = mockObserver()
  render(<CarouselRing labels={['One', 'Two', 'Three', 'Four']} items={[1, 2, 3, 4].map((n) => <a key={n} href={`#${n}`}>{n}</a>)} />)
  observer.show()
  const reachable = () => [...document.querySelectorAll('[aria-roledescription="slide"]:not([inert])')].map((slide) => slide.getAttribute('aria-label'))
  expect(reachable()).toEqual(['One'])
  fireEvent.click(screen.getByRole('button', { name: 'Next' }))
  act(() => {
    for (let i = 1; i < 5; i++) raf.frame(1000 + i * 16)
  })
  expect(reachable()).toEqual(['Two'])
})

test('the panel says whether it is open, from inside and from outside', async () => {
  const onOpenChange = vi.fn()
  const { rerender } = render(<FoldPanel cover="Letter" folds={['Dear you']} onOpenChange={onOpenChange} />)
  const cover = screen.getByRole('button', { name: 'Letter' })
  await userEvent.click(cover)
  expect(cover).toHaveAttribute('aria-expanded', 'true')
  expect(onOpenChange).toHaveBeenCalledWith(true)
  rerender(<FoldPanel cover="Letter" folds={['Dear you']} open={false} />)
  expect(cover).toHaveAttribute('aria-expanded', 'false')
})

test('tabbing to a layer picks it', async () => {
  render(<IsometricStack layers={[{ title: 'Roof' }, { title: 'Wall' }]} />)
  await userEvent.tab()
  await userEvent.tab()
  expect(screen.getByRole('button', { name: 'Wall' })).toHaveAttribute('aria-pressed', 'true')
  expect(document.querySelectorAll('[data-picked]')).toHaveLength(1)
})

test('layered text is read once, however thick it is', () => {
  const { container } = render(<LayeredText text="Solid" layers={9} />)
  expect(container.querySelectorAll('.wefik-layered > span')).toHaveLength(9)
  expect(container.querySelectorAll('.wefik-layered > span:not([aria-hidden="true"])')).toHaveLength(1)
})

test('places land where they should on the globe, and the dots do not crowd', () => {
  expect(toBall([0, 0]).map(Math.round)).toEqual([0, -0, 1])
  expect(toBall([0, 90]).map(Math.round)).toEqual([1, -0, 0])
  expect(Math.round(toBall([90, 0])[1])).toBe(-1)
  const dots = evenDots(300)
  for (const [x, y, z] of dots) expect(Math.hypot(x, y, z)).toBeCloseTo(1)
  const caps = [dots.filter((dot) => dot[1] > 0.8).length, dots.filter((dot) => Math.abs(dot[1]) < 0.1).length]
  expect(caps[0]).toBe(caps[1])
})

test('blocks halve until the picture is sharp, and the picture is always there', () => {
  expect(pixelSteps(64)).toEqual([64, 32, 16, 8, 4, 2, 1])
  expect(pixelSteps(0)).toEqual([2, 1])
  render(<PixelImage src="/a.webp" alt="A rose" trigger="hover" />)
  expect(screen.getByRole('img', { name: 'A rose' })).toHaveAttribute('src', '/a.webp')
})
