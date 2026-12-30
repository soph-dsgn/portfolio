/** @jsxImportSource react */
import { useEffect, useRef, useState, type RefObject } from 'react'

export function GardenBirdsong() {
  const audio = useRef<AudioContext | null>(null)
  const timer = useRef<number>(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => () => {
    window.clearTimeout(timer.current)
    void audio.current?.close()
    audio.current = null
  }, [])

  function stop() {
    window.clearTimeout(timer.current)
    void audio.current?.close()
    audio.current = null
    setPlaying(false)
  }

  async function toggle() {
    if (audio.current) {
      stop()
      return
    }
    if (!window.AudioContext) return
    const context = new AudioContext()
    audio.current = context
    try {
      await context.resume()
    } catch {
      if (audio.current === context) stop()
      return
    }
    if (audio.current !== context) return
    setPlaying(true)
    function sing() {
      if (context.currentTime > 75) {
        stop()
        return
      }
      if (!document.hidden) {
        const onset = context.currentTime + .035
        const pitch = 1250 + Math.random() * 1800
        const count = Math.random() > .6 ? 3 : 2
        for (let i = 0; i < count; i += 1) {
          const start = onset + i * .17
          const end = start + .11 + Math.random() * .08
          const chirp = context.createOscillator()
          const envelope = context.createGain()
          chirp.type = 'sine'
          chirp.frequency.setValueAtTime(pitch * .73, start)
          chirp.frequency.exponentialRampToValueAtTime(pitch, start + .04)
          chirp.frequency.exponentialRampToValueAtTime(pitch * .78, end)
          envelope.gain.setValueAtTime(.0001, start)
          envelope.gain.exponentialRampToValueAtTime(.026, start + .033)
          envelope.gain.exponentialRampToValueAtTime(.0001, end)
          chirp.connect(envelope).connect(context.destination)
          chirp.start(start)
          chirp.stop(end)
        }
      }
      timer.current = window.setTimeout(sing, 950 + Math.random() * 3250)
    }
    sing()
  }

  return <button className="replica-birdsong" type="button" aria-pressed={playing}
    aria-label={playing ? 'Stop birdsong' : 'Play birdsong'} onClick={() => void toggle()}>
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 13h3l4 3V4L6 7H3z" />
      {playing ? <path d="M13 7a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10" /> : <path d="m13 8 4 4m0-4-4 4" />}
    </svg>
  </button>
}

function renderPostcard(garden: SVGSVGElement | null) {
  if (!garden) return ''
  const illustration = garden.cloneNode(true) as SVGSVGElement
  illustration.removeAttribute('class')
  illustration.setAttribute('x', '24')
  illustration.setAttribute('y', '65')
  illustration.setAttribute('width', '598')
  illustration.setAttribute('height', '240')
  illustration.setAttribute('color', '#303030')
  illustration.querySelectorAll('[data-garden-part]').forEach(part => part.remove())
  const xml = new XMLSerializer().serializeToString(illustration)
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 646 352" font-family="Georgia,serif" fill="#35332f">
    <rect width="646" height="352" rx="9" fill="#fcf8ef"/>
    <rect x="12" y="12" width="622" height="328" rx="5" fill="none" stroke="#d1c5b4"/>
    <text x="24" y="45" font-size="23" font-style="italic">A little meadow for you</text>
    <text x="622" y="327" font-size="12" text-anchor="end">From the garden</text>
    ${xml}
  </svg>`)}`
}

export function GardenPostcard({ garden, onClose }: { garden: RefObject<SVGSVGElement | null>; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [art] = useState(() => renderPostcard(garden.current))

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return <dialog className="replica-postcard" ref={dialog} aria-labelledby="replica-postcard-title" onClose={onClose}
    onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
    <div className="replica-postcard-envelope">
      <button type="button" className="replica-postcard-close" aria-label="Close postcard"
        onClick={() => dialog.current?.close()}>×</button>
      <h2 id="replica-postcard-title" className="replica-visually-hidden">Your painted meadow</h2>
      {art && <><img src={art} width="646" height="352" alt="A postcard of the meadow you painted" />
        <a href={art} download="meadow-postcard.svg">Download postcard ↓</a></>}
    </div>
  </dialog>
}
