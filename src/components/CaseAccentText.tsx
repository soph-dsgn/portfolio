import { Fragment, type ReactNode } from 'react'
import { useLocale } from '../i18n/locale'
import { bindShortWords } from '../lib/typography'
import type { CaseAccent } from '../data/caseAccents'
import { ArrowText } from './ArrowIcon'
import { GlowIcon } from './GlowIcon'
import { GradientIcon, Icon } from './Icon'

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** Spaces may have become non-breaking after bindShortWords, so a phrase matches either. */
const pattern = (phrase: string) => escape(phrase).replace(/\s+/g, '[\\s\\u00a0]+')
const same = (a: string, b: string) => a.replace(/\s+/g, ' ') === b.replace(/\s+/g, ' ')

/** A glyph never wraps away from the first word it leads. */
function led(lead: ReactNode, words: string, className = '') {
  const at = words.search(/[\s\u00a0]/)
  const head = at < 0 ? words : words.slice(0, at)
  return <span className={className}><span className="case-accent-lead">{lead}{head}</span>{at < 0 ? '' : words.slice(at)}</span>
}

function Accent({ accent, text }: { accent: CaseAccent; text: string }) {
  switch (accent.kind) {
    case 'holo': return <span className="case-accent-holo">{text}</span>
    case 'spark': return led(<GradientIcon name="sparkle" className="case-accent-spark" />, text, 'case-accent-holo')
    case 'chip': return <span className="sc-metric-badge case-accent-chip">{text}</span>
    case 'query': return <span className="case-accent-query">{text.replace(/^[«“"]|[»”"]$/g, '')}<Icon name="search" /></span>
    case 'icon': return led(<GlowIcon name={accent.icon ?? 'sparkle'} tone="case" className="case-accent-icon" />, text, 'case-accent-strong')
  }
}

/** Case copy, translated, with this paragraph's accents drawn inline and arrows drawn as icons. */
export function CaseAccentText({ text, accents }: { text: string; accents: CaseAccent[] }) {
  const { t, locale } = useLocale()
  const copy = bindShortWords(t(text))
  const phrases = accents.map(accent => ({ accent, phrase: locale === 'en' ? accent.en : accent.ru }))
  if (!phrases.length) return <ArrowText text={copy} />
  const parts = copy.split(new RegExp(`(${phrases.map(({ phrase }) => pattern(phrase)).join('|')})`))
  return parts.map((part, index) => {
    const match = index % 2 ? phrases.find(({ phrase }) => same(phrase, part)) : undefined
    return <Fragment key={index}>{match ? <Accent accent={match.accent} text={part} /> : <ArrowText text={part} />}</Fragment>
  })
}
