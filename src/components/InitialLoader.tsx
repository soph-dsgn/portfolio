import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { waitForPrimaryFont, waitForReactLayout } from '../lib/criticalReadiness'
import './InitialLoader.css'

/** One continuous stroke covers the viewport, then its tail reveals the page. */
export function InitialLoader() {
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState<'cover' | 'reveal' | 'done'>(reduced ? 'done' : 'cover')

  useEffect(() => {
    if (phase !== 'cover' || reduced) return
    const reveal = () => {
      document.dispatchEvent(new Event('initial-ui-ready'))
      setPhase('reveal')
    }
    let cancelled = false
    const timeout = window.setTimeout(reveal, 2500)
    const stroke = document.querySelector('.initial-loader path')!
    const covered = Promise.allSettled(stroke.getAnimations().map(animation => animation.finished))
    void Promise.all([covered, waitForReactLayout(), waitForPrimaryFont()]).then(() => {
      if (!cancelled) reveal()
    })
    return () => {
      cancelled = true
      window.clearTimeout(timeout)
    }
  }, [phase, reduced])

  if (phase === 'done' || reduced) return null
  return <div className="initial-loader" data-phase={phase} role="status">
    <span className="sr-only">Загрузка</span>
    <svg viewBox="0 0 1000 800" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength="1" strokeLinecap="round" strokeLinejoin="round" fill="none"
        onAnimationEnd={event => {
          if (event.animationName === 'ink-reveal') setPhase('done')
        }}
        d="M-210 295 Q-5 15 190 -95
           Q280 -130 240 -45 Q35 95 -78 275
           Q-112 345 -20 290 Q170 90 455 -75
           Q550 -120 480 -35 Q140 200 -60 495
           Q-95 573 0 500 Q280 183 710 -60
           Q820 -108 724 -17 Q258 278 -45 725
           Q-82 815 13 732 Q388 285 975 -48
           Q1090 -100 1007 -10 Q433 345 68 855
           Q20 930 141 850 Q555 397 1070 159
           Q1150 142 1065 214 Q610 478 340 867
           Q300 938 418 860 Q748 525 1080 396
           Q1175 358 1097 432 Q802 618 614 861
           Q575 930 700 858 Q900 685 1105 619
           Q1160 625 1095 685 L805 950" />
    </svg>
  </div>
}
