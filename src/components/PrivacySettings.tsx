import { useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { useLocale } from '../i18n/locale'
import { consentEvent, getAnalyticsConsent, setAnalyticsConsent } from '../lib/analyticsConsent'

function subscribe(update: () => void) {
  window.addEventListener(consentEvent, update)
  return () => window.removeEventListener(consentEvent, update)
}

export function PrivacySettings({ banner = false }: { banner?: boolean }) {
  const { locale } = useLocale()
  const consent = useSyncExternalStore(subscribe, getAnalyticsConsent)
  const english = locale === 'en'
  const title = english ? 'Privacy' : 'Конфиденциальность'
  if (banner && consent !== null) return null
  const controls = <div className="privacy-actions">
    <button type="button" aria-pressed={consent === 'deny'} onClick={() => setAnalyticsConsent('deny')} title={english ? 'No trackers' : 'Без трекеров'}>{english ? 'Decline' : 'Отклонить'}</button>
    <button type="button" aria-pressed={consent === 'allow'} onClick={() => setAnalyticsConsent('allow')} title={english ? 'Allow session recording too' : 'Разрешить ещё и запись сессий'}>
      {english ? 'Accept' : 'Принять'}
    </button>
  </div>
  // Banner copy is the author's: a joke headline, the reason in one line, the policy linked from «слежки».
  return banner ? <aside className="privacy-banner" aria-label={title} aria-describedby="privacy-banner-text">
    <p className="privacy-banner-title">{english
      ? <>A little <Link to="/privacy" title="Privacy and cookie policy">tracking</Link>, but only for UX 👀</>
      : <>Немного <Link to="/privacy" title="Политика конфиденциальности и использования файлов cookie">слежки</Link>, но только ради UX 👀</>}</p>
    <p id="privacy-banner-text">{english ? 'Metrica and Clarity show me where the site works and where it needs fixing' : 'Метрика и Clarity помогают понять, где сайт ок, а где надо чинить'}</p>
    {controls}
  </aside> : <InlineChoice consent={consent} english={english} />
}

/** Policy page: one line in the document's own voice that shows the current choice and flips it. */
function InlineChoice({ consent, english }: { consent: ReturnType<typeof getAnalyticsConsent>; english: boolean }) {
  const turnOff = () => setAnalyticsConsent('deny')
  const turnOn = () => setAnalyticsConsent('allow')
  const button = (label: string, action: () => void) => <button type="button" onClick={action}>{label}</button>
  const off = () => button(english ? 'Turn everything off' : 'Выключить всё', turnOff)
  return <p className="privacy-inline" id="privacy" aria-live="polite">
    {consent === 'allow' && <>{english ? 'Statistics and session recording are on for you now' : 'Сейчас у вас включены статистика и запись сессий'}{'\u00a0·'} {off()}</>}
    {consent === null && <>{english ? 'Only anonymous visit statistics are collected for you now' : 'Сейчас по вашим визитам собирается только обезличенная статистика'}{'\u00a0·'} {button(english ? 'Allow session recording' : 'Разрешить запись сессий', turnOn)}{'\u00a0·'} {off()}</>}
    {consent === 'deny' && <>{english ? 'Analytics is fully off for you now' : 'Сейчас аналитика у вас полностью выключена'}{'\u00a0·'} {button(english ? 'Turn on' : 'Включить', turnOn)}</>}
  </p>
}
