import { useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import { createPortal } from 'react-dom'
import { Plan2D } from './Plan2D'
import { distanceLabel, type PlanPoint } from '../geometry/measurement'

export function MeasuredPlan({
  showSvgExport = true,
  ...props
}: ComponentProps<typeof Plan2D> & { showSvgExport?: boolean }) {
  const [active, setActive] = useState(false)
  const [points, setPoints] = useState<PlanPoint[]>([])
  const [imperial, setImperial] = useState(false)
  const [blueprint, setBlueprint] = useState(false)
  const [drawing, setDrawing] = useState<SVGSVGElement | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [a, b] = points
  const result = a && b ? distanceLabel(a, b, imperial) : ''

  const exportSvg = () => {
    const svg = wrapRef.current?.querySelector('svg.plan')
    if (!svg) return
    const serializer = new XMLSerializer()
    const source = serializer.serializeToString(svg)
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${props.scene.id || 'plan'}-drawing.svg`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div
      ref={wrapRef}
      className="measured-plan"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setActive(false)
          setPoints([])
        }
      }}
      onClickCapture={(event) => {
        if (!active || !(event.target instanceof SVGElement)) return
        const svg = event.target.closest('svg.plan') as SVGSVGElement | null
        const transform = svg?.getScreenCTM()
        if (!svg || !transform) return
        const raw = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse())
        const point = { x: Math.round(raw.x * 20) / 20, y: Math.round(raw.y * 20) / 20 }
        if (point.x < 0 || point.y < 0 || point.x > props.scene.building.width || point.y > props.scene.building.height) return
        event.stopPropagation()
        setDrawing(svg)
        setPoints((previous) => (previous.length === 1 ? [previous[0], point] : [point]))
      }}
    >
      <div className="model-tools">
        <button type="button" aria-pressed={active} onClick={() => { setActive(!active); setPoints([]) }}>
          {active ? 'Measuring…' : 'Measure'}
        </button>
        <label>
          Units
          <select aria-label="Measurement units" value={imperial ? 'ft' : 'm'} onChange={(event) => setImperial(event.target.value === 'ft')}>
            <option value="m">Meters (m)</option>
            <option value="ft">Feet (ft)</option>
          </select>
        </label>
        <label className="tool-toggle">
          <input type="checkbox" checked={blueprint} onChange={(e) => setBlueprint(e.target.checked)} /> Blueprint
        </label>
        {showSvgExport && (
          <button type="button" onClick={exportSvg}>
            Export SVG
          </button>
        )}
        {points.length > 0 && (
          <button type="button" onClick={() => setPoints([])}>
            Clear
          </button>
        )}
        <output className="measure-output" aria-live="polite">
          {result || (active ? (a ? 'Click end point on plan' : 'Click start point on plan') : '')}
        </output>
      </div>
      <Plan2D {...props} blueprint={blueprint} imperial={imperial} />
      {drawing &&
        a &&
        createPortal(
          <g pointerEvents="none" fill="#b76e52" aria-hidden="true">
            <circle cx={a.x} cy={a.y} r=".11" />
            {b && (
              <>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#b76e52" strokeWidth=".06" />
                <circle cx={b.x} cy={b.y} r=".11" />
                <text
                  x={(a.x + b.x) / 2}
                  y={(a.y + b.y) / 2 - 0.16}
                  fontSize=".32"
                  fontWeight="600"
                  textAnchor="middle"
                  stroke="#fcfaf6"
                  strokeWidth=".08"
                  paintOrder="stroke"
                >
                  {result}
                </text>
              </>
            )}
          </g>,
          drawing,
        )}
    </div>
  )
}
