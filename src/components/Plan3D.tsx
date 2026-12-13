import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { OrbitControls } from '@react-three/drei'
import type { SceneGraph } from '../types/sceneGraph'
import { wallSegments } from '../geometry/walls'
import { FloorFinish } from './FloorFinish'
import { lightScore } from '../intelligence/metrics'

export type ViewMode3D = 'Isometric' | 'Perspective' | 'Top' | 'Eye-Level' | 'Exploded' | 'Room focus'
export type LightingPreset = 'morning' | 'golden' | 'evening'
export type RenderStage = 'plan' | 'wireframe' | 'cutaway' | 'furnished' | 'intelligence'

const LIGHTING_CONFIG: Record<
  LightingPreset,
  { bg: string; ambient: number; keyIntensity: number; keyColor: string; keyPos: [number, number, number]; fillIntensity: number }
> = {
  morning: { bg: '#ede7dc', ambient: 0.95, keyIntensity: 2.1, keyColor: '#fffaf0', keyPos: [-6, 11, 7], fillIntensity: 0.45 },
  golden: { bg: '#e8ddd0', ambient: 0.78, keyIntensity: 2.4, keyColor: '#ffd9b0', keyPos: [-9, 6, 8], fillIntensity: 0.35 },
  evening: { bg: '#1a201d', ambient: 0.48, keyIntensity: 1.45, keyColor: '#ffe0b5', keyPos: [5, 9, -4], fillIntensity: 0.55 },
}

function WallSegment({
  position,
  length,
  vertical,
  cutaway,
  wireframe,
  exploded,
  wallColor = '#e6dfd3',
  capColor = '#30473d',
}: {
  position: [number, number, number]
  length: number
  vertical: boolean
  cutaway: boolean
  wireframe: boolean
  exploded: boolean
  wallColor?: string
  capColor?: string
}) {
  const height = cutaway ? 0.92 : 2.25
  const thickness = 0.16
  const yOffset = exploded ? 0.85 : 0
  return (
    <group position={[position[0], yOffset, position[2]]}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={vertical ? [thickness, height, length] : [length, height, thickness]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} wireframe={wireframe} />
      </mesh>
      {!wireframe && (
        <mesh position={[0, height + 0.02, 0]} receiveShadow>
          <boxGeometry args={vertical ? [thickness + 0.02, 0.04, length] : [length, 0.04, thickness + 0.02]} />
          <meshStandardMaterial color={capColor} roughness={0.6} />
        </mesh>
      )}
    </group>
  )
}

function WindowOpening({
  win,
  buildingWidth,
  buildingHeight,
  cutaway,
  wireframe,
}: {
  win: SceneGraph['windows'][number]
  buildingWidth: number
  buildingHeight: number
  cutaway: boolean
  wireframe: boolean
}) {
  const isHorizontal = win.position.y === 0 || Math.abs(win.position.y - buildingHeight) < 0.05
  const isVertical = !isHorizontal && (win.position.x === 0 || Math.abs(win.position.x - buildingWidth) < 0.05)
  const vertical = isVertical
  const sillY = cutaway ? 0.42 : 0.75
  const glassH = cutaway ? 0.48 : 1.15

  return (
    <group position={[win.position.x, 0, win.position.y]} rotation={[0, vertical ? Math.PI / 2 : 0, 0]}>
      {/* Dark steel sill & frame */}
      <mesh position={[0, sillY, 0]} castShadow>
        <boxGeometry args={[win.width, 0.06, 0.22]} />
        <meshStandardMaterial color="#1f2723" roughness={0.45} metalness={0.35} wireframe={wireframe} />
      </mesh>
      {/* Glazing pane */}
      <mesh position={[0, sillY + glassH / 2, 0]}>
        <boxGeometry args={[Math.max(0.2, win.width - 0.08), glassH, 0.04]} />
        <meshStandardMaterial
          color="#a8c9d9"
          transparent
          opacity={wireframe ? 0.2 : 0.45}
          roughness={0.12}
          metalness={0.25}
          wireframe={wireframe}
        />
      </mesh>
      {/* Center mullion */}
      <mesh position={[0, sillY + glassH / 2, 0]}>
        <boxGeometry args={[0.04, glassH, 0.09]} />
        <meshStandardMaterial color="#1f2723" roughness={0.45} metalness={0.35} wireframe={wireframe} />
      </mesh>
    </group>
  )
}

function DoorThreshold({ door, buildingWidth, buildingHeight }: { door: SceneGraph['doors'][number]; buildingWidth: number; buildingHeight: number }) {
  const nearVerticalEdge = door.position.x === 0 || Math.abs(door.position.x - buildingWidth) < 0.05
  const nearHorizontalEdge = door.position.y === 0 || Math.abs(door.position.y - buildingHeight) < 0.05
  const rotY = nearVerticalEdge && !nearHorizontalEdge ? Math.PI / 2 : 0
  return (
    <group position={[door.position.x, 0.015, door.position.y]} rotation={[0, rotY, 0]}>
      <mesh>
        <boxGeometry args={[door.width, 0.03, 0.18]} />
        <meshStandardMaterial color="#765744" roughness={0.68} />
      </mesh>
    </group>
  )
}

function Block({
  size,
  position,
  color,
  roughness = 0.78,
  metalness = 0.05,
  wireframe = false,
}: {
  size: [number, number, number]
  position: [number, number, number]
  color: string
  roughness?: number
  metalness?: number
  wireframe?: boolean
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} wireframe={wireframe} />
    </mesh>
  )
}

function ArchitecturalFurniture({
  item,
  wireframe,
  exploded,
}: {
  item: SceneGraph['furniture'][number]
  wireframe: boolean
  exploded: boolean
}) {
  const { x, y, width: w, height: d } = item.bounds
  const type = item.type.toLowerCase()
  const yOffset = exploded ? 0.36 : 0

  return (
    <group position={[x + w / 2, yOffset, y + d / 2]}>
      {type.includes('bed') ? (
        <>
          {/* Woven under-bed rug */}
          <Block size={[w * 1.18, 0.015, d * 1.12]} position={[0, 0.008, d * 0.05]} color="#d8cfc0" roughness={0.95} wireframe={wireframe} />
          {/* Timber platform */}
          <Block size={[w, 0.2, d]} position={[0, 0.11, 0]} color="#765744" roughness={0.65} wireframe={wireframe} />
          {/* Mattress */}
          <Block size={[w * 0.94, 0.18, d * 0.92]} position={[0, 0.3, d * 0.02]} color="#f4efe5" roughness={0.88} wireframe={wireframe} />
          {/* Folded linen duvet */}
          <Block size={[w * 0.96, 0.05, d * 0.56]} position={[0, 0.4, d * 0.2]} color="#b76e52" roughness={0.9} wireframe={wireframe} />
          {/* Headboard */}
          <Block size={[w * 1.02, 0.78, 0.08]} position={[0, 0.39, -d * 0.46]} color="#5b4132" roughness={0.62} wireframe={wireframe} />
          {/* Pillows */}
          {[-0.23, 0.23].map((n) => (
            <Block key={n} size={[w * 0.38, 0.11, d * 0.22]} position={[w * n, 0.44, -d * 0.29]} color="#fcfaf6" roughness={0.92} wireframe={wireframe} />
          ))}
        </>
      ) : type.includes('sofa') ? (
        <>
          {/* Area rug */}
          <Block size={[w * 1.24, 0.015, d * 1.55]} position={[0, 0.008, d * 0.28]} color="#dfd7c8" roughness={0.95} wireframe={wireframe} />
          {/* Plinth */}
          <Block size={[w, 0.14, d]} position={[0, 0.1, 0]} color="#6f5342" roughness={0.65} wireframe={wireframe} />
          {/* Seat cushions */}
          {[-0.27, 0, 0.27].map((n) => (
            <Block key={n} size={[w * 0.26, 0.16, d * 0.74]} position={[w * n, 0.26, d * 0.07]} color="#c9baa5" roughness={0.86} wireframe={wireframe} />
          ))}
          {/* Backrest */}
          <Block size={[w * 0.96, 0.46, d * 0.2]} position={[0, 0.4, -d * 0.38]} color="#9d8973" roughness={0.82} wireframe={wireframe} />
          {/* Armrests */}
          {[-0.44, 0.44].map((n) => (
            <Block key={n} size={[w * 0.11, 0.32, d * 0.84]} position={[w * n, 0.33, 0]} color="#9d8973" roughness={0.82} wireframe={wireframe} />
          ))}
          {/* Accent terracotta cushion */}
          <Block size={[w * 0.16, 0.18, 0.1]} position={[-w * 0.3, 0.42, -d * 0.16]} color="#b76e52" roughness={0.88} wireframe={wireframe} />
          {/* Coffee table */}
          <Block size={[w * 0.46, 0.05, d * 0.48]} position={[0, 0.28, d * 0.72]} color="#765744" roughness={0.58} wireframe={wireframe} />
        </>
      ) : type.includes('table') || type.includes('dining') ? (
        <>
          {/* Dining tabletop */}
          <Block size={[w, 0.06, d]} position={[0, 0.73, 0]} color="#8b6649" roughness={0.55} wireframe={wireframe} />
          {/* Legs */}
          {[-0.43, 0.43].flatMap((i) =>
            [-0.38, 0.38].map((j) => (
              <Block key={`${i}:${j}`} size={[0.06, 0.7, 0.06]} position={[w * i, 0.35, d * j]} color="#28302c" roughness={0.5} wireframe={wireframe} />
            )),
          )}
          {/* Dining chairs */}
          {[-0.25, 0.25].flatMap((i) =>
            [-0.64, 0.64].map((j) => (
              <group key={`c-${i}-${j}`} position={[w * i, 0, d * j]}>
                <Block size={[0.42, 0.05, 0.4]} position={[0, 0.44, 0]} color="#cbb08e" roughness={0.75} wireframe={wireframe} />
                <Block size={[0.42, 0.36, 0.05]} position={[0, 0.64, j > 0 ? 0.18 : -0.18]} color="#765744" roughness={0.7} wireframe={wireframe} />
              </group>
            )),
          )}
          {/* Centerpiece ceramic vessel */}
          <mesh position={[0, 0.83, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.07, 0.16, 12]} />
            <meshStandardMaterial color="#b76e52" roughness={0.65} wireframe={wireframe} />
          </mesh>
        </>
      ) : (
        <>
          {/* Architectural Desk / Studio Worktable */}
          <Block size={[w, 0.06, d]} position={[0, 0.73, 0]} color="#8b6649" roughness={0.55} wireframe={wireframe} />
          {[-0.43, 0.43].flatMap((i) =>
            [-0.38, 0.38].map((j) => (
              <Block key={`${i}:${j}`} size={[0.055, 0.7, 0.055]} position={[w * i, 0.35, d * j]} color="#2b332f" roughness={0.45} metalness={0.35} wireframe={wireframe} />
            )),
          )}
          {/* Studio chair */}
          <Block size={[0.46, 0.05, 0.44]} position={[0, 0.45, d * 0.68]} color="#30473d" roughness={0.78} wireframe={wireframe} />
          <Block size={[0.44, 0.34, 0.05]} position={[0, 0.64, d * 0.88]} color="#30473d" roughness={0.78} wireframe={wireframe} />
          {/* Monitor / drafting lamp */}
          <Block size={[w * 0.28, 0.24, 0.03]} position={[0, 0.9, -d * 0.2]} color="#171d1a" roughness={0.35} wireframe={wireframe} />
        </>
      )}
    </group>
  )
}

function PlantAccent({ position, wireframe }: { position: [number, number, number]; wireframe: boolean }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.12, 0.36, 12]} />
        <meshStandardMaterial color="#b76e52" roughness={0.78} wireframe={wireframe} />
      </mesh>
      <mesh position={[0, 0.56, 0]} castShadow>
        <dodecahedronGeometry args={[0.28, 1]} />
        <meshStandardMaterial color="#3c5e4a" roughness={0.85} wireframe={wireframe} />
      </mesh>
    </group>
  )
}

function AutoCameraRig({ active }: { active: boolean }) {
  const { camera, scene, invalidate } = useThree()
  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => {
      const angle = 0.008
      const targetX = scene.userData.cx ?? 0
      const targetZ = scene.userData.cz ?? 0
      const dx = camera.position.x - targetX
      const dz = camera.position.z - targetZ
      const cos = Math.cos(angle)
      const sin = Math.sin(angle)
      camera.position.x = targetX + dx * cos - dz * sin
      camera.position.z = targetZ + dx * sin + dz * cos
      camera.lookAt(targetX, 0.35, targetZ)
      invalidate()
    }, 45)
    return () => window.clearInterval(id)
  }, [active, camera, scene, invalidate])
  return null
}

export function Plan3D({
  scene,
  selected,
  onSelect,
  stage = 'furnished',
  viewMode: controlledView,
  lightingPreset: controlledLight,
  autoOrbit = false,
  compact = false,
  showControls = true,
}: {
  scene: SceneGraph
  selected?: string
  onSelect?: (id: string) => void
  finish?: string
  stage?: RenderStage
  viewMode?: ViewMode3D
  lightingPreset?: LightingPreset
  autoOrbit?: boolean
  compact?: boolean
  showControls?: boolean
}) {
  const { width, height } = scene.building
  const span = Math.max(width, height)
  const [internalView, setInternalView] = useState<ViewMode3D>('Isometric')
  const [internalLight, setInternalLight] = useState<LightingPreset>('morning')
  const [revision, reset] = useState(0)
  const [cutaway, setCutaway] = useState(true)
  const [showFurniture, setShowFurniture] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const view = controlledView ?? (stage === 'plan' ? 'Top' : internalView)
  const lighting = LIGHTING_CONFIG[controlledLight ?? internalLight]
  const wireframe = stage === 'wireframe'
  const effectiveCutaway = stage === 'cutaway' ? true : cutaway
  const effectiveFurniture = stage === 'plan' || stage === 'wireframe' || stage === 'cutaway' ? false : showFurniture
  const exploded = view === 'Exploded'

  const room = scene.rooms.find((r) => r.id === selected)
  const bounds = view === 'Room focus' || view === 'Eye-Level' ? room?.bounds : undefined
  const cx = bounds ? bounds.x + bounds.width / 2 : width / 2
  const cz = bounds ? bounds.y + bounds.height / 2 : height / 2
  const distance = bounds ? Math.max(bounds.width, bounds.height) : span

  const position: [number, number, number] = useMemo(() => {
    if (view === 'Top') return [cx, distance * 1.65, cz + 0.001]
    if (view === 'Perspective') return [cx + distance * 0.72, distance * 0.45, cz + distance * 1.1]
    if (view === 'Eye-Level') return [cx - distance * 0.36, 1.55, cz + distance * 0.38]
    if (view === 'Exploded') return [cx + distance * 0.92, distance * 0.98, cz + distance * 0.92]
    return [cx + distance * 0.85, distance * 0.85, cz + distance * 0.85]
  }, [view, cx, cz, distance])

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const toggleFullscreen = async () => {
    if (!containerRef.current) return
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen?.().catch(() => undefined)
    } else {
      await document.exitFullscreen?.().catch(() => undefined)
    }
  }

  const livingRoom = scene.rooms.find((r) => r.type === 'living') ?? scene.rooms[0]

  return (
    <div ref={containerRef} className={`model-pane ${compact ? 'model-pane-compact' : ''} ${isFullscreen ? 'model-pane-fs' : ''}`}>
      {showControls && (
        <div className="model-tools">
          <label>
            Camera
            <select aria-label="3D Camera View" value={internalView} onChange={(e) => setInternalView(e.target.value as ViewMode3D)}>
              {(['Isometric', 'Perspective', 'Top', 'Eye-Level', 'Exploded', 'Room focus'] as ViewMode3D[]).map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Lighting
            <select aria-label="3D Lighting Preset" value={internalLight} onChange={(e) => setInternalLight(e.target.value as LightingPreset)}>
              <option value="morning">Morning Daylight</option>
              <option value="golden">Golden Hour</option>
              <option value="evening">Evening Warmth</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              setInternalView('Isometric')
              reset((n) => n + 1)
            }}
          >
            Reset camera
          </button>
          <label className="tool-toggle">
            <input type="checkbox" checked={cutaway} onChange={(e) => setCutaway(e.target.checked)} /> Cutaway
          </label>
          <label className="tool-toggle">
            <input type="checkbox" checked={showFurniture} onChange={(e) => setShowFurniture(e.target.checked)} /> Furniture
          </label>
          <button type="button" onClick={toggleFullscreen}>
            {isFullscreen ? 'Exit full screen' : 'Full screen'}
          </button>
        </div>
      )}
      <div className="three">
        <Canvas
          key={`${scene.id}:${view}:${revision}:${bounds ? selected : ''}:${stage}`}
          shadows
          frameloop="demand"
          dpr={[1, 1.5]}
          fallback={<p className="three-fallback">3D WebGL is unavailable in this browser. Switch to 2D Plan to explore.</p>}
          camera={{ position, fov: view === 'Eye-Level' ? 54 : 40 }}
          onCreated={({ scene: threeScene }) => {
            threeScene.userData.cx = width / 2
            threeScene.userData.cz = height / 2
          }}
        >
          <color attach="background" args={[lighting.bg]} />
          <ambientLight intensity={lighting.ambient} />
          <directionalLight
            position={lighting.keyPos}
            intensity={lighting.keyIntensity}
            color={lighting.keyColor}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <directionalLight position={[width, 6, -height]} intensity={lighting.fillIntensity} color="#d9e8f5" />

          {/* Architectural plinth */}
          <mesh position={[width / 2, -0.09, height / 2]} receiveShadow>
            <boxGeometry args={[width + 1.6, 0.12, height + 1.6]} />
            <meshStandardMaterial color={controlledLight === 'evening' ? '#242b27' : '#dcd3c4'} roughness={0.92} wireframe={wireframe} />
          </mesh>

          {/* Room Floor Finishes or Intelligence Overlays */}
          {scene.rooms.map((r) => {
            const b = r.bounds
            const ls = lightScore(scene, r)
            const intelligenceColor =
              stage === 'intelligence'
                ? ls >= 70
                  ? '#30473d'
                  : ls >= 40
                    ? '#54768a'
                    : '#b76e52'
                : undefined
            return (
              <mesh
                key={r.id}
                onClick={(event) => {
                  event.stopPropagation()
                  onSelect?.(r.id)
                }}
                position={[b.x + b.width / 2, -0.01, b.y + b.height / 2]}
                rotation={[-Math.PI / 2, 0, 0]}
                receiveShadow
              >
                <planeGeometry args={[b.width, b.height]} />
                <FloorFinish room={r} selected={r.id === selected} overrideColor={intelligenceColor} />
              </mesh>
            )
          })}

          {/* Architectural Walls (omitted in pure 2D top stage) */}
          {stage !== 'plan' &&
            wallSegments(scene).map(({ vertical, at, center, length }, index) => (
              <WallSegment
                key={index}
                position={vertical ? [at, 0, center] : [center, 0, at]}
                length={length}
                vertical={vertical}
                cutaway={effectiveCutaway}
                wireframe={wireframe}
                exploded={exploded}
                wallColor={controlledLight === 'evening' ? '#cfc7b9' : '#ebe4d8'}
                capColor={stage === 'intelligence' ? '#54768a' : '#30473d'}
              />
            ))}

          {/* Windows */}
          {stage !== 'plan' &&
            scene.windows.map((win) => (
              <WindowOpening
                key={win.id}
                win={win}
                buildingWidth={width}
                buildingHeight={height}
                cutaway={effectiveCutaway}
                wireframe={wireframe}
              />
            ))}

          {/* Door Thresholds */}
          {stage !== 'plan' &&
            scene.doors.map((door) => (
              <DoorThreshold key={door.id} door={door} buildingWidth={width} buildingHeight={height} />
            ))}

          {/* Realistic Procedural Furniture */}
          {effectiveFurniture &&
            scene.furniture.map((item) => (
              <ArchitecturalFurniture key={item.id} item={item} wireframe={wireframe} exploded={exploded} />
            ))}

          {/* Indoor Botanical Accent */}
          {effectiveFurniture && livingRoom && (
            <PlantAccent
              position={[
                livingRoom.bounds.x + livingRoom.bounds.width - 0.45,
                0,
                livingRoom.bounds.y + 0.45,
              ]}
              wireframe={wireframe}
            />
          )}

          <AutoCameraRig active={autoOrbit} />
          <OrbitControls
            makeDefault
            target={[cx, view === 'Eye-Level' ? 1.1 : 0.25, cz]}
            minDistance={distance * 0.28}
            maxDistance={span * 3.8}
            maxPolarAngle={Math.PI / 2 - 0.04}
          />
        </Canvas>
      </div>
    </div>
  )
}
