import type { ComponentMeta } from '../types'

export const imageText: ComponentMeta = {
  name: 'image-text',
  title: 'Image Text',
  description: 'Large letters cut out of a picture, which slides behind them as the pointer moves.',
  category: 'text',
  addedIn: '0.4.0',
  tags: ['background-clip text', 'text mask', 'knockout text', 'picture in text', 'hero title'],
  about: {
    use: 'For one or two very large words, where there is enough letter to see the picture: a place name, a season, the title of a show. Use a heavy typeface and a picture with colour across the whole frame, because a pale sky turns letters into holes. It does not suit small text or long lines. For colour without a picture, Gradient Text is lighter to load.',
    how: 'The picture is a CSS background clipped to the text, so the words stay real text that can be selected, translated and found by search engines. Moving the pointer changes the background position, eased by a CSS transition. The normal text colour lies underneath, which keeps the words readable while the picture loads, if it fails, and in high contrast mode. On touch the picture stays centred.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/image-text.tsx', type: 'registry:ui' }],
  props: [
    { name: 'fill', type: 'string', description: 'What shows through the letters: an image address, or any CSS background image such as a gradient.' },
    { name: 'follow', type: 'boolean', default: 'true', description: 'The picture slides as the pointer moves.' },
    { name: 'zoom', type: 'number', default: '130', description: 'How much larger than the text the picture is, in percent.' },
    { name: 'as', type: 'ElementType', default: '\'p\'', description: 'Element to render, such as h1.' },
  ],
  controls: [
    { type: 'text', prop: 'children', label: 'Text', default: 'Perennial', demoOnly: true },
    { type: 'select', prop: 'picture', label: 'Picture', options: ['gerbera', 'copper', 'nebula', 'terraces'], default: 'gerbera', demoOnly: true },
    { type: 'boolean', prop: 'follow', label: 'Follow the pointer', default: true },
    { type: 'range', prop: 'zoom', label: 'Zoom (%)', min: 100, max: 300, step: 5, default: 130 },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 48, max: 220, step: 4, default: 168, demoOnly: true },
  ],
  playable: true,
  usage: `import { ImageText } from '@/components/ui/image-text'

export function Example() {
  return (
    <ImageText as="h1" fill="/photos/moor.jpg" className="text-9xl">
      Highlands
    </ImageText>
  )
}`,
  related: ['gradient-text', 'outline-text', 'mask-reveal'],
}
