import type { Control, PropDoc, Snippet } from '@/catalog/types'

const unsafeText = /[{}<>]|^\s|\s$|\n/
const unsafeAttribute = /["\\\n]/

/**
 * The JSX for the current playground values. A value is left out only when it equals the component's
 * own documented default; demo content and required props have none, so they are always written.
 */
export function toJsx(componentName: string, controls: Control[], values: Record<string, unknown>, props: PropDoc[], snippet: Snippet = {}): string {
  const attributes: string[] = snippet.attributes ? [snippet.attributes] : []
  let children = snippet.children ?? ''

  for (const control of controls) {
    if (control.demoOnly) continue
    const value = values[control.prop]
    const componentDefault = props.find((prop) => prop.name === control.prop)?.default?.replace(/^'|'$/g, '')
    if (String(value) === componentDefault) continue

    if (control.prop === 'children') {
      const text = String(value)
      children = unsafeText.test(text) ? `{${JSON.stringify(text)}}` : text
    } else if (typeof value === 'boolean') {
      attributes.push(value ? control.prop : `${control.prop}={false}`)
    } else if (typeof value === 'number') {
      attributes.push(`${control.prop}={${value}}`)
    } else {
      const text = String(value)
      attributes.push(unsafeAttribute.test(text) ? `${control.prop}={${JSON.stringify(text)}}` : `${control.prop}="${text}"`)
    }
  }

  const open = [componentName, ...attributes].join(' ')
  return children ? `<${open}>${children}</${componentName}>` : `<${open} />`
}
