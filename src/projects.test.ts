import { expect, test } from 'vitest'
import { featuredProjects, projects } from './data/projects'
import { validateScene } from './geometry/guardian'
import { wallSegments } from './geometry/walls'
import { sceneGraphSchema } from './types/sceneGraph'

test('the six guest projects have distinct valid geometry', () => {
  expect(new Set(featuredProjects.map(scene=>JSON.stringify(scene.rooms.map(room=>room.bounds)))).size).toBe(6)
  expect(new Set(projects.map(scene=>scene.id)).size).toBe(31)
  for (const scene of projects) {
    expect(sceneGraphSchema.safeParse(scene).success).toBe(true)
    expect(validateScene(scene).errors).toEqual([])
  }
})

test('modeled doors interrupt the shared wall', () => {
  const scene=projects[0], door=scene.doors[0]
  expect(wallSegments(scene).some(segment => !segment.vertical && segment.at===door.position.y && Math.abs(segment.center-door.position.x)<segment.length/2)).toBe(false)
})
