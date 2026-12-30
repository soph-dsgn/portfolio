import { useEffect, useId, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { experience, education, skillGroups, toolLogos } from '../data/portfolio'
import { useLocale } from '../i18n/locale'
import { FocusHeading } from './FocusHeading'
import { Sticker } from './StudioStickers'
import { Icon } from './Icon'

function Pair() {
  return <svg className="face-pair" viewBox="0 0 142 84" fill="none" stroke="white" aria-hidden="true">
    <path d="M71 17a39 39 0 1 0 0 50a39 39 0 1 0 0-50Z" strokeWidth="2"/>
    {[41,101].map((x,i) => <g key={x} transform={'translate(' + x + ' 42)'}>
      <circle r="30" fill={i ? 'var(--brand-ink)' : 'white'} strokeWidth="4"/>
      <g stroke={i ? 'white' : 'var(--brand-ink)'} strokeWidth="5">
        <path d="M-16 0a16 16 0 0 0 32 0"/>
        <path className="face-eyes" d="M-9 -10v1M9 -10v1" strokeLinecap="round" strokeWidth="7"/>
      </g>
    </g>)}
  </svg>
}

const labels = ['Опыт работы', 'Обучение', 'Навыки']
const subtitles = ['Какие продукты я проектировала', 'Что из учёбы пригодилось в работе', 'Как я выбираю инструменты под задачу']
const coverStickers = [['years', 'sprint'], ['eyes', 'cursor'], ['figma', 'command']] as const
const entries = [[...experience].reverse(), education]

function FolderContents() {
  const id = useId()
  return <svg viewBox="0 0 580 390" className="file-back" aria-hidden="true">
    <defs>
      <linearGradient id={id + '-paper'} x2=".16" y2="1">
        <stop stopColor="#f8f9ff" />
        <stop offset="1" stopColor="#dae1f0" />
      </linearGradient>
      <g id={id + '-sheet'}>
        <rect width="308" height="282" rx="26" fill={`url(#${id}-paper)`} stroke="#fff" strokeWidth="3" />
        <g strokeLinecap="round">
          <path d="M37 39H271" stroke="#c1c7d9" strokeWidth="17" />
          <path d="M35 78H147 M170 78H273 M35 107H273 M35 136H273 M35 165H219 M35 216H273 M35 245H175"
            stroke="#c9cede" strokeWidth="10" />
        </g>
      </g>
    </defs>
    <rect x="22" y="38" width="536" height="352" rx="42" fill="var(--spine)" />
    <g className="file-papers">
      <use href={`#${id}-sheet`} />
      <use href={`#${id}-sheet`} />
      <use href={`#${id}-sheet`} />
    </g>
  </svg>
}

function Folder({ index, progress, open }: { index: number; progress: MotionValue<number>; open: () => void }) {
  const { t } = useLocale()
  // First a loose stack, then each cover settles in front of the last one.
  const at = .36 + index * .26
  const leave = index === 2 ? [.97, 1] : [at+.18, at+.26]
  const times = [0,.16,.23,at-.08,at,...leave]
  const y = useTransform(progress, times, ['85svh', (39+index*8)+'svh',(36+index*8)+'svh',
    (index ? 72 : 30)+'svh','4svh','4svh',index === 2 ? '4svh' : '2svh'])
  const x = useTransform(progress, [.16,at-.08,at], [[5,-8,4][index]+'%',index ? '10%' : '4%','0%'])
  const rotate = useTransform(progress, [.16,at-.08,at,...leave], [[1,-7,4][index],index ? 8 : 1,0,0,index === 2 ? 0 : -6])
  const scale = useTransform(progress,leave,[1,index === 2 ? 1 : .91])
  const opacity = useTransform(progress,leave,[1,index === 2 ? 1 : 0])
  const item = labels[index]
  return <motion.button type="button" className="file-cover" style={{ x, y, rotate, scale, opacity }}
    onFocus={e => {
      if (!e.currentTarget.matches(':focus-visible') || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const stage = e.currentTarget.closest('section')!
      window.scrollTo({top: scrollY + stage.getBoundingClientRect().top + (stage.offsetHeight - innerHeight) * (at+.06), behavior:'instant'})
    }}
    onClick={open} aria-haspopup="dialog" aria-label={t(item)} aria-description={t(subtitles[index])}>
    <FolderContents />
    <span className="file-front">
      <span className="file-stickers" aria-hidden="true">
        {coverStickers[index].map(design => <Sticker key={design} design={design} />)}
      </span>
      <strong>{t(item)}</strong>
      <span>{t(subtitles[index])}</span>
    </span>
  </motion.button>
}

function Details({ index, close }: { index: number; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { t } = useLocale()
  useEffect(() => {
    const node = ref.current!
    node.showModal()
    return () => node.close()
  }, [])
  return <dialog ref={ref} className="file-dialog" aria-labelledby="file-heading"
    onClose={e => { if (!e.currentTarget.open) close() }}
    onClick={e => { if (e.target === e.currentTarget) ref.current?.close() }}>
    <article>
      <header>
        <h3 id="file-heading">{t(labels[index])}</h3>
        <button type="button" className="file-close" aria-label={t('Закрыть')} onClick={() => ref.current?.close()}><Icon name="close" /></button>
      </header>
      {index === 2 ? skillGroups.map(group => <section key={group.title}>
        <h4>{t(group.title)}</h4>
        <p>{t(group.description)}</p>
        <ul className="sc-lore-skills">
          {toolLogos.filter(tool => group.tools.includes(tool.id)).map(tool => <li key={tool.id}>
            <img src={tool.src} width="18" height="18" alt="" />{t(tool.label)}
          </li>)}
        </ul>
      </section>) : entries[index].map(row => <section key={row.company}>
        <h4>{row.logo && <img src={row.logo} alt="" width="34" height="34" />}{t(row.company)}</h4>
        <p className="file-meta">{t(row.role)} / {t(row.period)}</p>
        {row.summary && <p>{t(row.summary)}</p>}
        {row.example && <p>{t(row.example)}</p>}
        {row.certificateUrl && <a href={row.certificateUrl} target="_blank" rel="noreferrer">{t('Посмотреть сертификат')}<Icon name="external" /></a>}
      </section>)}
    </article>
  </dialog>
}

function ExperienceIntro() {
  const { t } = useLocale()
  const panel = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: panel, offset: ['start end', 'end start'] })
  const faces = useTransform(scrollYProgress, [0, .5, 1], ['65%', '0%', '-65%'])
  const scale = useTransform(scrollYProgress, [.12, .46, .64, .95], [.92, 1, 1, .96])
  const caption = useTransform(scrollYProgress, [.2, .5, .85], ['120%', '0%', '-80%'])
  return <div className="experience-light" ref={panel}>
    <motion.div style={reduced ? undefined : { y: faces }}><Pair /></motion.div>
    <motion.h2 style={reduced ? undefined : { scale }}>
      <FocusHeading text={t('3+ года в дизайне')} once />
    </motion.h2>
    <motion.p style={reduced ? undefined : { y: caption }}>{t('И да, я вижу тот лишний пиксель')}</motion.p>
  </div>
}

export function StudioExperience() {
  const { t } = useLocale()
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const { scrollYProgress } = useScroll({target:ref,offset:['start start','end end']})
  const opacity = useTransform(scrollYProgress,[.18,.32],[1,0])
  const y = useTransform(scrollYProgress,[.18,.32],['-7svh','-30svh'])
  const heading = [t('Вся моя жизнь'), t('в трёх папках.'), t('Ну почти')].join('\n')
  return <div id="experience">
    <ExperienceIntro />
    <section className="files" ref={ref} aria-label={t('Опыт')}>
      <div className="files-stage">
        <motion.h2 style={{ opacity, y }}>
          <FocusHeading key={heading} text={heading} />
        </motion.h2>
        {labels.map((label,i) => <Folder key={label} index={i} progress={scrollYProgress} open={() => setActive(i)} />)}
      </div>
    </section>
    {active !== null && <Details index={active} close={() => setActive(null)} />}
  </div>
}
