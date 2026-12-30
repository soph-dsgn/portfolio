import type { PointerEvent } from 'react'

export function moveScene(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--scene-x', String((event.clientX - left) / width - .5))
  event.currentTarget.style.setProperty('--scene-y', String((event.clientY - top) / height - .5))
}

export function resetScene(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty('--scene-x')
  event.currentTarget.style.removeProperty('--scene-y')
}
