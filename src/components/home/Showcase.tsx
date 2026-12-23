'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { CopyButton } from '@/components/docs/CopyButton'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { Belt, type BeltApi } from './figures/Belt'
import { Fall, type FallApi } from './figures/Fall'
import { Files, type FilesApi } from './figures/Files'
import { Rack } from './figures/Rack'
import { Heading } from './Heading'

const panels = [
  { title: 'Browse', text: 'Pick a tile to see a category, from buttons to backgrounds.', link: 'All components', href: '/components', light: 'from-blue-950 via-blue-800/60' },
  { title: 'Install', text: 'One command copies a component in. Checked in Next.js and Vite.', link: 'Installation guide', href: '/docs/installation', light: 'from-fuchsia-950 via-pink-800/50' },
  { title: 'Own', text: 'You get the files, not a package. Read them and change them.', link: 'Customization', href: '/docs/customization', light: 'from-violet-950 via-purple-800/60' },
  { title: 'Move', text: 'WASP handles timelines, scrolling and springs, with nothing to install.', link: 'See what WASP does', href: '/wasp', light: 'from-emerald-950 via-teal-800/50' },
]

/** Four panels in a row. One is open; a bar under it fills, then the next one opens. */
export function Showcase({ command, files, categories }: { command: string; files: string[]; categories: { label: string; href: string; count: number }[] }) {
  const router = useRouter()
  const root = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(root)
  const motionSafe = useMotionSafe()
  const [open, setOpen] = useState(0)
  // Once someone has tried the rack, it stops playing by itself.
  const [used, setUsed] = useState(false)
  const [picked, setPicked] = useState(-1)
  const [file, setFile] = useState(-1)
  const belt = useRef<BeltApi>(null)
  const stack = useRef<FilesApi>(null)
  const dominoes = useRef<FallApi>(null)
  const pointer = useRef('mouse')
  const chosen = categories[picked]
  const pick = (index: number) => {
    if (index >= 0) setPicked(index)
  }
  const art = [
    <div key="browse" className="w-full">
      <div
        className={chosen ? 'cursor-pointer' : undefined}
        onPointerEnter={() => setUsed(true)}
        onFocus={() => setUsed(true)}
        onPointerDown={(event) => {
          pointer.current = event.pointerType
        }}
        // A tap only picks; the link below opens. A mouse click opens straight away.
        onClick={() => {
          if (chosen && pointer.current === 'mouse') router.push(chosen.href)
        }}
        onKeyDown={(event) => {
          if (chosen && event.key === 'Enter') router.push(chosen.href)
        }}
      >
        <Rack items={categories} onPick={pick} autoplay={!used} />
      </div>
      <p className="min-h-6 text-center text-sm">
        {chosen ? (
          <Link href={chosen.href} className="font-medium underline underline-offset-4">
            Open {chosen.label}
          </Link>
        ) : (
          <span className="text-muted">Pick a tile.</span>
        )}
      </p>
    </div>,
    <div key="install" className="w-full space-y-3">
      <Belt apiRef={belt} />
      <div className="mx-auto flex w-fit max-w-full items-center gap-2 rounded-2xl border border-border bg-surface py-1.5 pr-1.5 pl-4 text-xs">
        <code tabIndex={0} className="min-w-0 font-mono break-all text-muted">
          {command}
        </code>
        <CopyButton text={command} label="Copy install command" onCopy={() => belt.current?.send()} />
      </div>
    </div>,
    <div key="own" className="w-full">
      <Files count={files.length} apiRef={stack} onPick={setFile} className="!aspect-[2/1]" />
      <ul
        className="mx-auto mt-2 w-fit space-y-0.5 font-mono text-xs"
        onPointerLeave={() => {
          stack.current?.show(-1)
          setFile(-1)
        }}
      >
        {files.map((name, index) => (
          <li
            key={name}
            onPointerEnter={() => {
              stack.current?.show(index)
              setFile(index)
            }}
            className={`rounded px-2 py-0.5 break-all transition-colors ${index === file ? 'bg-raised text-fg' : 'text-muted'}`}
          >
            {name}
          </li>
        ))}
      </ul>
    </div>,
    <Fall key="move" apiRef={dominoes} />,
  ]

  return (
    <section aria-label="What you get" className="space-y-12 py-20">
      <Heading lead="All you need" tail="to move an interface.">
        Browse a component, install it with one command, and the code is yours to change.
      </Heading>
      <div ref={root} className="panel-row flex flex-col gap-4 lg:flex-row">
        {panels.map((panel, index) => {
          const on = index === open
          return (
            <article key={panel.title} className={`flex min-w-0 flex-col transition-[flex-grow] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] lg:basis-0 ${on ? 'lg:grow-[4]' : 'lg:grow'}`}>
              {/* Always dark, so the drawings read against their coloured light in either theme. */}
              <div onClick={() => setOpen(index)} className={`dark relative flex h-[28.75rem] justify-center overflow-hidden rounded-[1.25rem] bg-code text-fg ${on ? '' : 'lg:cursor-pointer'}`}>
                <div aria-hidden="true" className={`absolute inset-0 bg-gradient-to-tr to-transparent ${panel.light}`} />
                <div className={`relative flex w-[30rem] max-w-[calc(100vw-2rem)] shrink-0 items-center p-4 ${on ? '' : 'lg:[&_svg]:opacity-60'}`}>{art[index]}</div>
              </div>
              <div aria-hidden="true" className="mt-4 h-1 overflow-hidden rounded-full bg-raised">
                {on && <div className={`h-full origin-left rounded-full bg-sky-500 ${motionSafe && onScreen ? 'panel-progress' : ''}`} onAnimationEnd={() => setOpen((index + 1) % panels.length)} />}
              </div>
              <h3 className="mt-4 font-medium">
                <button type="button" aria-pressed={on} onClick={() => setOpen(index)} className="min-h-8 rounded">
                  {panel.title}
                </button>
              </h3>
              <p className="mt-1 max-w-sm text-sm text-muted">{panel.text}</p>
              <Link
                href={panel.href}
                onPointerEnter={() => index === 3 && dominoes.current?.fall(true)}
                onPointerLeave={() => index === 3 && dominoes.current?.fall(false)}
                className={`mt-1 inline-flex min-h-9 w-fit items-center gap-2 text-sm font-medium ${on ? '' : 'lg:hidden'}`}
              >
                {panel.link} <span aria-hidden="true">→</span>
              </Link>
            </article>
          )
        })}
      </div>
    </section>
  )
}
