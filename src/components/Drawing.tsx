import type { SceneGraph } from '../types/sceneGraph'
import { wallSegments } from '../geometry/walls'
import { getRoomMaterial } from '../data/materials'

export function Drawing({
  scene,
  mode = 'axon',
  className = 'studio-drawing',
}: {
  scene: SceneGraph
  mode?: 'axon' | 'plan'
  className?: string
}) {
  const project = (x: number, y: number, z = 0) =>
    mode === 'plan' ? [x, y] : [(x - y) * 0.88, (x + y) * 0.42 - z]
  const polygon = (points: number[][]) =>
    points.map(([x, y, z]) => project(x, y, z).join(',')).join(' ')
  const { width: w, height: h } = scene.building

  return (
    <svg
      className={className}
      role="img"
      aria-label={`${scene.name} ${mode === 'axon' ? 'isometric cutaway' : 'floor plan'}`}
      viewBox={
        mode === 'axon'
          ? `${-h * 0.88 - 1.2} -2.8 ${(w + h) * 0.88 + 2.4} ${(w + h) * 0.42 + 4.2}`
          : `-0.8 -0.8 ${w + 1.6} ${h + 1.6}`
      }
    >
      {scene.rooms.map((room) => {
        const b = room.bounds
        const mat = getRoomMaterial(room)
        return (
          <polygon
            key={room.id}
            points={polygon([
              [b.x, b.y],
              [b.x + b.width, b.y],
              [b.x + b.width, b.y + b.height],
              [b.x, b.y + b.height],
            ])}
            fill={mat.hex}
            stroke="#171d1a"
            strokeOpacity="0.45"
            strokeWidth="0.08"
          />
        )
      })}
      {scene.furniture.map(({ id, bounds: b }) => (
        <polygon
          key={id}
          points={polygon([
            [b.x, b.y, 0.24],
            [b.x + b.width, b.y, 0.24],
            [b.x + b.width, b.y + b.height, 0.24],
            [b.x, b.y + b.height, 0.24],
          ])}
          fill="#765744"
          stroke="#fcfaf6"
          strokeWidth="0.06"
        />
      ))}
      {mode === 'axon' &&
        wallSegments(scene)
          .sort((a, b) => a.at + a.center - b.at - b.center)
          .map(({ vertical, at, center, length }, i) => {
            const start = center - length / 2
            const end = center + length / 2
            const [x, y, a, b] = vertical ? [at, start, at, end] : [start, at, end, at]
            const top = at === 0 ? 1.35 : 0.62
            return (
              <polygon
                key={i}
                points={polygon([
                  [x, y],
                  [a, b],
                  [a, b, top],
                  [x, y, top],
                ])}
                fill={vertical ? '#d8cfc0' : '#f4eee2'}
                stroke="#30473d"
                strokeWidth="0.065"
              />
            )
          })}
    </svg>
  )
}
