import { activity } from '@/lib/wefik/wasp'
import { allTriggers } from '@/lib/wefik/wasp-scroll'

const MOST = 24
const nameOf = (element: Element) => element.getAttribute('data-letter') !== null ? `letter ${element.textContent}` : element.id ? `#${element.id}` : `.${[...element.classList].find((each) => /^[a-z][a-z-]*$/.test(each)) ?? element.tagName.toLowerCase()}`

/**
 * Draws over the page what the engine is doing to it: a box round everything whose style is changing, with its live
 * values, and the lines where each scroll trigger begins and ends. It only looks; the page underneath is not touched.
 */
export function xray(): () => void {
  const layer = document.createElement('div')
  layer.className = 'wasp-xray'
  layer.setAttribute('aria-hidden', 'true')
  const boxes = Array.from({ length: MOST }, () => {
    const box = document.createElement('div')
    box.className = 'wasp-xray-box'
    box.append(document.createElement('span'))
    box.hidden = true
    return box
  })
  const lines = document.createElement('div')
  const sum = document.createElement('p')
  layer.append(lines, ...boxes, sum)
  document.body.append(layer)

  const changed = new Map<HTMLElement, number>()
  const watcher = new MutationObserver((changes) => {
    const now = performance.now()
    for (const { target } of changes) if (target instanceof HTMLElement && !layer.contains(target) && !target.closest('[role="region"][aria-label="Page controls"]')) changed.set(target, now)
  })
  watcher.observe(document.body, { attributes: true, attributeFilter: ['style'], subtree: true })

  let id = 0
  const draw = (now: number) => {
    id = requestAnimationFrame(draw)
    for (const [element, at] of changed) if (now - at > 250 || !element.isConnected) changed.delete(element)
    // Every read first, then every write.
    const seen = [...changed.keys()].map((element) => ({ element, rect: element.getBoundingClientRect() })).filter(({ rect }) => rect.width && rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth)
    const triggers = allTriggers().filter(({ scroller, axis }) => scroller === window && axis === 'y').flatMap(({ element, start, end, progress }) => [
      { y: start - scrollY, text: `start ${nameOf(element)}`, progress },
      { y: end - scrollY, text: `end ${nameOf(element)}`, progress },
    ]).filter(({ y }) => y > 64 && y < innerHeight)
    boxes.forEach((box, index) => {
      const shown = seen[index]
      box.hidden = !shown
      if (!shown) return
      const { rect, element } = shown
      box.style.cssText = `transform:translate(${rect.left}px,${rect.top}px);width:${rect.width}px;height:${rect.height}px`
      const { transform, opacity, clipPath } = element.style
      box.firstElementChild!.textContent = [nameOf(element), transform.replace(/translate3d\(([^,]+), ([^,]+), 0px\)/, '$1 $2').replace(/-?\d+\.\d+/g, (value) => Number(value).toFixed(1)), opacity && `opacity ${Number(opacity).toFixed(2)}`, clipPath && 'clip'].filter(Boolean).join('  ')
    })
    lines.replaceChildren(
      ...triggers.map(({ y, text, progress }) => {
        const line = document.createElement('div')
        line.className = 'wasp-xray-line'
        line.style.top = `${y}px`
        line.textContent = `${text}, ${Math.round(progress * 100)}%`
        return line
      }),
    )
    // Its own watching is not counted: it runs beside the engine, not on it.
    sum.textContent = `${activity()} running, ${seen.length} moving in view, ${allTriggers().length} triggers`
  }
  id = requestAnimationFrame(draw)
  return () => {
    cancelAnimationFrame(id)
    watcher.disconnect()
    layer.remove()
  }
}
