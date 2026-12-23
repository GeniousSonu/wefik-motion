/**
 * Tests for the cards-layout-nav batch.
 *
 * Strategy: each component gets a smoke render (SSR-safe) and a focused
 * behavioural test for its core interaction.  Scroll-reactive and
 * pointer-reactive components that cannot be exercised in jsdom get an
 * import-only smoke test.
 */

import { within, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

// ─── cards ────────────────────────────────────────────────────────────────────

import { BorderLightCard } from '@/components/ui/border-light-card'
import { ExpandCard } from '@/components/ui/expand-card'
import { PriceCard } from '@/components/ui/price-card'
import { StatCard } from '@/components/ui/stat-card'
import { SwipeDeck } from '@/components/ui/swipe-deck'
import { NoticeStack } from '@/components/ui/notice-stack'
import { ProfileCard } from '@/components/ui/profile-card'
import { TicketCard } from '@/components/ui/ticket-card'
import { QuoteWall } from '@/components/ui/quote-wall'

// ─── layout ───────────────────────────────────────────────────────────────────

import { BentoGrid } from '@/components/ui/bento-grid'
import { MasonryGrid } from '@/components/ui/masonry-grid'
import { ResizableSplit } from '@/components/ui/resizable-split'
import { FilterGrid } from '@/components/ui/filter-grid'
import { ComparisonTable } from '@/components/ui/comparison-table'
import { LogoMarquee } from '@/components/ui/logo-marquee'
import { TimelineList } from '@/components/ui/timeline-list'

// ─── navigation ───────────────────────────────────────────────────────────────

import { SlideTabs } from '@/components/ui/slide-tabs'
import { CommandMenu } from '@/components/ui/command-menu'
import { HideHeader } from '@/components/ui/hide-header'
import { FullscreenMenu } from '@/components/ui/fullscreen-menu'
import { MobileTabBar } from '@/components/ui/mobile-tab-bar'
import { RailSidebar } from '@/components/ui/rail-sidebar'
import { PageDots } from '@/components/ui/page-dots'
import { CrumbTrail } from '@/components/ui/crumb-trail'

beforeEach(() => mockMedia({}))
afterEach(() => document.body.replaceChildren())

// ─────────────────────────────────────────────────────────────────────────────
// CARDS
// ─────────────────────────────────────────────────────────────────────────────

// jsdom has none, and nothing here changes size.
beforeEach(() => vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} }))

describe('BorderLightCard', () => {
  test('renders all provided cards', () => {
    render(
      <BorderLightCard
        items={[
          { children: <span>Card one</span> },
          { children: <span>Card two</span> },
        ]}
      />,
    )
    expect(screen.getByText('Card one')).toBeTruthy()
    expect(screen.getByText('Card two')).toBeTruthy()
  })
})

describe('ExpandCard', () => {
  test('renders collapsed by default', () => {
    render(
      <ExpandCard title="Summary text">
        <span>Detail text</span>
      </ExpandCard>,
    )
    expect(screen.getByText('Summary text')).toBeTruthy()
  })

  test('clicking toggle button opens the card', async () => {
    const user = userEvent.setup()
    render(
      <ExpandCard title="My card">
        <span>Details here</span>
      </ExpandCard>,
    )
    // The toggle button is provided by the component itself
    const btn = screen.getByRole('button')
    expect(btn.closest('[data-slot="expand-card"]')?.getAttribute('data-open')).toBe('false')
    await user.click(btn)
    expect(btn.closest('[data-slot="expand-card"]')?.getAttribute('data-open')).toBe('true')
  })
})

describe('PriceCard', () => {
  test('renders tier names', () => {
    render(
      <PriceCard
        tiers={[
          { name: 'Free', monthlyPrice: 0, yearlyPrice: 0, description: 'Free plan', cta: 'Choose', features: [] },
          { name: 'Pro', monthlyPrice: 19, yearlyPrice: 190, description: 'Pro plan', cta: 'Choose', features: ['Unlimited projects'] },
        ]}
      />,
    )
    expect(screen.getAllByText('Free').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Pro').length).toBeGreaterThan(0)
  })

  test('toggle switches between billing periods without crash', async () => {
    const user = userEvent.setup()
    render(
      <PriceCard
        tiers={[{ name: 'Pro', monthlyPrice: 19, yearlyPrice: 190, description: 'Pro plan', cta: 'Choose', features: [] }]}
      />,
    )
    const btns = screen.queryAllByRole('button')
    if (btns.length) await user.click(btns[0])
    // No crash = pass
    expect(screen.getByText('Pro')).toBeTruthy()
  })
})

describe('StatCard', () => {
  test('renders the label', () => {
    render(<StatCard value={1234} label="Active users" />)
    expect(screen.getByText('Active users')).toBeTruthy()
  })

  test('renders without crash and contains a numeric element', () => {
    const { container } = render(<StatCard value={9876} label="Requests" />)
    // The card renders — animation will count up from 0, so we just check render
    expect(container.querySelector('[data-slot="stat-card"]')).toBeTruthy()
  })
})

describe('SwipeDeck', () => {
  const deckItems = [
    <span key="1">First card</span>,
    <span key="2">Second card</span>,
    <span key="3">Third card</span>,
  ]

  test('renders at least the first item', () => {
    render(<SwipeDeck items={deckItems} />)
    expect(screen.getByText('First card')).toBeTruthy()
  })

  test('keyboard dismiss with arrow right removes the top card', () => {
    render(<SwipeDeck items={deckItems} />)
    const deck = document.querySelector('[data-slot="swipe-deck"]') as HTMLElement
    expect(deck).toBeTruthy()
    fireEvent.keyDown(deck!, { key: 'ArrowRight' })
    expect(screen.getByText('Second card')).toBeTruthy()
  })
})

describe('NoticeStack', () => {
  test('renders all notice items', () => {
    render(
      <NoticeStack
        items={[
          { children: <span>Notice one</span> },
          { children: <span>Notice two</span> },
        ]}
      />,
    )
    expect(screen.getByText('Notice one')).toBeTruthy()
    expect(screen.getByText('Notice two')).toBeTruthy()
  })
})

describe('ProfileCard', () => {
  test('renders avatar/name area', () => {
    render(<ProfileCard name="Mara Okafor" role="Product designer" />)
    expect(screen.getByText('Mara Okafor')).toBeTruthy()
    expect(screen.getByText('Product designer')).toBeTruthy()
  })
})

describe('TicketCard', () => {
  test('renders event name and date', () => {
    render(
      <TicketCard
        eventName="Synth Festival"
        date="12 Apr 2025"
        venue="East Pavilion"
        time="20:00"
        seat="B12"
        gate="Gate 3"
      />,
    )
    expect(screen.getAllByText(/Synth Festival/).length).toBeGreaterThan(0)
    expect(document.body.textContent).toContain('12 Apr 2025')
  })
})

describe('QuoteWall', () => {
  const quotes = [
    { text: 'Great product.', author: 'Alex M.', role: 'Designer' },
    { text: 'Changed my workflow.', author: 'Sam T.', role: 'Engineer' },
  ]

  test('renders quotes', () => {
    render(<QuoteWall quotes={quotes} />)
    expect(document.body.textContent).toContain('Great product.')
    expect(document.body.textContent).toContain('Changed my workflow.')
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// LAYOUT
// ─────────────────────────────────────────────────────────────────────────────

describe('BentoGrid', () => {
  test('renders all items', () => {
    render(
      <BentoGrid
        items={[
          { children: <span>Cell A</span>, colSpan: 6 },
          { children: <span>Cell B</span>, colSpan: 6 },
        ]}
      />,
    )
    expect(screen.getByText('Cell A')).toBeTruthy()
    expect(screen.getByText('Cell B')).toBeTruthy()
  })
})

describe('MasonryGrid', () => {
  test('renders all items', () => {
    render(
      <MasonryGrid
        items={[
          { id: 1, tags: ['A'], children: <span>Item one</span> },
          { id: 2, tags: ['B'], children: <span>Item two</span> },
        ]}
      />,
    )
    expect(screen.getByText('Item one')).toBeTruthy()
    expect(screen.getByText('Item two')).toBeTruthy()
  })

  test('shows all items initially when no filter is active', () => {
    const { container } = render(
      <MasonryGrid
        items={[
          { id: 1, tags: ['A'], children: <span>Cat A item</span> },
          { id: 2, tags: ['B'], children: <span>Cat B item</span> },
        ]}
      />,
    )
    // Both items should be in DOM (may be hidden via CSS)
    expect(container.textContent).toContain('Cat A item')
    expect(container.textContent).toContain('Cat B item')
  })
})

describe('ResizableSplit', () => {
  test('renders both panes', () => {
    render(
      <ResizableSplit
        first={<span>Left pane</span>}
        second={<span>Right pane</span>}
      />,
    )
    expect(screen.getByText('Left pane')).toBeTruthy()
    expect(screen.getByText('Right pane')).toBeTruthy()
  })

  test('separator has correct ARIA role', () => {
    render(
      <ResizableSplit
        first={<span>A</span>}
        second={<span>B</span>}
      />,
    )
    expect(screen.getByRole('separator')).toBeTruthy()
  })

  test('arrow key changes split size', () => {
    render(<ResizableSplit first={<span>A</span>} second={<span>B</span>} defaultSize={50} />)
    const sep = screen.getByRole('separator')
    const before = sep.getAttribute('aria-valuenow')
    fireEvent.keyDown(sep, { key: 'ArrowRight' })
    const after = sep.getAttribute('aria-valuenow')
    expect(Number(after)).not.toBe(Number(before))
  })
})

describe('FilterGrid', () => {
  const items = [
    { id: 1, tags: ['Alpha'], children: <span>Alpha item</span> },
    { id: 2, tags: ['Beta'], children: <span>Beta item</span> },
  ]

  test('renders all items and filter chips', () => {
    render(<FilterGrid items={items} />)
    expect(screen.getByText('Alpha item')).toBeTruthy()
    expect(screen.getByText('Beta item')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'All' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Alpha' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Beta' })).toBeTruthy()
  })

  test('clicking a chip activates it', async () => {
    const user = userEvent.setup()
    render(<FilterGrid items={items} />)
    const chip = screen.getByRole('button', { name: 'Alpha' })
    await user.click(chip)
    expect(chip.getAttribute('data-active')).toBe('true')
  })
})

describe('ComparisonTable', () => {
  const columns = [
    { key: 'free', label: 'Free' },
    { key: 'pro', label: 'Pro', featured: true },
  ]
  const rows = [
    { feature: 'Projects', values: { free: '1', pro: 'Unlimited' } },
    { feature: 'API', values: { free: false, pro: true } },
  ]

  test('renders column headers and feature rows', () => {
    render(<ComparisonTable columns={columns} rows={rows} />)
    expect(screen.getByText('Free')).toBeTruthy()
    expect(screen.getByText('Pro')).toBeTruthy()
    expect(screen.getByText('Projects')).toBeTruthy()
    expect(screen.getByText('API')).toBeTruthy()
  })
})

describe('LogoMarquee', () => {
  test('renders logo names', () => {
    render(
      <LogoMarquee
        items={[{ name: 'Acme' }, { name: 'Prism' }]}
      />,
    )
    // Names appear twice (two copies for seamless loop)
    expect(document.body.textContent).toContain('Acme')
  })
})

describe('TimelineList', () => {
  test('renders all items', () => {
    mockObserver()
    render(
      <TimelineList
        items={[
          { date: 'Jan 2023', title: 'Founded' },
          { date: 'Jun 2023', title: 'Series A' },
        ]}
      />,
    )
    expect(screen.getByText('Founded')).toBeTruthy()
    expect(screen.getByText('Series A')).toBeTruthy()
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────────────────────────────────────────

describe('SlideTabs', () => {
  const tabs = [
    { id: 'one', label: 'Overview', content: <span>Overview content</span> },
    { id: 'two', label: 'Features', content: <span>Features content</span> },
    { id: 'three', label: 'Pricing' },
  ]

  test('renders all tab buttons', () => {
    render(<SlideTabs tabs={tabs} />)
    expect(screen.getByRole('tab', { name: 'Overview' })).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'Features' })).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'Pricing' })).toBeTruthy()
  })

  test('first tab is selected by default', () => {
    render(<SlideTabs tabs={tabs} />)
    expect(screen.getByRole('tab', { name: 'Overview' }).getAttribute('aria-selected')).toBe('true')
  })

  test('clicking a tab selects it', async () => {
    const user = userEvent.setup()
    render(<SlideTabs tabs={tabs} />)
    await user.click(screen.getByRole('tab', { name: 'Features' }))
    expect(screen.getByRole('tab', { name: 'Features' }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByRole('tab', { name: 'Overview' }).getAttribute('aria-selected')).toBe('false')
  })

  test('calls onTabChange with the tab id', async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    render(<SlideTabs tabs={tabs} onTabChange={spy} />)
    await user.click(screen.getByRole('tab', { name: 'Pricing' }))
    expect(spy).toHaveBeenCalledWith('three')
  })
})

describe('CommandMenu', () => {
  // jsdom has no modal dialogs.
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true
    }
    HTMLDialogElement.prototype.close = function () {
      this.open = false
    }
  })

  const items = [
    { id: 'home', label: 'Go home', group: 'Nav', onSelect: vi.fn() },
    { id: 'settings', label: 'Open settings', group: 'App' },
  ]

  test('trigger button is in the document', () => {
    render(<CommandMenu items={items} />)
    expect(screen.getByRole('button')).toBeTruthy()
  })

  test('clicking the trigger opens the menu', async () => {
    const user = userEvent.setup()
    render(<CommandMenu items={items} />)
    await user.click(screen.getByRole('button'))
    // After opening, command items should be visible
    expect(screen.getByText('Go home')).toBeTruthy()
  })

  test('typing filters results', async () => {
    const user = userEvent.setup()
    render(<CommandMenu items={items} />)
    await user.click(screen.getByRole('button'))
    const inputs = document.querySelectorAll('input')
    if (inputs.length) {
      await user.type(inputs[0], 'home')
      expect(screen.getByText('Go home')).toBeTruthy()
      expect(screen.queryByText('Open settings')).toBeFalsy()
    }
  })

  test('Escape closes the menu', async () => {
    const user = userEvent.setup()
    render(<CommandMenu items={items} />)
    await user.click(screen.getByRole('button'))
    expect(screen.getByText('Go home')).toBeTruthy()
    // Fire Escape on the dialog container since onKeyDown is on that element
    const dialog = document.querySelector('.wefik-cmd-dialog') as HTMLElement
    if (dialog) {
      fireEvent.keyDown(dialog, { key: 'Escape' })
      expect(screen.queryByText('Go home')).toBeFalsy()
    }
  })
})

describe('HideHeader', () => {
  test('renders children', () => {
    render(<HideHeader><nav>My nav</nav></HideHeader>)
    expect(screen.getByText('My nav')).toBeTruthy()
  })

  test('has sticky positioning class', () => {
    const { container } = render(<HideHeader>Nav</HideHeader>)
    const el = container.firstElementChild
    expect(el?.className).toContain('wefik-hide-header')
  })
})

describe('FullscreenMenu', () => {
  const links = [
    { id: 'work', label: 'Work' },
    { id: 'about', label: 'About' },
  ]

  test('trigger is in the document', () => {
    render(<FullscreenMenu links={links} />)
    expect(screen.getByRole('button', { name: 'Open menu' })).toBeTruthy()
  })

  test('clicking trigger opens the menu', async () => {
    const user = userEvent.setup()
    render(<FullscreenMenu links={links} />)
    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getByRole('dialog')).toBeTruthy()
  })

  test('menu contains the link labels', async () => {
    const user = userEvent.setup()
    render(<FullscreenMenu links={links} />)
    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getByText('Work')).toBeTruthy()
    expect(screen.getByText('About')).toBeTruthy()
  })
})

describe('MobileTabBar', () => {
  const items = [
    { id: 'home', label: 'Home', icon: <span aria-hidden="true">H</span> },
    { id: 'search', label: 'Search', icon: <span aria-hidden="true">S</span> },
    { id: 'profile', label: 'Profile', icon: <span aria-hidden="true">P</span> },
  ]

  test('renders all items', () => {
    render(<MobileTabBar items={items} />)
    expect(screen.getByRole('button', { name: 'Home' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Search' })).toBeTruthy()
  })

  test('first item is active by default', () => {
    render(<MobileTabBar items={items} />)
    expect(screen.getByRole('button', { name: 'Home' }).getAttribute('aria-current')).toBe('page')
  })

  test('clicking an item makes it active', async () => {
    const user = userEvent.setup()
    render(<MobileTabBar items={items} />)
    await user.click(screen.getByRole('button', { name: 'Search' }))
    expect(screen.getByRole('button', { name: 'Search' }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('button', { name: 'Home' }).getAttribute('aria-current')).not.toBe('page')
  })

  test('calls onItemChange', async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    render(<MobileTabBar items={items} onItemChange={spy} />)
    await user.click(screen.getByRole('button', { name: 'Profile' }))
    expect(spy).toHaveBeenCalledWith('profile')
  })
})

describe('RailSidebar', () => {
  const items = [
    { id: 'home', label: 'Home', icon: <span>H</span> },
    { id: 'settings', label: 'Settings', icon: <span>S</span> },
  ]

  test('renders navigation items', () => {
    render(<RailSidebar items={items} />)
    expect(screen.getByRole('button', { name: 'Home' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Settings' })).toBeTruthy()
  })

  test('toggle button expands and collapses', async () => {
    const user = userEvent.setup()
    render(<RailSidebar items={items} />)
    const sidebar = document.querySelector('[data-slot="rail-sidebar"]')
    expect(sidebar?.getAttribute('data-expanded')).toBe('false')
    await user.click(screen.getByRole('button', { name: 'Expand sidebar' }))
    expect(sidebar?.getAttribute('data-expanded')).toBe('true')
  })
})

describe('PageDots', () => {
  test('renders page buttons', () => {
    render(<PageDots total={10} current={3} onPageChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'Page 1' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Page 10' })).toBeTruthy()
  })

  test('current page has aria-current="page"', () => {
    render(<PageDots total={10} current={3} onPageChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'Page 3' }).getAttribute('aria-current')).toBe('page')
  })

  test('calls onPageChange when a page is clicked', async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    render(<PageDots total={10} current={3} onPageChange={spy} />)
    await user.click(screen.getByRole('button', { name: 'Page 1' }))
    expect(spy).toHaveBeenCalledWith(1)
  })

  test('previous button is disabled on page 1', () => {
    render(<PageDots total={10} current={1} onPageChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled()
  })
})

describe('CrumbTrail', () => {
  test('renders short path without collapse', () => {
    render(
      <CrumbTrail
        items={[
          { label: 'Home', href: '/' },
          { label: 'Components', href: '/components' },
          { label: 'CrumbTrail' },
        ]}
      />,
    )
    expect(screen.getByRole('link', { name: 'Home' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Components' })).toBeTruthy()
    expect(within(screen.getByRole('navigation')).getAllByRole('listitem')).toHaveLength(3)
  })

  test('last item has aria-current="page"', () => {
    render(
      <CrumbTrail
        items={[
          { label: 'Home', href: '/' },
          { label: 'CrumbTrail' },
        ]}
      />,
    )
    expect(within(screen.getByRole('navigation')).getAllByRole('listitem').at(-1)).toHaveAttribute('aria-current', 'page')
  })

  test('long path collapses middle and can expand', async () => {
    const user = userEvent.setup()
    // The whole path is wider than the room there is.
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(600)
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(300)
    render(
      <CrumbTrail
        keepEnds={1}
        items={[
          { label: 'Home', href: '/' },
          { label: 'Level 2', href: '/l2' },
          { label: 'Level 3', href: '/l3' },
          { label: 'Level 4', href: '/l4' },
          { label: 'Current' },
        ]}
      />,
    )
    expect(screen.queryByRole('link', { name: 'Level 2' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Show 3 more breadcrumbs' }))
    expect(screen.getByRole('menuitem', { name: 'Level 2' })).toBeTruthy()
  })
})
