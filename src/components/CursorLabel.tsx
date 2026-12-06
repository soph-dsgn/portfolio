import { useEffect, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from 'framer-motion'

/* The site cursor: a small prism in the site blue that replaces the native pointer on mouse and trackpad.
   It follows the pointer on a stiff spring, leans into the movement and wobbles back when it stops,
   grows over anything clickable and squeezes on press. Touch screens and reduced motion keep the native pointer. */

const clickable = 'a, button, [role="button"], label, summary, select, .sc-tile:not(.sc-tile--soon), .sc-slide-open, .case-inline-media-open'
const fine = '(hover: hover) and (pointer: fine)'
type Mode = 'hidden' | 'idle' | 'hover' | 'press'

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value))

export function CursorLabel() {
  const reduced = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [mode, setMode] = useState<Mode>('hidden')
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  // The tip trails the pointer just enough to feel physical, never enough to miss a target
  const sx = useSpring(x, { stiffness: 1400, damping: 70, mass: .3 })
  const sy = useSpring(y, { stiffness: 1400, damping: 70, mass: .3 })
  const vx = useVelocity(sx)
  const vy = useVelocity(sy)
  // Lean: sideways speed tips the prism, a loose spring lets it swing past and settle
  const lean = useSpring(useTransform(vx, value => clamp(value / 90, 24)), { stiffness: 260, damping: 11 })
  const rotate = useTransform(lean, value => -16 + value)
  // Stretch: fast moves pull the prism a little longer along its axis
  const stretch = useSpring(useTransform([vx, vy], ([a, b]: number[]) => 1 + Math.min(Math.hypot(a, b) / 9000, .16)), { stiffness: 300, damping: 18 })

  useEffect(() => {
    if (reduced) return
    const media = window.matchMedia(fine)
    let last: Mode = 'hidden'
    const set = (next: Mode) => { if (next !== last) { last = next; setMode(next) } }
    const over = (target: EventTarget | null) => target instanceof Element && Boolean(target.closest(clickable))

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      x.set(event.clientX); y.set(event.clientY)
      if (last === 'hidden') { sx.jump(event.clientX); sy.jump(event.clientY) }
      if (last !== 'press') set(over(event.target) ? 'hover' : 'idle')
    }
    const down = (event: PointerEvent) => { if (event.pointerType === 'mouse') set('press') }
    const up = (event: PointerEvent) => { if (event.pointerType === 'mouse') set(over(event.target) ? 'hover' : 'idle') }
    const hide = () => set('hidden')
    const leave = (event: MouseEvent) => { if (!event.relatedTarget) hide() }

    const start = () => {
      document.documentElement.classList.add('prism-cursor-on')
      window.addEventListener('pointermove', move, { passive: true })
      window.addEventListener('pointerdown', down, { passive: true })
      window.addEventListener('pointerup', up, { passive: true })
      document.addEventListener('mouseout', leave)
      window.addEventListener('blur', hide)
      setEnabled(true)
    }
    const stop = () => {
      document.documentElement.classList.remove('prism-cursor-on')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.removeEventListener('mouseout', leave)
      window.removeEventListener('blur', hide)
      hide()
      setEnabled(false)
    }
    const sync = () => { stop(); if (media.matches) start() }
    sync()
    media.addEventListener('change', sync)
    return () => { media.removeEventListener('change', sync); stop() }
  }, [reduced, x, y, sx, sy])

  if (reduced || !enabled) return null
  return <motion.div className="prism-cursor" aria-hidden="true" style={{ x: sx, y: sy }}>
    <motion.div className="prism-cursor-body" style={{ rotate, scaleY: stretch }}
      animate={{ opacity: mode === 'hidden' ? 0 : 1, scale: mode === 'hover' ? 1.3 : mode === 'press' ? .82 : 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 20, opacity: { duration: .15 } }}>
      <svg viewBox="0 0 40 44" width="40" height="44">
        <defs>
          <linearGradient id="prism-cursor-face" x1=".3" y1="0" x2=".5" y2="1">
            <stop offset="0" stopColor="#cfe1ff" />
            <stop offset=".45" stopColor="#2973ff" />
            <stop offset="1" stopColor="#16a4ff" />
          </linearGradient>
        </defs>
        {/* white body, rounded by a stroke of the same colour */}
        <path d="M20 5 36.5 31 21 40.5 4.5 32Z" fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
        {/* the lit face on the left, inset from the edges like a glass facet */}
        <path d="M18.5 12 8.5 30.5 18.5 36.5Z" fill="url(#prism-cursor-face)" stroke="url(#prism-cursor-face)" strokeWidth="3" strokeLinejoin="round" />
      </svg>
    </motion.div>
  </motion.div>
}
