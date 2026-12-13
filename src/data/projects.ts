import type { Room, SceneGraph } from '../types/sceneGraph'
import { demos } from './demos'

type Space = [string, Room['type'], number, number, number, number]
function project(id: string, name: string, width: number, height: number, spaces: Space[]): SceneGraph {
  const rooms = spaces.map(([name, type, x, y, width, height], index) => ({
    id: `room-${index + 1}`, name, type, bounds: { x, y, width, height }, confidence: 1,
  }))
  return {
    id, name, building: { width, height }, source: 'demo', rooms,
    windows: rooms.flatMap(({ id, bounds: b }) => b.y === 0 || b.y + b.height === height ? [{
      id: `window-${id}`, type: 'window' as const, roomIds: [id], exterior: true,
      width: Math.min(2.4, b.width * .5), position: { x: b.x + b.width / 2, y: b.y === 0 ? 0 : height },
    }] : []),
    doors: rooms.flatMap((room, i) => rooms.slice(i + 1).flatMap(other => {
      const a = room.bounds, b = other.bounds
      const start = Math.max(a.x, b.x), end = Math.min(a.x + a.width, b.x + b.width)
      if (end - start < 1.2 || (a.y + a.height !== b.y && b.y + b.height !== a.y)) return []
      return [{ id: `door-${room.id}-${other.id}`, type: 'door' as const, roomIds: [room.id, other.id], exterior: false, width: .9, position: { x: (start + end) / 2, y: Math.max(a.y, b.y) } }]
    })),
    furniture: rooms.filter(r => ['living', 'bedroom', 'study'].includes(r.type)).map(r => ({
      id: `fit-${r.id}`, roomId: r.id, type: r.type === 'bedroom' ? 'Bed' : r.type === 'study' ? 'Desk' : 'Sofa',
      bounds: { x: r.bounds.x + .35, y: r.bounds.y + .35, width: Math.min(2.1, r.bounds.width - .7), height: r.type === 'bedroom' ? 1.65 : .8 },
    })),
  }
}

export const featuredProjects = [
  project('courtyard', 'Courtyard Residence', 12, 9, [['Living and dining','living',0,0,7,5],['Kitchen','kitchen',7,0,5,5],['Gallery','hallway',0,5,12,1],['Primary suite','bedroom',0,6,5,3],['Bedroom','bedroom',5,6,4,3],['Bath','bathroom',9,6,3,3]]),
  project('mumbai', 'Mumbai Micro Loft', 6, 6, [['Living and sleep','living',0,0,6,4],['Galley','kitchen',0,4,4,2],['Bath','bathroom',4,4,2,2]]),
  project('terrace', 'Terrace Apartment', 9, 7, [['Living','living',0,0,5,4],['Kitchen','kitchen',5,0,4,4],['Bedroom','bedroom',0,4,6,3],['Bath','bathroom',6,4,3,3]]),
  project('family', 'Three-Bedroom House', 15, 10, [['Living','living',0,0,8,5],['Dining','dining',8,0,4,5],['Kitchen','kitchen',12,0,3,5],['Hall','hallway',0,5,15,2],['Primary','bedroom',0,7,5,3],['Bedroom east','bedroom',5,7,4,3],['Bedroom west','bedroom',9,7,4,3],['Bath','bathroom',13,7,2,3]]),
  project('office', 'Workshop Office', 14, 8, [['Open studio','study',0,0,10,5],['Meeting','study',10,0,4,5],['Reception','hallway',0,5,8,3],['Break room','kitchen',8,5,6,3]]),
  project('single-level', 'Single-Level Home', 11, 8, [['Living','living',0,0,6,4],['Kitchen','kitchen',6,0,5,4],['Wide hall','hallway',0,4,11,2],['Bedroom','bedroom',0,6,7,2],['Bath','bathroom',7,6,4,2]]),
]

export const projects = [...featuredProjects, ...demos]
