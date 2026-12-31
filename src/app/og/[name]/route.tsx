import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { categoryLabels } from '@/catalog/categories'
import { catalog } from '@/catalog/index'
import type { Category } from '@/catalog/types'
import { categories, pages } from '@/lib/pages'
import { labelOf } from '@/lib/search'
import { categoryCopy } from '@/lib/seo'

export const dynamic = 'force-static'
export const dynamicParams = false

interface Picture {
  kind: string
  title: string
  text: string
  /** Pages about the engine carry its own mark. */
  wasp?: boolean
}

const waspMark = `data:image/svg+xml;base64,${readFileSync(join(/* turbopackIgnore: true */ process.cwd(), 'public/brand/wasp-on-dark.svg')).toString('base64')}`

const pictures: Record<string, Picture> = {
  home: { kind: `${catalog.length} React components`, title: 'Motion that unfolds.', text: 'Animated components, page sections and an animation engine you can copy into your project.' },
  ...Object.fromEntries(categories.map((category: Category) => [`category-${category}`, { kind: `${catalog.filter((item) => item.category === category).length} components`, title: categoryLabels[category], text: categoryCopy[category].text.split('. ')[0] }])),
  ...Object.fromEntries(pages.map((page) => [page.name, { kind: labelOf(page.category), title: page.title, text: page.description, wasp: page.category === 'wasp' }])),
}

export const generateStaticParams = () => Object.keys(pictures).map((name) => ({ name }))

/** The picture shown when a page is shared. One layout for all of them, so a link is recognised as ours. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const picture = pictures[(await params).name]
  if (!picture) return new Response(null, { status: 404 })
  const text = picture.text.length > 130 ? `${picture.text.slice(0, 127).replace(/\s+\S*$/, '')}…` : picture.text
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#09090b', color: '#fafafa' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 30 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <svg width="52" height="52" viewBox="0 0 48 48">
              <path d="M24 6L42 14 24 22 6 14z" fill="#65a30d" opacity="0.4" />
              <path d="M24 14L42 22 24 30 6 22z" fill="#3b9a4a" opacity="0.7" />
              <path d="M24 22L42 30 24 38 6 30z" fill="#1f9484" />
            </svg>
            Wefik Motion
          </span>
          <span style={{ color: '#a1a1aa' }}>{picture.kind}</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture, not a page */}
        {picture.wasp && <img src={waspMark} width={430} height={430} style={{ position: 'absolute', right: 44, top: 122 }} />}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: picture.wasp ? 700 : 1056 }}>
          <div style={{ fontSize: picture.wasp ? 78 : picture.title.length > 20 ? 84 : 108, letterSpacing: '-0.035em', lineHeight: 1 }}>{picture.title}</div>
          <div style={{ fontSize: 34, lineHeight: 1.4, color: '#a1a1aa', maxWidth: 940 }}>{text}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  )
}
