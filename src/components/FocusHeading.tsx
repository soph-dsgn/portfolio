import { Fragment, useEffect, useRef } from 'react'
import { motionTokens } from '../lib/motion'
import '../styles/focusHeading.css'

export function FocusHeading({ text, once = false }: { text: string; once?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const title = ref.current
    if (!title || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) title.dataset.state = 'waiting'
        else if (entry.intersectionRatio >= .3) {
          title.dataset.state = 'visible'
          if (once) observer.disconnect()
        }
      }
    }, { threshold: [0, .3] })
    title.dataset.state = 'waiting'
    observer.observe(title)
    return () => observer.disconnect()
  }, [once])

  const lines = text.split('\n')
  let index = 0
  return <>
    <span className="sr-only">{text}</span>
    <span className="focus-heading" ref={ref} aria-hidden="true">
      {lines.map((line, i) => <Fragment key={i}>
        {i > 0 && <br />}
        {line.split(/\s+/).map((word, j) => <Fragment key={j}>
          {j > 0 && ' '}
          <span className="focus-word" style={{ animationDelay: index++ * (once ? motionTokens.stagger : motionTokens.captionDelay) + 's' }}>{word}</span>
        </Fragment>)}
      </Fragment>)}
    </span>
  </>
}
