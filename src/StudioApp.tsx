import { lazy, Suspense, useEffect, useState } from 'react'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { LandingPage } from './pages/LandingPage'
import { curatedCollection, findProjectById } from './data/catalog'
import { readProjects } from './data/localProjects'
import { navigate } from './navigation'

const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })))
const ProjectDetailPage = lazy(() => import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectDetailPage })))
const StudioPage = lazy(() => import('./pages/StudioPage').then((m) => ({ default: m.StudioPage })))
const MaterialsPage = lazy(() => import('./pages/MaterialsPage').then((m) => ({ default: m.MaterialsPage })))
const IntelligencePage = lazy(() => import('./pages/IntelligencePage').then((m) => ({ default: m.IntelligencePage })))
const ScenariosPage = lazy(() => import('./pages/ScenariosPage').then((m) => ({ default: m.ScenariosPage })))
const ComparePage = lazy(() => import('./pages/ComparePage').then((m) => ({ default: m.ComparePage })))
const AnalyzePage = lazy(() => import('./pages/AnalyzePage').then((m) => ({ default: m.AnalyzePage })))
const CaseStudyPage = lazy(() => import('./pages/CaseStudyPage').then((m) => ({ default: m.CaseStudyPage })))
const SavedPage = lazy(() => import('./pages/UtilityPages').then((m) => ({ default: m.SavedPage })))
const ReportPage = lazy(() => import('./pages/UtilityPages').then((m) => ({ default: m.ReportPage })))
const MethodologyPage = lazy(() => import('./pages/UtilityPages').then((m) => ({ default: m.MethodologyPage })))
const SettingsPage = lazy(() => import('./pages/UtilityPages').then((m) => ({ default: m.SettingsPage })))

export default function StudioApp() {
  const [pathname, setPathname] = useState(() => window.location.pathname)

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const parts = pathname.split('/').filter(Boolean)
  const page = parts[0] ?? ''
  const id = parts[1]

  const resolveScene = (targetId?: string) =>
    findProjectById(targetId) ??
    readProjects().find((entry) => entry.scene.id === targetId)?.scene ??
    curatedCollection[0]

  let content: React.ReactNode
  if (!page) {
    content = <LandingPage />
  } else if (page === 'projects' && !id) {
    content = <ProjectsPage />
  } else if (page === 'projects' && id) {
    const found = findProjectById(id) ?? readProjects().find((e) => e.scene.id === id)?.scene
    content = found ? <ProjectDetailPage scene={found} /> : <NotFound />
  } else if (page === 'studio') {
    const scene = id ? findProjectById(id) ?? readProjects().find((e) => e.scene.id === id)?.scene : curatedCollection[0]
    content = scene ? <StudioPage key={scene.id} initialScene={scene} /> : <NotFound />
  } else if (page === 'materials') {
    content = <MaterialsPage />
  } else if (page === 'intelligence') {
    content = <IntelligencePage scene={resolveScene(id)} />
  } else if (page === 'scenarios') {
    content = <ScenariosPage activeScenarioId={id} />
  } else if (page === 'compare') {
    content = <ComparePage />
  } else if (page === 'analyze') {
    content = <AnalyzePage />
  } else if (page === 'reports') {
    content = <ReportPage scene={resolveScene(id)} />
  } else if (page === 'saved') {
    content = <SavedPage />
  } else if (page === 'case-study') {
    content = <CaseStudyPage />
  } else if (page === 'methodology') {
    content = <MethodologyPage />
  } else if (page === 'settings') {
    content = <SettingsPage />
  } else {
    content = <NotFound />
  }

  return (
    <div className="pm-app">
      <Navbar pathname={pathname} />
      <main id="main-content">
        <Suspense fallback={<div className="pm-container pm-page" style={{ minHeight: '85vh' }}><p role="status">Loading architectural workspace…</p></div>}>
          {content}
        </Suspense>
      </main>
      {page !== 'studio' && <Footer />}
    </div>
  )
}

function NotFound() {
  return (
    <section className="pm-page">
      <div className="pm-container pm-empty-state">
        <p className="pm-kicker">404 · SPACE NOT FOUND</p>
        <h1>This architectural view is unavailable.</h1>
        <a
          className="pm-btn pm-btn-primary pm-btn-sm"
          href="/projects"
          onClick={(e) => {
            e.preventDefault()
            navigate('/projects')
          }}
        >
          Browse Project Collection
        </a>
      </div>
    </section>
  )
}
