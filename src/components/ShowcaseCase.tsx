import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useLocale } from '../i18n/locale'
import { trackEvent } from '../lib/analytics'
import { publicAsset } from '../lib/publicAsset'
import type { ShowcaseCase } from '../data/showcaseCases'
import { GlowIcon } from './GlowIcon'
import { accentMetrics } from '../lib/textAccent'

const asset = (path: string) => publicAsset(path)

export function Check() {
  return <svg className="sc-check" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path d="M3.5 8.4 6.6 11.2 12.5 4.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}

export function Pills({ rows }: { rows: ReactNode[][] }) {
  return <div className="sc-pills">{rows.map((row, index) => <div className="sc-pill-row" key={index}>
    {row.map((pill, pillIndex) => <span className="sc-pill" key={pillIndex}>{pill}</span>)}
  </div>)}</div>
}

/** The product name inside a title, painted with the case light and led by its gradient tile; the rest stays plain. */
function withBrand(title: string, item: ShowcaseCase): ReactNode {
  const at = title.indexOf(item.brand)
  if (at < 0) return title
  return <>{title.slice(0, at)}<span className="sc-case-brand-group"><GlowIcon name={item.icon} tone="case" />
    <span className="sc-case-brand">{item.brand}</span></span>{title.slice(at + item.brand.length)}</>
}

/* ---------- Case card (1360 × 580): one component, cases described as data ---------- */

export function CaseCard({ item, page = false }: { item: ShowcaseCase; page?: boolean }) {
  const { t } = useLocale()
  const to = `/projects/${item.id}`
  const open = () => trackEvent('project_open', { project: item.id, location: 'home' })
  const art = (width: number) => asset(`/optimized/home/${item.art.stem}-${width}.webp`)
  // On the case page itself the card is the page header: an h1 without a self-link.
  const Heading = page ? 'h1' : 'h2'
  const Root = page ? 'header' : 'section'
  const light = { '--case-a': item.accent[0], '--case-b': item.accent[1] } as CSSProperties
  const card = <Root className={`sc-case${item.art.wide ? ' sc-case--wide-art' : ''}${page ? ' sc-case--page' : ''}`} style={light} aria-labelledby={`sc-${item.id}`}>
    <div className="sc-case-body">
      <Heading className="sc-case-title" id={`sc-${item.id}`}>{page ? withBrand(t(item.title), item) : <Link to={to} onClick={open}>{withBrand(t(item.homeTitle ?? item.title), item)}</Link>}</Heading>
      <ul className="sc-list">{(page ? item.points : item.homePoints ?? item.points).map(point => <li key={point}><Check />{t(point)}</li>)}</ul>
      {/* Metrics stay on the home card; inside the case the header lists role, platform and niche instead. */}
      {!page && <Pills rows={item.pills.map(row => row.map(pill => typeof pill === 'string'
        ? accentMetrics(t(pill), 'sc-metric-badge')
        : <>{accentMetrics(t(pill.text), 'sc-metric-badge')} <span>{t(pill.note)}</span></>))} />}
    </div>
    {page
      ? <div className="sc-case-art" aria-hidden="true"><img src={art(1280)} srcSet={`${art(640)} 640w, ${art(1280)} 1280w`}
        sizes="(max-width: 899px) 90vw, 600px" width={item.art.width} height={item.art.height} alt="" decoding="async" /></div>
      : <Link className="sc-case-art" to={to} tabIndex={-1} aria-hidden="true" onClick={open}>
        <img src={art(1280)} srcSet={`${art(640)} 640w, ${art(1280)} 1280w`} sizes="(max-width: 899px) 90vw, 600px"
          width={item.art.width} height={item.art.height} alt="" loading="lazy" decoding="async" />
      </Link>}
  </Root>
  if (page) return card
  // Holographic light spilling out under the block's bottom edge; a sibling, because the card clips its own art.
  return <>
    <div className="sc-halo" style={light} aria-hidden="true" />
    {card}
  </>
}

