import { prefersReducedMotion } from '@/lib/wefik/wasp'
import { drag } from '@/lib/wefik/wasp-gesture'
import { chase } from '@/lib/wefik/wasp-physics'
import type { Setup } from './Later'
import { watchMoving } from './moving'

/** How a card lies at a given place in the pile, 0 being the top. The page draws the same before this script arrives. */
export const pose = (card: number, place: number) => ({ y: place * 24, rotate: Math.min(place, 1) * (card % 2 ? 5 : -5), scale: 1 - place * 0.05 })

/** A pile of cards. A thrown card goes as far as its spring lets it, then slips in underneath the others. */
export const setup: Setup = (root) => {
  const cards = [...root.querySelectorAll<HTMLElement>('[data-card]')]
  // Read again on every frame by everything below, so the sliders act on cards that are already in the air.
  const spring = { stiffness: 170, damping: 14 }
  const watch = watchMoving(cards, (card) => card.style.transform + (card.firstElementChild as HTMLElement).style.transform)
  let order = cards.map((_, index) => index)
  const flying = cards.map(() => 0)

  const bodies = cards.map((card, index) => {
    let far = 0
    return chase(card.firstElementChild, { x: 0, ...pose(index, index) }, spring, ({ x }) => {
      if (!flying[index]) return
      const reach = x * flying[index]
      // It has turned round: time to go to the bottom of the pile, where the others hide it.
      if (reach < far - 1 || reach > 420) {
        flying[index] = far = 0
        order = [...order.filter((each) => each !== index), index]
        settle()
      } else far = Math.max(far, reach)
    })
  })
  const settle = () => {
    order.forEach((card, place) => {
      cards[card].style.zIndex = String(cards.length - place)
      cards[card].style.pointerEvents = place ? 'none' : ''
      bodies[card].to({ x: 0, ...pose(card, place) })
    })
    watch.wake()
  }

  const fling = (card: number, way: number, turn = 0) => {
    if (flying[card] || card !== order[0]) return
    if (prefersReducedMotion()) {
      order = [...order.slice(1), card]
      return settle()
    }
    flying[card] = way
    // Enough of a push to clear the pile, whatever the sliders say.
    const pull = Math.sqrt(spring.stiffness)
    bodies[card].push({ x: way * (330 * pull * 1.6 + 26 * spring.damping), rotate: way * 90 + turn })
    watch.wake()
  }
  cards.forEach((card, index) => {
    drag(card, {
      snap: { x: [0], y: [0] },
      spring,
      step: 0,
      onStart: watch.wake,
      onEnd: ({ x, velocityX, velocityY }) => {
        if (Math.abs(x + velocityX * 0.15) > 90) fling(index, Math.sign(x + velocityX * 0.15), velocityY * 0.03)
      },
    })
    card.style.touchAction = 'pan-y'
  })
  settle()

  const press = (event: Event) => {
    const way = (event.target as Element).closest<HTMLElement>('[data-throw]')?.dataset.throw
    if (way) fling(order[0], Number(way))
  }
  const slide = (event: Event) => {
    const { name, value } = event.target as HTMLInputElement
    spring[name as keyof typeof spring] = Number(value)
    root.querySelector(`[data-value="${name}"]`)!.textContent = value
    root.querySelector('[data-code]')!.textContent = `{ stiffness: ${spring.stiffness}, damping: ${spring.damping} }`
  }
  root.addEventListener('click', press)
  root.addEventListener('input', slide)
  return () => {
    root.removeEventListener('click', press)
    root.removeEventListener('input', slide)
    cards.forEach((card) => Object.assign(card.style, { zIndex: '', pointerEvents: '' }))
    watch.sleep()
  }
}
