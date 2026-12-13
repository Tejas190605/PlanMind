import { Minus, Plus, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import type { SceneGraph } from '../types/sceneGraph'
import { area, lightScore, roomFurnitureArea } from '../intelligence/metrics'
import { validateScene } from '../geometry/guardian'

export type SpatialOverlay = 'none' | 'zoning' | 'occupancy' | 'area' | 'daylight' | 'issues' | 'adjacency' | 'doors'

const ZONING_COLORS: Record<string, string> = {
  living: '#dce7e3',
  dining: '#ebe2d0',
  kitchen: '#f0decb',
  bedroom: '#e4deea',
  bathroom: '#d8e6ea',
  hallway: '#e8e4da',
  study: '#dde4ec',
  utility: '#e0dfda',
}

function overlayFill(scene: SceneGraph, room: SceneGraph['rooms'][number], overlay: SpatialOverlay, blueprint: boolean): string {
  if (overlay === 'none' || overlay === 'zoning' || overlay === 'adjacency' || overlay === 'doors') {
    if (blueprint) return 'rgba(84, 118, 138, 0.14)'
    return ZONING_COLORS[room.type] || '#e8e4da'
  }
  if (overlay === 'daylight') {
    const score = lightScore(scene, room)
    return score >= 70 ? '#c4dccf' : score >= 40 ? '#e6dec2' : '#ebd0c4'
  }
  if (overlay === 'occupancy') {
    const ratio = roomFurnitureArea(scene, room.id) / Math.max(area(room), 0.1)
    return ratio > 0.4 ? '#dfbfb3' : ratio > 0.15 ? '#e6dcc8' : '#d2e2da'
  }
  if (overlay === 'area') {
    const a = area(room)
    return a >= 24 ? '#c7d9d1' : a >= 12 ? '#e2d9c6' : '#ece7dc'
  }
  if (overlay === 'issues') {
    const validation = validateScene(scene)
    const hasErr = validation.errors.some((e) => e.toLowerCase().includes(room.name.toLowerCase()) || e.toLowerCase().includes(room.id.toLowerCase()))
    const hasWarn = validation.warnings.some((w) => w.toLowerCase().includes(room.name.toLowerCase()) || w.toLowerCase().includes(room.id.toLowerCase()))
    return hasErr ? '#e8b4a6' : hasWarn ? '#f0dbb8' : '#dde7e0'
  }
  return '#e8e4da'
}

export function Plan2D({
  scene,
  selected,
  onSelect,
  overlay = 'none',
  blueprint = false,
  showGrid = true,
  showFurniture = true,
  showDimensions = true,
  compact = false,
  imperial = false,
}: {
  scene: SceneGraph
  selected: string | undefined
  onSelect: (id: string) => void
  overlay?: SpatialOverlay
  blueprint?: boolean
  showGrid?: boolean
  showFurniture?: boolean
  showDimensions?: boolean
  compact?: boolean
  imperial?: boolean
}) {
  const [scale, setScale] = useState(1)
  const width = scene.building.width / scale
  const height = scene.building.height / scale
  const x = (scene.building.width - width) / 2
  const y = (scene.building.height - height) / 2
  const pad = showDimensions ? 0.95 : 0.45
  const factor = imperial ? 3.28084 : 1
  const unitLabel = imperial ? 'ft' : 'm'

  const ink = blueprint ? '#e6eff5' : '#171d1a'
  const mutedInk = blueprint ? '#9cb6c7' : '#555c58'
  const gridStroke = blueprint ? 'rgba(180,210,230,0.14)' : 'rgba(23,29,26,0.06)'
  const wallStroke = blueprint ? '#c7dfee' : '#171d1a'

  return (
    <div className={`plan-wrap ${blueprint ? 'plan-blueprint' : ''} ${compact ? 'plan-compact' : ''}`}>
      {!compact && (
        <div className="plan-controls" aria-label="Floor plan zoom controls">
          <button type="button" aria-label="Zoom out" onClick={() => setScale(Math.max(0.7, scale - 0.15))}>
            <Minus size={14} />
          </button>
          <button type="button" aria-label="Reset zoom" onClick={() => setScale(1)}>
            <RotateCcw size={13} />
          </button>
          <button type="button" aria-label="Zoom in" onClick={() => setScale(Math.min(1.75, scale + 0.15))}>
            <Plus size={14} />
          </button>
        </div>
      )}
      <svg
        className="plan"
        viewBox={`${x - pad} ${y - pad} ${width + pad * 2} ${height + pad * 2}`}
        role="group"
        aria-label="Interactive floor plan"
      >
        {/* Architectural grid */}
        {showGrid &&
          Array.from({ length: Math.ceil(scene.building.width) + 1 }).map((_, i) => (
            <line key={`gx-${i}`} x1={i} y1={0} x2={i} y2={scene.building.height} stroke={gridStroke} strokeWidth="0.025" />
          ))}
        {showGrid &&
          Array.from({ length: Math.ceil(scene.building.height) + 1 }).map((_, i) => (
            <line key={`gy-${i}`} x1={0} y1={i} x2={scene.building.width} y2={i} stroke={gridStroke} strokeWidth="0.025" />
          ))}

        {/* Building outer footprint */}
        <rect
          x="0"
          y="0"
          width={scene.building.width}
          height={scene.building.height}
          className="outline"
          fill={blueprint ? '#152531' : '#fcfaf6'}
          stroke={wallStroke}
          strokeWidth="0.14"
        />

        {/* Rooms */}
        {scene.rooms.map((room) => {
          const isSelected = selected === room.id
          const fill = overlayFill(scene, room, overlay, blueprint)
          const roomArea = area(room)
          const subLabel =
            overlay === 'daylight'
              ? `${lightScore(scene, room)}/100 light`
              : overlay === 'occupancy'
                ? `${Math.round((roomFurnitureArea(scene, room.id) / Math.max(roomArea, 0.1)) * 100)}% occ`
                : `${roomArea.toFixed(1)} m²`
          return (
            <g key={room.id} className="room" onClick={() => onSelect(room.id)}>
              <rect
                {...room.bounds}
                role="button"
                tabIndex={0}
                aria-label={`${room.name} ${subLabel} — select room`}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onSelect(room.id)
                  }
                }}
                fill={fill}
                stroke={isSelected ? '#b76e52' : wallStroke}
                strokeWidth={isSelected ? 0.11 : 0.06}
                className={isSelected ? 'selected' : ''}
              />
              <text
                aria-hidden="true"
                pointerEvents="none"
                x={room.bounds.x + room.bounds.width / 2}
                y={room.bounds.y + room.bounds.height / 2 - 0.08}
                textAnchor="middle"
                fill={ink}
                fontSize="0.33"
                fontWeight="600"
              >
                {room.name}
              </text>
              <text
                aria-hidden="true"
                pointerEvents="none"
                x={room.bounds.x + room.bounds.width / 2}
                y={room.bounds.y + room.bounds.height / 2 + 0.34}
                textAnchor="middle"
                fill={mutedInk}
                fontSize="0.25"
              >
                {subLabel}
              </text>
            </g>
          )
        })}

        {/* Adjacency connections overlay */}
        {overlay === 'adjacency' &&
          scene.doors.map((door) => {
            if (door.roomIds.length < 2) return null
            const r1 = scene.rooms.find((r) => r.id === door.roomIds[0])
            const r2 = scene.rooms.find((r) => r.id === door.roomIds[1])
            if (!r1 || !r2) return null
            return (
              <line
                key={`adj-${door.id}`}
                x1={r1.bounds.x + r1.bounds.width / 2}
                y1={r1.bounds.y + r1.bounds.height / 2}
                x2={r2.bounds.x + r2.bounds.width / 2}
                y2={r2.bounds.y + r2.bounds.height / 2}
                stroke="#b76e52"
                strokeWidth="0.06"
                strokeDasharray="0.18 0.12"
              />
            )
          })}

        {/* Detailed 2D architectural furniture */}
        {showFurniture &&
          scene.furniture.map((item) => {
            const { x: fx, y: fy, width: fw, height: fd } = item.bounds
            const t = item.type.toLowerCase()
            return (
              <g key={item.id} className="furniture-group" pointerEvents="none">
                <rect
                  x={fx}
                  y={fy}
                  width={fw}
                  height={fd}
                  rx="0.08"
                  fill={blueprint ? 'rgba(200,224,240,0.22)' : 'rgba(118, 87, 68, 0.18)'}
                  stroke={blueprint ? '#b7d4e6' : '#765744'}
                  strokeWidth="0.045"
                />
                {t.includes('bed') && (
                  <>
                    <rect x={fx + fw * 0.08} y={fy + fd * 0.08} width={fw * 0.38} height={fd * 0.22} rx="0.04" fill="none" stroke={blueprint ? '#b7d4e6' : '#765744'} strokeWidth="0.03" />
                    <rect x={fx + fw * 0.54} y={fy + fd * 0.08} width={fw * 0.38} height={fd * 0.22} rx="0.04" fill="none" stroke={blueprint ? '#b7d4e6' : '#765744'} strokeWidth="0.03" />
                    <line x1={fx} y1={fy + fd * 0.42} x2={fx + fw} y2={fy + fd * 0.42} stroke={blueprint ? '#b7d4e6' : '#765744'} strokeWidth="0.03" />
                  </>
                )}
                {t.includes('sofa') && (
                  <>
                    <line x1={fx + fw * 0.33} y1={fy + fd * 0.22} x2={fx + fw * 0.33} y2={fy + fd} stroke={blueprint ? '#b7d4e6' : '#765744'} strokeWidth="0.03" />
                    <line x1={fx + fw * 0.66} y1={fy + fd * 0.22} x2={fx + fw * 0.66} y2={fy + fd} stroke={blueprint ? '#b7d4e6' : '#765744'} strokeWidth="0.03" />
                    <line x1={fx} y1={fy + fd * 0.22} x2={fx + fw} y2={fy + fd * 0.22} stroke={blueprint ? '#b7d4e6' : '#765744'} strokeWidth="0.03" />
                  </>
                )}
              </g>
            )
          })}

        {/* Windows */}
        {scene.windows.map((w) => {
          const isHoriz = w.position.y === 0 || Math.abs(w.position.y - scene.building.height) < 0.05
          return isHoriz ? (
            <g key={w.id}>
              <line x1={w.position.x - w.width / 2} x2={w.position.x + w.width / 2} y1={w.position.y} y2={w.position.y} stroke="#54768a" strokeWidth="0.16" />
              <line x1={w.position.x - w.width / 2} x2={w.position.x + w.width / 2} y1={w.position.y} y2={w.position.y} stroke="#fcfaf6" strokeWidth="0.045" />
            </g>
          ) : (
            <g key={w.id}>
              <line x1={w.position.x} x2={w.position.x} y1={w.position.y - w.width / 2} y2={w.position.y + w.width / 2} stroke="#54768a" strokeWidth="0.16" />
              <line x1={w.position.x} x2={w.position.x} y1={w.position.y - w.width / 2} y2={w.position.y + w.width / 2} stroke="#fcfaf6" strokeWidth="0.045" />
            </g>
          )
        })}

        {/* Doors with architectural swing arcs */}
        {scene.doors.map((door) => {
          const doorColor = overlay === 'doors' ? (door.width >= 0.8 ? '#30473d' : '#b76e52') : '#b76e52'
          return (
            <g key={door.id}>
              <path
                d={`M ${door.position.x - door.width / 2} ${door.position.y} A ${door.width / 2} ${door.width / 2} 0 0 1 ${door.position.x} ${door.position.y - door.width / 2}`}
                fill="none"
                stroke={doorColor}
                strokeWidth="0.05"
                strokeDasharray={overlay === 'doors' ? undefined : '0.09 0.06'}
              />
              <line
                x1={door.position.x - door.width / 2}
                y1={door.position.y}
                x2={door.position.x - door.width / 2}
                y2={door.position.y - door.width / 2}
                stroke={doorColor}
                strokeWidth="0.06"
              />
            </g>
          )
        })}

        {/* Overall architectural dimension lines */}
        {showDimensions && (
          <g pointerEvents="none" fill={mutedInk} stroke={mutedInk} strokeWidth="0.035" fontSize="0.28">
            <line x1="0" y1={-0.42} x2={scene.building.width} y2={-0.42} />
            <line x1="0" y1={-0.55} x2="0" y2={-0.28} />
            <line x1={scene.building.width} y1={-0.55} x2={scene.building.width} y2={-0.28} />
            <text x={scene.building.width / 2} y={-0.54} textAnchor="middle" stroke="none">
              {(scene.building.width * factor).toFixed(1)} {unitLabel}
            </text>

            <line x1={-0.42} y1="0" x2={-0.42} y2={scene.building.height} />
            <line x1={-0.55} y1="0" x2={-0.28} y2="0" />
            <line x1={-0.55} y1={scene.building.height} x2={-0.28} y2={scene.building.height} />
            <text
              x={-0.56}
              y={scene.building.height / 2}
              textAnchor="middle"
              stroke="none"
              transform={`rotate(-90 ${-0.56} ${scene.building.height / 2})`}
            >
              {(scene.building.height * factor).toFixed(1)} {unitLabel}
            </text>
          </g>
        )}
      </svg>
    </div>
  )
}
