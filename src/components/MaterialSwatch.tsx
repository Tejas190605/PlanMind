import { useEffect, useRef } from 'react'
import type { ArchitecturalMaterial } from '../data/materials'
import { paintMaterialTexture } from '../data/materialTextures'

export function MaterialSwatch({
  material,
  size = 120,
  className = '',
}: {
  material: ArchitecturalMaterial
  size?: number
  className?: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    paintMaterialTexture(ctx, size, material)
  }, [material, size])

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className={className}
      aria-label={`${material.name} texture sample`}
      style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
    />
  )
}
