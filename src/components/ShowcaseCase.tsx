import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useTransform } from 'framer-motion'
import { useLocale } from '../i18n/locale'
import { trackEvent } from '../lib/analytics'
import { publicAsset } from '../lib/publicAsset'
import type { ShowcaseCase } from '../data/showcaseCases'
import { accentMetrics } from '../lib/textAccent'
import { popIn, usePointerLean, usePointerMotion } from '../lib/pointerMotion'
import { RiseText } from './Motion'
import { Icon } from './Icon'
import { useViewportVideo } from '../hooks/useViewportVideo'

const asset = (path: string) => publicAsset(path)

export function Check() {
  return <svg className="sc-check" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path d="M3.5 8.4 6.6 11.2 12.5 4.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}

/** The tile leans toward the cursor in 3D and its art drifts the other way, a touch of depth. */
function useTileLean() {
  const active = usePointerMotion()
  const { x, y, handlers } = usePointerLean()
  const rotateX = useTransform(y, value => value * -7)
  const rotateY = useTransform(x, value => value * 7)
  const artX = useTransform(x, value => value * -14)
  const artY = useTransform(y, value => value * -14)
  return active
    ? { style: { rotateX, rotateY, transformPerspective: 1100 }, handlers, art: { style: { x: artX, y: artY } } }
    : { style: {}, handlers: {}, art: {} }
}

function CaseTileVideo({ cover, brand }: { cover: NonNullable<ShowcaseCase['tileVideo']>; brand: string }) {
  const { t } = useLocale()
  const { video, playing, toggle } = useViewportVideo(0.5)
  return <div className="sc-tile-media">
    <div className="sc-tile-art sc-tile-art--video" aria-hidden="true">
      <video ref={video} src={asset(cover.src)} poster={asset(cover.poster)} preload="none" muted loop playsInline />
    </div>
    <button className="sc-play" type="button" onClick={toggle}
      aria-label={t(playing ? 'Пауза' : 'Воспроизвести') + ': ' + brand}>
      <Icon name={playing ? 'pause' : 'play'} />
    </button>
  </div>
}

/* ---------- Home tile: name and year, the art on a case-coloured panel, one headline metric ---------- */

export function CaseTile({ item }: { item: ShowcaseCase }) {
  const { t } = useLocale()
  const to = `/projects/${item.id}`
  const open = () => trackEvent('project_open', { project: item.id, location: 'home' })
  // The tile shows its own cover when the case has one, otherwise the case header art
  const picture = item.tile ? { ...item.tile, cover: true, wide: false } : item.art
  const art = (width: number) => asset(`/optimized/home/${picture.stem}-${width}.webp`)
  const metric = item.tileMetric ?? item.pills[0]?.[0]
  const light = { '--case-a': item.accent[0], '--case-b': item.accent[1] } as CSSProperties
  const lean = useTileLean()
  return <motion.article className={`sc-tile${picture.wide ? ' sc-tile--wide-art' : ''}${picture.cover ? ' sc-tile--cover-art' : ''}`} aria-labelledby={`sc-${item.id}`} {...lean.handlers} style={{ ...light, ...lean.style }}>
    <header className="sc-tile-head">
      <img className="sc-tile-logo" src={item.company.logo} alt={item.company.name} width="32" height="32" decoding="async" />
      {/* The link stretches over the whole tile, so the card opens from anywhere */}
      <h2 id={`sc-${item.id}`}><Link to={to} onClick={open}>{item.brand}</Link></h2>
      <span className="sc-tile-tag">{item.platform}</span>
    </header>
    {item.tileVideo
      ? <CaseTileVideo cover={item.tileVideo} brand={item.brand} />
      : <div className="sc-tile-art" aria-hidden="true">
        <motion.img src={art(1280)} srcSet={`${art(640)} 640w, ${art(1280)} 1280w`} sizes="(max-width: 639px) 90vw, 640px"
          width={picture.width} height={picture.height} alt="" loading="lazy" decoding="async" {...lean.art} />
      </div>}
    {metric && <p className="sc-tile-metric">{accentMetrics(t(typeof metric === 'string' ? metric : metric.text), 'sc-metric-badge')}</p>}
  </motion.article>
}

/** Case still in the works: the same tile without a link, "Soon" on the panel. */
export function SoonTile({ brand, platform, accent, company }: { brand: string; platform: string; accent: [string, string]; company: ShowcaseCase['company'] }) {
  const { t } = useLocale()
  const light = { '--case-a': accent[0], '--case-b': accent[1] } as CSSProperties
  const lean = useTileLean()
  return <motion.article className="sc-tile sc-tile--soon" aria-label={`${brand} — soon`} {...lean.handlers} style={{ ...light, ...lean.style }}>
    <header className="sc-tile-head">
      <img className="sc-tile-logo" src={company.logo} alt={company.name} width="32" height="32" decoding="async" />
      <h2>{brand}</h2>
      <span className="sc-tile-tag">{platform}</span>
    </header>
    <div className="sc-tile-art"><span className="sc-tile-soon">Soon</span></div>
    <p className="sc-tile-metric">{t('Кейс в работе')}</p>
  </motion.article>
}

/* ---------- Case page header: company logo, the product name large, the summary, the cover, facts and key points ---------- */

export function CaseHero({ item, facts }: { item: ShowcaseCase; facts: [string, ReactNode][] }) {
  const { t } = useLocale()
  const art = (width: number) => asset(`/optimized/home/${item.art.stem}-${width}.webp`)
  return <header className="scc-hero">
    {/* The logo springs in, the name rises word by word, then the summary and the cover follow */}
    <motion.img className="scc-logo" src={item.company.logo} alt={item.company.name} width="56" height="56" decoding="async"
      initial={{ opacity: 0, scale: .6, rotate: -12 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 16, delay: .1 }} />
    <h1 className="scc-title"><RiseText text={item.brand} delay={.2} /></h1>
    <motion.p className="scc-lead" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .7, ease: [.22, 1, .36, 1], delay: .45 }}>{t(item.title)}</motion.p>
    <motion.div className={`scc-art${item.art.cover ? ' scc-art--cover' : ''}`} aria-hidden="true" initial={{ opacity: 0, y: 40, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1, ease: [.22, 1, .36, 1], delay: .55 }}>
      <img src={art(1280)} srcSet={`${art(640)} 640w, ${art(1280)} 1280w`} sizes="(max-width: 899px) 90vw, 900px"
        width={item.art.width} height={item.art.height} alt="" decoding="async" />
    </motion.div>
    <dl className="scc-facts" aria-label={t('Параметры проекта')}>
      {facts.map(([label, value]) => <div key={label}><dt className="sr-only">{t(label)}</dt><dd>{value}</dd></div>)}
    </dl>
    {/* Results, not tasks: every measured effect of the case, the figure in a case-coloured badge */}
    <ul className="scc-points" aria-label={t('Результаты')}>{item.pills.flat().map((pill, index) => {
      const text = typeof pill === 'string' ? pill : pill.text
      return <motion.li key={text} {...popIn(index)}>
        <span>{accentMetrics(t(text), 'sc-metric-badge')}{typeof pill !== 'string' && <span className="scc-point-note"> {t(pill.note)}</span>}</span>
      </motion.li>
    })}</ul>
  </header>
}
