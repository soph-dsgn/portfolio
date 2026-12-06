import type { ReactNode } from 'react'
import { motion, useReducedMotion, useTransform, type HTMLMotionProps } from 'framer-motion'
import { usePointerLean, usePointerMotion } from '../lib/pointerMotion'
import { bindShortWords } from '../lib/typography'

/* Small motion pieces shared by the home and case pages. Pointer effects run only on mouse and trackpad,
   and every effect stands still when the visitor asks for reduced motion. */

/** A title whose words rise out of a mask one after another when it scrolls into view, like the hero name. */
export function RiseText({ text, delay = 0 }: { text: string; delay?: number }) {
  const reduced = useReducedMotion()
  if (reduced) return <>{text}</>
  // Short words stay glued to the next one (non-breaking spaces), like everywhere else on the site
  const words = bindShortWords(text).split(/( +)/)
  let index = 0
  return <>
    <span className="sr-only">{text}</span>
    {/* The whole line watches the viewport: each word alone sits below its mask and would never be seen */}
    <motion.span aria-hidden="true" initial="hidden" whileInView="shown" viewport={{ once: true, amount: .6 }}>
      {words.map((word, key) => /^ +$/.test(word) ? word : <span className="rise-word" key={key}>
        <motion.span variants={{ hidden: { y: '110%' }, shown: { y: '0%' } }}
          transition={{ duration: .8, ease: [.22, 1, .36, 1], delay: delay + index++ * .06 }}>{word}</motion.span>
      </span>)}
    </motion.span>
  </>
}

/** Offsets that pull an element a little toward the cursor and spring back on leave. */
function useMagnet(strength: number) {
  const active = usePointerMotion()
  const { x, y, handlers } = usePointerLean()
  const tx = useTransform(x, value => value * strength * 2)
  const ty = useTransform(y, value => value * strength * 2)
  return active ? { style: { x: tx, y: ty }, handlers } : { style: {}, handlers: {} }
}

/** Wraps content that should be pulled toward the cursor. */
export function Magnetic({ children, strength = 10, className }: { children: ReactNode; strength?: number; className?: string }) {
  const magnet = useMagnet(strength)
  return <motion.span className={`magnetic ${className ?? ''}`} style={magnet.style} {...magnet.handlers}>{children}</motion.span>
}

/** A link that is itself pulled toward the cursor, for places where a wrapper would break the layout. */
export function MagneticLink({ strength = 6, style, ...props }: HTMLMotionProps<'a'> & { strength?: number }) {
  const magnet = useMagnet(strength)
  return <motion.a {...props} {...magnet.handlers} style={{ ...style, ...magnet.style }} />
}
