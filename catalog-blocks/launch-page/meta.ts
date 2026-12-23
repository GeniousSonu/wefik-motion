import type { BlockMeta } from '../types'

export const launchPage: BlockMeta = {
  name: 'launch-page',
  title: 'Tide App',
  description: 'A page for a small phone app, told as one day of the tide: a working screen in the first view, and a boat that rides the water as you scroll.',
  kind: 'landing',
  addedIn: '0.4.0',
  tags: ['app landing page', 'product launch', 'startup template', 'mobile app', 'scroll story'],
  about: {
    use: 'For a product with one clear idea, where showing the thing working beats a list of features. Keep the shape and change the subject: a day of your own data in place of the tide, your own screen in the phone. It has no feature grid, logo row or testimonials on purpose. If you sell to large companies and need all of those, start from the sections under Blocks.',
    how: 'The phone is Device Mockup with a live React screen in it, driven by a slider. The long middle section is a sticky view that WASP feeds with scroll progress, which moves the boat along a curve and picks the text. The tide is a plain cosine, so it needs no data. Everything is passed in as props. Reduced motion keeps every word and drops the movement.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-wasp', 'wasp', 'wasp-scroll', 'blur-text', 'device-mockup', 'letter-button', 'line-reveal', 'rolling-number'],
  files: [{ path: 'registry/blocks/launch-page.tsx', type: 'registry:component' }],
  props: [
    { name: 'name', type: 'string', default: '\'Tern\'', description: 'Name of the product.' },
    { name: 'headline', type: 'string', description: 'The first line of the page.' },
    { name: 'text', type: 'string', description: 'A sentence under it.' },
    { name: 'places', type: 'TidePlace[]', description: 'Harbours to choose from, each { name, high, range }.' },
    { name: 'day', type: 'TideMoment[]', description: 'The steps of the scrolling day, each { hour, title, text }.' },
    { name: 'price', type: 'number', default: '12', description: 'Price of a year, in euros.' },
    { name: 'href', type: 'string', default: '\'#price\'', description: 'Where the download buttons lead.' },
  ],
  usage: `import { LaunchPage } from '@/components/launch-page'

export function Example() {
  return <LaunchPage name="Tern" href="https://example.com/get" />
}`,
}
