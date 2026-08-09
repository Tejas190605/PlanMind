import type { SceneGraph, Room } from '../types/sceneGraph'

const clamp = (value: number) => Math.round(Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0)))
export const area = (room: Room) => room.bounds.width * room.bounds.height
export const roomFurnitureArea = (scene: SceneGraph, roomId: string) => scene.furniture.filter((item) => item.roomId === roomId).reduce((sum, item) => sum + item.bounds.width * item.bounds.height, 0)
export const roomWindowCount = (scene: SceneGraph, roomId: string) => scene.windows.filter((window) => window.roomIds.includes(roomId)).length

// Estimated daylight: each detected exterior window contributes a bounded base score plus width/area density.
export const lightScore = (scene: SceneGraph, room: Room) => {
  const windows = scene.windows.filter((window) => window.roomIds.includes(room.id) && window.exterior)
  const openingWidth = windows.reduce((sum, window) => sum + window.width, 0)
  return clamp(windows.length * 22 + (openingWidth / Math.max(area(room), 1)) * 220)
}

export const metrics = (scene: SceneGraph) => {
  const total = scene.rooms.reduce((sum, room) => sum + area(room), 0)
  const furniture = scene.furniture.reduce((sum, item) => sum + item.bounds.width * item.bounds.height, 0)
  const modeledFurnitureRatio = total > 0 ? furniture / total : 0
  const utilization = clamp(68 + modeledFurnitureRatio * 110)
  const averageLight = scene.rooms.length ? clamp(scene.rooms.reduce((sum, room) => sum + lightScore(scene, room), 0) / scene.rooms.length) : 0
  const exteriorOpenings = scene.windows.filter((window) => window.exterior).length
  const ventilation = exteriorOpenings >= 4 ? 'Excellent' : exteriorOpenings >= 3 ? 'Good' : exteriorOpenings >= 2 ? 'Moderate' : 'Low'
  const accessibility = scene.doors.length === 0 ? 'Insufficient data' : scene.doors.every((door) => door.width >= 0.8) ? 'Good circulation' : 'Review narrow doors'
  return { total, utilization, averageLight, ventilation, accessibility }
}

export const dna = (scene: SceneGraph) => {
  const summary = metrics(scene)
  const bedrooms = scene.rooms.filter((room) => room.type === 'bedroom').length
  const hallwayArea = scene.rooms.filter((room) => room.type === 'hallway').reduce((sum, room) => sum + area(room), 0)
  const livingArea = scene.rooms.filter((room) => room.type === 'living').reduce((sum, room) => sum + area(room), 0)
  const total = Math.max(summary.total, 1)
  const values = {
    Openness: clamp(livingArea / total * 150),
    Privacy: clamp(45 + bedrooms * 18),
    'Natural Light': summary.averageLight,
    Circulation: clamp(45 + hallwayArea / total * 250),
    Storage: clamp(30 + scene.rooms.filter((room) => ['utility', 'bedroom'].includes(room.type)).length * 18),
    Compactness: clamp(100 - total * 1.25),
  }
  const archetype = values.Openness > 55 ? 'Open Social Layout' : values.Privacy > 75 ? 'Privacy-First Layout' : values['Natural Light'] > 70 ? 'Light-Seeking Layout' : 'Compact Efficient Layout'
  return { values, archetype }
}
