import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { MotionValue } from 'framer-motion'
import { usePointerMotion } from '../lib/pointerMotion'
import { useLocale } from '../i18n/locale'

import { publicAsset } from '../lib/publicAsset'
import { designs } from '../lib/stickerDesigns'
type Design = typeof designs[number]

export function Sticker({ design }: { design: Design }) {
  return <img className="decal" src={publicAsset('/stickers/' + design + '.webp')}
    width="120" height="120" alt="" draggable={false} />
}

type Stamp = { id: number; left: number; top: number; design: Design; angle: number }

const tilt = (fraction: number) => (fraction - .5) * 110

// A single grid bends towards two drifting focal points and the pointer.
function useStampDots(enabled: boolean) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const node = canvas.current
    const context = node?.getContext('2d')
    if (!enabled || !node || !context) return
    const el = node, ctx = context

    let width = 0, height = 0, frame = 0, last = 0, phase = 0
    let x = 0, y = 0, intensity = 0
    const spacing = 20

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = el.clientWidth
      height = el.clientHeight
      el.width = Math.round(width * ratio)
      el.height = Math.round(height * ratio)
      ctx.fillStyle = getComputedStyle(el).getPropertyValue('--brand-light').trim()
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      sync()
    }

    function paint(time: number) {
      frame = requestAnimationFrame(paint)
      const dt = Math.min(50, time - last)
      last = time
      phase += dt * .00042
      const target = pointer.current
      if (target) {
        const ease = intensity < .01 ? 1 : 1 - Math.exp(-dt / 85)
        x += (target.x - x) * ease
        y += (target.y - y) * ease
      }
      intensity += ((target ? 1 : 0) - intensity) * (1 - Math.exp(-dt / (target ? 115 : 240)))

      const shiftX = (x / width - .5) * intensity
      const shiftY = (y / height - .5) * intensity
      const side = width * (.16 + .075 * Math.sin(phase))
      const rise = height * (.5 + .18 * Math.cos(phase * 1.3))
      const radius = Math.min(290, width * .27)
      const fields = [
        [side - shiftX * 52, rise - shiftY * 44, radius, .54],
        [width - side - shiftX * 52, height - rise - shiftY * 44, radius, .54],
        [x, y, 184, intensity],
      ]

      ctx.clearRect(0, 0, width, height)
      for (let j = spacing / 2 - shiftY * 14; j < height + spacing; j += spacing) {
        for (let i = spacing / 2 - shiftX * 14; i < width + spacing; i += spacing) {
          let dx = 0, dy = 0, light = 0
          for (const [cx, cy, r, strength] of fields) {
            const u = cx - i, v = cy - j
            const falloff = 1 - (u * u + v * v) / (r * r)
            if (falloff <= 0) continue
            const weight = strength * falloff ** 3
            dx += u * weight
            dy += v * weight
            light += weight
          }
          if (light < .015) continue
          ctx.globalAlpha = Math.min(.54, light * .5)
          ctx.beginPath()
          ctx.arc(i + dx * .26, j + dy * .26, .65 + .22 * light, 0, 2 * Math.PI)
          ctx.fill()
        }
      }
    }

    function sync() {
      const visible = width && height && !document.hidden && window.scrollY < height
      if (visible && !frame) frame = requestAnimationFrame(paint)
      if (!visible && frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    window.addEventListener('scroll', sync, { passive: true })
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', sync)
      document.removeEventListener('visibilitychange', sync)
      cancelAnimationFrame(frame)
      pointer.current = null
    }
  }, [enabled])

  function setPointer(point: { x: number; y: number } | null) {
    pointer.current = point
  }
  return { canvas, setPointer }
}

export function StampLayer({ focus }: { focus: MotionValue<number> }) {
  const { locale } = useLocale()
  const [stamps, setStamps] = useState<Stamp[]>([])
  const layer = useRef<HTMLButtonElement>(null)
  const [peeling, setPeeling] = useState(false)
  const cursor = useRef<HTMLSpanElement>(null)
  const interactive = usePointerMotion()
  const { canvas, setPointer } = useStampDots(interactive)
  const nextId = (stamps.at(-1)?.id ?? -1) + 1
  const ru = locale === 'ru'
  async function peelAll() {
    const button = layer.current
    if (!button || peeling) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStamps([])
      return
    }

    setPeeling(true)
    const height = button.clientHeight
    const nodes = button.querySelectorAll<HTMLElement>('.stamp')
    const drops = stamps.map(({ top, angle }, index) => {
      const node = nodes[index]
      const distance = height * (1 - top) + node.offsetWidth
      const drift = (Math.random() - .5) * 150
      const spin = (Math.random() - .5) * 220
      // A small upward tug, then constant acceleration past the bottom edge.
      const frames = Array.from({ length: 21 }, (_, step) => {
        const t = step / 20
        const y = distance * t * t - 140 * t * (1 - t)
        return {
          translate: `calc(-50% + ${drift * t}px) calc(-50% + ${y}px)`,
          rotate: `${angle + spin * t}deg`,
        }
      })
      return node.animate(frames, {
        duration: 100 + 22 * Math.sqrt(distance),
        delay: (stamps.length - 1 - index) * 22,
        fill: 'forwards',
      }).finished
    })
    await Promise.allSettled(drops)
    setStamps([])
    setPeeling(false)
  }

  const move = (event: PointerEvent<HTMLButtonElement>) => {
    if (!interactive || event.pointerType !== 'mouse' || !cursor.current) return
    const button = event.currentTarget
    const box = button.getBoundingClientRect()
    const x = event.clientX - box.left, y = event.clientY - box.top
    setPointer({ x, y })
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
    setPointer(null)
    delete event.currentTarget.dataset.active
    if (interactive) focus.set(90)
  }
  return <>
    <button ref={layer} className="stamp-layer" disabled={peeling} type="button" aria-label={ru ? 'Добавить стикер' : 'Add a sticker'}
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
      {interactive && <canvas className="stamp-dots" ref={canvas} aria-hidden="true" />}
      {stamps.map(({ id, left, top, design, angle }) =>
        <span key={id} className="stamp" style={{left:left * 100 + '%', top:top * 100 + '%', rotate:angle + 'deg'}}>
          <Sticker design={design}/>
        </span>)}
      <span ref={cursor} className="stamp-target" aria-hidden="true">
        <img className="stamp-silhouette" alt="" draggable={false}
          src={publicAsset('/stickers/' + designs[nextId % designs.length] + '.webp')} />
      </span>
    </button>
    {stamps.length > 0 && !peeling && <button className="clear-stamps" type="button" onClick={peelAll}>
      [ {ru ? 'отклеить всё' : 'peel them all off'} ]
    </button>}
  </>
}
