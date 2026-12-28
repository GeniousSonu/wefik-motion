import { catalog } from '@/catalog/index'
import { cardOf } from '@/lib/cards'

export const dynamic = 'force-static'

/** What each component's preview starts with. Apart from the search list, because only wide screens show one. */
export const GET = () => Response.json(Object.fromEntries(catalog.map((item) => [item.name, { defaults: cardOf(item).defaults, ...((item.fill || item.playable || item.scrolls) && { fill: true }) }])))
