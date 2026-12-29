'use client'

import Link from 'next/link'
import { useEffect, useRef, ViewTransition } from 'react'
import { demos } from '@/catalog/demos'
import type { Category } from '@/catalog/types'
import { useNearOnce, useOnScreen } from '@/hooks/wefik/use-on-screen'
import type { Tech } from '@/lib/tech-names'
import { installCommand, packageManagers } from '@/lib/install-command'
import { animate } from '@/lib/wefik/wasp'
import { CopyButton } from './CopyButton'
import { PreviewBoundary } from './PreviewBoundary'
import { readChoice } from './use-choice'

/** Cards in rows: one on a phone, up to six on the widest screens. */
export const cardGrid = 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 min-[137.5rem]:grid-cols-6'

export interface CardItem {
  name: string
  href: string
  title: string
  description: string
  category: Category
  tags: string[]
  tech: Tech[]
  /** The value each control starts with. */
  defaults: Record<string, unknown>
  playable?: boolean
  scrolls?: boolean
}

type Props = Pick<CardItem, 'name' | 'href' | 'title' | 'description' | 'defaults' | 'playable' | 'scrolls'> & { tech?: Tech[]; heading?: 'h2' | 'h3'; /** Grows into the stage of its page when it is opened. Not for cards on such a page: two of them would be on the move at once. */ grows?: boolean }

/** A small page that scrolls itself up and down, so an effect that needs scrolling can be seen in a picture. */
function ScrollingStage({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(box, { pauseWhenHidden: true })

  useEffect(() => {
    const element = box.current
    if (!element || !onScreen) return
    // The demo loads after this mounts, so its height is read as it goes and not once at the start.
    const travel = { at: 0 }
    const motion = animate(travel, { at: [0, 1] }, { duration: 7, ease: 'inOutSine', repeat: Infinity, yoyo: true, delay: 0.6, onUpdate: () => (element.scrollTop = travel.at * (element.scrollHeight - element.clientHeight)) })
    return motion.stop
  }, [onScreen])

  return (
    // Drawn half as big again and scaled to fit, so more of the page shows.
    <div className="relative size-full overflow-hidden">
      <div ref={box} className="@container no-scrollbar absolute top-0 left-0 h-[150%] w-[150%] origin-top-left scale-[0.6667] overflow-y-auto p-4">
        {children}
      </div>
    </div>
  )
}

export function ComponentCard({ name, href, title, description, defaults, playable = false, scrolls = false, tech = [], heading: Heading = 'h3', grows = true }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  // A card mounts just before it scrolls in and then stays: each part pauses its own loop off screen, which is cheaper than rebuilding it.
  const reached = useNearOnce(stage)
  // Browsers keep only about 16 WebGL contexts a page and drop the oldest, so a shader is let go again once it has scrolled past.
  const near = useOnScreen(stage, { margin: '300px 0px' })
  const visible = tech.includes('WebGL') ? near : reached
  const Demo = demos[name]
  const open = playable || scrolls

  return (
    <article className="@container relative flex min-w-0 flex-col rounded-xl border border-border bg-surface p-2 transition-colors focus-within:border-muted hover:border-muted">
      {/* A picture of the component, not a control: the link below is the only target. A playable one is lifted above that link so the pointer reaches it. */}
      {/* On the way to its page the picture grows into the stage there: both carry the same name. */}
      <ViewTransition name={grows ? `stage-${name}` : undefined} share="grow" default="none">
      <div
        ref={stage}
        data-preview
        {...(playable ? {} : { inert: true, 'aria-hidden': true })}
        className={`@container preview-stage stage-glow grid h-52 place-items-center overflow-hidden rounded-lg border border-border bg-code ${playable ? 'relative z-10' : ''} ${open ? 'grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] p-0' : 'grid-cols-[minmax(0,1fr)] p-4'}`}
      >
        {visible && <PreviewBoundary>{scrolls ? <ScrollingStage><Demo {...defaults} /></ScrollingStage> : <Demo {...defaults} />}</PreviewBoundary>}
      </div>
      </ViewTransition>
      <div className="px-2 pt-3 pb-2">
        <div className="flex min-h-9 items-center justify-between gap-2">
          <Heading className="min-w-0 grow font-semibold [overflow-wrap:anywhere]">
            <Link href={href} className="after:absolute after:inset-0">
              {title}
            </Link>
          </Heading>
          {/* On a narrow card the name needs the room more. */}
          {tech[0] && <span className="hidden shrink-0 font-mono text-xs text-muted @[16rem]:block">{tech[0]}</span>}
          {/* Above the link that covers the card, so it can be pressed by itself. */}
          <span className="relative z-10 -mr-1">
            <CopyButton text={() => installCommand(name, readChoice('wefik-package-manager', packageManagers), location.origin)} label={`Copy the install command for ${title}`} hint="Copy install command" className="size-9" />
          </span>
        </div>
        <p className="mt-1 text-sm text-pretty text-muted">{description}</p>
      </div>
    </article>
  )
}
