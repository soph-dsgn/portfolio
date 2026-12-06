/* Inline accents inside case copy: phrases get a visual treatment, mostly in the case colours.
   `ru` is matched in the source paragraph, `en` in its translation, so each accent lands in one paragraph only. */

import type { GradientIconName } from '../components/Icon'

export type CaseAccentKind =
  /** Words painted with the case gradient */
  | 'holo'
  /** Sparkle glyph + gradient words: a key decision or insight */
  | 'spark'
  /** A glyph of its own before gradient words, both in the case colours */
  | 'icon'

export type CaseAccent = { ru: string; en: string; kind: CaseAccentKind; icon?: GradientIconName }

export const caseAccents: Record<string, CaseAccent[]> = {
  skywallet: [
    // Discovery
    { ru: 'новый мобильный криптокошелёк', en: 'new mobile crypto wallet', kind: 'icon', icon: 'card' },
    { ru: 'русскоязычной аудитории', en: 'Russian-speaking users', kind: 'holo' },
    { ru: 'необратимой финансовой операции', en: 'irreversible financial transactions', kind: 'icon', icon: 'alert' },
    { ru: 'построение карты продукта', en: 'product mapping', kind: 'icon', icon: 'layers' },
    { ru: 'четырём зонам риска', en: 'four risk areas', kind: 'holo' },
    { ru: 'одну проверяемую цепочку', en: 'one verifiable chain', kind: 'spark' },
    { ru: 'Wallet, Account, Network и Asset', en: 'Wallet, Account, Network and Asset', kind: 'holo' },
    { ru: 'переходы между контекстами', en: 'transitions between contexts', kind: 'spark' },
    { ru: 'финансовый контекст должен оставаться видимым на всём пути', en: 'keep the financial context visible throughout the journey', kind: 'icon', icon: 'eye' },
    { ru: 'безопасность — работать внутри сценария', en: 'build safety into the flow', kind: 'icon', icon: 'shield' },
    // Problem
    { ru: 'приватные ключи и seed-фраза находятся только у пользователя', en: 'private keys and the seed phrase belong only to the user', kind: 'icon', icon: 'key' },
    // Strategy
    { ru: 'двумя самостоятельными финансовыми контурами', en: 'two independent financial environments', kind: 'holo' },
    { ru: 'чувствительные действия подтверждались локальным паролем', en: 'sensitive actions required the local password', kind: 'icon', icon: 'lock' },
    { ru: 'СБП', en: 'SBP', kind: 'holo' },
    { ru: 'разделяло контуры на уровне архитектуры', en: 'separating the environments in its architecture', kind: 'holo' },
    // Flows
    { ru: 'последовательность контрольных точек', en: 'sequence of control points', kind: 'icon', icon: 'check' },
    { ru: 'остановить сценарий', en: 'stop on an invalid address', kind: 'icon', icon: 'alert' },
    { ru: 'QR-код', en: 'QR code', kind: 'holo' },
    // UX/UI
    { ru: 'Длинная форма', en: 'A long form', kind: 'holo' },
    { ru: 'интерфейс объяснял не только ограничение', en: 'explained both the constraint', kind: 'spark' },
    { ru: 'Pending, success, failed, loading, empty и error', en: 'Pending, success, failed, loading, empty and error', kind: 'holo' },
    // System and team
    { ru: 'развивалась вместе со сценариями, а не после них', en: 'evolved alongside the journeys rather than after them', kind: 'spark' },
    { ru: 'единственным дизайнером проекта', en: 'sole designer', kind: 'icon', icon: 'user' },
    { ru: 'кликабельные прототипы', en: 'clickable prototypes', kind: 'icon', icon: 'play' },
    // Reflection
    { ru: 'точек контроля', en: 'control points', kind: 'holo' },
    { ru: 'сохранять сложность там, где она защищает пользователя', en: 'preserve complexity where it protects the user', kind: 'holo' },
    { ru: 'четыре вещи', en: 'four questions', kind: 'spark' },
  ],
  'partner-portal': [
    // Discovery
    { ru: 'WhiteLabel', en: 'WhiteLabel', kind: 'holo' },
    { ru: 'через API', en: 'through an API', kind: 'icon', icon: 'bolt' },
    { ru: 'разрыв между доступом к данным и возможностью принять решение', en: 'without always helping people act on it', kind: 'spark' },
    { ru: 'самостоятельную проверку', en: 'independent investigation', kind: 'holo' },
    { ru: 'история вебхуков', en: 'webhook history', kind: 'icon', icon: 'bell' },
    { ru: 'широкая таблица не помещается на экране', en: 'a wide table no longer fits', kind: 'holo' },
    { ru: 'меняется компоновка, но не состав задачи', en: 'the layout changes, but the task remains the same', kind: 'spark' },
    // Problem
    { ru: 'переписки с поддержкой', en: 'support conversations', kind: 'icon', icon: 'chat' },
    // JTBD
    { ru: 'Владелец обменника', en: 'An exchange owner', kind: 'icon', icon: 'user' },
    { ru: 'Операционный сотрудник', en: 'An operations specialist', kind: 'icon', icon: 'search' },
    { ru: 'Технический специалист', en: 'A technical specialist', kind: 'icon', icon: 'bolt' },
    // Strategy
    { ru: 'по глубине проверки', en: 'the depth of an investigation', kind: 'holo' },
    { ru: 'локальную задачу чтения', en: 'local readability', kind: 'holo' },
    { ru: 'позволяет остановиться, когда данных уже достаточно', en: 'lets users stop once they have enough information to act', kind: 'spark' },
    // UX/UI
    { ru: 'четыре показателя', en: 'four indicators', kind: 'icon', icon: 'status' },
    { ru: 'Фильтры собрала в строку над таблицей', en: 'Moving filters into a row above the table', kind: 'icon', icon: 'filter' },
    { ru: 'спроектировала отдельную историю вебхуков', en: 'A dedicated webhook history', kind: 'holo' },
    { ru: 'подтверждающим диалогом', en: 'confirmation dialog', kind: 'icon', icon: 'shield' },
    { ru: 'готовностью сотрудника войти в кабинет', en: 'the person able to sign in', kind: 'holo' },
    { ru: 'пустой результат не выглядит как сбой', en: 'empty result is not presented as a failure', kind: 'spark' },
    { ru: 'карточками вместо широкой таблицы', en: 'Order cards replace the wide table', kind: 'icon', icon: 'grid' },
    // System and team
    { ru: 'Наличие кнопки в макете само по себе не обеспечивает работоспособность сценария', en: 'A button in a mockup does not, by itself, make a workflow operational', kind: 'spark' },
    { ru: 'контракт данных', en: 'data contract', kind: 'holo' },
    // Reflection
    { ru: 'от общего сигнала к причине и следующему действию', en: 'from a signal to its cause and the next action', kind: 'holo' },
    { ru: 'определить порядок доступа', en: 'access hierarchy', kind: 'holo' },
  ],
}

/** Accents whose Russian phrase occurs in this source paragraph. */
export function accentsIn(projectId: string, sourceText: string): CaseAccent[] {
  return (caseAccents[projectId] ?? []).filter(accent => sourceText.includes(accent.ru))
}
