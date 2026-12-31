import { catalog } from '@/catalog/index'

/** Components that move with WASP, picked to look different from each other. */
export const madeWithWasp = ['stacking-cards', 'pixel-transition', 'blur-text', 'filter-grid', 'horizontal-scroll', 'marker-text'].flatMap((name) => catalog.find((item) => item.name === name) ?? [])
