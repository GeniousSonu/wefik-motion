export interface ApiEntry {
  name: string
  /** Where it is imported from. */
  from: string
  takes: string
  text: string
  example?: string
}

/** Everything WASP exports that people are meant to use, in plain words. The website, the command line and the MCP server all read this list. */
export const api: ApiEntry[] = [
  { name: 'animate', from: '@wefik/wasp', takes: 'target, values, options', text: 'Moves elements, or the numbers in an object. A value is where to go; a list starts at its first entry, and null in a list means "where it is now". Returns controls: play, pause, reverse, restart, seek, progress, speed, stop, revert, and a finished promise.', example: "animate('.card', { opacity: [0, 1], y: [40, 0] }, { duration: 0.8, stagger: 0.08 })" },
  { name: 'timeline', from: '@wefik/wasp', takes: 'options', text: 'Lines steps up with .to, .set, .call and .label. Place a step with "at": a time, "<" or ">" for the step before, "+=0.2" or "-=0.2" from the end so far, or a label. Write every step before playing it.', example: "timeline({ defaults: { duration: 0.7 } })\n  .to('.logo', { scale: [0.7, 1], opacity: [0, 1] })\n  .to('.title', { y: [35, 0], opacity: [0, 1] }, { at: '-=0.3' })" },
  { name: 'set', from: '@wefik/wasp', takes: 'target, values', text: 'Applies values at once.' },
  { name: 'enter, exit', from: '@wefik/wasp', takes: 'target, entrance, options', text: 'Brings elements in or takes them out with a named entrance (fade, rise, drop, slideLeft, slideRight, zoom, settle, focus, swing, turn, tilt, skew, wipe, unveil) or your own values.', example: "enter('li', 'rise', { stagger: 0.08 })" },
  { name: 'hover', from: '@wefik/wasp', takes: 'target, values, options', text: 'Plays on mouse hover and keyboard focus, and back again after. Ignores touch.' },
  { name: 'stagger', from: '@wefik/wasp', takes: 'seconds, { from, columns }', text: 'Spreads a delay over many targets: from the start, end, center, edges, at random or from an index, in a line or a grid.', example: "animate('.cell', { scale: [0, 1] }, { stagger: stagger(0.05, { from: 'center', columns: 8 }) })" },
  { name: 'spring, cubicBezier, steps', from: '@wefik/wasp', takes: 'numbers', text: 'Make an easing curve. A spring also carries its own duration, so none has to be given.', example: "animate('.box', { x: 200 }, { ease: spring({ stiffness: 180, damping: 12 }) })\n// Or as text, which also works in data-wasp-ease:\nanimate('.box', { x: 200 }, { ease: 'spring(180, 12)' })" },
  { name: 'toLinear', from: '@wefik/wasp', takes: 'ease', text: 'Writes any curve as CSS linear(), to use in a stylesheet.' },
  { name: 'scope', from: '@wefik/wasp', takes: 'setup, root', text: 'Collects everything made inside, so one revert undoes it all. The framework hooks do this for you.', example: "const made = scope(() => { animate('h1', { y: [40, 0] }) }, element)\nmade.revert()" },
  { name: 'responsive', from: '@wefik/wasp', takes: '{ [query]: setup }', text: 'Runs each setup only while its media query matches, and undoes it when it stops matching.' },
  { name: 'configure', from: '@wefik/wasp', takes: '{ motion, speed }', text: 'Settings for the whole page. motion: "off" turns all movement off, for a switch in your own settings.', example: "configure({ motion: 'off' })" },
  { name: 'onFrame', from: '@wefik/wasp', takes: 'callback', text: 'Joins the shared frame loop. Gives the seconds since the last frame, and returns a stop function.' },
  { name: 'onScroll', from: '@wefik/wasp', takes: '{ trigger, start, end, scrub, pin, snap, animation, ... }', text: 'Plays or scrubs an animation as an element crosses the view. Edges read "top 80%": the element\'s edge, then the line in the view. pin holds it still, snap settles on points. Has onEnter, onLeave, onEnterBack, onLeaveBack and onUpdate with progress, direction and velocity.', example: "onScroll({ trigger: '.scene', pin: true, scrub: 0.3, start: 'top top', end: '+=150%', animation: timeline({ autoplay: false }).to('.car', { x: [0, 600] }) })" },
  { name: 'inView', from: '@wefik/wasp', takes: 'target, enter, { amount, margin, once }', text: 'Runs a function when an element comes into view, and what that returns when it leaves. For things that need no exact position.', example: "inView('video', (video) => { video.play(); return () => video.pause() }, { once: false })" },
  { name: 'smoothScroll', from: '@wefik/wasp', takes: '{ scroller, lerp, wheel, anchors, offset }', text: 'Eases the mouse wheel on the page or a box. Optional, and never on for touch or reduced motion. The page still scrolls for real. Returns scrollTo, pause, resume and stop. Mark a child data-wasp-native to leave it alone.', example: "const page = smoothScroll()\npage.scrollTo('#prices', { offset: 80 })" },
  { name: 'refresh', from: '@wefik/wasp', takes: '', text: 'Measures every scroll trigger again. Resizes and late images are noticed without it.' },
  { name: 'motion', from: '@wefik/wasp', takes: 'fluid, glide, snap, spring, elastic, cinematic, pop, reveal, flow, precision', text: 'The ten signature movements. Each is an ease and a length that belong together, to pass as options or spread and change.', example: "animate('.card', { y: [40, 0] }, motion.glide)\nanimate('.card', { y: [40, 0] }, { ...motion.glide, duration: 1.2 })" },
  { name: 'durations', from: '@wefik/wasp', takes: 'micro, button, small, reveal, section, cinematic', text: 'The shortest and longest lengths that feel right for each kind of movement, in seconds.' },
  { name: 'initWasp', from: '@wefik/wasp', takes: '{ presets, smooth, root }', text: 'Starts every effect named with data-wasp in the page, and those added later. Call it once.', example: 'initWasp({ smooth: true })' },
  { name: 'play', from: '@wefik/wasp', takes: 'target, preset, options', text: 'Starts one of the thirty presets from script. Returns a scope with revert.', example: "play('.card', 'rise-up', { stagger: 0.08 })" },
  { name: 'animateNative', from: '@wefik/wasp/native', takes: 'target, values, options', text: 'Hands a finite animation of transform, opacity, filter or clip-path to the browser, so it stays smooth while the page is busy. With scroll: element it uses a native scroll timeline where there is one.', example: "animateNative('.spinner', { rotate: [0, 360] }, { duration: 1, ease: 'linear', repeat: Infinity })" },
  { name: 'chase', from: '@wefik/wasp/physics', takes: 'target, start values, spring', text: 'Follows a moving goal with a spring that keeps its speed. Returns to, set, push, values and stop.', example: "const dot = chase('.dot', { x: 0, y: 0 })\naddEventListener('pointermove', (event) => dot.to({ x: event.clientX, y: event.clientY }))" },
  { name: 'magnetic, tilt, press, followPointer, focusRing', from: '@wefik/wasp/gesture', takes: 'target, options', text: 'Things that answer the mouse, a press or keyboard focus. Mouse-only effects leave touch screens alone.' },
  { name: 'drag', from: '@wefik/wasp/gesture', takes: 'target, { axis, bounds, give, momentum, snap, step }', text: 'Dragging by mouse, finger, pen or arrow keys, with limits that give, a throw that slides on, and places to settle.', example: "drag('.card', { axis: 'x', bounds: document.querySelector('.track'), snap: { x: [0, 200, 400] } })" },
  { name: 'swipe', from: '@wefik/wasp/gesture', takes: 'target, { left, right, up, down }', text: 'Tells a quick flick from a slow drag or a tap.' },
  { name: 'splitText', from: '@wefik/wasp/text', takes: 'target, { chars, lines, mask }', text: 'Wraps words, letters or lines in elements to animate. Screen readers still get the sentence whole, and joined scripts such as Bangla and Arabic are never pulled apart.', example: "const { lines } = splitText('h1', { lines: true, mask: true })\nanimate(lines, { y: ['110%', '0%'] }, { stagger: 0.12 })" },
  { name: 'scramble, typewrite', from: '@wefik/wasp/text', takes: 'target, options', text: 'Letters that shuffle and settle, or type themselves out.' },
  { name: 'draw', from: '@wefik/wasp/svg', takes: 'target, { from, to, ...options }', text: 'Draws SVG outlines. Give it an SVG to draw every line in it.', example: "draw('.logo', { duration: 1.6, stagger: 0.1 })" },
  { name: 'travel', from: '@wefik/wasp/svg', takes: 'target, path, { rotate, ...options }', text: 'Moves an element along a path, turning with it.' },
  { name: 'morph', from: '@wefik/wasp/svg', takes: 'path, d, options', text: 'Turns one path into another with the same commands, as two states of an icon have.' },
  { name: 'pageTransition', from: '@wefik/wasp/page', takes: 'update, { look, duration, ease, from }', text: 'Makes a change to the page inside one of eight transitions: fade, slide, lift, zoom, wipe, iris, diagonal, shutter. Without browser support the change just happens. React users import it from @wefik/wasp/react.', example: "pageTransition(() => showPage('/work'), { look: 'iris' })" },
  { name: 'flow', from: '@wefik/wasp/flow', takes: 'change, { root, duration, ease, stagger, enter, exit }', text: 'Makes a change to the page and lets everything glide from its old place and size to the new one: moved, resized, added, removed or put in another parent. Call it again halfway and things go on from where they are. Give two elements the same data-flow name and one turns into the other. In Vue or Svelte return nextTick() or tick(); in React use useFlow.', example: "flow(() => list.prepend(list.lastElementChild), { root: '.list' })" },
  { name: 'useFlow', from: '@wefik/wasp/react', takes: 'options', text: 'Flow for React. Returns a ref for the element around everything that may move, and a function to set state in.', example: "const [root, flow] = useFlow()\nreturn (\n  <div ref={root}>\n    <button onClick={() => flow(() => setItems(sorted))}>Sort</button>\n  </div>\n)" },
  { name: 'useWasp', from: '@wefik/wasp/react', takes: 'setup, deps', text: 'A React hook. Put the ref it returns on the outer element. Selectors look only inside it, and everything is put back when the component leaves. In Next.js the file needs "use client".', example: "const root = useWasp(() => {\n  enter('li', 'rise', { stagger: 0.08 })\n})\nreturn <ul ref={root}>...</ul>" },
  { name: 'useWasp, vWasp', from: '@wefik/wasp/vue', takes: 'setup, sources', text: 'The same as a Vue composable, and a v-wasp directive for presets.', example: "<h1 v-wasp=\"{ preset: 'rise-up', duration: 0.8 }\">Hello</h1>" },
  { name: 'wasp', from: '@wefik/wasp/svelte', takes: 'preset or options', text: 'A Svelte action for presets.', example: "<h1 use:wasp={'rise-up'}>Hello</h1>" },
  { name: 'inspect', from: '@wefik/wasp/inspector', takes: '', text: 'A development panel: running animations, frame times, scroll triggers with their lines, warnings about costly properties, and slow motion.', example: "if (import.meta.env.DEV) import('@wefik/wasp/inspector').then(({ inspect }) => inspect())" },
]

export const eases = ['linear', 'in', 'out', 'inOut', 'inSine', 'outSine', 'inOutSine', 'inQuint', 'outQuint', 'inOutQuint', 'inExpo', 'outExpo', 'inOutExpo', 'inBack', 'outBack', 'outElastic', 'outBounce', 'sting', 'strike']

export const guides: { title: string; text: string }[] = [
  { title: 'Install', text: 'npm install @wefik/wasp. Import what you use; the rest is left out of the bundle. Without a build step, load dist/wasp.min.js, which gives a global called wasp.' },
  { title: 'Reduced motion', text: 'Followed by default: animations jump to their end, loops rest, smooth scrolling and pointer effects stay off, and nothing is left hidden. Mark an animation essential: true only when the movement itself carries meaning, such as a countdown. Offer your own switch with configure({ motion: "off" }).' },
  { title: 'Cleaning up', text: 'In React, Vue and Svelte use the hook, directive or action. Elsewhere wrap the work in scope() and call revert() when the element goes. Everything made inside is stopped and its styles are put back.' },
  { title: 'Performance', text: 'Animate transform, opacity, filter and clip-path. Width, height, top and left make the browser lay out the page on every frame. Animate many elements with one call and a stagger, not one call each. Use animateNative for loaders that have to stay smooth while the page is busy. Do not set state in onUpdate.' },
  { title: 'Server rendering', text: 'Importing WASP on a server is safe. Effects start in the browser, after the page is there, so content is in the HTML and readable without script.' },
  { title: 'Next.js', text: 'Put useWasp in a file that starts with "use client". For data-wasp attributes, call initWasp() once in a small client component in the root layout and return its stop function from useEffect.' },
  { title: 'Nuxt and Vue', text: 'Register the plugin once: app.use(WaspPlugin) in main.ts, or nuxtApp.vueApp.use(WaspPlugin) in a Nuxt plugin. Then use v-wasp anywhere.' },
  { title: 'Astro', text: 'Add data-wasp attributes to your markup and call initWasp() in a script tag of the layout. With view transitions, call it again on astro:page-load and stop the old one on astro:before-swap.' },
  { title: 'Accessibility', text: 'Do not make movement the only way to learn something, and give every hover effect an equal for keyboard focus. Do not flash anything more than three times a second. Keep loops that run beside text pausable.' },
]

/** What each part needs from the browser, and what happens where that is missing. Versions are the first with full support. */
export const compatibility: { part: string; chrome: string; safari: string; firefox: string; without: string }[] = [
  { part: 'Core, scroll triggers, gestures, physics, SVG', chrome: '94', safari: '16.4', firefox: '93', without: 'Nothing older is supported.' },
  { part: 'Blending colours while animating (color-mix)', chrome: '111', safari: '16.2', firefox: '113', without: 'The colour changes at the end of the animation.' },
  { part: 'Springs and custom curves in animateNative (linear())', chrome: '113', safari: '17.2', firefox: '112', without: 'A plain ease-out is used.' },
  { part: 'Snapping after a scroll (scrollend)', chrome: '114', safari: '26.2', firefox: '109', without: 'The page scrolls on without snapping.' },
  { part: 'Scroll animation in the browser itself (ViewTimeline)', chrome: '115', safari: '26', firefox: '159', without: 'onScroll does the same in script.' },
  { part: 'Page transitions (View Transitions)', chrome: '111', safari: '18', firefox: '144', without: 'The page changes without a transition.' },
  { part: 'Layout changes with flow (translate and scale)', chrome: '104', safari: '14.1', firefox: '72', without: 'The layout changes at once.' },
  { part: 'Splitting text in every language (Intl.Segmenter)', chrome: '87', safari: '14.1', firefox: '125', without: 'Letters are split by code point; joined scripts stay whole.' },
]
