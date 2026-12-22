import { FocusHeading } from '../components/FocusHeading'
import { useMotionSystem } from '../lib/motion'
import { SignatureHero } from '../components/SignatureHero'
import '../styles/studio.css'
import '../styles/studioMotion.css'
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { profile, projects } from '../data/portfolio'
import { useLocale } from '../i18n/locale'
import { trackEvent } from '../lib/analytics'
import { publicAsset } from '../lib/publicAsset'
import { Icon } from '../components/Icon'
import { StudioContact } from '../components/StudioContact'
import { CaseTile, SoonTile } from '../components/ShowcaseCase'
import { showcaseCases } from '../data/showcaseCases'
import { useUISound } from '../lib/soundContext'
import { StudioExperience } from '../components/StudioExperience'
import { StudioFooter } from '../components/StudioFooter'
import { useViewportVideo } from '../hooks/useViewportVideo'

const asset = (path: string) => publicAsset(path)

/* ---------- UI concepts: shared data and playback ---------- */

const conceptVideos = projects.find(project => project.id === 'concepts')?.videos ?? []
/** The gallery and the full-screen preview share this order. */
const conceptOrder = [
  { id: 'uglycash', drift: -5 },
  { id: 'sales-analytics', drift: 6 },
  { id: 'train-tickets', drift: -13 },
  { id: 'visual-collection', drift: 9 },
  { id: 'calendar', drift: -6 },
  { id: 'energy', drift: -10 },
  { id: 'messenger', drift: 6 },
]
const conceptPosters: Record<string, string> = { 'sales-analytics': '/optimized/concepts/poster-2-960.jpg' }

function ConceptCover({ id, onOpen }: { id: string; onOpen: () => void }) {
  const { t } = useLocale()
  const index = conceptVideos.findIndex(entry => entry.id === id)
  const item = conceptVideos[index]
  const { video } = useViewportVideo(0.25)
  if (!item) return null
  return <button type="button" className="work-cover sc-slide-open" data-sound-skip
    aria-label={t('Открыть превью') + ': ' + t(item.title)} aria-haspopup="dialog" onClick={onOpen}>
    <video ref={video} src={asset(`/optimized/concepts/videos/${index + 1}-960.mp4?v=20261207`)}
      poster={conceptPosters[id] ? asset(conceptPosters[id]) : item.poster} muted loop playsInline
      preload="none" width="960" height="720" aria-hidden="true" tabIndex={-1} />
  </button>
}

/** Card that leans toward the cursor in 3D (±3.5°, 4px drift, 1.008 scale), easing back when the pointer leaves. */
function useTiltCard() {
  const spring = { stiffness: 170, damping: 22, mass: 0.6 }
  const rotateX = useSpring(0, spring), rotateY = useSpring(0, spring)
  const x = useSpring(0, spring), y = useSpring(0, spring), scale = useSpring(1, spring)
  const enabled = useMotionValue(typeof window !== 'undefined'
    && window.matchMedia('(hover: hover) and (pointer: fine)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const move = (event: React.PointerEvent<HTMLElement>) => {
    if (!enabled.get()) return
    const box = event.currentTarget.getBoundingClientRect()
    const dx = ((event.clientX - box.left) / Math.max(box.width, 1) - 0.5) * 2
    const dy = ((event.clientY - box.top) / Math.max(box.height, 1) - 0.5) * 2
    rotateX.set(-3.5 * dy); rotateY.set(3.5 * dx); x.set(4 * dx); y.set(4 * dy); scale.set(1.008)
  }
  const leave = () => { rotateX.set(0); rotateY.set(0); x.set(0); y.set(0); scale.set(1) }
  return { style: { rotateX, rotateY, x, y, scale, transformPerspective: 1100 }, move, leave }
}

/** Concept preview: no panel, just the floating card over a frosted page. Native dialog keeps focus, Esc and focus return. */
function ConceptPreview({ index, direction, onClose, onStep }: {
  index: number; direction: 1 | -1; onClose: () => void; onStep: (direction: 1 | -1) => void
}) {
  const { t } = useLocale()
  const { play } = useUISound()
  const dialog = useRef<HTMLDialogElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const tilt = useTiltCard()
  const item = conceptVideos.find(entry => entry.id === conceptOrder[index].id)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
  }, [])
  useEffect(() => {
    const element = video.current
    if (!element) return
    if (playing) element.play().catch((error: DOMException) => { if (error.name === 'NotAllowedError') setPlaying(false) })
    else element.pause()
  }, [playing, index])
  if (!item) return null
  const title = t(item.title)
  return <dialog ref={dialog} className="sc-preview" aria-labelledby="sc-preview-title"
    onClose={() => { play('close'); onClose() }}
    onClick={event => { if (event.target === event.currentTarget || (event.target as HTMLElement).classList.contains('sc-preview-stage')) dialog.current?.close() }}
    onKeyDown={event => {
      if (event.key === 'ArrowRight') { event.preventDefault(); onStep(1) }
      if (event.key === 'ArrowLeft') { event.preventDefault(); onStep(-1) }
    }}>
    <div className="sc-preview-stage">
      <AnimatePresence mode="popLayout" initial={true} custom={direction}>
        <motion.div key={item.id} className="sc-preview-card" custom={direction}
          initial={{ opacity: 0, x: direction * 60, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
          exit={{ opacity: 0, x: direction * -60, scale: 0.97 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
          <motion.div className="sc-preview-tilt" style={tilt.style} onPointerMove={tilt.move} onPointerLeave={tilt.leave}
            onPointerDown={event => { if (event.pointerType === 'touch') swipe.current = { x: event.clientX, y: event.clientY } }}
            onPointerUp={event => {
              const start = swipe.current; swipe.current = null
              if (!start) return
              const dx = event.clientX - start.x, dy = event.clientY - start.y
              if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) onStep(dx < 0 ? 1 : -1)
            }}>
            <video ref={video} src={item.src} poster={conceptPosters[item.id] ? asset(conceptPosters[item.id]) : item.poster}
              muted loop playsInline preload="auto" width={item.width} height={item.height} aria-label={title} />
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
    <button type="button" className="sc-preview-button sc-preview-button--close" aria-label={t('Закрыть')} onClick={() => dialog.current?.close()}><Icon name="close" /></button>
    <button type="button" className="sc-preview-button sc-preview-button--prev" aria-label={t('Предыдущий концепт')} onClick={() => onStep(-1)}><Icon name="arrow-left" /></button>
    <button type="button" className="sc-preview-button sc-preview-button--next" aria-label={t('Следующий концепт')} onClick={() => onStep(1)}><Icon name="arrow-left" className="sc-flip" /></button>
    <div className="sc-preview-bar">
      <h2 id="sc-preview-title">{title}</h2>
      <span className="sc-preview-count" aria-hidden="true">{index + 1} / {conceptOrder.length}</span>
      <button type="button" className="sc-preview-toggle" aria-pressed={playing} aria-label={t(playing ? 'Пауза' : 'Воспроизвести') + ': ' + title}
        onClick={() => setPlaying(value => !value)}><Icon name={playing ? 'pause' : 'play'} /></button>
    </div>
  </dialog>
}

/** Measure the stationary slot so the cover's own movement never feeds back into scroll progress. */
function Reel({ drift, children }: { drift: number; children: ReactNode }) {
  const slot = useRef<HTMLDivElement>(null)
  const { reduced, adaptive } = useMotionSystem()
  const { scrollYProgress } = useScroll({ target: slot, offset: ['start end', 'end start'] })
  const travel = adaptive ? drift * .45 : drift
  const y = useTransform(scrollYProgress, [0, 1], [travel + '%', -travel + '%'])
  return <div ref={slot} className="work-slot">
    <motion.div style={reduced ? undefined : { y }}>{children}</motion.div>
  </div>
}

function ConceptGallery() {
  const { play } = useUISound()
  const [open, setOpen] = useState<number | null>(null)
  const [direction, setDirection] = useState<1 | -1>(1)
  const count = conceptOrder.length
  return <>
    <div className="work-gallery">
      {conceptOrder.map(({ id, drift }, index) => <Reel key={id} drift={drift}>
        <ConceptCover id={id} onOpen={() => {
          setDirection(1); setOpen(index); play('open'); trackEvent('project_open', { project: 'concepts', location: 'home-slider' })
        }} />
      </Reel>)}
    </div>
    {open !== null && <ConceptPreview index={open} direction={direction} onClose={() => setOpen(null)}
      onStep={step => { setDirection(step); setOpen(value => value === null ? value : (value + step + count) % count) }} />}
  </>
}

/** Let the work pass in front of its title. Anchor both effects to layout, not the transformed cards. */
function WorkSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const section = useRef<HTMLElement>(null)
  const { reduced } = useMotionSystem()
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'start -0.3'] })
  // Crossfade two focal planes without recomputing a blur at every scroll position.
  const sharp = useTransform(scrollYProgress, [.06, .48], [1, 0])
  const soft = useTransform(scrollYProgress, [.06, .42, .88], [0, .68, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [1, .9])
  return <section ref={section} id={id} aria-labelledby={id + '-title'}>
    <motion.h2 className="studio-title" id={id + '-title'} style={reduced ? undefined : { scale }}>
      <motion.span style={reduced ? undefined : { opacity: sharp }}>
        <FocusHeading text={title} once />
      </motion.span>
      {!reduced && <motion.span className="studio-title-blur" aria-hidden="true" style={{ opacity: soft }}>{title}</motion.span>}
    </motion.h2>
    {children}
  </section>
}

export function ShowcaseHome() {
  const { t } = useLocale()
  useLayoutEffect(() => { document.title = `${t(profile.name)} — ${profile.role}` }, [t])
  return <>
    <main className="sc studio" id="main-content" tabIndex={-1}>
      <div id="intro">
        <SignatureHero />
        <div className="studio-paper">
          <WorkSection id="cases" title={t('Это я по работе')}>
            <div className="work-gallery">
              <Reel drift={-5}><CaseTile item={showcaseCases['partner-portal']} /></Reel>
              <Reel drift={6}><CaseTile item={showcaseCases.skywallet} /></Reel>
              <Reel drift={-12}><SoonTile brand="TMA" platform="Telegram" /></Reel>
              <Reel drift={9}><SoonTile brand="White Label" platform="Web" /></Reel>
            </div>
          </WorkSection>
          <WorkSection id="concepts" title={t('А это я по фану')}>
            <ConceptGallery />
          </WorkSection>
        </div>
      </div>
      <StudioExperience />
      <div id="contacts">
        <StudioContact />
        <StudioFooter />
      </div>
    </main>
  </>
}
