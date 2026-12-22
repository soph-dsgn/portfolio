import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useLocale } from '../i18n/locale'
import { trackEvent } from '../lib/analytics'
import { publicAsset } from '../lib/publicAsset'
import type { ShowcaseCase } from '../data/showcaseCases'
import { accentMetrics } from '../lib/textAccent'
import { popIn } from '../lib/pointerMotion'
import { RiseText } from './Motion'
import { useViewportVideo } from '../hooks/useViewportVideo'

const asset = (path: string) => publicAsset(path)

export function Check() {
  return <svg className="sc-check" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path d="M3.5 8.4 6.6 11.2 12.5 4.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}

export function CaseTile({ item }: { item: ShowcaseCase }) {
  const { t } = useLocale()
  const { video } = useViewportVideo(0.25)
  const picture = item.tile ?? item.art
  const art = (width: number) => asset(`/optimized/home/${picture.stem}-${width}.webp`)
  const metric = item.tileMetric ?? item.pills[0]?.[0]
  return <article>
    <Link className="case-reel" to={`/projects/${item.id}`}
      onClick={() => trackEvent('project_open', { project: item.id, location: 'home' })}>
      <div className="work-cover" aria-hidden="true">
        {item.tileVideo
          ? <video ref={video} src={asset(item.tileVideo.src)} poster={asset(item.tileVideo.poster)} preload="none" muted loop playsInline />
          : <img src={art(1280)} srcSet={`${art(640)} 640w, ${art(1280)} 1280w`} sizes="(max-width: 700px) 94vw, 65vw"
              width={picture.width} height={picture.height} alt="" loading="lazy" decoding="async" />}
      </div>
      <div className="case-credit">
        <h3>{item.brand}</h3>
        <span>{item.platform}</span>
        {metric && <p>{t(typeof metric === 'string' ? metric : metric.text)}</p>}
      </div>
    </Link>
  </article>
}

export function SoonTile({ brand, platform }: { brand: string; platform: string }) {
  const { t } = useLocale()
  return <article className="work-cover work-soon">
    <span>{platform} · Soon</span>
    <h3>{brand}</h3>
    <p>{t(brand === 'TMA' ? 'Пишу кейс. Стираю. Пишу' : 'Ещё чуть-чуть покручу')}</p>
  </article>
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
