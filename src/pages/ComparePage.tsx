import { lazy, Suspense, useMemo, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { allProjects } from '../data/catalog'
import { Plan2D } from '../components/Plan2D'
import { metrics } from '../intelligence/metrics'
import { validateScene } from '../geometry/guardian'
import { navigate } from '../navigation'

const Plan3D = lazy(() => import('../components/Plan3D').then((m) => ({ default: m.Plan3D })))

export function ComparePage() {
  const [leftId, setLeftId] = useState(allProjects[0].id)
  const [rightId, setRightId] = useState(allProjects[1].id)
  const [mode, setMode] = useState<'2d' | '3d'>('2d')

  const left = allProjects.find((p) => p.id === leftId) ?? allProjects[0]
  const right = allProjects.find((p) => p.id === rightId) ?? allProjects[1]

  const stats = useMemo(() => {
    const summarize = (scene: typeof left) => {
      const m = metrics(scene)
      const g = validateScene(scene)
      const footprint = scene.furniture.reduce((s, f) => s + f.bounds.width * f.bounds.height, 0)
      return {
        area: m.total,
        rooms: scene.rooms.length,
        windows: scene.windows.length,
        footprint,
        unoccupied: Math.max(0, m.total - footprint),
        light: m.averageLight,
        ventilation: m.ventilation,
        accessibility: m.accessibility,
        guardian: g.score,
      }
    }
    return { left: summarize(left), right: summarize(right) }
  }, [left, right])

  const chartData = [
    { metric: 'Total Area (m²)', [left.name]: Number(stats.left.area.toFixed(1)), [right.name]: Number(stats.right.area.toFixed(1)) },
    { metric: 'Unoccupied (m²)', [left.name]: Number(stats.left.unoccupied.toFixed(1)), [right.name]: Number(stats.right.unoccupied.toFixed(1)) },
    { metric: 'Furniture (m²)', [left.name]: Number(stats.left.footprint.toFixed(1)), [right.name]: Number(stats.right.footprint.toFixed(1)) },
    { metric: 'Daylight Est.', [left.name]: stats.left.light, [right.name]: stats.right.light },
  ]

  return (
    <section className="pm-page">
      <div className="pm-container">
        <header className="pm-page-header pm-row-between">
          <div>
            <p className="pm-kicker">LAYOUT &amp; DESIGN COMPARISON</p>
            <h1>Compare two architectural plans side by side.</h1>
            <p className="pm-prose">
              Contrast room counts, spatial allocation, furniture footprint, daylight screening, and Geometry Guardian integrity across any two projects.
            </p>
          </div>
          <div className="pm-segmented">
            <button type="button" className={mode === '2d' ? 'is-active' : ''} onClick={() => setMode('2d')}>2D Plans</button>
            <button type="button" className={mode === '3d' ? 'is-active' : ''} onClick={() => setMode('3d')}>3D Models</button>
          </div>
        </header>

        <div className="pm-compare-grid">
          {[
            { scene: left, setter: setLeftId, otherId: right.id, label: 'First Architecture' },
            { scene: right, setter: setRightId, otherId: left.id, label: 'Second Architecture' },
          ].map(({ scene, setter, otherId, label }, idx) => (
            <div key={idx} className="pm-detail-card">
              <div className="pm-row-between" style={{ marginBottom: '0.8rem' }}>
                <label className="pm-compare-select-label">
                  <span>{label}</span>
                  <select value={scene.id} onChange={(e) => setter(e.target.value)}>
                    {allProjects.filter((p) => p.id !== otherId).map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </label>
                <a className="pm-link-btn" href={`/studio/${scene.id}`} onClick={(e) => { e.preventDefault(); navigate(`/studio/${scene.id}`) }}>
                  Studio <ArrowUpRight size={13} />
                </a>
              </div>
              {mode === '2d' ? (
                <Plan2D scene={scene} selected={undefined} onSelect={() => undefined} compact />
              ) : (
                <Suspense fallback={<div className="pm-canvas-loading">Loading 3D…</div>}>
                  <Plan3D scene={scene} showControls={false} />
                </Suspense>
              )}
              <p className="pm-small-note" style={{ marginTop: '0.6rem' }}>
                Footprint: {scene.building.width} × {scene.building.height} m · {scene.rooms.length} spaces
              </p>
            </div>
          ))}
        </div>

        <div className="pm-intel-charts-grid" style={{ marginTop: '1.5rem' }}>
          <div className="pm-chart-card">
            <h3>Quantitative Comparison</h3>
            <div className="pm-chart-box">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData}>
                  <XAxis dataKey="metric" tick={{ fill: '#555c58', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#555c58', fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: '#171d1a', color: '#f4f0e8', border: 'none', borderRadius: 8 }} />
                  <Legend />
                  <Bar dataKey={left.name} fill="#30473d" radius={[6, 6, 0, 0]} />
                  <Bar dataKey={right.name} fill="#b76e52" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pm-chart-card">
            <h3>Scene-Derived Metrics</h3>
            <table className="pm-table">
              <thead>
                <tr>
                  <th>Measure</th>
                  <th>{left.name}</th>
                  <th>{right.name}</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Modeled area</td><td className="pm-mono">{stats.left.area.toFixed(1)} m²</td><td className="pm-mono">{stats.right.area.toFixed(1)} m²</td></tr>
                <tr><td>Rooms</td><td className="pm-mono">{stats.left.rooms}</td><td className="pm-mono">{stats.right.rooms}</td></tr>
                <tr><td>Exterior windows</td><td className="pm-mono">{stats.left.windows}</td><td className="pm-mono">{stats.right.windows}</td></tr>
                <tr><td>Furniture footprint</td><td className="pm-mono">{stats.left.footprint.toFixed(1)} m²</td><td className="pm-mono">{stats.right.footprint.toFixed(1)} m²</td></tr>
                <tr><td>Daylight screening</td><td className="pm-mono">{stats.left.light}/100</td><td className="pm-mono">{stats.right.light}/100</td></tr>
                <tr><td>Ventilation</td><td>{stats.left.ventilation}</td><td>{stats.right.ventilation}</td></tr>
                <tr><td>Guardian score</td><td className="pm-mono">{stats.left.guardian}/100</td><td className="pm-mono">{stats.right.guardian}/100</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
