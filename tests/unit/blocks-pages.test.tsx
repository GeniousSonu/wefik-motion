import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { categoryHref } from '@/catalog/href'
import { blockNavigation } from '@/catalog/navigation'
import BlocksPage from '@/app/blocks/page'
import { generateStaticParams as blockParams } from '@/app/blocks/[slug]/page'
import { generateStaticParams as previewParams } from '@/app/preview/[slug]/page'
import { BlockPreview } from '@/components/docs/BlockPreview'
import BlockPage from '@/app/blocks/[slug]/page'
import { mockObserver } from '../helpers/observer'

// CodeBlock is an async server component, which this renderer cannot run.
vi.mock('@/components/docs/CodeBlock', () => ({ CodeBlock: ({ title }: { title: string }) => <pre>{title}</pre> }))

test('the Blocks page lists Mosaic instead of saying coming soon', () => {
  render(<BlocksPage />)
  expect(screen.getByRole('link', { name: 'Mosaic' })).toHaveAttribute('href', '/blocks/mosaic')
  expect(screen.queryByText(/coming soon/i)).toBeNull()
})

test('each block has a page and a preview of its own', () => {
  expect(blockParams()).toEqual([
    { slug: 'mosaic' }, { slug: 'spindle' }, { slug: 'showreel' }, { slug: 'dust-works' }, { slug: 'stillwater' },
    { slug: 'hero-split' }, { slug: 'hero-centered' }, { slug: 'feature-bento' }, { slug: 'pricing-table' },
    { slug: 'faq-section' }, { slug: 'quotes-section' }, { slug: 'stats-band' }, { slug: 'cta-banner' },
    { slug: 'contact-section' }, { slug: 'site-footer' },
  ])
  expect(previewParams()).toContainEqual({ slug: 'mosaic' })
  expect(previewParams()).toContainEqual({ slug: 'spindle' })
})

test('the sidebar beside blocks lists the guides and the blocks', () => {
  expect(blockNavigation.map((group) => group.label)).toEqual(['Start here', 'Blocks'])
  expect(blockNavigation[1].items.map((item) => item.href)).toEqual([
    '/blocks/mosaic', '/blocks/spindle', '/blocks/showreel', '/blocks/dust-works', '/blocks/stillwater',
    '/blocks/hero-split', '/blocks/hero-centered', '/blocks/feature-bento', '/blocks/pricing-table',
    '/blocks/faq-section', '/blocks/quotes-section', '/blocks/stats-band', '/blocks/cta-banner',
    '/blocks/contact-section', '/blocks/site-footer',
  ])
  expect(blockNavigation[1].items[0].added).toBeTruthy()
  expect(categoryHref('blocks')).toBe('/blocks')
})

test('the preview shows the block at a desktop width, or a phone width', async () => {
  render(<BlockPreview name="mosaic" />)
  const frame = screen.getByTitle('Block preview')
  expect(frame).toHaveAttribute('src', '/preview/mosaic')
  expect(frame).toHaveStyle({ width: '1280px' })
  await userEvent.click(screen.getByRole('button', { name: 'Phone' }))
  expect(screen.getByTitle('Block preview')).toHaveStyle({ width: '375px' })
})

test('each block has a live picture on the Blocks page, once it is near', () => {
  const observer = mockObserver()
  const { container } = render(<BlocksPage />)
  expect(container.querySelector('iframe')).toBeNull()
  observer.show()
  expect([...container.querySelectorAll('iframe')].map((frame) => frame.getAttribute('src'))).toEqual([
    '/preview/mosaic', '/preview/spindle', '/preview/showreel', '/preview/dust-works', '/preview/stillwater',
    '/preview/hero-split', '/preview/hero-centered', '/preview/feature-bento', '/preview/pricing-table',
    '/preview/faq-section', '/preview/quotes-section', '/preview/stats-band', '/preview/cta-banner',
    '/preview/contact-section', '/preview/site-footer',
  ])
})

test('a block page has the preview and the install command, with usage and props but nothing to customise and no full source', async () => {
  render(await BlockPage({ params: Promise.resolve({ slug: 'spindle' }) }))
  expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toHaveTextContent('Blocks')
  expect(screen.getByRole('link', { name: 'Previous: Mosaic' })).toHaveAttribute('href', '/blocks/mosaic')
  expect(screen.getByTitle('Block preview')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Installation' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Usage' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Props' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Code' })).toBeNull()
  expect(screen.queryByRole('complementary', { name: 'Customize' })).toBeNull()
})

test('the preview has the same tools as a background', () => {
  render(<BlockPreview name="spindle" />)
  for (const name of ['Replay animation', 'Full screen']) expect(screen.getByRole('button', { name })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Copy share link' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Open preview in a new tab' })).toHaveAttribute('href', '/preview/spindle')
})

test('the preview can be dragged narrower, and the window inside takes that screen width', () => {
  render(<BlockPreview name="spindle" />)
  const grip = screen.getByRole('separator', { name: 'Drag to resize preview' })
  const slot = grip.parentElement!
  Object.defineProperty(slot, 'clientWidth', { value: 896, configurable: true })
  fireEvent.keyDown(grip, { key: 'Home' })
  // 320px of page at the preview's 0.7 scale is a 457px screen.
  expect(screen.getByTitle('Block preview')).toHaveStyle({ width: '457px' })
  expect(screen.getByText('457px')).toBeInTheDocument()
  fireEvent.keyDown(screen.getByRole('separator'), { key: 'End' })
  expect(screen.queryByText(/^\d+px$/)).toBeNull()
})

test('the phone size has nothing to drag', async () => {
  render(<BlockPreview name="spindle" />)
  await userEvent.click(screen.getByRole('button', { name: 'Phone' }))
  expect(screen.queryByRole('separator')).toBeNull()
})
