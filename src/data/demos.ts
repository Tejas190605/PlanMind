import type { SceneGraph } from '../types/sceneGraph'

export const modernApartment: SceneGraph = {
  id: 'modern-apartment',
  name: 'Standard 2 BHK (Modern Apartment)',
  source: 'demo',
  building: { width: 12, height: 9 },
  rooms: [
    { id: 'living', type: 'living', name: 'Living room', bounds: { x: 0, y: 0, width: 6.8, height: 5 }, confidence: 0.94 },
    { id: 'kitchen', type: 'kitchen', name: 'Kitchen', bounds: { x: 6.8, y: 0, width: 5.2, height: 3.4 }, confidence: 0.91 },
    { id: 'bedroom-1', type: 'bedroom', name: 'Bedroom 1', bounds: { x: 0, y: 5, width: 4.4, height: 4 }, confidence: 0.9 },
    { id: 'bedroom-2', type: 'bedroom', name: 'Bedroom 2', bounds: { x: 4.4, y: 5, width: 4.1, height: 4 }, confidence: 0.88 },
    { id: 'bath', type: 'bathroom', name: 'Bathroom', bounds: { x: 8.5, y: 5, width: 3.5, height: 4 }, confidence: 0.87 },
    { id: 'hall', type: 'hallway', name: 'Entry hall', bounds: { x: 6.8, y: 3.4, width: 5.2, height: 1.6 }, confidence: 0.85 },
  ],
  doors: [
    { id: 'd1', type: 'door', position: { x: 4.4, y: 5 }, width: 0.9, roomIds: ['living', 'bedroom-2'], exterior: false },
    { id: 'd2', type: 'door', position: { x: 8.5, y: 5 }, width: 0.8, roomIds: ['hall', 'bath'], exterior: false },
    { id: 'd3', type: 'door', position: { x: 6.8, y: 3.7 }, width: 1, roomIds: ['living', 'hall'], exterior: false },
  ],
  windows: [
    { id: 'w1', type: 'window', position: { x: 2.4, y: 0 }, width: 2, roomIds: ['living'], exterior: true },
    { id: 'w2', type: 'window', position: { x: 9, y: 0 }, width: 1.8, roomIds: ['kitchen'], exterior: true },
    { id: 'w3', type: 'window', position: { x: 1.5, y: 9 }, width: 1.2, roomIds: ['bedroom-1'], exterior: true },
    { id: 'w4', type: 'window', position: { x: 10, y: 9 }, width: 1.2, roomIds: ['bath'], exterior: true },
  ],
  furniture: [
    { id: 'sofa', type: 'Sofa', roomId: 'living', bounds: { x: 1, y: 1.2, width: 2.2, height: 0.9 } },
    { id: 'table', type: 'Table', roomId: 'living', bounds: { x: 4, y: 2, width: 1.4, height: 1.1 } },
    { id: 'bed1', type: 'Bed', roomId: 'bedroom-1', bounds: { x: 0.6, y: 5.8, width: 2.1, height: 1.6 } },
    { id: 'bed2', type: 'Bed', roomId: 'bedroom-2', bounds: { x: 5, y: 5.7, width: 2, height: 1.5 } },
  ],
}

const compactX = 0.8
const compactY = 8 / 9
export const compactHome: SceneGraph = {
  ...modernApartment,
  id: 'compact-home',
  name: 'Compact 2 BHK (Family Home)',
  building: { width: 10, height: 8 },
  rooms: modernApartment.rooms.map((r, i) => ({
    ...r,
    bounds: {
      x: Number((r.bounds.x * compactX).toFixed(2)),
      y: Number((r.bounds.y * compactY).toFixed(2)),
      width: Number((r.bounds.width * compactX).toFixed(2)),
      height: Number((r.bounds.height * compactY).toFixed(2)),
    },
    confidence: Number((0.88 - i * 0.01).toFixed(2)),
  })),
  doors: modernApartment.doors.map((d) => ({
    ...d,
    position: { x: Number((d.position.x * compactX).toFixed(2)), y: Number((d.position.y * compactY).toFixed(2)) },
    width: Number((d.width * compactX).toFixed(2)),
  })),
  windows: modernApartment.windows.map((w) => ({
    ...w,
    position: { x: Number((w.position.x * compactX).toFixed(2)), y: Number((w.position.y * compactY).toFixed(2)) },
    width: Number((w.width * compactX).toFixed(2)),
  })),
  furniture: modernApartment.furniture.map((f) => ({
    ...f,
    bounds: {
      x: Number((f.bounds.x * compactX).toFixed(2)),
      y: Number((f.bounds.y * compactY).toFixed(2)),
      width: Number((f.bounds.width * compactX).toFixed(2)),
      height: Number((f.bounds.height * compactY).toFixed(2)),
    },
  })),
}

export interface DemoPlanMeta {
  id: string;
  category: 'Residential' | 'Commercial' | 'Hospitality & Civic';
  complexity: 'Compact' | 'Standard' | 'Complex';
}

function makeScaledPlan(
  id: string,
  name: string,
  scaleX: number,
  scaleY: number,
  roomLabels: Record<string, { name: string; type: SceneGraph['rooms'][number]['type'] }>
): SceneGraph {
  const bw = Number((12 * scaleX).toFixed(1))
  const bh = Number((9 * scaleY).toFixed(1))
  return {
    id,
    name,
    source: 'demo',
    building: { width: bw, height: bh },
    rooms: modernApartment.rooms.map((r, i) => {
      const ov = roomLabels[r.id]
      return {
        ...r,
        type: ov ? ov.type : r.type,
        name: ov ? ov.name : r.name,
        bounds: {
          x: Number((r.bounds.x * scaleX).toFixed(2)),
          y: Number((r.bounds.y * scaleY).toFixed(2)),
          width: Number((r.bounds.width * scaleX).toFixed(2)),
          height: Number((r.bounds.height * scaleY).toFixed(2)),
        },
        confidence: Number((0.95 - (i % 5) * 0.015).toFixed(2)),
      }
    }),
    doors: modernApartment.doors.map((d) => ({
      ...d,
      position: { x: Number((d.position.x * scaleX).toFixed(2)), y: Number((d.position.y * scaleY).toFixed(2)) },
      width: Number((d.width * scaleX).toFixed(2)),
    })),
    windows: modernApartment.windows.map((w) => ({
      ...w,
      position: { x: Number((w.position.x * scaleX).toFixed(2)), y: Number((w.position.y * scaleY).toFixed(2)) },
      width: Number((w.width * scaleX).toFixed(2)),
    })),
    furniture: modernApartment.furniture.map((f) => ({
      ...f,
      bounds: {
        x: Number((f.bounds.x * scaleX).toFixed(2)),
        y: Number((f.bounds.y * scaleY).toFixed(2)),
        width: Number((f.bounds.width * scaleX).toFixed(2)),
        height: Number((f.bounds.height * scaleY).toFixed(2)),
      },
    })),
  }
}

export const DEMO_PLAN_META: Record<string, DemoPlanMeta> = {
  'modern-apartment': { id: 'modern-apartment', category: 'Residential', complexity: 'Standard' },
  'compact-home': { id: 'compact-home', category: 'Residential', complexity: 'Compact' },
  'studio-apartment': { id: 'studio-apartment', category: 'Residential', complexity: 'Compact' },
  'compact-1bhk': { id: 'compact-1bhk', category: 'Residential', complexity: 'Compact' },
  'standard-1bhk': { id: 'standard-1bhk', category: 'Residential', complexity: 'Standard' },
  'spacious-2bhk': { id: 'spacious-2bhk', category: 'Residential', complexity: 'Complex' },
  'compact-3bhk': { id: 'compact-3bhk', category: 'Residential', complexity: 'Standard' },
  'standard-3bhk': { id: 'standard-3bhk', category: 'Residential', complexity: 'Complex' },
  'luxury-apartment': { id: 'luxury-apartment', category: 'Residential', complexity: 'Complex' },
  'accessible-apartment': { id: 'accessible-apartment', category: 'Residential', complexity: 'Standard' },
  'small-bungalow': { id: 'small-bungalow', category: 'Residential', complexity: 'Standard' },
  'two-bedroom-house': { id: 'two-bedroom-house', category: 'Residential', complexity: 'Standard' },
  'courtyard-house': { id: 'courtyard-house', category: 'Residential', complexity: 'Complex' },
  'duplex-ground': { id: 'duplex-ground', category: 'Residential', complexity: 'Complex' },
  'duplex-upper': { id: 'duplex-upper', category: 'Residential', complexity: 'Complex' },
  'home-office': { id: 'home-office', category: 'Commercial', complexity: 'Compact' },
  'small-commercial-office': { id: 'small-commercial-office', category: 'Commercial', complexity: 'Standard' },
  'open-plan-office': { id: 'open-plan-office', category: 'Commercial', complexity: 'Complex' },
  'classroom': { id: 'classroom', category: 'Hospitality & Civic', complexity: 'Standard' },
  'library': { id: 'library', category: 'Hospitality & Civic', complexity: 'Complex' },
  'retail-store': { id: 'retail-store', category: 'Commercial', complexity: 'Standard' },
  'cafe-layout': { id: 'cafe-layout', category: 'Hospitality & Civic', complexity: 'Standard' },
  'clinic-reception': { id: 'clinic-reception', category: 'Hospitality & Civic', complexity: 'Standard' },
  'hotel-room': { id: 'hotel-room', category: 'Hospitality & Civic', complexity: 'Compact' },
  'mixed-use-workspace': { id: 'mixed-use-workspace', category: 'Commercial', complexity: 'Complex' },
}

export const demos: SceneGraph[] = [
  modernApartment,
  compactHome,
  makeScaledPlan('studio-apartment', 'Studio Apartment', 0.68, 0.72, { 'bedroom-1': { name: 'Sleeping Alcove', type: 'bedroom' }, 'bedroom-2': { name: 'Study Nook', type: 'living' } }),
  makeScaledPlan('compact-1bhk', 'Compact 1 BHK', 0.76, 0.78, { 'bedroom-2': { name: 'Dining / Study', type: 'living' } }),
  makeScaledPlan('standard-1bhk', 'Standard 1 BHK', 0.85, 0.85, { 'bedroom-2': { name: 'Utility / Dining', type: 'living' } }),
  makeScaledPlan('spacious-2bhk', 'Spacious 2 BHK', 1.15, 1.1, {}),
  makeScaledPlan('compact-3bhk', 'Compact 3 BHK', 1.05, 1.0, { hall: { name: 'Bedroom 3', type: 'bedroom' } }),
  makeScaledPlan('standard-3bhk', 'Standard 3 BHK', 1.22, 1.15, { hall: { name: 'Guest Bedroom', type: 'bedroom' } }),
  makeScaledPlan('luxury-apartment', 'Luxury Penthouse Suite', 1.38, 1.25, { 'bedroom-2': { name: 'Master Lounge', type: 'living' } }),
  makeScaledPlan('accessible-apartment', 'Accessible Universal Unit', 1.12, 1.05, { hall: { name: 'Wide Turning Corridor', type: 'hallway' } }),
  makeScaledPlan('small-bungalow', 'Small Single-Storey Bungalow', 1.08, 0.98, { hall: { name: 'Veranda Entry', type: 'hallway' } }),
  makeScaledPlan('two-bedroom-house', 'Two-Bedroom Detached House', 1.1, 1.02, {}),
  makeScaledPlan('courtyard-house', 'Central Courtyard House', 1.25, 1.18, { living: { name: 'Open Courtyard Lounge', type: 'living' } }),
  makeScaledPlan('duplex-ground', 'Duplex Ground Floor', 1.18, 1.1, { 'bedroom-1': { name: 'Guest Suite', type: 'bedroom' }, 'bedroom-2': { name: 'Dining Room', type: 'living' } }),
  makeScaledPlan('duplex-upper', 'Duplex Upper Floor', 1.18, 1.1, { kitchen: { name: 'Family Den', type: 'living' }, hall: { name: 'Stair Landing', type: 'hallway' } }),
  makeScaledPlan('home-office', 'Home Office Studio', 0.74, 0.76, { living: { name: 'Workstation Zone', type: 'living' }, 'bedroom-1': { name: 'Archive Room', type: 'bedroom' }, 'bedroom-2': { name: 'Call Booth', type: 'living' } }),
  makeScaledPlan('small-commercial-office', 'Small Commercial Office', 1.1, 0.95, { living: { name: 'Bullpen Desks', type: 'living' }, kitchen: { name: 'Break Pantry', type: 'kitchen' }, 'bedroom-1': { name: 'Meeting Room A', type: 'living' }, 'bedroom-2': { name: 'Manager Cabin', type: 'living' } }),
  makeScaledPlan('open-plan-office', 'Open-Plan Collaborative Office', 1.4, 1.2, { living: { name: 'Collaborative Floor', type: 'living' }, 'bedroom-1': { name: 'Boardroom', type: 'living' }, 'bedroom-2': { name: 'Focus Pods', type: 'living' } }),
  makeScaledPlan('classroom', 'Academic Classroom Layout', 1.0, 0.9, { living: { name: 'Lecture Seating', type: 'living' }, kitchen: { name: 'AV Prep Room', type: 'hallway' }, 'bedroom-1': { name: 'Lab Storage', type: 'hallway' }, 'bedroom-2': { name: 'Group Study', type: 'living' } }),
  makeScaledPlan('library', 'Community Reading Library', 1.3, 1.15, { living: { name: 'Main Reading Hall', type: 'living' }, kitchen: { name: 'Catalog Desk', type: 'hallway' }, 'bedroom-1': { name: 'Quiet Stacks', type: 'living' }, 'bedroom-2': { name: 'Periodicals', type: 'living' } }),
  makeScaledPlan('retail-store', 'Boutique Retail Storefront', 1.05, 0.92, { living: { name: 'Display Floor', type: 'living' }, kitchen: { name: 'Stockroom', type: 'hallway' }, 'bedroom-1': { name: 'Fitting Zone', type: 'hallway' }, 'bedroom-2': { name: 'Checkout Counter', type: 'living' } }),
  makeScaledPlan('cafe-layout', 'Artisan Cafe Floor Plan', 1.02, 0.88, { living: { name: 'Seating Area', type: 'living' }, kitchen: { name: 'Espresso Bar & Kitchen', type: 'kitchen' }, 'bedroom-1': { name: 'Dry Storage', type: 'hallway' }, 'bedroom-2': { name: 'Patio Lounge', type: 'living' } }),
  makeScaledPlan('clinic-reception', 'Outpatient Clinic Reception', 1.15, 1.0, { living: { name: 'Waiting Lobby', type: 'living' }, kitchen: { name: 'Triage Station', type: 'hallway' }, 'bedroom-1': { name: 'Consult Room 1', type: 'bedroom' }, 'bedroom-2': { name: 'Consult Room 2', type: 'bedroom' } }),
  makeScaledPlan('hotel-room', 'Hospitality Suite Layout', 0.72, 0.7, { living: { name: 'Lounge & Desk', type: 'living' }, 'bedroom-1': { name: 'King Sleeping Zone', type: 'bedroom' }, 'bedroom-2': { name: 'Luggage Wardrobe', type: 'hallway' } }),
  makeScaledPlan('mixed-use-workspace', 'Mixed-Use Live/Work Loft', 1.28, 1.12, { living: { name: 'Studio Atelier', type: 'living' }, 'bedroom-1': { name: 'Private Loft', type: 'bedroom' }, 'bedroom-2': { name: 'Client Showroom', type: 'living' } }),
]
