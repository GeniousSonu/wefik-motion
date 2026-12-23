/**
 * WASP inspector: a panel for development. It shows how many animations are running, how even the frames are, every
 * scroll trigger with its start and end lines, and lets you slow everything down.
 *
 *     if (process.env.NODE_ENV !== 'production') import('@wefik/wasp/inspector').then(({ inspect }) => inspect())
 *
 * It is a file of its own and nothing else imports it, so it never reaches a production bundle by accident.
 */
import { activity, configure } from '@/lib/wefik/wasp'
import { allTriggers } from '@/lib/wefik/wasp-scroll'

const costly = ['width', 'height', 'top', 'left', 'right', 'bottom', 'margin', 'padding', 'border-width', 'font-size']
const css = `
:host{all:initial;position:fixed;right:12px;bottom:12px;z-index:2147483647;font:12px/1.45 ui-sans-serif,system-ui,sans-serif;color:#fafafa}
section{width:290px;max-height:60vh;overflow:auto;background:#111113;border:1px solid #3f3f46;border-radius:12px;box-shadow:0 12px 40px #0008}
header{display:flex;align-items:center;gap:8px;padding:8px 12px;position:sticky;top:0;background:#111113;border-bottom:1px solid #27272a}
b{font-weight:600}header b{flex:1}button{font:inherit;color:inherit;background:#27272a;border:0;border-radius:6px;padding:3px 8px;cursor:pointer}button[aria-pressed=true]{background:#a3e635;color:#111}
button:focus-visible{outline:2px solid #a3e635;outline-offset:1px}dl{display:grid;grid-template-columns:1fr auto;gap:2px 12px;margin:0;padding:10px 12px}dd{margin:0;font-variant-numeric:tabular-nums}canvas{display:block;width:100%;height:36px;background:#09090b}
ol{list-style:none;margin:0;padding:0 12px 10px}li{padding:6px 0;border-top:1px solid #27272a}li button{display:block;width:100%;text-align:left;background:none;padding:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
i{display:block;height:3px;margin-top:4px;background:#3f3f46;border-radius:2px;overflow:hidden}i span{display:block;height:100%;background:#a3e635;transform-origin:left}p{margin:0;padding:8px 12px;color:#fca5a5;border-top:1px solid #27272a}`

const nameOf = (element: Element) => `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : element.classList[0] ? `.${element.classList[0]}` : ''}`

export function inspect(): () => void {
  const host = document.createElement('div')
  host.setAttribute('data-wasp-inspector', '')
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = `<style>${css}</style><section role="region" aria-label="WASP inspector"><header><b>WASP</b><button data-speed="1" aria-pressed="true">1×</button><button data-speed="0.25" aria-pressed="false">¼×</button><button data-speed="0.05" aria-pressed="false">1/20×</button><button data-lines aria-pressed="false">Lines</button><button data-close aria-label="Close">✕</button></header><canvas width="580" height="72"></canvas><dl><dt>Running now</dt><dd data-active>0</dd><dt>In the browser itself</dt><dd data-native>0</dd><dt>Slowest frame, last 2 s</dt><dd data-worst>0 ms</dd></dl><p data-warn hidden></p><ol></ol></section>`
  document.body.append(host)
  const $ = <T extends Element>(selector: string) => root.querySelector<T>(selector)!
  const pen = $<HTMLCanvasElement>('canvas').getContext('2d')
  const lines = document.createElement('div')
  lines.style.cssText = 'position:absolute;inset:0 0 auto;height:0;z-index:2147483646;pointer-events:none'
  const frames: number[] = []
  const found = new Map<string, Element>()
  let showLines = false
  let last = performance.now()
  let id = 0
  let count = 0
  let idle = 0

  root.addEventListener('click', (event) => {
    const button = (event.target as Element).closest('button')
    if (!button) return
    if (button.dataset.speed) {
      configure({ speed: Number(button.dataset.speed) })
      root.querySelectorAll('[data-speed]').forEach((each) => each.setAttribute('aria-pressed', String(each === button)))
    } else if ('lines' in button.dataset) {
      showLines = !showLines
      button.setAttribute('aria-pressed', String(showLines))
      if (showLines) document.body.append(lines)
      else lines.remove()
    } else if ('close' in button.dataset) stop()
    else if (button.dataset.go) document.querySelectorAll('*')[Number(button.dataset.go)]?.scrollIntoView({ block: 'center' })
  })

  // Animating these moves everything around them, so the browser has to lay the page out again on every frame.
  const styles = new MutationObserver((changes) => {
    for (const { target, oldValue } of changes) {
      const element = target as HTMLElement
      if (host.contains(element) || lines.contains(element)) continue
      for (const name of costly) {
        const before = new RegExp(`(?:^|;)\\s*${name}:\\s*([^;]+)`).exec(oldValue ?? '')?.[1]
        const now = element.style?.getPropertyValue(name)
        if (before && now && before !== now) found.set(`${nameOf(element)} animates ${name}`, element)
      }
    }
  })
  styles.observe(document.documentElement, { attributes: true, attributeFilter: ['style'], attributeOldValue: true, subtree: true })

  const draw = (now: number) => {
    id = requestAnimationFrame(draw)
    frames.push(now - last)
    last = now
    if (frames.length > 120) frames.shift()
    if (++count % 6) return
    const active = activity()
    idle = active ? 0 : idle + 1
    $('[data-active]').textContent = active ? String(active) : 'asleep'
    $('[data-native]').textContent = String(document.getAnimations().filter((animation) => animation.playState === 'running').length)
    $('[data-worst]').textContent = `${Math.max(...frames).toFixed(1)} ms`
    if (pen) {
      pen.clearRect(0, 0, 580, 72)
      frames.forEach((time, index) => {
        pen.fillStyle = time > 34 ? '#f87171' : time > 20 ? '#fbbf24' : '#a3e635'
        const height = Math.min(time * 1.6, 72)
        pen.fillRect(index * 4.8, 72 - height, 3.6, height)
      })
    }
    const warning = $<HTMLParagraphElement>('[data-warn]')
    warning.hidden = !found.size
    warning.textContent = [...found.keys()].slice(-3).join('. ')
    if (count % 12) return
    const triggers = allTriggers()
    const every = [...document.querySelectorAll('*')]
    $('ol').innerHTML = triggers.map(({ element, start, end, progress }) => `<li><button data-go="${every.indexOf(element)}"></button><i><span style="transform:scaleX(${progress.toFixed(3)})"></span></i><small>${Math.round(start)} to ${Math.round(end)}, at ${Math.round(progress * 100)}%</small></li>`).join('')
    // Names are set as text: they come from the page and must not be read as markup.
    root.querySelectorAll('li button').forEach((button, index) => (button.textContent = nameOf(triggers[index].element)))
    if (showLines) lines.innerHTML = triggers.filter((trigger) => trigger.scroller === window && trigger.axis === 'y').map(({ start, end }) => `<div style="position:absolute;top:${start}px;width:100%;border-top:2px dashed #65a30d"></div><div style="position:absolute;top:${end}px;width:100%;border-top:2px dashed #dc2626"></div>`).join('')
  }
  id = requestAnimationFrame(draw)

  const stop = () => {
    cancelAnimationFrame(id)
    styles.disconnect()
    configure({ speed: 1 })
    lines.remove()
    host.remove()
  }
  return stop
}
