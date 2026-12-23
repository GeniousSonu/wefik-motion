/** Small line icons drawn for this site. */
const paths = {
  start: 'M12 4v11m0 0-4-4m4 4 4-4M5 19h14',
  buttons: 'M7 4l11 8-5 1-2 6z',
  text: 'M5 6V4h14v2M12 4v16M9 20h6',
  loaders: 'M21 12a9 9 0 11-6.2-8.56M12 12h.01',
  cursor: 'M12 3v4m0 10v4M3 12h4m10 0h4M9 9h6v6H9z',
  cards: 'M4 7h12v12H4zM8 4h12v12',
  navigation: 'M4 7h16M4 12h16M4 17h10',
  galleries: 'M4 5h16v14H4zM4 16l5-5 4 4 3-2 4 3',
  media: 'M4 5h16v14H4zM12 5v14M7 10h.01M15 15l2-2 3 3',
  'three-d': 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  transitions: 'M3 5h8v14H3zM14 9l3 3-3 3M11 12h6M20 5v14',
  micro: 'M8 12l3 3 5-6M12 3a9 9 0 100 18 9 9 0 000-18z',
  layout: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z',
  backgrounds: 'M4 18c4-8 6-8 8-3s4 4 8-6',
  scroll: 'M8 4h8v16H8zM12 8v4',
  inputs: 'M4 8h9m4 0h3M4 16h3m4 0h9M15 5v6M9 13v6',
  'liquid-glass': 'M12 3c3 4 6 7 6 11a6 6 0 01-12 0c0-4 3-7 6-11zM9.5 14.5a2.5 2.5 0 002.5 2.5',
  'line-animation': 'M12 4l8 4.5-8 4.5-8-4.5zM4 13l8 4.5 8-4.5',
  range: 'M7 7.5h10a4.5 4.5 0 010 9H7a4.5 4.5 0 010-9zM14.5 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',
  color: 'M12 3a9 9 0 100 18c1.4 0 2-.9 2-1.8 0-.9-.6-1.3-.6-2.2 0-.9.7-1.5 1.7-1.5H17a4 4 0 004-4c0-4-4-8.5-9-8.5zM7.5 12h.01M9 8h.01M14 7.5h.01',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  check: 'M5 13l4 4L19 7',
  command: 'M9 9V6a3 3 0 10-3 3h3zm0 0h6m-6 0v6m6-6V6a3 3 0 113 3h-3zm0 0v6m0 0h3a3 3 0 11-3 3v-3zm0 0H9m0 0H6a3 3 0 103 3v-3z',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-2 4 3M15.5 8.5h.01',
  desktop: 'M4 5h16v11H4zM9 20h6m-3-4v4',
  tablet: 'M6 3h12v18H6zM11 18h2',
  phone: 'M8 3h8v18H8zM11 18h2',
  link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  open: 'M14 4h6v6m0-6-9 9M18 14v6H4V6h6',
  replay: 'M4 12a8 8 0 108-8 8 8 0 00-5.7 2.4L4 9m0-5v5h5',
  expand: 'M14 4h6v6m0-6-6 6M10 20H4v-6m0 6 6-6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  panel: 'M4 5h16v14H4zM10 5v14',
  search: 'M11 5a6 6 0 100 12 6 6 0 000-12zm9 15-4.5-4.5',
  sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zm0-5v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4',
  moon: 'M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z',
  chevron: 'M6 9l6 6 6-6',
  components: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM16.5 13v7M13 16.5h7',
  blocks: 'M4 4h16v6H4zM4 14h7v6H4zM15 14h5v6h-5z',
  templates: 'M8 3h12v14H8zM4 7v14h12M8 7h12',
  'landing-pages': 'M3 5h18v14H3zM3 9h18M7 13h10M9 16h6',
  wasp: 'M4 17c3-9 5-9 8-3s5 5 8-7M4 17h.01M12 14h.01M20 7h.01',
  tools: 'M14.5 6.5a4 4 0 005 5L11 20a2.1 2.1 0 01-3-3zM5 4l4 4M4 8l4-4',
  landing: 'M3 5h18v14H3zM3 9h18M7 13h10M9 16h6',
  rocket: 'M9 15l-3-3c2-5 6-8 13-8 0 7-3 11-8 13l-3-3M6 12H3l3-4h3M12 18v3l4-3v-3M15 9h.01M6 17l-2 3 3-2',
  history: 'M4 12a8 8 0 108-8 8 8 0 00-5.7 2.4L4 9m0-5v5h5M12 8v4l3 2',
  book: 'M12 6c-2-1.5-5-2-8-1.5V18c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5c-3-.5-6 0-8 1.5zm0 0v13.5',
}

export type IconName = keyof typeof paths

export function Icon({ name, className = 'size-4' }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>
      <path d={paths[name]} />
    </svg>
  )
}
