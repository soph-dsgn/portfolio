// One restrained entrance for story pages: a short rise and fade, never on layout.
// MotionConfig reducedMotion="user" (main.tsx) drops the transform for reduced motion.
export const storyEase = [0.22, 1, 0.36, 1] as const

export const storyEnter = {
  initial: { opacity: 0, transform: 'translateY(6px)' },
  animate: { opacity: 1, transform: 'translateY(0px)' },
  transition: { duration: .42, ease: storyEase },
}
