import { fireEvent, render, screen } from '@testing-library/react'
import { AuroraBackground } from '@/components/ui/aurora-background'
import { CharacterReveal } from '@/components/ui/character-reveal'
import { CursorSpotlight } from '@/components/ui/cursor-spotlight'
import { GlassDock } from '@/components/ui/glass-dock'
import { ImageTrail } from '@/components/ui/image-trail'
import { LiquidMetalButton } from '@/components/ui/liquid-metal-button'
import { MagneticButton } from '@/components/ui/magnetic-button'
import { PushButton } from '@/components/ui/push-button'
import { TiltCard } from '@/components/ui/tilt-card'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

const mouse = () => mockMedia({ '(hover: hover) and (pointer: fine)': true, '(prefers-reduced-motion: reduce)': false })

describe.each([
  ['MagneticButton', (props: object) => <MagneticButton {...props}>Go</MagneticButton>],
  ['PushButton', (props: object) => <PushButton {...props}>Go</PushButton>],
  ['LiquidMetalButton', (props: object) => <LiquidMetalButton {...props}>Go</LiquidMetalButton>],
])('%s sizes', (_, make) => {
  test('is medium unless told otherwise, and a size changes the padding', () => {
    mockMedia({})
    const { rerender } = render(make({}))
    const button = screen.getByRole('button', { name: 'Go' })
    expect(button).toHaveAttribute('data-size', 'md')
    const medium = button.className
    rerender(make({ size: 'lg' }))
    expect(button).toHaveAttribute('data-size', 'lg')
    expect(button.className).not.toBe(medium)
    rerender(make({ size: 'sm' }))
    expect(button).toHaveAttribute('data-size', 'sm')
  })
})

test.each(['solid', 'outline', 'ghost'] as const)('MagneticButton variant %s is marked and styled differently', (variant) => {
  mockMedia({})
  const { rerender } = render(<MagneticButton variant="solid">Go</MagneticButton>)
  const solid = screen.getByRole('button').className
  rerender(<MagneticButton variant={variant}>Go</MagneticButton>)
  expect(screen.getByRole('button')).toHaveAttribute('data-variant', variant)
  if (variant !== 'solid') expect(screen.getByRole('button').className).not.toBe(solid)
})

test('PushButton can be a pill', () => {
  render(<PushButton shape="pill">Go</PushButton>)
  expect(screen.getByRole('button')).toHaveAttribute('data-shape', 'pill')
  expect(screen.getByRole('button').className).toContain('rounded-full')
})

test('TiltCard perspective and glare strength are adjustable', () => {
  mouse()
  render(<TiltCard data-testid="card" perspective={400} glareIntensity={0.5}>Hi</TiltCard>)
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 100, height: 100 } as DOMRect)
  fireEvent.pointerMove(screen.getByTestId('card'), { clientX: 0, clientY: 0 })
  expect(screen.getByTestId('card').style.transform).toContain('perspective(400px)')
  expect((screen.getByTestId('card').querySelector('[aria-hidden]') as HTMLElement).style.backgroundImage).toContain('0.5')
})

test('CursorSpotlight falloff sets where the light fades out', () => {
  mouse()
  render(<CursorSpotlight data-testid="box" falloff={40} />)
  expect((screen.getByTestId('box').querySelector('[aria-hidden]') as HTMLElement).style.backgroundImage).toContain('transparent 40%')
})

test('GlassDock icon size is adjustable', () => {
  mouse()
  render(<GlassDock items={[{ label: 'Home', icon: 'H', href: '/' }]} size={56} />)
  expect(screen.getByRole('link', { name: 'Home' }).style.width).toBe('56px')
  expect(screen.getByRole('link', { name: 'Home' }).style.height).toBe('56px')
})

test('ImageTrail picture size and tilt are adjustable', () => {
  mouse()
  render(<ImageTrail data-testid="area" images={['/a.png']} size={200} rotation={10} />)
  fireEvent.pointerMove(screen.getByTestId('area'), { clientX: 10, clientY: 10 })
  const picture = document.querySelector('img') as HTMLElement
  expect(picture.style.width).toBe('200px')
  expect(picture.style.rotate).toMatch(/deg$/)
  expect(Math.abs(parseFloat(picture.style.rotate))).toBeLessThanOrEqual(10)
})

describe('CharacterReveal', () => {
  test('duration sets how long each letter takes', () => {
    mockMedia({})
    const screenObserver = mockObserver()
    render(<CharacterReveal text="hi" duration={900} />)
    screenObserver.show()
    expect((document.querySelector('[data-shown]') as HTMLElement).style.transitionDuration).toBe('900ms')
  })

  test.each([
    ['up', 'translate-y-[0.5em]'],
    ['down', '-translate-y-[0.5em]'],
    ['left', 'translate-x-[0.5em]'],
    ['right', '-translate-x-[0.5em]'],
    ['none', 'opacity-0'],
  ])('direction %s hides each letter from the right side', (direction, hiddenClass) => {
    mockMedia({})
    mockObserver()
    render(<CharacterReveal text="hi" direction={direction as 'up'} />)
    const letter = document.querySelector('[data-shown]') as HTMLElement
    expect(letter).toHaveAttribute('data-direction', direction)
    expect(letter.className).toContain(hiddenClass)
  })
})

test('AuroraBackground blur is adjustable', () => {
  mockMedia({})
  render(<AuroraBackground data-testid="box" blur={20} />)
  expect((screen.getByTestId('box').querySelector('[aria-hidden]') as HTMLElement).style.filter).toBe('blur(20px)')
})
