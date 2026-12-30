import { blockHref, blocks } from '../catalog-blocks/index'
import { addedOn } from './added-on'
import { componentHref } from './href'
import { categoryLabels } from './categories'
import { catalog } from './index'
import type { Category } from './types'

export interface NavGroup {
  /** Names the group's icon. */
  id: (typeof guideGroups)[number]['id'] | 'blocks' | 'landing-pages' | Category
  label: string
  items: { href: string; title: string; /** A section heading shown above this item when it differs from the one before. */ group?: string; /** The day it joined the library, for the New badge. */ added?: string }[]
}

type Guide = readonly [slug: string, title: string, description: string]

/** The documentation, in reading order. The words of each page are in content/docs/<slug>.md. */
export const guideGroups = [
  {
    id: 'start',
    label: 'Start',
    guides: [
      ['introduction', 'Introduction', 'What Wefik Motion is, what you get when you install something, and where to begin.'],
      ['installation', 'Installation', 'Set up shadcn in a Next.js or Vite project, then add components by address, by short name or by hand.'],
      ['getting-started', 'First component in 60 seconds', 'Add one button, use it on a page and see it move.'],
      ['project-structure', 'Project structure', 'Which files arrive in your project, what each is for, and which ones to edit.'],
    ],
  },
  {
    id: 'use',
    label: 'Use',
    guides: [
      ['customization', 'Customising', 'Change colours, sizes and movement with classes, props, or in your own copy of the code.'],
      ['theming', 'Theming and dark mode', 'Match components to your colours, and let them follow a light or dark page.'],
      ['combining', 'Using items together', 'Build one section from several components without the movement becoming noise.'],
      ['accessibility', 'Accessibility', 'Reduced motion, keyboards, touch and screen readers: what is done for you and what is left to you.'],
      ['performance', 'Performance', 'Keep pages quick with many moving parts: what to animate, when to load, how to measure.'],
      ['browser-support', 'Browser support', 'The first browser version for each part, and what happens in older ones.'],
    ],
  },
  {
    id: 'docs-wasp',
    label: 'WASP',
    guides: [
      ['wasp/quick-start', 'WASP quick start', 'Copy the engine in and write your first animation.'],
      ['wasp/concepts', 'WASP concepts', 'Targets, values, playback and clean-up: the four ideas everything else is made of.'],
      ['wasp/animate', 'Animate', 'Move elements and numbers, choose how it feels, and stagger a group.'],
      ['wasp/timeline', 'Timeline', 'Line several steps up, let them overlap, and control the whole with one playhead.'],
      ['wasp/scroll', 'Scroll', 'Play, scrub and pin animations by scroll position, on the page or inside a box.'],
      ['wasp/flow', 'Flow', 'Let everything glide to its new place when you sort, filter, add, remove or resize.'],
      ['wasp/budget', 'Budget', 'Let decorative motion make way by itself when the page is too busy.'],
      ['wasp/time-machine', 'Time Machine', 'Hold a page while you build it, turn back its last seconds, and read what moves an element.'],
      ['wasp/springs', 'Springs', 'Movement with weight: springs as easing, and values that chase the pointer.'],
      ['wasp/presets', 'Presets', 'Thirty finished effects, started from script or from the markup.'],
      ['wasp/frameworks', 'WASP in your framework', 'Next.js, Vite, Vue and plain HTML, with clean-up in the right place.'],
      ['wasp/migrate', 'Moving from GSAP or Lenis', 'What each call becomes, what works differently, and what to leave where it is.'],
      ['wasp/reference', 'WASP API reference', 'Every function and option, taken from the types of the engine itself.'],
    ],
  },
  {
    id: 'ai',
    label: 'AI',
    guides: [
      ['ai/mcp', 'MCP server', 'Give a coding agent the WASP reference, its presets and a checker, without letting it write files.'],
      ['ai/prompts', 'Prompts that work', 'Requests to copy, and how to describe movement so an agent gets it right.'],
    ],
  },
  {
    id: 'help',
    label: 'Help',
    guides: [
      ['troubleshooting', 'Troubleshooting', 'Error messages word for word, what causes them and how to fix them.'],
      ['faq', 'Questions', 'Licence, frameworks, updates, styling and cost, answered briefly.'],
      ['changelog', 'Changelog', 'What has been added, changed and fixed in each version.'],
      ['request-a-component', 'Request a component', 'Tell us what is missing, or what is broken, and what helps us build it.'],
    ],
  },
] as const satisfies { id: string; label: string; guides: readonly Guide[] }[]

export const guides: Guide[] = guideGroups.flatMap((group): readonly Guide[] => group.guides)

/** The documentation's own sidebar. */
export const docsNavigation: NavGroup[] = guideGroups.map((group) => ({ id: group.id, label: group.label, items: group.guides.map(([slug, title]) => ({ href: `/docs/${slug}`, title })) }))

// Backgrounds have their own page in the header, so the sidebar leaves them out.
const sidebarCategories = (Object.keys(categoryLabels) as Category[]).filter((category) => category !== 'backgrounds' && catalog.some((item) => item.category === category))

const start = docsNavigation[0]

const groupOf = (category: Category): NavGroup => ({
  id: category,
  label: categoryLabels[category],
  items: catalog.filter((item) => item.category === category).map((item) => ({ href: componentHref(item), title: item.title, group: item.group, added: addedOn[item.name] })),
})

export const navigation: NavGroup[] = [start, ...sidebarCategories.map(groupOf)]

const blockItem = (block: (typeof blocks)[number]) => ({ href: blockHref(block), title: block.title, added: addedOn[block.name] })

/** The sidebar beside a block: the guides and the blocks. */
export const blockNavigation: NavGroup[] = [
  start,
  { id: 'blocks', label: 'Blocks', items: blocks.filter((block) => block.kind !== 'landing').map(blockItem) },
]

/** The sidebar beside a landing page. */
export const landingNavigation: NavGroup[] = [start, { id: 'landing-pages', label: 'Landing pages', items: blocks.filter((block) => block.kind === 'landing').map(blockItem) }]

/** The sidebar beside a background: the guides and the other backgrounds, nothing else. */
export const backgroundNavigation: NavGroup[] = [start, groupOf('backgrounds')]
