import type { ComponentMeta } from '../types'

export const springTooltip: ComponentMeta = {
  name: 'spring-tooltip',
  title: 'Spring Tooltip',
  description: 'A tooltip that pops with a spring bounce, follows its trigger\'s preferred side, groups with neighbours for instant switching, and closes on Escape.',
  category: 'micro',
  addedIn: '0.4.0',
  tags: ['tooltip', 'popover', 'hint', 'help text', 'keyboard', 'accessible', 'focus'],
  about: {
    use: 'Use for icon buttons, truncated labels, and input hints where the content is secondary. If the content is essential ; something the user must read to proceed ; it belongs in permanent text, not a tooltip. Avoid putting interactive content inside; tooltips are not dialogs.',
    how: 'Each tooltip measures available space on all four sides and picks the first side that fits, falling back to the preferred side if none fits. The spring scale-in runs with a cubic-bezier that overshoots slightly. A `TooltipGroup` cuts the open delay to zero when already-open siblings are present. Keyboard users get the tooltip on focus; Escape closes it. Reduced motion cuts the spring to a plain opacity fade.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/spring-tooltip.tsx', type: 'registry:ui' }],
  props: [
    { name: 'content', type: 'React.ReactNode', description: 'The tooltip text or element.' },
    { name: 'side', type: "'top' | 'bottom' | 'left' | 'right'", default: "'top'", description: 'Preferred side. Flips if there is not enough space.' },
    { name: 'delay', type: 'number', default: '300', description: 'Milliseconds before it appears. 0 is instant.' },
    { name: 'children', type: 'React.ReactElement', description: 'The trigger element. Must accept ref and event handlers.' },
  ],
  controls: [
    { type: 'select', prop: 'side', label: 'Side', options: ['top', 'bottom', 'left', 'right'], default: 'top' },
    { type: 'range', prop: 'delay', label: 'Delay (ms)', min: 0, max: 1000, step: 50, default: 300 },
  ],
  usage: `import { SpringTooltip, TooltipGroup } from '@/components/ui/spring-tooltip'

export function Example() {
  return (
    <TooltipGroup>
      <SpringTooltip content="Copy to clipboard">
        <button aria-label="Copy">📋</button>
      </SpringTooltip>
      <SpringTooltip content="Download file">
        <button aria-label="Download">⬇</button>
      </SpringTooltip>
    </TooltipGroup>
  )
}`,
  related: ['toast-stack', 'smooth-accordion', 'swipe-row'],
}
