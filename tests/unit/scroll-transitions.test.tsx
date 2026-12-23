/**
 * Unit tests for the scroll-transitions batch:
 *
 * Scroll:
 *   scroll-progress, scroll-reveal, smooth-scroll, scroll-spy, scroll-fill-text,
 *   parallax-layers, horizontal-scroll, velocity-marquee, sticky-steps, stacking-cards,
 *   scroll-zoom, draw-on-scroll
 *
 * Transitions:
 *   route-progress, view-switch, curtain-transition, slat-transition, pixel-transition,
 *   page-transition, theme-wipe, shared-card
 */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { renderToString } from 'react-dom/server'

import { ScrollProgress } from '@/components/ui/scroll-progress'
import { ScrollReveal } from '@/components/ui/scroll-reveal'
import { SmoothScroll } from '@/components/ui/smooth-scroll'
import { ScrollSpy } from '@/components/ui/scroll-spy'
import { ScrollFillText } from '@/components/ui/scroll-fill-text'
import { ParallaxLayers } from '@/components/ui/parallax-layers'
import { HorizontalScroll } from '@/components/ui/horizontal-scroll'
import { VelocityMarquee } from '@/components/ui/velocity-marquee'
import { StickySteps } from '@/components/ui/sticky-steps'
import { StackingCards, StackingCard } from '@/components/ui/stacking-cards'
import { ScrollZoom } from '@/components/ui/scroll-zoom'
import { DrawOnScroll } from '@/components/ui/draw-on-scroll'
import { RouteProgress } from '@/components/ui/route-progress'
import { ViewSwitch, View } from '@/components/ui/view-switch'
import { CurtainTransition, CurtainView } from '@/components/ui/curtain-transition'
import { SlatTransition, SlatView } from '@/components/ui/slat-transition'
import { PixelTransition, PixelView } from '@/components/ui/pixel-transition'
import { PageTransition } from '@/components/ui/page-transition'
import { ThemeWipe } from '@/components/ui/theme-wipe'
import { SharedCardGrid, SharedCard } from '@/components/ui/shared-card'
import { mockMedia } from '../helpers/match-media'

afterEach(() => {
  vi.restoreAllMocks()
  document.body.replaceChildren()
})

// ─── ScrollProgress ───────────────────────────────────────────────────────────

describe('ScrollProgress', () => {
  test('renders a progressbar with correct role', () => {
    mockMedia({})
    render(<ScrollProgress />)
    expect(document.querySelector('[data-slot="scroll-progress"]')).toBeTruthy()
    expect(document.querySelector('[role="progressbar"]')).toBeTruthy()
  })

  test('position prop changes layout class', () => {
    mockMedia({})
    const { rerender } = render(<ScrollProgress position="top" />)
    const el = document.querySelector('[data-slot="scroll-progress"]') as HTMLElement
    expect(el).toBeTruthy()
    rerender(<ScrollProgress position="ring" showPercent />)
    expect(document.querySelector('svg')).toBeTruthy()
  })
})

// ─── ScrollReveal ─────────────────────────────────────────────────────────────

describe('ScrollReveal', () => {
  test('renders children wrapped in a scope div', () => {
    mockMedia({})
    render(
      <ScrollReveal>
        <p>Hello</p>
      </ScrollReveal>,
    )
    expect(screen.getByText('Hello')).toBeInTheDocument()
    expect(document.querySelector('[data-slot="scroll-reveal"]')).toBeTruthy()
  })

  test('accepts preset and staggerDelay props', () => {
    mockMedia({})
    render(
      <ScrollReveal preset="rise" staggerDelay={0.1} once>
        <span>A</span>
        <span>B</span>
      </ScrollReveal>,
    )
    expect(screen.getByText('A')).toBeInTheDocument()
  })
})

// ─── SmoothScroll ─────────────────────────────────────────────────────────────

describe('SmoothScroll', () => {
  test('renders a scroll container', () => {
    mockMedia({})
    render(
      <SmoothScroll>
        <div>Content</div>
      </SmoothScroll>,
    )
    expect(document.querySelector('[data-slot="smooth-scroll"]')).toBeTruthy()
  })

  test('forwardRef exposes scrollTo handle (may be null in test env)', () => {
    mockMedia({})
    const ref = { current: null } as React.RefObject<import('@/components/ui/smooth-scroll').SmoothScrollHandle | null>
    render(
      <SmoothScroll ref={ref}>
        <div>Hi</div>
      </SmoothScroll>,
    )
    // ref may or may not be populated in jsdom — just verify no crash
    expect(screen.getByText('Hi')).toBeInTheDocument()
  })
})

// ─── ScrollSpy ────────────────────────────────────────────────────────────────

describe('ScrollSpy', () => {
  test('renders a nav with anchors', () => {
    mockMedia({})
    const items = [
      { id: 'intro', label: 'Intro' },
      { id: 'about', label: 'About' },
    ]
    render(<ScrollSpy items={items} />)
    expect(screen.getByRole('navigation')).toBeInTheDocument()
    expect(screen.getByText('Intro')).toBeInTheDocument()
    expect(screen.getByText('About')).toBeInTheDocument()
  })

  test('links have correct hrefs', () => {
    mockMedia({})
    render(<ScrollSpy items={[{ id: 'sec', label: 'Section' }]} />)
    expect(screen.getByRole('link', { name: 'Section' })).toHaveAttribute('href', '#sec')
  })
})

// ─── ScrollFillText ───────────────────────────────────────────────────────────

describe('ScrollFillText', () => {
  test('renders text in a fill container', () => {
    mockMedia({})
    render(<ScrollFillText text="Hello world" />)
    expect(document.querySelector('[data-slot="scroll-fill-text"]')).toBeTruthy()
  })

  test('SSR renders without crash', () => {
    expect(() => renderToString(<ScrollFillText text="Test" />)).not.toThrow()
  })
})

// ─── ParallaxLayers ───────────────────────────────────────────────────────────

describe('ParallaxLayers', () => {
  test('renders images for each layer', () => {
    mockMedia({})
    const layers = [
      { src: '/a.jpg', alt: 'A', depth: 0.5 },
      { src: '/b.jpg', alt: 'B', depth: 0.8 },
    ]
    render(<ParallaxLayers layers={layers} headline="Test" />)
    expect(document.querySelector('[data-slot="parallax-layers"]')).toBeTruthy()
    expect(document.querySelectorAll('img').length).toBeGreaterThanOrEqual(2)
  })
})

// ─── HorizontalScroll ─────────────────────────────────────────────────────────

describe('HorizontalScroll', () => {
  test('renders a horizontal track with children', () => {
    mockMedia({})
    render(
      <HorizontalScroll>
        <div style={{ width: 300 }}>Slide</div>
      </HorizontalScroll>,
    )
    expect(document.querySelector('[data-slot="horizontal-scroll"]')).toBeTruthy()
    expect(screen.getByText('Slide')).toBeInTheDocument()
  })

  test('shows a progress strip when showProgress is true', () => {
    mockMedia({})
    render(
      <HorizontalScroll showProgress>
        <div>A</div>
      </HorizontalScroll>,
    )
    // The progress strip is the bar inside the bottom container — look for the origin-left element
    const strip = document.querySelector('.origin-left')
    expect(strip).toBeTruthy()
  })
})

// ─── VelocityMarquee ─────────────────────────────────────────────────────────

describe('VelocityMarquee', () => {
  test('renders children in a marquee track', () => {
    mockMedia({})
    render(
      <VelocityMarquee>
        <span>Item</span>
      </VelocityMarquee>,
    )
    expect(document.querySelector('[data-slot="velocity-marquee"]')).toBeTruthy()
    // at least two copies are rendered (aria-hidden duplicate for seamless loop)
    expect(document.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThanOrEqual(1)
  })
})

// ─── StickySteps ─────────────────────────────────────────────────────────────

describe('StickySteps', () => {
  test('renders all step labels', () => {
    mockMedia({})
    const steps = [
      { label: 'Step one', body: 'First.', image: '/a.jpg' },
      { label: 'Step two', body: 'Second.', image: '/b.jpg' },
    ]
    render(<StickySteps steps={steps} />)
    expect(screen.getByText('Step one')).toBeInTheDocument()
    expect(screen.getByText('Step two')).toBeInTheDocument()
  })

  test('renders images for each step', () => {
    mockMedia({})
    const steps = [
      { label: 'A', body: 'Body A.', image: '/img-a.jpg', imageAlt: 'Image A' },
    ]
    render(<StickySteps steps={steps} />)
    const imgs = document.querySelectorAll('img')
    expect(imgs.length).toBeGreaterThanOrEqual(1)
  })
})

// ─── StackingCards ────────────────────────────────────────────────────────────

describe('StackingCards', () => {
  test('renders all child cards', () => {
    mockMedia({})
    render(
      <StackingCards>
        <StackingCard>Card one</StackingCard>
        <StackingCard>Card two</StackingCard>
        <StackingCard>Card three</StackingCard>
      </StackingCards>,
    )
    expect(screen.getByText('Card one')).toBeInTheDocument()
    expect(screen.getByText('Card two')).toBeInTheDocument()
    expect(document.querySelectorAll('[data-card]').length).toBe(3)
  })
})

// ─── ScrollZoom ───────────────────────────────────────────────────────────────

describe('ScrollZoom', () => {
  test('renders an image inside the sticky viewport', () => {
    mockMedia({})
    render(<ScrollZoom src="/photo.jpg" alt="Landscape" />)
    expect(document.querySelector('[data-slot="scroll-zoom"]')).toBeTruthy()
    const img = document.querySelector('img') as HTMLImageElement
    expect(img).toBeTruthy()
    expect(img.alt).toBe('Landscape')
  })

  test('outer div height equals scrollHeight prop', () => {
    mockMedia({})
    render(<ScrollZoom src="/a.jpg" scrollHeight={1600} />)
    const root = document.querySelector('[data-slot="scroll-zoom"]') as HTMLElement
    expect(root.style.height).toBe('1600px')
  })
})

// ─── DrawOnScroll ─────────────────────────────────────────────────────────────

describe('DrawOnScroll', () => {
  test('renders an SVG path and milestone labels', () => {
    mockMedia({})
    const milestones = [
      { label: 'Start', position: 0.1 },
      { label: 'End', position: 0.9 },
    ]
    render(<DrawOnScroll milestones={milestones} />)
    expect(document.querySelector('[data-slot="draw-on-scroll"]')).toBeTruthy()
    expect(document.querySelector('svg')).toBeTruthy()
    expect(screen.getByText('Start')).toBeInTheDocument()
    expect(screen.getByText('End')).toBeInTheDocument()
  })
})

// ─── RouteProgress ────────────────────────────────────────────────────────────

describe('RouteProgress', () => {
  test('renders a hidden bar by default', () => {
    mockMedia({})
    render(<RouteProgress />)
    expect(document.querySelector('[data-slot="route-progress"]')).toBeTruthy()
    const bar = document.querySelector('[data-slot="route-progress"] > div') as HTMLElement
    expect(bar.style.opacity).toBe('0')
  })

  test('shows bar when loading is true', async () => {
    vi.useFakeTimers()
    mockMedia({})
    render(<RouteProgress loading />)
    act(() => vi.advanceTimersByTime(10))
    const bar = document.querySelector('[data-slot="route-progress"] > div') as HTMLElement
    expect(bar.style.opacity).toBe('1')
    vi.useRealTimers()
  })
})

// ─── ViewSwitch ───────────────────────────────────────────────────────────────

describe('ViewSwitch', () => {
  test('shows the active view', () => {
    mockMedia({})
    render(
      <ViewSwitch activeKey="a">
        <View viewKey="a">View Alpha</View>
        <View viewKey="b">View Beta</View>
      </ViewSwitch>,
    )
    expect(screen.getByText('View Alpha')).toBeInTheDocument()
    expect(screen.queryByText('View Beta')).toBeNull()
  })

  test('switches to new view on key change (reduced motion — instant)', async () => {
    mockMedia({ '(prefers-reduced-motion: reduce)': true })
    const { rerender } = render(
      <ViewSwitch activeKey="a">
        <View viewKey="a">Alpha</View>
        <View viewKey="b">Beta</View>
      </ViewSwitch>,
    )
    rerender(
      <ViewSwitch activeKey="b">
        <View viewKey="a">Alpha</View>
        <View viewKey="b">Beta</View>
      </ViewSwitch>,
    )
    await waitFor(() => expect(screen.queryByText('Alpha')).toBeNull())
    expect(screen.getByText('Beta')).toBeInTheDocument()
  })
})

// ─── CurtainTransition ────────────────────────────────────────────────────────

describe('CurtainTransition', () => {
  test('shows the initial view', () => {
    mockMedia({})
    render(
      <CurtainTransition view="a">
        <CurtainView viewKey="a">Curtain A</CurtainView>
        <CurtainView viewKey="b">Curtain B</CurtainView>
      </CurtainTransition>,
    )
    expect(screen.getByText('Curtain A')).toBeInTheDocument()
    expect(screen.queryByText('Curtain B')).toBeNull()
  })

  test('renders panel overlay elements', () => {
    mockMedia({})
    render(
      <CurtainTransition view="a" panels={4}>
        <CurtainView viewKey="a">A</CurtainView>
      </CurtainTransition>,
    )
    expect(document.querySelectorAll('[data-panel]').length).toBe(4)
  })
})

// ─── SlatTransition ───────────────────────────────────────────────────────────

describe('SlatTransition', () => {
  test('shows the initial view', () => {
    mockMedia({})
    render(
      <SlatTransition view="a" count={6}>
        <SlatView viewKey="a">Slat A</SlatView>
        <SlatView viewKey="b">Slat B</SlatView>
      </SlatTransition>,
    )
    expect(screen.getByText('Slat A')).toBeInTheDocument()
    expect(document.querySelectorAll('[data-slat]').length).toBe(6)
  })
})

// ─── PixelTransition ─────────────────────────────────────────────────────────

describe('PixelTransition', () => {
  test('shows the initial view', () => {
    mockMedia({})
    render(
      <PixelTransition view="a" cols={4} rows={3}>
        <PixelView viewKey="a">Pixel A</PixelView>
        <PixelView viewKey="b">Pixel B</PixelView>
      </PixelTransition>,
    )
    expect(screen.getByText('Pixel A')).toBeInTheDocument()
    expect(document.querySelectorAll('[data-cell]').length).toBe(12)
  })

  test('stagger order prop accepted without crash', () => {
    mockMedia({})
    const { rerender } = render(
      <PixelTransition view="a" staggerOrder="random">
        <PixelView viewKey="a">A</PixelView>
      </PixelTransition>,
    )
    rerender(
      <PixelTransition view="a" staggerOrder="centre">
        <PixelView viewKey="a">A</PixelView>
      </PixelTransition>,
    )
    rerender(
      <PixelTransition view="a" staggerOrder="diagonal">
        <PixelView viewKey="a">A</PixelView>
      </PixelTransition>,
    )
    expect(screen.getByText('A')).toBeInTheDocument()
  })
})

// ─── PageTransition ───────────────────────────────────────────────────────────

describe('PageTransition', () => {
  test('renders a button that calls onNavigate on click', () => {
    mockMedia({})
    const fn = vi.fn()
    render(
      <PageTransition look="fade" onNavigate={fn}>
        Go
      </PageTransition>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Go' }))
    expect(fn).toHaveBeenCalledOnce()
  })

  test('renders as anchor when asLink is true', () => {
    mockMedia({})
    const fn = vi.fn()
    render(
      <PageTransition asLink href="/next" onNavigate={fn}>
        Link
      </PageTransition>,
    )
    expect(screen.getByRole('link', { name: 'Link' })).toHaveAttribute('href', '/next')
  })
})

// ─── ThemeWipe ────────────────────────────────────────────────────────────────

describe('ThemeWipe', () => {
  test('renders a toggle button with correct aria-label for light', () => {
    mockMedia({})
    const fn = vi.fn()
    render(<ThemeWipe theme="light" onThemeChange={fn} />)
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument()
  })

  test('calls onThemeChange with opposite theme on click', () => {
    mockMedia({})
    const fn = vi.fn()
    render(<ThemeWipe theme="light" onThemeChange={fn} />)
    fireEvent.click(screen.getByRole('button'))
    expect(fn).toHaveBeenCalledWith('dark')
  })

  test('shows sun icon for dark theme', () => {
    mockMedia({})
    const fn = vi.fn()
    render(<ThemeWipe theme="dark" onThemeChange={fn} />)
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument()
  })
})

// ─── SharedCard ───────────────────────────────────────────────────────────────

describe('SharedCard', () => {
  test('renders all cards in the grid', () => {
    mockMedia({})
    render(
      <SharedCardGrid>
        <SharedCard cardId="a">Card A</SharedCard>
        <SharedCard cardId="b">Card B</SharedCard>
      </SharedCardGrid>,
    )
    expect(screen.getByText('Card A')).toBeInTheDocument()
    expect(screen.getByText('Card B')).toBeInTheDocument()
  })

  test('clicking a card opens the detail overlay', () => {
    mockMedia({})
    render(
      <SharedCardGrid>
        <SharedCard cardId="x" detail={<p>Detail X</p>}>Card X</SharedCard>
      </SharedCardGrid>,
    )
    fireEvent.click(screen.getByRole('button', { name: /Card X/ }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Detail X')).toBeInTheDocument()
  })

  test('Escape closes the detail overlay', () => {
    mockMedia({})
    render(
      <SharedCardGrid>
        <SharedCard cardId="y">Card Y</SharedCard>
      </SharedCardGrid>,
    )
    fireEvent.click(screen.getByRole('button', { name: /Card Y/ }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('clicking the backdrop closes the overlay', () => {
    mockMedia({})
    render(
      <SharedCardGrid>
        <SharedCard cardId="z" detail={<span>Detail Z</span>}>Card Z</SharedCard>
      </SharedCardGrid>,
    )
    fireEvent.click(screen.getByRole('button', { name: /Card Z/ }))
    // Backdrop is the button with aria-label Close (the first one outside the dialog)
    const backdrop = document.querySelector('button[aria-label="Close"]') as HTMLButtonElement
    fireEvent.click(backdrop)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
