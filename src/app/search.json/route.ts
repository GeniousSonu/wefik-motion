import { pages } from '@/lib/pages'

export const dynamic = 'force-static'

/** What the search box looks through. Fetched when it is first opened, so it is not part of every page. */
export const GET = () => Response.json(pages.map(({ name, title, description, category, tags, href }) => ({ name, title, description, category, tags, href })))
