import { useLayoutEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { StoryFooterRow, StoryHeader } from '../components/StoryChrome'
import { MoscowSkyline } from '../components/StoryScenes'
import { OpeningGarden } from '../components/OpeningGarden'
import { experience, profile, projects, toolLogos, type Project } from '../data/portfolio'
import { useLocale } from '../i18n/locale'
import { trackEvent } from '../lib/analytics'
import { publicAsset } from '../lib/publicAsset'
import { moveScene, resetScene } from '../lib/storyPointer'

const orderedProjects = ['partner-portal', 'skywallet', 'concepts'].flatMap(id => projects.filter(project => project.id === id))
const covers = {
  'partner-portal': { stem: 'home/story-partner', widths: [800, 1600] },
  skywallet: { stem: 'home/story-skywallet', widths: [640, 1280] },
  concepts: { stem: 'concepts/cover', widths: [800, 1600] },
} as const
const currentJob = experience[experience.length - 1]
const stackTools = ['figma', 'protopie', 'miro'].flatMap(id => toolLogos.filter(tool => tool.id === id))

function ProjectFeature({ project }: { project: Project }) {
  const { t } = useLocale()
  const { key } = useLocation()
  const cover = covers[project.id as keyof typeof covers]
  const file = (width: number) => publicAsset(`optimized/${cover.stem}-${width}.png`)
  const dimensions = project.id === 'skywallet' ? { width: 3133, height: 3210 } : project.coverDimensions
  const open = () => trackEvent('project_open', { project: project.id, location: 'home' })
  return <article className={`story-project story-project--${project.id}`}>
    <Link className="story-project-visual" to={`/projects/${project.id}`} state={{ homeEntryKey: key }} tabIndex={-1}
      aria-hidden="true" onPointerMove={moveScene} onPointerLeave={resetScene} onClick={open} data-sound-hover>
      <img src={file(cover.widths[0])} srcSet={cover.widths.map(width => `${file(width)} ${width}w`).join(', ')}
        sizes="(max-width: 630px) 31vw, 185px" alt=""
        width={dimensions?.width} height={dimensions?.height} loading="lazy" decoding="async" />
    </Link>
    <h3><Link to={`/projects/${project.id}`} state={{ homeEntryKey: key }} onClick={open}>{t(project.title)}</Link></h3>
    <p className="sr-only">{t(project.description)}</p>
  </article>
}

function NowCard() {
  const { t } = useLocale()
  const rows: [string, string][] = [
    ['Работаю в', t(currentJob.company)],
    ['Фокус', 'FinTech / Crypto · B2B / B2C'],
    ['Инструменты', stackTools.map(tool => tool.label).join(', ')],
    ['Город', t('Москва')],
  ]
  return <section className="story-now" id="about" aria-labelledby="story-now">
    <div className="story-now-body">
      <h2 id="story-now">{t('Сейчас')}</h2>
      <dl>{rows.map(([label, value]) => <div key={label}><dt>{t(label)} —</dt><dd>{value}</dd></div>)}</dl>
      <p className="story-status"><span aria-hidden="true" />{t('Открыта к предложениям')}</p>
    </div>
    <ul className="story-stack" aria-hidden="true">
      {stackTools.map(tool => <li key={tool.id}><img src={tool.src} alt="" width="56" height="56" loading="lazy" decoding="async" /></li>)}
    </ul>
  </section>
}

export function PortfolioHome() {
  const { t, locale } = useLocale()
  const [landmark, setLandmark] = useState(false)
  const english = locale === 'en'
  const contact = () => { trackEvent('contact_click', { location: 'home' }); trackEvent('telegram_click', { location: 'home' }) }
  useLayoutEffect(() => { document.title = `${t(profile.name)} — ${profile.role}` }, [t])
  return <main className="portfolio-story" id="main-content" tabIndex={-1}>
    <StoryHeader />
    <div className="story-wrap story-stage"><OpeningGarden /></div>
    <section className="story-intro story-wrap" aria-labelledby="story-title">
      <h1 id="story-title">{profile.role}</h1>
      <p>{t('Привет')}! {t('я — Соня!')} {t(profile.about)}</p>
      <p>{t('Продуктовый & UX/UI дизайнер')} {t('с опытом B2B/B2C, запуском')} {t('и развитием цифровых продуктов')}. <a
        href={profile.telegram} target="_blank" rel="noreferrer" onClick={contact}>{t('Связаться')}</a>.</p>
    </section>
    <div className="story-wrap"><NowCard /></div>
    <section className="story-section story-wrap" id="experience" aria-labelledby="story-experience">
      <div className="story-section-heading"><h2 id="story-experience">{t('Опыт работы')}</h2><Link to="/experience">{t('Подробнее')} →</Link></div>
      <ul className="story-rows">{[...experience].reverse().map(item => <li key={item.company}>
        <Link to="/experience"><span>{t(item.company)} <span className="story-row-role">· {t(item.role)}</span></span><span className="story-row-date">{t(item.period)}</span></Link>
      </li>)}</ul>
    </section>
    <section className="story-section story-wrap" id="work" aria-labelledby="story-work">
      <div className="story-section-heading"><h2 id="story-work">{t('Избранные работы')}</h2><Link to="/projects/concepts">{t('Концепты')} →</Link></div>
      <div className="story-projects">{orderedProjects.map(project => <ProjectFeature key={project.id} project={project} />)}</div>
    </section>
    <footer className="story-finale story-wrap" id="contacts">
      <StoryFooterRow location="contacts" />
      <div className="story-city" onPointerMove={moveScene} onPointerLeave={resetScene}>
        <button type="button" className="story-city-hotspot" aria-expanded={landmark} aria-controls="story-city-caption"
          aria-label={english ? 'Moscow skyline' : 'Панорама Москвы'} onClick={() => setLandmark(value => !value)} data-sound-hover>
          <MoscowSkyline />
        </button>
        <div id="story-city-caption" className="story-city-caption" data-visible={landmark}>
          <p>{english ? 'Moscow State University · Moscow' : 'Главное здание МГУ · Москва'}</p>
          <p>{t('Это конец сайта, но,')} {t('может, начало')} {t('чего-то классного?')}</p>
        </div>
      </div>
    </footer>
  </main>
}
