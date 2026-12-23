export interface ToolMeta {
  name: string
  title: string
  /** The page title in search results. */
  heading: string
  description: string
  tags: string[]
  /** Short passages under the tool: how to use what it makes, and why it works. */
  notes: { title: string; text: string }[]
}

/** The tools under /tools. Each runs in the browser and makes something to paste. */
export const tools: ToolMeta[] = [
  {
    name: 'easing-editor',
    title: 'Easing editor',
    heading: 'Easing editor: cubic-bezier, springs and CSS linear()',
    description: 'Shape a curve or tune a spring, watch it move, and copy it as CSS or WASP code.',
    tags: ['cubic-bezier generator', 'spring', 'linear()', 'timing function', 'animation curve'],
    notes: [
      { title: 'Curve or spring', text: 'A cubic-bezier has a fixed length and lands exactly when you say, which suits interface changes that must stay in step with each other. A spring takes its length from stiffness, damping and mass, and can overshoot. Use one where something is thrown, dropped or let go.' },
      { title: 'Springs in plain CSS', text: 'CSS has no spring keyword, but linear() takes a list of points and joins them up. This tool samples the spring at 40 points, which is close enough that the eye cannot tell. It works in every current browser. Set the duration the tool gives you, because the curve was sampled over that time.' },
      { title: 'Good starting points', text: 'Things arriving should slow down at the end, things leaving should speed up, and things moving from place to place can do both. Keep small changes between 150 and 250 milliseconds. Long durations feel polished the first time and slow by the tenth.' },
    ],
  },
  {
    name: 'gradient-maker',
    title: 'Gradient maker',
    heading: 'CSS gradient maker with OKLCH blending',
    description: 'Mix linear, radial and conic gradients without the grey middle, and copy the CSS.',
    tags: ['css gradient generator', 'oklch', 'linear-gradient', 'radial-gradient', 'conic-gradient'],
    notes: [
      { title: 'Why some gradients go grey', text: 'By default CSS mixes red, green and blue separately. Blue to yellow then passes through grey, because halfway between them all three are equal. Mixing in OKLCH walks around the colour wheel, so the middle stays as vivid as the ends. OKLAB takes the straight road, but in a space that matches how bright colours look.' },
      { title: 'Using the result', text: 'The copied value goes in background or background-image. Browsers from before 2023 do not know "in oklch" and drop the whole line, so the tool writes a plain version first. The later line wins wherever it is understood.' },
      { title: 'Banding', text: 'Long, dark gradients can show steps on cheap screens. A little noise on top hides them. The Soft Gradient background in the library does this for you.' },
    ],
  },
  {
    name: 'shadow-maker',
    title: 'Shadow maker',
    heading: 'Layered box-shadow maker',
    description: 'Build soft, realistic shadows from several layers, all lit from one place.',
    tags: ['box-shadow generator', 'smooth shadow', 'elevation', 'css shadow'],
    notes: [
      { title: 'Why several layers', text: 'A real shadow is dark and sharp where an object touches the surface, and wide and faint further away. One box-shadow can only be one of those. Stacking four to six, each about twice as far and as soft as the last, gets both.' },
      { title: 'One light for the page', text: 'Shadows look wrong when they disagree. Choose an angle once and keep it for every card, menu and dialog, and change only the height. Something higher throws a longer, softer and paler shadow.' },
      { title: 'Dark themes', text: 'A shadow hardly shows on a near-black page. Raise things there with a lighter surface and a thin border, and keep the shadow for what floats over other content.' },
    ],
  },
  {
    name: 'fluid-type',
    title: 'Fluid type calculator',
    heading: 'Fluid type calculator: CSS clamp() for text and spacing',
    description: 'Set a size for phones and one for desktops, and get the clamp() that joins them.',
    tags: ['clamp calculator', 'responsive font size', 'fluid typography', 'type scale'],
    notes: [
      { title: 'What clamp() does here', text: 'The middle value grows with the window, while the first and last stop it going too far. The line is worked out so that it meets your small size at your small width and your large size at your large one, exactly.' },
      { title: 'Why it includes rem', text: 'A size made only of vw ignores the reader’s own text size and barely moves when they zoom, which fails WCAG 1.4.4. Keeping part of the value in rem fixes that. Stay below about two and a half times between the smallest and largest size, and zoom to 200% to check.' },
      { title: 'More than text', text: 'The same sum suits padding, gaps and corner radius. Spacing that shrinks along with the headline keeps its proportions, and often saves a breakpoint.' },
    ],
  },
  {
    name: 'contrast-checker',
    title: 'Contrast checker',
    heading: 'Colour contrast checker for WCAG 2.2',
    description: 'Check text against its background, and get the nearest colour that passes.',
    tags: ['wcag contrast', 'accessible colours', 'aa', 'aaa', 'a11y'],
    notes: [
      { title: 'The numbers to meet', text: 'Body text needs 4.5 to 1. Large text, from 24 pixels or from 18.66 pixels in bold, needs 3 to 1, and so do icons and the borders of inputs. AAA asks for 7 to 1 and 4.5 to 1. Logos and disabled controls are let off.' },
      { title: 'How the fix is found', text: 'The tool keeps the hue and strength of your colour and moves only its lightness, in OKLCH, until the ratio is met. The suggestion still looks like your brand, only a little deeper or paler.' },
      { title: 'Text over pictures', text: 'Measure against the worst part of the picture, not its average. If that fails, put a flat or gradient layer between the two instead of a text shadow.' },
    ],
  },
  {
    name: 'palette-maker',
    title: 'Palette maker',
    heading: 'Tailwind colour palette maker in OKLCH',
    description: 'Turn one brand colour into an even 50 to 950 scale, ready for Tailwind CSS 4.',
    tags: ['tailwind colors', 'color scale generator', 'oklch palette', 'shades', 'design tokens'],
    notes: [
      { title: 'Even steps', text: 'The scale moves through lightness in OKLCH, where equal steps look equal. In HSL a yellow and a blue at 50% are nowhere near as bright as each other, so scales made there never line up.' },
      { title: 'Where your colour lands', text: 'Your exact colour is kept, on the step whose lightness is nearest. The others are placed around it, with the strength easing off towards both ends so the palest tints do not glare and the darkest do not turn muddy.' },
      { title: 'Which steps to use', text: 'As a rule, 50 to 200 are surfaces, 300 to 400 borders, 500 to 600 fills, and 700 upwards text on a light page. The label on each swatch shows whether black or white text reads best on it, and at what ratio.' },
    ],
  },
  {
    name: 'blob-maker',
    title: 'Blob maker',
    heading: 'SVG blob maker',
    description: 'Make smooth organic shapes from a seed, and copy them as SVG or a CSS clip-path.',
    tags: ['blob generator', 'svg shapes', 'organic shape', 'clip-path'],
    notes: [
      { title: 'How it is drawn', text: 'Points are set evenly round a circle, each is pushed in or out by a random amount, and a closed curve is drawn through them all. The same seed always gives the same shape, so you can come back to one.' },
      { title: 'SVG or clip-path', text: 'Use the SVG for a coloured shape behind something. Use the clip-path to cut a photo or a video. The copied one uses shape(), measured in percentages, so it stretches with its box.' },
      { title: 'Making it move', text: 'Two blobs with the same number of points have matching paths, so CSS can animate from one to the other. Keep the count the same, change the seed, and copy both.' },
    ],
  },
]
