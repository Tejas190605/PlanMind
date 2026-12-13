import { lazy, Suspense, useMemo, useState } from 'react'
import { ArrowRight, ArrowUpRight, Heart, LayoutGrid, List, Search } from 'lucide-react'
import { allProjects, getProjectMeta } from '../data/catalog'
import { area, dna, lightScore, metrics } from '../intelligence/metrics'
import { Drawing } from '../components/Drawing'
import { MeasuredPlan } from '../components/MeasuredPlan'
import { readProjects } from '../data/localProjects'
import { navigate } from '../navigation'
import type { SceneGraph } from '../types/sceneGraph'

const Plan3D = lazy(() => import('../components/Plan3D').then((m) => ({ default: m.Plan3D })))

function readFavorites(): string[] {
  try {
    return JSON.parse(localStorage.getItem('planmind.favorites') || '[]')
  } catch {
    return []
  }
}

export function ProjectsPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [sizeTier, setSizeTier] = useState('All')
  const [layout, setLayout] = useState<'grid' | 'list'>('grid')
  const [favorites, setFavorites] = useState<string[]>(readFavorites)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const saved = readProjects()

  const toggleFav = (id: string) => {
    const next = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id]
    setFavorites(next)
    try {
      localStorage.setItem('planmind.favorites', JSON.stringify(next))
    } catch {
      // ignore storage errors
    }
  }

  const filtered = useMemo(() => {
    return allProjects.filter((scene) => {
      const meta = getProjectMeta(scene)
      const total = metrics(scene).total
      const matchesQuery =
        scene.name.toLowerCase().includes(query.toLowerCase()) ||
        meta.tagline.toLowerCase().includes(query.toLowerCase()) ||
        meta.style.toLowerCase().includes(query.toLowerCase())
      const matchesCat = category === 'All' || meta.category === category
      const matchesSize =
        sizeTier === 'All' ||
        (sizeTier === 'Compact' && total < 65) ||
        (sizeTier === 'Medium' && total >= 65 && total <= 110) ||
        (sizeTier === 'Large' && total > 110)
      return matchesQuery && matchesCat && matchesSize
    })
  }, [query, category, sizeTier])

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(href)
  }

  return (
    <section className="pm-page">
      <div className="pm-container">
        <header className="pm-page-header">
          <p className="pm-kicker">ARCHITECTURAL PORTFOLIO · 10 CURATED ARCHETYPES + 25 SYNTHETIC DEMOS</p>
          <h1>Explore the Project Collection.</h1>
          <p className="pm-prose">
            Browse 10 curated architectural archetypes alongside 25 synthetic scenario demonstrations (clearly distinguished from the separate Geometry Guardian diagnostic sample). Hover any card to toggle between isometric cutaway and 2D plan.
          </p>
        </header>

        {/* Saved Local Projects Strip */}
        {saved.length > 0 && (
          <div className="pm-saved-banner">
            <div>
              <strong>{saved.length} Saved in This Browser</strong>
              <span>Resume your customized layouts or material experiments.</span>
            </div>
            <div className="pm-saved-links">
              {saved.slice(0, 4).map(({ scene }) => (
                <a key={scene.id} href={`/studio/${scene.id}`} onClick={(e) => go(e, `/studio/${scene.id}`)}>
                  {scene.name} <ArrowUpRight size={13} />
                </a>
              ))}
              <a href="/saved" onClick={(e) => go(e, '/saved')}>Manage all →</a>
            </div>
          </div>
        )}

        {/* Filter Bar */}
        <div className="pm-filter-bar">
          <label className="pm-search-box">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search by project, style, or typology…"
              aria-label="Search projects"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>

          <div className="pm-filter-pills" role="group" aria-label="Category filter">
            {['All', 'Residential', 'Commercial', 'Hospitality & Civic'].map((cat) => (
              <button
                key={cat}
                type="button"
                className={category === cat ? 'is-active' : ''}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <select aria-label="Size filter" className="pm-input-sm" value={sizeTier} onChange={(e) => setSizeTier(e.target.value)}>
            <option value="All">All Sizes</option>
            <option value="Compact">Compact (&lt; 65 m²)</option>
            <option value="Medium">Medium (65–110 m²)</option>
            <option value="Large">Large (&gt; 110 m²)</option>
          </select>

          <div className="pm-view-toggle">
            <button type="button" aria-label="Grid view" className={layout === 'grid' ? 'is-active' : ''} onClick={() => setLayout('grid')}>
              <LayoutGrid size={16} />
            </button>
            <button type="button" aria-label="List view" className={layout === 'list' ? 'is-active' : ''} onClick={() => setLayout('list')}>
              <List size={16} />
            </button>
          </div>
        </div>

        {/* Gallery */}
        {filtered.length === 0 ? (
          <div className="pm-empty-state">
            <p>No architectural projects match your current filters.</p>
            <button type="button" className="pm-btn pm-btn-outline pm-btn-sm" onClick={() => { setQuery(''); setCategory('All'); setSizeTier('All') }}>
              Reset Filters
            </button>
          </div>
        ) : (
          <div className={layout === 'grid' ? 'pm-portfolio-grid' : 'pm-portfolio-list'}>
            {filtered.map((scene) => {
              const meta = getProjectMeta(scene)
              const m = metrics(scene)
              const isFav = favorites.includes(scene.id)
              return (
                <article
                  key={scene.id}
                  className="pm-portfolio-card"
                  onMouseEnter={() => setHoveredId(scene.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <a href={`/projects/${scene.id}`} onClick={(e) => go(e, `/projects/${scene.id}`)} className="pm-portfolio-thumb">
                    <Drawing scene={scene} mode={hoveredId === scene.id ? 'plan' : 'axon'} />
                    <button
                      type="button"
                      className={`pm-fav-btn ${isFav ? 'is-fav' : ''}`}
                      aria-label={isFav ? `Remove ${scene.name} from favorites` : `Favorite ${scene.name}`}
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        toggleFav(scene.id)
                      }}
                    >
                      <Heart size={15} fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  </a>

                  <div className="pm-portfolio-body">
                    <div className="pm-portfolio-meta">
                      <span>{meta.category} · {meta.style}</span>
                      <span className="pm-mono">{m.total.toFixed(0)} m² · {scene.rooms.length} rooms</span>
                    </div>
                    <h3>{scene.name}</h3>
                    <p>{meta.tagline}</p>
                    <div className="pm-portfolio-actions">
                      <a href={`/studio/${scene.id}`} onClick={(e) => go(e, `/studio/${scene.id}`)}>
                        Open Studio <ArrowUpRight size={14} />
                      </a>
                      <a href={`/projects/${scene.id}`} onClick={(e) => go(e, `/projects/${scene.id}`)}>
                        Dossier <ArrowRight size={13} />
                      </a>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export function ProjectDetailPage({ scene }: { scene: SceneGraph }) {
  const [selected, setSelected] = useState(scene.rooms[0]?.id)
  const meta = getProjectMeta(scene)
  const summary = metrics(scene)
  const design = dna(scene)

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(href)
  }

  return (
    <section className="pm-page">
      <div className="pm-container">
        <div className="pm-breadcrumb">
          <a href="/projects" onClick={(e) => go(e, '/projects')}>← All Architectural Projects</a>
          <span>{meta.category} · {meta.style}</span>
        </div>

        <header className="pm-detail-header">
          <div>
            <h1>{scene.name}</h1>
            <p className="pm-prose">{meta.description}</p>
            <p className="pm-small-note">{meta.architecturalNotes}</p>
          </div>
          <div className="pm-detail-ctas">
            <a className="pm-btn pm-btn-primary" href={`/studio/${scene.id}`} onClick={(e) => go(e, `/studio/${scene.id}`)}>
              Open in 3D Studio <ArrowUpRight size={16} />
            </a>
            <a className="pm-btn pm-btn-outline" href={`/intelligence/${scene.id}`} onClick={(e) => go(e, `/intelligence/${scene.id}`)}>
              Spatial Intelligence
            </a>
          </div>
        </header>

        <div className="pm-detail-viewports">
          <div className="pm-detail-card">
            <h3>2D Architectural Plan</h3>
            <MeasuredPlan scene={scene} selected={selected} onSelect={setSelected} />
          </div>
          <div className="pm-detail-card">
            <h3>Interactive 3D Model</h3>
            <Suspense fallback={<div className="pm-canvas-loading">Preparing 3D model…</div>}>
              <Plan3D scene={scene} selected={selected} onSelect={setSelected} />
            </Suspense>
          </div>
        </div>

        <div className="pm-detail-stats-grid">
          <div className="pm-chart-card">
            <h3>Room Schedule</h3>
            <table className="pm-table">
              <thead>
                <tr>
                  <th>Room</th>
                  <th>Type</th>
                  <th>Dimensions</th>
                  <th>Area</th>
                  <th>Daylight</th>
                </tr>
              </thead>
              <tbody>
                {scene.rooms.map((r) => (
                  <tr key={r.id} className={selected === r.id ? 'is-selected' : ''} onClick={() => setSelected(r.id)}>
                    <td><strong>{r.name}</strong></td>
                    <td>{r.type}</td>
                    <td className="pm-mono">{r.bounds.width} × {r.bounds.height} m</td>
                    <td className="pm-mono">{area(r).toFixed(1)} m²</td>
                    <td className="pm-mono">{lightScore(scene, r)}/100</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pm-dna-card">
            <p className="pm-kicker">SPATIAL SUMMARY</p>
            <h3>{design.archetype}</h3>
            <dl className="pm-room-dl">
              <div><dt>Total Area</dt><dd>{summary.total.toFixed(1)} m²</dd></div>
              <div><dt>Avg Daylight</dt><dd>{summary.averageLight}/100</dd></div>
              <div><dt>Ventilation</dt><dd>{summary.ventilation}</dd></div>
              <div><dt>Circulation</dt><dd>{summary.accessibility}</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
