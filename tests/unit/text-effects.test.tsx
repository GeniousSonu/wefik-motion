import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BlurText } from '@/components/ui/blur-text'
import { CircularText } from '@/components/ui/circular-text'
import { GravityText } from '@/components/ui/gravity-text'
import { ImageText } from '@/components/ui/image-text'
import { LetterButton } from '@/components/ui/letter-button'
import { LikeButton } from '@/components/ui/like-button'
import { LineReveal } from '@/components/ui/line-reveal'
import { OutlineText } from '@/components/ui/outline-text'
import { RollingNumber } from '@/components/ui/rolling-number'
import { ShareButton } from '@/components/ui/share-button'
import { flapPath, SplitFlap } from '@/components/ui/split-flap'
import { StatusButton } from '@/components/ui/status-button'
import { hydrationErrors } from '../helpers/hydrate'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

const reduced = '(prefers-reduced-motion: reduce)'
beforeEach(() => {
  mockMedia({ [reduced]: true })
  mockObserver()
})

test.each([
  ['BlurText', <BlurText key="a" text="One two" />],
  ['LineReveal', <LineReveal key="a">One two</LineReveal>],
])('%s ends as plain text again, and follows a new sentence', async (_, element) => {
  const { container, rerender } = render(element)
  await waitFor(() => expect(container.querySelector('p')!.innerHTML).toBe('One two'))
  expect(container.querySelector('p')!.style.opacity).toBe('')
  rerender(element.type === BlurText ? <BlurText text="Three" /> : <LineReveal>Three</LineReveal>)
  await waitFor(() => expect(container.querySelector('p')!.innerHTML).toBe('Three'))
})

test.each([
  ['A', 'D', 6, ['A', 'B', 'C', 'D']],
  ['A', 'Z', 3, ['A', 'X', 'Y', 'Z']],
  ['Z', 'A', 2, ['Z', ' ', 'A']],
  ['A', 'É', 4, ['A', 'É']],
  ['A', 'A', 4, ['A']],
])('a flap goes from %s to %s through at most %d cards', (from, to, flips, path) => {
  expect(flapPath(from, to, flips)).toEqual(path)
})

test('Split Flap turns card by card to the word, and shows each letter once when still', () => {
  const { container, unmount } = render(<SplitFlap text="ab" length={3} />)
  expect(container.querySelectorAll('.wefik-flap-cell')).toHaveLength(3)
  expect(container.querySelector('.wefik-flap-top')).toHaveTextContent('A')
  expect(container.querySelectorAll('.wefik-flap-fall')).toHaveLength(0)
  unmount()
  mockMedia({ [reduced]: false })
  const observer = mockObserver()
  const moving = render(<SplitFlap text="b" flips={2} />).container
  observer.show()
  // jsdom has no AnimationEvent, so React listens for the prefixed name.
  for (let turn = 0; turn < 2; turn++) fireEvent(moving.querySelector('.wefik-flap-land')!, new Event('webkitAnimationEnd', { bubbles: true }))
  expect(moving.querySelector('.wefik-flap-land')).toBeNull()
  expect(moving.querySelector('.wefik-flap-bottom')).toHaveTextContent('B')
})

test('Rolling Number keeps its units in place as it grows, and reads as one number', () => {
  const { container, rerender } = render(<RollingNumber value={999} />)
  const units = [...container.querySelectorAll('.wefik-roll-strip')].at(-1)
  rerender(<RollingNumber value={1000} />)
  expect([...container.querySelectorAll('.wefik-roll-strip')].at(-1)).toBe(units)
  expect(container.querySelector('.sr-only')).toHaveTextContent('1,000')
  expect([...container.querySelectorAll<HTMLElement>('.wefik-roll-strip')].map((strip) => strip.style.getPropertyValue('--digit'))).toEqual(['1', '0', '0', '0'])
})

test('Circular Text and the others match between server and browser', async () => {
  for (const element of [<CircularText key="a" text="Round and round" />, <SplitFlap key="a" text="GATE" />, <RollingNumber key="a" value={1234.5} />, <GravityText key="a" text="Fall" />, <OutlineText key="a" text="Line" />, <ShareButton key="a" />]) expect(await hydrationErrors(element)).toEqual([])
})

test('Image Text wraps an address and leaves a gradient alone', () => {
  const { rerender } = render(<ImageText fill="/a.webp">Hi</ImageText>)
  expect(screen.getByText('Hi').style.backgroundImage).toBe('url("/a.webp")')
  rerender(<ImageText fill="linear-gradient(red, blue)">Hi</ImageText>)
  expect(screen.getByText('Hi').style.backgroundImage).toContain('linear-gradient')
})

test('Letter Button is called by its first label, whatever it changes into', () => {
  render(<LetterButton hoverLabel="A much longer answer">Go</LetterButton>)
  const button = screen.getByRole('button', { name: 'Go' })
  expect(button.querySelectorAll('.wefik-letters > span:last-child i')).toHaveLength('A much longer answer'.length)
})

test('Status Button follows its promise, ignores a second press and comes back', async () => {
  let finish = (_: boolean) => {}
  const action = vi.fn(() => new Promise<void>((resolve, reject) => (finish = (worked) => (worked ? resolve() : reject(new Error('no'))))))
  render(<StatusButton action={action} resetAfter={20} />)
  const button = screen.getByRole('button')
  await userEvent.click(button)
  await userEvent.click(button)
  expect(action).toHaveBeenCalledTimes(1)
  expect(button).toHaveAttribute('aria-busy', 'true')
  expect(button).toHaveFocus()
  await act(async () => finish(false))
  expect(screen.getByRole('status')).toHaveTextContent('Try again')
  await waitFor(() => expect(button).toHaveAttribute('data-status', 'idle'))
})

test('Like Button counts one like once, and can be driven from outside', async () => {
  const onLikedChange = vi.fn()
  const { rerender } = render(<LikeButton count={9} onLikedChange={onLikedChange} />)
  const button = screen.getByRole('button', { name: 'Like, 9' })
  await userEvent.click(button)
  expect(button).toHaveAccessibleName('Like, 10')
  expect(button).toHaveAttribute('aria-pressed', 'true')
  await userEvent.click(button)
  expect(button).toHaveAccessibleName('Like, 9')
  rerender(<LikeButton key="b" count={9} liked={false} onLikedChange={onLikedChange} />)
  await userEvent.click(screen.getByRole('button'))
  expect(onLikedChange).toHaveBeenLastCalledWith(true)
  expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
})

test('Share Button builds its links, confirms a copy, and gives focus back on Escape', async () => {
  const user = userEvent.setup()
  const onClick = vi.fn()
  render(<ShareButton url="https://a.test/?a=1&b=2" text="Hi & bye" onClick={onClick} />)
  const button = screen.getByRole('button', { name: 'Share' })
  await user.click(button)
  expect(onClick).toHaveBeenCalled()
  expect(screen.getByRole('link', { name: 'X' })).toHaveAttribute('href', 'https://x.com/intent/post?url=https%3A%2F%2Fa.test%2F%3Fa%3D1%26b%3D2&text=Hi%20%26%20bye')
  await user.click(screen.getByRole('button', { name: 'Copy link' }))
  expect(await navigator.clipboard.readText()).toBe('https://a.test/?a=1&b=2')
  expect(screen.getByRole('status')).toHaveTextContent('Link copied')
  await user.keyboard('{Escape}')
  expect(button).toHaveFocus()
  expect(button).toHaveAttribute('aria-expanded', 'false')
})
