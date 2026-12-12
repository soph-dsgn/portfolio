import { useEffect, useRef, useState } from 'react'

export function useViewportVideo(threshold: number) {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = video.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting)
    }, { threshold })
    observer.observe(element)
    return () => observer.disconnect()
  }, [threshold])

  useEffect(() => {
    const element = video.current
    if (!element) return
    if (playing && visible) {
      // A pause can interrupt a pending play request when the video leaves the viewport.
      element.play().catch((error: DOMException) => {
        if (error.name === 'NotAllowedError') setPlaying(false)
      })
    } else {
      element.pause()
    }
  }, [playing, visible])

  return { video, playing, toggle: () => setPlaying(value => !value) }
}
