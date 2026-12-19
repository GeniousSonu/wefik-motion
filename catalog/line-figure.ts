import type { Control, PropDoc } from './types'

/** The options every figure drawn on the shared line engine takes. */
export const lineFigureProps: PropDoc[] = [
  { name: 'accent', type: 'string', description: 'Colour of the highlighted part, as a hex value. The line colour when left out.' },
  { name: 'color', type: 'string', description: 'Colour of the lines, as a hex value. The surrounding text colour when left out.' },
  { name: 'surface', type: 'string', description: 'Colour inside the shapes, which should match the background behind the drawing.' },
  { name: 'intensity', type: 'number', default: '0.5', description: 'How strongly it answers, from 0 to 1.' },
  { name: 'autoplay', type: 'boolean', default: 'true', description: 'Plays by itself until someone uses it. Off for reduced motion.' },
  { name: 'showLabel', type: 'boolean', default: 'true', description: 'Names what is under the pointer in the corner.' },
]

export const lineFigureControls = (strength: string): Control[] => [
  { type: 'color', prop: 'accent', label: 'Accent', default: '' },
  { type: 'color', prop: 'color', label: 'Line colour', default: '' },
  { type: 'color', prop: 'surface', label: 'Fill colour', default: '' },
  { type: 'range', prop: 'intensity', label: strength, min: 0, max: 1, step: 0.05, default: 0.5 },
  { type: 'boolean', prop: 'autoplay', label: 'Autoplay', default: true },
  { type: 'boolean', prop: 'showLabel', label: 'Label', default: true },
]
