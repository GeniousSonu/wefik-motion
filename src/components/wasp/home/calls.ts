import { animate, timeline } from '@/lib/wefik/wasp'
import { flow } from '@/lib/wefik/wasp-flow'
import { drag } from '@/lib/wefik/wasp-gesture'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { draw } from '@/lib/wefik/wasp-svg'

/*
 * What the homepage runs, and what it prints: the page reads the inside of each function from this file, so the code
 * beside a demo is the code that moved it.
 */

export function tween() {
  animate('.bar', { scaleY: [0.1, 1] }, { stagger: 0.05 })
}

export function sequence() {
  timeline()
    .to('.ticket', { y: [60, 0], opacity: [0, 1] })
    .to(
      '.stamp',
      { scale: [2.6, 1], opacity: [0, 1] },
      { ease: 'strike', at: '-=0.3' },
    )
}

export function scrub() {
  onScroll({
    trigger: '.story',
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    animation: animate(
      '.fill',
      { scaleX: [0, 1] },
      { ease: 'linear' },
    ),
  })
}

export function shuffle(list: Element) {
  flow(() => list.append(list.children[0]))
}

export function flick() {
  drag('.puck', {
    snap: { x: [0], y: [0] },
    spring: { stiffness: 160, damping: 9 },
  })
}

export function trace() {
  draw('.edge', { duration: 1.8, stagger: 0.15 })
}
