import { useEffect, useState } from 'react'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { useThree } from '@react-three/fiber'
import type { Room } from '../types/sceneGraph'
import { getRoomMaterial } from '../data/materials'
import { paintMaterialTexture } from '../data/materialTextures'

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
