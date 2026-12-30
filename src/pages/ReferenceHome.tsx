/** @jsxImportSource react */
import { useEffect, useId } from 'react'
import { OpeningGarden } from '../components/OpeningGarden'
import { ReferenceCurrently } from '../components/ReferenceCurrently'
import { ReferenceWeather } from '../components/ReferenceWeather'
import { NoteRows, ReferenceSection } from './ReferenceSections'
import { referenceLink, referencePath } from '../lib/referenceRoutes'

const navigation = [
  ['Home', '/'], ['Notes', '/notes'], ['Experiments', '/experiments'],
  ['Work', '/work'], ['Lists', '/lists'], ['About', '/about'],
]
const experiments = ['LED Rangoli', 'Stitch effect', 'Wavy Text']

function ExperimentArt({ index, variant = 0 }: { index: number; variant?: number }) {
  const thread = useId()
  if (index === 2) return <div className="replica-wave" data-variant={variant} aria-hidden="true">{Array.from({ length: 8 }, (_, row) => <span key={row} style={{ animationDelay: `-${row * .22}s` }}>T E X T W A V E</span>)}</div>
  if (index === 1) return <svg viewBox="0 0 150 188" className="replica-stitch" aria-hidden="true">
    <defs><pattern id={thread} width="5" height="7" patternUnits="userSpaceOnUse"><path d="m0 0 2.5 6L5 0" stroke="#fff" strokeOpacity=".28" fill="none" /></pattern></defs>
    <g transform={variant === 1 ? 'translate(150) scale(-1 1)' : undefined} className={variant === 2 ? 'replica-stitch-moving' : undefined}>
    <path d="M16 166Q9 134 24 103T41 69Q35 43 54 22T93 26Q116 46 103 67Q131 79 114 112T137 156L98 170 56 158Z" fill="#37446a" />
    <path d="M54 42Q84 20 95 45L101 65 86 76 78 102 62 94 54 72 47 63Z" fill="#ae845d" />
    <path d="M18 163 34 113 63 89l14 26 16-18 26 20 18 45-34 9-35-14-25 17Z" fill="#574737" />
    <path d="m29 151 18-17 13 21 13-31 20 18 26-13 13 28-34 13-31-13-22 17Z" fill="#97743f" />
    <path d="M47 54q14-31 42-14l10 20-6 12-7 4-7 14-13-5-5-12-9-3Z" fill="#b38b65" />
    <path d="M50 58q11-25 33-21 11 3 17 14l-5-17-11-12-24 4-15 16Z" fill="#24354f" />
    <path d="m67 58 9-1m9-2 7 2m-14 5-2 7 5 1m-11 7 12 1" fill="none" stroke="#573829" strokeWidth="1.7" strokeLinecap="round" />
    <path d="M16 166Q9 134 24 103T41 69Q35 43 54 22T93 26Q116 46 103 67Q131 79 114 112T137 156L98 170 56 158Z" fill={`url(#${thread})`} />
    </g>
  </svg>
  return <svg viewBox="0 0 180 225" className="replica-rangoli" aria-hidden="true">
    {Array.from({ length: 16 }, (_, ray) => <g key={ray} transform={`rotate(${ray * 22.5} 90 112.5)`}>
      {Array.from({ length: 10 }, (_, dot) => <circle key={dot} cx="90" cy={101 - dot * 10}
        r={dot < 2 ? 1.8 : 2.1} fill={['#f34582', '#ef3439', '#3a5bee', '#5a68f7'][(ray + dot) % 4]} />)}
    </g>)}
    <circle cx="90" cy="112.5" r="7" fill="none" stroke="#f34582" strokeWidth="1.5" />
  </svg>
}

export function ReferenceHome() {
  const isHome = referencePath === '/'
  useEffect(() => {
    const label = navigation.find(([, path]) => path === referencePath)?.[0]
    document.title = isHome ? 'Abhisek Mishra — Reference Study' : `${label ?? 'Page not found'} — Reference Study`
  }, [isHome])
  return <div className="reference-replica" data-home={isHome} lang="en">
    <header className="replica-header">
      <a className="replica-name" href={referenceLink('/')}>Abhisek Mishra</a>
      <nav aria-label="Primary">
        {navigation.map(([label, path]) => <a key={path} href={referenceLink(path)} aria-current={path === referencePath ? 'page' : undefined}>{label}</a>)}
      </nav>
    </header>
    {isHome ? <OpeningGarden paintable /> : <ReferenceBanner route={referencePath} />}
    {isHome ? <main className="replica-home-main">
      <section className="replica-intro">
        <h1>Designing and building things to spark delight</h1>
        <p>I’m Abhisek, a product designer, creative coder, and street photographer who follows a long list of interests. I like experimenting with software, photographing the small moments that make up a day, and figuring out how to brew a better cup of coffee. As Director of Design at <a href="https://www.swiggy.com/">Swiggy</a>, I work on products for the food marketplace.</p>
        <p>I’m always happy to talk about design, creative projects, and the ideas that come up along the way. <a href="https://x.com/abhisek_im">Send me a message</a> if you’d like to catch up over coffee.</p>
      </section>
      <ReferenceCurrently />
      <section className="replica-list" aria-labelledby="replica-notes">
        <div className="replica-section-head"><h2 id="replica-notes">Recent Notes</h2><a href={referenceLink('/notes')}>See all →</a></div>
        <NoteRows recent />
      </section>
      <section className="replica-experiments" aria-labelledby="replica-experiments">
        <div className="replica-section-head"><h2 id="replica-experiments">Experiments</h2><a href={referenceLink('/experiments')}>See all →</a></div>
        <div className="replica-gallery">
          {experiments.map((title, index) => <article key={title}>
            <div className="replica-art"><ExperimentArt index={index} /></div>
            <h3>{title}</h3>
          </article>)}
        </div>
      </section>
    </main> : <ReferenceSection route={referencePath} renderArt={(index, variant) => <ExperimentArt index={index} variant={variant} />} />}
    <ReferenceWeather scene={isHome} />
  </div>
}

function ReferenceBanner({ route }: { route: string }) {
  if (route === '/work') return <div className="replica-sub-banner replica-wordmark">
    <strong>finesse</strong><p>Words that come up again and again at work.</p>
  </div>
  if (route === '/about') return <div className="replica-sub-banner replica-portrait" aria-hidden="true"><ExperimentArt index={1} /></div>
  if (route === '/lists') return <div className="replica-sub-banner replica-list-scene">
    <div className="replica-orbits" aria-hidden="true"><i /><i /><i /></div>
    <p>A worldview shaped by what I read, watch and see.</p>
    <nav aria-label="Bookmark categories">{['Videos', 'Books', 'Articles'].map(name => <a href={'#' + name.toLowerCase()} key={name}>{name}</a>)}</nav>
  </div>
  if (route === '/experiments') return <div className="replica-sub-banner replica-banner-lab">
    <div aria-hidden="true"><ExperimentArt index={0} /></div><p>Click around and have fun.</p>
  </div>
  return <div className="replica-sub-banner replica-note-scene">
    <div aria-hidden="true">{Array.from({ length: 42 }, (_, index) => <i key={index}
      style={{ left: `${3 + (index * 13.7) % 94}%`, top: `${12 + (index * 17.6) % 66}%`, animationDelay: `-${index % 7}s` }} />)}</div>
    <p>A generative sketch that changes with each journal entry.</p>
  </div>
}
