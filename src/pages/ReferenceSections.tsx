/** @jsxImportSource react */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { referenceLink, referenceSource } from '../lib/referenceRoutes'

const notes = [
  ['#Weeknotes: September 15th-30th, 2026', 'Oct 1, 2026', 'weeknotes-sep-15th-2026'],
  ['#Weeknotes: September 1st-14th, 2026', 'Sep 14, 2026', 'weeknotes-sep-1st-2026'],
  ['#Weeknotes: August 17th-31st, 2026', 'Aug 31, 2026', 'weeknotes-august-17th'],
  ['#Weeknotes: August 1st-16th, 2026', 'Aug 17, 2026', 'weeknotes-august-1st'],
  ['Notes on managing a team', 'Aug 1, 2026', 'on-managing-teams'],
]

export function NoteRows({ recent = false }: { recent?: boolean }) {
  return <ul className="replica-note-rows">{(recent ? notes.slice(0, 2) : notes).map(([title, date, slug]) =>
    <li key={slug}><a href={`${referenceSource}/notes/${slug}`}>{title}<time>{date}</time></a></li>)}</ul>
}

const lab = [
  ['LED Rangoli', 'A study of light in motion.', 1], ['Stitch effect', 'Patterns made from stitches.', 3],
  ['Wavy Text', 'Letters following a sine wave.', 2], ['Variable Type', 'Type changing shape.', 1],
  ['ASCII art', 'Pictures made of characters.', 3], ['Finger Tracking', 'A gesture-driven sketch.', 1],
  ['Helix', 'A rotating double spiral.', 3], ['Smear', 'Pixels stretched into streaks.', 1],
] as const

type ArtRenderer = (index: number, variant: number) => ReactNode

function LabCard({ index, renderArt }: { index: number; renderArt: ArtRenderer }) {
  const [slide, setSlide] = useState(0)
  const [name, description, count] = lab[index]
  return <article>
    <div className="replica-art" style={{ filter: index >= 3 && slide ? `hue-rotate(${slide * 58}deg)` : undefined }}>
      {index < 3 ? renderArt(index, slide) : <div className={`replica-lab-art replica-lab-art--${index}`} data-variant={slide} aria-hidden="true">
        {Array.from({ length: 9 }, (_, row) => <span key={row} style={{ animationDelay: `-${row / 8}s` }}>{['Variable', '░▒▓▒░', '✋', '● ○ ●', '▔▁▁▔'][index - 3]}</span>)}
      </div>}
    </div>
    {count > 1 && <div className="replica-pagination" aria-label={`${name} previews`}>
      {Array.from({ length: count }, (_, option) => <button type="button" key={option} aria-label={`Show ${name} ${option + 1} of ${count}`}
        aria-pressed={slide === option} onClick={() => setSlide(option)} />)}
    </div>}
    <h3>{name}</h3><p>{description}</p>
  </article>
}

const work = [
  ['2025', 'Envisioning Toing App', 'An affordable food-ordering experience.', ['Homepage', 'Restaurant listing', 'Menu experience', 'Compare prices', 'Referrals']],
  ['2024', 'Revamping Swiggy Menu', 'Making it easier to browse a menu and try a new dish.', ['Menu revamp', 'Simplified header', 'Recommendations', 'Top picks']],
  ['2023', 'Self-serve Menu Editor', 'Helping restaurant partners update their menus independently.', ['Image editor', 'Descriptions', 'Smart corrections', 'Error prevention']],
] as const

function PhoneSketch({ title, index }: { title: string; index: number }) {
  return <div className="replica-phone" aria-hidden="true" data-color={index % 3}>
    <div className="replica-phone-chrome"><span>9:41</span><span>●●●</span></div>
    <strong>{title}</strong>
    <div className="replica-phone-search">⌕ Search</div>
    {[0, 1, 2].map(row => <div className="replica-phone-row" key={row}><i /><span><b /><b /><b /></span></div>)}
    <div className="replica-phone-action">Continue</div>
  </div>
}

function WorkGallery() {
  const [active, setActive] = useState<{ group: number; image: number } | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (active && !dialog.current?.open) dialog.current?.showModal()
    else if (!active) dialog.current?.close()
  }, [active])
  const shift = (delta: number) => setActive(current => current && ({
    ...current, image: (current.image + delta + work[current.group][3].length) % work[current.group][3].length,
  }))
  return <section className="replica-work-list">
    {work.map(([year, title, description, screens], group) => <article key={title}>
      <p className="replica-faint">{year} ·</p><h3>{title}</h3><p>{description}</p>
      <div className="replica-work-rail" aria-label={title}>
        {screens.map((screen, image) => <button type="button" key={screen} aria-label={`${screen} (view larger)`} onClick={() => setActive({ group, image })}>
          <PhoneSketch title={screen} index={group + image} />
        </button>)}
      </div>
    </article>)}
    <dialog ref={dialog} className="replica-work-dialog" onClose={() => setActive(null)}
      onClick={event => { if (event.target === event.currentTarget) setActive(null) }}
      onKeyDown={event => { if (event.key === 'ArrowRight') shift(1); if (event.key === 'ArrowLeft') shift(-1) }}>
      {active && <div>
        <button type="button" aria-label="Close" onClick={() => setActive(null)}>×</button>
        <button type="button" aria-label="Previous screen" onClick={() => shift(-1)}>←</button>
        <PhoneSketch title={work[active.group][3][active.image]} index={active.group + active.image} />
        <button type="button" aria-label="Next screen" onClick={() => shift(1)}>→</button>
      </div>}
    </dialog>
  </section>
}

const recommendations = [
  ['Videos', 'Inventing on Principle — Bret Victor', 'https://www.youtube.com/watch?v=PUv66718DII'],
  ['Videos', 'The Life of a Photograph — Sam Abell', 'https://www.youtube.com/watch?v=cxoYxZpujbc'],
  ['Books', 'Made to Stick — Chip & Dan Heath', 'https://www.amazon.in/dp/1400064287'],
  ['Articles', 'Invisible Details of Interaction Design — Rauno Freiberg', 'https://rauno.me/craft/interaction-design'],
]

function Intro({ title, children }: { title: string; children: ReactNode }) {
  return <section className="replica-sub-intro"><h1>{title}</h1><p>{children}</p></section>
}

export function ReferenceSection({ route, renderArt }: { route: string; renderArt: ArtRenderer }) {
  if (route === '/notes') return <main>
    <Intro title="An ongoing log of thoughts and musings">A journal for observations, small moments, and things learned along the way.</Intro>
    <section className="replica-catalogue"><h2>Personal Catalogue</h2><div className="replica-gallery">
      {[['Solo tripping in Vietnam', 'trips/vietnam'], ['My ongoing bucket list', 'non-exhaustive-list-of-things-to-do'], ['Beautiful things', 'beautiful-things']].map(([title, slug], index) =>
        <a key={slug} href={`${referenceSource}/notes/${slug}`}><div className={`replica-catalogue-art replica-catalogue-art--${index}`} aria-hidden="true">{['↗', '☷', '✳'][index]}</div><h3>{title}</h3></a>)}
    </div></section>
    <section className="replica-list replica-all-notes"><div className="replica-section-head"><h2>All Notes</h2><a href={referenceSource + '/rss.xml'}>Subscribe via RSS ↗</a></div><NoteRows /></section>
  </main>
  if (route === '/experiments') return <main>
    <Intro title="Fun experiments and personal projects">Small sketches in code, motion, and systems. Each one is a way to learn by making.</Intro>
    <div className="replica-gallery replica-lab">{lab.map(([title], index) => <LabCard key={title} index={index} renderArt={renderArt} />)}</div>
  </main>
  if (route === '/work') return <main>
    <Intro title="Selected work, over the years">A few product design projects from recent years, from a new ordering experience to tools for restaurant partners.</Intro>
    <WorkGallery />
  </main>
  if (route === '/lists') return <main>
    <Intro title="Things worth bookmarking">Books, films and articles worth returning to. <a href="https://x.com/abhisek_im">Send a recommendation.</a></Intro>
    <section className="replica-bookmarks"><h2>Start here</h2><ul>{recommendations.map(([category, title, href]) =>
      <li key={href}><a href={href}><small>{category}</small><strong>{title}</strong></a></li>)}</ul></section>
    <nav className="replica-jump" aria-label="Jump to a list">{['Videos', 'Articles', 'Books'].map(category => <a href={'#' + category.toLowerCase()} key={category}>{category}</a>)}</nav>
    {['Videos', 'Articles', 'Books'].map(category => <section className="replica-bookmarks" key={category} id={category.toLowerCase()}>
      <h2>{category}</h2><ul>{recommendations.filter(item => item[0] === category).map(([, title, href]) => <li key={href}><a href={href}>{title}</a></li>)}</ul>
    </section>)}
  </main>
  if (route !== '/about') return <main><Intro title="Page not found"><a href={referenceLink('/')}>Back to the homepage</a></Intro></main>
  return <main>
    <Intro title="Nice to meet you. Here's a little about me :)">I’m Abhisek, a product designer based in Bengaluru. I lead design at Swiggy and previously worked at Zeta. Outside product design, I explore street photography and creative coding.</Intro>
    <section className="replica-about-section"><h2>Things I believe</h2><ul>
      {['Craft is a form of care.', 'Prototypes make ideas concrete.', 'Stay curious.', 'Pay attention to consistency.', 'Listen carefully.', 'Create clarity and leave room for autonomy.', 'Make things for the joy of making.'].map(belief => <li key={belief}>{belief}</li>)}
    </ul></section>
    <section className="replica-about-section"><h2>Connect</h2><p>Find me on <a href="https://www.instagram.com/im.abhisek/">Instagram</a>, <a href="https://x.com/abhisek_im">X</a>, <a href="https://www.linkedin.com/in/abhisek93/">LinkedIn</a>, or <a href="mailto:im.abhisek93@gmail.com">email me</a>.</p></section>
  </main>
}
