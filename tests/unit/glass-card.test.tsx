import { render, screen } from '@testing-library/react'
import { GlassCard } from '@/components/ui/glass-card'
import { useRefraction } from '@/hooks/wefik/use-refraction'
import { mockMedia } from '../helpers/match-media'

vi.mock('@/hooks/wefik/use-refraction', () => ({ useRefraction: vi.fn(() => ({ url: 'data:x', scale: 4, width: 20, height: 20 })) }))

beforeEach(() => mockMedia({}))

test('shows its header above its content', () => {
  render(
    <GlassCard data-testid="card" header={<h3>Display</h3>}>
      <p>Brightness</p>
    </GlassCard>,
  )
  const card = screen.getByTestId('card')
  expect(card).toHaveTextContent('DisplayBrightness')
  expect(screen.getByRole('heading', { name: 'Display' })).toBeInTheDocument()
})

test('is a frosted lens where refraction is available, and frosted glass when asked not to be', () => {
  const { rerender } = render(<GlassCard data-testid="card">x</GlassCard>)
  expect(screen.getByTestId('card')).toHaveAttribute('data-glass', 'refract')
  expect(screen.getByTestId('card').querySelector<HTMLElement>('[data-layer=backdrop]')!.style.backdropFilter).toContain('blur(12px)')
  rerender(<GlassCard data-testid="card" refract={false}>x</GlassCard>)
  expect(screen.getByTestId('card')).toHaveAttribute('data-glass', 'lite')
  expect(vi.mocked(useRefraction)).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ enabled: false }))
})

test('padding can be turned off and className is kept', () => {
  const { rerender } = render(<GlassCard data-testid="card" className="mine">x</GlassCard>)
  expect(screen.getByTestId('card')).toHaveClass('p-5', 'mine')
  rerender(<GlassCard data-testid="card" padded={false}>x</GlassCard>)
  expect(screen.getByTestId('card')).not.toHaveClass('p-5')
})
