'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useNearOnce } from '@/hooks/wefik/use-on-screen'
import { Heading } from './Heading'

const Frame = dynamic(() => import('@/components/wasp/Frame').then((file) => file.Frame), { ssr: false })

const first = `animate('.tile', {
  x: [-90, 90],
  rotate: [0, 180],
}, {
  ease: 'spring(120, 9)',
  stagger: 0.12,
  repeat: Infinity,
  yoyo: true,
})`
const settings = { screen: 'Desktop', always: false, inspector: false } as const
const body = '<style>.tile{width:44px;height:44px;border-radius:10px;background:var(--accent);margin:8px auto}</style>\n<div>\n  <div class="tile"></div>\n  <div class="tile"></div>\n  <div class="tile"></div>\n</div>'

/** A few lines of WASP that can be changed on the spot. They run in a frame that cannot reach this page. */
export function TryIt() {
  const root = useRef<HTMLDivElement>(null)
  const near = useNearOnce(root)
  const [draft, setDraft] = useState(first)
  const [code, setCode] = useState(first)
  const [problem, setProblem] = useState('')
  const frame = useRef<HTMLIFrameElement | null>(null)
  useEffect(() => {
    const timer = setTimeout(() => {
      setProblem('')
      setCode(draft)
    }, 450)
    return () => clearTimeout(timer)
  }, [draft])
  useEffect(() => {
    const listen = ({ source, data }: MessageEvent) => {
      if (frame.current && source === frame.current.contentWindow && typeof data?.waspProblem === 'string') setProblem(data.waspProblem)
    }
    addEventListener('message', listen)
    return () => removeEventListener('message', listen)
  }, [])
  // Handed over as text, so half-typed code is an error message and not a broken page. It is caught here as well as
  // listened for, because Safari hides the message of an error that reaches the window of a closed-off frame.
  const script = `addEventListener('error', ({ message }) => parent.postMessage({ waspProblem: message }, '*'));
try { new Function(...Object.keys(wasp), ${JSON.stringify(code).replace(/</g, '\\u003c')})(...Object.values(wasp)) } catch (error) { parent.postMessage({ waspProblem: String(error) }, '*') }`
  return (
    <section aria-label="Try it" className="space-y-12 py-20">
      <Heading lead="Change a number." tail="Watch it move.">
        This is live. Edit the code, or open the Studio for presets, a timeline and more room.
      </Heading>
      <div ref={root} className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <textarea aria-label="Animation code" value={draft} onChange={(event) => setDraft(event.target.value)} spellCheck={false} autoCapitalize="off" autoComplete="off" className="h-72 grow resize-none rounded-[1.25rem] border border-border bg-code p-5 font-mono text-base leading-6 md:text-sm lg:h-80" />
          <p aria-live="polite" className="min-h-5 text-sm text-red-700 dark:text-red-400">
            {problem}
          </p>
        </div>
        <div className="space-y-3">{near ? <Frame body={body} script={script} settings={settings} run={0} className="h-72 rounded-[1.25rem] lg:h-80" onReady={(element) => void (frame.current = element)} /> : <div className="h-72 rounded-[1.25rem] border border-border bg-code lg:h-80" />}</div>
      </div>
      <Link href="/wasp/studio" className="inline-flex rounded-3xl bg-fg px-4 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-85">
        Open WASP Studio
      </Link>
    </section>
  )
}
