import type { ComponentMeta } from '../types'

export const foldPanel: ComponentMeta = {
  name: 'fold-panel',
  title: 'Fold Panel',
  description: 'A piece of paper that unfolds downwards, crease by crease, and folds itself up again.',
  category: 'three-d',
  addedIn: '0.4.0',
  tags: ['accordion', 'fold', 'paper fold', '3d reveal', 'expand panel', 'letter unfold'],
  about: {
    use: 'For things that would be on paper anyway: an invitation, a letter, a menu, a map with directions, a receipt. The unfolding gives a moment of suspense, so save it for something worth opening. Two to four folds feel right. For plain questions and answers, Smooth Accordion is quicker to use and to scan.',
    how: 'Each fold is a grid row that grows from nothing while its paper swings down in CSS 3D, with a shadow that lifts as it flattens. Folds open from the top and close from the bottom, because real paper cannot do otherwise. The cover is a button that says whether it is open, and closed folds are hidden from the keyboard. With reduced motion it opens at once.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/fold-panel.tsx', type: 'registry:ui' }],
  props: [
    { name: 'cover', type: 'ReactNode', description: 'The part that is always seen. Pressing it opens the rest.' },
    { name: 'folds', type: 'ReactNode[]', description: 'One entry for each fold of the paper.' },
    { name: 'open', type: 'boolean', description: 'Sets it open or closed from outside.' },
    { name: 'defaultOpen', type: 'boolean', default: 'false', description: 'Whether it starts open.' },
    { name: 'onOpenChange', type: '(open: boolean) => void', description: 'Called when it opens or closes.' },
    { name: 'duration', type: 'number', default: '0.55', description: 'Seconds one fold takes.' },
    { name: 'stagger', type: 'number', default: '0.22', description: 'Seconds between folds.' },
    { name: 'paper', type: 'string', description: 'Colour of the paper, as a CSS colour.' },
  ],
  controls: [
    { type: 'range', prop: 'duration', label: 'Fold time (s)', min: 0.15, max: 1.5, step: 0.05, default: 0.55 },
    { type: 'range', prop: 'stagger', label: 'Stagger (s)', min: 0, max: 0.8, step: 0.02, default: 0.22 },
    { type: 'color', prop: 'paper', label: 'Paper', default: '#fdfcf9' },
    { type: 'boolean', prop: 'defaultOpen', label: 'Starts open', default: false },
  ],
  playable: true,
  usage: `import { FoldPanel } from '@/components/ui/fold-panel'

export function Example() {
  return <FoldPanel cover={<p className="p-6 text-xl">You are invited</p>} folds={[<p key="when" className="p-6">Saturday 14 June, from four</p>, <p key="where" className="p-6">The old boathouse</p>]} />
}`,
  related: ['flip-card', 'smooth-accordion', 'ticket-card'],
}
