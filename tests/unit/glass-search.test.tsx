import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GlassSearch } from '@/components/ui/glass-search'
import { useRefraction } from '@/hooks/wefik/use-refraction'
import { hydrationErrors } from '../helpers/hydrate'
import { mockMedia } from '../helpers/match-media'

vi.mock('@/hooks/wefik/use-refraction', () => ({ useRefraction: vi.fn(() => null) }))

const REDUCE = '(prefers-reduced-motion: reduce)'
// Reduced motion makes every change instant, so these tests do not wait on animation.
beforeEach(() => mockMedia({ [REDUCE]: true }))

const toggle = () => screen.getByRole('button', { name: 'Search' })

test('starts as a search landmark with one button and no field', () => {
  render(<GlassSearch />)
  expect(screen.getByRole('search', { name: 'Search' })).toBeInTheDocument()
  expect(toggle()).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByRole('searchbox')).toBeNull()
})

test('clicking opens it and puts the cursor in the field', async () => {
  render(<GlassSearch />)
  await userEvent.click(toggle())
  expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveFocus()
  expect(screen.queryByRole('button', { name: 'Search' })).toBeNull()
})

test('defaultOpen starts open', () => {
  render(<GlassSearch defaultOpen placeholder="Find a note" />)
  expect(screen.getByPlaceholderText('Find a note')).toBeInTheDocument()
})

test('typing reports the value and Enter searches without reloading the page', async () => {
  const onValueChange = vi.fn()
  const onSearch = vi.fn()
  render(<GlassSearch defaultOpen onValueChange={onValueChange} onSearch={onSearch} />)
  await userEvent.type(screen.getByRole('searchbox'), 'tide')
  expect(onValueChange).toHaveBeenLastCalledWith('tide')
  await userEvent.keyboard('{Enter}')
  expect(onSearch).toHaveBeenCalledWith('tide')
})

test('the submit button also searches', async () => {
  const onSearch = vi.fn()
  render(<GlassSearch defaultOpen defaultValue="moss" onSearch={onSearch} />)
  await userEvent.click(screen.getByRole('button', { name: 'Submit' }))
  expect(onSearch).toHaveBeenCalledWith('moss')
})

test('Escape closes it, gives focus back to the button and keeps the text', async () => {
  render(<GlassSearch defaultOpen defaultValue="moss" />)
  await userEvent.click(screen.getByRole('searchbox'))
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('searchbox')).toBeNull()
  expect(toggle()).toHaveFocus()
  await userEvent.click(toggle())
  expect(screen.getByRole('searchbox')).toHaveValue('moss')
})

test('leaving with an empty field closes it; leaving with text keeps it open', async () => {
  const { unmount } = render(<GlassSearch defaultOpen />)
  const field = screen.getByRole('searchbox')
  field.focus()
  fireEvent.blur(field, { relatedTarget: document.body })
  expect(screen.queryByRole('searchbox')).toBeNull()
  unmount()

  render(<GlassSearch defaultOpen defaultValue="moss" />)
  const kept = screen.getByRole('searchbox')
  kept.focus()
  fireEvent.blur(kept, { relatedTarget: document.body })
  expect(screen.getByRole('searchbox')).toBeInTheDocument()
})

test('open can be controlled', async () => {
  const onOpenChange = vi.fn()
  const { rerender } = render(<GlassSearch open={false} onOpenChange={onOpenChange} />)
  await userEvent.click(toggle())
  expect(onOpenChange).toHaveBeenCalledWith(true)
  expect(screen.queryByRole('searchbox')).toBeNull()
  rerender(<GlassSearch open onOpenChange={onOpenChange} />)
  expect(screen.getByRole('searchbox')).toBeInTheDocument()
})

test('asks for refraction only while it is a small bubble, and wears the glass theme colours', async () => {
  render(<GlassSearch data-testid="form" />)
  expect(vi.mocked(useRefraction)).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ enabled: true }))
  expect(screen.getByTestId('form').className).toContain('--glass-fg')
  await userEvent.click(toggle())
  expect(vi.mocked(useRefraction)).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ enabled: false }))
})

test('idle: no animation frames and no window listeners; reduced motion is marked', () => {
  const frames = vi.spyOn(window, 'requestAnimationFrame')
  const listeners = vi.spyOn(window, 'addEventListener')
  render(<GlassSearch data-testid="form" />)
  expect(frames).not.toHaveBeenCalled()
  expect(listeners).not.toHaveBeenCalled()
  expect(screen.getByTestId('form')).toHaveAttribute('data-motion', 'off')
})

test.each([false, true])('hydrates without a mismatch (defaultOpen %s)', async (defaultOpen) => {
  expect(await hydrationErrors(<GlassSearch defaultOpen={defaultOpen} />)).toEqual([])
})


test('typing in the field draws no coloured outline around the whole bar', () => {
  render(<GlassSearch data-testid="form" defaultOpen />)
  expect(screen.getByTestId('form').className).not.toMatch(/outline|ring-\[/)
})

test('keyboard focus on the buttons still shows a soft white ring', () => {
  render(<GlassSearch defaultOpen />)
  expect(screen.getByRole('button', { name: 'Submit' }).className).toContain('focus-visible:ring-white/80')
})
