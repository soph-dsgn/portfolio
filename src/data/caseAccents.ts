/* Inline accents inside case copy: a few phrases per case get a visual treatment in the case colours.
   `ru` is matched in the source paragraph, `en` in its translation, so each accent lands in one paragraph only. */

import type { IconName } from '../components/Icon'

export type CaseAccentKind =
  /** Words painted with the case gradient */
  | 'holo'
  /** Sparkle glyph + gradient words: a key decision or insight */
  | 'spark'
  /** Tilted pill in the case colour, white ink: a short punchline */
  | 'chip'
  /** Grey search-field pill with a magnifier: a question the screen answers */
  | 'query'
  /** Glossy gradient tile before the words */
  | 'icon'

export type CaseAccent = { ru: string; en: string; kind: CaseAccentKind; icon?: IconName }

export const caseAccents: Record<string, CaseAccent[]> = {
  skywallet: [
    { ru: 'новый мобильный криптокошелёк', en: 'new mobile crypto wallet', kind: 'icon', icon: 'card' },
    { ru: 'четырём зонам риска', en: 'four risk areas', kind: 'holo' },
    { ru: 'одну проверяемую цепочку', en: 'one verifiable chain', kind: 'spark' },
    { ru: 'переходы между контекстами', en: 'transitions between contexts', kind: 'spark' },
    { ru: 'разделяло контуры на уровне архитектуры', en: 'separating the environments in its architecture', kind: 'holo' },
    { ru: 'последовательность контрольных точек', en: 'sequence of control points', kind: 'icon', icon: 'check' },
    { ru: 'поддержка не восстановит', en: 'support could not recover', kind: 'chip' },
    { ru: 'точек контроля', en: 'control points', kind: 'holo' },
    { ru: 'четыре вещи', en: 'four questions', kind: 'spark' },
  ],
  'partner-portal': [
    { ru: 'разрыв между доступом к данным и возможностью принять решение', en: 'without always helping people act on it', kind: 'spark' },
    { ru: 'самостоятельную проверку', en: 'independent investigation', kind: 'holo' },
    { ru: 'разные предметы проверки', en: 'separate concerns', kind: 'chip' },
    { ru: 'по глубине проверки', en: 'the depth of an investigation', kind: 'holo' },
    { ru: '«Что происходит за период?»', en: '“What is happening over this period?”', kind: 'query' },
    { ru: '«Что произошло с этим обменом?»', en: '“What happened to this exchange?”', kind: 'query' },
    { ru: '«Что получила система партнёра?»', en: '“What reached the partner system?”', kind: 'query' },
    { ru: 'четыре показателя', en: 'four indicators', kind: 'icon', icon: 'status' },
    { ru: 'без технического шума', en: 'without technical clutter', kind: 'chip' },
    { ru: 'пустой результат не выглядит как сбой', en: 'empty result is not presented as a failure', kind: 'spark' },
    { ru: 'определить порядок доступа', en: 'access hierarchy', kind: 'holo' },
  ],
}

/** Accents whose Russian phrase occurs in this source paragraph. */
export function accentsIn(projectId: string, sourceText: string): CaseAccent[] {
  return (caseAccents[projectId] ?? []).filter(accent => sourceText.includes(accent.ru))
}
