import type { SceneGraph } from '../types/sceneGraph'
import { findProjectById, guardianDiagnosticProject } from './catalog'
import { INTERIOR_PALETTES } from './materials'
import { metrics } from '../intelligence/metrics'
import { validateScene } from '../geometry/guardian'

export type ScenarioCategory =
  | 'All'
  | 'Residential'
  | 'Commercial'
  | 'Interior Style'
  | 'Space Optimization'
  | 'Materials'
  | 'Accessibility Screening'
  | 'Furniture Arrangement'

export interface DesignScenario {
  id: string
  code: string
  title: string
  question: string
  category: Exclude<ScenarioCategory, 'All'>
  projectId: string
  summary: string
  architecturalRationale: string
  buildPair: () => { original: SceneGraph; alternative: SceneGraph }
}

function applyPalette(scene: SceneGraph, paletteId: string): SceneGraph {
  const palette = INTERIOR_PALETTES.find((p) => p.id === paletteId) ?? INTERIOR_PALETTES[0]
  const next = structuredClone(scene)
  next.rooms = next.rooms.map((r) => ({
    ...r,
    metadata: {
      ...r.metadata,
      materialId: palette.assignments[r.type] ?? palette.defaultMaterialId,
      paletteId: palette.id,
    },
  }))
  return next
}

function requireProject(id: string): SceneGraph {
  return structuredClone(findProjectById(id)!)
}

export const DESIGN_SCENARIOS: DesignScenario[] = [
  {
    id: 'compact-micro-loft-furniture',
    code: 'SC-01',
    title: 'Compact Micro-Loft Furniture Footprint',
    question: 'How much open floor circulation is reclaimed by downsizing living-zone seating in a 36 m² micro-loft?',
    category: 'Space Optimization',
    projectId: 'mumbai',
    summary: 'Compares a standard deep sofa against a compact loveseat + wall-mounted fold desk in the Mumbai Micro Loft.',
    architecturalRationale: 'In sub-40 m² residences, reducing sofa depth from 0.90 m to 0.72 m opens an uninterrupted 1.2 m clear diagonal path.',
    buildPair: () => {
      const original = requireProject('mumbai')
      const alternative = requireProject('mumbai')
      alternative.name = 'Mumbai Micro Loft (Compact Fit)'
      alternative.furniture = alternative.furniture.map((f) =>
        f.type === 'Sofa'
          ? { ...f, bounds: { ...f.bounds, width: Math.max(1.4, f.bounds.width * 0.76), height: 0.68 } }
          : f,
      )
      return { original, alternative }
    },
  },
  {
    id: 'scandinavian-vs-japandi',
    code: 'SC-02',
    title: 'Scandinavian Daylight vs. Japandi Quietude',
    question: 'How does shifting from cool Nordic ash & marble to warm Japandi tatami & lime plaster transform room character?',
    category: 'Interior Style',
    projectId: 'japandi-2bhk',
    summary: 'Applies two complete room-by-room material palettes across the 104 m² 2BHK Pavilion.',
    architecturalRationale: 'Scandinavian palettes maximize specular bounce in wet zones with Carrara marble, while Japandi grounds bedrooms in woven sisal.',
    buildPair: () => ({
      original: { ...applyPalette(requireProject('japandi-2bhk'), 'scandinavian'), name: '2BHK · Scandinavian' },
      alternative: { ...applyPalette(requireProject('japandi-2bhk'), 'japandi'), name: '2BHK · Japandi' },
    }),
  },
  {
    id: 'warm-wood-vs-marble',
    code: 'SC-03',
    title: 'Smoked Walnut vs. Honed Carrara Marble',
    question: 'What happens to visual contrast and acoustic warmth when replacing stone slabs with smoked walnut in social wings?',
    category: 'Materials',
    projectId: 'courtyard',
    summary: 'Contrasts a monolithic Carrara marble social wing against smoked American walnut in the Courtyard Residence.',
    architecturalRationale: 'Stone floors sharpen daylight reflection in deep living halls, whereas timber warms circulation spines and reduces footfall resonance.',
    buildPair: () => {
      const original = requireProject('courtyard')
      original.rooms = original.rooms.map((r) => ({ ...r, metadata: { ...r.metadata, materialId: 'carrara-marble' } }))
      original.name = 'Courtyard · Honed Marble'
      const alternative = requireProject('courtyard')
      alternative.rooms = alternative.rooms.map((r) => ({ ...r, metadata: { ...r.metadata, materialId: 'american-walnut' } }))
      alternative.name = 'Courtyard · Smoked Walnut'
      return { original, alternative }
    },
  },
  {
    id: 'home-office-conversion',
    code: 'SC-04',
    title: 'Guest Bedroom to Architectural Home Office',
    question: 'What spatial and furniture changes occur when converting a secondary bedroom into a dedicated study?',
    category: 'Residential',
    projectId: 'courtyard',
    summary: 'Reclassifies the 12 m² secondary bedroom in Courtyard Residence into an acoustic study with a studio desk.',
    architecturalRationale: 'Replacing a 1.65 m deep double bed with a 0.80 m studio desk reduces room furniture occupancy by over 50%.',
    buildPair: () => {
      const original = requireProject('courtyard')
      const alternative = requireProject('courtyard')
      alternative.name = 'Courtyard (Home Office Conversion)'
      alternative.rooms = alternative.rooms.map((r) =>
        r.id === 'room-5' ? { ...r, name: 'Studio Office', type: 'study', metadata: { ...r.metadata, materialId: 'american-walnut' } } : r,
      )
      alternative.furniture = alternative.furniture.map((f) =>
        f.roomId === 'room-5'
          ? { ...f, type: 'Desk', bounds: { x: f.bounds.x, y: f.bounds.y, width: 1.9, height: 0.78 } }
          : f,
      )
      return { original, alternative }
    },
  },
  {
    id: 'bedroom-furniture-alternatives',
    code: 'SC-05',
    title: 'Primary Suite Sleeping Orientation',
    question: 'How does rotating and centering a queen bed platform alter side-aisle clearance in a 15 m² suite?',
    category: 'Furniture Arrangement',
    projectId: 'terrace',
    summary: 'Shifts the Terrace Apartment primary bed from a corner-tucked placement to a balanced central axis.',
    architecturalRationale: 'Centering the bed opens dual-sided 0.9 m access aisles, improving morning circulation toward the bath.',
    buildPair: () => {
      const original = requireProject('terrace')
      const alternative = requireProject('terrace')
      alternative.name = 'Terrace (Centered Suite)'
      alternative.furniture = alternative.furniture.map((f) =>
        f.type === 'Bed' ? { ...f, bounds: { x: 2.0, y: 4.35, width: 2.0, height: 1.85 } } : f,
      )
      return { original, alternative }
    },
  },
  {
    id: 'living-seating-arrangement',
    code: 'SC-06',
    title: 'Conversation Lounge vs. Media Wall',
    question: 'How does adding a secondary lounge table affect living-room occupancy and unoccupied floor area?',
    category: 'Furniture Arrangement',
    projectId: 'family',
    summary: 'Tests adding a collaborative reading/coffee zone in the 40 m² living hall of Three-Bedroom House.',
    architecturalRationale: 'Large living halls above 35 m² benefit from secondary seating islands to prevent dead center zones.',
    buildPair: () => {
      const original = requireProject('family')
      const alternative = requireProject('family')
      alternative.name = 'Three-Bedroom (Dual Seating)'
      alternative.furniture.push({
        id: 'fit-reading-table',
        roomId: 'room-1',
        type: 'Table',
        bounds: { x: 4.6, y: 1.8, width: 1.6, height: 1.1 },
      })
      return { original, alternative }
    },
  },
  {
    id: 'open-plan-zoning',
    code: 'SC-07',
    title: 'Open-Plan vs. Partitioned Living-Dining',
    question: 'What is the daylight and circulation impact of merging dining and kitchen into a single open culinary pavilion?',
    category: 'Space Optimization',
    projectId: 'family',
    summary: 'Compares a tripartite living/dining/kitchen wing against a unified open culinary hall.',
    architecturalRationale: 'Removing internal partition walls consolidates daylight penetration from exterior window bays.',
    buildPair: () => {
      const original = requireProject('family')
      const alternative = requireProject('family')
      alternative.name = 'Three-Bedroom (Open Culinary)'
      alternative.rooms = [
        alternative.rooms[0],
        { id: 'room-2', name: 'Open Kitchen & Dining', type: 'dining', bounds: { x: 8, y: 0, width: 7, height: 5 }, confidence: 1 },
        ...alternative.rooms.slice(3),
      ]
      alternative.doors = alternative.doors.filter((d) => !d.roomIds.includes('room-3'))
      return { original, alternative }
    },
  },
  {
    id: 'accessible-circulation-screening',
    code: 'SC-08',
    title: 'Barrier-Free Doorway Width Screening',
    question: 'Which doorways trigger Geometry Guardian accessibility warnings when below 0.80 m clear width?',
    category: 'Accessibility Screening',
    projectId: 'single-level',
    summary: 'Compares the 0.90 m accessible Single-Level Home against a narrower 0.68 m legacy doorway layout.',
    architecturalRationale: 'Screening flags doors under 0.80 m so designers can widen openings early (conceptual screening only, not code certification).',
    buildPair: () => {
      const original = requireProject('single-level')
      const alternative = requireProject('single-level')
      alternative.name = 'Single-Level (Narrow Doorway Risk)'
      alternative.doors = alternative.doors.map((d, idx) => (idx === 0 ? { ...d, width: 0.68 } : d))
      return { original: alternative, alternative: original }
    },
  },
  {
    id: 'guardian-repair-demo',
    code: 'SC-09',
    title: 'Geometry Guardian Overlap & Containment Repair',
    question: 'How does resolving room overlaps and out-of-bounds furniture restore a 100/100 validation score?',
    category: 'Accessibility Screening',
    projectId: 'guardian-diagnostic',
    summary: 'Demonstrates live deterministic repair on the Guardian Diagnostic Sample.',
    architecturalRationale: 'Eliminating a 0.7 m room overlap and pulling a protruding desk inside its study boundary resolves all hard geometry errors.',
    buildPair: () => {
      const broken = structuredClone(guardianDiagnosticProject)
      const repaired = structuredClone(guardianDiagnosticProject)
      repaired.name = 'Guardian Diagnostic (Repaired)'
      repaired.rooms[1].bounds = { x: 6.5, y: 0, width: 4.5, height: 5 }
      repaired.furniture[1].bounds = { x: 7.2, y: 0.8, width: 1.8, height: 0.85 }
      repaired.doors[1].width = 0.9
      repaired.doors[2].position = { x: 8.5, y: 6.0 }
      repaired.windows[1].exterior = true
      return { original: broken, alternative: repaired }
    },
  },
  {
    id: 'office-workspace-comparison',
    code: 'SC-10',
    title: 'Workshop Studio: High-Density vs. Collaborative',
    question: 'How does adding a second studio worktable affect circulation in a 112 m² commercial workshop?',
    category: 'Commercial',
    projectId: 'office',
    summary: 'Evaluates dual studio bench clusters in the Workshop Office.',
    architecturalRationale: 'Adding a parallel worktable increases productive desk footprint while keeping >75% unoccupied circulation.',
    buildPair: () => {
      const original = requireProject('office')
      const alternative = requireProject('office')
      alternative.name = 'Workshop Office (Dual Bench)'
      alternative.furniture.push({
        id: 'fit-bench-2',
        roomId: 'room-1',
        type: 'Desk',
        bounds: { x: 4.2, y: 2.4, width: 3.2, height: 1.1 },
      })
      return { original, alternative }
    },
  },
  {
    id: 'contemporary-indian-terrazzo',
    code: 'SC-11',
    title: 'Contemporary Indian Terrazzo vs. Industrial Concrete',
    question: 'How does warm terracotta terrazzo transform the hospitality atmosphere of a boutique café?',
    category: 'Materials',
    projectId: 'boutique-cafe',
    summary: 'Compares raw board-formed concrete against speckled terracotta terrazzo in the Boutique Roastery & Café.',
    architecturalRationale: 'Terrazzo adds artisanal warmth and hides high-traffic wear in espresso bars compared to monochrome micro-cement.',
    buildPair: () => ({
      original: { ...applyPalette(requireProject('boutique-cafe'), 'industrial'), name: 'Café · Industrial Concrete' },
      alternative: { ...applyPalette(requireProject('boutique-cafe'), 'contemporary-indian'), name: 'Café · Indian Terrazzo' },
    }),
  },
  {
    id: 'daylight-window-expansion',
    code: 'SC-12',
    title: 'Expanding Exterior Glazing in Terrace 1BHK',
    question: 'What is the quantitative effect of widening northern living-room windows on estimated daylight screening?',
    category: 'Space Optimization',
    projectId: 'terrace',
    summary: 'Widens exterior glazing bays from 2.4 m to 3.4 m in the Terrace Apartment.',
    architecturalRationale: 'Larger exterior window width increases the deterministic daylight density ratio across primary living spaces.',
    buildPair: () => {
      const original = requireProject('terrace')
      const alternative = requireProject('terrace')
      alternative.name = 'Terrace (Expanded Glazing)'
      alternative.windows = alternative.windows.map((w) => ({ ...w, width: Math.min(3.4, w.width * 1.45) }))
      return { original, alternative }
    },
  },
]

export function computeScenarioDeltas(original: SceneGraph, alternative: SceneGraph) {
  const m1 = metrics(original)
  const m2 = metrics(alternative)
  const v1 = validateScene(original)
  const v2 = validateScene(alternative)
  const occ1 = original.furniture.reduce((s, f) => s + f.bounds.width * f.bounds.height, 0)
  const occ2 = alternative.furniture.reduce((s, f) => s + f.bounds.width * f.bounds.height, 0)
  return {
    areaDelta: m2.total - m1.total,
    lightDelta: m2.averageLight - m1.averageLight,
    occupancyDelta: occ2 - occ1,
    scoreDelta: v2.score - v1.score,
    m1,
    m2,
    v1,
    v2,
    occ1,
    occ2,
  }
}
