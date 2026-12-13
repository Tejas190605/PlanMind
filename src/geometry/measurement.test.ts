import { expect, test } from 'vitest'
import { distanceLabel } from './measurement'

test('reports Euclidean distances in metric and imperial units',()=>{
  const a={x:3,y:1}, b={x:6,y:5}
  expect(distanceLabel(a,b)).toBe('5.00 m')
  expect(distanceLabel(a,b,true)).toBe('16.40 ft')
})
