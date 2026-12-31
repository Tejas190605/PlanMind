import { lazy, Suspense, useMemo, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Columns2,
  Download,
  FileText,
  Layers,
  MessageSquare,
  PanelLeftClose,
  PanelRightClose,
  Printer,
  Redo2,
  RotateCcw,
  Save,
  ShieldCheck,
  Undo2,
} from 'lucide-react'
import type { SceneGraph } from '../types/sceneGraph'
import { allProjects, guardianDiagnosticProject } from '../data/catalog'
import { ARCHITECTURAL_MATERIALS, getRoomMaterial } from '../data/materials'
import { MeasuredPlan } from '../components/MeasuredPlan'
import type { SpatialOverlay } from '../components/Plan2D'
import { Chat } from '../components/Chat'
import { MaterialSwatch } from '../components/MaterialSwatch'
import { area, dna, lightScore, metrics, roomFurnitureArea } from '../intelligence/metrics'
import { validateScene } from '../geometry/guardian'
import { downloadScene } from '../data/exports'
import { readProjects, writeProjects } from '../data/localProjects'
import { navigate } from '../navigation'

const Plan3D = lazy(() => import('../components/Plan3D').then((m) => ({ default: m.Plan3D })))

type StudioView = 'Plan' | 'Model' | 'Split'
type InspectorTab = 'room' | 'guardian' | 'intel' | 'chat'

export function StudioPage({ initialScene }: { initialScene: SceneGraph }) {
  const [history, setHistory] = useState<SceneGraph[]>([initialScene])
  const [historyIdx, setHistoryIdx] = useState(0)
  const scene = history[historyIdx]

  const [selected, setSelected] = useState<string>(initialScene.rooms[0]?.id ?? '')
  const [view, setView] = useState<StudioView>('Split')
  const [overlay, setOverlay] = useState<SpatialOverlay>('none')
  const [showGrid, setShowGrid] = useState(true)
  const [showFurniture, setShowFurniture] = useState(true)
  const [showDimensions, setShowDimensions] = useState(true)
  const [roomSearch, setRoomSearch] = useState('')
  const [leftOpen, setLeftOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 1080 : true))
  const [rightOpen, setRightOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth > 1080 : true))
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('room')
  const [localName, setLocalName] = useState(initialScene.name)
  const [saveNotice, setSaveNotice] = useState('')

  const pushScene = (next: SceneGraph) => {
    const sliced = history.slice(0, historyIdx + 1)
    setHistory([...sliced, next])
    setHistoryIdx(sliced.length)
  }

  const undo = () => {
    if (historyIdx > 0) setHistoryIdx(historyIdx - 1)
  }
  const redo = () => {
    if (historyIdx < history.length - 1) setHistoryIdx(historyIdx + 1)
  }

  const room = scene.rooms.find((r) => r.id === selected) ?? scene.rooms[0]
  const checks = useMemo(() => validateScene(scene), [scene])
  const summary = useMemo(() => metrics(scene), [scene])
  const designDna = useMemo(() => dna(scene), [scene])
  const currentMaterial = room ? getRoomMaterial(room) : ARCHITECTURAL_MATERIALS[0]

  const assignRoomMaterial = (materialId: string) => {
    if (!room) return
    const mat = ARCHITECTURAL_MATERIALS.find((m) => m.id === materialId)
    if (!mat) return
    const next: SceneGraph = {
      ...scene,
      rooms: scene.rooms.map((item) =>
        item.id === room.id
          ? { ...item, metadata: { ...item.metadata, materialId: mat.id, floorFinish: mat.hex } }
          : item,
      ),
    }
    pushScene(next)
    setSaveNotice(`Applied ${mat.name} to ${room.name}`)
  }

  const resetRoomMaterial = () => {
    if (!room) return
    const next: SceneGraph = {
      ...scene,
      rooms: scene.rooms.map((item) =>
        item.id === room.id
          ? { ...item, metadata: { ...item.metadata, materialId: 'natural-oak', floorFinish: '#cbb08e' } }
          : item,
      ),
    }
    pushScene(next)
    setSaveNotice(`Reset ${room.name} material`)
  }

  const stored = readProjects().some((entry) => entry.scene.id === scene.id)
  const saveProject = (duplicate: boolean) => {
    try {
      const id = duplicate ? crypto.randomUUID() : scene.id
      const savedScene: SceneGraph = { ...scene, id, name: localName.trim() || scene.name }
      const existing = readProjects().filter((entry) => entry.scene.id !== id)
      writeProjects([...existing, { version: 1, scene: savedScene, finish: currentMaterial.hex }])
      if (duplicate) {
        navigate(`/studio/${id}`)
      } else {
        setSaveNotice('Saved to browser storage.')
      }
    } catch {
      setSaveNotice('Browser storage unavailable.')
    }
  }

  const filteredRooms = scene.rooms.filter((r) => r.name.toLowerCase().includes(roomSearch.toLowerCase()))

  return (
    <div className="pm-studio-shell">
      {/* Top Studio Bar */}
      <div className="pm-studio-topbar">
        <div className="pm-studio-title-group">
          <span className="pm-badge-subtle">
            {scene.source === 'demo' ? 'CONCEPTUAL SCENEGRAPH' : 'AI INTERPRETATION'}
          </span>
          <input
            aria-label="Project name"
            className="pm-studio-name-input"
            value={localName}
            onChange={(e) => setLocalName(e.target.value)}
          />
          <select
            aria-label="Switch architectural project"
            className="pm-studio-select"
            value={scene.id}
            onChange={(e) => navigate(`/studio/${e.target.value}`)}
          >
            {[...allProjects, guardianDiagnosticProject].map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="pm-studio-actions">
          <div className="pm-segmented" role="group" aria-label="Viewport mode">
            {(['Plan', 'Split', 'Model'] as StudioView[]).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={view === mode}
                className={view === mode ? 'is-active' : ''}
                onClick={() => setView(mode)}
              >
                {mode === 'Split' && <Columns2 size={14} />}
                <span>{mode === 'Plan' ? '2D Plan' : mode === 'Model' ? '3D Model' : 'Split'}</span>
              </button>
            ))}
          </div>

          <button type="button" className="pm-icon-btn" onClick={undo} disabled={historyIdx === 0} title="Undo">
            <Undo2 size={15} />
          </button>
          <button type="button" className="pm-icon-btn" onClick={redo} disabled={historyIdx >= history.length - 1} title="Redo">
            <Redo2 size={15} />
          </button>

          <button type="button" className="pm-btn pm-btn-outline pm-btn-xs" onClick={() => saveProject(!stored)}>
            <Save size={14} /> {stored ? 'Save Changes' : 'Save Copy'}
          </button>
          <button type="button" className="pm-btn pm-btn-outline pm-btn-xs" onClick={() => downloadScene(scene, 'json')}>
            <Download size={14} /> JSON
          </button>
          <button type="button" className="pm-btn pm-btn-outline pm-btn-xs" onClick={() => downloadScene(scene, 'csv')}>
            <FileText size={14} /> CSV
          </button>
          <a className="pm-btn pm-btn-outline pm-btn-xs" href={`/reports/${scene.id}`} onClick={(e) => { e.preventDefault(); navigate(`/reports/${scene.id}`) }}>
            <Printer size={14} /> Report
          </a>
        </div>
      </div>

      {saveNotice && (
        <div className="pm-studio-notice" role="status">
          <span>{saveNotice}</span>
          <button type="button" onClick={() => setSaveNotice('')}>Dismiss</button>
        </div>
      )}

      {/* Main 3-Column Workbench */}
      <div className={`pm-studio-workbench ${!leftOpen ? 'no-left' : ''} ${!rightOpen ? 'no-right' : ''}`}>
        {/* Left Hierarchy Panel */}
        {leftOpen && (
          <aside className="pm-studio-left" aria-label="Spaces and layers">
            <div className="pm-panel-head">
              <span>HIERARCHY &amp; LAYERS</span>
              <button type="button" className="pm-icon-btn" onClick={() => setLeftOpen(false)} aria-label="Collapse hierarchy panel">
                <PanelLeftClose size={15} />
              </button>
            </div>

            <div className="pm-panel-section">
              <input
                type="search"
                className="pm-input-sm"
                placeholder="Filter rooms…"
                aria-label="Filter rooms"
                value={roomSearch}
                onChange={(e) => setRoomSearch(e.target.value)}
              />
              <div className="pm-room-list">
                {filteredRooms.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    aria-pressed={selected === r.id}
                    className={`pm-room-item ${selected === r.id ? 'is-active' : ''}`}
                    onClick={() => setSelected(r.id)}
                  >
                    <span>{r.name}</span>
                    <small>{area(r).toFixed(1)} m²</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="pm-panel-section">
              <p className="pm-panel-label">SPATIAL OVERLAY</p>
              <select
                aria-label="Spatial overlay"
                className="pm-input-sm"
                value={overlay}
                onChange={(e) => setOverlay(e.target.value as SpatialOverlay)}
              >
                <option value="none">Architectural Finish</option>
                <option value="zoning">Functional Zoning</option>
                <option value="daylight">Daylight Screening</option>
                <option value="occupancy">Furniture Occupancy</option>
                <option value="area">Room Area Tiers</option>
                <option value="adjacency">Room Adjacency</option>
                <option value="doors">Door Width Screening</option>
                <option value="issues">Geometry Issues</option>
              </select>
            </div>

            <div className="pm-panel-section">
              <p className="pm-panel-label">DRAWING LAYERS</p>
              <label className="pm-check-row">
                <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} /> Architectural Grid
              </label>
              <label className="pm-check-row">
                <input type="checkbox" checked={showFurniture} onChange={(e) => setShowFurniture(e.target.checked)} /> Furniture Layer
              </label>
              <label className="pm-check-row">
                <input type="checkbox" checked={showDimensions} onChange={(e) => setShowDimensions(e.target.checked)} /> Exterior Dimensions
              </label>
            </div>

            <div className="pm-panel-section pm-studio-summary-mini">
              <p className="pm-panel-label">BUILDING TELEMETRY</p>
              <dl>
                <div><dt>Modeled Area</dt><dd>{summary.total.toFixed(1)} m²</dd></div>
                <div><dt>Avg Daylight</dt><dd>{summary.averageLight}/100</dd></div>
                <div><dt>Ventilation</dt><dd>{summary.ventilation}</dd></div>
                <div><dt>Archetype</dt><dd>{designDna.archetype}</dd></div>
              </dl>
            </div>
          </aside>
        )}

        {/* Central Viewport */}
        <div className="pm-studio-center">
          {(!leftOpen || !rightOpen) && (
            <div className="pm-expand-bar">
              {!leftOpen && (
                <button type="button" className="pm-float-expand" onClick={() => setLeftOpen(true)} aria-label="Expand hierarchy">
                  <ChevronRight size={15} /> Spaces &amp; Layers
                </button>
              )}
              {!rightOpen && (
                <button type="button" className="pm-float-expand" onClick={() => setRightOpen(true)} aria-label="Expand inspector">
                  Room Inspector <ChevronLeft size={15} />
                </button>
              )}
            </div>
          )}

          <div className={`pm-studio-viewports ${view === 'Split' ? 'is-split' : ''}`}>
            {view !== 'Model' && (
              <div className="pm-viewport-pane">
                <MeasuredPlan
                  scene={scene}
                  selected={selected}
                  onSelect={setSelected}
                  overlay={overlay}
                  showGrid={showGrid}
                  showFurniture={showFurniture}
                  showDimensions={showDimensions}
                />
              </div>
            )}
            {view !== 'Plan' && (
              <div className="pm-viewport-pane">
                <Suspense fallback={<div className="pm-canvas-loading">Preparing 3D architectural model…</div>}>
                  <Plan3D scene={scene} selected={selected} onSelect={setSelected} finish={currentMaterial.hex} />
                </Suspense>
              </div>
            )}
          </div>
        </div>

        {/* Right Contextual Inspector */}
        {rightOpen && (
          <aside className="pm-studio-right" aria-label="Contextual room inspector">
            <div className="pm-panel-head">
              <div className="pm-inspector-tabs">
                <button
                  type="button"
                  className={inspectorTab === 'room' ? 'is-active' : ''}
                  onClick={() => setInspectorTab('room')}
                >
                  <Layers size={14} /> Room
                </button>
                <button
                  type="button"
                  className={inspectorTab === 'guardian' ? 'is-active' : ''}
                  onClick={() => setInspectorTab('guardian')}
                >
                  <ShieldCheck size={14} /> Guardian ({checks.score})
                </button>
                <button
                  type="button"
                  className={inspectorTab === 'intel' ? 'is-active' : ''}
                  onClick={() => setInspectorTab('intel')}
                >
                  DNA
                </button>
                <button
                  type="button"
                  className={inspectorTab === 'chat' ? 'is-active' : ''}
                  onClick={() => setInspectorTab('chat')}
                >
                  <MessageSquare size={14} /> PlanChat
                </button>
              </div>
              <button type="button" className="pm-icon-btn" onClick={() => setRightOpen(false)} aria-label="Collapse inspector">
                <PanelRightClose size={15} />
              </button>
            </div>

            {inspectorTab === 'room' && room && (
              <div className="pm-inspector-body">
                <div className="pm-inspector-room-head">
                  <span className="pm-badge-terracotta">{room.type}</span>
                  <h2>{room.name}</h2>
                  <p className="pm-mono">
                    {room.bounds.width.toFixed(1)} × {room.bounds.height.toFixed(1)} m · {area(room).toFixed(1)} m²
                  </p>
                </div>

                <div className="pm-inspector-metrics">
                  <div>
                    <span>Daylight Est.</span>
                    <strong>{lightScore(scene, room)}/100</strong>
                  </div>
                  <div>
                    <span>Furniture Area</span>
                    <strong>{roomFurnitureArea(scene, room.id).toFixed(1)} m²</strong>
                  </div>
                  <div>
                    <span>Confidence</span>
                    <strong>{Math.round(room.confidence * 100)}%</strong>
                  </div>
                </div>

                <div className="pm-inspector-materials">
                  <div className="pm-row-between">
                    <p className="pm-panel-label">ROOM FLOOR MATERIAL</p>
                    <button type="button" className="pm-link-btn" onClick={resetRoomMaterial}>
                      <RotateCcw size={12} /> Reset
                    </button>
                  </div>
                  <label className="pm-small-note" style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginBottom: '0.5rem' }}>
                    <span>Active material ({currentMaterial.name})</span>
                    <select
                      aria-label="Floor finish"
                      className="pm-input-sm"
                      value={currentMaterial.id}
                      onChange={(e) => assignRoomMaterial(e.target.value)}
                    >
                      {ARCHITECTURAL_MATERIALS.map((mat) => (
                        <option key={mat.id} value={mat.id}>
                          {mat.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="pm-studio-swatch-grid">
                    {ARCHITECTURAL_MATERIALS.map((mat) => (
                      <button
                        key={mat.id}
                        type="button"
                        title={mat.name}
                        className={`pm-mini-swatch ${currentMaterial.id === mat.id ? 'is-active' : ''}`}
                        onClick={() => assignRoomMaterial(mat.id)}
                      >
                        <MaterialSwatch material={mat} size={48} />
                        <span>{mat.name.split(' ').slice(-1)[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {inspectorTab === 'guardian' && (
              <div className="pm-inspector-body">
                <div className="pm-guardian-badge-row">
                  <strong>{checks.score}/100</strong>
                  <span>{checks.errors.length} Errors · {checks.warnings.length} Warnings</span>
                </div>
                <ul className="pm-guardian-list">
                  {checks.errors.map((m, i) => <li key={`e-${i}`} className="is-err">{m}</li>)}
                  {checks.warnings.map((m, i) => <li key={`w-${i}`} className="is-warn">{m}</li>)}
                  {checks.checks.map((m, i) => <li key={`c-${i}`} className="is-ok">{m}</li>)}
                </ul>
              </div>
            )}

            {inspectorTab === 'intel' && (
              <div className="pm-inspector-body">
                <p className="pm-panel-label">SPATIAL INTELLIGENCE &amp; DESIGN DNA</p>
                <h3 style={{ marginBottom: '0.5rem' }}>{designDna.archetype}</h3>
                <div className="pm-inspector-metrics">
                  <div><span>Utilization</span><strong>{summary.utilization}%</strong></div>
                  <div><span>Avg Daylight</span><strong>{summary.averageLight}/100</strong></div>
                  <div><span>Ventilation</span><strong>{summary.ventilation}</strong></div>
                </div>
                <p className="pm-small-note" style={{ marginBottom: '0.8rem' }}>
                  Circulation screening: <strong>{summary.accessibility}</strong>
                </p>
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
                <a
                  className="pm-btn pm-btn-outline pm-btn-xs"
                  style={{ marginTop: '0.9rem' }}
                  href={`/intelligence/${scene.id}`}
                  onClick={(e) => { e.preventDefault(); navigate(`/intelligence/${scene.id}`) }}
                >
                  Open Full Spatial Intelligence →
                </a>
              </div>
            )}

            {inspectorTab === 'chat' && (
              <div className="pm-inspector-body">
                <Chat scene={scene} />
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  )
}
