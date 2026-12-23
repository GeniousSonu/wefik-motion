/** What a component is drawn or moved with. Apart from tech.ts, which reads files and so stays on the server. */
export const techNames = ['WASP', 'CSS', 'Canvas', 'WebGL', 'Motion'] as const
export type Tech = (typeof techNames)[number]

export const techText: Record<Tech, string> = {
  WASP: 'Moves with WASP, our own engine',
  CSS: 'React and CSS only',
  Canvas: 'Draws on a 2D canvas',
  WebGL: 'Draws with a shader',
  Motion: 'Uses the Motion package',
}
