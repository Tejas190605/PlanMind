import { useState } from 'react'
import { ArrowUpRight, Printer, Trash2 } from 'lucide-react'
import { readProjects, writeProjects } from '../data/localProjects'
import { ScreeningReport } from '../components/ScreeningReport'
import { navigate } from '../navigation'
import type { SceneGraph } from '../types/sceneGraph'

export function SavedPage() {
  const [saved, setSaved] = useState(() => readProjects())

  const remove = (id: string) => {
    const next = saved.filter((e) => e.scene.id !== id)
    writeProjects(next)
    setSaved(next)
  }

  return (
    <section className="pm-page">
      <div className="pm-container">
        <header className="pm-page-header">
          <p className="pm-kicker">LOCAL WORKSPACE PERSISTENCE</p>
          <h1>Saved Browser Projects</h1>
          <p className="pm-prose">
            Material studies and customized floor plans saved in this browser’s <code>localStorage</code>. No account or cloud login is required.
          </p>
        </header>

        {saved.length === 0 ? (
          <div className="pm-empty-state">
            <p>You have not saved any local projects in this browser yet.</p>
            <a className="pm-btn pm-btn-primary pm-btn-sm" href="/studio/courtyard" onClick={(e) => { e.preventDefault(); navigate('/studio/courtyard') }}>
              Open Studio to Create One <ArrowUpRight size={15} />
            </a>
          </div>
        ) : (
          <div className="pm-saved-grid">
            {saved.map(({ scene, finish }) => (
              <article key={scene.id} className="pm-chart-card">
                <div className="pm-row-between">
                  <span className="pm-mono">{scene.rooms.length} spaces · {scene.building.width}×{scene.building.height}m</span>
                  <span className="pm-chip-dot" style={{ background: finish }} title={`Finish ${finish}`} />
                </div>
                <h2 style={{ marginTop: '0.5rem' }}>{scene.name}</h2>
                <div className="pm-portfolio-actions" style={{ marginTop: '1rem' }}>
                  <a href={`/studio/${scene.id}`} onClick={(e) => { e.preventDefault(); navigate(`/studio/${scene.id}`) }}>
                    Open Studio <ArrowUpRight size={14} />
                  </a>
                  <button type="button" className="pm-link-btn" onClick={() => remove(scene.id)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export function ReportPage({ scene }: { scene: SceneGraph }) {
  return (
    <section className="pm-page">
      <div className="pm-container">
        <div className="pm-row-between" style={{ marginBottom: '1.5rem' }}>
          <a href={`/studio/${scene.id}`} onClick={(e) => { e.preventDefault(); navigate(`/studio/${scene.id}`) }}>
            ← Back to Studio
          </a>
          <button type="button" className="pm-btn pm-btn-primary pm-btn-sm" onClick={() => window.print()}>
            <Printer size={15} /> Print / Save A4 PDF
          </button>
        </div>
        <ScreeningReport scene={scene} />
      </div>
    </section>
  )
}

export function MethodologyPage() {
  return (
    <section className="pm-page">
      <div className="pm-container pm-prose-page">
        <p className="pm-kicker">TRANSPARENT ANALYTICAL METHODS</p>
        <h1>How PlanMind computes spatial intelligence.</h1>
        <p className="pm-prose">
          PlanMind separates AI vision interpretation from deterministic geometry. Gemini may extract semantic rooms, openings, and furniture from an uploaded image, but every measurement, area, overlap audit, and screening score is computed deterministically in TypeScript.
        </p>

        <div className="pm-method-grid">
          <div className="pm-chart-card">
            <h3>1. Canonical SceneGraph</h3>
            <p>All views (2D SVG, 3D WebGL, Spatial Intelligence, Exports, PlanChat) read from a single Zod-validated <code>SceneGraph</code> schema in <code>src/types/sceneGraph.ts</code>.</p>
          </div>
          <div className="pm-chart-card">
            <h3>2. Geometry Guardian</h3>
            <p>Checks building containment, pairwise room overlap, door/window room-reference integrity, boundary proximity, and furniture containment. Starts at 100, deducting 25 per error and 6 per warning.</p>
          </div>
          <div className="pm-chart-card">
            <h3>3. Daylight Screening</h3>
            <p>Bounded heuristic combining exterior window count and opening-width-to-room-area density. Labeled strictly as an estimate — not solar ray-tracing or lux simulation.</p>
          </div>
          <div className="pm-chart-card">
            <h3>4. Euclidean Measurement</h3>
            <p>Calibrated 2D SVG point-to-point distance via inverse CTM projection in meters (`1.00 m`) and feet (`3.28084 ft/m`).</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function SettingsPage() {
  const [units, setUnits] = useState<'m' | 'ft'>(() => (localStorage.getItem('planmind.units') as 'm' | 'ft') || 'm')
  const [lite3d, setLite3d] = useState(() => localStorage.getItem('planmind.lite3d') === 'true')
  const [savedMsg, setSavedMsg] = useState('')

  const save = () => {
    localStorage.setItem('planmind.units', units)
    localStorage.setItem('planmind.lite3d', String(lite3d))
    setSavedMsg('Preferences saved in this browser.')
  }

  return (
    <section className="pm-page">
      <div className="pm-container pm-prose-page">
        <p className="pm-kicker">STUDIO PREFERENCES</p>
        <h1>Workspace Settings</h1>
        <div className="pm-chart-card" style={{ maxWidth: 560, marginTop: '1.5rem' }}>
          <label className="pm-setting-row">
            <span>Preferred Measurement Units</span>
            <select value={units} onChange={(e) => setUnits(e.target.value as 'm' | 'ft')}>
              <option value="m">Metric (meters / m²)</option>
              <option value="ft">Imperial (feet)</option>
            </select>
          </label>
          <label className="pm-check-row" style={{ marginTop: '1rem' }}>
            <input type="checkbox" checked={lite3d} onChange={(e) => setLite3d(e.target.checked)} />
            Prefer lightweight 3D rendering on battery / mobile devices
          </label>
          <div style={{ marginTop: '1.5rem' }}>
            <button type="button" className="pm-btn pm-btn-primary pm-btn-sm" onClick={save}>Save Preferences</button>
          </div>
          {savedMsg && <p className="pm-status-ok" role="status" style={{ marginTop: '0.8rem' }}>{savedMsg}</p>}
        </div>
      </div>
    </section>
  )
}
