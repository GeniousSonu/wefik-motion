'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { CopyButton } from '@/components/docs/CopyButton'
import { Choice, Slider } from '@/components/tools/ui'
import { forCopiedFiles, onNpm } from '@/lib/wasp-package'
import { entrances, eases, type EntranceName } from '@/lib/wefik/wasp'
import { presets, type PresetGroup, type PresetName, type PresetOptions } from '@/lib/wefik/wasp-presets'
import { optimize, validate } from '@/wasp-tools/check'
import { generate, type Framework } from '@/wasp-tools/generate'
import { directions, fromQuery, ranges, toQuery, type Chosen, type Creation, type StudioStep } from '@/wasp-tools/link'
import { Frame, type FrameSettings } from './Frame'
import { sampleFor } from './samples'

const button = 'h-9 rounded-lg border border-border bg-surface px-3 text-sm transition-colors hover:border-muted aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-bg'
const field = 'h-9 w-full rounded-md border border-border bg-bg px-2 text-base md:text-sm'
const panel = 'space-y-4 rounded-xl border border-border bg-surface p-4'
const names = Object.keys(presets) as PresetName[]
const groups = [...new Set(names.map((name) => presets[name].group))] as PresetGroup[]
const modes = ['Presets', 'Timeline', 'Editor'] as const
const codeNames: Record<Framework, string> = { html: 'HTML', js: 'TypeScript', react: 'React', next: 'Next.js', vue: 'Vue', svelte: 'Svelte', astro: 'Astro' }

interface Bench {
  settings: FrameSettings
  setSettings: (settings: FrameSettings) => void
  /** What the address asked for. */
  start?: Creation | null
}

function FrameBar({ settings, onChange, onReplay, share }: { settings: FrameSettings; onChange: (settings: FrameSettings) => void; onReplay: () => void; share?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={onReplay} className={button}>
        Play again
      </button>
      {(['Desktop', 'Phone'] as const).map((screen) => (
        <button key={screen} type="button" aria-pressed={settings.screen === screen} onClick={() => onChange({ ...settings, screen })} className={button}>
          {screen}
        </button>
      ))}
      <button type="button" aria-pressed={settings.inspector} onClick={() => onChange({ ...settings, inspector: !settings.inspector })} className={button}>
        Inspector
      </button>
      <button type="button" aria-pressed={settings.always} onClick={() => onChange({ ...settings, always: !settings.always })} className={button} title="Plays here even if your system asks for less motion. Your own site still follows it.">
        Ignore reduced motion
      </button>
      {share && <ShareLink />}
    </div>
  )
}

function Code({ title, code }: { title: string; code: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-code">
      <div className="flex items-center justify-between border-b border-border px-4 py-2 text-sm">
        <span className="font-mono text-xs text-muted">{title}</span>
        <CopyButton text={code} label={`Copy ${title}`} />
      </div>
      <pre tabIndex={0} aria-label={title} className="max-h-96 overflow-auto p-4 font-mono text-[13px] leading-6">
        <code>{code}</code>
      </pre>
    </div>
  )
}

/** Runs in the frame. It plays the preset as the page would, says where the playhead is, the end included, and lets go of it when told to. */
const benchScript = `const element = document.querySelector('[data-wasp]');
const live = wasp.play(element, element.dataset.wasp, wasp.readOptions(element));
const line = () => live.motions.at(-1);
let was = false;
wasp.onFrame(() => { const on = Boolean(line()?.playing); if (on || was) parent.postMessage({ waspProgress: line().progress() }, '*'); was = on });
addEventListener('message', ({ source, data }) => { if (source === parent && typeof data?.waspProgress === 'number') { was = false; line()?.pause().progress(data.waspProgress) } })`

const curves = Object.keys(eases)

/** A named curve, or a spring with its two numbers. */
function EaseField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [, stiffness, damping] = /^spring\((\d+), (\d+)\)$/.exec(value) ?? []
  return (
    <div className="space-y-3">
      <label className="block space-y-1.5 text-sm">
        <span>Ease</span>
        <select value={stiffness ? 'spring' : value} onChange={(event) => onChange(event.target.value === 'spring' ? 'spring(170, 18)' : event.target.value)} className={field}>
          <option value="">As designed</option>
          <option value="spring">spring, with settings</option>
          {curves.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      {stiffness && (
        <>
          <Slider label="Stiffness" min={20} max={600} step={10} value={Number(stiffness)} onChange={(next) => onChange(`spring(${next}, ${damping})`)} />
          <Slider label="Damping" min={2} max={60} value={Number(damping)} onChange={(next) => onChange(`spring(${stiffness}, ${next})`)} />
        </>
      )}
    </div>
  )
}

/** Keeps the address in step with what is on the bench, so it can be sent to somebody. Nothing is added to the history. */
function useAddress(query: string) {
  useEffect(() => {
    const timer = setTimeout(() => history.replaceState(history.state, '', `${location.pathname}${query && `?${query}`}`), 200)
    return () => clearTimeout(timer)
  }, [query])
}
const ShareLink = () => <CopyButton text={() => location.href} label="Copy a link to this" hint="Copy a link to this" icon="link" className="size-9" />

/** The bench for one preset. With `only` it stays on that preset, as on its own page. */
export function PresetStudio({ settings, setSettings, start, only }: Bench & { only?: PresetName }) {
  const [name, setName] = useState<PresetName>(only ?? (start?.mode === 'Presets' ? start.preset : 'rise-up'))
  const [options, setOptions] = useState<Chosen>(start?.mode === 'Presets' ? start.options : {})
  const [framework, setFramework] = useState<Framework>('react')
  const [source, setSource] = useState<'Copied files' | 'Package'>(onNpm ? 'Package' : 'Copied files')
  const [run, setRun] = useState(0)
  const preset = presets[name]
  const frame = useRef<HTMLIFrameElement | null>(null)
  const head = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const listen = ({ source, data }: MessageEvent) => {
      if (frame.current && source === frame.current.contentWindow && typeof data?.waspProgress === 'number' && head.current) head.current.value = String(data.waspProgress)
    }
    addEventListener('message', listen)
    return () => removeEventListener('message', listen)
  }, [])
  const uses = preset.uses as readonly (keyof PresetOptions)[]
  const defaults: PresetOptions = { delay: 0, stagger: 0, intensity: 1, direction: 'up', duration: 0.8, ...preset.defaults }
  const sample = sampleFor(name)
  const changed = Object.values(options).some((value) => value !== undefined)
  useAddress(changed || (!only && name !== 'rise-up') ? toQuery({ mode: 'Presets', preset: name, options }) : '')
  const attributes = [
    `data-wasp="${name}"`,
    ...Object.entries(options)
      .filter(([, value]) => value !== undefined && value !== '' && value !== false)
      .map(([key, value]) => (value === true ? `data-wasp-${key}` : `data-wasp-${key}="${value}"`)),
  ].join(' ')
  const canCopy = ['js', 'react', 'next'].includes(framework)
  const made = generate({ preset: name, framework, options, selector: '.card' })
  const set = (next: Partial<Chosen>) => setOptions((current) => ({ ...current, ...next }))
  const choose = (next: PresetName) => {
    setName(next)
    setOptions({})
  }
  return (
    <div className={`grid gap-6 ${only ? 'lg:grid-cols-[minmax(0,1fr)_18rem]' : 'lg:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,1fr)_18rem]'}`}>
      {!only && (
        <>
          <label className="space-y-1.5 text-sm lg:hidden">
            <span>Preset</span>
            <select value={name} onChange={(event) => choose(event.target.value as PresetName)} className={field}>
              {groups.map((group) => (
                <optgroup key={group} label={group}>
                  {names
                    .filter((each) => presets[each].group === group)
                    .map((each) => (
                      <option key={each} value={each}>
                        {presets[each].title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          <nav aria-label="Presets" className="hidden max-h-[46rem] space-y-4 overflow-y-auto pr-2 lg:block">
            {groups.map((group) => (
              <div key={group}>
                <p className="px-2 pb-1 text-xs text-muted">{group}</p>
                {names
                  .filter((each) => presets[each].group === group)
                  .map((each) => (
                    <button key={each} type="button" aria-pressed={each === name} onClick={() => choose(each)} className="block w-full rounded-md px-2 py-1.5 text-left text-sm text-muted transition-colors hover:text-fg aria-pressed:bg-raised aria-pressed:text-fg">
                      {presets[each].title}
                    </button>
                  ))}
              </div>
            ))}
          </nav>
        </>
      )}
      <div className="min-w-0 space-y-4">
        {!only && (
          <div>
            <h2 className="text-lg font-medium">{preset.title}</h2>
            <p className="text-sm text-muted">
              {preset.text}
              {'needs' in preset && preset.needs ? ` Needs: ${preset.needs}` : ''}
            </p>
          </div>
        )}
        <Frame key={name} body={sample.html.replace('@', attributes)} scrolls={sample.scrolls} settings={settings} run={run} script={benchScript} onReady={(element) => void (frame.current = element)} />
        {preset.on === 'view' && (
          <label className="flex items-center gap-3 text-sm">
            <span>Playhead</span>
            <input ref={head} type="range" min={0} max={1} step={0.001} defaultValue={0} onChange={(event) => frame.current?.contentWindow?.postMessage({ waspProgress: Number(event.target.value) }, '*')} className="h-6 w-full cursor-ew-resize" />
          </label>
        )}
        <FrameBar settings={settings} onChange={setSettings} onReplay={() => setRun((current) => current + 1)} share />
      </div>
      <div className={`space-y-4 lg:col-start-2 ${only ? '' : 'xl:col-start-3'}`}>
        <form aria-label="Settings" onSubmit={(event) => event.preventDefault()} className={panel}>
          {(Object.keys(ranges) as (keyof typeof ranges)[])
            .filter((key) => uses.includes(key))
            .map((key) => {
              const [label, min, max, step, unit] = ranges[key]
              return <Slider key={key} label={label} min={min} max={max} step={step} unit={unit} value={options[key] ?? defaults[key] ?? 0} onChange={(value) => set({ [key]: value })} />
            })}
          {uses.includes('direction') && <Choice label="Direction" value={options.direction ?? defaults.direction!} options={directions} onChange={(direction) => set({ direction })} />}
          {uses.includes('ease') && <EaseField value={options.ease ?? ''} onChange={(ease) => set({ ease: ease || undefined })} />}
          {uses.includes('replay') && (
            <label className="flex min-h-9 items-center gap-2 text-sm">
              <input type="checkbox" checked={options.replay ?? false} onChange={(event) => set({ replay: event.target.checked || undefined })} className="size-5" />
              Play every time it is seen
            </label>
          )}
          {!uses.length && <p className="text-sm text-muted">This one follows the scrollbar and has nothing to set.</p>}
          {Object.keys(options).length > 0 && (
            <button type="button" onClick={() => setOptions({})} className={button}>
              Reset
            </button>
          )}
        </form>
      </div>
      <div className={`min-w-0 space-y-3 ${only ? 'lg:col-span-2' : 'lg:col-start-2 xl:col-span-2'}`}>
        <Choice label="Code for" value={codeNames[framework]} options={Object.values(codeNames)} onChange={(label) => setFramework((Object.keys(codeNames) as Framework[]).find((key) => codeNames[key] === label)!)} />
        {canCopy && <Choice label="Import from" value={source} options={['Copied files', 'Package']} onChange={setSource} />}
        <Code title={framework === 'js' ? 'main.ts' : made.file} code={canCopy && source === 'Copied files' ? forCopiedFiles(made.code) : made.code} />
        {canCopy && source === 'Copied files' ? (
          <p className="text-sm text-muted">Needs {framework === 'js' ? 'wasp-presets' : 'use-wasp and wasp-presets'} from the registry. The WASP page shows the command.</p>
        ) : (
          !onNpm && <p className="text-sm text-muted">This needs the package, which is not on npm yet. HTML, React and Next.js can use the copied files today.</p>
        )}
      </div>
    </div>
  )
}

type Step = StudioStep
const labels: Record<string, string> = { img: 'Picture', h1: 'Heading', p: 'Text', button: 'Button' }
const firstSteps: Step[] = [
  { target: 'img', look: 'unveil', at: 0, duration: 1.1 },
  { target: 'h1', look: 'rise', at: 0.35, duration: 0.8 },
  { target: 'p', look: 'fade', at: 0.7, duration: 0.7 },
  { target: 'button', look: 'zoom', at: 0.95, duration: 0.6 },
]
const scene = `<main style="display:grid;gap:20px;justify-items:start;width:min(30rem,86vw)">
  <img class="photo" style="width:100%;aspect-ratio:21/9" src="/images/landscapes/rolling-meadows.webp" alt="">
  <h1>The long way home</h1>
  <p>Eleven miles, two pubs and a ford.</p>
  <button class="button">See the walk</button>
</main>`
const entranceNames = Object.keys(entrances) as EntranceName[]
const written = (value: unknown) =>
  JSON.stringify(value)
    .replace(/"/g, "'")
    .replace(/'(\w+)':/g, '$1: ')
    .replace(/,(?! )/g, ', ')
const timelineCode = (steps: Step[]) => `timeline()\n${steps.map(({ target, look, at, duration }) => `  .to('${target}', ${written(entrances[look])}, { duration: ${duration}, at: ${at} })`).join('\n')}`

function TimelineStudio({ settings, setSettings, start }: Bench) {
  const [steps, setSteps] = useState(start?.mode === 'Timeline' ? start.steps : firstSteps)
  useAddress(toQuery({ mode: 'Timeline', steps }))
  const [run, setRun] = useState(0)
  const [picked, setPicked] = useState(1)
  const frame = useRef<HTMLIFrameElement | null>(null)
  const head = useRef<HTMLInputElement>(null)
  const needle = useRef<HTMLSpanElement>(null)
  const total = Math.max(...steps.map(({ at, duration }) => at + duration))
  const code = timelineCode(steps)
  const script = `const line = wasp.${code};
line.pause();
const tell = () => parent.postMessage({ waspTime: line.time }, '*');
wasp.onFrame(tell);
addEventListener('message', ({ source, data }) => { if (source === parent && typeof data?.waspSeek === 'number') line.pause().seek(data.waspSeek) });
line.restart()`
  useEffect(() => {
    const listen = ({ source, data }: MessageEvent) => {
      if (!frame.current || source !== frame.current.contentWindow || typeof data?.waspTime !== 'number') return
      if (needle.current) needle.current.style.left = `${Math.min(data.waspTime / total, 1) * 100}%`
      if (head.current && document.activeElement !== head.current) head.current.value = String(data.waspTime)
    }
    addEventListener('message', listen)
    return () => removeEventListener('message', listen)
  }, [total])
  const step = steps[picked]
  // The length of the whole is held while a track is dragged, or the ground would move under the finger.
  const held = useRef<{ x: number; at: number; perPixel: number; index: number } | null>(null)
  const [frozen, setFrozen] = useState<number | null>(null)
  const span = frozen ?? total
  const grab = (event: React.PointerEvent<HTMLElement>, index: number) => {
    setPicked(index)
    held.current = { x: event.clientX, at: steps[index].at, perPixel: total / event.currentTarget.parentElement!.clientWidth, index }
    setFrozen(total)
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const pull = (event: React.PointerEvent) => {
    const grip = held.current
    if (!grip) return
    const at = Math.round(Math.min(Math.max(grip.at + (event.clientX - grip.x) * grip.perPixel, 0), 3) * 20) / 20
    setSteps((all) => all.map((each, index) => (index === grip.index ? { ...each, at } : each)))
  }
  const release = () => {
    held.current = null
    setFrozen(null)
  }
  const change = (next: Partial<Step>) => setSteps((all) => all.map((each, index) => (index === picked ? { ...each, ...next } : each)))
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="min-w-0 space-y-4">
        <Frame body={scene} script={script} settings={settings} run={run} onReady={(element) => void (frame.current = element)} />
        <FrameBar settings={settings} onChange={setSettings} onReplay={() => setRun((current) => current + 1)} share />
        <div className="space-y-2 rounded-xl border border-border bg-surface p-4">
          <div className="relative ml-20 space-y-1.5">
            {steps.map(({ target, at, duration }, index) => (
              <div key={target} className="relative h-8 rounded-md bg-raised">
                <span className="absolute top-1.5 -left-20 text-sm text-muted">{labels[target]}</span>
                <button
                  type="button"
                  aria-pressed={index === picked}
                  aria-label={`${labels[target]}: starts at ${at} seconds, lasts ${duration}`}
                  onClick={() => setPicked(index)}
                  onPointerDown={(event) => grab(event, index)}
                  onPointerMove={pull}
                  onPointerUp={release}
                  onPointerCancel={release}
                  onKeyDown={(event) => {
                    const by = event.key === 'ArrowLeft' ? -0.05 : event.key === 'ArrowRight' ? 0.05 : 0
                    if (!by) return
                    event.preventDefault()
                    setPicked(index)
                    setSteps((all) => all.map((each, place) => (place === index ? { ...each, at: Math.round(Math.min(Math.max(each.at + by, 0), 3) * 20) / 20 } : each)))
                  }}
                  className="absolute inset-y-0 cursor-ew-resize touch-pan-y rounded-md bg-fg/25 transition-[background-color] aria-pressed:bg-accent"
                  style={{ left: `${(at / span) * 100}%`, width: `${(duration / span) * 100}%` }}
                />
              </div>
            ))}
            <span ref={needle} aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-px bg-fg" />
          </div>
          <label className="flex items-center gap-3 text-sm">
            <span className="w-17 shrink-0">Playhead</span>
            <input ref={head} type="range" min={0} max={total} step={0.01} defaultValue={0} onChange={(event) => frame.current?.contentWindow?.postMessage({ waspSeek: Number(event.target.value) }, '*')} onPointerUp={(event) => event.currentTarget.blur()} className="h-6 w-full cursor-ew-resize" />
          </label>
        </div>
        <Code title="hero.ts" code={`import { timeline } from '@wefik/wasp'\n\n${code}`} />
      </div>
      <form aria-label="Step settings" onSubmit={(event) => event.preventDefault()} className={`${panel} self-start`}>
        <Choice label="Step" value={labels[step.target]} options={steps.map(({ target }) => labels[target])} onChange={(label) => setPicked(steps.findIndex(({ target }) => labels[target] === label))} />
        <label className="block space-y-1.5 text-sm">
          <span>Entrance</span>
          <select value={step.look} onChange={(event) => change({ look: event.target.value as EntranceName })} className={field}>
            {entranceNames.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <Slider label="Starts at" min={0} max={3} step={0.05} unit=" s" value={step.at} onChange={(at) => change({ at })} />
        <Slider label="Lasts" min={0.1} max={3} step={0.05} unit=" s" value={step.duration} onChange={(duration) => change({ duration })} />
        <p className="text-sm text-muted">The whole sequence takes {Number(total.toFixed(2))} seconds.</p>
      </form>
    </div>
  )
}

const firstDraft = `<h1 data-wasp="line-reveal">Write something here.</h1>

<script type="module">
  // Everything WASP exports is on "wasp".
  wasp.animate('h1', { color: ['#65a30d', null] }, { duration: 2 })
</script>`

function Editor({ settings, setSettings }: Bench) {
  const [draft, setDraft] = useState(firstDraft)
  const [shown, setShown] = useState(firstDraft)
  const [run, setRun] = useState(0)
  useEffect(() => {
    const timer = setTimeout(() => setShown(draft), 500)
    return () => clearTimeout(timer)
  }, [draft])
  const findings = useMemo(() => [...validate(shown), ...optimize(shown)], [shown])
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="min-w-0 space-y-3">
        <label className="block space-y-1.5 text-sm">
          <span>HTML and script</span>
          <textarea value={draft} onChange={(event) => setDraft(event.target.value)} spellCheck={false} autoCapitalize="off" autoComplete="off" className="h-[26rem] w-full resize-y rounded-xl border border-border bg-code p-4 font-mono text-base leading-6 sm:h-[32rem] md:text-[13px]" />
        </label>
        <p className="text-sm text-muted">It runs in a frame that has no access to this page or your account anywhere. Nothing you write is sent.</p>
      </div>
      <div className="min-w-0 space-y-4 lg:pt-6.5">
        <Frame body={shown} settings={settings} run={run} />
        <FrameBar settings={settings} onChange={setSettings} onReplay={() => setRun((current) => current + 1)} />
        <div aria-live="polite" className="space-y-1.5 text-sm">
          {findings.length ? (
            findings.map(({ level, line, text }) => (
              <p key={`${line}${text}`} className="rounded-md border border-border bg-surface px-3 py-2">
                <span className={level === 'error' ? 'font-medium text-red-700 dark:text-red-400' : 'font-medium'}>
                  Line {line}, {level}:
                </span>{' '}
                {text}
              </p>
            ))
          ) : (
            <p className="text-muted">No mistakes found.</p>
          )}
        </div>
      </div>
    </div>
  )
}

const still: FrameSettings = { screen: 'Desktop', always: false, inspector: false }

/** Reads the address once the page is in the browser. Until then the server's version stands, which knows nothing of it. */
function useStart() {
  const [start, setStart] = useState<Creation | null>(null)
  useEffect(() => {
    const asked = fromQuery(location.search)
    if (asked) queueMicrotask(() => setStart(asked))
  }, [])
  return start
}

/** The bench on a preset's own page. */
export function PresetBench({ name }: { name: PresetName }) {
  const start = useStart()
  const [settings, setSettings] = useState(still)
  const own = start?.mode === 'Presets' && start.preset === name ? start : null
  return <PresetStudio key={own ? 'asked' : 'plain'} only={name} start={own} settings={settings} setSettings={setSettings} />
}

export function Studio() {
  const start = useStart()
  const [picked, setPicked] = useState<(typeof modes)[number] | null>(null)
  const [settings, setSettings] = useState(still)
  const mode = picked ?? start?.mode ?? 'Presets'
  const View = mode === 'Presets' ? PresetStudio : mode === 'Timeline' ? TimelineStudio : Editor
  return (
    <div className="space-y-6">
      <div role="group" aria-label="What to make" className="flex gap-2">
        {modes.map((each) => (
          <button key={each} type="button" aria-pressed={each === mode} onClick={() => setPicked(each)} className={button}>
            {each}
          </button>
        ))}
      </div>
      <View key={start ? 'asked' : 'plain'} settings={settings} setSettings={setSettings} start={start} />
    </div>
  )
}
