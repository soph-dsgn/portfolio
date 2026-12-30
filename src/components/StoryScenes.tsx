import { useEffect, useRef } from 'react'
import { useReducedMotion, useScroll, useMotionValueEvent } from 'framer-motion'

export function MoscowSkyline() {
  const stage = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start end', 'end start'] })
  useMotionValueEvent(scrollYProgress, 'change', value => {
    if (!reduced) stage.current?.style.setProperty('--city-scroll', String(.5 - value))
  })
  useEffect(() => {
    const element = stage.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        element.dataset.arrived = 'true'
        observer.disconnect()
      }
    }, { threshold: .16 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return <div className="moscow-skyline" ref={stage} aria-hidden="true">
    <svg viewBox="0 38 1200 412" preserveAspectRatio="xMidYMax meet">
      <defs>
        <pattern id="skyline-dots" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".72" fill="var(--text-primary)" opacity=".38" />
          <circle cx="3.5" cy="3.5" r=".45" fill="var(--text-primary)" opacity=".28" />
        </pattern>
        <pattern id="skyline-windows" width="13" height="19" patternUnits="userSpaceOnUse">
          <path d="M4 4h3v7H4z" fill="var(--text-primary)" opacity=".52" />
        </pattern>
      </defs>
      <g className="skyline-layer skyline-layer--back">
        <path d="M0 352H1200M0 290H1200M0 228H1200" stroke="currentColor" opacity=".12" strokeDasharray="1 6" />
        <path fill="url(#skyline-dots)" d="M24 281l32-12 47-3 38-21 32 5 24 13 50 4 35 14Zm743-148 48-13 32-17 52 6 31 12 55 12Z" />
        <path fill="url(#skyline-dots)" d="M102 417l7-187 8-8h11v-12h-10v-13h13l3-88h3l3 88h12v13h-9v12h12l8 8 7 187Z" />
        <path d="M136 98v20" stroke="var(--accent-primary)" strokeWidth="2" />
        <path fill="url(#skyline-dots)" d="M810 418V213l50-15 14 8v212Zm70 0V167l42-21 29 8v264Zm78 0V210l28-22 18-39 21 19 17 37v213Zm90 0V235l33-15 33 11v187Z" />
        <path fill="none" stroke="currentColor" opacity=".28" d="M825 217v167m18-172v172m55-218v218m20-229v229m14-225v225m39-168 58-25m-58 57 62-26m-62 57 63-26m-63 57 63-26m-63 57 63-26m-63 57 63-26" />
      </g>
      <g className="skyline-layer skyline-layer--middle">
        <path fill="var(--skyline-fill)" stroke="currentColor" strokeOpacity=".38" d="M224 437v-64h64v-18h63v-22h38v-42h41v-21h45v-43h24v-30h27v-24h23v-40h13v-21h14V79h5V55h4v24h5v33h14v21h13v40h23v24h27v30h24v43h45v21h41v42h38v22h63v18h64v64Z" />
        <path fill="url(#skyline-windows)" d="M242 381h687v57H242zm109-39h469v39H351zm56-39h357v39H407zm40-24h276v24H447zm48-43h180v44H495zm29-31h121v31H524zm30-33h61v31h-61z" />
        <path fill="none" stroke="currentColor" opacity=".55" d="M224 373h718m-654-18h590m-527-22h464m-426-42h388m-347-21h305m-260-43h216m-192-30h168m-141-24h114m-91-40h68m-41-21h14m-39 324V268m72 168V268m-36-57v203" />
        <path fill="var(--accent-primary)" d="m583 46 2.3 5.5 5.7.5-4.3 3.7 1.3 5.5-5-3-5 3 1.3-5.5L575 52l5.7-.5Z" />
      </g>
      <g className="skyline-layer skyline-layer--front">
        <path fill="var(--surface-primary)" stroke="currentColor" strokeOpacity=".38" d="M-30 446v-60h72v-18h26v-15h62v15h22v29h32v-16h76v28h62v12h472v-13h60v-23h73v12h30v-31h37v-15h81v15h29v22h116v58Z" />
        <path fill="url(#skyline-windows)" d="M0 402h317v27H0zm81-37h52v37H81zm783 42h336v27H864zm143-40h61v41h-61z" />
        <path d="M0 445h1200" stroke="currentColor" opacity=".3" />
      </g>
    </svg>
  </div>
}
