import Link from 'next/link'
import { Icon, type IconName } from './icons'
import { Tooltip, type TooltipSide } from './Tooltip'

// The end labels open inwards, so the column does not cut them off.
const sections: { href: string; label: string; icon: IconName; side: TooltipSide }[] = [
  { href: '/components', label: 'Components', icon: 'components', side: 'bottom-start' },
  { href: '/backgrounds', label: 'Backgrounds', icon: 'image', side: 'bottom' },
  { href: '/templates', label: 'Templates', icon: 'templates', side: 'bottom' },
  { href: '/blocks', label: 'Blocks', icon: 'blocks', side: 'bottom' },
  { href: '/landing-pages', label: 'Landing Page', icon: 'landing', side: 'bottom-end' },
]

/** One icon for each part of the library, with the one you are in picked out. */
export function SectionSwitch({ path }: { path: string | null }) {
  return (
    <ul aria-label="Library sections" className="flex justify-between rounded-lg border border-border bg-surface p-1">
      {sections.map(({ href, label, icon, side }) => {
        const active = path === href || path?.startsWith(`${href}/`)
        return (
          <li key={href}>
            <Tooltip label={label} side={side}>
              <Link
                href={href}
                aria-label={label}
                aria-current={path === href ? 'page' : undefined}
                data-active={active || undefined}
                className="grid h-7 w-9 place-items-center rounded-md text-muted transition-colors hover:text-fg data-active:bg-fg/10 data-active:text-fg"
              >
                <Icon name={icon} />
              </Link>
            </Tooltip>
          </li>
        )
      })}
    </ul>
  )
}
