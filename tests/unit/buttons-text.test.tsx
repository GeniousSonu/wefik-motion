/**
 * Unit tests for the buttons-text batch:
 *   fill-button, draw-button, letter-button, link-underline, arrow-link,
 *   hold-button, status-button, copy-action, like-button, split-menu-button, share-button
 *   blur-text, line-reveal, gradient-text, marker-text, split-flap, rolling-number,
 *   circular-text, image-text, weight-text, outline-text, gravity-text, text-ticker
 */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { FillButton } from '@/components/ui/fill-button'
import { DrawButton } from '@/components/ui/draw-button'
import { LinkUnderline } from '@/components/ui/link-underline'
import { ArrowLink } from '@/components/ui/arrow-link'
import { HoldButton } from '@/components/ui/hold-button'
import { CopyAction } from '@/components/ui/copy-action'
import { SplitMenuButton } from '@/components/ui/split-menu-button'
import { GradientText } from '@/components/ui/gradient-text'
import { MarkerText } from '@/components/ui/marker-text'
import { WeightText } from '@/components/ui/weight-text'
import { TextTicker } from '@/components/ui/text-ticker'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'
import { mockRaf } from '../helpers/raf'

const mouse = () =>
  mockMedia({ '(hover: hover) and (pointer: fine)': true, '(prefers-reduced-motion: reduce)': false })

afterEach(() => document.body.replaceChildren())

// ─── Buttons ─────────────────────────────────────────────────────────────────

describe('FillButton', () => {
  test('renders a button with data-slot', () => {
    mockMedia({})
    render(<FillButton>Click</FillButton>)
    expect(screen.getByRole('button', { name: 'Click' })).toHaveAttribute('data-slot', 'fill-button')
  })

  test('accepts size and shape props without error', () => {
    mockMedia({})
    // Just verify the component renders with different props without throwing
    const { rerender } = render(<FillButton size="lg" shape="pill">Go</FillButton>)
    expect(screen.getByRole('button')).toBeTruthy()
    rerender(<FillButton size="sm" shape="square">Go</FillButton>)
    expect(screen.getByRole('button')).toBeTruthy()
  })

  test('calls onClick', () => {
    mockMedia({})
    const fn = vi.fn()
    render(<FillButton onClick={fn}>Go</FillButton>)
    fireEvent.click(screen.getByRole('button'))
    expect(fn).toHaveBeenCalled()
  })
})

describe('DrawButton', () => {
  test('renders with data-slot', () => {
    mockMedia({})
    render(<DrawButton>Border</DrawButton>)
    expect(screen.getByRole('button', { name: 'Border' })).toHaveAttribute('data-slot', 'draw-button')
  })

  test('SVG rect is present for the border animation', () => {
    mockMedia({})
    const { container } = render(<DrawButton>Border</DrawButton>)
    expect(container.querySelector('rect')).toBeTruthy()
  })
})


describe('LinkUnderline', () => {
  test('renders an anchor with data-slot', () => {
    mockMedia({})
    render(<LinkUnderline href="#">Learn more</LinkUnderline>)
    expect(screen.getByRole('link', { name: 'Learn more' })).toHaveAttribute('data-slot', 'link-underline')
  })

  test('effect attribute reflects prop', () => {
    mockMedia({})
    render(<LinkUnderline href="#" effect="wave">Wave</LinkUnderline>)
    expect(screen.getByRole('link')).toHaveAttribute('data-effect', 'wave')
  })
})

describe('ArrowLink', () => {
  test('renders link with data-slot', () => {
    mockMedia({})
    render(<ArrowLink href="#">Read</ArrowLink>)
    expect(screen.getByRole('link')).toHaveAttribute('data-slot', 'arrow-link')
  })
})

describe('HoldButton', () => {
  const setup = () => {
    mockMedia({})
    const raf = mockRaf()
    const onConfirm = vi.fn()
    render(<HoldButton onConfirm={onConfirm} holdDuration={500} />)
    let now = 1000
    const pass = (ms: number) =>
      act(() => {
        for (let i = 0; i < ms / 20; i++) raf.frame((now += 20))
      })
    return { button: screen.getByRole('button'), onConfirm, pass }
  }

  test('works only after being held for long enough, and once', () => {
    const { button, onConfirm, pass } = setup()
    fireEvent.pointerDown(button)
    pass(300)
    fireEvent.pointerUp(button)
    pass(800)
    expect(onConfirm).not.toHaveBeenCalled()
    fireEvent.pointerDown(button)
    pass(600)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    fireEvent.pointerUp(button)
    expect(button).toHaveAttribute('data-state', 'confirmed')
    expect(screen.getByRole('status')).toHaveTextContent('Deleted')
  })

  test('a repeating key is one press', () => {
    const { button, onConfirm, pass } = setup()
    fireEvent.keyDown(button, { key: ' ' })
    pass(300)
    fireEvent.keyDown(button, { key: ' ', repeat: true })
    pass(300)
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })
})


describe('CopyAction', () => {
  test('renders with data-slot', () => {
    mockMedia({})
    render(<CopyAction text="hello" />)
    expect(screen.getByRole('button')).toHaveAttribute('data-slot', 'copy-action')
  })

  test('click attempts clipboard write', async () => {
    mockMedia({})
    const write = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: write }, configurable: true })
    render(<CopyAction text="hello" />)
    fireEvent.click(screen.getByRole('button'))
    await waitFor(() => expect(write).toHaveBeenCalledWith('hello'))
  })
})


describe('SplitMenuButton', () => {
  test('renders main action and toggle', () => {
    mockMedia({})
    render(
      <SplitMenuButton options={[{ label: 'CSV', onClick: () => {} }, { label: 'PDF', onClick: () => {} }]}>Export</SplitMenuButton>,
    )
    expect(screen.getByRole('button', { name: 'Export' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'More options' })).toBeTruthy()
  })

  test('opens menu on chevron click', () => {
    mockMedia({})
    render(
      <SplitMenuButton options={[{ label: 'CSV', onClick: () => {} }]}>Export</SplitMenuButton>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'More options' }))
    expect(screen.getByRole('menu')).toBeTruthy()
    expect(screen.getByRole('menuitem', { name: 'CSV' })).toBeTruthy()
  })

  test('closes on Escape', () => {
    mockMedia({})
    render(
      <SplitMenuButton options={[{ label: 'CSV', onClick: () => {} }]}>Export</SplitMenuButton>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'More options' }))
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' })
    expect(screen.queryByRole('menu')).toBeFalsy()
  })
})


// ─── Text ─────────────────────────────────────────────────────────────────────



describe('GradientText', () => {
  test('renders text with data-slot', () => {
    mockMedia({})
    render(<GradientText text="Shine" />)
    expect(screen.getByText('Shine')).toHaveAttribute('data-slot', 'gradient-text')
  })
})

describe('MarkerText', () => {
  test('renders children with data-slot', () => {
    mockMedia({})
    mockObserver()
    render(<MarkerText>Key phrase</MarkerText>)
    const el = document.querySelector('[data-slot="marker-text"]')
    expect(el).toBeTruthy()
    expect(el!.textContent).toContain('Key phrase')
  })

  test('shows SVG for each effect', () => {
    mockMedia({})
    mockObserver()
    for (const effect of ['highlight', 'underline', 'circle', 'strike'] as const) {
      const { container, unmount } = render(<MarkerText effect={effect}>Test</MarkerText>)
      expect(container.querySelector('svg')).toBeTruthy()
      unmount()
    }
  })
})





describe('WeightText', () => {
  test('is read as one word, not letter by letter', () => {
    mouse()
    render(<WeightText>Test</WeightText>)
    expect(screen.getByText('Test')).toHaveClass('sr-only')
  })
})



describe('TextTicker', () => {
  test('renders items with data-slot', () => {
    mockMedia({})
    mockObserver()
    render(<TextTicker items={['Hello', 'World']} />)
    expect(document.querySelector('[data-slot="text-ticker"]')).toBeTruthy()
    expect(screen.getAllByText('Hello').length).toBeGreaterThan(0)
  })
})
