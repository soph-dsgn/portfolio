import { getAnalyticsConsent } from './analyticsConsent'

/* Two levels of analytics.
   Basic statistics (Yandex Metrica without Webvisor: visits, pages, sources, goals) run for every visitor
   who has not pressed «Отклонить». Session recording (Metrica Webvisor and Microsoft Clarity) runs only
   after «Принять». «Отклонить» switches everything off. */

const metrikaId = Number(import.meta.env.VITE_YANDEX_METRIKA_ID || '113354835')
const clarityId = import.meta.env.VITE_CLARITY_PROJECT_ID || 'yrw5j54ads'

export type AnalyticsEvent =
  | 'project_open'
  | 'contact_click'
  | 'telegram_click'
  | 'resume_click'
  | 'linkedin_click'
  | 'email_click'
  | 'case_scroll_50'
  | 'case_scroll_90'

type EventParams = Partial<Record<'project' | 'location' | 'source', string>>

let metrikaStarted = false
let clarityStarted = false
let previousPageUrl: string | null = null
let previousPagePath: string | null = null

const basicAllowed = () => getAnalyticsConsent() !== 'deny'
const recordingAllowed = () => getAnalyticsConsent() === 'allow'

function addScript(src: string) {
  if ([...document.scripts].some((script) => script.src === src)) return
  const script = document.createElement('script')
  script.src = src
  script.async = true
  document.head.appendChild(script)
}

/** Metrica starts once per page load; Webvisor is decided at that moment, so a fresh consent records from the next load. */
function startMetrika() {
  if (metrikaStarted || !import.meta.env.PROD) return
  metrikaStarted = true
  if (!window.ym) {
    const queue: YandexMetrika = (...args: unknown[]) => {
      ;(queue.a ??= []).push(args)
    }
    queue.l = Date.now()
    window.ym = queue
  }
  window.ym(metrikaId, 'init', {
    defer: true,
    webvisor: recordingAllowed(),
    clickmap: true,
    accurateTrackBounce: true,
    trackLinks: true,
  })
  addScript(`https://mc.yandex.ru/metrika/tag.js?id=${metrikaId}`)
}

function startClarity() {
  if (clarityStarted || !import.meta.env.PROD || !recordingAllowed()) return
  clarityStarted = true
  if (!window.clarity) {
    const queue: MicrosoftClarity = (...args: unknown[]) => {
      ;(queue.q ??= []).push(args)
    }
    window.clarity = queue
  }
  addScript(`https://www.clarity.ms/tag/${clarityId}`)
}

/** Called when the choice changes: «Принять» adds Clarity at once, «Отклонить» needs a reload to unload the scripts. */
export function applyConsent() {
  if (!basicAllowed()) return (metrikaStarted || clarityStarted) && import.meta.env.PROD
  startMetrika()
  startClarity()
  return false
}

// React StrictMode can rerun effects; only a changed route path is a new pageview.
export function trackPageView(path: string, url: string) {
  if (!basicAllowed()) return false
  if (previousPagePath === path) return false
  startMetrika()
  startClarity()
  const referer = previousPageUrl ?? document.referrer
  previousPagePath = path
  previousPageUrl = url

  if (import.meta.env.PROD) {
    window.ym?.(metrikaId, 'hit', url, { title: document.title, referer })
    // Clarity observes browser history changes itself; no synthetic page event.
  }
  return true
}

export function trackEvent(name: AnalyticsEvent, params: EventParams) {
  if (!basicAllowed()) return
  if (!import.meta.env.PROD) {
    console.info('[analytics]', name, params)
    return
  }
  startMetrika()
  window.ym?.(metrikaId, 'reachGoal', name, params)
  // Every contact link also counts towards one shared «any contact» goal.
  if (name === 'linkedin_click' || name === 'email_click' || name === 'resume_click') window.ym?.(metrikaId, 'reachGoal', 'contact_click', params)
  if (recordingAllowed()) {
    startClarity()
    window.clarity?.('event', name)
  }
}
