import type { Room, SceneGraph } from '../types/sceneGraph'
import { featuredProjects, projects as baseProjects } from './projects'

type Space = [string, Room['type'], number, number, number, number]

function makeProject(
  id: string,
  name: string,
  width: number,
  height: number,
  spaces: Space[],
  extraFurniture: SceneGraph['furniture'] = [],
): SceneGraph {
  const rooms = spaces.map(([roomName, type, x, y, w, h], index) => ({
    id: `room-${index + 1}`,
    name: roomName,
    type,
    bounds: { x, y, width: w, height: h },
    confidence: 1,
  }))

  const windows = rooms.flatMap(({ id: roomId, bounds: b }) =>
    b.y === 0 || b.y + b.height === height
      ? [
          {
            id: `window-${roomId}`,
            type: 'window' as const,
            roomIds: [roomId],
            exterior: true,
            width: Math.min(2.4, Math.max(0.9, b.width * 0.48)),
            position: { x: b.x + b.width / 2, y: b.y === 0 ? 0 : height },
          },
        ]
      : [],
  )

  const doors = rooms.flatMap((room, i) =>
    rooms.slice(i + 1).flatMap((other) => {
      const a = room.bounds
      const b = other.bounds
      const start = Math.max(a.x, b.x)
      const end = Math.min(a.x + a.width, b.x + b.width)
      if (end - start < 1.1 || (a.y + a.height !== b.y && b.y + b.height !== a.y)) return []
      return [
        {
          id: `door-${room.id}-${other.id}`,
          type: 'door' as const,
          roomIds: [room.id, other.id],
          exterior: false,
          width: 0.9,
          position: { x: (start + end) / 2, y: Math.max(a.y, b.y) },
        },
      ]
    }),
  )

  const baseFurniture = rooms
    .filter((r) => ['living', 'bedroom', 'study', 'dining'].includes(r.type))
    .map((r) => ({
      id: `fit-${r.id}`,
      roomId: r.id,
      type:
        r.type === 'bedroom'
          ? 'Bed'
          : r.type === 'study'
            ? 'Desk'
            : r.type === 'dining'
              ? 'Table'
              : 'Sofa',
      bounds: {
        x: r.bounds.x + 0.4,
        y: r.bounds.y + 0.4,
        width: Math.min(2.2, Math.max(1.0, r.bounds.width - 0.8)),
        height: r.type === 'bedroom' ? Math.min(1.8, r.bounds.height - 0.8) : 0.85,
      },
    }))

  return {
    id,
    name,
    building: { width, height },
    source: 'demo',
    rooms,
    windows,
    doors,
    furniture: [...baseFurniture, ...extraFurniture],
  }
}

export const additionalCuratedProjects: SceneGraph[] = [
  makeProject('japandi-2bhk', 'Japandi 2BHK Pavilion', 13, 8, [
    ['Living & Tea Lounge', 'living', 0, 0, 6.5, 4.5],
    ['Dining & Kitchen', 'dining', 6.5, 0, 6.5, 4.5],
    ['Timber Gallery', 'hallway', 0, 4.5, 13, 1.0],
    ['Primary Tatami Suite', 'bedroom', 0, 5.5, 5.5, 2.5],
    ['Guest Bedroom', 'bedroom', 5.5, 5.5, 4.5, 2.5],
    ['Wet Bath', 'bathroom', 10, 5.5, 3, 2.5],
  ]),
  makeProject('boutique-cafe', 'Boutique Roastery & Café', 12, 7, [
    ['Espresso Lounge', 'living', 0, 0, 7.5, 4.2],
    ['Roastery Bar', 'kitchen', 7.5, 0, 4.5, 4.2],
    ['Service Passage', 'hallway', 0, 4.2, 8.5, 1.0],
    ['Communal Table', 'dining', 0, 5.2, 8.5, 1.8],
    ['Restroom & Wash', 'bathroom', 8.5, 4.2, 3.5, 2.8],
  ]),
  makeProject('scandinavian-duplex', 'Scandinavian Loft Residence', 10, 9, [
    ['Double-Height Living', 'living', 0, 0, 6, 5],
    ['Nordic Kitchen', 'kitchen', 6, 0, 4, 5],
    ['Stair Landing', 'hallway', 0, 5, 10, 1.2],
    ['Primary Bedroom', 'bedroom', 0, 6.2, 5, 2.8],
    ['Studio Alcove', 'study', 5, 6.2, 2.8, 2.8],
    ['Sauna Bath', 'bathroom', 7.8, 6.2, 2.2, 2.8],
  ]),
  makeProject('design-atelier', 'Architectural Design Studio', 16, 9, [
    ['Model & Pin-Up Hall', 'study', 0, 0, 9.5, 5.5],
    ['Material Library', 'living', 9.5, 0, 6.5, 5.5],
    ['Critique Spine', 'hallway', 0, 5.5, 16, 1.2],
    ['Partner Office', 'study', 0, 6.7, 5.5, 2.3],
    ['Pantry & Espresso', 'kitchen', 5.5, 6.7, 6.5, 2.3],
    ['Washroom', 'bathroom', 12, 6.7, 4, 2.3],
  ]),
]

/**
 * Intentional Geometry Guardian diagnostic sample with realistic geometric defects
 * so recruiters can inspect how the deterministic validator catches and explains errors.
 */
export const guardianDiagnosticProject: SceneGraph = {
  id: 'guardian-diagnostic',
  name: 'Guardian Diagnostic Sample',
  building: { width: 11, height: 8 },
  source: 'demo',
  rooms: [
    { id: 'room-1', name: 'Living Hall', type: 'living', bounds: { x: 0, y: 0, width: 6.5, height: 5 }, confidence: 0.96 },
    { id: 'room-2', name: 'Overlapping Study', type: 'study', bounds: { x: 5.8, y: 0, width: 5.2, height: 5 }, confidence: 0.72 },
    { id: 'room-3', name: 'Gallery', type: 'hallway', bounds: { x: 0, y: 5, width: 11, height: 1 }, confidence: 0.94 },
    { id: 'room-4', name: 'Primary Bedroom', type: 'bedroom', bounds: { x: 0, y: 6, width: 6, height: 2 }, confidence: 0.91 },
    { id: 'room-5', name: 'Bath', type: 'bathroom', bounds: { x: 6, y: 6, width: 5, height: 2 }, confidence: 0.89 },
  ],
  doors: [
    { id: 'door-ok', type: 'door', roomIds: ['room-1', 'room-3'], exterior: false, width: 0.9, position: { x: 3.2, y: 5 } },
    { id: 'door-narrow', type: 'door', roomIds: ['room-4', 'room-3'], exterior: false, width: 0.68, position: { x: 2.5, y: 6 } },
    { id: 'door-unattached', type: 'door', roomIds: ['room-5', 'room-3'], exterior: false, width: 0.85, position: { x: 8.5, y: 7.2 } },
  ],
  windows: [
    { id: 'win-1', type: 'window', roomIds: ['room-1'], exterior: true, width: 2.2, position: { x: 3, y: 0 } },
    { id: 'win-2', type: 'window', roomIds: ['room-4'], exterior: false, width: 1.4, position: { x: 3, y: 8 } },
  ],
  furniture: [
    { id: 'fit-sofa', roomId: 'room-1', type: 'Sofa', bounds: { x: 0.6, y: 0.8, width: 2.4, height: 0.95 } },
    { id: 'fit-desk-overflow', roomId: 'room-2', type: 'Desk', bounds: { x: 9.8, y: 0.8, width: 1.8, height: 0.85 } },
    { id: 'fit-bed', roomId: 'room-4', type: 'Bed', bounds: { x: 0.4, y: 6.2, width: 1.9, height: 1.55 } },
  ],
}

export interface ProjectCatalogMeta {
  id: string
  category: 'Residential' | 'Commercial' | 'Hospitality & Civic'
  style: string
  paletteId: string
  tagline: string
  description: string
  architecturalNotes: string
  featuredRank?: number
}

export const PROJECT_METADATA: Record<string, ProjectCatalogMeta> = {
  courtyard: {
    id: 'courtyard',
    category: 'Residential',
    style: 'Warm Luxury',
    paletteId: 'mediterranean',
    tagline: 'Linear gallery spine separating social and private wings',
    description: 'A 108 m² contemporary residence organized around a central circulation gallery, pairing a generous living-dining hall with two quiet sleeping suites.',
    architecturalNotes: 'Cross-ventilation axis spans north-south across the gallery; 4 exterior window bays provide balanced daylight distribution.',
    featuredRank: 1,
  },
  mumbai: {
    id: 'mumbai',
    category: 'Residential',
    style: 'Contemporary Indian',
    paletteId: 'contemporary-indian',
    tagline: 'High-efficiency 36 m² urban micro-loft',
    description: 'Compact urban living engineered for zero wasted corridor space, combining an adaptable living-sleep volume with a crisp galley kitchen and wet bath.',
    architecturalNotes: 'Single-loaded wet wall consolidates plumbing between galley and bath; wide front glazing amplifies perceived depth.',
    featuredRank: 2,
  },
  terrace: {
    id: 'terrace',
    category: 'Residential',
    style: 'Earthy Contemporary',
    paletteId: 'earthy-contemporary',
    tagline: '63 m² 1BHK apartment with dual-aspect daylight',
    description: 'Balanced one-bedroom layout separating daytime culinary and living zones from a wide primary suite and adjacent bath.',
    architecturalNotes: 'Equal 4 m northern living-kitchen depth ensures unobstructed sightlines across the main social volume.',
    featuredRank: 3,
  },
  family: {
    id: 'family',
    category: 'Residential',
    style: 'Warm Luxury',
    paletteId: 'warm-luxury',
    tagline: '150 m² three-bedroom residence with tripartite social wing',
    description: 'Expansive family home anchored by a 2 m wide central hall that buffers three private bedrooms from a continuous living, dining, and kitchen sequence.',
    architecturalNotes: 'Generous 2 m spine supports wheelchair turning clearance and dual-sided furniture placement.',
    featuredRank: 4,
  },
  office: {
    id: 'office',
    category: 'Commercial',
    style: 'Industrial',
    paletteId: 'industrial',
    tagline: '112 m² collaborative workshop & studio floor',
    description: 'Open studio workfloor paired with an acoustic meeting room, generous arrival reception, and social break pantry.',
    architecturalNotes: 'Clear 10 m studio span enables flexible desk clusters without structural partition clutter.',
    featuredRank: 5,
  },
  'single-level': {
    id: 'single-level',
    category: 'Residential',
    style: 'Minimalist',
    paletteId: 'minimalist',
    tagline: '88 m² accessible single-level residence',
    description: 'Step-free single-level plan featuring a 2 m wide universal circulation spine connecting living, kitchen, bedroom, and generous bath.',
    architecturalNotes: 'All primary doorways modeled at 0.90 m clear opening for barrier-free circulation screening.',
    featuredRank: 6,
  },
  'japandi-2bhk': {
    id: 'japandi-2bhk',
    category: 'Residential',
    style: 'Japandi',
    paletteId: 'japandi',
    tagline: '104 m² serene timber & tatami two-bedroom pavilion',
    description: 'Quiet East-meets-Nordic apartment balancing a tea lounge and dining pavilion along a continuous 1 m timber gallery.',
    architecturalNotes: 'Asymmetric 6.5 m living-dining split creates intimate alcove proportions while preserving axial views.',
    featuredRank: 7,
  },
  'boutique-cafe': {
    id: 'boutique-cafe',
    category: 'Hospitality & Civic',
    style: 'Contemporary Indian',
    paletteId: 'contemporary-indian',
    tagline: '84 m² specialty roastery, espresso bar & communal table',
    description: 'Hospitality floor plan choreographing customer flow from espresso lounge to roastery bar and a rear communal dining alcove.',
    architecturalNotes: 'Dedicated service passage separates back-of-house bar prep from acoustic guest seating.',
    featuredRank: 8,
  },
  'scandinavian-duplex': {
    id: 'scandinavian-duplex',
    category: 'Residential',
    style: 'Scandinavian',
    paletteId: 'scandinavian',
    tagline: '90 m² Nordic residence with study alcove & sauna bath',
    description: 'Light-seeking Scandinavian plan pairing a double-aspect living room and kitchen with a quiet study alcove and compact sauna bath.',
    architecturalNotes: 'Compact wet core consolidates bath and kitchen plumbing along the eastern flank.',
    featuredRank: 9,
  },
  'design-atelier': {
    id: 'design-atelier',
    category: 'Commercial',
    style: 'Minimalist',
    paletteId: 'minimalist',
    tagline: '144 m² architectural practice with material library',
    description: 'Creative studio organized around a 16 m critique spine linking model-making tables, a material library, partner office, and espresso pantry.',
    architecturalNotes: 'North-facing pin-up hall maximizes even diffused daylight for physical model reviews.',
    featuredRank: 10,
  },
}

export const curatedCollection: SceneGraph[] = [
  ...featuredProjects,
  ...additionalCuratedProjects,
]

export const allProjects: SceneGraph[] = [
  ...curatedCollection,
  ...baseProjects.slice(featuredProjects.length),
]

export function getProjectMeta(scene: SceneGraph): ProjectCatalogMeta {
  const existing = PROJECT_METADATA[scene.id]
  if (existing) return existing
  const hasStudy = scene.rooms.some((r) => r.type === 'study')
  const area = scene.rooms.reduce((s, r) => s + r.bounds.width * r.bounds.height, 0)
  return {
    id: scene.id,
    category: hasStudy && area > 95 ? 'Commercial' : 'Residential',
    style: 'Earthy Contemporary',
    paletteId: 'earthy-contemporary',
    tagline: `${scene.rooms.length}-space ${Math.round(area)} m² synthetic architectural layout`,
    description: `Validated conceptual floor plan featuring ${scene.rooms.map((r) => r.name.toLowerCase()).slice(0, 4).join(', ')}.`,
    architecturalNotes: 'Conceptual SceneGraph geometry with deterministic area, daylight screening, and wall-opening topology.',
  }
}

export function findProjectById(id?: string): SceneGraph | undefined {
  if (!id) return undefined
  if (id === guardianDiagnosticProject.id) return guardianDiagnosticProject
  return allProjects.find((p) => p.id === id)
}
