import { useState } from 'react'
import type { ComponentProps } from 'react'
import { createPortal } from 'react-dom'
import { Plan2D } from './Plan2D'
import { distanceLabel, type PlanPoint } from '../geometry/measurement'

export function MeasuredPlan(props: ComponentProps<typeof Plan2D>) {
  const [active,setActive]=useState(false)
  const [points,setPoints]=useState<PlanPoint[]>([])
  const [imperial,setImperial]=useState(false)
  const [drawing,setDrawing]=useState<SVGSVGElement|null>(null)
  const [a,b]=points
  const result=a&&b?distanceLabel(a,b,imperial):''
  return <div onKeyDown={event=>{if(event.key==='Escape'){setActive(false);setPoints([])}}}
    onClickCapture={event=>{
      if(!active || !(event.target instanceof SVGElement))return
      const svg=event.target.closest('svg.plan') as SVGSVGElement|null
      const transform=svg?.getScreenCTM()
      if(!svg||!transform)return
      const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(transform.inverse())
      if(point.x<0||point.y<0||point.x>props.scene.building.width||point.y>props.scene.building.height)return
      event.stopPropagation()
      setDrawing(svg)
      setPoints(previous=>previous.length===1?[previous[0],point]:[point])
    }}>
    <div className="model-tools"><button aria-pressed={active} onClick={()=>{setActive(!active);setPoints([])}}>Measure</button>
      <label>Measurement units <select value={imperial?'ft':'m'} onChange={event=>setImperial(event.target.value==='ft')}><option value="m">Meters</option><option value="ft">Feet</option></select></label>
      {points.length>0&&<button onClick={()=>setPoints([])}>Clear measurement</button>}
      <output aria-live="polite">{result||(active?(a?'Choose an end point':'Choose a start point'):'')}</output>
    </div>
    <Plan2D {...props}/>
    {drawing&&a&&createPortal(<g pointerEvents="none" fill="#713a24" aria-hidden="true">
      <circle cx={a.x} cy={a.y} r=".09"/>
      {b&&<><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#713a24" strokeWidth=".055"/><circle cx={b.x} cy={b.y} r=".09"/><text x={(a.x+b.x)/2} y={(a.y+b.y)/2-.14} fontSize=".3" textAnchor="middle" stroke="#fff8ec" strokeWidth=".06" paintOrder="stroke">{result}</text></>}
    </g>,drawing)}
  </div>
}
