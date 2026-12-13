import type { Room } from '../types/sceneGraph'

export type MaterialKind = 'wood' | 'stone' | 'terrazzo' | 'ceramic' | 'plaster' | 'fabric'

export interface ArchitecturalMaterial {
  id: string
  name: string
  category: MaterialKind
  hex: string
  accentHex: string
  roughness: number
  metalness: number
  origin: string
  finish: string
  bestFor: string[]
  description: string
}

export const ARCHITECTURAL_MATERIALS: ArchitecturalMaterial[] = [
  {
    id: 'natural-oak',
    name: 'Natural White Oak',
    category: 'wood',
    hex: '#cbb08e',
    accentHex: '#9d7d57',
    roughness: 0.72,
    metalness: 0.02,
    origin: 'European Quarter-Sawn Timber',
    finish: 'Matte UV Oil',
    bestFor: ['living', 'bedroom', 'dining', 'study'],
    description: 'Warm, fine-grained plank timber with subtle medullary rays and low-sheen matte oil protection.',
  },
  {
    id: 'american-walnut',
    name: 'Smoked Walnut',
    category: 'wood',
    hex: '#765744',
    accentHex: '#4b3326',
    roughness: 0.68,
    metalness: 0.03,
    origin: 'Kiln-Dried Heartwood',
    finish: 'Brushed Satin',
    bestFor: ['study', 'living', 'bedroom'],
    description: 'Deep chocolate-brown architectural timber suited for intimate studies, libraries, and warm luxury suites.',
  },
  {
    id: 'nordic-ash',
    name: 'Nordic Pale Ash',
    category: 'wood',
    hex: '#dfd2bc',
    accentHex: '#bfae93',
    roughness: 0.76,
    metalness: 0.01,
    origin: 'Scandinavian Blonde Ash',
    finish: 'Soap-Washed Matte',
    bestFor: ['living', 'bedroom', 'hallway'],
    description: 'Light-reflecting pale timber that amplifies perceived room volume in compact urban apartments.',
  },
  {
    id: 'carrara-marble',
    name: 'Carrara Veined Marble',
    category: 'stone',
    hex: '#e6e2da',
    accentHex: '#9ba1a4',
    roughness: 0.34,
    metalness: 0.05,
    origin: 'Honed Italian Marble',
    finish: 'Honed Satin',
    bestFor: ['bathroom', 'kitchen', 'hallway'],
    description: 'Cool gallery-grade marble with delicate blue-grey mineral veining and a soft honed sheen.',
  },
  {
    id: 'roman-travertine',
    name: 'Roman Travertine',
    category: 'stone',
    hex: '#d9bf99',
    accentHex: '#b3956e',
    roughness: 0.62,
    metalness: 0.02,
    origin: 'Vein-Cut Limestone',
    finish: 'Filled & Honed',
    bestFor: ['living', 'bathroom', 'hallway'],
    description: 'Warm porous sedimentary stone with linear strata that anchors contemporary courtyard architecture.',
  },
  {
    id: 'architectural-concrete',
    name: 'Board-Formed Concrete',
    category: 'stone',
    hex: '#8d918f',
    accentHex: '#686d6a',
    roughness: 0.84,
    metalness: 0.04,
    origin: 'Micro-Topped Cement',
    finish: 'Mineral Sealed',
    bestFor: ['study', 'kitchen', 'hallway'],
    description: 'Crisp architectural grey micro-cement offering seamless transitions and high abrasion resistance.',
  },
  {
    id: 'venetian-terrazzo',
    name: 'Terracotta Terrazzo',
    category: 'terrazzo',
    hex: '#d3aaa0',
    accentHex: '#8d5341',
    roughness: 0.45,
    metalness: 0.04,
    origin: 'Aggregated Marble & Clay',
    finish: 'Diamond Honed',
    bestFor: ['kitchen', 'bathroom', 'dining'],
    description: 'Artisanal speckled aggregate combining warm terracotta chips, limestone dust, and white marble.',
  },
  {
    id: 'sage-ceramic',
    name: 'Celadon Ceramic Tile',
    category: 'ceramic',
    hex: '#aab5a6',
    accentHex: '#6c7968',
    roughness: 0.38,
    metalness: 0.03,
    origin: 'Kiln-Glazed Porcelain',
    finish: 'Satin Glaze',
    bestFor: ['bathroom', 'kitchen', 'utility'],
    description: 'Moisture-impervious architectural grid tile in muted eucalyptus-sage with crisp grout articulation.',
  },
  {
    id: 'french-limestone',
    name: 'French Limestone',
    category: 'stone',
    hex: '#e8e0d2',
    accentHex: '#c2b59f',
    roughness: 0.74,
    metalness: 0.01,
    origin: 'Tumbled Quarry Slab',
    finish: 'Brushed Natural',
    bestFor: ['living', 'dining', 'hallway'],
    description: 'Chalky warm limestone slabs that bridge indoor galleries and sunlit courtyard terraces.',
  },
  {
    id: 'warm-plaster',
    name: 'Tadelakt Lime Plaster',
    category: 'plaster',
    hex: '#d7c6b2',
    accentHex: '#ad967d',
    roughness: 0.78,
    metalness: 0.01,
    origin: 'Mineral Lime Finish',
    finish: 'Burnished Matte',
    bestFor: ['bedroom', 'living', 'bathroom'],
    description: 'Hand-troweled mineral surface with gentle tonal clouding and organic acoustic warmth.',
  },
  {
    id: 'slate-stone',
    name: 'Charcoal Cleft Slate',
    category: 'stone',
    hex: '#464d4a',
    accentHex: '#2b312e',
    roughness: 0.66,
    metalness: 0.06,
    origin: 'Riven Metamorphic Slate',
    finish: 'Natural Cleft',
    bestFor: ['bathroom', 'hallway', 'study'],
    description: 'Deep obsidian-slate slab that grounds high-contrast architectural volumes and wet zones.',
  },
  {
    id: 'boucle-linen',
    name: 'Woven Oatmeal Sisal',
    category: 'fabric',
    hex: '#ddd2bf',
    accentHex: '#b3a38c',
    roughness: 0.94,
    metalness: 0,
    origin: 'Natural Fiber Weave',
    finish: 'Tight Basketweave',
    bestFor: ['bedroom', 'living'],
    description: 'Soft acoustic floor textile ideal for quiet sleeping quarters and reading alcoves.',
  },
]

export interface InteriorStylePalette {
  id: string
  name: string
  tagline: string
  description: string
  wallColor: string
  trimColor: string
  accentColor: string
  assignments: Partial<Record<Room['type'], string>>
  defaultMaterialId: string
}

export const INTERIOR_PALETTES: InteriorStylePalette[] = [
  {
    id: 'japandi',
    name: 'Japandi Quietude',
    tagline: 'Pale timber, lime plaster & serene restraint',
    description: 'Balances Japanese wabi-sabi tactility with Scandinavian daylight clarity through pale ash, travertine, and woven sisal.',
    wallColor: '#e8e2d7',
    trimColor: '#765744',
    accentColor: '#30473d',
    defaultMaterialId: 'nordic-ash',
    assignments: {
      living: 'nordic-ash',
      bedroom: 'boucle-linen',
      kitchen: 'roman-travertine',
      bathroom: 'sage-ceramic',
      hallway: 'french-limestone',
      dining: 'natural-oak',
      study: 'natural-oak',
      utility: 'architectural-concrete',
    },
  },
  {
    id: 'scandinavian',
    name: 'Scandinavian Daylight',
    tagline: 'Crisp Nordic ash, honed marble & airy geometry',
    description: 'Maximizes northern light bounce using pale wood planks, soft white-grey marble, and clean ceramic wet zones.',
    wallColor: '#f3f1ec',
    trimColor: '#54768a',
    accentColor: '#54768a',
    defaultMaterialId: 'nordic-ash',
    assignments: {
      living: 'nordic-ash',
      bedroom: 'nordic-ash',
      kitchen: 'carrara-marble',
      bathroom: 'carrara-marble',
      hallway: 'french-limestone',
      dining: 'natural-oak',
      study: 'nordic-ash',
      utility: 'sage-ceramic',
    },
  },
  {
    id: 'contemporary-indian',
    name: 'Contemporary Indian Atelier',
    tagline: 'Terracotta terrazzo, teak tones & cool stone',
    description: 'Celebrates regional craft with speckled terracotta terrazzo, warm oak, and tactile limestone built for tropical light.',
    wallColor: '#ede5d8',
    trimColor: '#b76e52',
    accentColor: '#b76e52',
    defaultMaterialId: 'natural-oak',
    assignments: {
      living: 'french-limestone',
      bedroom: 'natural-oak',
      kitchen: 'venetian-terrazzo',
      bathroom: 'venetian-terrazzo',
      hallway: 'roman-travertine',
      dining: 'natural-oak',
      study: 'american-walnut',
      utility: 'sage-ceramic',
    },
  },
  {
    id: 'minimalist',
    name: 'Architectural Minimalist',
    tagline: 'Monolithic limestone, micro-cement & calm voids',
    description: 'Reduces visual noise to pure spatial proportion using continuous limestone slabs and architectural concrete.',
    wallColor: '#eceae4',
    trimColor: '#171d1a',
    accentColor: '#171d1a',
    defaultMaterialId: 'french-limestone',
    assignments: {
      living: 'french-limestone',
      bedroom: 'warm-plaster',
      kitchen: 'architectural-concrete',
      bathroom: 'slate-stone',
      hallway: 'architectural-concrete',
      dining: 'french-limestone',
      study: 'architectural-concrete',
      utility: 'architectural-concrete',
    },
  },
  {
    id: 'warm-luxury',
    name: 'Warm Luxury Residence',
    tagline: 'Smoked walnut, veined marble & travertine',
    description: 'Pairs deep smoked walnut joinery with honed Carrara marble and Roman travertine for rich tonal depth.',
    wallColor: '#e5ddd0',
    trimColor: '#765744',
    accentColor: '#765744',
    defaultMaterialId: 'american-walnut',
    assignments: {
      living: 'american-walnut',
      bedroom: 'american-walnut',
      kitchen: 'carrara-marble',
      bathroom: 'roman-travertine',
      hallway: 'roman-travertine',
      dining: 'american-walnut',
      study: 'american-walnut',
      utility: 'carrara-marble',
    },
  },
  {
    id: 'industrial',
    name: 'Industrial Loft',
    tagline: 'Board-formed concrete, slate & smoked timber',
    description: 'Raw structural honesty pairing micro-cement slabs with charcoal cleft slate and dark walnut accents.',
    wallColor: '#dad8d2',
    trimColor: '#2c3330',
    accentColor: '#54768a',
    defaultMaterialId: 'architectural-concrete',
    assignments: {
      living: 'architectural-concrete',
      bedroom: 'american-walnut',
      kitchen: 'slate-stone',
      bathroom: 'slate-stone',
      hallway: 'architectural-concrete',
      dining: 'architectural-concrete',
      study: 'american-walnut',
      utility: 'architectural-concrete',
    },
  },
  {
    id: 'mediterranean',
    name: 'Mediterranean Courtyard',
    tagline: 'Sun-baked limestone, tadelakt & terracotta',
    description: 'Evokes coastal courtyards with tumbled French limestone, lime-washed plaster, and warm clay terrazzo.',
    wallColor: '#f2eadc',
    trimColor: '#b76e52',
    accentColor: '#b76e52',
    defaultMaterialId: 'roman-travertine',
    assignments: {
      living: 'roman-travertine',
      bedroom: 'warm-plaster',
      kitchen: 'venetian-terrazzo',
      bathroom: 'roman-travertine',
      hallway: 'french-limestone',
      dining: 'french-limestone',
      study: 'natural-oak',
      utility: 'venetian-terrazzo',
    },
  },
  {
    id: 'earthy-contemporary',
    name: 'Earthy Contemporary',
    tagline: 'Natural oak, celadon ceramic & warm plaster',
    description: 'Grounds daily living in biophilic warmth with quarter-sawn oak, sage ceramic tiles, and mineral plaster.',
    wallColor: '#eae3d5',
    trimColor: '#30473d',
    accentColor: '#30473d',
    defaultMaterialId: 'natural-oak',
    assignments: {
      living: 'natural-oak',
      bedroom: 'natural-oak',
      kitchen: 'sage-ceramic',
      bathroom: 'sage-ceramic',
      hallway: 'warm-plaster',
      dining: 'natural-oak',
      study: 'american-walnut',
      utility: 'architectural-concrete',
    },
  },
]

export function getMaterialById(id?: string): ArchitecturalMaterial {
  return ARCHITECTURAL_MATERIALS.find((m) => m.id === id) ?? ARCHITECTURAL_MATERIALS[0]
}

export function getMaterialByHex(hex?: string): ArchitecturalMaterial | undefined {
  if (!hex) return undefined
  const lower = hex.toLowerCase()
  return ARCHITECTURAL_MATERIALS.find((m) => m.hex.toLowerCase() === lower)
}

export function getRoomMaterial(room: Room, fallbackId = 'natural-oak'): ArchitecturalMaterial {
  const matId = typeof room.metadata?.materialId === 'string' ? room.metadata.materialId : undefined
  if (matId) return getMaterialById(matId)
  const finishHex = typeof room.metadata?.floorFinish === 'string' ? room.metadata.floorFinish : undefined
  if (finishHex) {
    const matched = getMaterialByHex(finishHex)
    if (matched) return matched
    return {
      ...ARCHITECTURAL_MATERIALS[0],
      id: 'custom',
      name: 'Custom Finish',
      hex: finishHex,
    }
  }
  return getMaterialById(fallbackId)
}
