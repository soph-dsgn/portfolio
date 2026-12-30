/** @jsxImportSource react */
import { useEffect, useRef, useState } from 'react'

const titles = ['Anthony Bourdain: Parts Unknown', 'Butter', 'Jugni']
const track = 'https://www.youtube.com/watch?v=PDfz-bPwGdg'
const spinDuration = 4500

function CoverArt({ index }: { index: number }) {
  if (index === 0) return <svg viewBox="0 0 104 104" aria-hidden="true">
    <rect width="104" height="104" fill="#d7c9b3" />
    <path d="M0 57 18 43 24 49 46 31 71 53 86 39l18 14v51H0Z" fill="#848583" />
    <path d="m0 87 34-18 40 1 30 17v17H0Z" fill="#404246" />
    <path d="M49 43q-2-11 9-12t10 10l-2 7-2 2 9 6 8 25H40l1-19 11-12Z" fill="#2a2929" />
    <text x="8" y="13" fill="#282929" fontSize="7" fontWeight="700">ANTHONY BOURDAIN</text>
    <text x="9" y="92" fill="#faf6e8" fontSize="16" fontWeight="800">PARTS</text>
    <text x="9" y="100" fill="#faf6e8" fontSize="9" fontWeight="800" letterSpacing="2">UNKNOWN</text>
  </svg>
  if (index === 1) return <svg viewBox="0 0 104 104" aria-hidden="true">
    <rect width="104" height="104" fill="#f6dc51" />
    <path d="M14 45q20-13 36 0 10 10 27 3l12 6-1 12q-26 13-42 0-15-10-31-8Z" fill="#f8e68e" stroke="#c27f46" strokeWidth="1.5" />
    <text x="52" y="38" textAnchor="middle" fill="#b4212c" fontFamily="Georgia,serif" fontSize="21" fontWeight="bold">BUTTER</text>
    <text x="52" y="84" textAnchor="middle" fill="#b4212c" fontSize="8" letterSpacing="1">ASAKO YUZUKI</text>
  </svg>
  return <svg viewBox="0 0 104 104" aria-hidden="true">
    <rect width="104" height="104" fill="#384634" />
    <path d="m0 53 19-23 9 10 15-14 17 19 20-27 24 25v61H0Z" fill="#5f633d" />
    <path d="M0 72q27-16 50-9t54-7v48H0Z" fill="#37432f" />
    <path d="M68 55q-10-12-6-22 3-11 14-11 13 2 13 17l-8 13 3 10 14 11 6 26-44 5 2-27 7-15Z" fill="#9d684d" />
    <path d="M61 40q-2-12 5-18 14-11 24 5l-1 19-7-4-3-12-11 2-2 10-4 5Zm7 20 17-5 13 17 6 32H53l8-25Z" fill="#592f26" />
    <path d="M6 10h92v84H6Z" fill="none" stroke="#eacb98" strokeOpacity=".28" strokeWidth=".55" />
    <text x="15" y="79" fill="#fff1cc" fontFamily="Georgia,serif" fontSize="22" fontStyle="italic">Jugni</text>
  </svg>
}

export function ReferenceCurrently() {
  const [order, setOrder] = useState([0, 1, 2])
  const [playing, setPlaying] = useState(false)
  const [returning, setReturning] = useState(false)
  const [returnAngle, setReturnAngle] = useState(0)
  const started = useRef(0)
  const finish = useRef(0)

  useEffect(() => () => window.clearTimeout(finish.current), [])

  const front = (index: number) => setOrder(previous =>
    previous[2] === index ? previous : [...previous.filter(item => item !== index), index])

  function toggle() {
    window.clearTimeout(finish.current)
    if (playing) {
      const angle = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 :
        (performance.now() - started.current) % spinDuration / spinDuration * 360
      setReturnAngle(angle > 180 ? angle - 360 : angle)
      setReturning(true)
      setPlaying(false)
      finish.current = window.setTimeout(() => setReturning(false), 900)
      return
    }
    front(2)
    setReturning(false)
    started.current = performance.now()
    setPlaying(true)
  }

  return <section className="replica-current" aria-labelledby="replica-current-title" data-playing={playing} data-returning={returning}>
    <div className="replica-current-info">
      <h2 id="replica-current-title">Currently</h2>
      <dl>
        <div><dt>Planning</dt><dd>Trip to Japan</dd></div>
        <div><dt>Reading</dt><dd><a href="https://www.amazon.in/Butter-Novel-Murder-Asako-Yuzuki/dp/0063236400">Butter</a> by Asako Yuzuki</dd></div>
        <div><dt>Watching</dt><dd>Anthony Bourdain: Parts Unknown</dd></div>
        <div><dt>Listening to</dt><dd><a href={track}>Jugni</a>
          <button className="replica-play" type="button" aria-pressed={playing} aria-label={playing ? 'Pause Jugni' : 'Play Jugni'} onClick={toggle}>
            <svg viewBox="0 0 10 10" aria-hidden="true">{playing ? <path d="M2.3 2h1.9v6H2.3zm3.5 0h1.9v6H5.8z" /> : <path d="m3 1.5 5.8 3.5L3 8.5Z" />}</svg>
          </button></dd></div>
      </dl>
      <p className="replica-updated"><i aria-hidden="true" />Last updated on Oct 12</p>
    </div>
    <div className="replica-shelf">
      {titles.map((title, index) => <button type="button" key={title} className="replica-cover"
        data-pos={order.indexOf(index)} data-track={index === 2} disabled={playing && index !== 2}
        aria-label={`${title} — bring to front`} aria-pressed={order[2] === index}
        onFocus={() => front(index)} onClick={() => front(index)}>
        <span className="replica-cover-art">
          <span className="replica-cover-rotor" style={index === 2 && returning ? { rotate: `${returnAngle}deg` } : undefined}
            onAnimationEnd={event => { if (event.animationName === 'replica-record-return') setReturnAngle(0) }}>
            <CoverArt index={index} />
          </span>
        </span>
      </button>)}
    </div>
    {playing && <iframe className="replica-player" src="https://www.youtube-nocookie.com/embed/PDfz-bPwGdg?autoplay=1&controls=0"
      title="Jugni audio player" allow="autoplay; encrypted-media" tabIndex={-1} aria-hidden="true" />}
  </section>
}
