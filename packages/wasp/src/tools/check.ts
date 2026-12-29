import { entrances, eases } from '@/lib/wefik/wasp'
import { motion } from '@/lib/wefik/wasp-motion'
import { presetNamed, presets } from '@/lib/wefik/wasp-presets'
import { api } from './reference'

export interface Finding {
  level: 'error' | 'warning' | 'tip'
  line: number
  text: string
}

const layout = ['width', 'height', 'top', 'left', 'right', 'bottom', 'margin', 'marginTop', 'marginLeft', 'padding', 'fontSize', 'borderWidth']
const lineOf = (code: string, index: number) => code.slice(0, index).split('\n').length

/** The text between a bracket and its partner. Strings and comments are stepped over. */
export function inside(code: string, open: number): string {
  let depth = 0
  for (let i = open; i < code.length; i++) {
    const char = code[i]
    if (char === '"' || char === "'" || char === '`') {
      for (i++; i < code.length && code[i] !== char; i++) if (code[i] === '\\') i++
    } else if (char === '/' && code[i + 1] === '/') i = (code.indexOf('\n', i) + code.length + 1) % (code.length + 1) || code.length
    else if (char === '/' && code[i + 1] === '*') i = code.indexOf('*/', i) + 1 || code.length
    else if ('([{'.includes(char)) depth++
    else if (')]}'.includes(char) && !--depth) return code.slice(open + 1, i)
  }
  return code.slice(open + 1)
}

/** Splits at commas that are not inside anything. */
export function parts(text: string): string[] {
  const out: string[] = []
  let from = 0
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (char === '"' || char === "'" || char === '`') {
      for (i++; i < text.length && text[i] !== char; i++) if (text[i] === '\\') i++
    } else if ('([{'.includes(char)) i += inside(text, i).length + 1
    else if (char === ',') {
      out.push(text.slice(from, i).trim())
      from = i + 1
    }
  }
  const last = text.slice(from).trim()
  return last ? [...out, last] : out
}

const known = new Map<string, Set<string>>()
for (const { name, from } of api) for (const each of name.split(', ')) known.set(from, (known.get(from) ?? new Set()).add(each))
for (const extra of ['eases', 'mix', 'toEase', 'toTargets', 'onRevert', 'prefersReducedMotion', 'entrances', 'keep', 'read', 'write', 'withUnit', 'activity', 'scrollOf', 'scrollerOf', 'resolveEdge', 'allTriggers']) known.get('@wefik/wasp')!.add(extra)
known.set('@wefik/wasp/react', new Set(['useWasp', 'useFlow', 'pageTransition']))
known.set('@wefik/wasp/vue', new Set(['useWasp', 'vWasp', 'WaspPlugin']))
known.set('@wefik/wasp/presets', new Set(['presets', 'play', 'initWasp', 'presetNamed', 'readOptions']))
known.set('@wefik/wasp/motion', new Set(['motion', 'durations']))
known.set('@wefik/wasp/scroll', new Set(['onScroll', 'inView', 'smoothScroll', 'refresh', 'scrollOf', 'scrollerOf', 'resolveEdge', 'allTriggers']))
known.get('@wefik/wasp/physics')!.add('springStep').add('elastic').add('restingPlace').add('numberOf')
known.get('@wefik/wasp/native')!.add('toKeyframes')
known.get('@wefik/wasp/text')!.add('toCharacters')
known.get('@wefik/wasp/svg')!.add('canMorph')

/** Looks for mistakes in code that uses WASP: names that do not exist, missing cleanup, and things that will not work. */
export function validate(code: string): Finding[] {
  const found: Finding[] = []
  const add = (level: Finding['level'], index: number, text: string) => found.push({ level, line: lineOf(code, index), text })

  for (const match of code.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*['"](@wefik\/wasp[^'"]*)['"]/g)) {
    const names = known.get(match[2])
    if (!names) add('error', match.index, `There is no "${match[2]}". Use one of: ${[...known.keys()].join(', ')}.`)
    else if (!match[0].startsWith('import type'))
      for (const each of match[1].split(',').map((name) => name.trim()).filter((name) => name && !name.startsWith('type '))) {
        const name = each.split(/\s+as\s+/)[0]
        if (names.has(name)) continue
        const home = [...known].find(([, all]) => all.has(name))?.[0]
        add('error', match.index, home ? `"${name}" is in ${home}, not ${match[2]}.` : `WASP has nothing called "${name}".`)
      }
  }
  for (const match of code.matchAll(/data-wasp=(?:"([^"]*)"|'([^']*)'|\{['"]([^'"]*)['"]\})/g)) {
    const name = match[1] ?? match[2] ?? match[3]
    if (!presetNamed(name)) add('error', match.index, `There is no preset called "${name}". The presets are: ${Object.keys(presets).join(', ')}.`)
  }
  for (const match of code.matchAll(/\bplay\([^,()]+,\s*['"]([\w-]+)['"]/g)) if (!presetNamed(match[1])) add('error', match.index, `There is no preset called "${match[1]}".`)
  for (const match of code.matchAll(/\b(?:enter|exit)\([^,()]+,\s*['"](\w+)['"]/g)) if (!(match[1] in entrances)) add('error', match.index, `There is no entrance called "${match[1]}". They are: ${Object.keys(entrances).join(', ')}.`)
  for (const match of code.matchAll(/\bease:\s*['"]([^'"]+)['"]/g)) if (!(match[1] in eases) && !/^spring\([\d.]+[, ]+[\d.]+\)$/.test(match[1])) add('error', match.index, /^(power|expo|back|elastic|sine|circ)/i.test(match[1]) ? `"${match[1]}" is a GSAP ease. In WASP try "out", "inOut", "outExpo" or "outBack".` : `There is no ease called "${match[1]}". The names are: ${Object.keys(eases).join(', ')}. For a signature movement use motion.${match[1] in motion ? match[1] : 'glide'}.`)
  for (const match of code.matchAll(/data-wasp-ease="([^"]+)"/g)) if (!(match[1] in eases) && !(match[1] in motion) && !/^spring\([\d.]+[, ]+[\d.]+\)$/.test(match[1])) add('error', match.index, `There is no ease called "${match[1]}".`)

  const usesHook = /\buseWasp\(/.test(code)
  if (usesHook && /from\s*['"]@wefik\/wasp\/react['"]/.test(code) && !/^\s*['"]use client['"]/.test(code)) add('tip', code.search(/\buseWasp\(/), 'In the Next.js App Router this file has to start with "use client".')
  if (/from\s*['"]react['"]/.test(code) && !usesHook && /\buseEffect\(/.test(code) && /\b(animate|timeline|onScroll)\(/.test(code) && !/\bscope\(/.test(code)) add('warning', code.search(/\buseEffect\(/), 'Animations made in useEffect are not put back when the component leaves. Use useWasp from @wefik/wasp/react.')
  for (const match of code.matchAll(/\buseWasp(?:<[^>]*>)?\(/g)) {
    const body = inside(code, match.index + match[0].length - 1)
    const at = body.search(/\bdocument\.querySelector/)
    if (at >= 0) add('warning', match.index + match[0].length + at, 'document.querySelector looks at the whole page. Inside useWasp a plain selector looks only within the component.')
  }
  for (const match of code.matchAll(/\bonScroll\(/g)) {
    const body = inside(code, match.index + match[0].length - 1)
    if (/\banimation:\s*(animate|timeline|enter|draw)\(/.test(body) && /\bscrub:/.test(body) && !/autoplay:\s*false/.test(body)) add('tip', match.index, 'An animation that is scrubbed should be made with autoplay: false, so it never starts by itself.')
    if (/\bpin:\s*true/.test(body) && /\bonce:\s*true/.test(body)) add('warning', match.index, 'pin and once do not go together: the pin is kept after the trigger has stopped.')
  }
  for (const match of code.matchAll(/\b(?:animate|animateNative)\(/g)) {
    const [, values = '', options = ''] = parts(inside(code, match.index + match[0].length - 1))
    const seconds = Number(/\bduration:\s*([\d.]+)/.exec(options)?.[1] ?? 1)
    if (/\bduration:\s*\d{3,}/.test(options)) add('error', match.index, `A duration of ${seconds} looks like milliseconds. WASP counts in seconds.`)
    if (/\bopacity\b/.test(values) && /\brepeat:\s*(Infinity|\d{2,})/.test(options) && seconds < 0.34) add('warning', match.index, 'This flashes more than three times a second, which can cause seizures. Make it slower.')
  }
  return found.sort((a, b) => a.line - b.line)
}

/** Looks for work the browser could be spared. */
export function optimize(code: string): Finding[] {
  const found: Finding[] = []
  const add = (level: Finding['level'], index: number, text: string) => found.push({ level, line: lineOf(code, index), text })
  for (const match of code.matchAll(/\b(animate|animateNative|to|hover)\(/g)) {
    const [, values = '', options = ''] = parts(inside(code, match.index + match[0].length - 1))
    if (!values.startsWith('{')) continue
    const keys = parts(values.slice(1, -1)).map((entry) => entry.split(':')[0].replace(/['"\s]/g, ''))
    for (const key of keys.filter((each) => layout.includes(each))) {
      const better = { width: 'scaleX', height: 'scaleY', top: 'y', bottom: 'y', left: 'x', right: 'x', marginTop: 'y', marginLeft: 'x', fontSize: 'scale' }[key]
      add('warning', match.index, `Animating ${key} lays out the page on every frame.${better ? ` Use ${better} if the shape allows it.` : ''}`)
    }
    if (match[1] === 'animate' && /\brepeat:\s*Infinity/.test(options) && keys.every((key) => /^(x|y|z|scale[XY]?|rotate[XYZ]?|opacity|filter|clipPath)$/.test(key))) add('tip', match.index, 'A loop like this can run in the browser itself with animateNative, and stays smooth while the page is busy.')
  }
  for (const match of code.matchAll(/\.(forEach|map)\(/g)) {
    const body = inside(code, match.index + match[0].length - 1)
    if (/\b(animate|enter)\(/.test(body) && !/\b(onScroll|inView|chase)\(/.test(body)) add('tip', match.index, 'One animate() call takes many targets. Use the stagger option in place of a loop.')
  }
  for (const match of code.matchAll(/\bonUpdate[:=]/g)) if (/\bset[A-Z]\w*\(/.test(code.slice(match.index, match.index + 200))) add('warning', match.index, 'Setting state in onUpdate renders the component on every frame. Write to the element through a ref.')
  for (const match of code.matchAll(/addEventListener\(\s*['"]scroll['"]/g)) add('tip', match.index, 'onScroll shares one listener for the whole page and reads the layout once a frame.')
  for (const match of code.matchAll(/requestAnimationFrame\(/g)) add('tip', match.index, 'onFrame joins the loop that is already running, and stops with its scope.')
  for (const match of code.matchAll(/will-?[cC]hange/g)) add('tip', match.index, 'will-change holds memory for as long as it is set. The browser does this by itself while something moves.')
  return found.sort((a, b) => a.line - b.line)
}
