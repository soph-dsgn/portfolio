import type { ReactNode } from 'react'

/** Metrics inside copy (−20–30%, +14%, ~30%) wrapped for a gradient accent; plain text stays as it is. Works on any locale. */
const metric = /((?<![\p{L}\d])[~≈]?[−+-]?\d+(?:[.,]\d+)?(?:[–-]\d+(?:[.,]\d+)?)?\s?%)/u
export function accentMetrics(text: string, className: string): ReactNode {
  const parts = text.split(metric)
  if (parts.length === 1) return text
  return parts.map((part, index) => index % 2 ? <span className={className} key={index}>{part}</span> : part)
}

/** The last word of a title painted with the holographic gradient, optionally led by an inline glyph that never wraps away from it. */
export function accentLastWord(text: string, lead?: ReactNode): ReactNode {
  const at = text.trimEnd().lastIndexOf(' ')
  const word = <span className="sc-holo-phrase">{lead}<span className="sc-holo-text">{text.slice(at + 1)}</span></span>
  return at < 0 ? word : <>{text.slice(0, at + 1)}{word}</>
}

/** Fixed terms (product names, never translated) replaced by a rendered accent wherever they occur in copy. */
export function accentTerms(text: string, terms: string[], render: (term: string) => ReactNode): ReactNode {
  const pattern = new RegExp(`(${terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`)
  const parts = text.split(pattern)
  if (parts.length === 1) return text
  return parts.map((part, index) => index % 2 ? <span key={index}>{render(part)}</span> : part)
}
