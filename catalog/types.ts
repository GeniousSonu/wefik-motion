export type Category =
  | 'buttons'
  | 'text'
  | 'loaders'
  | 'cursor'
  | 'cards'
  | 'navigation'
  | 'galleries'
  | 'media'
  | 'three-d'
  | 'transitions'
  | 'micro'
  | 'layout'
  | 'backgrounds'
  | 'scroll'
  | 'inputs'
  | 'liquid-glass'
  | 'line-animation'

export type Control = (
  | { type: 'range'; prop: string; label: string; min: number; max: number; step: number; default: number }
  | { type: 'color' | 'text'; prop: string; label: string; default: string }
  | { type: 'select'; prop: string; label: string; options: readonly string[]; default: string }
  | { type: 'boolean'; prop: string; label: string; default: boolean }
) & {
  /** Shapes the demo only, so it is not a prop and stays out of copied code. */
  demoOnly?: boolean
}

export interface PropDoc {
  name: string
  type: string
  default?: string
  description: string
}

export interface RegistryFile {
  path: string
  type: 'registry:ui' | 'registry:hook' | 'registry:lib' | 'registry:component'
  /** Files under registry/lib need '@lib/wefik/<file>' so '@/lib/wefik/*' imports resolve. */
  target?: string
}

export interface SharedItem {
  name: string
  title: string
  description: string
  /** npm packages. */
  dependencies: string[]
  /** Names of other items here, or 'utils' from shadcn. */
  registryDependencies: string[]
  files: RegistryFile[]
  /** CSS the CLI adds to the user's stylesheet, such as keyframes. */
  css?: Record<string, Record<string, Record<string, string>>>
}

export interface Snippet {
  attributes?: string
  children?: string
}

export interface ComponentMeta extends SharedItem {
  category: Category
  /** A section inside the category, such as "Range" under Inputs. Components with the same group sit together in the sidebar. */
  group?: string
  addedIn: string
  /** Other words people search for, such as "hover" or "marquee". */
  tags?: string[]
  /** Two short passages for the component's page: when to reach for it, and how it works. Written for this component alone. */
  about?: { use: string; how: string }
  props: PropDoc[]
  controls: Control[]
  usage: string
  /** Parts of a copied snippet that no control covers, such as required array props. */
  snippet?: Snippet
  /** The card preview reacts to the pointer, so its stage is left open to it instead of being a picture. */
  playable?: boolean
  /** The demo fills the whole preview stage, with no padding around it. */
  fill?: boolean
  /** Named starting points for the controls. Each one lists only the values it changes; the rest come from the defaults. */
  presets?: { name: string; values: Record<string, unknown> }[]
  /** The preview stage scrolls like a page, for components that react to scrolling. */
  scrolls?: boolean
  related: string[]
}
