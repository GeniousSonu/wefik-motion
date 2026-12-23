import { readFileSync, realpathSync, statSync } from 'node:fs'
import { extname, isAbsolute, relative, resolve, sep } from 'node:path'
import { McpServer } from '@modelcontextprotocol/server'
import { analyze, api as allApi, compatibility, eases, frameworks as allFrameworks, fromCopied, generate, guides, migrate, optimize, presetList, search, toCopied, validate, type Finding } from '@wefik/wasp/tools'
import * as z from 'zod/v4'
import { diff } from './diff.js'

export interface ServerOptions {
  /** The one folder that may be read. Without it no file can be, and code has to be passed as text. */
  root?: string
  /** The address of a site that hands out the engine's files. Answers then use the copied files and not the npm package. */
  copiedFrom?: string
}

const readable = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.vue', '.svelte', '.astro', '.html'])
const show = (findings: Finding[]) => (findings.length ? findings.map(({ level, line, text }) => `${level}, line ${line}: ${text}`).join('\n') : 'Nothing found.')

/** Turns a path into a real one, and refuses any that ends up outside the workspace, through ".." or a link. */
export function within(root: string, path: string): string {
  const home = realpathSync(root)
  const real = realpathSync(resolve(home, path))
  const way = relative(home, real)
  if (way.startsWith('..') || isAbsolute(way)) throw new Error('That path is outside the workspace.')
  if (way.split(sep).some((part) => part.startsWith('.') || part === 'node_modules')) throw new Error('Hidden folders and node_modules are not read.')
  return real
}

/**
 * Builds the server. It reads and proposes; it never writes a file or runs code. Changes come back as text and as a
 * diff, for the agent to apply with its own tools and its own approval step.
 */
export function createServer({ root, copiedFrom }: ServerOptions = {}): McpServer {
  // Without the package there is nothing for Vue and Svelte to import, and no inspector.
  const api = allApi.filter(({ from }) => !copiedFrom || !/\/(vue|svelte|inspector)$/.test(from))
  const frameworks = allFrameworks.filter((name) => !copiedFrom || (name !== 'vue' && name !== 'svelte')) as unknown as typeof allFrameworks
  const say = (value: string) =>
    copiedFrom
      ? toCopied(value.replace(/npm install @wefik\/wasp\b[^\n]*/g, `Copy the engine in with: npx shadcn@latest add ${copiedFrom}/r/use-wasp.json. Add wasp-scroll, wasp-text, wasp-presets and the other parts in the same way. Import from the files.`))
      : value
  const text = (value: string) => ({ content: [{ type: 'text' as const, text: say(value) }] })
  const json = (value: unknown) => text(JSON.stringify(value, null, 2))
  const server = new McpServer({ name: 'wasp', version: '0.1.0' }, { instructions: `WASP is ${copiedFrom ? `an animation engine copied into the project as files, from ${copiedFrom}` : 'the animation library @wefik/wasp'}. Search before writing code from memory, start from a preset when one fits, and run wasp_validate on what you write. This server never changes files: show the user the diff and apply it with your own tools.` })
  const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  const source = {
    code: z.string().max(400_000).optional().describe('The code itself.'),
    file: z.string().optional().describe('Or a file in the workspace, as a path from its root.'),
  }
  const read = ({ code, file }: { code?: string; file?: string }) => {
    if (code !== undefined) return { code: fromCopied(code), name: file ?? 'code' }
    if (!file) throw new Error('Give either code or file.')
    if (!root) throw new Error('This server was started without a workspace, so it cannot read files. Pass the code itself.')
    const path = within(root, file)
    if (!readable.has(extname(path))) throw new Error('Only script and markup files are read.')
    if (statSync(path).size > 400_000) throw new Error('That file is too large.')
    return { code: fromCopied(readFileSync(path, 'utf8')), name: file }
  }

  server.registerTool('wasp_search', { title: 'Search WASP', description: 'Find the WASP functions, presets and guides for what you want to do, in plain words such as "pin a section while scrolling".', inputSchema: z.object({ query: z.string().min(2), limit: z.number().int().min(1).max(20).default(6) }), annotations: readOnly }, async ({ query, limit }) => {
    const hits = search(query, limit).filter((hit) => !copiedFrom || !/@wefik\/wasp\/(vue|svelte|inspector)/.test(JSON.stringify(hit)))
    return hits.length ? json(hits) : text('Nothing found. Try other words, or read wasp://presets and wasp://api.')
  })

  server.registerTool('wasp_presets', { title: 'List presets', description: 'The thirty ready-made effects with what each does, when it starts, what markup it needs and its default options.', inputSchema: z.object({ group: z.enum([...new Set(presetList.map((preset) => preset.group))] as [string, ...string[]]).optional() }), annotations: readOnly }, async ({ group }) => json(presetList.filter((preset) => !group || preset.group === group)))

  server.registerTool('wasp_get_example', { title: 'Get an example', description: 'A checked example of one WASP function, such as onScroll or timeline.', inputSchema: z.object({ name: z.string() }), annotations: readOnly }, async ({ name }) => {
    const found = api.filter((entry) => entry.name.toLowerCase().split(', ').includes(name.toLowerCase()))
    return found.length ? text(found.map((entry) => `${entry.name}(${entry.takes}), from '${entry.from}'\n${entry.text}${entry.example ? `\n\n${entry.example}` : ''}`).join('\n\n')) : { ...text(`There is nothing called "${name}". There are: ${api.map((entry) => entry.name).join(', ')}.`), isError: true }
  })

  server.registerTool('wasp_generate', { title: 'Write code for a preset', description: 'Ready-to-paste code for a preset in the framework of your choice. Returns text and writes nothing.', inputSchema: z.object({ preset: z.string(), framework: z.enum(frameworks).default('react'), selector: z.string().optional(), options: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional().describe('duration, delay, ease, stagger, distance and so on, as wasp_presets lists them. Seconds, not milliseconds.') }), annotations: readOnly }, async (input) => {
    const { code, file, notes } = generate(input)
    const wrong = validate(code).filter(({ level }) => level === 'error')
    return text(`${notes.join('\n')}\n\nFor a file such as ${file}:\n\n${code}${wrong.length ? `\n\nCheck this first:\n${show(wrong)}` : ''}`)
  })

  server.registerTool('wasp_analyze', { title: 'Look at the project', description: 'What the workspace is built with, how it animates now, and what could be better. Reads source files only.', inputSchema: z.object({ folder: z.string().default('.').describe('A folder in the workspace.') }), annotations: readOnly }, async ({ folder }) => {
    if (!root) throw new Error('This server was started without a workspace. Start it with --root to use this tool.')
    // The full path stays here: it can hold a person's name.
    const { root: _path, ...found } = analyze(within(root, folder))
    return json({ ...found, findings: found.findings.slice(0, 100) })
  })

  server.registerTool('wasp_validate', { title: 'Check code', description: 'Finds mistakes in code that uses WASP: names that do not exist, milliseconds for seconds, missing cleanup, flashing. Run it on code before using it.', inputSchema: z.object(source), annotations: readOnly }, async (input) => text(show(validate(read(input).code))))

  server.registerTool('wasp_optimize', { title: 'Find slow spots', description: 'Points out animation code that makes the browser do more than it has to, and says what to use instead.', inputSchema: z.object(source), annotations: readOnly }, async (input) => text(show(optimize(read(input).code))))

  server.registerTool('wasp_migrate', { title: 'Carry GSAP or Lenis code over', description: 'Proposes a WASP version of GSAP or Lenis code as a diff, with a list of what needs a person to look at. Writes nothing.', inputSchema: z.object(source), annotations: readOnly }, async (input) => {
    const { code, name } = read(input)
    if (code.split('\n').length > 5000) throw new Error('Pass at most 5000 lines at a time.')
    const made = migrate(code)
    if (!made.changed.length) return text('No GSAP or Lenis code was found that can be carried over.')
    return text(`Carried over: ${made.changed.join(', ')}\n${made.left.length ? `\nTo look at by hand:\n${made.left.map((line) => `- ${line}`).join('\n')}\n` : ''}\nProposed change:\n\n${diff(code, made.code, name)}`)
  })

  const page = (name: string, title: string, description: string, body: () => string) => server.registerResource(name, `wasp://${name}`, { title, description, mimeType: 'text/markdown' }, async (uri) => ({ contents: [{ uri: uri.href, mimeType: 'text/markdown', text: say(body()) }] }))
  const guide = (...titles: string[]) => guides.filter(({ title }) => titles.includes(title)).map(({ title, text }) => `## ${title}\n\n${text}`).join('\n\n')
  page('api', 'API reference', 'Every function, where it comes from and what it does.', () => `# WASP API\n\n${api.map((entry) => `## ${entry.name}\n\n\`${entry.from}\`, takes ${entry.takes || 'nothing'}\n\n${entry.text}${entry.example ? `\n\n\`\`\`js\n${entry.example}\n\`\`\`` : ''}`).join('\n\n')}`)
  page('presets', 'Presets', 'The thirty presets and their options.', () => `# WASP presets\n\n${presetList.map((preset) => `## ${preset.name}\n\n${preset.text} Starts on: ${preset.on}.${preset.needs ? ` Needs: ${preset.needs}` : ''}\n\nOptions: ${preset.uses.join(', ')}. Defaults: ${JSON.stringify(preset.defaults)}`).join('\n\n')}`)
  page('easing', 'Easing', 'The easing names and signature movements.', () => `# Easing\n\nNames: ${eases.join(', ')}. Also spring({ stiffness, damping, mass, velocity }), cubicBezier(a, b, c, d), steps(n) and any function from 0..1 to 0..1.\n\n${api.filter(({ name }) => name === 'motion' || name === 'durations').map((entry) => `## ${entry.name}\n\n${entry.text} (${entry.takes})`).join('\n\n')}`)
  page('frameworks', 'Frameworks', 'Setup in Next.js, Vue, Nuxt and Astro.', () => `# Frameworks\n\n${guide('Install', 'Server rendering', 'Next.js', 'Nuxt and Vue', 'Astro', 'Cleaning up')}\n\n${frameworks.map((framework) => `## A preset in ${framework}\n\n\`\`\`\n${generate({ preset: 'rise-up', framework }).code}\n\`\`\``).join('\n\n')}`)
  page('compatibility', 'Browser support', 'The first browser version for each part, and what happens without it.', () => `# Browser support\n\n| Part | Chrome and Edge | Safari | Firefox | Without it |\n| --- | --- | --- | --- | --- |\n${compatibility.map((row) => `| ${row.part} | ${row.chrome} | ${row.safari} | ${row.firefox} | ${row.without} |`).join('\n')}`)
  page('examples', 'Examples', 'A short example for each function, checked by the test suite.', () => `# Examples\n\n${api.filter((entry) => entry.example).map((entry) => `## ${entry.name}\n\n\`\`\`js\n${entry.example}\n\`\`\``).join('\n\n')}`)
  page('performance', 'Performance', 'What keeps movement smooth.', () => `# Performance\n\n${guide('Performance')}`)
  page('accessibility', 'Accessibility', 'Reduced motion and movement that leaves nobody out.', () => `# Accessibility\n\n${guide('Reduced motion', 'Accessibility')}`)

  const closing = 'Look things up with wasp_search and wasp_get_example, check the result with wasp_validate and wasp_optimize, and show the change before writing it.'
  const prompt = <Args extends Record<string, string | undefined>>(name: string, title: string, description: string, argsSchema: z.ZodType<Args, Args>, body: (args: Args) => string) => server.registerPrompt(name, { title, description, argsSchema }, (args) => ({ messages: [{ role: 'user' as const, content: { type: 'text' as const, text: `${body(args)}\n\n${closing}` } }] }))
  prompt('premium_hero', 'Animate a hero', 'An opening sequence for the top of a page.', z.object({ about: z.string().describe('What the page is for.') }), ({ about }) => `Animate the hero of a page about: ${about}. Use one timeline with labels, at most 1.6 seconds from first to last. Bring the heading in by lines with splitText, then the rest in reading order. One thing leads and the others follow. The heading must be readable without script and with reduced motion.`)
  prompt('scroll_story', 'Tell a story by scrolling', 'A pinned, scrubbed sequence.', z.object({ steps: z.string().describe('The steps, in order.') }), ({ steps }) => `Build a section that tells this by scrolling: ${steps}. Pin it with onScroll and scrub one timeline with a label for each step. Keep native scrolling. On narrow screens and with reduced motion show the steps one under another, without the pin.`)
  prompt('page_transitions', 'Add page transitions', 'A transition between pages that never blocks navigation.', z.object({ framework: z.string() }), ({ framework }) => `Add page transitions to this ${framework} project with pageTransition. Pick one look for the whole site, at most 0.6 seconds. Going back should run the other way. Where the browser has no support the page must just change. Move focus to the new page's heading.`)
  prompt('optimise_animations', 'Make animations smoother', 'Find and fix slow animation code.', z.object({ folder: z.string().optional() }), ({ folder }) => `Run wasp_analyze${folder ? ` on ${folder}` : ''}, then wasp_optimize on the files it names. Fix what animates layout first, then loops that could run in the browser with animateNative, then many small calls that could be one with a stagger. Say what each change saves, and claim no numbers you have not measured.`)
  prompt('convert_gsap', 'Move from GSAP to WASP', 'Carry a file over and check it.', z.object({ file: z.string() }), ({ file }) => `Convert ${file} from GSAP to WASP. Start with wasp_migrate, then go through everything it lists as left over. Keep timings and order as they were. If something has no equal in WASP, say so and leave it in GSAP.`)
  prompt('fix_animation', 'Fix a broken animation', 'Find the cause before changing anything.', z.object({ problem: z.string() }), ({ problem }) => `An animation does not work as it should: ${problem}. Run wasp_validate on the file first. Then check in this order: does the element exist when the code runs, is a class or stylesheet setting the same property, is a second animation working on it, is reduced motion on, is a scroll trigger measured before its images load. Name the cause before you propose a fix.`)
  prompt('reduced_motion', 'Respect reduced motion', 'Check a project for people who ask for less movement.', z.object({ folder: z.string().optional() }), ({ folder }) => `Check ${folder ?? 'the project'} for people who ask for reduced motion. WASP follows the setting by itself, so look for what goes around it: CSS animations and transitions, autoplaying video, essential: true, frame loops of its own. Nothing may stay hidden because its animation did not run. Add a switch with configure({ motion: "off" }) where the site has settings.`)
  return server
}
