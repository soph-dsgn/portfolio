import { lazy, Suspense, useLayoutEffect, useRef } from 'react'
import {
  BrowserRouter,
  Link,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useNavigationType,
} from 'react-router-dom'
import { ShowcaseHome } from './pages/ShowcaseHome'
import { savedPageScroll, savePageScroll } from './lib/pageScroll'
import { cancelSectionNavigation, navigateToSection } from './lib/canvasNavigation'
import { ScrollReveals } from './components/ScrollReveals'
import { ShowcaseDock, ShowcaseTopBar, ShowcaseBottomFade } from './components/ShowcaseChrome'
import { StudioNav } from './components/StudioNav'
import { StudioContact } from './components/StudioContact'
import { StudioFooter } from './components/StudioFooter'
import { CopyrightPage } from './pages/CopyrightPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { useCaseScrollTracking, usePageTracking } from './hooks/useAnalyticsTracking'
import { UISoundProvider } from './lib/uiSound'
import { PrivacySettings } from './components/PrivacySettings'

const ProjectPage = lazy(() => import('./pages/ProjectPage').then(module => ({ default: module.ProjectPage })))

function AnalyticsTracking() {
  usePageTracking()
  useCaseScrollTracking()
  return null
}

function ScrollToPage() {
  const { pathname, search, hash, key } = useLocation()
  const navigate = useNavigate()
  const navigationType = useNavigationType()
  const previousPath = useRef<string | null>(null)
  useLayoutEffect(() => {
    if (previousPath.current !== null && previousPath.current !== pathname) {
      document.getElementById('main-content')?.focus({ preventScroll: true })
    }
    cancelSectionNavigation()
    // An explicit section link is a PUSH. A return from a case starts at the hero,
    // even if the previous home entry still points to the case list.
    const historyVisit = navigationType === 'POP'
    const startAtHero = pathname === '/' && historyVisit && (
      (previousPath.current === null && (!hash || hash === '#cases')) ||
      previousPath.current?.startsWith('/projects/')
    )
    const restored = historyVisit ? savedPageScroll(key) : undefined
    if (startAtHero) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      if (hash) navigate({ pathname, search }, { replace: true })
    } else if (restored !== undefined) {
      window.scrollTo({ top: restored, behavior: 'instant' })
    } else if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target && pathname.startsWith('/projects/')) {
        navigateToSection(target, previousPath.current === pathname ? 'smooth' : 'instant')
      } else target?.scrollIntoView({ behavior: previousPath.current === pathname && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' })
    } else if (previousPath.current !== pathname || pathname === '/')
      window.scrollTo({ top: 0, behavior: 'instant' })
    previousPath.current = pathname
    return () => savePageScroll(key, window.scrollY)
  }, [pathname, search, hash, key, navigationType, navigate])
  return null
}
function InnerLayout() {
  const { pathname } = useLocation()
  const isCase = pathname.startsWith('/projects/')
  return <div className="studio studio-inner" id="intro">
    <StudioNav backTo="/" />
    <Outlet />
    <div id="contacts" className="sc">
      {isCase && <StudioContact location="case-cta" />}
      <StudioFooter />
    </div>
  </div>
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <UISoundProvider>
      <a className="skip-link" href="#main-content">
        Перейти к содержимому
      </a>
      <ScrollToPage />
      <AnalyticsTracking />
      <ScrollReveals />
      <Suspense fallback={null}><Routes>
        <Route path="/" element={<ShowcaseHome />} />
        <Route element={<InnerLayout />}>
          <Route path="/projects/:slug" element={<ProjectPage />} />
          <Route path="/copyright" element={<CopyrightPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
        </Route>
        <Route
          path="*"
          element={<>
            <ShowcaseTopBar />
            <main className="not-found" id="main-content" tabIndex={-1}>
              <h1>Кажется, такой страницы у меня нет</h1>
              <Link className="button" to="/">
                На главную
              </Link>
            </main>
            <ShowcaseBottomFade />
            <ShowcaseDock />
          </>}
        />
      </Routes></Suspense>
      <PrivacySettings banner />
      </UISoundProvider>
    </BrowserRouter>
  )
}
export default App
