/** @jsxImportSource react */
import { useEffect, useId, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { GardenBirdsong, GardenPostcard } from './ReferenceGardenExtras'

const width = 598
const height = 240

function sample(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}

const stipple = Array.from({ length: 260 }, (_, index) => {
  const x = (sample(index * 3) * 29).toFixed(2)
  const y = (sample(index * 3 + 1) * 31).toFixed(2)
  const size = (.4 + sample(index * 3 + 2) * .66).toFixed(2)
  return `M${x} ${y}h${size}v${size}h-${size}z`
}).join('')

const plants = Array.from({ length: 36 }, (_, index) => {
  const seed = index * 97
  const tall = index % 4 === 0 || index % 7 === 2
  const x = (index + .25 + sample(seed) * .7) * width / 36
  const size = tall ? 151 + sample(seed + 1) * 29 : 23 + sample(seed + 1) * 130
  const lean = (sample(seed + 2) - .5) * (tall ? 39 : 57)
  const headSize = 7 + sample(seed + 3) * 15
  const leaves = Array.from({ length: tall ? 6 : 4 }, (_, leaf) => {
    const at = .16 + leaf * (tall ? .127 : .15)
    const side = (index + leaf) % 2 ? 1 : -1
    const x = (lean * at ** 2).toFixed(1)
    const y = (-size * at).toFixed(1)
    const length = 13 + sample(seed + 13 + leaf) * 34
    const span = length * (.18 + sample(seed + 21 + leaf) * .24)
    const tip = length * (.46 + sample(seed + 29 + leaf) * .53)
    return `M${x} ${y}q${side * length * .25} ${-tip * .86} ${side * length} ${-tip}
      q${-side * length * .29} ${tip * .45 + span} ${-side * length} ${tip}z`
  }).join('')
  const petalCount = 7 + index % 8
  const petals = Array.from({ length: petalCount }, (_, petal) => {
    const angle = (petal + sample(seed + petal * 9) * .36) / petalCount * Math.PI * 2
    const length = headSize * (.72 + sample(seed + 9 + petal) * .57)
    const spread = length * (.13 + sample(seed + 55 + petal) * .21)
    const point = (along: number, across: number) =>
      `${(lean + Math.cos(angle) * along - Math.sin(angle) * across).toFixed(1)} ${(-size + Math.sin(angle) * along + Math.cos(angle) * across).toFixed(1)}`
    return `M${point(1, 0)}C${point(length * .45, spread)} ${point(length, spread)} ${point(length, 0)}
      C${point(length * 1.04, -spread)} ${point(length * .41, -spread)} ${point(1, 0)}Z`
  }).join('')
  return {
    x, size, lean, leaves, petals, headSize, weight: size * headSize,
    stem: `M0 1Q0 ${-size * .54} ${lean} ${-size}`,
  }
})

const colors = [
  ['Natural colours', '#777'], ['Sunflower', '#e6b53b'], ['Poppy', '#d75542'], ['Rose', '#dc839f'],
  ['Lavender', '#a48bca'], ['Powder blue', '#9cafd5'], ['Sky', '#71abd6'], ['Ocean', '#408e9d'],
  ['Mint', '#83b89d'], ['Fern', '#6f985f'],
]

type Stroke = { key: string; x: number; y: number; tint: string; radius: number; id: number }
const gardenWeight = plants.reduce((sum, plant) => sum + plant.weight, 0)
const skyWeight = gardenWeight * .28
const partWeight = (key: string) => {
  if (key === 'sky') return skyWeight
  const [index, part] = key.split('-')
  return plants[Number(index)].weight * (part === 'bloom' ? .4 : .6)
}

function bloomTint(key: string) {
  const [index, part] = key.split('-')
  return part === 'bloom' ? colors[1 + Number(index) % 5][1] : ['#6f985f', '#8fa568', '#83b89d'][Number(index) % 3]
}

export function OpeningGarden({ paintable = false }: { paintable?: boolean }) {
  const uid = useId()
  const svg = useRef<SVGSVGElement>(null)
  const plantNodes = useRef<(SVGGElement | null)[]>([])
  const aim = useRef({ x: 0, y: 0, force: 0, at: 0 })
  const [selected, setSelected] = useState(0)
  const [strokes, setStrokes] = useState<Record<string, Stroke>>({})
  const [postcard, setPostcard] = useState(false)
  const strokeId = useRef(0)
  const completed = useRef(false)
  const coverage = Math.round(Object.keys(strokes).reduce((sum, key) => sum + partWeight(key), 0) / (gardenWeight + skyWeight) * 100)
  const percentage = coverage >= 95 ? 100 : coverage

  useEffect(() => {
    const stage = svg.current
    if (!stage) return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let frame = 0
    let previous = 0
    const angles = plants.map(() => 0)
    const speeds = plants.map(() => 0)
    const tick = (now: number) => {
      if (!visible || media.matches || document.hidden) return
      frame = requestAnimationFrame(tick)
      if (now - previous < 25) return
      const step = Math.min((now - previous) / 30, 1.5)
      previous = now
      const pointer = aim.current
      const strength = pointer.force * Math.exp(-(now - pointer.at) / 150)
      plants.forEach((plant, index) => {
        const distance = Math.hypot(plant.x - pointer.x, Math.max(0, height - plant.size - pointer.y) * .6)
        const reach = Math.max(0, 1 - distance / 150) ** 2
        const target = Math.sin(now * .00125 + index * .51) * 1.25 + strength * reach
        speeds[index] = (speeds[index] + (target - angles[index]) * .19 * step) * .72 ** step
        angles[index] += speeds[index] * step
        plantNodes.current[index]?.setAttribute('transform', `rotate(${angles[index].toFixed(2)})`)
      })
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      if (visible && !media.matches && !document.hidden) {
        previous = performance.now()
        frame = requestAnimationFrame(tick)
      } else if (media.matches) {
        plantNodes.current.forEach(node => node?.removeAttribute('transform'))
      }
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
    observer.observe(stage)
    media.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      media.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  useEffect(() => {
    if (percentage < 100 || completed.current) return
    const timer = window.setTimeout(() => {
      completed.current = true
      setPostcard(true)
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1650)
    return () => window.clearTimeout(timer)
  }, [percentage])

  function point(event: { clientX: number; clientY: number; currentTarget: SVGSVGElement }) {
    const rect = event.currentTarget.getBoundingClientRect()
    return { x: (event.clientX - rect.left) * width / rect.width, y: (event.clientY - rect.top) * height / rect.height }
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerType === 'touch') return
    const { x, y } = point(event)
    const now = performance.now()
    const delta = now - aim.current.at
    const force = delta < 140 ? (x - aim.current.x) * 19 / Math.max(8, delta) : 0
    aim.current = { x, y, force: Math.min(19, Math.max(-19, force)), at: now }
  }

  function paint(key: string, x: number, y: number) {
    const id = ++strokeId.current
    const tint = selected ? colors[selected][1] : key === 'sky' ? '#86b8dc' : bloomTint(key)
    setStrokes(current => current[key]?.tint === tint ? current : {
      ...current, [key]: { id, key, x, y, tint, radius: key === 'sky' ? 760 : key.endsWith('bloom') ? 70 : 260 },
    })
  }

  function paintPoint(event: MouseEvent<SVGSVGElement>) {
    const { x, y } = point(event)
    const key = (event.target as Element).closest('[data-garden-part]')?.getAttribute('data-garden-part') ?? 'sky'
    if (key === 'sky') paint(key, x, y)
    else {
      const plant = plants[Number(key.split('-')[0])]
      const transform = (event.target as SVGGraphicsElement).getScreenCTM()?.inverse()
      const local = transform && new DOMPoint(event.clientX, event.clientY).matrixTransform(transform)
      paint(key, local?.x ?? x - plant.x, local?.y ?? y - height)
    }
  }

  const renderPlant = (plant: typeof plants[number], index: number) => {
    const bloom = strokes[`${index}-bloom`]
    const foliage = strokes[`${index}-foliage`]
    return <g key={index} transform={`translate(${plant.x} ${height})`}>
      <g className="story-garden-plant" ref={node => { plantNodes.current[index] = node }}>
        <g fill={`url(#${uid}-ink)`} stroke="currentColor" strokeWidth=".65" strokeDasharray=".5 1.9">
          <path d={plant.stem} fill="none" strokeDasharray="1 1.05" strokeWidth="1.05" />
          <path d={plant.leaves} />
          <path d={plant.petals} />
        </g>
        <circle cx={plant.lean} cy={-plant.size} r={plant.headSize * .25} fill={`url(#${uid}-center)`} />
        {foliage && <g fill={foliage.tint} mask={`url(#${uid}-${foliage.id})`} pointerEvents="none">
          <path d={plant.stem} fill="none" stroke={foliage.tint} strokeWidth="1.7" />
          <path d={plant.leaves} opacity=".7" />
        </g>}
        {bloom && <g fill={bloom.tint} mask={`url(#${uid}-${bloom.id})`} pointerEvents="none">
          <path d={plant.petals} opacity=".79" />
          <circle cx={plant.lean} cy={-plant.size} r={plant.headSize * .28} fill={selected ? bloom.tint : '#d8aa3e'} />
        </g>}
        {paintable && <g fill="transparent">
          <path data-garden-part={`${index}-foliage`} d={plant.leaves} />
          <path data-garden-part={`${index}-foliage`} d={plant.stem} stroke="transparent" strokeWidth="5" pointerEvents="stroke" />
          <circle data-garden-part={`${index}-bloom`} cx={plant.lean} cy={-plant.size} r={plant.headSize * .88} />
          <path data-garden-part={`${index}-bloom`} d={plant.petals} />
        </g>}
      </g>
    </g>
  }

  return <div className="replica-garden-wrap" data-painted={percentage > 0} data-stage-art="">
    <svg ref={svg} className="story-garden" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true"
      onPointerMove={move} onPointerLeave={() => { aim.current.force *= .5 }} onClick={paintable ? paintPoint : undefined}>
      <defs>
        <pattern id={`${uid}-grid`} width={width / 33} height={height / 13} patternUnits="userSpaceOnUse">
          <circle cx=".85" cy=".85" r=".8" fill="currentColor" opacity=".26" />
        </pattern>
        <pattern id={`${uid}-ink`} width="29" height="31" patternUnits="userSpaceOnUse">
          <path d={stipple} fill="currentColor" opacity=".75" />
        </pattern>
        <pattern id={`${uid}-center`} width="14.5" height="15.5" patternUnits="userSpaceOnUse">
          <path d={stipple} fill="currentColor" transform="scale(.5)" />
        </pattern>
        <radialGradient id={`${uid}-water`}>
          <stop offset=".6" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        {Object.values(strokes).map(stroke => <mask key={stroke.id} id={`${uid}-${stroke.id}`}
          maskUnits="userSpaceOnUse" x="-800" y="-800" width="1600" height="1600">
          <g transform={`translate(${stroke.x} ${stroke.y})`}>
            <g className="replica-watercolor" data-sky={stroke.key === 'sky'}>
              <circle r={stroke.radius} fill={`url(#${uid}-water)`} />
              <circle cx={stroke.radius * .29} cy={-stroke.radius * .19} r={stroke.radius * .62} fill={`url(#${uid}-water)`} />
              <circle cx={-stroke.radius * .16} cy={stroke.radius * .23} r={stroke.radius * .59} fill={`url(#${uid}-water)`} />
            </g>
          </g>
        </mask>)}
      </defs>
      {strokes.sky && <rect width={width} height={height} fill={strokes.sky.tint} opacity=".26" mask={`url(#${uid}-${strokes.sky.id})`} />}
      <rect width={width} height={height} fill={`url(#${uid}-grid)`} />
      {plants.map(renderPlant)}
    </svg>
    {paintable && <div className="replica-palette">
      <fieldset><legend className="replica-visually-hidden">Paint colour</legend>
        {colors.map(([label, color], index) => <label key={label} title={label}>
          <input type="radio" name={uid} aria-label={label} checked={index === selected} onChange={() => setSelected(index)} />
          <span style={{ backgroundColor: color }} />
        </label>)}
      </fieldset>
      <span className="replica-painted" aria-live="polite">{percentage}% painted</span>
      <button className="replica-visually-hidden replica-garden-key" type="button" onClick={() => {
        const key = ['sky', ...plants.flatMap((_, index) => [`${index}-bloom`, `${index}-foliage`])].find(part => !strokes[part])
        if (key) paint(key, key === 'sky' ? 290 : 0, key === 'sky' ? 42 : -80)
      }}>Paint another part of the garden</button>
      <GardenBirdsong />
    </div>}
    {percentage === 100 && <button className="replica-butterfly" type="button" aria-label="Open the garden postcard" onClick={() => setPostcard(true)}>
      <svg viewBox="0 0 32 26" aria-hidden="true"><path d="M16 15C9 1-3-1 3 11c3 4 5 5 8 5-8 3-3 10 1 7l4-6 4 6c4 3 9-4 1-7 3 0 5-1 8-5 6-12-6-10-13 4Z" fill="currentColor" /><path d="M16 16q-1-4-4-6m4 6q1-4 4-6" fill="none" stroke="currentColor" strokeWidth=".8" /></svg>
    </button>}
    {postcard && <GardenPostcard garden={svg} onClose={() => setPostcard(false)} />}
  </div>
}
