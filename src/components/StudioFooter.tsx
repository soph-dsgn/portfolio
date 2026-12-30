import { AnalyticsSettingsButton } from './PrivacySettings'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { profile } from '../data/portfolio'
import { useLocale } from '../i18n/locale'
import { designs } from '../lib/stickerDesigns'
import { ArrowIcon } from './ArrowIcon'
import { Sticker } from './StudioStickers'

function StickerTray() {
  const ref = useRef<HTMLDivElement>(null)
  const { locale } = useLocale()
  useEffect(() => {
    const tray = ref.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let stop: (() => void) | undefined
    let visible = false
    let version = 0
    const refresh = async () => {
      const current = ++version
      stop?.()
      stop = undefined
      tray.inert = true
      if (!visible || reduced.matches) return
      const { dropStickers } = await import('../lib/dropStickers')
      if (current === version) {
        stop = dropStickers(tray)
        tray.inert = false
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return
      visible = entry.isIntersecting
      refresh()
    }, { threshold: .12 })
    const resize = new ResizeObserver(refresh)
    resize.observe(tray)
    observer.observe(tray)
    reduced.addEventListener('change', refresh)
    return () => {
      version++
      observer.disconnect()
      resize.disconnect()
      reduced.removeEventListener('change', refresh)
      stop?.()
    }
  }, [])
  return <div ref={ref} className="sticker-tray" inert>
    {[...designs,...designs.slice(3,9)].map((design,i) =>
      <button key={i} type="button" className="toss" aria-label={(locale === 'ru' ? 'Подбросить стикер ' : 'Toss sticker ') + (i+1)}>
        <Sticker design={design}/>
      </button>)}
  </div>
}

export function StudioFooter() {
  const { t } = useLocale()
  return <footer className="studio-end">
    <div className="end-top">
      <h2>{t(profile.name)}</h2>
      <Link to="#intro"><ArrowIcon direction="up" decorative />{t('Только наверх')}</Link>
    </div>
    <div className="end-links">
      <p>© 2026, {t('всё это накликала Софа')}</p>
      <nav>
        <Link to="/#cases">{t('Кейсы')}</Link>
        <Link to="/#concepts">{t('Концепты')}</Link>
        <Link to="/#experience">{t('Опыт')}</Link>
      </nav>
      <nav>
        <Link to="/copyright">{t('Авторские права')}</Link>
        <Link to="/privacy">{t('Политика конфиденциальности')}</Link>
        <AnalyticsSettingsButton />
        {profile.cv ? <a href={profile.cv}>{t('Резюме')}</a> : <span>{t('Резюме')} — {t('скоро')}</span>}
      </nav>
      <nav>
        <a href={profile.telegram} target="_blank" rel="noreferrer">{t('Телеграм')}</a>
        <a href={profile.email}>{t('Почта')}</a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
      </nav>
    </div>
    <StickerTray />
  </footer>
}
