import { useMemo, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import {
  Bar,
  BarChart,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  Treemap,
  XAxis,
  YAxis,
} from 'recharts'
import type { SceneGraph } from '../types/sceneGraph'
import { allProjects, guardianDiagnosticProject } from '../data/catalog'
import { Plan2D, type SpatialOverlay } from '../components/Plan2D'
import { area, dna, lightScore, metrics, roomFurnitureArea, roomWindowCount } from '../intelligence/metrics'
import { validateScene } from '../geometry/guardian'
import { navigate } from '../navigation'

const OVERLAYS: { id: SpatialOverlay; label: string; desc: string }[] = [
  { id: 'zoning', label: 'Functional Zoning', desc: 'Color-codes rooms by primary architectural program.' },
  { id: 'daylight', label: 'Window & Daylight', desc: 'Estimates exterior window-to-floor daylight screening.' },
  { id: 'occupancy', label: 'Furniture Occupancy', desc: 'Shows ratio of modeled furniture footprint to room area.' },
  { id: 'area', label: 'Room Area Tiers', desc: 'Highlights spatial hierarchy from compact to primary halls.' },
  { id: 'adjacency', label: 'Room Adjacency', desc: 'Draws door-connected circulation links between spaces.' },
  { id: 'doors', label: 'Door-Width Screening', desc: 'Flags doors ≥ 0.80 m vs narrow < 0.80 m openings.' },
  { id: 'issues', label: 'Geometry Issues', desc: 'Surfaces Geometry Guardian errors and placement warnings.' },
]

export function IntelligencePage({ scene }: { scene: SceneGraph }) {
  const [overlay, setOverlay] = useState<SpatialOverlay>('daylight')
  const [selected, setSelected] = useState<string>(scene.rooms[0]?.id ?? '')

  const summary = useMemo(() => metrics(scene), [scene])
  const designDna = useMemo(() => dna(scene), [scene])
  const guardian = useMemo(() => validateScene(scene), [scene])
  const activeRoom = scene.rooms.find((r) => r.id === selected) ?? scene.rooms[0]

  const roomChartData = useMemo(
    () =>
      scene.rooms.map((r) => {
        const a = area(r)
        const furn = roomFurnitureArea(scene, r.id)
        return {
          id: r.id,
          name: r.name,
          area: Number(a.toFixed(1)),
          unoccupied: Number(Math.max(0, a - furn).toFixed(1)),
          furniture: Number(furn.toFixed(1)),
          daylight: lightScore(scene, r),
          windows: roomWindowCount(scene, r.id),
        }
      }),
    [scene],
  )

  const treemapData = useMemo(
    () =>
      scene.rooms.map((r, i) => ({
        name: r.name,
        size: Number(area(r).toFixed(1)),
        fill: ['#30473d', '#54768a', '#b76e52', '#765744', '#6b7e74', '#8f7b66'][i % 6],
      })),
    [scene],
  )

  const radarData = useMemo(
    () => Object.entries(designDna.values).map(([axis, score]) => ({ axis, score })),
    [designDna],
  )

  return (
    <section className="pm-page">
      <div className="pm-container">
        <header className="pm-page-header pm-row-between">
          <div>
            <p className="pm-kicker">SPATIAL INTELLIGENCE · DETERMINISTIC SCREENING</p>
            <h1>{scene.name}</h1>
            <p className="pm-prose">
              Click any overlay or room to interrogate spatial allocation, furniture occupancy, daylight ratios, and connectivity. All metrics are conceptual estimates derived from the canonical SceneGraph.
            </p>
          </div>
          <div className="pm-intel-controls">
            <select
              aria-label="Select project for spatial analysis"
              value={scene.id}
              onChange={(e) => navigate(`/intelligence/${e.target.value}`)}
            >
              {[...allProjects, guardianDiagnosticProject].map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <a
              className="pm-btn pm-btn-primary pm-btn-sm"
              href={`/studio/${scene.id}`}
              onClick={(e) => { e.preventDefault(); navigate(`/studio/${scene.id}`) }}
            >
              Open in Studio <ArrowUpRight size={14} />
            </a>
          </div>
        </header>

        {/* Overlay Selector */}
        <div className="pm-filter-pills" role="tablist" aria-label="Spatial intelligence overlays">
          {OVERLAYS.map((o) => (
            <button
              key={o.id}
              type="button"
              role="tab"
              aria-selected={overlay === o.id}
              className={overlay === o.id ? 'is-active' : ''}
              onClick={() => setOverlay(o.id)}
            >
              {o.label}
            </button>
          ))}
        </div>
        <p className="pm-small-note" style={{ marginTop: '0.6rem' }}>
          {OVERLAYS.find((o) => o.id === overlay)?.desc}
        </p>

        {/* Interactive Plan + Room Contextual Explanation */}
        <div className="pm-intel-main-grid">
          <div className="pm-detail-card">
            <Plan2D scene={scene} selected={selected} onSelect={setSelected} overlay={overlay} />
          </div>

          <div className="pm-intel-side">
            {activeRoom && (
              <div className="pm-chart-card">
                <span className="pm-badge-terracotta">{activeRoom.type}</span>
                <h2 style={{ marginTop: '0.5rem' }}>{activeRoom.name}</h2>
                <dl className="pm-room-dl">
                  <div><dt>Room Area</dt><dd>{area(activeRoom).toFixed(1)} m²</dd></div>
                  <div><dt>Unoccupied Est.</dt><dd>{Math.max(0, area(activeRoom) - roomFurnitureArea(scene, activeRoom.id)).toFixed(1)} m²</dd></div>
                  <div><dt>Daylight Est.</dt><dd>{lightScore(scene, activeRoom)}/100</dd></div>
                  <div><dt>Exterior Windows</dt><dd>{roomWindowCount(scene, activeRoom.id)}</dd></div>
                </dl>
              </div>
            )}

            <div className="pm-dna-card">
              <p className="pm-kicker">DESIGN DNA · {designDna.archetype}</p>
              <div style={{ width: '100%', height: 220 }}>
                <ResponsiveContainer width="100%" height={220}>
                  <RadarChart data={radarData} outerRadius="72%">
                    <PolarGrid stroke="#ccbda7" />
                    <PolarAngleAxis dataKey="axis" tick={{ fill: '#424844', fontSize: 11 }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar name="Design DNA" dataKey="score" stroke="#30473d" fill="#b76e52" fillOpacity={0.38} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className="pm-dna-bars">
                {Object.entries(designDna.values).map(([label, val]) => (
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
              <p className="pm-small-note">
                Guardian: {guardian.score}/100 · Circulation: {summary.accessibility} · Ventilation: {summary.ventilation}
              </p>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="pm-intel-charts-grid">
          <div className="pm-chart-card">
            <h3>Modeled Floor vs. Furniture Footprint (m²)</h3>
            <div className="pm-chart-box">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={roomChartData}>
                  <XAxis dataKey="name" tick={{ fill: '#555c58', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#555c58', fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: '#171d1a', color: '#f4f0e8', border: 'none', borderRadius: 8 }} />
                  <Bar dataKey="unoccupied" stackId="a" name="Unoccupied (m²)" fill="#30473d" onClick={(d) => d?.id && setSelected(String(d.id))} />
                  <Bar dataKey="furniture" stackId="a" name="Furniture (m²)" fill="#b76e52" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pm-chart-card">
            <h3>Spatial Allocation Treemap (m²)</h3>
            <div className="pm-chart-box">
              <ResponsiveContainer width="100%" height={260}>
                <Treemap data={treemapData} dataKey="size" aspectRatio={4 / 3} stroke="#fcfaf6">
                  {treemapData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.fill} />
                  ))}
                  <Tooltip contentStyle={{ background: '#171d1a', color: '#f4f0e8', border: 'none', borderRadius: 8 }} />
                </Treemap>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Accessible Tabular Equivalent for Charts */}
        <div className="pm-chart-card" style={{ marginTop: '1.5rem' }}>
          <h3>Accessible Room-by-Room Spatial Breakdown</h3>
          <table className="pm-table" aria-label="Room-by-room spatial metrics">
            <thead>
              <tr>
                <th>Room</th>
                <th>Total Area</th>
                <th>Furniture Footprint</th>
                <th>Unoccupied Est.</th>
                <th>Daylight Screening</th>
                <th>Exterior Windows</th>
              </tr>
            </thead>
            <tbody>
              {roomChartData.map((row) => (
                <tr key={row.id} className={selected === row.id ? 'is-selected' : ''} onClick={() => setSelected(row.id)}>
                  <td><strong>{row.name}</strong></td>
                  <td className="pm-mono">{row.area.toFixed(1)} m²</td>
                  <td className="pm-mono">{row.furniture.toFixed(1)} m²</td>
                  <td className="pm-mono">{row.unoccupied.toFixed(1)} m²</td>
                  <td className="pm-mono">{row.daylight}/100</td>
                  <td className="pm-mono">{row.windows}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
