/* Case cards shared by the home page and the case page headers. */

import type { IconName } from '../components/Icon'

export type Pill = string | { text: string; note: string }
export type ShowcaseCase = {
  id: string
  title: string
  /** Livelier title and points for the home card; the case header keeps `title` and `points`. */
  homeTitle?: string
  homePoints?: string[]
  points: string[]
  pills: Pill[][]
  art: { stem: string; width: number; height: number; wide?: boolean }
  /** Product name inside the home title: painted with the case light. Never translated, so it splits any locale. */
  brand: string
  /** Glyph of the gradient tile that stands inline before the brand name. */
  icon: IconName
  /** The case light: two stops for the brand gradient and the glow behind the art. */
  accent: [string, string]
}

export const showcaseCases: Record<'skywallet' | 'partner-portal', ShowcaseCase> = {
  skywallet: {
    id: 'skywallet',
    homeTitle: 'SkyWallet: кошелёк и биржа без путаницы, где чьи деньги',
    homePoints: ['Нашла, где 4 кошелька подставляют юзера', 'Порезала перевод на шаги с проверкой', 'Сеть и баланс всегда на виду'],
    title: 'Спроектировала SkyWallet: разделила личный кошелёк и биржевой счёт, упростила переводы и снизила риск ошибок',
    points: ['Сравнила четыре криптокошелька по зонам риска', 'Разбила перевод на контрольные точки', 'Оставила сеть и баланс на виду во всём сценарии'],
    pills: [[{ text: 'Ошибки при отправке −20–30%', note: 'после редизайна' }], ['Время перевода −15–25%', 'Первая транзакция +10–15%']],
    art: { stem: 'skywallet-art', width: 1280, height: 1311 },
    brand: 'SkyWallet',
    icon: 'card',
    accent: ['#5fd0ff', '#3d6bff'],
  },
  'partner-portal': {
    id: 'partner-portal',
    homePoints: ['Дашборд: обороты, комиссии, статусы', 'Ордер найти и проверить с любого экрана', 'Вебхуки — без переписки с поддержкой'],
    homeTitle: 'Partner Portal — кабинет, где всё понятно без поддержки',
    title: 'Собрала Partner Portal с дашбордом, поиском по ордерам и диагностикой вебхуков, чтобы ускорить проверку операций',
    points: ['Дашборд за период: обороты, комиссии, статусы', 'Поиск и проверка ордера в web и mobile', 'Диагностика вебхуков без переписки с поддержкой'],
    pills: [['Проверка ордера −20–30%'], ['Обращения в поддержку −15–25%']],
    art: { stem: 'partner-portal-art', width: 1280, height: 821, wide: true },
    brand: 'Partner Portal',
    icon: 'grid',
    accent: ['#6ef0b8', '#0b9f8f'],
  },
}

