import type { PresetName } from '@/lib/wefik/wasp-presets'

/** Something for each preset to work on. `@` is where its attributes go. */
const card = '<article class="card" @><h2>Marrow and mint</h2><p>Serves four, in half an hour.</p></article>'
const line = '<h1 @>Bread needs time more than it needs you.</h1>'
const photo = '/images/landscapes/misty-chapel.webp'
const boxed = `<div class="photo" @><img src="${photo}" alt="A chapel on a hill in the mist"></div>`
const down = '<p class="hint">Scroll down</p>'

export const samples: Partial<Record<PresetName, { html: string; scrolls?: boolean }>> & { card: { html: string; scrolls?: boolean } } = {
  card: { html: card },
  'stagger-reveal': { html: '<ul class="list" @>\n  <li>Flour</li>\n  <li>Water</li>\n  <li>Salt</li>\n  <li>Patience</li>\n</ul>' },
  magnetic: { html: '<button class="button" @>Come closer</button>' },
  'press-feedback': { html: '<button class="button" @>Press me</button>' },
  'pointer-follow': { html: '<div class="field">\n  <p>Move over here</p>\n  <span class="dot" @></span>\n</div>' },
  'focus-highlight': { html: '<form class="form" @>\n  <input aria-label="Name" placeholder="Press Tab">\n  <button class="button" type="button">Then again</button>\n</form>' },
  'line-reveal': { html: line },
  'word-stagger': { html: line },
  'character-stagger': { html: '<h1 @>Slow bread</h1>' },
  'text-scramble': { html: '<h1 @>Platform nine</h1>' },
  typewriter: { html: '<h1 @>Dear neighbour,</h1>' },
  'scroll-reveal': { scrolls: true, html: `${down}\n<div class="gap"></div>\n${card}\n<div class="gap"></div>` },
  'scroll-progress': { scrolls: true, html: `<div class="bar" @></div>\n${down}\n<div class="gap"></div>\n<div class="gap"></div>\n<p class="hint">The end</p>` },
  'depth-parallax': { scrolls: true, html: `${down}\n<div class="gap"></div>\n<section class="deep">\n  <img src="${photo}" alt="">\n  <h1 @>Nearer</h1>\n</section>\n<div class="gap"></div>` },
  'horizontal-story': { scrolls: true, html: `${down}\n<section class="story" @>\n  <div class="row">\n    <b>Mix</b>\n    <b>Rest</b>\n    <b>Fold</b>\n    <b>Bake</b>\n  </div>\n</section>\n<div class="gap"></div>` },
  'scroll-sequence': { scrolls: true, html: `${down}\n<section class="stage" @>\n  <h1>Morning</h1>\n  <h1>Noon</h1>\n  <h1>Night</h1>\n</section>\n<div class="gap"></div>` },
  'image-mask': { html: `<img class="photo" src="${photo}" alt="A chapel on a hill in the mist" @>` },
  'image-zoom': { scrolls: true, html: `${down}\n<div class="gap"></div>\n${boxed}\n<div class="gap"></div>` },
  'image-clip': { html: boxed },
  'stroke-draw': { html: '<svg class="drawing" viewBox="0 0 120 80" @>\n  <path d="M10 70h100M20 70V36l40-26 40 26v34M50 70V48h20v22" />\n  <circle cx="60" cy="32" r="5" />\n</svg>' },
  'path-travel': { html: '<svg class="drawing" viewBox="0 0 120 80" @>\n  <path d="M8 60C30 0 50 80 70 40S105 10 112 30" />\n  <g data-wasp-traveller><path class="solid" d="M-5 -4 6 0 -5 4Z" /></g>\n</svg>' },
  'icon-transition': { html: '<button class="icon" aria-pressed="false" aria-label="Play"\n  onclick="this.ariaPressed = this.ariaPressed !== \'true\'">\n  <svg viewBox="0 0 24 24">\n    <path class="solid" d="M7 5L12 8L12 16L7 19ZM12 8L19 12L19 12L12 16Z"\n      data-wasp-to="M7 5L11 5L11 19L7 19ZM13 5L17 5L17 19L13 19Z" @ />\n  </svg>\n</button>' },
}

export const sampleFor = (name: PresetName) => samples[name] ?? samples.card

const pageCss = `*{box-sizing:border-box}html{color-scheme:light dark}body{margin:0;min-height:100vh;font:16px/1.5 ui-sans-serif,system-ui,sans-serif;background:var(--bg);color:var(--fg)}
body:not(.scrolls){display:grid;place-items:center;padding:24px}`

/** What the samples look like, wherever they are shown. */
const sampleCss = `h1{font-size:clamp(2rem,9vw,4rem);line-height:1.05;letter-spacing:-.02em;margin:0;max-width:14ch;text-wrap:balance}h2{margin:0;font-size:1.35rem}p{margin:.4rem 0 0}
.card{width:min(20rem,86vw);margin:auto;padding:2.5rem 1.5rem 1.5rem;border-radius:16px;background:var(--raised);border:1px solid var(--line)}.list{list-style:none;margin:0;padding:0;width:min(18rem,86vw);display:grid;gap:8px}.list li{padding:.8rem 1rem;border-radius:12px;background:var(--raised);border:1px solid var(--line)}
.button{font:inherit;font-weight:600;padding:.9rem 1.6rem;border-radius:999px;border:0;background:var(--fg);color:var(--bg);cursor:pointer}.icon{width:88px;height:88px;border-radius:50%;border:0;background:var(--accent);color:#10140a;cursor:pointer;padding:22px}.icon svg{width:100%}
.photo{display:block;width:min(24rem,86vw);aspect-ratio:3/2;border-radius:16px;overflow:hidden;object-fit:cover;margin:auto}.photo img,.deep img{width:100%;height:100%;object-fit:cover;display:block}.drawing{width:min(26rem,86vw);fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;overflow:visible}.solid{fill:currentColor;stroke:none}.drawing .solid{fill:var(--accent)}
.field{display:grid;place-items:center;width:min(28rem,86vw);height:14rem;border-radius:16px;border:1px dashed var(--line)}.dot{width:28px;height:28px;border-radius:50%;background:var(--accent)}.form{display:flex;flex-wrap:wrap;gap:16px}.form input{font:inherit;padding:.8rem 1rem;border-radius:12px;border:1px solid var(--line);background:var(--raised);color:inherit;min-width:0;width:12rem}.form :focus-visible{outline:none}
.gap{height:90vh}.hint{height:60vh;display:grid;place-items:center;margin:0;opacity:.6}.bar{position:fixed;inset:0 0 auto;height:6px;background:var(--accent);z-index:1}.deep{position:relative;height:70vh;overflow:hidden;display:grid;place-items:center;color:#fff}.deep>img{position:absolute;inset:0;filter:brightness(.6)}.deep h1{position:relative}
.story{height:100vh;display:flex;align-items:center}.row{display:flex;gap:16px;padding:0 24px;width:max-content}.row b{display:grid;place-items:center;width:min(60vw,22rem);height:60vh;font-size:2rem;border-radius:16px;background:var(--raised);border:1px solid var(--line)}.stage{height:100vh;display:grid;place-items:center}.stage>*{grid-area:1/1}`

/**
 * The same styles inside a tile: lengths that count the screen count the tile instead, and headings are plain paragraphs,
 * so thirty of them do not end up in the outline of the page.
 */
export const tileCss = `.wasp-tile{${sampleCss
  .replace(/clamp\(2rem,9vw,4rem\)/, '2rem')
  .replace(/\bh1\b/g, '.h1')
  .replace(/\bh2\b/g, '.h2')
  .replace(/([\d.]+)vh/g, 'calc($1 * var(--vh))')
  .replace(/([\d.]+)vw/g, 'calc($1 * var(--vw))')
  .replace('.bar{position:fixed', '.bar{position:sticky')}}`
export const tileHtml = (name: PresetName) => sampleFor(name).html.replace(/<(\/?)(h[12])\b/g, (_, slash: string, tag: string) => (slash ? '</p' : `<p class="${tag}"`)).replace('@', 'data-here')

export interface PageOptions {
  body: string
  script?: string
  scrolls?: boolean
  dark: boolean
  origin: string
  /** Moves even for visitors who asked their system for less motion, because they came here to look at it. */
  always?: boolean
  inspector?: boolean
}

/** A whole page for the preview frame. It loads the package as a browser gets it, so what plays is what is copied. */
export const pageOf = ({ body, script = 'wasp.initWasp()', scrolls, dark, origin, always, inspector }: PageOptions) => `<!DOCTYPE html>
<html lang="en" style="${dark ? '--bg:#0b0b0c;--fg:#f4f4f5;--raised:#18181b;--line:#3f3f46;--accent:#a3e635;color-scheme:dark' : '--bg:#fff;--fg:#18181b;--raised:#f4f4f5;--line:#d4d4d8;--accent:#65a30d;color-scheme:light'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Preview</title><style>${pageCss}${sampleCss}</style></head>
<body${scrolls ? ' class="scrolls"' : ''}>
${body}
<script src="${origin}/wasp/wasp.dev.js"></script>
<script>
${always ? "wasp.configure({ motion: 'on' });" : ''}
${script}
${inspector ? 'wasp.inspect();' : ''}
</script>
</body>
</html>`
