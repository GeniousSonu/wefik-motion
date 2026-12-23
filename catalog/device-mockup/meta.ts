import type { ComponentMeta } from '../types'

export const deviceMockup: ComponentMeta = {
  name: 'device-mockup',
  title: 'Device Mockup',
  description: 'A laptop whose lid opens, or a phone that turns to face you, with anything you like on the screen.',
  category: 'three-d',
  addedIn: '0.4.0',
  tags: ['laptop mockup', 'phone frame', 'macbook scroll', 'iphone mockup', 'product screenshot'],
  about: {
    use: 'For showing your own product in a page that sells it. The screen takes real content, so a live component or a video works as well as a screenshot and stays sharp at any size. It is drawn as a plain generic device on purpose. Use the scroll option for one large picture near the top, and the simpler one everywhere else.',
    how: 'The device is CSS only, sized in container units so its bezel and corners keep their proportions from a thumbnail to full width. WASP opens the lid or turns the phone when it scrolls into view, or ties the movement to the scrollbar. There is no image of a device to download. Content on the screen stays interactive. Reduced motion shows it open from the start.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-wasp', 'wasp', 'wasp-scroll'],
  files: [{ path: 'registry/ui/device-mockup.tsx', type: 'registry:ui' }],
  props: [
    { name: 'device', type: '\'laptop\' | \'phone\'', default: '\'laptop\'', description: 'Which device.' },
    { name: 'children', type: 'ReactNode', description: 'What is on the screen.' },
    { name: 'motion', type: '\'view\' | \'scroll\' | \'none\'', default: '\'view\'', description: 'Plays once when seen, follows the scrollbar, or stays still.' },
    { name: 'duration', type: 'number', default: '1.5', description: 'Seconds the lid or the turn takes.' },
    { name: 'turn', type: 'number', default: '0', description: 'Degrees the finished device is turned to the side.' },
    { name: 'finish', type: '\'dark\' | \'silver\'', default: '\'dark\'', description: 'Colour of the body.' },
  ],
  controls: [
    { type: 'select', prop: 'device', label: 'Device', options: ['laptop', 'phone'], default: 'laptop' },
    { type: 'select', prop: 'finish', label: 'Finish', options: ['dark', 'silver'], default: 'dark' },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.4, max: 4, step: 0.1, default: 1.5 },
    { type: 'range', prop: 'turn', label: 'Turn (deg)', min: -40, max: 40, step: 1, default: 0 },
  ],
  usage: `import { DeviceMockup } from '@/components/ui/device-mockup'

export function Example() {
  return (
    <DeviceMockup device="laptop">
      <img src="/screens/dashboard.png" alt="The week at a glance" className="size-full object-cover" />
    </DeviceMockup>
  )
}`,
  related: ['isometric-stack', 'tilt-card', 'scroll-zoom'],
}
