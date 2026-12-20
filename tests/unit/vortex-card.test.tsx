import { fireEvent, render, screen } from '@testing-library/react'
import { VortexCard } from '@/components/ui/vortex-card'
import { hydrationErrors } from '../helpers/hydrate'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

const REDUCE = '(prefers-reduced-motion: reduce)'
const FINE = '(hover: hover) and (pointer: fine)'

beforeEach(() => {
  mockMedia({ [REDUCE]: false, [FINE]: true })
  mockObserver()
})

describe('VortexCard', () => {
  test('reads as a tag, a heading and its text; the orbs and lines are hidden from screen readers', () => {
    const { container } = render(<VortexCard tag="01. Start" title="Hello there" description="Some words" />)
    expect(screen.getByRole('heading', { name: 'Hello there' })).toBeInTheDocument()
    expect(screen.getByText('01. Start')).toBeInTheDocument()
    expect(screen.getByText('Some words')).toBeInTheDocument()
    for (const orb of container.querySelectorAll('.wefik-vortex-orb')) expect(orb.closest('[aria-hidden="true"]')).not.toBeNull()
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  test('carries at most six orbs, one for each icon given', () => {
    const icons = Array.from({ length: 8 }, (_, i) => <i key={i}>{i}</i>)
    const { container, rerender } = render(<VortexCard icons={icons} />)
    expect(container.querySelectorAll('.wefik-vortex-orb')).toHaveLength(6)
    rerender(<VortexCard icons={icons.slice(0, 2)} />)
    expect(container.querySelectorAll('.wefik-vortex-orb')).toHaveLength(2)
  })

  test('scales everything inside with its width', () => {
    const { container } = render(<VortexCard width={500} />)
    const card = container.firstElementChild as HTMLElement
    expect(card.style.width).toBe('500px')
    expect(card.style.height).toBe('525px')
    expect(card.style.fontSize).toBe('16px')
  })

  test('the panel leans towards the pointer and straightens when it leaves', () => {
    const { container } = render(<VortexCard />)
    const card = container.firstElementChild as HTMLElement
    vi.spyOn(card, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 400, height: 400 } as DOMRect)
    fireEvent.pointerMove(card, { clientX: 400, clientY: 0 })
    expect(card.style.getPropertyValue('--tx')).toBe('-15.00')
    expect(card.style.getPropertyValue('--ty')).toBe('-15.00')
    fireEvent.pointerLeave(card)
    expect(card.style.getPropertyValue('--tx')).toBe('0')
  })

  test('with reduced motion it holds still: the orbs pause and the panel does not lean', () => {
    mockMedia({ [REDUCE]: true, [FINE]: true })
    const { container } = render(<VortexCard />)
    const card = container.firstElementChild as HTMLElement
    expect(card).toHaveAttribute('data-paused')
    fireEvent.pointerMove(card, { clientX: 10, clientY: 10 })
    expect(card.style.getPropertyValue('--tx')).toBe('')
  })

  test('the server and the browser draw the same funnel', async () => {
    expect(await hydrationErrors(<VortexCard />)).toEqual([])
  })
})
