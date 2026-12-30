import { useRef, useState, useSyncExternalStore } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { publicAsset } from '../lib/publicAsset'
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
  const { pathname } = useLocation()
  const [dismissed, setDismissed] = useState(false)
  if (!banner) return <InlineChoice consent={consent} english={english} />
  if (dismissed || consent !== null || pathname === '/privacy') return null
  return <aside className="analytics-notice" aria-labelledby="analytics-heading">
    <ConsentCard headingId="analytics-heading" close={() => setDismissed(true)} />
  </aside>
}

export function AnalyticsSettingsButton() {
  const { locale } = useLocale()
  const dialog = useRef<HTMLDivElement>(null)
  const english = locale === 'en'
  return <>
    <button type="button" className="analytics-open" aria-haspopup="dialog"
      popoverTarget="analytics-settings">
      {english ? 'Analytics settings' : 'Настройки аналитики'}
    </button>
    <div id="analytics-settings" popover="auto" role="dialog" className="analytics-dialog" ref={dialog} aria-labelledby="analytics-settings-heading">
      <ConsentCard headingId="analytics-settings-heading" close={() => dialog.current?.hidePopover()} />
    </div>
  </>
}

function ConsentCard({ headingId, close }: { headingId: string; close: () => void }) {
  const { locale } = useLocale()
  const consent = useSyncExternalStore(subscribe, getAnalyticsConsent)
  const english = locale === 'en'
  const choose = (value: 'allow' | 'deny') => {
    close()
    if (value !== consent) setAnalyticsConsent(value)
  }
  return <div className="analytics-card">
    <div className="analytics-heading">
      <img src={publicAsset('/stickers/eyes.webp')} alt="" width="50" height="50" />
      <h2 id={headingId}>
        {english ? 'A little tracking, just for UX' : 'Немного слежки, но только ради UX'}
      </h2>
      <button className="analytics-close" type="button" onClick={close}
        aria-label={english ? 'Close' : 'Закрыть'}>×</button>
    </div>
    <p>{english
      ? 'Yandex Metrica collects visit statistics. If you accept, Metrica and Clarity also record sessions. Decline to turn off all analytics'
      : 'Яндекс Метрика собирает статистику посещений. С вашего согласия Метрика и Clarity также записывают сессии. При отказе вся аналитика отключается'}</p>
    <Link to="/privacy" onClick={close}>{english ? 'Privacy policy' : 'Политика конфиденциальности'} <span aria-hidden="true">→</span></Link>
    {consent && <p className="analytics-status">{consent === 'allow'
      ? (english ? 'Analytics enabled' : 'Аналитика включена')
      : (english ? 'Analytics disabled' : 'Аналитика выключена')}</p>}
    <div className="analytics-buttons">
      <button type="button" onClick={() => choose('deny')}>{english ? 'Decline' : 'Отклонить'}</button>
      <button type="button" onClick={() => choose('allow')}>{english ? 'Accept' : 'Принять'}</button>
    </div>
  </div>
}

/** Policy page: one line in the document's own voice that shows the current choice and flips it. */
function InlineChoice({ consent, english }: { consent: ReturnType<typeof getAnalyticsConsent>; english: boolean }) {
  const turnOff = () => setAnalyticsConsent('deny')
  const turnOn = () => setAnalyticsConsent('allow')
  const button = (label: string, action: () => void) => <button type="button" onClick={action}>{label}</button>
  // The choice reads as a plain sentence: the state, then the action as a link inside the text.
  const off = (lower = false) => button(english ? (lower ? 'turn everything off' : 'Turn everything off') : (lower ? 'выключить всё' : 'Выключить всё'), turnOff)
  return <p className="privacy-inline" id="privacy" aria-live="polite">
    {consent === 'allow' && <>{english ? 'Statistics and session recording are on for you now.' : 'Сейчас у вас включены статистика и запись сессий.'} {off()}</>}
    {consent === null && <>{english ? 'Only anonymous visit statistics are collected for you now.' : 'Сейчас по вашим визитам собирается только обезличенная статистика.'} {button(english ? 'Allow session recording' : 'Разрешить запись сессий', turnOn)} {english ? 'or' : 'или'} {off(true)}</>}
    {consent === 'deny' && <>{english ? 'Analytics is fully off for you now.' : 'Сейчас аналитика у вас полностью выключена.'} {button(english ? 'Turn on' : 'Включить', turnOn)}</>}
  </p>
}
