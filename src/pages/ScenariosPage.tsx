import { lazy, Suspense, useMemo, useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { computeScenarioDeltas, DESIGN_SCENARIOS, type ScenarioCategory } from '../data/scenarios'
import { Plan2D } from '../components/Plan2D'
import { navigate } from '../navigation'

const Plan3D = lazy(() => import('../components/Plan3D').then((m) => ({ default: m.Plan3D })))

const CATEGORIES: ScenarioCategory[] = [
  'All',
  'Space Optimization',
  'Interior Style',
  'Materials',
  'Furniture Arrangement',
  'Accessibility Screening',
  'Residential',
  'Commercial',
]

export function ScenariosPage({ activeScenarioId }: { activeScenarioId?: string }) {
  const [category, setCategory] = useState<ScenarioCategory>('All')
  const [selectedId, setSelectedId] = useState<string>(activeScenarioId ?? DESIGN_SCENARIOS[0].id)
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d')

  const filtered = useMemo(
    () => (category === 'All' ? DESIGN_SCENARIOS : DESIGN_SCENARIOS.filter((s) => s.category === category)),
    [category],
  )

  const activeScenario =
    DESIGN_SCENARIOS.find((s) => s.id === (activeScenarioId ?? selectedId)) ?? filtered[0] ?? DESIGN_SCENARIOS[0]

  const { original, alternative } = useMemo(() => activeScenario.buildPair(), [activeScenario])
  const deltas = useMemo(() => computeScenarioDeltas(original, alternative), [original, alternative])

  return (
    <section className="pm-page">
      <div className="pm-container">
        <header className="pm-page-header">
          <p className="pm-kicker">DESIGN SCENARIO LAB · {DESIGN_SCENARIOS.length} INTERACTIVE EXPERIMENTS</p>
          <h1>Test architectural decisions before building.</h1>
          <p className="pm-prose">
            Each scenario pairs an original SceneGraph against a concrete architectural alternative — comparing circulation, furniture occupancy, daylight screening, and material atmosphere with real calculated deltas.
          </p>
        </header>

        <div className="pm-filter-pills" role="group" aria-label="Scenario categories">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={category === c ? 'is-active' : ''}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="pm-scenarios-layout">
          <aside className="pm-scenario-list" aria-label="Scenario index">
            {filtered.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`pm-scenario-item ${activeScenario.id === s.id ? 'is-active' : ''}`}
                onClick={() => {
                  setSelectedId(s.id)
                  navigate(`/scenarios/${s.id}`)
                }}
              >
                <span className="pm-mono">{s.code} · {s.category}</span>
                <strong>{s.title}</strong>
                <small>{s.question}</small>
              </button>
            ))}
          </aside>

          <div className="pm-scenario-stage">
            <div className="pm-scenario-head">
              <div>
                <span className="pm-badge-terracotta">{activeScenario.code} · {activeScenario.category}</span>
                <h2>{activeScenario.title}</h2>
                <p className="pm-prose">{activeScenario.question}</p>
              </div>
              <div className="pm-scenario-head-actions">
                <div className="pm-segmented">
                  <button type="button" className={viewMode === '2d' ? 'is-active' : ''} onClick={() => setViewMode('2d')}>2D Plan</button>
                  <button type="button" className={viewMode === '3d' ? 'is-active' : ''} onClick={() => setViewMode('3d')}>3D Model</button>
                </div>
                <a
                  className="pm-btn pm-btn-primary pm-btn-sm"
                  href={`/studio/${activeScenario.projectId}`}
                  onClick={(e) => { e.preventDefault(); navigate(`/studio/${activeScenario.projectId}`) }}
                >
                  Open in Studio <ArrowUpRight size={14} />
                </a>
              </div>
            </div>

            <div className="pm-scenario-deltas">
              <div>
                <span>Furniture Footprint Δ</span>
                <strong>{deltas.occupancyDelta >= 0 ? '+' : ''}{deltas.occupancyDelta.toFixed(1)} m²</strong>
              </div>
              <div>
                <span>Daylight Screening Δ</span>
                <strong>{deltas.lightDelta >= 0 ? '+' : ''}{deltas.lightDelta} pts</strong>
              </div>
              <div>
                <span>Guardian Score Δ</span>
                <strong>{deltas.scoreDelta >= 0 ? '+' : ''}{deltas.scoreDelta} pts</strong>
              </div>
              <div>
                <span>Modeled Area</span>
                <strong>{deltas.m2.total.toFixed(1)} m²</strong>
              </div>
            </div>

            <div className="pm-compare-grid">
              <div className="pm-detail-card">
                <span className="pm-badge-subtle">ORIGINAL · {original.name}</span>
                {viewMode === '2d' ? (
                  <Plan2D scene={original} selected={undefined} onSelect={() => undefined} compact />
                ) : (
                  <Suspense fallback={<div className="pm-canvas-loading">Loading 3D…</div>}>
                    <Plan3D scene={original} showControls={false} />
                  </Suspense>
                )}
              </div>
              <div className="pm-detail-card">
                <span className="pm-badge-terracotta">ALTERNATIVE · {alternative.name}</span>
                {viewMode === '2d' ? (
                  <Plan2D scene={alternative} selected={undefined} onSelect={() => undefined} compact />
                ) : (
                  <Suspense fallback={<div className="pm-canvas-loading">Loading 3D…</div>}>
                    <Plan3D scene={alternative} showControls={false} />
                  </Suspense>
                )}
              </div>
            </div>

            <div className="pm-scenario-rationale">
              <strong>Architectural Rationale</strong>
              <p>{activeScenario.architecturalRationale}</p>
              <a href="/compare" onClick={(e) => { e.preventDefault(); navigate('/compare') }}>
                Open full project comparison tool <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
