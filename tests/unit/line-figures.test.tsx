import { act, fireEvent, render, screen } from '@testing-library/react'
import type { ComponentType } from 'react'
import { LineAbacus } from '@/components/ui/line-abacus'
import { LineBalance } from '@/components/ui/line-balance'
import { LineBlinds } from '@/components/ui/line-blinds'
import { LineBook } from '@/components/ui/line-book'
import { LineCradle } from '@/components/ui/line-cradle'
import { LineGears } from '@/components/ui/line-gears'
import { LineLift } from '@/components/ui/line-lift'
import { LineStrings } from '@/components/ui/line-strings'
import { LineConveyor } from '@/components/ui/line-conveyor'
import { LineDock } from '@/components/ui/line-dock'
import { LineDominoes } from '@/components/ui/line-dominoes'
import { LineDrawers } from '@/components/ui/line-drawers'
import { LineFaders } from '@/components/ui/line-faders'
import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineKeys } from '@/components/ui/line-keys'
import { LineLayers } from '@/components/ui/line-layers'
import { LinePins } from '@/components/ui/line-pins'
import { LinePlatter } from '@/components/ui/line-platter'
import { mockMedia } from '../helpers/match-media'
import { mockRaf } from '../helpers/raf'

const REDUCE = '(prefers-reduced-motion: reduce)'
const figures: [string, ComponentType<LineFigureProps>][] = [
  ['keys', LineKeys],
  ['platter', LinePlatter],
  ['layers', LineLayers],
  ['dominoes', LineDominoes],
  ['conveyor', LineConveyor],
  ['pins', LinePins],
  ['drawers', LineDrawers],
  ['faders', LineFaders],
  ['dock', LineDock],
  ['abacus', LineAbacus],
  ['balance', LineBalance],
  ['blinds', LineBlinds],
  ['book', LineBook],
  ['cradle', LineCradle],
  ['gears', LineGears],
  ['lift', LineLift],
  ['strings', LineStrings],
]

describe.each(figures)('line %s', (_, Figure) => {
  const stage = () => screen.getByRole('group')
  const readout = () => screen.getByRole('status')
  const drawing = (container: HTMLElement) => container.querySelector('svg')!.innerHTML

  test('draws a figure at rest, answers the arrow keys and returns on Escape', () => {
    mockMedia({ [REDUCE]: true })
    const { container } = render(<Figure />)
    expect(container.querySelectorAll('svg path, svg circle, svg ellipse').length).toBeGreaterThan(5)
    expect(readout()).toHaveTextContent('rest')
    expect(drawing(container)).not.toMatch(/NaN|Infinity|undefined/)
    fireEvent.keyDown(stage(), { key: 'ArrowRight' })
    expect(readout()).not.toHaveTextContent('rest')
    fireEvent.keyDown(stage(), { key: 'ArrowRight' })
    expect(drawing(container)).not.toMatch(/NaN|Infinity|undefined/)
    fireEvent.keyDown(stage(), { key: 'Escape' })
    expect(readout()).toHaveTextContent('rest')
  })

  test('takes a new intensity and leaves no frame behind', () => {
    mockMedia({ [REDUCE]: false })
    const raf = mockRaf()
    const { rerender, unmount, container } = render(<Figure autoplay={false} />)
    rerender(<Figure autoplay={false} intensity={1} />)
    fireEvent.keyDown(stage(), { key: 'ArrowRight' })
    act(() => raf.frame(performance.now() + 100))
    expect(drawing(container)).not.toMatch(/NaN|Infinity|undefined/)
    unmount()
    expect(raf.pending()).toBe(0)
  })
})
