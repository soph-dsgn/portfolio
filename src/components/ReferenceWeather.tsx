/** @jsxImportSource react */
import { useEffect, useId, useRef, useState } from 'react'

const bengaluruClock = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata',
})
const weatherEndpoint = 'https://api.open-meteo.com/v1/forecast?latitude=12.9716&longitude=77.5946&current=temperature_2m,weather_code,is_day&timezone=Asia%2FKolkata'
const depths = [.06, .1, .15, .26, .36, .48, .62, .15]
type Weather = { temperature_2m: number; weather_code: number; is_day: number }

function conditions(code: number) {
  if (code === 0) return 'Clear'
  if (code <= 2) return 'Partly cloudy'
  if (code === 3) return 'Overcast'
  if (code <= 48) return 'Fog'
  if (code >= 95) return 'Thunderstorms'
  return 'Rain'
}

const weatherLayers = [
  [[490, 188, .8], [529, 183, .89]],
  [[81, 225, .83], [120, 220, 1], [151, 228, .58]],
]

function LibraryBuilding({ grain }: { grain: string }) {
  const facade = 'M251 176v-25h9v-12l8-6 11-2v-10h-3v-6l18-8 14-3 15 3 18 8v6h-4v11l12 2 8 8v9h11v25Z'
  const arches = [265, 278, 293, 308, 324, 339, 352]
  return <g stroke="#aa4637" strokeWidth=".95" strokeLinejoin="round">
    <path d={facade} fill="#ecd1c8" />
    <path d={facade} fill={grain} opacity=".47" />
    <path d="M276 116h65l-18-9-15-3-14 3-18 9Zm32-13v-4l1 4m-31 17h61m-74 16q40-15 88 1m-91 14h96m-107 24h118m-101-39v40m13-44v44m15-46v46m15-46v46m16-46v46m15-42v42m13-35v35m-77-55v9m10-10v8m24-8v8m11-8v9" fill="none" />
    {arches.map((x, index) => {
      const arch = index === 3 ? 140 : index === 0 || index === 6 ? 146 : 141
      return <g key={x}>
        <path d={`M${x - 3} 173v-11a4 4 0 0 1 8 0v11ZM${x - 3} ${arch + 10}v-5a4 4 0 0 1 8 0v5Z`} fill="#ac5142" />
        <path d={`M${x + .8} 159v14m-3.5-6h7m-3.5 ${arch - 163}v7m-3.5-3h7`} stroke="#e8beb0" strokeWidth=".6" fill="none" />
      </g>
    })}
    <path d="M302 130v-5a5 5 0 0 1 10 0v5m-24 1v-5a3 3 0 0 1 6 0v4m28 0v-4a3 3 0 0 1 6 0v5" fill="#a75142" />
    <path d="M294 176h26l5 4h-36Zm-44 2h118m-67-20q7-9 14 0" fill="none" />
  </g>
}

function Tree({ x, y, scale, grain }: { x: number; y: number; scale: number; grain: string }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} fill={grain} stroke="currentColor" strokeWidth=".6">
    <path d="M-2 3 0-29m0 20-10-17m10 13 11-20M0 0l-9 4m9-4 10 3" fill="none" strokeWidth="1.4" />
    <path d="M-21-25q-2-7 5-9-2-7 6-8 0-7 7-6 4-6 10-2 7-2 10 6 6 2 5 7 7 4 3 10-3 7-11 4-4 7-12 2-9 3-11-3-8 3-12-1Z" />
    <path d="M-43 5q4-9 12-6 0-6 7-5 5-4 10 3 7-1 8 8 3-2 6 0 3-6 10-4 5-5 11 2 3-1 8 2v1H-43Z" />
  </g>
}

export function ReferenceWeather({ scene }: { scene: boolean }) {
  const [time, setTime] = useState(() => new Date())
  const [weather, setWeather] = useState<Weather | null>(null)
  const [open, setOpen] = useState(false)
  const footer = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const landmark = useRef<HTMLButtonElement>(null)
  const layers = useRef<(SVGGElement | null)[]>([])
  const uid = useId()
  const raining = weather && conditions(weather.weather_code) === 'Rain'
  const isDay = weather ? weather.is_day === 1 : Number(new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric', timeZone: 'Asia/Kolkata', hourCycle: 'h23',
  }).format(time)) >= 6

  useEffect(() => {
    const timer = window.setInterval(() => setTime(new Date()), 15_000)
    const request = new AbortController()
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      void fetch(weatherEndpoint, { signal: request.signal }).then(response =>
        response.ok ? response.json() : null
      ).then(data => { if (data?.current) setWeather(data.current) }).catch(() => {})
    }, { rootMargin: '360px' })
    if (footer.current) observer.observe(footer.current)
    return () => {
      observer.disconnect()
      request.abort()
      window.clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    const element = stage.current
    if (!scene || !element) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let target = 0
    let progress = 0
    let frame = 0
    let last = 0
    const draw = (value: number) => {
      const eased = value ** 2 * (3 - 2 * value)
      layers.current.forEach((layer, index) => layer?.setAttribute('transform', `translate(0 ${((1 - eased) * depths[index] * 280).toFixed(2)})`))
    }
    const animate = (now: number) => {
      progress += (target - progress) * (1 - .9 ** Math.min((now - last) / 16.7, 4))
      last = now
      if (Math.abs(progress - target) < .001) {
        progress = target
        frame = 0
      } else frame = requestAnimationFrame(animate)
      draw(progress)
    }
    const update = () => {
      const bounds = element.getBoundingClientRect()
      target = reduced.matches ? 1 : Math.min(1, Math.max(0, (window.innerHeight - bounds.top) / bounds.height))
      element.dataset.visible = String(bounds.top < window.innerHeight && bounds.bottom > 0)
      if (target === 0 || reduced.matches) {
        cancelAnimationFrame(frame)
        frame = 0
        progress = target
        draw(progress)
      } else if (!frame && Math.abs(progress - target) > .001) {
        last = performance.now()
        frame = requestAnimationFrame(animate)
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    reduced.addEventListener('change', update)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      reduced.removeEventListener('change', update)
    }
  }, [scene])

  useEffect(() => {
    if (!open) return
    const dismiss = (event: MouseEvent) => { if (!landmark.current?.contains(event.target as Node)) setOpen(false) }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('click', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('click', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  const grain = `url(#${uid}-grain)`
  return <>
    <footer className="replica-footer" ref={footer}>
      <div><p>© {time.getFullYear()} Abhisek</p><p>
        {bengaluruClock.format(time).replace(' ', '')} in Bengaluru{weather && ` · ${conditions(weather.weather_code)}, ${Math.round(weather.temperature_2m)}°C`}
      </p></div>
      <nav aria-label="Social links">
        <a aria-label="Instagram" href="https://www.instagram.com/im.abhisek/"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.7 6.5h.1" /></svg></a>
        <a aria-label="X" href="https://x.com/abhisek_im"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h4l12 16h-4L4 4Zm0 16 7-8m3-3 5-5" /></svg></a>
        <a aria-label="LinkedIn" href="https://www.linkedin.com/in/abhisek93/"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="4" r="1.7" /><path d="M3.3 9H7v12H3.3Zm7 0H14v1.6q1-2 3.6-2c3 0 4.4 1.8 4.4 5V21h-3.8v-6.6c0-1.7-.7-2.5-2.1-2.5s-2.1 1-2.1 2.5V21h-3.7Z" /></svg></a>
        <a aria-label="RSS feed" href="https://www.abhisekmishra.com/rss.xml"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="18.5" r="1.4" fill="currentColor" stroke="none" /><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" /></svg></a>
      </nav>
    </footer>
    {scene && <div className="replica-city" ref={stage}>
      <svg viewBox="0 0 598 280" preserveAspectRatio="xMidYMax meet" className="replica-weather-art" aria-hidden="true">
        <defs>
          <pattern id={`${uid}-grain`} width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 0h1v1H0zm3 1h1v1H3zm-2 2h1v1H1zm3 1h1v1H4z" fill="currentColor" opacity=".68" />
          </pattern>
          <pattern id={`${uid}-brick`} width="6" height="3" patternUnits="userSpaceOnUse"><path d="M0 1.5h6M3 0v1.5M5 1.5V3" fill="none" stroke="#a84637" strokeWidth=".5" /></pattern>
        </defs>
        <g ref={node => { layers.current[0] = node }} opacity=".45">
          {isDay && weather?.weather_code === 0 && <circle cx="462" cy="61" r="22" fill={grain} stroke="currentColor" strokeWidth=".5" />}
        </g>
        <g ref={node => { layers.current[1] = node }} opacity=".45" fill={grain} stroke="currentColor" strokeWidth=".5">
          <path d="M175 57q12-2 20-8 4-3 11-1 3-10 13-8 2-7 8-6 6-9 13-5 8-2 11 7 10-1 15 8 9-3 14 4 8 0 11 5l28 4Z" />
        </g>
        <g ref={node => { layers.current[2] = node }} opacity=".64" fill={grain} stroke="currentColor" strokeWidth=".5">
          <path d="M199 59q16-8 28-7 4-9 14-10 5-7 12-4 5 1 10 8 12-2 17 4 7-6 13-3 9-10 17-2 9-2 13 5l14 5 14 4Z" />
        </g>
        <g ref={node => { layers.current[3] = node }}><LibraryBuilding grain={`url(#${uid}-brick)`} /></g>
        {weatherLayers.map((trees, index) => <g key={index} ref={node => { layers.current[4 + index] = node }}>
          {trees.map(([x, y, scale]) => <Tree key={x} x={x} y={y} scale={scale} grain={grain} />)}
        </g>)}
        <g ref={node => { layers.current[6] = node }} stroke="currentColor" strokeWidth=".75" fill={grain}>
          {Array.from({ length: 37 }, (_, i) => {
            const x = i * 17 - 5
            const y = 273 - (i % 13 === 7 ? 16 : i % 7) - (i * 3 % 11)
            return <path key={i} d={`M${x - 11} 276q2-5 9-6-1-6 6-5 4-7 12-4l-5-1q1-5 5-5l-1 ${y - 263}q7 0 10 10 8-1 12 7Z`} />
          })}
        </g>
        {raining && <g ref={node => { layers.current[7] = node }} stroke="currentColor" strokeWidth=".65" opacity=".33">
          {Array.from({ length: 42 }, (_, index) => <path key={index} className="replica-rain" d={`M${index * 41 % 598} ${index * 67 % 280}l-2 8`} style={{ animationDelay: `-${index % 7 / 5}s` }} />)}
        </g>}
      </svg>
      <button ref={landmark} type="button" className="replica-landmark" aria-expanded={open} aria-controls={`${uid}-caption`}
        aria-label="State Central Library, Cubbon Park" onClick={() => setOpen(value => !value)}>
        <span id={`${uid}-caption`} className="replica-landmark-caption">State Central Library, Cubbon Park</span>
      </button>
    </div>}
  </>
}
