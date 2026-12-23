import { onBeforeUnmount, onMounted, ref, watch, type Directive, type Plugin, type Ref, type WatchSource } from 'vue'
import { scope, type Scope } from '@/lib/wefik/wasp'
import { play, type PresetName, type PresetOptions } from '@/lib/wefik/wasp-presets'

/**
 * Runs WASP code for one component. Put the returned ref on the outer element: selectors look only within it, and
 * everything is stopped and put back when the component leaves or one of `sources` changes.
 */
export function useWasp<Root extends Element = HTMLElement>(setup: (root: Root) => void | (() => void), sources: WatchSource[] = []): Ref<Root | null> {
  const root = ref(null) as Ref<Root | null>
  let live: Scope | null = null
  const start = () => {
    live?.revert()
    const element = root.value
    live = element ? scope(() => setup(element), element) : null
  }
  onMounted(start)
  if (sources.length) watch(sources, start, { flush: 'post' })
  onBeforeUnmount(() => live?.revert())
  return root
}

type Binding = PresetName | ({ preset: PresetName } & PresetOptions)
const running = new WeakMap<Element, Scope>()
const start = (element: Element, value: Binding) => {
  running.get(element)?.revert()
  const { preset, ...options } = typeof value === 'string' ? { preset: value } : value
  running.set(element, play(element, preset, options))
}

/** v-wasp="'rise-up'" or v-wasp="{ preset: 'rise-up', duration: 0.8 }" */
export const vWasp: Directive<HTMLElement, Binding> = {
  mounted: (element, { value }) => start(element, value),
  updated: (element, { value, oldValue }) => {
    if (JSON.stringify(value) !== JSON.stringify(oldValue)) start(element, value)
  },
  beforeUnmount: (element) => running.get(element)?.revert(),
  // Rendered on the server as it is: effects start in the browser.
  getSSRProps: () => ({}),
}

/** app.use(WaspPlugin) makes v-wasp available everywhere. */
export const WaspPlugin: Plugin = { install: (app) => void app.directive('wasp', vWasp) }
