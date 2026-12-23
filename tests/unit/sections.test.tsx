import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockMedia } from '../helpers/match-media'

beforeEach(() => {
  mockMedia({ '(prefers-reduced-motion: reduce)': false })
})

// HeroCentered — email capture form with inline validation and async submission.
import { HeroCentered } from '@/components/hero-centered'

// PricingTable — monthly/yearly toggle.
import { PricingTable } from '@/components/pricing-table'

// FaqSection — search filtering accordion.
import { FaqSection } from '@/components/faq-section'

// ContactSection — form validation and sending state.
import { ContactSection } from '@/components/contact-section'

// SiteFooter — newsletter subscribe form.
import { SiteFooter } from '@/components/site-footer'

// StatsBand — renders stat labels.
import { StatsBand } from '@/components/stats-band'

// CtaBanner — renders both links.
import { CtaBanner } from '@/components/cta-banner'

// QuotesSection — renders quotes.
import { QuotesSection } from '@/components/quotes-section'

// HeroSplit — renders with defaults.
import { HeroSplit } from '@/components/hero-split'

// FeatureBento — renders feature titles.
import { FeatureBento } from '@/components/feature-bento'

// ─── HeroCentered ────────────────────────────────────────────────────────────

test('HeroCentered shows an error when an invalid email is submitted', async () => {
  render(<HeroCentered onSubmit={async () => 'Done.'} />)
  const input = screen.getByRole('textbox', { name: /email/i })
  await userEvent.type(input, 'not-an-email')
  await userEvent.tab()
  expect(screen.getByRole('alert')).toBeInTheDocument()
})

test('HeroCentered shows success message after onSubmit resolves', async () => {
  render(<HeroCentered onSubmit={async () => "You're on the list."} />)
  await userEvent.type(screen.getByRole('textbox', { name: /email/i }), 'user@example.com')
  await userEvent.click(screen.getByRole('button'))
  await waitFor(() => expect(screen.queryByRole('textbox')).toBeNull())
})

test('HeroCentered re-enables the button after onSubmit rejects', async () => {
  render(<HeroCentered onSubmit={async () => { throw new Error('server error') }} />)
  await userEvent.type(screen.getByRole('textbox', { name: /email/i }), 'user@example.com')
  await userEvent.click(screen.getByRole('button'))
  // After rejection the form returns to idle — the button is no longer disabled.
  await waitFor(() => expect(screen.getByRole('button')).not.toBeDisabled())
})

// ─── PricingTable ─────────────────────────────────────────────────────────────

test('PricingTable switches from monthly to yearly billing', async () => {
  render(<PricingTable />)
  const yearlyBtn = screen.getByRole('button', { name: 'Yearly' })
  expect(yearlyBtn).toHaveAttribute('data-active', 'false')
  await userEvent.click(yearlyBtn)
  expect(yearlyBtn).toHaveAttribute('data-active', 'true')
})

// ─── FaqSection ───────────────────────────────────────────────────────────────

test('FaqSection filters questions by search input', async () => {
  render(
    <FaqSection
      items={[
        { question: 'Do I need a build step?', answer: 'No.' },
        { question: 'Which frameworks are supported?', answer: 'React 18+.' },
      ]}
    />,
  )
  const search = screen.getByRole('searchbox')
  await userEvent.type(search, 'build')
  expect(screen.getByText('Do I need a build step?')).toBeInTheDocument()
  expect(screen.queryByText('Which frameworks are supported?')).toBeNull()
})

test('FaqSection shows the empty label when no questions match', async () => {
  render(
    <FaqSection
      emptyLabel="Nothing found."
      items={[{ question: 'First question', answer: 'Answer.' }]}
    />,
  )
  await userEvent.type(screen.getByRole('searchbox'), 'xyzxyz')
  expect(screen.getByText('Nothing found.')).toBeInTheDocument()
})

// ─── ContactSection ───────────────────────────────────────────────────────────

test('ContactSection shows inline errors after the form is submitted with empty fields', async () => {
  render(<ContactSection onSubmit={async () => {}} />)
  await userEvent.click(screen.getByRole('button', { name: /send/i }))
  await waitFor(() => {
    const errors = screen.getAllByRole('alert')
    expect(errors.length).toBeGreaterThan(0)
  })
})

test('ContactSection shows sent state after onSubmit resolves', async () => {
  render(<ContactSection onSubmit={async () => {}} successMessage="All done." />)
  await userEvent.type(screen.getByLabelText(/name/i), 'Alice')
  await userEvent.type(screen.getByLabelText(/email/i), 'alice@example.com')
  await userEvent.type(screen.getByLabelText(/message/i), 'Hello there.')
  await userEvent.click(screen.getByRole('button', { name: /send/i }))
  await waitFor(() => expect(screen.getByText('All done.')).toBeInTheDocument())
})

// ─── SiteFooter ───────────────────────────────────────────────────────────────

test('SiteFooter shows subscribed state after onSubscribe is called', async () => {
  render(<SiteFooter onSubscribe={() => {}} brand="Acme" />)
  await userEvent.type(screen.getByRole('textbox'), 'reader@example.com')
  await userEvent.click(screen.getByRole('button', { name: /subscribe/i }))
  await waitFor(() => expect(screen.queryByRole('textbox')).toBeNull())
})

// ─── StatsBand ────────────────────────────────────────────────────────────────

test('StatsBand renders stat labels', () => {
  render(
    <StatsBand
      stats={[
        { value: 100, label: 'Developers' },
        { value: 99, suffix: '%', label: 'Uptime' },
      ]}
    />,
  )
  expect(screen.getByText('Developers')).toBeInTheDocument()
  expect(screen.getByText('Uptime')).toBeInTheDocument()
})

// ─── CtaBanner ────────────────────────────────────────────────────────────────

test('CtaBanner renders CTA links with correct hrefs', () => {
  render(
    <CtaBanner
      heading="Get started"
      actions={[
        { label: 'Start free', href: '/start' },
        { label: 'Learn more', href: '/docs' },
      ]}
    />,
  )
  expect(screen.getByRole('link', { name: 'Start free' })).toHaveAttribute('href', '/start')
  expect(screen.getByRole('link', { name: 'Learn more' })).toHaveAttribute('href', '/docs')
})

// ─── QuotesSection ────────────────────────────────────────────────────────────

test('QuotesSection renders all quote texts', () => {
  render(
    <QuotesSection
      quotes={[
        { text: 'Great library.', author: 'A. Dev', role: 'Engineer' },
        { text: 'Saved us time.', author: 'B. Lead', role: 'Tech Lead' },
      ]}
    />,
  )
  expect(screen.getAllByText(/Great library/)[0]).toBeInTheDocument()
  expect(screen.getAllByText(/Saved us time/)[0]).toBeInTheDocument()
})

// ─── HeroSplit ────────────────────────────────────────────────────────────────

test('HeroSplit renders the heading lines and primary CTA', () => {
  render(
    <HeroSplit
      lines={['Hello world', 'Second line']}
      primary={{ label: 'Get started', href: '/start' }}
    />,
  )
  expect(screen.getByText('Hello world')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Get started' })).toHaveAttribute('href', '/start')
})

// ─── FeatureBento ─────────────────────────────────────────────────────────────

test('FeatureBento renders all feature titles', () => {
  render(
    <FeatureBento
      features={[
        { label: 'Effect', title: 'Wave effect', description: 'Smooth waves.' },
        { label: 'Layout', title: 'Grid pattern', description: 'Clean grids.' },
      ]}
    />,
  )
  expect(screen.getByText('Wave effect')).toBeInTheDocument()
  expect(screen.getByText('Grid pattern')).toBeInTheDocument()
})
