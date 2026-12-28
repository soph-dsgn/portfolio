import { useRef, useLayoutEffect } from 'react'
import { Link } from 'react-router-dom'
import { profile } from '../data/portfolio'
import { useLocale } from '../i18n/locale'
import { publicAsset } from '../lib/publicAsset'
import { ShowcaseSettings } from './ShowcaseChrome'

export function StudioNav({ backTo }: { backTo?: string }) {
  const { t, locale } = useLocale()
  const header = useRef<HTMLElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (backTo) return
    const paper = document.querySelector<HTMLElement>('.studio-paper')
    const hero = document.querySelector<HTMLElement>('.studio-hero')
    const bar = header.current
    if (!paper || !hero || !bar) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const update = () => {
      frame = 0
      const { top, bottom } = paper.getBoundingClientRect()
      const barHeight = bar.offsetHeight
      const mid = barHeight / 2
      const height = hero.offsetHeight
      const clamp = (value: number) => Math.min(1, Math.max(0, value))
      const remaining = clamp(top / height)
      hero.style.opacity = reduced.matches ? '1' : String(remaining)
      if (hero.inert !== (remaining === 0)) hero.inert = remaining === 0
      const distance = height * .3
      paper.style.setProperty('--curve', String(reduced.matches ? 0 : clamp(top / distance)))
      bar.toggleAttribute('data-paper', top <= mid && bottom > mid)
      // Switch tint only when the overlay is transparent at the paper edge.
      const opacity = clamp(Math.min(-top, Math.abs(bottom - mid)) / barHeight)
      bar.style.setProperty('--bar-opacity', String(opacity))
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    reduced.addEventListener('change', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reduced.removeEventListener('change', schedule)
    }
  }, [backTo])
  const sections = <>
    <Link className="sc-dock-link" to={backTo ?? '/#cases'}>{backTo ? t('Назад') : t('Кейсы')}</Link>
    <Link className="sc-dock-link" to="/#concepts">{t('Концепты')}</Link>
    <Link className="sc-dock-link" to="/#experience">{t('Опыт')}</Link>
    <Link className="sc-dock-link" to="#contacts">{t('Контакты')}</Link>
  </>
  const socials = <>
    <a className="sc-dock-link" href={profile.email}>{t('Почта')}</a>
    <a className="sc-dock-link" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
    <a className="sc-dock-link" href={profile.telegram} target="_blank" rel="noreferrer">{t('Телеграм')}</a>
  </>
  return <header className="studio-header" ref={header}>
    <button className="studio-menu" popoverTarget="mobile-links">{locale === 'ru' ? 'Меню' : 'Menu'}</button>
    <div popover="auto" id="mobile-links" ref={menu}>
      <nav onClick={() => menu.current?.hidePopover()}>{sections}{socials}</nav>
    </div>
    <nav className="studio-sections sc-dock-group">{sections}</nav>
    <Link className="studio-mark" to={backTo ? '/' : '#intro'} aria-label={backTo ? t('На главную') : t('Только наверх')}>
      <img src={publicAsset('/optimized/home/avatar-square-480.webp')} width="64" height="64"
        alt={t('Фото Софьи Стрельченко')} fetchPriority="high" />
    </Link>
    <div className="studio-actions">
      <nav className="sc-dock-group">{socials}</nav>
      <ShowcaseSettings />
    </div>
  </header>
}
