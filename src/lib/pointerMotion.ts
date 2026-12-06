import { useEffect, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

/* Pointer hooks behind components/Motion.tsx and the home tiles. They run only on mouse and trackpad
   and stand still when the visitor asks for reduced motion. */

const spring = { stiffness: 220, damping: 22, mass: .6 }

/** True on mouse/trackpad devices without a reduced-motion preference. */
export function usePointerMotion() {
  const reduced = useReducedMotion()
  const [fine, setFine] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setFine(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  return fine && !reduced
}

/** Pointer position over an element as -0.5…0.5 on both axes, eased by a spring; back to 0 on leave. */
export function usePointerLean() {
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, spring), sy = useSpring(y, spring)
  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - rect.left) / rect.width - .5)
    y.set((event.clientY - rect.top) / rect.height - .5)
  }
  const onPointerLeave = () => { x.set(0); y.set(0) }
  return { x: sx, y: sy, handlers: { onPointerMove, onPointerLeave } }
}

/** Props for items that spring in one after another as they scroll into view. */
export const popIn = (index: number) => ({
  initial: { opacity: 0, y: 14, scale: .96 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: { once: true, amount: .4 },
  transition: { type: 'spring' as const, stiffness: 260, damping: 22, delay: index * .06 },
})

/** Props for a block that rises and fades in once as it scrolls into view. */
export const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: .15 },
  transition: { duration: .7, ease: [.22, 1, .36, 1] as const },
}
