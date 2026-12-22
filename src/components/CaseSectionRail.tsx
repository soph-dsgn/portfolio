import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useLocale } from '../i18n/locale'

type RailSection = { id: string; title: string }

/** Fixed section links on desktop, with the same reading progress along the top on mobile. */
export function CaseSectionRail({ sections }: { sections: RailSection[] }) {
  const { t } = useLocale()
  const nav = useRef<HTMLElement>(null)
  const [state, setState] = useState(() => ({ active: '', visible: false }))

  useEffect(() => {
    const element = nav.current
    if (!element) return
    let frame = 0
    const measure = () => {
      frame = 0
      const nodes = sections.map(section => document.getElementById(section.id))
      if (nodes.some(node => !node)) return
      // The reading line sits at 40% of the screen and slides to the bottom over the last screenful,
      // so the final section fills completely once the page is scrolled to the end.
      const remaining = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight)
      const end = Math.min(1, Math.max(0, 1 - remaining / (window.innerHeight * 0.6)))
      const anchor = window.innerHeight * (0.4 + 0.6 * end)
      const boxes = nodes.map(node => node!.getBoundingClientRect())
      let active = ''
      boxes.forEach((box, index) => {
        const fill = Math.min(1, Math.max(0, (anchor - box.top) / box.height))
        // Written straight to the DOM on every frame of scroll; React never sets these styles.
        const link = element.children[index] as HTMLElement | undefined
        link?.style.setProperty('flex-grow', String(Math.round(box.height)))
        link?.style.setProperty('--fill', fill.toFixed(4))
        if (box.top <= anchor && box.bottom > anchor) active = sections[index].id
        if (end >= 1 && index === boxes.length - 1 && box.bottom <= anchor) active = sections[index].id
      })
      const visible = boxes[0].top < window.innerHeight * 0.75 && boxes[boxes.length - 1].bottom > window.innerHeight * 0.25
      setState(current => current.active === active && current.visible === visible ? current : { active, visible })
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure) }
    const observer = new ResizeObserver(schedule)
    sections.forEach(section => { const node = document.getElementById(section.id); if (node) observer.observe(node) })
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    measure()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [sections])

  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id)
    if (!target) return
    event.preventDefault()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    history.replaceState(history.state, '', `#${id}`)
  }

  return <nav ref={nav} className="scc-rail" aria-label={t('Разделы кейса')} data-visible={state.visible}>
    {sections.map(section => <a key={section.id} href={`#${section.id}`} aria-label={t(section.title)} aria-current={state.active === section.id ? 'location' : undefined}
      onClick={event => go(event, section.id)}>
      <span className="scc-rail-bar" aria-hidden="true" />
      <span className="scc-rail-label">{t(section.title)}</span>
    </a>)}
  </nav>
}
