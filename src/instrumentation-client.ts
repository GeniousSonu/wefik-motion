/** Next.js calls this whenever a page change begins, whatever started it. The line at the top of the page listens. */
export function onRouterTransitionStart(url: string) {
  window.dispatchEvent(new CustomEvent('wefik:leaving', { detail: url }))
}
