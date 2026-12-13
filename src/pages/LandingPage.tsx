import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Layers,
  Pause,
  Play,
  Ruler,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react'
const Plan3D = lazy(() => import('../components/Plan3D').then((m) => ({ default: m.Plan3D })))
const LandingIntelChart = lazy(() =>
  import('../components/LandingIntelChart').then((m) => ({ default: m.LandingIntelChart })),
)
import { curatedCollection, getProjectMeta, guardianDiagnosticProject } from '../data/catalog'
import { ARCHITECTURAL_MATERIALS, INTERIOR_PALETTES } from '../data/materials'
import { area, dna, lightScore, metrics } from '../intelligence/metrics'
import { validateScene } from '../geometry/guardian'
import { Drawing } from '../components/Drawing'
import { MaterialSwatch } from '../components/MaterialSwatch'
import { MeasuredPlan } from '../components/MeasuredPlan'
import { Reveal } from '../components/Motion'
import { navigate } from '../navigation'
import type { RenderStage } from '../components/Plan3D'

const HERO_STAGES: { id: RenderStage; step: string; label: string; caption: string }[] = [
  { id: 'plan', step: '01', label: '2D Plan', caption: 'Canonical room polygons & wall topology' },
  { id: 'wireframe', step: '02', label: 'Wireframe', caption: 'Extruded structural boundary mesh' },
  { id: 'cutaway', step: '03', label: 'Cutaway', caption: 'Section-cut walls, glazing & door thresholds' },
  { id: 'furnished', step: '04', label: 'Furnished 3D', caption: 'Procedural joinery, textiles & soft daylight' },
  { id: 'intelligence', step: '05', label: 'Spatial Overlay', caption: 'Deterministic daylight & zoning screening' },
]

export function LandingPage() {
  const [heroStage, setHeroStage] = useState<RenderStage>('furnished')
  const [autoPlay, setAutoPlay] = useState(false)
  const [heroVisible, setHeroVisible] = useState(true)
  const [hero3dReady, setHero3dReady] = useState(false)
  const [material3dVisible, setMaterial3dVisible] = useState(false)
  const [heroRoomId, setHeroRoomId] = useState('room-1')
  const heroStageRef = useRef<HTMLDivElement>(null)
  const materialSectionRef = useRef<HTMLDivElement>(null)

  // Section 4: Interactive room exploration
  const [exploreRoomId, setExploreRoomId] = useState('room-1')
  // Section 5: Real-time material switching
  const [activeMaterialId, setActiveMaterialId] = useState('natural-oak')
  // Section 6: Before/After style slider
  const [styleSplit, setStyleSplit] = useState(52)
  // Section 8: Geometry Guardian toggle
  const [guardianFixed, setGuardianFixed] = useState(false)

  const courtyard = curatedCollection[0]
  const japandi = curatedCollection.find((p) => p.id === 'japandi-2bhk') ?? curatedCollection[1]

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const isDesktop = window.innerWidth >= 900
    if (isDesktop) {
      const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }
      if (w.requestIdleCallback) {
        w.requestIdleCallback(() => setHero3dReady(true), { timeout: 1200 })
      } else {
        window.setTimeout(() => setHero3dReady(true), 600)
      }
    }
    if (prefersReduced) return
    const id = window.setTimeout(() => setAutoPlay(true), 2200)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    const el = materialSectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setMaterial3dVisible(true)
      return
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMaterial3dVisible(true)
          obs.disconnect()
        }
      },
      { rootMargin: '240px' },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    const el = heroStageRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting), { threshold: 0.1 })
    obs.observe(el)
    const onVis = () => setHeroVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      obs.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  useEffect(() => {
    if (!autoPlay || !heroVisible) return
    const timer = window.setInterval(() => {
      setHeroStage((prev) => {
        const idx = HERO_STAGES.findIndex((s) => s.id === prev)
        return HERO_STAGES[(idx + 1) % HERO_STAGES.length].id
      })
    }, 4800)
    return () => window.clearInterval(timer)
  }, [autoPlay, heroVisible])

  const heroMetrics = useMemo(() => metrics(courtyard), [courtyard])
  const heroDna = useMemo(() => dna(courtyard), [courtyard])

  // Section 5 scene with live material applied to living room
  const materialDemoScene = useMemo(() => {
    const clone = structuredClone(courtyard)
    clone.rooms = clone.rooms.map((r) =>
      r.id === 'room-1' ? { ...r, metadata: { ...r.metadata, materialId: activeMaterialId } } : r,
    )
    return clone
  }, [courtyard, activeMaterialId])

  // Section 7 chart data
  const roomAreaData = useMemo(
    () =>
      courtyard.rooms.map((r) => ({
        name: r.name.replace(' and dining', ''),
        area: Number(area(r).toFixed(1)),
        daylight: lightScore(courtyard, r),
      })),
    [courtyard],
  )

  // Section 8 Guardian scene
  const guardianScene = useMemo(() => {
    const base = structuredClone(guardianDiagnosticProject)
    if (!guardianFixed) return base
    base.rooms[1].bounds = { x: 6.5, y: 0, width: 4.5, height: 5 }
    base.furniture[1].bounds = { x: 7.2, y: 0.8, width: 1.8, height: 0.85 }
    base.doors[1].width = 0.9
    base.doors[2].position = { x: 8.5, y: 6.0 }
    base.windows[1].exterior = true
    return base
  }, [guardianFixed])

  const guardianResult = useMemo(() => validateScene(guardianScene), [guardianScene])
  const exploredRoom = courtyard.rooms.find((r) => r.id === exploreRoomId) ?? courtyard.rooms[0]
  const activeStageMeta = HERO_STAGES.find((s) => s.id === heroStage) ?? HERO_STAGES[3]

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(href)
  }

  return (
    <div className="pm-landing">
      {/* SECTION 1 — INTERACTIVE ARCHITECTURAL HERO */}
      <section className="pm-hero">
        <div className="pm-hero-bg-grid" aria-hidden="true" />
        <div className="pm-container pm-hero-grid">
          <div className="pm-hero-copy">
            <span className="pm-eyebrow">
              <Compass size={13} /> ARCHITECTURAL INTELLIGENCE ATELIER · ZERO-LOGIN DEMO
            </span>
            <h1 className="pm-hero-title">
              Every space has a story.
              <br />
              <em>See beyond the floor plan.</em>
            </h1>
            <p className="pm-hero-lead">
              Transform 2D architectural drawings into validated SceneGraphs, interactive 3D models, tactile material palettes, and deterministic spatial screening — in seconds, with zero sign-up.
            </p>

            <div className="pm-hero-ctas">
              <a className="pm-btn pm-btn-primary" href="/studio/courtyard" onClick={(e) => go(e, '/studio/courtyard')}>
                Launch Interactive Demo <ArrowUpRight size={17} />
              </a>
              <a className="pm-btn pm-btn-outline" href="/analyze" onClick={(e) => go(e, '/analyze')}>
                <Upload size={16} /> Analyze Your Floor Plan
              </a>
            </div>

            <div className="pm-hero-sublinks">
              <a href="/projects" onClick={(e) => go(e, '/projects')}>
                Explore Architectural Projects <ArrowRight size={14} />
              </a>
              <a href="/case-study" onClick={(e) => go(e, '/case-study')}>
                Design Case Study <ArrowRight size={14} />
              </a>
            </div>
          </div>

          <div ref={heroStageRef} className="pm-hero-stage">
            <div className="pm-stage-chrome">
              <div className="pm-stage-meta">
                <span className="pm-stage-pill">COURTYARD RESIDENCE · {heroMetrics.total.toFixed(0)} m²</span>
                <span className="pm-stage-caption">{activeStageMeta.caption}</span>
              </div>
              <button
                type="button"
                className="pm-stage-motion-btn"
                onClick={() => setAutoPlay((p) => !p)}
                aria-pressed={autoPlay}
              >
                {autoPlay ? <Pause size={13} /> : <Play size={13} />}
                <span>{autoPlay ? 'Auto' : 'Paused'}</span>
              </button>
            </div>

            <div className="pm-hero-canvas-wrap">
              {hero3dReady ? (
                <Suspense fallback={<Drawing scene={courtyard} mode={heroStage === 'plan' ? 'plan' : 'axon'} />}>
                  <Plan3D
                    scene={courtyard}
                    selected={heroRoomId}
                    onSelect={(id) => {
                      setHeroRoomId(id)
                      setAutoPlay(false)
                    }}
                    stage={heroStage}
                    autoOrbit={autoPlay && heroVisible}
                    showControls={false}
                  />
                </Suspense>
              ) : (
                <div className="pm-hero-poster">
                  <Drawing scene={courtyard} mode={heroStage === 'plan' ? 'plan' : 'axon'} />
                  <button
                    type="button"
                    className="pm-btn pm-btn-primary pm-btn-sm pm-hero-activate-3d"
                    onClick={() => setHero3dReady(true)}
                  >
                    Explore Interactive 3D
                  </button>
                </div>
              )}
            </div>

            <div className="pm-stage-timeline" role="tablist" aria-label="Architectural transformation stages">
              {HERO_STAGES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={heroStage === s.id}
                  className={`pm-stage-tab ${heroStage === s.id ? 'is-active' : ''}`}
                  onClick={() => {
                    setHeroStage(s.id)
                    setHero3dReady(true)
                    setAutoPlay(false)
                  }}
                >
                  <span className="pm-stage-step">{s.step}</span>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Architectural Telemetry Strip */}
        <div className="pm-container pm-kpi-strip">
          <div>
            <strong>10+31</strong>
            <span>Curated &amp; Synthetic Plans</span>
          </div>
          <div>
            <strong>12</strong>
            <span>Procedural Surface Materials</span>
          </div>
          <div>
            <strong>7</strong>
            <span>Spatial Intelligence Overlays</span>
          </div>
          <div>
            <strong>{heroMetrics.averageLight}/100</strong>
            <span>Deterministic Daylight Screening</span>
          </div>
        </div>
      </section>

      {/* SECTION 2 — FLOOR PLAN TO FURNISHED 3D TRANSFORMATION */}
      <section className="pm-section pm-section-paper">
        <div className="pm-container pm-split-editorial">
          <Reveal>
            <p className="pm-kicker">01 · CANONICAL GEOMETRY PIPELINE</p>
            <h2>From static 2D linework to living spatial intelligence.</h2>
            <p className="pm-prose">
              Most floor-plan tools stop at flat polygons or decorative renders. PlanMind compiles every drawing into a single Zod-validated <code>SceneGraph</code> — keeping 2D measurements, 3D walls, material assignments, and Geometry Guardian checks mathematically synchronized.
            </p>
            <div className="pm-editorial-points">
              <div>
                <strong>Validated SceneGraph</strong>
                <span>Every room, doorway, window, and furniture bounding box is checked against building boundaries.</span>
              </div>
              <div>
                <strong>Deterministic Spatial Engine</strong>
                <span>Areas, window-to-floor ratios, and Euclidean distances are computed deterministically — never guessed by an LLM.</span>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <figure className="pm-editorial-photo-frame">
              <img
                src="/media/atelier-living.jpg"
                alt="Editorial architectural living room with oak floors, steel-framed windows, and warm limestone plaster"
                loading="lazy"
              />
              <figcaption>
                Editorial architectural direction · Limestone, quarter-sawn oak, steel mullions &amp; warm terracotta accents.
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* SECTION 3 — CURATED ARCHITECTURAL PROJECTS */}
      <section className="pm-section">
        <div className="pm-container">
          <div className="pm-section-head">
            <div>
              <p className="pm-kicker">02 · ARCHITECTURAL PORTFOLIO</p>
              <h2>Ten distinct typologies, ready to inspect.</h2>
            </div>
            <a className="pm-btn pm-btn-outline pm-btn-sm" href="/projects" onClick={(e) => go(e, '/projects')}>
              View All 35 Projects <ArrowRight size={15} />
            </a>
          </div>

          <div className="pm-portfolio-grid">
            {curatedCollection.slice(0, 6).map((proj, idx) => {
              const meta = getProjectMeta(proj)
              const m = metrics(proj)
              return (
                <Reveal key={proj.id} delay={idx * 60}>
                  <article className="pm-portfolio-card">
                    <a href={`/studio/${proj.id}`} onClick={(e) => go(e, `/studio/${proj.id}`)} className="pm-portfolio-thumb">
                      <Drawing scene={proj} mode="axon" />
                    </a>
                    <div className="pm-portfolio-body">
                      <div className="pm-portfolio-meta">
                        <span>{meta.category}</span>
                        <span>{m.total.toFixed(0)} m² · {proj.rooms.length} rooms</span>
                      </div>
                      <h3>{proj.name}</h3>
                      <p>{meta.tagline}</p>
                      <div className="pm-portfolio-actions">
                        <a href={`/studio/${proj.id}`} onClick={(e) => go(e, `/studio/${proj.id}`)}>
                          Open Studio <ArrowUpRight size={14} />
                        </a>
                        <a href={`/intelligence/${proj.id}`} onClick={(e) => go(e, `/intelligence/${proj.id}`)}>
                          Intelligence
                        </a>
                      </div>
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4 — INTERACTIVE ROOM EXPLORATION */}
      <section className="pm-section pm-section-dark">
        <div className="pm-container pm-split-room-explore">
          <div>
            <p className="pm-kicker pm-kicker-light">03 · BIDIRECTIONAL ROOM SELECTION</p>
            <h2>Click any room to interrogate its geometry.</h2>
            <p className="pm-prose-light">
              Selecting a space in the 2D drawing immediately isolates its area, estimated daylight score, and furnishing footprint.
            </p>

            <div className="pm-room-inspector-card">
              <div className="pm-room-inspector-head">
                <span className="pm-badge-terracotta">{exploredRoom.type.toUpperCase()}</span>
                <span className="pm-mono">{exploredRoom.bounds.width} × {exploredRoom.bounds.height} m</span>
              </div>
              <h3>{exploredRoom.name}</h3>
              <dl className="pm-room-dl">
                <div>
                  <dt>Modeled Area</dt>
                  <dd>{area(exploredRoom).toFixed(1)} m²</dd>
                </div>
                <div>
                  <dt>Daylight Screening</dt>
                  <dd>{lightScore(courtyard, exploredRoom)} / 100</dd>
                </div>
                <div>
                  <dt>Confidence</dt>
                  <dd>{Math.round(exploredRoom.confidence * 100)}%</dd>
                </div>
              </dl>
              <a className="pm-btn pm-btn-primary pm-btn-sm" href={`/studio/${courtyard.id}`} onClick={(e) => go(e, `/studio/${courtyard.id}`)}>
                Inspect in 3D Studio <ArrowUpRight size={14} />
              </a>
            </div>
          </div>

          <div className="pm-interactive-plan-panel">
            <MeasuredPlan scene={courtyard} selected={exploreRoomId} onSelect={setExploreRoomId} showSvgExport={false} />
          </div>
        </div>
      </section>

      {/* SECTION 5 — REAL-TIME MATERIAL SWITCHING */}
      <section className="pm-section pm-section-paper">
        <div className="pm-container">
          <div className="pm-section-head">
            <div>
              <p className="pm-kicker">04 · REAL-TIME MATERIAL LABORATORY</p>
              <h2>Tactile surfaces rendered directly in WebGL.</h2>
            </div>
            <a className="pm-btn pm-btn-outline pm-btn-sm" href="/materials" onClick={(e) => go(e, '/materials')}>
              Open Material Lab <ArrowRight size={15} />
            </a>
          </div>

          <div className="pm-material-demo-grid">
            <div className="pm-swatch-column">
              <p className="pm-small-note">Click any architectural surface below to re-skin the Courtyard Living Hall in real time:</p>
              <div className="pm-swatch-picker">
                {ARCHITECTURAL_MATERIALS.slice(0, 6).map((mat) => (
                  <button
                    key={mat.id}
                    type="button"
                    className={`pm-swatch-btn ${activeMaterialId === mat.id ? 'is-active' : ''}`}
                    onClick={() => setActiveMaterialId(mat.id)}
                  >
                    <span className="pm-swatch-thumb">
                      <MaterialSwatch material={mat} size={64} />
                    </span>
                    <span className="pm-swatch-text">
                      <strong>{mat.name}</strong>
                      <small>{mat.finish}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div ref={materialSectionRef} className="pm-material-3d-frame">
              {material3dVisible ? (
                <Suspense fallback={<div className="pm-canvas-loading">Loading material preview…</div>}>
                  <Plan3D scene={materialDemoScene} selected="room-1" viewMode="Perspective" showControls={false} />
                </Suspense>
              ) : (
                <div className="pm-canvas-loading">
                  <Drawing scene={materialDemoScene} mode="axon" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6 — BEFORE-AND-AFTER INTERIOR STYLE COMPARISON */}
      <section className="pm-section">
        <div className="pm-container pm-split-editorial">
          <div className="pm-style-compare-box">
            <div className="pm-style-compare-visual">
              <img src="/media/material-palette.jpg" alt="Architectural material moodboard with oak, travertine, walnut, terracotta, and brass scale" loading="lazy" />
              <div
                className="pm-style-compare-overlay"
                style={{ width: `${styleSplit}%` }}
              >
                <div className="pm-style-tag-left">
                  <strong>{INTERIOR_PALETTES[1].name}</strong>
                  <span>{INTERIOR_PALETTES[1].tagline}</span>
                </div>
              </div>
              <div className="pm-style-tag-right">
                <strong>{INTERIOR_PALETTES[2].name}</strong>
                <span>{INTERIOR_PALETTES[2].tagline}</span>
              </div>
            </div>
            <label className="pm-slider-control">
              <span>Compare Interior Direction ({styleSplit}% / {100 - styleSplit}%)</span>
              <input
                type="range"
                min={15}
                max={85}
                value={styleSplit}
                onChange={(e) => setStyleSplit(Number(e.target.value))}
              />
            </label>
          </div>

          <div>
            <p className="pm-kicker">05 · CURATED INTERIOR PALETTES</p>
            <h2>Eight coordinated interior atmospheres.</h2>
            <p className="pm-prose">
              Apply complete room-by-room material systems — from <em>Japandi Quietude</em> and <em>Scandinavian Daylight</em> to <em>Contemporary Indian Atelier</em> — then compare before-and-after WebGL states side by side.
            </p>
            <div className="pm-palette-chips">
              {INTERIOR_PALETTES.slice(0, 6).map((p) => (
                <a key={p.id} href="/materials" onClick={(e) => go(e, '/materials')} className="pm-palette-chip">
                  <span className="pm-chip-dot" style={{ background: p.accentColor }} />
                  {p.name}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7 — SPATIAL INTELLIGENCE VISUALIZATION */}
      <section className="pm-section pm-section-paper">
        <div className="pm-container">
          <div className="pm-section-head">
            <div>
              <p className="pm-kicker">06 · SPATIAL INTELLIGENCE</p>
              <h2>Every number traced to validated geometry.</h2>
            </div>
            <a className="pm-btn pm-btn-outline pm-btn-sm" href={`/intelligence/${courtyard.id}`} onClick={(e) => go(e, `/intelligence/${courtyard.id}`)}>
              Explore 7 Spatial Overlays <ArrowRight size={15} />
            </a>
          </div>

          <div className="pm-intel-preview-grid">
            <div className="pm-chart-card">
              <h3>Room Area &amp; Daylight Screening ({courtyard.name})</h3>
              <div className="pm-chart-box">
                <Suspense fallback={<div className="pm-canvas-loading">Loading spatial chart…</div>}>
                  <LandingIntelChart data={roomAreaData} />
                </Suspense>
              </div>
            </div>

            <div className="pm-dna-card">
              <p className="pm-kicker">DESIGN DNA PROFILE</p>
              <h3>{heroDna.archetype}</h3>
              <div className="pm-dna-bars">
                {Object.entries(heroDna.values).map(([label, val]) => (
                  <div key={label} className="pm-dna-row">
                    <div className="pm-dna-label">
                      <span>{label}</span>
                      <span className="pm-mono">{val}</span>
                    </div>
                    <div className="pm-dna-track">
                      <div className="pm-dna-fill" style={{ width: `${val}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="pm-small-note">Conceptual screening estimates only — never structural or code certification.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8 — GEOMETRY GUARDIAN INTERACTIVE EXAMPLE */}
      <section className="pm-section">
        <div className="pm-container pm-split-editorial">
          <div>
            <p className="pm-kicker">07 · GEOMETRY GUARDIAN ENGINE</p>
            <h2>Deterministic validation catches what AI guesses wrong.</h2>
            <p className="pm-prose">
              Vision models can hallucinate overlapping rooms, floating doors, or out-of-bounds furniture. Geometry Guardian audits every <code>SceneGraph</code> deterministically before rendering.
            </p>
            <div className="pm-guardian-toggle">
              <button
                type="button"
                className={`pm-btn pm-btn-sm ${!guardianFixed ? 'pm-btn-primary' : 'pm-btn-outline'}`}
                onClick={() => setGuardianFixed(false)}
              >
                <ShieldAlert size={15} /> Inspect Defective Plan
              </button>
              <button
                type="button"
                className={`pm-btn pm-btn-sm ${guardianFixed ? 'pm-btn-primary' : 'pm-btn-outline'}`}
                onClick={() => setGuardianFixed(true)}
              >
                <ShieldCheck size={15} /> Apply Deterministic Repair
              </button>
            </div>

            <div className="pm-guardian-score-box">
              <div className="pm-guardian-score-num">
                <strong>{guardianResult.score}</strong>
                <span>/ 100</span>
              </div>
              <div>
                <p>
                  {guardianResult.errors.length} Errors · {guardianResult.warnings.length} Warnings
                </p>
                <ul className="pm-guardian-list">
                  {guardianResult.errors.map((e, i) => (
                    <li key={`err-${i}`} className="is-err">{e}</li>
                  ))}
                  {guardianResult.warnings.map((w, i) => (
                    <li key={`warn-${i}`} className="is-warn">{w}</li>
                  ))}
                  {guardianResult.errors.length === 0 && guardianResult.warnings.length === 0 && (
                    <li className="is-ok"><CheckCircle2 size={14} /> All room, opening, and furniture boundaries verified.</li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          <div className="pm-guardian-drawing">
            <MeasuredPlan scene={guardianScene} selected="room-2" onSelect={() => undefined} overlay="issues" showSvgExport={false} />
          </div>
        </div>
      </section>

      {/* SECTION 9 & 10 — ARCHITECTURAL MEASUREMENT & AI PIPELINE */}
      <section className="pm-section pm-section-dark">
        <div className="pm-container pm-pipeline-grid">
          <div>
            <p className="pm-kicker pm-kicker-light">08 · PRECISION MEASUREMENT &amp; AI INTAKE</p>
            <h2>Calibrated Euclidean measurement meets server-side Gemini intake.</h2>
            <p className="pm-prose-light">
              Upload any PNG or JPEG floor plan to run server-side Gemini interpretation, or launch a pre-validated Guest Demo without API keys.
            </p>
            <div className="pm-pipeline-steps">
              {[
                { icon: Upload, title: '1. Upload Drawing', desc: 'PNG/JPEG floor plan validated client-side' },
                { icon: Sparkles, title: '2. Gemini Interpretation', desc: 'Server-side semantic room & opening extraction' },
                { icon: ShieldCheck, title: '3. Guardian Audit', desc: 'Zod schema + deterministic overlap checks' },
                { icon: Layers, title: '4. Synchronized 2D/3D', desc: 'Instant Studio, Material Lab & PlanChat' },
                { icon: Ruler, title: '5. Calibrated Export', desc: 'Metric/imperial measure, JSON, CSV, SVG & A4 PDF' },
              ].map((step) => (
                <div key={step.title} className="pm-pipeline-step">
                  <step.icon size={18} />
                  <div>
                    <strong>{step.title}</strong>
                    <span>{step.desc}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="pm-hero-ctas" style={{ marginTop: '1.5rem' }}>
              <a className="pm-btn pm-btn-primary" href="/analyze" onClick={(e) => go(e, '/analyze')}>
                Try AI Floor-Plan Intake <ArrowUpRight size={16} />
              </a>
              <a className="pm-btn pm-btn-outline-light" href="/scenarios" onClick={(e) => go(e, '/scenarios')}>
                Explore 12 Design Scenarios
              </a>
            </div>
          </div>

          {/* SECTION 11 — PRODUCT WALKTHROUGH */}
          <div className="pm-walkthrough-box">
            <div className="pm-walkthrough-head">
              <span>PRODUCT WALKTHROUGH · LIVE RECORDING</span>
              <a href="/case-study" onClick={(e) => go(e, '/case-study')}>View Case Study ↗</a>
            </div>
            <video
              controls
              preload="metadata"
              playsInline
              poster="/media/atelier-living.jpg"
              className="pm-walkthrough-video"
            >
              <source src="/media/planmind-walkthrough.webm" type="video/webm" />
              Your browser does not support embedded walkthrough video.
            </video>
            <p className="pm-walkthrough-caption">
              Recorded directly from the running PlanMind application — 2D/3D Studio, materials, measurements &amp; comparison.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 12 & 13 — CASE STUDY PREVIEW & FINAL INVITATION */}
      <section className="pm-section pm-section-paper">
        <div className="pm-container pm-final-cta-grid">
          <div>
            <p className="pm-kicker">09 · DESIGN &amp; ENGINEERING CASE STUDY</p>
            <h2>From a 1-star prototype to an architectural intelligence atelier.</h2>
            <p className="pm-prose">
              Read the transparent UI/UX and frontend engineering case study documenting baseline critiques, visual research, 3D rendering architecture, Geometry Guardian design, and verified performance metrics.
            </p>
            <div className="pm-hero-ctas">
              <a className="pm-btn pm-btn-primary" href="/studio/courtyard" onClick={(e) => go(e, '/studio/courtyard')}>
                Launch Flagship Studio <ArrowUpRight size={17} />
              </a>
              <a className="pm-btn pm-btn-outline" href="/case-study" onClick={(e) => go(e, '/case-study')}>
                Read Full Case Study
              </a>
            </div>
          </div>

          <div className="pm-case-preview-card">
            <Drawing scene={japandi} mode="axon" />
            <div className="pm-case-preview-meta">
              <span>15 Functional Routes</span>
              <span>35 Validated Plans</span>
              <span>12 Design Scenarios</span>
              <span>Zero-Login Guest Demo</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
