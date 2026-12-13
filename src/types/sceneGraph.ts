import { z } from 'zod'

export const pointSchema = z.object({ x: z.number().finite(), y: z.number().finite() })
export const boundsSchema = z.object({ x: z.number().finite(), y: z.number().finite(), width: z.number().positive(), height: z.number().positive() })
export const roomSchema = z.object({ id: z.string().min(1), type: z.enum(['living','bedroom','kitchen','bathroom','dining','hallway','study','utility']), name: z.string(), bounds: boundsSchema, confidence: z.number().min(0).max(1).default(.8), metadata: z.object({}).passthrough().optional() })
export const openingSchema = z.object({ id: z.string().min(1), type: z.enum(['door','window']), position: pointSchema, width: z.number().positive(), roomIds: z.array(z.string()).min(1), exterior: z.boolean().default(false) })
export const furnitureSchema = z.object({ id: z.string(), type: z.string(), roomId: z.string(), bounds: boundsSchema })
export const sceneGraphSchema = z.object({ id: z.string(), name: z.string(), building: z.object({ width: z.number().positive(), height: z.number().positive() }), rooms: z.array(roomSchema).min(1), doors: z.array(openingSchema), windows: z.array(openingSchema), furniture: z.array(furnitureSchema).default([]), source: z.enum(['demo','ai']).default('demo') })
export type Point = z.infer<typeof pointSchema>
export type Bounds = z.infer<typeof boundsSchema>
export type Room = z.infer<typeof roomSchema>
export type Opening = z.infer<typeof openingSchema>
export type Furniture = z.infer<typeof furnitureSchema>
export type SceneGraph = z.infer<typeof sceneGraphSchema>
