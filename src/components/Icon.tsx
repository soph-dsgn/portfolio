import { useId } from 'react'
import { ArrowIcon } from './ArrowIcon'

export type IconName =
  | 'external'
  | 'arrow-up-right'
  | 'back'
  | 'forward'
  | 'chevron-down'
  | 'telegram'
  | 'document'
  | 'linkedin'
  | 'mail'
  | 'heart'
  | 'check'
  | 'search'
  | 'filter'
  | 'plus'
  | 'minus'
  | 'grid'
  | 'clock'
  | 'user'
  | 'card'
  | 'backspace'
  | 'status'
  | 'play'
  | 'pause'
  | 'replay'
  | 'menu'
  | 'close'
  | 'arrow-left'
  | 'sparkle'
  | 'lock'
  | 'shield'
  | 'alert'
  | 'key'
  | 'bell'
  | 'eye'
  | 'layers'
  | 'bolt'
  | 'chat'
  | 'flag'

// Rounded, filled silhouettes share a single optical size.
const paths: Record<Exclude<IconName, 'external' | 'arrow-up-right'>, string> = {
  back: 'M10.4 4.4a1.5 1.5 0 0 1 0 2.2L6.5 10.5H20a1.5 1.5 0 0 1 0 3H6.5l3.9 3.9a1.5 1.5 0 0 1-2.1 2.2l-6.5-6.5a1.5 1.5 0 0 1 0-2.2l6.5-6.5a1.5 1.5 0 0 1 2.1 0Z',
  forward: 'M13.6 4.4a1.5 1.5 0 0 0 0 2.2l3.9 3.9H4a1.5 1.5 0 0 0 0 3h13.5l-3.9 3.9a1.5 1.5 0 0 0 2.1 2.2l6.5-6.5a1.5 1.5 0 0 0 0-2.2l-6.5-6.5a1.5 1.5 0 0 0-2.1 0Z',
  'chevron-down': 'M5 8a1.5 1.5 0 0 1 2.1 0l4.9 4.9L16.9 8a1.5 1.5 0 0 1 2.1 2.1l-6 6a1.5 1.5 0 0 1-2.1 0l-6-6A1.5 1.5 0 0 1 5 8Z',
  telegram: 'M21.7 3.3c.5.2.7.7.5 1.5l-3.3 15.4c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.3L6.3 13.7l-5-1.6c-1.1-.3-1.1-1.1.2-1.6L20.8 3c.4-.1.7 0 .9.3Z',
  document: 'M6 2a3 3 0 0 0-3 3v14a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V9h-5a2 2 0 0 1-2-2V2H6Zm10 .6V7h4.4L16 2.6ZM8 12a1 1 0 0 0 0 2h8a1 1 0 0 0 0-2H8Zm0 4a1 1 0 0 0 0 2h6a1 1 0 0 0 0-2H8Z',
  linkedin: 'M5 2a3 3 0 0 0-3 3v14a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V5a3 3 0 0 0-3-3H5Zm.7 5.1a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0ZM6 10h2.5v8H6v-8Zm4.5 0H13v1.1c.6-.9 1.4-1.3 2.6-1.3 2.3 0 3.4 1.4 3.4 3.8V18h-2.5v-4c0-1.4-.4-2-1.5-2-1.2 0-2 .8-2 2.2V18h-2.5v-8Z',
  mail: 'M5 4a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H5Zm-.3 3.2a1 1 0 0 1 1.4-.1l5.9 4.7 5.9-4.7a1 1 0 1 1 1.2 1.6l-6.5 5.2a1 1 0 0 1-1.2 0L4.9 8.7a1 1 0 0 1-.2-1.5Z',
  heart:
    'M12 21c-.4 0-.8-.2-1.1-.4C7.7 17.8 2 13.5 2 8.5A5.5 5.5 0 0 1 12 5.3a5.5 5.5 0 0 1 10 3.2c0 5-5.7 9.3-8.9 12.1-.3.2-.7.4-1.1.4Z',
  check:
    'M19.9 5.9a1.5 1.5 0 0 1 .2 2.1l-9 11a1.5 1.5 0 0 1-2.2.1l-5-5a1.5 1.5 0 0 1 2.2-2.2l3.8 3.8 7.9-9.6a1.5 1.5 0 0 1 2.1-.2Z',
  search:
    'M10 2a8 8 0 1 0 4.5 14.6l5 5a1.5 1.5 0 0 0 2.1-2.1l-5-5A8 8 0 0 0 10 2Zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z',
  filter:
    'M3 5a1.5 1.5 0 0 0 0 3h18a1.5 1.5 0 0 0 0-3H3Zm4 5.5a1.5 1.5 0 0 0 0 3h10a1.5 1.5 0 0 0 0-3H7Zm3 5.5a1.5 1.5 0 0 0 0 3h4a1.5 1.5 0 0 0 0-3h-4Z',
  minus: 'M4.5 10.5h15a1.5 1.5 0 0 1 0 3h-15a1.5 1.5 0 0 1 0-3Z',
  plus: 'M12 3a1.5 1.5 0 0 0-1.5 1.5v6h-6a1.5 1.5 0 0 0 0 3h6v6a1.5 1.5 0 0 0 3 0v-6h6a1.5 1.5 0 0 0 0-3h-6v-6A1.5 1.5 0 0 0 12 3Z',
  grid: 'M5 3a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5Zm10 0a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-4ZM5 13a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H5Zm10 0a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-4Z',
  clock:
    'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 5a1 1 0 0 1 2 0v4.4l3.5 2a1 1 0 0 1-1 1.8l-4-2.3a1 1 0 0 1-.5-.9V7Z',
  user: 'M12 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 12c-5 0-8 2.5-8 5a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3c0-2.5-3-5-8-5Z',
  card: 'M5 3a3 3 0 0 0-3 3v1h20V6a3 3 0 0 0-3-3H5ZM2 10v8a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3v-8H2Zm4 5h4a1 1 0 0 1 0 2H6a1 1 0 0 1 0-2Z',
  backspace:
    'M9 4a3 3 0 0 0-2.3 1.1l-5 6a1.5 1.5 0 0 0 0 1.8l5 6A3 3 0 0 0 9 20h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H9Zm2.3 4.3L14 11l2.7-2.7a1 1 0 1 1 1.4 1.4L15.4 12l2.7 2.7a1 1 0 1 1-1.4 1.4L14 13.4l-2.7 2.7a1 1 0 1 1-1.4-1.4l2.7-2.7-2.7-2.3a1 1 0 1 1 1.4-1.4Z',
  status:
    'M2 16.5a1.5 1.5 0 0 1 3 0v2a1.5 1.5 0 0 1-3 0ZM7 11.5a1.5 1.5 0 0 1 3 0v7a1.5 1.5 0 0 1-3 0ZM12 6.5a1.5 1.5 0 0 1 3 0v12a1.5 1.5 0 0 1-3 0ZM17 3.5a1.5 1.5 0 0 1 3 0v15a1.5 1.5 0 0 1-3 0Z',
  play: 'M7 3.5c0-.8.9-1.3 1.6-.9l12.1 7.6a2.1 2.1 0 0 1 0 3.6L8.6 21.4c-.7.4-1.6-.1-1.6-.9v-17Z',
  pause: 'M6 3a2 2 0 0 0-2 2v14a2 2 0 0 0 4 0V5a2 2 0 0 0-2-2Zm12 0a2 2 0 0 0-2 2v14a2 2 0 0 0 4 0V5a2 2 0 0 0-2-2Z',
  replay: 'M12 3a9 9 0 1 0 8.8 11 1.5 1.5 0 1 0-2.9-.7A6 6 0 1 1 12 6c1.8 0 3.4.8 4.5 2H14a1.5 1.5 0 0 0 0 3.1h6a1.5 1.5 0 0 0 1.5-1.6V3.7a1.5 1.5 0 0 0-3 0v1.8A8.9 8.9 0 0 0 12 3Z',
  menu: 'M4 6.5h16M4 12h16M4 17.5h16',
  close: 'M5.5 5.5L18.5 18.5M18.5 5.5L5.5 18.5',
  'arrow-left': 'M20 12H4M11 5l-7 7 7 7',
  sparkle: 'M11.2 3a.82.82 0 0 1 1.6 0q1.4 6.8 8.2 8.2a.82.82 0 0 1 0 1.6q-6.8 1.4-8.2 8.2a.82.82 0 0 1-1.6 0Q9.8 14.2 3 12.8a.82.82 0 0 1 0-1.6Q9.8 9.8 11.2 3Z',
  lock: 'M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 1 1 6 0v3H9Zm3 4a1.5 1.5 0 0 0-1 2.6V18a1 1 0 0 0 2 0v-1.4a1.5 1.5 0 0 0-1-2.6Z',
  shield: 'M11.3 2.3q.7-.3 1.4 0l6 2.2Q20 5 20 6.4V11c0 4.8-3.1 9-7.3 10.7q-.7.3-1.4 0C7.1 20 4 15.8 4 11V6.4Q4 5 5.3 4.5Zm3.7 7.3a1 1 0 0 1 0 1.4l-4 4a1 1 0 0 1-1.4 0l-2-2a1 1 0 1 1 1.4-1.4l1.3 1.3 3.3-3.3a1 1 0 0 1 1.4 0Z',
  alert: 'M10.3 3.5a2 2 0 0 1 3.4 0l8 14A2 2 0 0 1 20 20.5H4a2 2 0 0 1-1.7-3l8-14ZM12 8a1 1 0 0 0-1 1v5a1 1 0 0 0 2 0V9a1 1 0 0 0-1-1Zm0 8.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z',
  key: 'M15 2a7 7 0 0 0-6.7 9.1L2.6 16.8a2 2 0 0 0-.6 1.4V21a1 1 0 0 0 1 1h2.8a1 1 0 0 0 1-1v-1.2h1.4a1 1 0 0 0 1-1v-1.4h1.4l1.3-1.3A7 7 0 1 0 15 2Zm1.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z',
  bell: 'M12 2a6 6 0 0 0-6 6v3.6L4.3 15a1.5 1.5 0 0 0 1.3 2.2h12.8a1.5 1.5 0 0 0 1.3-2.2L18 11.6V8a6 6 0 0 0-6-6Zm-2.8 17a3 3 0 0 0 5.6 0H9.2Z',
  eye: 'M12 4C6.5 4 2.7 8 1.4 11.2a2 2 0 0 0 0 1.6C2.7 16 6.5 20 12 20s9.3-4 10.6-7.2a2 2 0 0 0 0-1.6C21.3 8 17.5 4 12 4Zm0 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z',
  layers: 'M11.5 2.6a1 1 0 0 1 1 0l9 4.5a1 1 0 0 1 0 1.8l-9 4.5a1 1 0 0 1-1 0l-9-4.5a1 1 0 0 1 0-1.8l9-4.5Zm-8.1 9.2 8.1 4a1 1 0 0 0 1 0l8.1-4 .9.5a1 1 0 0 1 0 1.8l-9 4.5a1 1 0 0 1-1 0l-9-4.5a1 1 0 0 1 0-1.8l.9-.5Z',
  bolt: 'M12.6 2.4a1 1 0 0 1 1.8.8L13.6 9h5.2a1 1 0 0 1 .8 1.6l-9 11a1 1 0 0 1-1.8-.8l.9-6.3H5a1 1 0 0 1-.8-1.6Z',
  chat: 'M5 3a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h2v3a1 1 0 0 0 1.6.8L13 18h6a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3H5Z',
  flag: 'M5 2a1 1 0 0 0-1 1v18a1 1 0 0 0 2 0v-7h11.5a1 1 0 0 0 .8-1.6L15.5 9l2.8-3.4A1 1 0 0 0 17.5 4H6V3a1 1 0 0 0-1-1Z',
}

/** A filled glyph painted with a two-stop gradient (--glyph-a → --glyph-b), sized 1em to sit inside a line of text. */
export type GradientIconName = Exclude<IconName, 'external' | 'arrow-up-right' | 'menu' | 'close' | 'arrow-left'>
/* Some drawings sit off the centre of their 24 x 24 box (a bubble tail, a play triangle); this moves each one
   so its visible shape is centred, and inline glyphs then line up with the text the same way */
const centre: Partial<Record<GradientIconName, string>> = {
  alert: 'translate(0 .6)', bell: 'translate(0 .6)', chat: 'translate(0 -.4)', check: 'translate(0 -.5)',
  key: 'translate(.7 0)', layers: 'translate(0 1.4)', play: 'translate(-2.3 0)', status: 'translate(1.1 1.1)',
}
export function GradientIcon({ name, className = '' }: { name: GradientIconName; className?: string }) {
  const id = useId()
  return <svg className={`sc-gradient-glyph ${className}`} width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" style={{ stopColor: 'var(--glyph-a, #ffa6ec)' }} />
      <stop offset="1" style={{ stopColor: 'var(--glyph-b, #b28cff)' }} />
    </linearGradient></defs>
    <path fillRule="evenodd" clipRule="evenodd" d={paths[name]} fill={`url(#${id})`} transform={centre[name]} />
  </svg>
}

export function Icon({
  name,
  className = '',
}: {
  name: IconName
  className?: string
}) {
  if (name === 'external') return <ArrowIcon direction="up-right" decorative className={`icon ${className}`} />
  if (name === 'arrow-up-right') return <svg className={`icon ${className}`} width="20" height="20" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d="M4.5 19.5 19.5 4.5M8 4.5h11.5V16" />
  </svg>
  const isStroke = name === 'menu' || name === 'close' || name === 'arrow-left'
  return (
    <svg
      className={`icon ${className}`}
      data-icon={name}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill={isStroke ? 'none' : 'currentColor'}
      stroke={isStroke ? 'currentColor' : undefined}
      strokeWidth={isStroke ? 2.5 : undefined}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path fillRule={isStroke ? undefined : 'evenodd'} clipRule={isStroke ? undefined : 'evenodd'} d={paths[name]} />
    </svg>
  )
}
