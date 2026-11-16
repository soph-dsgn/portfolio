import { useEffect, useRef } from 'react'

/* The pointer becomes a small blue dot on mouse and trackpad devices. It follows the pointer exactly
   (no lag), grows a little with a white ring over anything clickable or draggable, and hides when the
   pointer leaves the window. Touch screens keep their native behaviour. */

const interactive = 'a[href], button, [role="button"], summary, label, .sc-sticker, .sc-slider-view, .case-inline-media-open'

export function DotCursor() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)')
    const element = root.current
    if (!element) return
    let frame = 0, x = 0, y = 0

    const place = () => { frame = 0; element.style.transform = `translate3d(${x}px, ${y}px, 0)` }
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      x = event.clientX; y = event.clientY
      element.dataset.visible = 'true'
      if (!frame) frame = requestAnimationFrame(place)
    }
    const over = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest(interactive) : null
      element.dataset.active = String(Boolean(target && !target.matches(':disabled')))
    }
    const press = () => { element.dataset.pressed = 'true' }
    const release = () => { delete element.dataset.pressed }
    const hide = () => { element.dataset.visible = 'false' }
    const leave = (event: MouseEvent) => { if (!event.relatedTarget) hide() }

    const start = () => {
      document.documentElement.classList.add('has-dot-cursor')
      window.addEventListener('pointermove', move, { passive: true })
      document.addEventListener('pointerover', over, { passive: true })
      window.addEventListener('pointerdown', press, { passive: true })
      window.addEventListener('pointerup', release, { passive: true })
      document.addEventListener('mouseout', leave)
      window.addEventListener('blur', hide)
    }
    const stop = () => {
      document.documentElement.classList.remove('has-dot-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', release)
      document.removeEventListener('mouseout', leave)
      window.removeEventListener('blur', hide)
      hide()
    }
    const sync = () => { stop(); if (media.matches) start() }
    sync()
    media.addEventListener('change', sync)
    return () => { media.removeEventListener('change', sync); stop(); cancelAnimationFrame(frame) }
  }, [])

  return <div ref={root} className="dot-cursor" aria-hidden="true" data-visible="false"><span /></div>
}
