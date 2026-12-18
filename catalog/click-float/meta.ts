import type { ComponentMeta } from '../types'

export const clickFloat: ComponentMeta = {
  name: 'click-float',
  title: 'Click Float',
  description: 'A heart, spark or any symbol you choose floats up from the click and fades out.',
  category: 'cursor',
  addedIn: '0.3.0',
  playable: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/click-float.tsx', type: 'registry:ui' }],
  props: [
    { name: 'size', type: 'number', default: '28', description: 'Font size of each symbol in pixels.' },
    { name: 'duration', type: 'number', default: '1400', description: 'How long a click animates, in milliseconds.' },
    { name: 'symbols', type: 'string', default: '❤️ ✨ 🎉 🔥', description: 'Symbols separated by spaces. One is picked at random for each click.' },
    { name: 'rise', type: 'number', default: '140', description: 'How far a symbol floats up, in pixels.' },
    { name: 'color', type: 'string', description: 'Any CSS colour for text symbols. Emoji keep their own colours.' },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Symbol size', min: 14, max: 72, step: 2, default: 28 },
    { type: 'range', prop: 'duration', label: 'Duration (ms)', min: 400, max: 3000, step: 100, default: 1400 },
    { type: 'range', prop: 'rise', label: 'Rise (px)', min: 40, max: 300, step: 10, default: 140 },
    { type: 'text', prop: 'symbols', label: 'Symbols', default: '❤️ ✨ 🎉 🔥' },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
  ],
  usage: `import { ClickFloat } from '@/components/ui/click-float'

export function Example() {
  return (
    <ClickFloat className="grid h-64 place-items-center rounded-2xl border">
      Click anywhere
    </ClickFloat>
  )
}`,
  related: ['click-ripple', 'click-burst', 'click-confetti'],
}
