import { render, screen } from '@testing-library/react'
import { NeonPanes } from '@/components/ui/neon-panes'
import NeonPanesDemo from '@/catalog/neon-panes/demo'
import { hydrationErrors } from '../helpers/hydrate'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

const REDUCE = '(prefers-reduced-motion: reduce)'

beforeEach(() => {
  mockMedia({ [REDUCE]: false })
  mockObserver()
})

describe('NeonPanes', () => {
  test('shows its content over a row of panes hidden from screen readers', () => {
    const { container } = render(
      <NeonPanes count={6}>
        <h1>Hello</h1>
      </NeonPanes>,
    )
    expect(screen.getByRole('heading', { name: 'Hello' })).toBeInTheDocument()
    const panes = container.querySelectorAll('.wefik-panes-pane')
    expect(panes).toHaveLength(6)
    expect(panes[0].closest('[aria-hidden="true"]')).not.toBeNull()
  })

  test('keeps the number of panes within reason', () => {
    const { container, rerender } = render(<NeonPanes count={500} />)
    expect(container.querySelectorAll('.wefik-panes-pane')).toHaveLength(40)
    rerender(<NeonPanes count={0} />)
    expect(container.querySelectorAll('.wefik-panes-pane')).toHaveLength(2)
  })

  test('the panes are spaced along the row and the ones away from the focus are blurred', () => {
    const { container } = render(<NeonPanes count={3} gap={40} depthBlur={1} />)
    const panes = [...container.querySelectorAll<HTMLElement>('.wefik-panes-pane')]
    expect(panes.map((pane) => pane.style.transform)).toEqual(['translateZ(-40.0px)', 'translateZ(0.0px)', 'translateZ(40.0px)'])
    expect(panes[0].style.filter).toMatch(/blur/)
  })

  test('holds still with reduced motion or with no wave', () => {
    mockMedia({ [REDUCE]: true })
    const { container, rerender } = render(<NeonPanes />)
    expect(container.firstElementChild).toHaveAttribute('data-paused')
    mockMedia({ [REDUCE]: false })
    rerender(<NeonPanes wave={0} />)
    expect(container.firstElementChild).toHaveAttribute('data-paused')
  })

  test('the server and the browser draw the same row', async () => {
    expect(await hydrationErrors(<NeonPanes />)).toEqual([])
  })

  test('the demo leaves out its own words when a sample page is laid over it', () => {
    const { rerender } = render(<NeonPanesDemo />)
    expect(screen.getByText('Neon Panes')).toBeInTheDocument()
    rerender(<NeonPanesDemo bare />)
    expect(screen.queryByText('Neon Panes')).toBeNull()
  })
})
