import type { CSSProperties } from 'react'
import { Icon, type IconName } from './Icon'

/** Named gradient pairs for the glossy icon tiles; `case` takes the colours of the surrounding case card. */
export type GlowTone = 'pink' | 'violet' | 'cyan' | 'mint' | 'amber' | 'case'

/** Glossy gradient tile with a white glyph: inline in text (1em by default) or as a larger decorative object. Always decorative. */
export function GlowIcon({ name, tone, size, tilt = 0, className = '' }: {
  name: IconName; tone: GlowTone; size?: string; tilt?: number; className?: string
}) {
  const style = { '--glow-size': size, '--glow-tilt': `${tilt}deg` } as CSSProperties
  return <span className={`sc-glow-icon ${className}`} data-tone={tone} style={style} aria-hidden="true"><Icon name={name} /></span>
}

