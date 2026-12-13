import { lazy, Suspense, useMemo, useState } from 'react'
import { ArrowUpRight, Check, RotateCcw, Save } from 'lucide-react'
import { curatedCollection } from '../data/catalog'
import { ARCHITECTURAL_MATERIALS, INTERIOR_PALETTES, getRoomMaterial, type MaterialKind } from '../data/materials'
import { MaterialSwatch } from '../components/MaterialSwatch'
import { writeProjects, readProjects } from '../data/localProjects'
import { navigate } from '../navigation'
import type { SceneGraph } from '../types/sceneGraph'

const Plan3D = lazy(() => import('../components/Plan3D').then((m) => ({ default: m.Plan3D })))

export function MaterialsPage() {
  const [projectId, setProjectId] = useState(curatedCollection[0].id)
  const baseProject = curatedCollection.find((p) => p.id === projectId) ?? curatedCollection[0]
  const [scene, setScene] = useState<SceneGraph>(() => structuredClone(baseProject))
  const [selectedRoomId, setSelectedRoomId] = useState<string>(baseProject.rooms[0]?.id ?? '')
  const [kindFilter, setKindFilter] = useState<'all' | MaterialKind>('all')
  const [activePaletteId, setActivePaletteId] = useState<string | null>(null)
  const [compareMode, setCompareMode] = useState(false)
  const [notice, setNotice] = useState('')

  const switchProject = (id: string) => {
    const next = curatedCollection.find((p) => p.id === id) ?? curatedCollection[0]
    setProjectId(id)
    setScene(structuredClone(next))
    setSelectedRoomId(next.rooms[0]?.id ?? '')
    setActivePaletteId(null)
    setNotice('')
  }

  const selectedRoom = scene.rooms.find((r) => r.id === selectedRoomId) ?? scene.rooms[0]
  const activeMaterial = selectedRoom ? getRoomMaterial(selectedRoom) : ARCHITECTURAL_MATERIALS[0]

  const applyMaterialToRoom = (materialId: string) => {
    if (!selectedRoom) return
    const mat = ARCHITECTURAL_MATERIALS.find((m) => m.id === materialId)
    if (!mat) return
    setScene((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) =>
        r.id === selectedRoom.id
          ? { ...r, metadata: { ...r.metadata, materialId: mat.id, floorFinish: mat.hex } }
          : r,
      ),
    }))
    setNotice(`Applied ${mat.name} to ${selectedRoom.name}.`)
  }

  const applyPaletteToProject = (paletteId: string) => {
    const palette = INTERIOR_PALETTES.find((p) => p.id === paletteId)
    if (!palette) return
    setActivePaletteId(paletteId)
    setScene((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => {
        const matId = palette.assignments[r.type] ?? palette.defaultMaterialId
        const mat = ARCHITECTURAL_MATERIALS.find((m) => m.id === matId) ?? ARCHITECTURAL_MATERIALS[0]
        return {
          ...r,
          metadata: { ...r.metadata, materialId: mat.id, floorFinish: mat.hex, paletteId },
        }
      }),
    }))
    setNotice(`Applied "${palette.name}" across all rooms in ${scene.name}.`)
  }

  const resetAll = () => {
    setScene(structuredClone(baseProject))
    setActivePaletteId(null)
    setNotice('Reset all rooms to baseline finishes.')
  }

  const saveLocally = () => {
    try {
      const id = `${scene.id}-custom`
      const savedScene: SceneGraph = { ...scene, id, name: `${scene.name} (Material Study)` }
      writeProjects([...readProjects().filter((e) => e.scene.id !== id), { version: 1, scene: savedScene, finish: activeMaterial.hex }])
      setNotice('Saved material study to browser storage.')
    } catch {
      setNotice('Browser storage unavailable.')
    }
  }

  const filteredMaterials = useMemo(
    () =>
      kindFilter === 'all'
        ? ARCHITECTURAL_MATERIALS
        : ARCHITECTURAL_MATERIALS.filter((m) => m.category === kindFilter),
    [kindFilter],
  )

  return (
    <section className="pm-page">
      <div className="pm-container">
        <header className="pm-page-header">
          <p className="pm-kicker">MATERIAL &amp; INTERIOR DESIGN LABORATORY</p>
          <h1>Curated architectural surfaces in live WebGL.</h1>
          <p className="pm-prose">
            Select a residence, choose a room or apply a full interior palette, and inspect real procedural surface textures in 3D. Room-level assignments stay isolated and persist when saved.
          </p>
        </header>

        {/* Controls Bar */}
        <div className="pm-mat-controls">
          <label>
            Project
            <select aria-label="Select project" value={projectId} onChange={(e) => switchProject(e.target.value)}>
              {curatedCollection.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </label>
          <label>
            Target Room
            <select aria-label="Select target room" value={selectedRoomId} onChange={(e) => setSelectedRoomId(e.target.value)}>
              {scene.rooms.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </label>
          <button type="button" className="pm-btn pm-btn-outline pm-btn-sm" onClick={() => setCompareMode((c) => !c)}>
            {compareMode ? 'Single 3D View' : 'Compare Original vs. Modified'}
          </button>
          <button type="button" className="pm-btn pm-btn-outline pm-btn-sm" onClick={resetAll}>
            <RotateCcw size={14} /> Reset
          </button>
          <button type="button" className="pm-btn pm-btn-primary pm-btn-sm" onClick={saveLocally}>
            <Save size={14} /> Save Study
          </button>
          <a
            className="pm-btn pm-btn-outline pm-btn-sm"
            href={`/studio/${scene.id}`}
            onClick={(e) => { e.preventDefault(); navigate(`/studio/${scene.id}`) }}
          >
            Open in Studio <ArrowUpRight size={14} />
          </a>
        </div>

        {notice && <p className="pm-studio-notice" role="status">{notice}</p>}

        {/* Live 3D Viewport(s) */}
        <div className={`pm-mat-viewport-grid ${compareMode ? 'is-compare' : ''}`}>
          {compareMode && (
            <div className="pm-mat-viewport-card">
              <span className="pm-badge-subtle">ORIGINAL BASELINE</span>
              <Suspense fallback={<div className="pm-canvas-loading">Loading baseline 3D…</div>}>
                <Plan3D scene={baseProject} selected={selectedRoomId} onSelect={setSelectedRoomId} viewMode="Isometric" />
              </Suspense>
            </div>
          )}
          <div className="pm-mat-viewport-card">
            <span className="pm-badge-terracotta">
              {compareMode ? 'MODIFIED MATERIAL STUDY' : `${selectedRoom?.name ?? ''} · ${activeMaterial.name}`}
            </span>
            <Suspense fallback={<div className="pm-canvas-loading">Loading material 3D…</div>}>
              <Plan3D scene={scene} selected={selectedRoomId} onSelect={setSelectedRoomId} viewMode="Isometric" />
            </Suspense>
          </div>
        </div>

        {/* Curated Interior Palettes */}
        <div className="pm-mat-section">
          <h2>8 Curated Interior Style Palettes</h2>
          <div className="pm-palette-grid">
            {INTERIOR_PALETTES.map((palette) => (
              <button
                key={palette.id}
                type="button"
                className={`pm-palette-card ${activePaletteId === palette.id ? 'is-active' : ''}`}
                onClick={() => applyPaletteToProject(palette.id)}
              >
                <div className="pm-palette-swatches">
                  <span style={{ background: palette.wallColor }} />
                  <span style={{ background: palette.trimColor }} />
                  <span style={{ background: palette.accentColor }} />
                </div>
                <strong>{palette.name}</strong>
                <p>{palette.tagline}</p>
              </button>
            ))}
          </div>
        </div>

        {/* 12 Individual Procedural Materials */}
        <div className="pm-mat-section">
          <div className="pm-row-between">
            <h2>12 Architectural Surface Materials</h2>
            <div className="pm-filter-pills">
              {(['all', 'wood', 'stone', 'terrazzo', 'ceramic', 'plaster', 'fabric'] as const).map((k) => (
                <button key={k} type="button" className={kindFilter === k ? 'is-active' : ''} onClick={() => setKindFilter(k)}>
                  {k === 'all' ? 'All' : k.charAt(0).toUpperCase() + k.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="pm-material-catalog-grid">
            {filteredMaterials.map((mat) => {
              const isApplied = activeMaterial.id === mat.id
              return (
                <article key={mat.id} className={`pm-material-card ${isApplied ? 'is-active' : ''}`}>
                  <div className="pm-material-card-swatch">
                    <MaterialSwatch material={mat} size={180} />
                    {isApplied && (
                      <span className="pm-applied-pill"><Check size={13} /> Active in {selectedRoom?.name}</span>
                    )}
                  </div>
                  <div className="pm-material-card-body">
                    <div className="pm-portfolio-meta">
                      <span>{mat.category.toUpperCase()}</span>
                      <span>{mat.finish}</span>
                    </div>
                    <h3>{mat.name}</h3>
                    <p>{mat.description}</p>
                    <button type="button" className="pm-btn pm-btn-outline pm-btn-xs" onClick={() => applyMaterialToRoom(mat.id)}>
                      Apply to {selectedRoom?.name ?? 'Room'}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
