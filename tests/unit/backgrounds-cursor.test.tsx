/**
 * Tests for batch: backgrounds-cursor
 *
 * Covers all 21 components:
 * Backgrounds: dot-grid, grid-beams, soft-gradient, star-field, meteor-lines,
 *              retro-floor, wave-layers, hex-cells, conic-beam, rain-glass,
 *              paper-texture, blueprint-grid, circuit-traces, contour-pattern,
 *              snow-drift, bubble-rise
 * Cursors: trail-cursor, blend-cursor, label-cursor, crosshair-cursor, pixel-cursor
 */

import { fireEvent, render, screen } from '@testing-library/react'
import { act } from 'react'

// jsdom does not ship ResizeObserver; guard components with typeof check instead.
import { DotGrid } from '@/components/ui/dot-grid'
import { GridBeams } from '@/components/ui/grid-beams'
import { SoftGradient } from '@/components/ui/soft-gradient'
import { StarField } from '@/components/ui/star-field'
import { MeteorLines } from '@/components/ui/meteor-lines'
import { RetroFloor } from '@/components/ui/retro-floor'
import { WaveLayers } from '@/components/ui/wave-layers'
import { HexCells } from '@/components/ui/hex-cells'
import { ConicBeam } from '@/components/ui/conic-beam'
import { RainGlass } from '@/components/ui/rain-glass'
import { PaperTexture } from '@/components/ui/paper-texture'
import { BlueprintGrid } from '@/components/ui/blueprint-grid'
import { CircuitTraces } from '@/components/ui/circuit-traces'
import { ContourPattern } from '@/components/ui/contour-pattern'
import { SnowDrift } from '@/components/ui/snow-drift'
import { BubbleRise } from '@/components/ui/bubble-rise'
import { TrailCursor } from '@/components/ui/trail-cursor'
import { BlendCursor } from '@/components/ui/blend-cursor'
import { LabelCursor } from '@/components/ui/label-cursor'
import { CrosshairCursor } from '@/components/ui/crosshair-cursor'
import { PixelCursor } from '@/components/ui/pixel-cursor'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

// Fine-pointer + motion OK
const mouse = () =>
  mockMedia({
    '(hover: hover) and (pointer: fine)': true,
    '(prefers-reduced-motion: reduce)': false,
  })

// Reduced motion
const noMotion = () =>
  mockMedia({
    '(hover: hover) and (pointer: fine)': true,
    '(prefers-reduced-motion: reduce)': true,
  })

afterEach(() => document.body.replaceChildren())

// ─── Pure-CSS/SVG backgrounds (no canvas, no motion dependency) ────────────────

describe.each([
  ['GridBeams', (p: object) => <GridBeams {...p} data-testid="bg" />],
  ['SoftGradient', (p: object) => <SoftGradient {...p} data-testid="bg" />],
  ['MeteorLines', (p: object) => <MeteorLines {...p} data-testid="bg" />],
  ['RetroFloor', (p: object) => <RetroFloor {...p} data-testid="bg" />],
  ['WaveLayers', (p: object) => <WaveLayers {...p} data-testid="bg" />],
  ['ConicBeam', (p: object) => <ConicBeam {...p} data-testid="bg" />],
  ['PaperTexture', (p: object) => <PaperTexture {...p} data-testid="bg" />],
  ['CircuitTraces', (p: object) => <CircuitTraces {...p} data-testid="bg" />],
  ['ContourPattern', (p: object) => <ContourPattern {...p} data-testid="bg" />],
] as const)('%s', (name, make) => {
  test('renders a container that accepts children', () => {
    mockMedia({})
    render(make({} as object))
    render(<>{make({ children: <span>content</span> } as object)}</>)
    screen.getAllByText('content')
  })

  test('forwards className prop', () => {
    mockMedia({})
    render(make({ className: 'test-cls' } as object))
    expect(document.querySelector('.test-cls')).toBeTruthy()
  })
})

// ─── Canvas backgrounds ────────────────────────────────────────────────────────

describe.each([
  ['DotGrid', (p: object) => <DotGrid {...p} data-testid="bg" />],
  ['StarField', (p: object) => <StarField {...p} data-testid="bg" />],
  ['HexCells', (p: object) => <HexCells {...p} data-testid="bg" />],
  ['RainGlass', (p: object) => <RainGlass {...p} data-testid="bg" />],
  ['SnowDrift', (p: object) => <SnowDrift {...p} data-testid="bg" />],
  ['BubbleRise', (p: object) => <BubbleRise {...p} data-testid="bg" />],
] as const)('%s (canvas)', (_, make) => {
  test('renders a <canvas> element', () => {
    mockMedia({})
    mockObserver()
    render(make({}))
    expect(document.querySelector('canvas')).toBeTruthy()
  })

  test('renders children above the canvas', () => {
    mockMedia({})
    mockObserver()
    render(make({ children: <span>over-canvas</span> }))
    screen.getByText('over-canvas')
  })
})

// ─── DotGrid: pointer event wires up without setState ─────────────────────────

test('DotGrid does not throw when pointermove fires', () => {
  mouse()
  mockObserver()
  const { getByTestId } = render(<DotGrid data-testid="dg" />)
  expect(() => {
    act(() => {
      getByTestId('dg').dispatchEvent(
        new PointerEvent('pointermove', { clientX: 50, clientY: 50, bubbles: true }),
      )
    })
  }).not.toThrow()
})

// ─── BlueprintGrid: the crosshair ────────────────────────────

test('BlueprintGrid reads out where the mouse is, and stops when it leaves', () => {
  mockMedia({})
  mockObserver()
  const { container } = render(<BlueprintGrid data-testid="bp" />)
  const grid = screen.getByTestId('bp')
  fireEvent.pointerMove(grid, { clientX: 30, clientY: 12, pointerType: 'mouse' })
  const label = container.querySelector<HTMLElement>('.font-mono')!
  expect(label).toHaveTextContent('30, 12')
  expect(label.style.opacity).toBe('1')
  fireEvent.pointerLeave(grid)
  expect(label.style.opacity).toBe('0')
})

// ─── ContourPattern: pattern prop changes background-image ────────────────────

test.each(['dots', 'checks', 'stripes', 'cross', 'zigzag', 'triangles'] as const)(
  'ContourPattern draws %s as a shape cut out of the text colour',
  (p) => {
    mockMedia({})
    const { container } = render(<ContourPattern pattern={p} />)
    const sheet = container.querySelector<HTMLElement>('[aria-hidden] > span')!
    expect(sheet.style.maskImage || sheet.style.webkitMaskImage).toContain('data:image/svg+xml')
  },
)

test('ContourPattern vignette fades the pattern itself, whatever the background', () => {
  mockMedia({})
  const { container } = render(<ContourPattern vignette />)
  const sheet = container.querySelector<HTMLElement>('[aria-hidden]')!
  expect(sheet.style.maskImage || sheet.style.webkitMaskImage).toContain('radial-gradient')
})

// ─── CircuitTraces: the layout ─────────────────────────────────────────

test('CircuitTraces lays out the same board for the same seed, and never crosses two traces', () => {
  mockMedia({})
  const board = (seed: number) => {
    const { container, unmount } = render(<CircuitTraces seed={seed} speed={0} />)
    const paths = [...container.querySelectorAll('path')].map((path) => path.getAttribute('d')!)
    unmount()
    return paths
  }
  expect(board(7)).toEqual(board(7))
  expect(board(7)).not.toEqual(board(8))
  const points = board(7).flatMap((path) => path.slice(1).split('L'))
  expect(points.length).toBeGreaterThan(100)
  expect(new Set(points).size).toBe(points.length)
})

// ─── MeteorLines: count prop changes rendered meteor count ────────────────────

test('MeteorLines count=5 renders exactly 5 meteors', () => {
  mockMedia({})
  const { container } = render(<MeteorLines count={5} data-testid="ml" />)
  const meteors = container.querySelectorAll('.wefik-meteor')
  expect(meteors.length).toBe(5)
})

// ─── ConicBeam: speed=0 still renders ─────────────────────────────────────────

test('ConicBeam renders with speed=0', () => {
  mockMedia({})
  render(<ConicBeam speed={0} data-testid="cb" />)
  expect(document.querySelector('[data-testid="cb"]')).toBeTruthy()
})

// ─── SoftGradient: grain prop toggles the filter ──────────────────────────────

test('SoftGradient with grain=false omits the SVG filter', () => {
  mockMedia({})
  const { container } = render(<SoftGradient grain={false} data-testid="sg" />)
  expect(container.querySelector('svg')).toBeFalsy()
})

// ─── Cursor components: only render on fine pointer ───────────────────────────

describe.each([
  ['TrailCursor', (p: object) => <TrailCursor {...p} data-testid="cur"><span>x</span></TrailCursor>],
  ['BlendCursor', (p: object) => <BlendCursor {...p} data-testid="cur"><span>x</span></BlendCursor>],
  ['LabelCursor', (p: object) => <LabelCursor {...p} data-testid="cur"><span>x</span></LabelCursor>],
  ['CrosshairCursor', (p: object) => <CrosshairCursor {...p} data-testid="cur"><span>x</span></CrosshairCursor>],
  ['PixelCursor', (p: object) => <PixelCursor {...p} data-testid="cur"><span>x</span></PixelCursor>],
] as const)('%s', (_, make) => {
  test('renders children on coarse pointer', () => {
    mockMedia({ '(hover: hover) and (pointer: fine)': false })
    render(make({}))
    screen.getByText('x')
  })

  test('renders children on fine pointer', () => {
    mouse()
    render(make({}))
    screen.getByText('x')
  })
})

// ─── TrailCursor: hides OS cursor via cursor:none on fine pointer ──────────────

test('TrailCursor sets cursor:none on fine pointer', () => {
  mouse()
  const { getByTestId } = render(<TrailCursor data-testid="tc" />)
  expect(getByTestId('tc').style.cursor).toBe('none')
})

test('TrailCursor does not set cursor:none on coarse pointer', () => {
  mockMedia({ '(hover: hover) and (pointer: fine)': false })
  const { getByTestId } = render(<TrailCursor data-testid="tc" />)
  expect(getByTestId('tc').style.cursor || '').not.toBe('none')
})

// ─── BlendCursor: disc element present on fine pointer ────────────────────────

test('BlendCursor renders the blend disc on fine pointer', () => {
  mouse()
  render(<BlendCursor data-testid="bc" />)
  expect(document.querySelector('.wefik-blend-disc')).toBeTruthy()
})

test('BlendCursor follows a finger too, and leaves the page scrollable', () => {
  mockMedia({ '(hover: hover) and (pointer: fine)': false })
  render(<BlendCursor data-testid="bc" />)
  const [box, disc] = [screen.getByTestId('bc'), document.querySelector<HTMLElement>('.wefik-blend-disc')!]
  fireEvent.pointerEnter(box, { pointerType: 'touch', clientX: 40, clientY: 40 })
  expect(disc.style.opacity).toBe('1')
  expect(box.style.touchAction).toBe('pan-y')
  fireEvent.pointerLeave(box)
  expect(disc.style.opacity).toBe('0')
})

test('with reduced motion the ordinary cursor stays', () => {
  mockMedia({ '(hover: hover) and (pointer: fine)': true, '(prefers-reduced-motion: reduce)': true })
  render(<><BlendCursor data-testid="a" /><LabelCursor data-testid="b" /><TrailCursor data-testid="c" /></>)
  for (const id of ['a', 'b', 'c']) expect(screen.getByTestId(id).style.cursor).not.toBe('none')
})

// ─── LabelCursor: data-cursor-label API ───────────────────────────────────────

test('LabelCursor renders without throwing when defaultLabel is empty', () => {
  mouse()
  expect(() => render(<LabelCursor defaultLabel="" data-testid="lc" />)).not.toThrow()
})

test('LabelCursor shows defaultLabel pill when provided', () => {
  mouse()
  render(<LabelCursor defaultLabel="Drag" data-testid="lc" />)
  expect(document.querySelector('.wefik-label-pill')).toBeTruthy()
})

// ─── CrosshairCursor: line elements present ───────────────────────────────────

test('CrosshairCursor renders horizontal and vertical lines on fine pointer', () => {
  mouse()
  render(<CrosshairCursor data-testid="cc" />)
  expect(document.querySelector('.wefik-ch-h')).toBeTruthy()
  expect(document.querySelector('.wefik-ch-v')).toBeTruthy()
})

test('CrosshairCursor showCoords=false omits the coordinate label', () => {
  mouse()
  render(<CrosshairCursor showCoords={false} data-testid="cc" />)
  expect(document.querySelector('.wefik-ch-coords')).toBeFalsy()
})

// ─── PixelCursor: canvas present, children elevated ───────────────────────────

test('PixelCursor renders a canvas', () => {
  mouse()
  mockObserver()
  render(<PixelCursor data-testid="pc" />)
  expect(document.querySelector('canvas')).toBeTruthy()
})

test('PixelCursor places children in a z-elevated div', () => {
  mouse()
  mockObserver()
  render(<PixelCursor><span data-testid="child">hi</span></PixelCursor>)
  const child = screen.getByTestId('child')
  const parent = child.closest('.relative') as HTMLElement
  expect(parent).toBeTruthy()
  expect(parent.style.zIndex === '10' || parent.className.includes('z-10')).toBe(true)
})

// ─── Reduced motion: canvas components pause loop ─────────────────────────────

test.each([
  ['SnowDrift', () => <SnowDrift data-testid="sm" />],
  ['BubbleRise', () => <BubbleRise data-testid="sm" />],
])('%s does not throw under prefers-reduced-motion', (_, make) => {
  noMotion()
  const obs = mockObserver()
  expect(() => {
    render(make())
    obs.show(true)
  }).not.toThrow()
})
