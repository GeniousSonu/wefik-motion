import type { ComponentMeta } from '../types'
export const crumbTrail: ComponentMeta = {
  name: 'crumb-trail', title: 'Crumb Trail', description: 'Breadcrumbs that collapse middle items into an expand button when the path is deep.',
  category: 'navigation', addedIn: '0.4.0',
  tags: ['breadcrumbs', 'breadcrumb trail', 'path navigation', 'back navigation', 'hierarchical nav'],
  about: {
    use: 'Add breadcrumbs to any page that lives deep in a hierarchy: file managers, CMSs, e-commerce categories, documentation. The collapse keeps the trail readable when the path is long. Breadcrumbs only make sense when there is a true hierarchy ; do not add them to flat sites.',
    how: 'When the total items exceed keepEnds × 2 + 2, the middle section is replaced by a button showing "•••". Clicking it sets expanded state which re-renders all items inline. Rendered as an `ol` with aria-current="page" on the last item and proper aria-label on the nav, meeting WCAG breadcrumb guidance.',
  },
  dependencies: [], registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/crumb-trail.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'Crumb[]', description: 'The breadcrumb items. Each has a label and an optional href.' },
    { name: 'keepEnds', type: 'number', default: '1', description: 'Number of items to always show at each end of the trail before collapsing.' },
  ],
  controls: [{ type: 'range', prop: 'keepEnds', label: 'Keep ends', min: 1, max: 3, step: 1, default: 1 }],
  snippet: { children: `items={items}` },
  usage: `import { CrumbTrail } from '@/components/ui/crumb-trail'

export function Example() {
  return (
    <CrumbTrail
      items={[
        { label: 'Home', href: '/' },
        { label: 'Products', href: '/products' },
        { label: 'Components', href: '/products/components' },
        { label: 'Navigation', href: '/products/components/navigation' },
        { label: 'Breadcrumbs' },
      ]}
    />
  )
}`,
  related: ['hide-header', 'page-dots', 'slide-tabs'],
}
