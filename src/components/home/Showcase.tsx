'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { startTransition, useEffect, useRef, useState } from 'react'
import { CopyButton } from '@/components/docs/CopyButton'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { Belt, type BeltApi } from './figures/Belt'
import { Fall, type FallApi } from './figures/Fall'
import { Files, type FilesApi } from './figures/Files'
import { Rack } from './figures/Rack'
import { Heading } from './Heading'

type Category = { label: string; href: string; count: number }

/** The drawings fill whatever room the stage has left, and fit themselves inside it. */
const drawing = '!aspect-auto h-full'
const action = 'inline-flex min-h-11 items-center rounded-3xl bg-fg px-4 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-85 md:min-h-9'

function Browse({ categories }: { categories: Category[] }) {
  const router = useRouter()
  const [picked, setPicked] = useState(-1)
  // Once someone has tried the rack, it stops playing by itself.
  const [used, setUsed] = useState(false)
  const pointer = useRef('mouse')
  const chosen = categories[picked]
  return (
    <>
      <div
        className={chosen ? 'cursor-pointer' : undefined}
        onPointerEnter={() => setUsed(true)}
        onFocus={() => setUsed(true)}
        onPointerDown={(event) => {
          pointer.current = event.pointerType
        }}
        // A tap only picks; the link beside it opens. A mouse click opens straight away.
        onClick={() => {
          if (chosen && pointer.current === 'mouse') router.push(chosen.href)
        }}
        onKeyDown={(event) => {
          if (chosen && event.key === 'Enter') router.push(chosen.href)
        }}
      >
        <Rack items={categories} onPick={(index) => index >= 0 && setPicked(index)} autoplay={!used} className={drawing} />
      </div>
      <div>
        {chosen ? (
          <Link href={chosen.href} className={action}>
            Open {chosen.label}
          </Link>
        ) : (
          <span className="inline-flex min-h-11 items-center text-sm text-muted md:min-h-9">Pick a tile.</span>
        )}
      </div>
    </>
  )
}

function Install({ command }: { command: string }) {
  const belt = useRef<BeltApi>(null)
  return (
    <>
      <div>
        <Belt apiRef={belt} className={drawing} />
      </div>
      <div className="flex w-full items-center gap-2 rounded-2xl border border-border bg-surface py-1.5 pr-1.5 pl-4 text-xs">
        <code tabIndex={0} className="min-w-0 grow py-1 font-mono break-all">
          {command}
        </code>
        <CopyButton text={command} label="Copy install command" onCopy={() => belt.current?.send()} />
      </div>
    </>
  )
}

function Own({ files }: { files: string[] }) {
  const stack = useRef<FilesApi>(null)
  const [file, setFile] = useState(-1)
  const show = (index: number) => {
    stack.current?.show(index)
    setFile(index)
  }
  return (
    <>
      <div>
        <Files count={files.length} apiRef={stack} onPick={setFile} className={drawing} />
      </div>
      <ul className="w-full space-y-0.5 font-mono text-xs" onPointerLeave={() => show(-1)}>
        {files.map((name, index) => (
          <li key={name} onPointerEnter={() => show(index)} className={`rounded-md px-2 py-1 break-all transition-colors ${index === file ? 'bg-fg/15 text-fg' : 'text-fg/75'}`}>
            {name}
          </li>
        ))}
      </ul>
    </>
  )
}

function Move() {
  const dominoes = useRef<FallApi>(null)
  const [fallen, setFallen] = useState(false)
  return (
    <>
      <div>
        <Fall apiRef={dominoes} className={drawing} />
      </div>
      <div>
        <button
          type="button"
          onClick={() => {
            dominoes.current?.fall(!fallen)
            setFallen(!fallen)
          }}
          className={action}
        >
          {fallen ? 'Stand them up' : 'Push the first one'}
        </button>
      </div>
    </>
  )
}

const panels = [
  { title: 'Browse', text: 'Pick a tile to see a category, from buttons to backgrounds.', link: 'All components', href: '/components', light: 'from-sky-950 via-sky-900/60' },
  { title: 'Install', text: 'One command copies a component in. Checked in Next.js and Vite.', link: 'Installation guide', href: '/docs/installation', light: 'from-rose-950 via-rose-900/50' },
  { title: 'Own', text: 'You get the files, not a package. Read them and change them.', link: 'How to customise', href: '/docs/customization', light: 'from-amber-950 via-amber-900/50' },
  { title: 'Move', text: 'WASP handles timelines, scrolling and springs, with nothing to install.', link: 'See what WASP does', href: '/wasp', light: 'from-emerald-950 via-emerald-900/50' },
]
const keys: Record<string, (at: number) => number> = { ArrowRight: (at) => at + 1, ArrowDown: (at) => at + 1, ArrowLeft: (at) => at - 1, ArrowUp: (at) => at - 1, Home: () => 0, End: () => panels.length - 1 }
/** How long, in ms, a panel stays after it is left: a little more than the change itself takes. */
const GONE = 400

/**
 * One stage of a fixed size, and four tabs. Only the open panel is mounted, with the next one just before its turn
 * and the last one while it fades. A change moves opacity and transform alone, so it can be interrupted at any point.
 */
export function Showcase({ command, files, categories }: { command: string; files: string[]; categories: Category[] }) {
  const root = useRef<HTMLDivElement>(null)
  const tabs = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(root)
  const motionSafe = useMotionSafe()
  const [open, setOpen] = useState(0)
  // The tab answers at once. Building its panel is work, so that follows a moment later.
  const [shown, setShown] = useState(0)
  const [mounted, setMounted] = useState([0])
  const [ready, setReady] = useState(-1)
  // Choosing a tab ends the show for good; a finger on the stage only holds it.
  const [chosen, setChosen] = useState(false)
  const [held, setHeld] = useState(false)
  const playing = motionSafe && onScreen && !chosen

  const go = (index: number) => {
    setOpen(index)
    startTransition(() => {
      setMounted((now) => [...new Set([...now, index])])
      setReady(-1)
      setShown(index)
    })
  }
  const choose = (index: number) => {
    setChosen(true)
    go(index)
  }
  useEffect(() => {
    const timer = setTimeout(() => setMounted((now) => (now.length === 1 && now[0] === shown ? now : [shown])), GONE)
    return () => clearTimeout(timer)
    // The list too: going back before the other card has come changes the list and not the choice.
  }, [shown, mounted])
  useEffect(() => {
    if (!held) return
    const release = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setHeld(false)
    }
    document.addEventListener('pointerdown', release)
    return () => document.removeEventListener('pointerdown', release)
  }, [held])

  const inside = [<Browse key="browse" categories={categories} />, <Install key="install" command={command} />, <Own key="own" files={files} />, <Move key="move" />]

  return (
    <section aria-label="What you get" className="space-y-12 py-20">
      <Heading lead="All you need" tail="to move an interface.">
        Browse a component, install it with one command, and the code is yours to change.
      </Heading>
      <div ref={root} className="showcase space-y-4" data-held={held || undefined} onPointerDown={(event) => event.pointerType !== 'mouse' && setHeld(true)}>
        <div
          ref={tabs}
          role="tablist"
          aria-label="What you get, in four parts"
          className="grid grid-cols-4 gap-x-2 md:gap-x-4"
          onKeyDown={(event) => {
            const next = keys[event.key]?.(open)
            if (next === undefined) return
            event.preventDefault()
            const index = (next + panels.length) % panels.length
            choose(index)
            ;(tabs.current?.children[index] as HTMLElement).focus()
          }}
        >
          {panels.map(({ title }, index) => (
            <button
              key={title}
              type="button"
              role="tab"
              id={`showcase-tab-${index}`}
              aria-selected={index === open}
              aria-controls="showcase-panel"
              tabIndex={index === open ? 0 : -1}
              onPointerEnter={() => index !== open && startTransition(() => setReady(index))}
              onClick={() => choose(index)}
              className="min-h-11 rounded-md text-left text-base font-medium text-muted transition-colors hover:text-fg aria-selected:text-fg md:text-lg"
            >
              {title}
              <span aria-hidden="true" className="mt-2 block h-1 overflow-hidden rounded-full bg-raised">
                {index === open && (
                  <span
                    className={`block h-full origin-left rounded-full bg-fg ${playing ? 'showcase-progress' : ''}`}
                    onAnimationEnd={(event) => {
                      const next = (index + 1) % panels.length
                      if (event.animationName === 'showcase-ready') setReady(next)
                      else go(next)
                    }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
        {/* Always dark, so the drawings read against their coloured light in either theme. */}
        <div id="showcase-panel" role="tabpanel" aria-labelledby={`showcase-tab-${open}`} className="dark relative h-[36rem] overflow-hidden rounded-[1.25rem] bg-code text-fg md:h-[30rem]">
          {panels.map(({ title, text, link, href, light }, index) =>
            // The shown one is never left to the list: clearing up after the last change can cross with a new choice.
            index === shown || mounted.includes(index) || index === ready ? (
              <div key={title} inert={index !== shown} data-open={index === shown || undefined} className={`showcase-panel bg-gradient-to-tr to-transparent ${light}`}>
                <h3 className="max-w-sm text-base text-balance md:text-2xl md:leading-8">{text}</h3>
                {inside[index]}
                <Link href={href} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline md:min-h-9">
                  {link} <span aria-hidden="true">→</span>
                </Link>
              </div>
            ) : null,
          )}
        </div>
      </div>
    </section>
  )
}
