import { flow } from '@/lib/wefik/wasp-flow'
import type { Setup } from './Later'
import { watchMoving } from './moving'

/** A board of pictures. Every button only changes the page; how things get to their new places is left to flow(). */
export const setup: Setup = (root) => {
  const board = root.querySelector<HTMLElement>('[data-board]')!
  const [one, two] = board.querySelectorAll<HTMLUListElement>('ul')
  const pictures = [...board.querySelectorAll<HTMLLIElement>('[data-tile]')]
  const code = root.querySelector('[data-code]')!
  const [add, remove] = ['add', 'remove'].map((name) => root.querySelector<HTMLButtonElement>(`[data-do="${name}"]`)!)
  const watch = watchMoving(pictures, ({ style }) => style.translate + style.scale)
  const away: HTMLLIElement[] = []
  let order = [...pictures]
  let last: { finish: () => void } | null = null

  /** Puts the pictures where the layout wants them: all in one list, or by turns in two. */
  const arrange = () => {
    const split = board.dataset.layout === 'groups'
    const [first, second] = split ? [order.filter((_, index) => index % 2 === 0), order.filter((_, index) => index % 2)] : [order, []]
    two.hidden = !split
    one.append(...first)
    two.append(...second)
  }
  const change = (text: string, work: () => void) => {
    // Taking an element out of the page takes the keyboard's place with it.
    const focused = document.activeElement
    code.textContent = text
    last = flow(
      () => {
        work()
        for (const each of away) each.remove()
        arrange()
      },
      { root: board, duration: 0.7 },
    )
    add.disabled = !away.length
    remove.disabled = order.length < 4
    if (focused instanceof HTMLElement && board.contains(focused) && focused !== document.activeElement) focused.focus({ preventScroll: true })
    watch.wake()
  }

  const press = (event: Event) => {
    const button = (event.target as Element).closest('button')
    if (!button) return
    const { layoutTo, do: what } = button.dataset
    if (layoutTo) {
      root.querySelectorAll('[data-layout-to]').forEach((each) => each.setAttribute('aria-pressed', String(each === button)))
      change(layoutTo === 'groups' ? 'flow(() => other.append(...half))' : `flow(() => (board.className = '${layoutTo}'))`, () => (board.dataset.layout = layoutTo))
    } else if (what === 'shuffle')
      change('flow(() => list.append(...shuffled))', () => {
        const before = order
        // Never the same order twice, or the button would seem broken.
        while (order.every((each, index) => each === before[index])) order = before.map((each) => ({ each, at: Math.random() })).sort((a, b) => a.at - b.at).map(({ each }) => each)
      })
    else if (what === 'remove') change('flow(() => picture.remove())', () => away.push(...order.splice(Math.floor(order.length / 3), 1)))
    else if (what === 'add') change('flow(() => list.prepend(picture))', () => order.unshift(away.pop()!))
    else if (button.closest('[data-tile]'))
      change("flow(() => picture.classList.toggle('large'))", () => {
        const large = button.getAttribute('aria-pressed') !== 'true'
        pictures.forEach((each) => each.firstElementChild!.setAttribute('aria-pressed', String(large && each.firstElementChild === button)))
      })
  }
  root.addEventListener('click', press)
  return () => {
    root.removeEventListener('click', press)
    last?.finish()
    watch.sleep()
  }
}
