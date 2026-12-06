import type { CaseImage } from './portfolio'
import type { CaseMediaPlacement } from './caseMedia'
import { publicAsset } from '../lib/publicAsset'

export type SkywalletMediaPlacement = CaseMediaPlacement

type SourceImage = {
  file: string
  caption: string
  width: number
  height: number
}

const skywalletMediaRevision = '20261206a'

function image({ file, caption, width, height }: SourceImage): CaseImage {
  // Git (core.precomposeunicode) stores the Cyrillic filenames precomposed (NFC), and GitHub Pages
  // matches paths byte for byte, so requests must use NFC too; decomposed paths 404 there.
  const stem = file.replace(/\.[^.]+$/, '').normalize('NFC')
  const srcSet = [960, 1600]
    .map(size => `${encodeURI(publicAsset(`optimized/cases/skywallet/${stem}-${size}.jpg`))}?v=${skywalletMediaRevision} ${Math.min(size, width)}w`)
    .join(', ')
  const webp = (size: number) => `${encodeURI(publicAsset(`optimized/cases/skywallet/${stem}-${size}.webp`))}?v=${skywalletMediaRevision}`
  return {
    // The full-screen viewer opens the 2400px WebP instead of the multi-megabyte source PNG.
    src: webp(2400),
    srcSet,
    webpSrcSet: [960, 1600, 2400].map(size => `${webp(size)} ${Math.min(size, width)}w`).join(', '),
    alt: caption,
    caption,
    width,
    height,
  }
}

const media = {
  discovery: image({ file: '1.Discovery.png', caption: 'Discovery и проблема двух финансовых контуров', width: 6000, height: 4500 }),
  strategy: image({ file: '2.Продуктовая_стратегия.png', caption: 'Продуктовая стратегия SkyWallet', width: 6000, height: 4500 }),
  onboarding: image({ file: '3.Онбординг_и_безопасность.png', caption: 'Онбординг и безопасность', width: 6000, height: 4500 }),
  context: image({ file: '4.Постоянный_активный_контекст.png', caption: 'Постоянный активный контекст', width: 6000, height: 4500 }),
  send: image({ file: '5.Отправка_средств.png', caption: 'Отправка средств', width: 6320, height: 4500 }),
  errors: [
    image({ file: '6.Предотвращение_ошибок.png', caption: 'Предотвращение ошибок — основной сценарий', width: 3720, height: 4500 }),
    image({ file: '6.1.Предотвращение_ошибок.png', caption: 'Предотвращение ошибок — проверка операции', width: 3720, height: 4500 }),
    image({ file: '6.2.Предотвращение_ошибок.png', caption: 'Предотвращение ошибок — обратная связь', width: 3720, height: 4500 }),
  ],
  receive: image({ file: '7.Получение_средств.png', caption: 'Получение средств', width: 6000, height: 4500 }),
  dex: image({ file: '8.DEX.png', caption: 'DEX и обмен', width: 6000, height: 4500 }),
  cex: image({ file: '9.CEX.png', caption: 'Биржевой контур', width: 6000, height: 4500 }),
  cexDetails: image({ file: '10.Детали_CEX.png', caption: 'Детали CEX', width: 6000, height: 4500 }),
  system: [
    image({ file: '11.Системный_подход.png', caption: 'Системный подход — компоненты', width: 2984, height: 2234 }),
    image({ file: '11.1.Системный_подход.png', caption: 'Системный подход — состояния', width: 2984, height: 2234 }),
    image({ file: '11.2.Системный_подход.png', caption: 'Системный подход — паттерны', width: 2984, height: 2234 }),
    image({ file: '11.3.Системный_подход.png', caption: 'Системный подход — спецификации', width: 2984, height: 2234 }),
  ],
  secondary: image({ file: '12.Настройки.png', caption: 'Настройки и вторичные сценарии', width: 6000, height: 4500 }),
  reflection: image({ file: '13.Финал.png', caption: 'Финал и рефлексия', width: 6000, height: 4500 }),
}

export const skywalletMediaPlacements: SkywalletMediaPlacement[] = [
  { id: 'skywallet-discovery', group: 'context', after: 'Discovery объединил анализ', layout: 'single', images: [media.discovery] },
  { id: 'skywallet-strategy', group: 'structure', after: 'Такой принцип был масштабируемее', layout: 'single', images: [media.strategy] },
  // The screens follow the designer's numbering (1–13), so each one sits after the closest paragraph that keeps that order
  { id: 'skywallet-onboarding', group: 'structure', after: 'поддержка не восстановит локальный пароль', layout: 'single', images: [media.onboarding] },
  { id: 'skywallet-active-context', group: 'structure', after: 'Выбор кошелька и аккаунта, общий баланс', layout: 'single', images: [media.context] },
  { id: 'skywallet-send', group: 'concept', after: 'последней проверкой необратимой операции', layout: 'single', images: [media.send] },
  { id: 'skywallet-errors', group: 'concept', after: 'помогало исправить действие', layout: 'row', images: media.errors },
  { id: 'skywallet-receive', group: 'concept', after: 'Это сохраняло техническую точность языка', layout: 'single', images: [media.receive] },
  { id: 'skywallet-dex', group: 'concept', after: 'Это сохраняло техническую точность языка', layout: 'single', images: [media.dex] },
  { id: 'skywallet-cex', group: 'concept', after: 'Это сохраняло техническую точность языка', layout: 'single', images: [media.cex] },
  { id: 'skywallet-cex-details', group: 'concept', after: 'Это сохраняло техническую точность языка', layout: 'single', images: [media.cexDetails] },
  { id: 'skywallet-system', group: 'system', after: 'Система поддерживала онбординг', layout: 'grid', images: media.system },
  { id: 'skywallet-secondary', group: 'system', after: 'Система поддерживала онбординг', layout: 'single', images: [media.secondary] },
  { id: 'skywallet-reflection', group: 'final', after: 'может ли исправить ошибку до подтверждения', layout: 'single', images: [media.reflection] },
]

export function skywalletMediaAfter(projectId: string, group: string, text: string) {
  if (projectId !== 'skywallet') return []
  return skywalletMediaPlacements.filter(placement => placement.group === group && text.includes(placement.after))
}
