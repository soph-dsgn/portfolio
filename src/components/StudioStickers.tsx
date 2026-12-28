import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { MotionValue } from 'framer-motion'
import { usePointerMotion } from '../lib/pointerMotion'
import { useLocale } from '../i18n/locale'

import { designs } from '../lib/stickerDesigns'
type Design = typeof designs[number]

export function Sticker({ design }: { design: Design }) {
  return <span aria-hidden="true" className={'decal decal-' + design}>
    {design === 'key' ? <b>4px</b> : design === 'grid' ? <b>UX</b> :
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {design === 'pointer' && <path d="M12 9L90 49 58 57 43 90Z" fill="#1763ff" stroke="white" strokeWidth="7" />}
        {design === 'pixel' && <path d="M15 30h10V20h15v10h20V20h15v10h10v25H75v10H65v10H55v10H45V75H35V65H25V55H15Z" fill="currentColor" stroke="none" />}
        {design === 'wire' && <g transform="rotate(22 50 50)" strokeWidth="2.4">
          <circle cx="50" cy="50" r="43"/><ellipse cx="50" cy="50" rx="26" ry="43"/>
          <path d="M7 50h86M50 7v86M13 28Q50 42 87 28M13 72Q50 58 87 72"/>
        </g>}
        {design === 'bezier' && <>
          <path d="M12 80Q50 -33 88 80M13 24h74" />
          <g fill="currentColor"><circle cx="13" cy="24" r="5"/><circle cx="87" cy="24" r="5"/><path d="M43 17h14v14H43zM6 74h12v12H6zM82 74h12v12H82z"/></g>
        </>}
        {design === 'spark' && <path d="M50 8Q53 47 92 50Q53 53 50 92Q47 53 8 50Q47 47 50 8" fill="currentColor"/>}
        {design === 'undo' && <path d="M38 27L16 48l22 21M19 48h43q24 0 19 26" strokeLinecap="round" strokeWidth="10"/>}
      </svg>}
  </span>
}

type Stamp = { id: number; left: number; top: number; design: Design; angle: number }

const tilt = (fraction: number) => (fraction - .5) * 110

// One canvas pixel controls one fixed dot. CSS supplies the round shape at screen resolution.
const spacing = 14
function useStampDots() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const point = useRef<{ x: number; y: number } | null>(null)
  const frame = useRef(0)
  const light = useRef(new Float32Array(0))
  const last = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function paint(time: number) {
    frame.current = 0
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const radius = 11
    const decay = Math.max(0, time - last.current) / 340
    const levels = light.current
    const pos = point.current
    let fading = false
    ctx.clearRect(0, 0, el.width, el.height)
    ctx.fillStyle = 'white'
    for (let y = 0; y < el.height; y++) {
      for (let x = 0; x < el.width; x++) {
        const i = y * el.width + x
        const distanceSq = pos ? ((x + .5 - pos.x) ** 2 + (y + .5 - pos.y) ** 2) / radius ** 2 : 1
        const target = Math.max(0, 1 - distanceSq)
        const level = Math.max(target, levels[i] - decay)
        levels[i] = level
        if (level <= 0) continue
        if (level > target) fading = true
        ctx.globalAlpha = level ** 2
        ctx.fillRect(x, y, 1, 1)
      }
    }
    last.current = time
    if (fading) frame.current = requestAnimationFrame(paint)
  }

  function illuminate(x: number, y: number, box: DOMRect) {
    const el = canvas.current
    if (!el) return
    const cols = Math.ceil(box.width / spacing), rows = Math.ceil(box.height / spacing)
    if (cols !== el.width || rows !== el.height || !light.current.length) {
      el.width = cols
      el.height = rows
      el.style.width = cols * spacing + 'px'
      el.style.height = rows * spacing + 'px'
      light.current = new Float32Array(cols * rows)
    }
    point.current = { x: x / spacing, y: y / spacing }
    schedule()
  }

  function schedule() {
    if (frame.current) return
    last.current = performance.now()
    frame.current = requestAnimationFrame(paint)
  }
  return { canvas, illuminate, fade: () => { point.current = null; schedule() } }
}

export function StampLayer({ focus }: { focus: MotionValue<number> }) {
  const { locale } = useLocale()
  const [stamps, setStamps] = useState<Stamp[]>([])
  const cursor = useRef<HTMLSpanElement>(null)
  const interactive = usePointerMotion()
  const { canvas, illuminate, fade } = useStampDots()
  const nextId = (stamps.at(-1)?.id ?? -1) + 1
  const ru = locale === 'ru'
  const move = (event: PointerEvent<HTMLButtonElement>) => {
    if (!interactive || event.pointerType !== 'mouse' || !cursor.current) return
    const button = event.currentTarget
    const box = button.getBoundingClientRect()
    const x = event.clientX - box.left, y = event.clientY - box.top
    illuminate(x, y, box)
    cursor.current.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
    cursor.current.style.setProperty('--tilt', tilt(x / box.width) + 'deg')
    const lettering = button.parentElement?.querySelector<SVGSVGElement>('.signature')
    if (lettering) {
      const bounds = lettering.getBoundingClientRect()
      const fraction = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width))
      focus.set(fraction * lettering.viewBox.baseVal.width)
    }
    button.dataset.active = 'true'
  }
  const leave = (event: PointerEvent<HTMLButtonElement>) => {
    fade()
    delete event.currentTarget.dataset.active
    if (interactive) focus.set(90)
  }
  return <>
    <button className="stamp-layer" type="button" aria-label={ru ? 'Добавить стикер' : 'Add a sticker'}
      onPointerEnter={move} onPointerMove={move} onPointerDown={move}
      onPointerLeave={leave} onPointerCancel={leave}
      onClick={event => {
        const rect = event.currentTarget.getBoundingClientRect()
        const id = nextId
        const left = event.detail ? (event.clientX - rect.left) / rect.width : [.19,.76,.32,.67][id % 4]
        const top = event.detail ? (event.clientY - rect.top) / rect.height : [.5,.63,.7,.42][id % 4]
        const angle = interactive && event.detail ? tilt(left) : id * 17 % 36 - 16
        setStamps(old => [...old.slice(-11), { id, left, top, angle, design: designs[id % designs.length] }])
      }}>
      {interactive && <canvas className="stamp-dots" ref={canvas} aria-hidden="true"
        style={{ maskSize: spacing + 'px ' + spacing + 'px' }} />}
      {stamps.map(({ id, left, top, design, angle }) =>
        <span key={id} className="stamp" style={{left:left * 100 + '%', top:top * 100 + '%', rotate:angle + 'deg'}}>
          <Sticker design={design}/>
        </span>)}
      <span ref={cursor} className="stamp-target" aria-hidden="true">
        {stamps.length ? <span className="stamp-preview" key={nextId}>
          <Sticker design={designs[nextId % designs.length]}/>
        </span> : <svg className="stamp-flower" viewBox="0 0 100 100" fill="none" stroke="white" strokeLinecap="round" strokeLinejoin="round">
          <path fill="white" fillOpacity=".11" strokeOpacity=".32" strokeDasharray="6 6" strokeLinecap="round" strokeWidth="1.5"
            d="M37 18Q50 1 63 18Q86 13 83 37Q100 50 83 63Q86 87 63 82Q50 99 37 82Q14 87 17 63Q0 50 17 37Q14 13 37 18Z"/>
          <path d="M40 50h20M50 40v20" strokeOpacity=".55" strokeWidth="2.4"/>
        </svg>}
      </span>
    </button>
    {stamps.length > 0 && <button className="clear-stamps" type="button" onClick={() => setStamps([])}>
      [ {ru ? 'отклеить всё' : 'peel them all off'} ]
    </button>}
  </>
}
