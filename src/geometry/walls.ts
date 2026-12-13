import type { SceneGraph } from '../types/sceneGraph'

export function wallSegments(scene: SceneGraph) {
  const lines = new Map<string, { vertical: boolean; at: number; spans: [number, number][] }>()
  function add(vertical: boolean, at: number, start: number, end: number) {
    const key = `${vertical}:${at.toFixed(5)}`
    const line = lines.get(key) ?? { vertical, at, spans: [] }
    line.spans.push([start, end])
    lines.set(key, line)
  }
  for (const { bounds: b } of scene.rooms) {
    add(false,b.y,b.x,b.x+b.width)
    add(false,b.y+b.height,b.x,b.x+b.width)
    add(true,b.x,b.y,b.y+b.height)
    add(true,b.x+b.width,b.y,b.y+b.height)
  }
  return [...lines.values()].flatMap(({ vertical, at, spans }) => {
    const gaps = [...scene.doors,...scene.windows].flatMap(opening => {
      const fixed = vertical ? opening.position.x : opening.position.y
      const axis = vertical ? opening.position.y : opening.position.x
      return Math.abs(fixed-at)<.02 ? [[axis-opening.width/2,axis+opening.width/2]] : []
    })
    const edges = [...new Set([...spans,...gaps].flat())].sort((a,b)=>a-b)
    return edges.slice(1).flatMap((end,i) => {
      const start=edges[i], center=(start+end)/2
      if (!spans.some(([a,b])=>a<=center&&center<=b) || gaps.some(([a,b])=>a<center&&center<b)) return []
      return [{ vertical, at, center, length:end-start }]
    })
  })
}
