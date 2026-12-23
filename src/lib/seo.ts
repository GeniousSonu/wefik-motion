import type { Metadata } from 'next'
import type { Category } from '@/catalog/types'
import { resolveBaseUrl } from '../../scripts/to-registry'

export const siteName = 'Wefik Motion'
export const siteUrl = () => resolveBaseUrl(process.env)

export const wefikUrl = 'https://wefik.in'
/** Where questions, faults and requests go. */
export const contactUrl = wefikUrl

/** Everything a page tells search engines and link previews. `picture` names one of the images under /og. */
export function pageMetadata({ title, description, path, picture = 'home', absolute = false }: { title: string; description: string; path: string; picture?: string; absolute?: boolean }): Metadata {
  const full = absolute ? title : `${title} · ${siteName}`
  const image = { url: `/og/${picture}`, width: 1200, height: 630, alt: title }
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { title: full, description, url: path, siteName, type: 'website', locale: 'en_GB', images: [image] },
    twitter: { card: 'summary_large_image', title: full, description, images: [image.url] },
  }
}

/** The name of a guide's picture under /og. */
export const guidePicture = (slug: string) => `docs-${slug.replaceAll('/', '-')}`

interface CategoryCopy {
  /** What one of them is called in a page title: "Magnetic Button: React button". */
  one: string
  /** The category page's own title. */
  title: string
  text: string
}

export const categoryCopy: Record<Category, CategoryCopy> = {
  buttons: { one: 'React button', title: 'Animated React buttons', text: 'Buttons with a reason to be pressed: ones that lean, fill, hold, morph and report back. Each is a real button element with a visible focus ring, so it works from the keyboard as well as the mouse.' },
  text: { one: 'React text animation', title: 'React text animations', text: 'Headlines that type, scramble, blur into focus or roll like an odometer. Screen readers are always given the sentence whole, whatever the letters are doing on screen.' },
  loaders: { one: 'React loader', title: 'React loaders and spinners', text: 'Waiting states for the short pause and the long one, from a quiet ring to a card that dissolves into the finished picture. Each announces itself as busy and holds still for people who prefer less motion.' },
  cursor: { one: 'React cursor effect', title: 'React cursor effects', text: 'Effects that follow or answer the pointer: trails, labels, spotlights and bursts. They stay inside the area you give them, and touch screens are left alone.' },
  cards: { one: 'React card', title: 'Animated React cards', text: 'Cards that hold a plan, a person, a number or a ticket, and do something useful when you reach for them. Drop your own content in; the behaviour comes with it.' },
  navigation: { one: 'React navigation component', title: 'React navigation components', text: 'Ways to move around a site or an app: docks, tabs, menus, sidebars, breadcrumbs and a command palette. All of them follow the keyboard patterns people already know.' },
  galleries: { one: 'React image gallery', title: 'React image galleries', text: 'Full-width galleries where one picture becomes the next. Arrows, thumbnails and keys all move them, and the pictures still change where WebGL is missing.' },
  media: { one: 'React image effect', title: 'React image effects', text: 'Things to do with a picture beyond showing it: compare two, look closer, reveal, tint, ripple or open full screen.' },
  'three-d': { one: 'React 3D component', title: '3D React components', text: 'Depth from CSS transforms and small canvases, with no 3D engine to download. Turn a cube, open a laptop, fan out a shelf of covers.' },
  transitions: { one: 'React page transition', title: 'React page and view transitions', text: 'What happens between one view and the next. Curtains, blinds, pixels and shared cards, along with page changes built on the browser’s own View Transitions.' },
  micro: { one: 'React micro-interaction', title: 'React micro-interactions', text: 'The small parts an interface is made of, finished properly: checkboxes, toasts, tooltips, accordions, ratings and drag-to-reorder lists.' },
  layout: { one: 'React layout component', title: 'Animated React layouts', text: 'Grids, splits, tables and timelines that rearrange themselves smoothly as content and screen size change.' },
  backgrounds: { one: 'React background', title: 'Animated React backgrounds', text: 'Effects that sit behind your content without getting in its way. Pick a light CSS pattern for a quiet section, or a WebGL shader when the background is the show.' },
  scroll: { one: 'React scroll animation', title: 'React scroll animations', text: 'Motion tied to the scrollbar: pinned steps, stacking cards, sideways rows and lines that draw as you read. Most are built on WASP and need no other package.' },
  inputs: { one: 'React input', title: 'Animated React inputs', text: 'Sliders, codes, passwords, tags and colours. Every one submits with a form and works by keyboard, because an input that only looks good is not an input.' },
  'liquid-glass': { one: 'liquid glass React component', title: 'Liquid glass React components', text: 'Controls that bend what is behind them, like thick glass. Real refraction in Chromium, frosted glass everywhere else.' },
  'line-animation': { one: 'React line animation', title: 'Isometric line animations for React', text: 'Small machines drawn in hairlines, for feature sections and empty states. They play by themselves until someone touches them, then they answer.' },
}

/** Plain data for search engines, safe to print inside a script tag. */
export const jsonLd = (data: Record<string, unknown>) => ({ __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c') })

/** The trail above a page, for the line under a search result. */
export const breadcrumbs = (trail: [name: string, path: string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], index) => ({ '@type': 'ListItem', position: index + 1, name, item: `${siteUrl()}${path}` })),
})
