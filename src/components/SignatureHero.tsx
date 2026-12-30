import { useEffect } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { StampLayer } from './StudioStickers'
import { profile } from '../data/portfolio'
import { useLocale } from '../i18n/locale'
import { StudioNav } from './StudioNav'

// Crossfade fixed blur levels across the pen strokes. The same gradient
// travels over each layer, mirrored either side of the cursor's x position.
const passes = [
  { id: 'soft', blur: 22, color: 'var(--brand-blue)', weights: [1, .84, .24, 0, 0] },
  { id: 'middle', blur: 10, color: 'var(--brand-mid)', weights: [0, .16, .72, .46, 0] },
  { id: 'sharp', blur: 2, color: 'var(--brand-light)', weights: [0, 0, .04, .54, 1] },
]

// Each stroke gets a share of the same pen movement proportional to its length.
// A short overlap lets the next stroke fade in before the previous tip stops.
const strokes = [
  { start: 0, end: .24, d: 'M216 136 C276 17 95 54 54 214 C17 367 217 287 289 174' },
  { start: .195, end: .41, d: 'M337 145 C281 110 190 288 282 287 C354 286 392 119 326 146 C300 161 362 233 454 167' },
  { start: .365, end: .65, d: 'M510 164 C468 80 372 273 438 284 C514 296 564 86 567 61 L480 350' },
  { start: .605, end: .80, d: 'M543 194 C671 21 695 283 544 278 C621 290 666 229 722 166' },
  { start: .76, end: 1, d: 'M800 166 C760 80 632 289 717 284 C763 282 806 189 821 147 C777 288 810 331 905 216' },
]

function PenStroke({ stroke, progress }: { stroke: typeof strokes[number]; progress: MotionValue<number> }) {
  const { start, end, d } = stroke
  const pathLength = useTransform(progress, [start, end], [0, 1])
  const opacity = useTransform(progress, [start, start + .05], [0, 1])
  return <motion.path d={d} style={{ pathLength, opacity }} />
}

function Signature({ focus }: { focus: MotionValue<number> }) {
  const reduced = useReducedMotion()
  const progress = useMotionValue(reduced ? 1 : 0)

  useEffect(() => {
    if (reduced) {
      progress.set(1)
      return
    }
    const drawing = animate(progress, 1, { duration: 1.65, ease: [.3, .08, .68, 1] })
    if (document.querySelector('.initial-loader[data-phase=cover]')) drawing.pause()
    const start = () => drawing.play()
    document.addEventListener('initial-ui-ready', start, { once: true })
    return () => {
      document.removeEventListener('initial-ui-ready', start)
      drawing.stop()
    }
  }, [progress, reduced])

  return <svg className="signature" viewBox="0 0 940 390" aria-hidden="true">
    <defs>
      <g id="lettering" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="60">
        {strokes.map(stroke => <PenStroke key={stroke.d} stroke={stroke} progress={progress} />)}
      </g>
      {passes.map(({ id, weights }) => <linearGradient key={id} id={'fade-' + id}
        gradientUnits="userSpaceOnUse" x1="0" x2="1100" spreadMethod="reflect">
        {weights.map((opacity, i) => <stop key={i} offset={i * .125}
          stopColor="white" stopOpacity={opacity} />)}
        <stop offset="1" stopColor="white" stopOpacity={weights.at(-1)} />
      </linearGradient>)}
      {passes.map(({ id }) => <mask key={id} id={'depth-' + id} maskUnits="userSpaceOnUse"
        x="-100" y="-100" width="1140" height="590">
        <motion.rect className="signature-band" style={{ x: focus }} x="-1100" y="-100"
          width="2200" height="590" fill={'url(#fade-' + id + ')'} />
      </mask>)}
    </defs>
    {passes.map(({ id, blur, color }) => <g key={id} mask={'url(#depth-' + id + ')'}
      style={{ mixBlendMode: 'plus-lighter' }}>
      <use href="#lettering" stroke={color} style={{ filter: 'blur(' + blur + 'px)' }} />
    </g>)}
  </svg>
}

export function SignatureHero() {
  const { t } = useLocale()
  const focus = useSpring(90, { duration: 500, bounce: .2 })
  return <>
    <StudioNav />
    <section className="studio-hero" aria-labelledby="sc-title">
      <StampLayer focus={focus} />
      <div className="studio-center">
        <a className="studio-availability" href={profile.telegram} target="_blank" rel="noreferrer">
          [ {t('псс, я открыта к офферам')} ]
        </a>
        <h1 id="sc-title">
          <span className="studio-name">{t(profile.name)}</span>
          <span className="sr-only"> — {t('Софа')}</span>
          <Signature focus={focus} />
        </h1>
        <p>UX/UI &amp; Product Designer</p>
        <p>{t('Moscow based / FinTech и B2B / 4px enjoyer')}</p>
      </div>
    </section>
  </>
}
