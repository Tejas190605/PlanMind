import { z } from 'zod'
import { sceneGraphSchema } from '../types/sceneGraph'

const savedSchema=z.object({version:z.literal(1),scene:sceneGraphSchema,finish:z.string().regex(/^#[\da-f]{6}$/i)})
export type SavedProject=z.infer<typeof savedSchema>
const key='planmind.projects.v1'

export function readProjects():SavedProject[]{
  try {
    const data:unknown=JSON.parse(localStorage.getItem(key)??'[]')
    if(!Array.isArray(data)) return []
    return data.flatMap(entry=>{const result=savedSchema.safeParse(entry);return result.success?[result.data]:[]})
  } catch { return [] }
}

export function writeProjects(projects:SavedProject[]){
  localStorage.setItem(key,JSON.stringify(z.array(savedSchema).parse(projects)))
}
