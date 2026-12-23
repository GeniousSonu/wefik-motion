import Link from 'next/link'
import { ListData } from '@/components/docs/ListData'
import { listing, PageIntro } from '@/components/docs/PageIntro'
import { Footer } from '@/components/home/Footer'
import { tools } from '@/components/tools/list'
import { pageMetadata } from '@/lib/seo'

const text = 'Small tools for the sums that come up while building an interface: easing, gradients, shadows, type sizes, contrast, palettes and shapes. They run in your browser and give you something to paste.'

export const metadata = pageMetadata({ title: 'CSS tools for developers', description: text, path: '/tools' })

/** A small drawing for each tool, made of what the tool makes. */
const pictures: Record<string, React.ReactNode> = {
  'easing-editor': (
    <svg viewBox="0 0 100 60" className="h-24" fill="none" aria-hidden="true">
      <path d="M10 50h80M10 10h80" className="stroke-border" />
      <path d="M10 50C23 10 34 10 90 10" strokeWidth="2.5" className="stroke-accent" />
    </svg>
  ),
  'gradient-maker': <div className="size-full bg-[linear-gradient(100deg_in_oklch,#1e1b4b,#be185d_55%,#fbbf24)]" />,
  'shadow-maker': <div className="grid size-full place-items-center bg-[#eceae6]"><div className="h-16 w-28 rounded-xl bg-white shadow-[0_2px_3px_#1c191712,0_6px_9px_#1c191712,0_14px_20px_#1c191714,0_28px_40px_#1c19171a]" /></div>,
  'fluid-type': <p aria-hidden="true" className="flex items-baseline gap-3 font-medium"><span className="text-lg">Aa</span><span className="text-4xl">Aa</span><span className="text-7xl">Aa</span></p>,
  'contrast-checker': <p aria-hidden="true" className="flex size-full text-4xl font-semibold"><span className="grid grow place-items-center bg-white text-neutral-950">4.5</span><span className="grid grow place-items-center bg-neutral-950 text-white">7:1</span></p>,
  'palette-maker': <div className="flex size-full">{['#ecfeff', '#c0f4fb', '#8ae5f3', '#43cde2', '#0891b2', '#0a7490', '#0f5a70', '#134254'].map((hex) => <span key={hex} className="grow" style={{ background: hex }} />)}</div>,
  'blob-maker': (
    <svg viewBox="0 0 100 100" className="h-32" aria-hidden="true">
      <path fill="#e4572e" d="M92 50C96 68 78 84 60 92 42 98 20 88 12 70 6 54 12 34 26 20 40 6 62 12 76 22 86 30 88 38 92 50Z" />
    </svg>
  ),
}

export default function ToolsPage() {
  return (
    <main className={`${listing} max-w-6xl!`}>
      <ListData name="CSS tools for developers" trail={[['Tools', '/tools']]} items={tools.map((tool) => ({ title: tool.title, href: `/tools/${tool.name}` }))} />
      <PageIntro title="Tools">{text}</PageIntro>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <article key={tool.name} className="relative rounded-xl border border-border bg-surface p-2 transition-colors focus-within:border-muted hover:border-muted">
            <div className="grid h-40 place-items-center overflow-hidden rounded-lg border border-border bg-code">{pictures[tool.name]}</div>
            <div className="px-2 pt-3 pb-2">
              <h2 className="font-semibold">
                <Link href={`/tools/${tool.name}`} className="after:absolute after:inset-0">
                  {tool.title}
                </Link>
              </h2>
              <p className="mt-1 text-sm text-pretty text-muted">{tool.description}</p>
            </div>
          </article>
        ))}
      </div>
      <Footer />
    </main>
  )
}
