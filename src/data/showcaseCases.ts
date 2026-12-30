/* Case cards shared by the home page and the case page headers. */

import type { IconName } from '../components/Icon'
import { publicAsset } from '../lib/publicAsset'

export type Pill = string | { text: string; note: string }
export type ShowcaseCase = {
  id: string
  title: string
  /** Livelier title and points for the home card; the case header keeps `title` and `points`. */
  homeTitle?: string
  homePoints?: string[]
  points: string[]
  pills: Pill[][]
  /** The one result on the home tile, when the first pill would read the same as another case's. */
  tileMetric?: string
  art: { stem: string; revision?: string; width: number; height: number; wide?: boolean; /** a full-bleed cover that fills the frame */ cover?: boolean }
  /** The home tile's own full-bleed cover, when it differs from the case header art */
  tile?: { stem: string; width: number; height: number }
  /** Optional motion cover used only on the home tile. */
  tileVideo?: { src: string; poster: string }
  /** Product name inside the home title: painted with the case light. Never translated, so it splits any locale. */
  brand: string
  /** Glyph of the gradient tile that stands inline before the brand name. */
  icon: IconName
  /** The case light: two stops for the brand gradient and the glow behind the art. */
  accent: [string, string]
  /** Year chip on the home tile. */
  /** Short tag on the home tile: where the product lives */
  platform: string
  /** The company the product belongs to: its logo heads the case page. */
  company: { name: string; logo: string }
}

const skyCapital = { name: 'SkyCapital Group', logo: publicAsset('/icons/job/SkyCapital_Group.svg') }

export const showcaseCases: Record<'skywallet' | 'partner-portal', ShowcaseCase> = {
  skywallet: {
    id: 'skywallet',
    homeTitle: 'SkyWallet: кошелёк и биржа без путаницы, где чьи деньги',
    homePoints: ['Нашла, где 4 кошелька подставляют юзера', 'Порезала перевод на шаги с проверкой', 'Сеть и баланс всегда на виду'],
    title: '«Так, а я сейчас откуда отправляю?» В SkyWallet я разделила личный кошелёк и биржевой счёт. Теперь перед переводом видно, откуда уйдут деньги и сколько съест комиссия',
    points: ['Сравнила четыре криптокошелька по зонам риска', 'Разбила перевод на контрольные точки', 'Оставила сеть и баланс на виду во всём сценарии'],
    pills: [[{ text: 'Ошибки при отправке −20–30%', note: 'после редизайна' }], ['Время перевода −15–25%', 'Первая транзакция +10–15%']],
    tileMetric: 'Первая транзакция +10–15%',
    art: { stem: 'skywallet-art', width: 1280, height: 960, cover: true },
    tile: { stem: 'skywallet-tile', width: 1280, height: 960 },
    tileVideo: { src: '/optimized/home/skywallet-tile.mp4', poster: '/optimized/home/skywallet-video-poster.jpg' },
    brand: 'SkyWallet',
    icon: 'card',
    accent: ['var(--brand-light)', 'var(--brand-blue)'],
    platform: 'Mobile',
    company: skyCapital,
  },
  'partner-portal': {
    id: 'partner-portal',
    homePoints: ['Дашборд: обороты, комиссии, статусы', 'Ордер найти и проверить с любого экрана', 'Вебхуки — без переписки с поддержкой'],
    homeTitle: 'Partner Portal — кабинет, где всё понятно без поддержки',
    title: '«Деньги ушли, а что с ордером?» Собрала Partner Portal, где можно найти обмен, сверить суммы и проверить, дошёл ли вебхук. Всё это без пинга в поддержку',
    points: ['Дашборд за период: обороты, комиссии, статусы', 'Поиск и проверка ордера в web и mobile', 'Диагностика вебхуков без переписки с поддержкой'],
    pills: [['Проверка ордера −20–30%'], ['Обращения в поддержку −15–25%']],
    art: { stem: 'partner-portal-cover', revision: '20261230a', width: 1280, height: 873, cover: true },
    tile: { stem: 'partner-portal-tile', width: 1280, height: 1400 },
    tileVideo: { src: '/optimized/home/partner-portal-tile.mp4?v=4x3', poster: '/optimized/home/partner-portal-video-poster.jpg?v=4x3' },
    brand: 'Partner Portal',
    icon: 'grid',
    accent: ['var(--brand-light)', 'var(--brand-blue)'],
    platform: 'Web',
    company: skyCapital,
  },
}

