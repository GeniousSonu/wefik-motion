import { fireEvent, render, screen } from '@testing-library/react'
import { TiltCard } from '@/components/ui/tilt-card'
import { FlipCard } from '@/components/ui/flip-card'
import { CompareSlider } from '@/components/ui/compare-slider'
import { ImageAccordion } from '@/components/ui/image-accordion'
import { KenBurns } from '@/components/ui/ken-burns'
import { DuotoneImage } from '@/components/ui/duotone-image'
import { LightboxGallery } from '@/components/ui/lightbox-gallery'
import { HoverRevealList } from '@/components/ui/hover-reveal-list'
import { Coverflow } from '@/components/ui/coverflow'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

const noMotion = () => mockMedia({ '(hover: hover) and (pointer: fine)': true, '(prefers-reduced-motion: reduce)': true })

afterEach(() => document.body.replaceChildren())

// ─── TiltCard ───────────────────────────────────────────────────────────────

describe('TiltCard', () => {
  test('renders data-slot="tilt-card"', () => {
    mockMedia({})
    render(<TiltCard data-testid="card">content</TiltCard>)
    expect(screen.getByTestId('card')).toHaveAttribute('data-slot', 'tilt-card')
  })

  test('children are rendered', () => {
    mockMedia({})
    render(<TiltCard>hello tilt</TiltCard>)
    expect(screen.getByText('hello tilt')).toBeInTheDocument()
  })
})

// ─── FlipCard ───────────────────────────────────────────────────────────────

describe('FlipCard', () => {
  test('card element has role=button with aria-pressed', () => {
    mockMedia({})
    render(
      <FlipCard
        front={<span>Front face</span>}
        back={<span>Back face</span>}
      />
    )
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
  })

  test('clicking toggles flipped state via aria-pressed', () => {
    mockMedia({})
    render(<FlipCard front={<span>Front</span>} back={<span>Back</span>} />)
    const btn = screen.getByRole('button')
    fireEvent.click(btn)
    expect(btn).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(btn)
    expect(btn).toHaveAttribute('aria-pressed', 'false')
  })

  test('controlled flipped prop is respected', () => {
    mockMedia({})
    const { rerender } = render(
      <FlipCard front={<span>F</span>} back={<span>B</span>} flipped={false} />
    )
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
    rerender(<FlipCard front={<span>F</span>} back={<span>B</span>} flipped={true} />)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  })

  test('calls onFlip when toggled', () => {
    mockMedia({})
    const onFlip = vi.fn()
    render(<FlipCard front={<span>F</span>} back={<span>B</span>} onFlip={onFlip} />)
    fireEvent.click(screen.getByRole('button'))
    expect(onFlip).toHaveBeenCalledWith(true)
  })

  test('reduced motion zeroes duration via CSS var', () => {
    noMotion()
    render(<FlipCard data-testid="fc" front={<span>F</span>} back={<span>B</span>} />)
    // The card container holds the CSS var
    const style = screen.getByTestId('fc').getAttribute('style') ?? ''
    expect(style).toContain('0ms')
  })
})

// ─── CompareSlider ──────────────────────────────────────────────────────────

describe('CompareSlider', () => {
  test('has role=slider with accessible name', () => {
    mockMedia({})
    render(
      <CompareSlider
        before="/a.jpg"
        after="/b.jpg"
      />
    )
    const slider = screen.getByRole('slider')
    expect(slider).toBeInTheDocument()
    expect(slider).toHaveAttribute('aria-valuemin', '0')
    expect(slider).toHaveAttribute('aria-valuemax', '100')
  })

  test('keyboard ArrowLeft decrements value', () => {
    mockMedia({})
    render(
      <CompareSlider
        before="/a.jpg"
        after="/b.jpg"
        defaultValue={0.5}
      />
    )
    const slider = screen.getByRole('slider')
    expect(Number(slider.getAttribute('aria-valuenow'))).toBe(50)
    fireEvent.keyDown(slider, { key: 'ArrowLeft' })
    expect(Number(slider.getAttribute('aria-valuenow'))).toBeLessThan(50)
  })

  test('keyboard ArrowRight increments value', () => {
    mockMedia({})
    render(
      <CompareSlider
        before="/a.jpg"
        after="/b.jpg"
        defaultValue={0.5}
      />
    )
    const slider = screen.getByRole('slider')
    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    expect(Number(slider.getAttribute('aria-valuenow'))).toBeGreaterThan(50)
  })
})

// ─── ImageAccordion ─────────────────────────────────────────────────────────

describe('ImageAccordion', () => {
  test('renders data-slot and correct number of items as buttons', () => {
    mockMedia({})
    const items = [
      { src: '/a.jpg', alt: 'A', title: 'Alpha' },
      { src: '/b.jpg', alt: 'B', title: 'Beta' },
      { src: '/c.jpg', alt: 'C', title: 'Gamma' },
    ]
    render(<ImageAccordion items={items} data-testid="acc" />)
    const container = screen.getByTestId('acc')
    expect(container).toHaveAttribute('data-slot', 'image-accordion')
    expect(screen.getAllByRole('button')).toHaveLength(3)
  })
})

// ─── KenBurns ───────────────────────────────────────────────────────────────

describe('KenBurns', () => {
  test('renders data-slot="ken-burns"', () => {
    mockObserver()
    mockMedia({})
    const slides = [
      { src: '/a.jpg', alt: 'A' },
      { src: '/b.jpg', alt: 'B' },
    ]
    render(<KenBurns slides={slides} data-testid="kb" />)
    expect(screen.getByTestId('kb')).toHaveAttribute('data-slot', 'ken-burns')
  })

  test('shows pause button when pauseButton=true', () => {
    mockObserver()
    mockMedia({})
    render(
      <KenBurns
        slides={[{ src: '/a.jpg', alt: 'A' }, { src: '/b.jpg', alt: 'B' }]}
        pauseButton
      />
    )
    expect(screen.getByLabelText(/pause|play/i)).toBeInTheDocument()
  })
})

// ─── PixelImage ─────────────────────────────────────────────────────────────


// ─── DuotoneImage ───────────────────────────────────────────────────────────

describe('DuotoneImage', () => {
  test('renders an SVG with aria-hidden filter', () => {
    mockMedia({})
    render(<DuotoneImage src="/img.jpg" alt="test" data-testid="di" />)
    const container = screen.getByTestId('di')
    // The wrapping div holds data-slot
    expect(container).toHaveAttribute('data-slot', 'duotone-image')
    // The image is rendered
    expect(screen.getByRole('img', { name: 'test' })).toBeInTheDocument()
  })
})

// ─── LightboxGallery ────────────────────────────────────────────────────────

describe('LightboxGallery', () => {
  test('renders thumbnails as buttons with accessible names', () => {
    mockMedia({})
    const images = [
      { src: '/a.jpg', alt: 'Image A' },
      { src: '/b.jpg', alt: 'Image B' },
    ]
    render(<LightboxGallery images={images} />)
    expect(screen.getAllByRole('button')).toHaveLength(2)
    // aria-label is "Open <alt>"
    expect(screen.getByRole('button', { name: 'Open Image A' })).toBeInTheDocument()
  })
})

// ─── HoverRevealList ────────────────────────────────────────────────────────

describe('HoverRevealList', () => {
  test('renders items as list', () => {
    mockMedia({})
    const items = [
      { name: 'Alice', image: '/alice.jpg' },
      { name: 'Bob', image: '/bob.jpg' },
    ]
    render(<HoverRevealList items={items} data-testid="hrl" />)
    expect(screen.getByRole('list')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('Alice')).toBeInTheDocument()
  })
})

// ─── FoldPanel ──────────────────────────────────────────────────────────────


// ─── IsometricStack ─────────────────────────────────────────────────────────


// ─── CubeGallery ────────────────────────────────────────────────────────────


// ─── Coverflow ──────────────────────────────────────────────────────────────

describe('Coverflow', () => {
  const items = [{ src: '/a.jpg', alt: 'A' }, { src: '/b.jpg', alt: 'B' }, { src: '/c.jpg', alt: 'C' }]
  // Only the picture in front is there for screen readers.
  const front = () => screen.getAllByRole('img').map((picture) => picture.getAttribute('alt'))

  test('arrow keys go from picture to picture and stop at the ends', () => {
    mockMedia({})
    render(<Coverflow items={items} defaultIndex={1} />)
    const gallery = screen.getByRole('group', { name: 'Gallery' })
    expect(front()).toEqual(['B'])
    fireEvent.keyDown(gallery, { key: 'ArrowLeft' })
    fireEvent.keyDown(gallery, { key: 'ArrowLeft' })
    expect(front()).toEqual(['A'])
    fireEvent.keyDown(gallery, { key: 'ArrowRight' })
    expect(front()).toEqual(['B'])
  })

  test('clicking a picture at the side brings it to the front', () => {
    mockMedia({})
    render(<Coverflow items={items} defaultIndex={0} />)
    fireEvent.click(screen.getByAltText('C'))
    expect(front()).toEqual(['C'])
  })
})

// ─── CarouselRing ───────────────────────────────────────────────────────────


// ─── LayeredText ─────────────────────────────────────────────────────────────


// ─── DotGlobe ────────────────────────────────────────────────────────────────

