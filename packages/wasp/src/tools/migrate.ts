import { inside, parts } from './check'

export interface Migration {
  code: string
  changed: string[]
  /** What a person has to look at. */
  left: string[]
}

const easeNames: Record<string, string> = { none: 'linear', linear: 'linear', 'power1.out': 'outSine', 'power1.in': 'inSine', 'power1.inOut': 'inOutSine', 'power2.out': 'out', 'power2.in': 'in', 'power2.inOut': 'inOut', 'power3.out': 'out', 'power3.in': 'in', 'power3.inOut': 'inOut', 'power4.out': 'outQuint', 'power4.in': 'inQuint', 'power4.inOut': 'inOutQuint', 'expo.out': 'outExpo', 'expo.in': 'inExpo', 'expo.inOut': 'inOutExpo', 'back.out': 'outBack', 'back.in': 'inBack', 'elastic.out': 'outElastic', 'bounce.out': 'outBounce', 'sine.out': 'outSine', 'sine.in': 'inSine', 'sine.inOut': 'inOutSine' }
const renamed: Record<string, string> = { rotation: 'rotate', rotationX: 'rotateX', rotationY: 'rotateY', autoAlpha: 'opacity', transformPerspective: 'perspective' }
const settings = new Set(['duration', 'delay', 'ease', 'stagger', 'repeat', 'yoyo', 'onStart', 'onUpdate', 'onComplete'])

type Entry = [key: string, value: string]
const entriesOf = (object: string): Entry[] =>
  parts(object.trim().slice(1, -1)).map((entry) => {
    const colon = entry.search(/:/)
    return colon < 0 ? [entry, entry] : [entry.slice(0, colon).trim().replace(/^['"]|['"]$/g, ''), entry.slice(colon + 1).trim()]
  })
const write = (entries: Entry[]) => (entries.length ? `{ ${entries.map(([key, value]) => (key === value ? key : `${/^[\w$]+$/.test(key) ? key : `'${key}'`}: ${value}`)).join(', ')} }` : '')

/**
 * Rewrites common GSAP and Lenis code for WASP: to, from, fromTo, set, timelines with positions, ScrollTrigger settings
 * and Lenis setup. What it cannot carry over it leaves as it was and names, so nothing is lost quietly.
 */
export function migrate(source: string): Migration {
  const changed = new Set<string>()
  const left = new Set<string>()
  const needs = new Set<string>()
  const lines = new Set(source.match(/(?:const|let|var)\s+(\w+)\s*=\s*gsap\.timeline\(/g)?.map((each) => /\s(\w+)\s*=/.exec(each)![1]))

  const ease = (value: string) => {
    const name = /^['"]([\w.]+)(?:\(.*\))?['"]$/.exec(value)?.[1]
    if (!name) return value
    if (easeNames[name]) return `'${easeNames[name]}'`
    left.add(`The ease ${value} has no equal here; "out" is used.`)
    return "'out'"
  }
  const staggerOf = (value: string) => {
    if (!value.startsWith('{')) return value
    const map = Object.fromEntries(entriesOf(value))
    needs.add('stagger')
    if (map.amount) left.add('stagger.amount became a delay for each target; check the total.')
    return `stagger(${map.each ?? map.amount ?? '0.1'}${map.from ? `, { from: ${map.from} }` : ''})`
  }
  const trigger = (value: string): Entry[] => {
    const out: Entry[] = []
    for (const [key, given] of value.startsWith('{') ? entriesOf(value) : ([['trigger', value]] as Entry[])) {
      if (['trigger', 'start', 'end', 'scrub', 'pin', 'once', 'onEnter', 'onLeave', 'onEnterBack', 'onLeaveBack', 'onUpdate'].includes(key)) {
        if (key === 'pin' && given !== 'true') left.add('pin with an element of its own: WASP pins the trigger itself.')
        else out.push([key, given])
      } else if (key === 'toggleActions') out.push(['reverse', String(/reverse/.test(given))])
      else if (key === 'snap' && given.startsWith('[')) out.push(['snap', given])
      else if (key === 'snap') left.add('snap needs a list of points from 0 to 1.')
      else if (key !== 'markers' && key !== 'id') left.add(`ScrollTrigger ${key} was left out.`)
      if (key === 'markers') left.add('markers: use the inspector, @wefik/wasp/inspector.')
    }
    return out
  }

  /** GSAP keeps values and settings in one object; WASP has one for each. */
  const divide = (object: string) => {
    const values: Entry[] = []
    const options: Entry[] = []
    let scroll: string | null = null
    for (const [key, value] of entriesOf(object)) {
      if (key === 'scrollTrigger') scroll = value
      else if (key === 'ease') options.push(['ease', ease(value)])
      else if (key === 'stagger') options.push(['stagger', staggerOf(value)])
      else if (key === 'repeat' && value === '-1') options.push(['repeat', 'Infinity'])
      else if (settings.has(key)) options.push([key, value])
      else if (key === 'xPercent' || key === 'yPercent') values.push([key[0], /^-?[\d.]+$/.test(value) ? `'${value}%'` : `\`\${${value}}%\``])
      else if (key === 'overwrite' || key === 'immediateRender' || key === 'clearProps') left.add(`${key} was left out.`)
      else values.push([renamed[key] ?? key, value])
    }
    return { values, options, scroll }
  }

  const convert = (method: string, args: string[], inTimeline: boolean): string | null => {
    const [target] = args
    const objects = args.slice(1).filter((arg) => arg.startsWith('{'))
    if (!objects.length) return null
    const { values, options, scroll } = divide(objects[objects.length - 1])
    let vars = values
    if (method === 'from') vars = values.map(([key, value]) => [key, `[${value}, null]`])
    if (method === 'fromTo') {
      const from = Object.fromEntries(divide(objects[0]).values)
      vars = values.map(([key, value]) => [key, key in from ? `[${from[key]}, ${value}]` : value])
    }
    const position = inTimeline ? args.slice(1 + objects.length)[0] : undefined
    if (position) options.push(['at', position])
    if (method === 'set') return inTimeline ? `set(${target}, ${write(vars) || '{}'}${position ? `, { at: ${position} }` : ''})` : (needs.add('set'), `set(${target}, ${write(vars) || '{}'})`)
    if (inTimeline) return `to(${target}, ${write(vars) || '{}'}${options.length ? `, ${write(options)}` : ''})`
    needs.add('animate')
    if (!scroll) return `animate(${target}, ${write(vars)}${options.length ? `, ${write(options)}` : ''})`
    needs.add('onScroll')
    const settled = trigger(scroll)
    if (!settled.some(([key]) => key === 'trigger')) settled.unshift(['trigger', target])
    return `onScroll(${write([...settled, ['animation', `animate(${target}, ${write(vars)}, ${write([...options, ['autoplay', 'false']])})`]])})`
  }

  // From the end backwards, so the places found stay right while the text before them has not changed.
  let code = source
  const calls = [...code.matchAll(/(?:\bgsap|(\b\w+)|(\)))\s*\.(to|from|fromTo|set)\(/g)].reverse()
  for (const match of calls) {
    const gsap = match[0].startsWith('gsap')
    // A step of a timeline: on its own variable, or chained after another step.
    if (!gsap && !match[2] && !lines.has(match[1])) continue
    const open = match.index + match[0].length - 1
    const body = inside(code, open)
    const done = convert(match[3], parts(body), !gsap)
    if (!done) {
      left.add(`A ${match[3]}() with values that are not written out was left as it was.`)
      continue
    }
    const start = gsap ? match.index : code.indexOf('.', match.index) + 1
    code = code.slice(0, start) + done + code.slice(open + body.length + 2)
    changed.add(gsap ? `gsap.${match[3]}` : `timeline .${match[3]}`)
  }
  for (const match of [...code.matchAll(/\bgsap\.timeline\(/g)].reverse()) {
    const open = match.index + match[0].length - 1
    const body = inside(code, open)
    needs.add('timeline')
    changed.add('gsap.timeline')
    const options: Entry[] = []
    let scroll: string | null = null
    for (const [key, value] of body.trim() ? entriesOf(body) : []) {
      if (key === 'scrollTrigger') scroll = value
      else if (key === 'defaults') options.push(['defaults', write(divide(value).options)])
      else if (key === 'paused') options.push(['autoplay', String(value !== 'true')])
      else if (key === 'repeat' && value === '-1') options.push(['repeat', 'Infinity'])
      else if (settings.has(key)) options.push([key, key === 'ease' ? ease(value) : value])
      else left.add(`timeline ${key} was left out.`)
    }
    if (scroll) {
      options.push(['autoplay', 'false'])
      needs.add('onScroll')
      left.add(`After the last step of the timeline, add: onScroll(${write([...trigger(scroll), ['animation', 'yourTimeline']])})`)
    }
    code = `${code.slice(0, match.index)}timeline(${write(options)})${code.slice(open + body.length + 2)}`
  }
  code = code.replace(/^.*\bgsap\.registerPlugin\(.*\)\s*;?\s*\n/gm, () => (changed.add('registerPlugin'), ''))

  const lenis = /(?:const|let|var)\s+(\w+)\s*=\s*new Lenis\(/.exec(code)
  if (lenis) {
    const open = lenis.index + lenis[0].length - 1
    const body = inside(code, open)
    const options = (body.trim() ? entriesOf(body) : []).flatMap(([key, value]): Entry[] => {
      if (key === 'lerp') return [['lerp', value]]
      if (key === 'wheelMultiplier') return [['wheel', value]]
      if (key !== 'smoothWheel' && key !== 'autoRaf') left.add(`Lenis ${key} was left out.`)
      return []
    })
    code = `${code.slice(0, open - 'new Lenis'.length)}smoothScroll(${write(options)})${code.slice(open + body.length + 2)}`
    const name = lenis[1]
    code = code
      .replace(new RegExp(`function\\s+(\\w+)\\s*\\(\\s*(\\w*)\\s*\\)\\s*\\{\\s*${name}\\.raf\\([^)]*\\)\\s*;?\\s*requestAnimationFrame\\(\\1\\)\\s*;?\\s*\\}\\s*requestAnimationFrame\\(\\1\\)\\s*;?\\n?`), '')
      .replace(new RegExp(`^.*${name}\\.on\\(['"]scroll['"],\\s*ScrollTrigger\\.update\\).*\\n?`, 'm'), '')
      .replace(new RegExp(`gsap\\.ticker\\.add\\([^\\n]*${name}\\.raf[\\s\\S]*?\\}\\s*\\)\\s*;?\\n?`), '')
      .replace(new RegExp(`\\b${name}\\.destroy\\(`, 'g'), `${name}.stop(`)
      .replace(new RegExp(`\\b${name}\\.start\\(`, 'g'), `${name}.resume(`)
    needs.add('smoothScroll')
    changed.add('Lenis')
  }

  code = code.replace(/^import\s+[^;\n]*from\s*['"](?:gsap(?:\/[^'"]*)?|lenis(?:\/[^'"]*)?|@studio-freight\/lenis)['"]\s*;?\s*\n/gm, '')
  if (needs.size) code = `import { ${[...needs].sort().join(', ')} } from '@wefik/wasp'\n${code}`
  for (const [, name] of code.matchAll(/\b(gsap\.\w+|ScrollTrigger\.\w+|ScrollSmoother|SplitText|MorphSVGPlugin|Flip|Draggable|Observer)\b/g)) left.add(`${name} is still in the code.${{ SplitText: ' See splitText in @wefik/wasp/text.', Draggable: ' See drag in @wefik/wasp/gesture.', MorphSVGPlugin: ' See morph in @wefik/wasp/svg.' }[name] ?? ''}`)
  return { code, changed: [...changed], left: [...left] }
}
