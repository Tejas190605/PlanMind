import { useEffect, useState } from 'react'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { useThree } from '@react-three/fiber'
import type { Room } from '../types/sceneGraph'
import { getRoomMaterial, type ArchitecturalMaterial } from '../data/materials'

export function paintMaterialTexture(
  ctx: CanvasRenderingContext2D,
  size: number,
  mat: ArchitecturalMaterial,
) {
  ctx.fillStyle = mat.hex
  ctx.fillRect(0, 0, size, size)

  let seed = mat.id.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 73)
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)

  if (mat.category === 'wood') {
    const planks = 6
    const plankH = size / planks
    for (let p = 0; p < planks; p++) {
      const y0 = p * plankH
      ctx.fillStyle = p % 2 === 0 ? 'rgba(255,248,235,0.06)' : 'rgba(23,29,26,0.05)'
      ctx.fillRect(0, y0, size, plankH)
      for (let g = 0; g < 18; g++) {
        const y = y0 + rand() * plankH
        ctx.strokeStyle = g % 2 === 0 ? 'rgba(45,30,18,0.14)' : 'rgba(255,246,225,0.12)'
        ctx.lineWidth = 0.8 + rand() * 1.1
        ctx.beginPath()
        ctx.moveTo(0, y)
        const amp = (rand() - 0.5) * 5
        ctx.bezierCurveTo(size * 0.33, y + amp, size * 0.66, y - amp, size, y)
        ctx.stroke()
      }
      ctx.fillStyle = 'rgba(28,20,14,0.28)'
      ctx.fillRect(0, y0, size, 1.4)
      const jointX = ((p * 0.37 + 0.2) % 1) * size
      ctx.fillRect(jointX, y0, 1.4, plankH)
    }
  } else if (mat.category === 'stone') {
    // Mineral veining or subtle clouding
    for (let i = 0; i < 40; i++) {
      const x = rand() * size
      const y = rand() * size
      const r = 12 + rand() * 44
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r)
      grad.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(23,29,26,0.07)')
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, size, size)
    }
    for (let v = 0; v < 14; v++) {
      const y = rand() * size
      ctx.strokeStyle = v % 3 === 0 ? 'rgba(255,255,255,0.32)' : 'rgba(60,55,48,0.18)'
      ctx.lineWidth = 0.7 + rand() * 1.4
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.bezierCurveTo(size * 0.3, y + (rand() - 0.5) * 28, size * 0.7, y + (rand() - 0.5) * 28, size, y + (rand() - 0.5) * 18)
      ctx.stroke()
    }
    if (mat.id === 'french-limestone' || mat.id === 'slate-stone') {
      ctx.strokeStyle = 'rgba(23,29,26,0.16)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(1, 1, size - 2, size - 2)
      ctx.beginPath()
      ctx.moveTo(0, size / 2)
      ctx.lineTo(size, size / 2)
      ctx.stroke()
    }
  } else if (mat.category === 'terrazzo') {
    const chips = ['#b76e52', '#f4f0e8', '#30473d', '#765744', '#ccbda7', '#171d1a']
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = chips[Math.floor(rand() * chips.length)]
      const x = rand() * size
      const y = rand() * size
      const s = 2 + rand() * 6.5
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + s, y + rand() * s * 0.6)
      ctx.lineTo(x + rand() * s * 0.5, y + s)
      ctx.closePath()
      ctx.fill()
    }
  } else if (mat.category === 'ceramic') {
    const grid = 4
    const step = size / grid
    for (let gx = 0; gx < grid; gx++) {
      for (let gy = 0; gy < grid; gy++) {
        ctx.fillStyle = (gx + gy) % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(23,29,26,0.04)'
        ctx.fillRect(gx * step, gy * step, step, step)
      }
    }
    ctx.fillStyle = 'rgba(244,240,232,0.55)'
    for (let i = 0; i < grid; i++) {
      ctx.fillRect(0, i * step, size, 2)
      ctx.fillRect(i * step, 0, 2, size)
    }
  } else if (mat.category === 'fabric') {
    for (let y = 0; y < size; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(23,29,26,0.07)'
      ctx.fillRect(0, y, size, 2)
    }
    for (let x = 0; x < size; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(23,29,26,0.06)'
      ctx.fillRect(x, 0, 2, size)
    }
  } else {
    // Plaster clouding
    for (let i = 0; i < 65; i++) {
      const x = rand() * size
      const y = rand() * size
      const r = 10 + rand() * 34
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r)
      grad.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(118,87,68,0.08)')
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, size, size)
    }
  }
}

export function FloorFinish({
  room,
  selected,
  fallbackMaterialId = 'natural-oak',
  overrideColor,
}: {
  room: Room
  selected: boolean
  fallbackMaterialId?: string
  overrideColor?: string
}) {
  const mat = getRoomMaterial(room, fallbackMaterialId)
  const { width, height } = room.bounds
  const [map, setMap] = useState<CanvasTexture | null>(null)
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (overrideColor) {
      ctx.fillStyle = overrideColor
      ctx.fillRect(0, 0, 256, 256)
    } else {
      paintMaterialTexture(ctx, 256, mat)
    }
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.wrapS = texture.wrapT = RepeatWrapping
    texture.repeat.set(Math.max(1, width * 0.65), Math.max(1, height * 0.65))
    setMap(texture)
    return () => texture.dispose()
  }, [mat, width, height, overrideColor])

  useEffect(() => {
    invalidate()
  }, [map, invalidate])

  return (
    <meshStandardMaterial
      key={map ? `${mat.id}-tex` : 'plain'}
      map={map}
      color={map ? '#ffffff' : mat.hex}
      roughness={mat.roughness}
      metalness={mat.metalness}
      emissive={selected ? '#b76e52' : '#000000'}
      emissiveIntensity={selected ? 0.22 : 0}
    />
  )
}
