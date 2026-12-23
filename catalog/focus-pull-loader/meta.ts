import type { ComponentMeta } from '../types'

export const focusPullLoader: ComponentMeta = {
  name: 'focus-pull-loader',
  title: 'Focus Pull Loader',
  description: 'Letters drift in and out of focus one after another inside a camera frame, like a lens racking focus.',
  category: 'loaders',
  addedIn: '0.3.0',
  tags: ['camera focus', 'blur animation', 'viewfinder', 'lens', 'photography', 'cinematic loading'],
  about: {
    use: 'Belongs to photo and film products: developing previews in a gallery, opening a video editor, a portfolio loading its next project. The thin uppercase lettering and corner marks set a quiet, cinematic mood. In a data tool it would look odd, and on low-end phones a plain Ring Loader is safer than animated blur.',
    how: 'Letters run the same CSS keyframe from blurred and faint to sharp, staggered along the word, while four corner brackets tighten in step. Animating filter blur forces repaints and costs more than transform-only loaders, more so with long words or large sizes. Frames stop once it leaves view. Reduced motion leaves the word sharp and still.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen'],
  files: [{ path: 'registry/ui/focus-pull-loader.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', default: "'Loading'", description: 'The word that comes into focus.' },
    { name: 'size', type: 'number', default: '28', description: 'Font size in pixels.' },
    { name: 'color', type: 'string', description: 'Colour of the letters, as a hex value. The surrounding text colour when left out.' },
    { name: 'speed', type: 'number', default: '1', description: '1 is the default pace; 2 is twice as fast.' },
    { name: 'blur', type: 'number', default: '4', description: 'How blurry a letter is out of focus, in pixels.' },
    { name: 'frame', type: 'boolean', default: 'true', description: 'Draw the four corner marks of a camera frame.' },
    { name: 'label', type: 'string', description: 'What a screen reader says. Defaults to the text.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Loading' },
    { type: 'range', prop: 'size', label: 'Font size', min: 16, max: 120, step: 2, default: 28 },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0.25, max: 3, step: 0.25, default: 1 },
    { type: 'range', prop: 'blur', label: 'Blur (px)', min: 1, max: 14, step: 1, default: 4 },
    { type: 'boolean', prop: 'frame', label: 'Camera frame', default: true },
  ],
  usage: `import { FocusPullLoader } from '@/components/ui/focus-pull-loader'

export function Example() {
  return <FocusPullLoader text="Loading" />
}`,
  related: ['liquid-text-loader', 'slot-text-loader', 'wave-text'],
}
