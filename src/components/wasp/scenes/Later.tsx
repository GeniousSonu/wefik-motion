'use client'

import { useEffect, useRef } from 'react'
import { scope } from '@/lib/wefik/wasp'

/** Brings a scene to life. It finds its parts in the finished HTML and may return a cleanup. */
export type Setup = (root: HTMLElement) => void | (() => void)

const scenes = {
  dots: () => import('./dots'),
  feels: () => import('./feels'),
  story: () => import('./story'),
  stack: () => import('./stack'),
  flow: () => import('./flow'),
  budget: () => import('./budget'),
  wall: () => import('./wall'),
  ending: () => import('./ending'),
} satisfies Record<string, () => Promise<{ setup: Setup }>>

/**
 * A scene that is complete as it comes from the server. Its script is only fetched when the scene is one screen away,
 * so nobody pays for what they never reach, and everything can be read without any of it.
 */
export function Later({ scene, ...rest }: { scene: keyof typeof scenes } & React.ComponentProps<'section'>) {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    const element = root.current!
    let stop: (() => void) | null = null
    let left = false
    const near = new IntersectionObserver(
      (entries) => {
        // A busy page hears of several changes at once, and the last one is how things are.
        if (!entries[entries.length - 1].isIntersecting) return
        near.disconnect()
        void scenes[scene]().then(({ setup }) => {
          if (left) return
          stop = scope(() => setup(element), element).revert
          element.dataset.ready = ''
        })
      },
      { rootMargin: '100% 0px' },
    )
    near.observe(element)
    return () => {
      left = true
      near.disconnect()
      stop?.()
    }
  }, [scene])
  return <section ref={root} {...rest} />
}
