import type { SceneGraph } from '../types/sceneGraph'
import { metrics } from '../intelligence/metrics'
import { validateScene } from '../geometry/guardian'

export function ScreeningReport({scene}:{scene:SceneGraph}){
  const summary=metrics(scene), checks=validateScene(scene)
  return <article className="screening-report">
    <p className="v2-kicker">PlanMind · Architectural screening</p>
    <h2>{scene.name}</h2><p>{new Date().toLocaleDateString()} · {scene.source==='demo'?'Synthetic project':'AI interpreted plan'}</p>
    <svg className="report-plan" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={`${scene.name} presentation plan`} viewBox={`-1 -1.6 ${scene.building.width+2} ${scene.building.height+3}`}>
      <rect x="-1" y="-1.6" width={scene.building.width+2} height={scene.building.height+3} fill="#fbf6ec"/>
      <text x="0" y="-.65" fontSize=".38" fill="#292922">{scene.name}</text>
      {scene.rooms.map(r=><g key={r.id}><rect {...r.bounds} fill="#e7d8be" stroke="#34382c" strokeWidth=".07"/><text x={r.bounds.x+r.bounds.width/2} y={r.bounds.y+r.bounds.height/2} textAnchor="middle" fontSize={Math.min(.27,r.bounds.width/Math.max(r.name.length*.7,1))} fill="#292922">{r.name}</text></g>)}
      {scene.windows.map(w=><line key={w.id} x1={w.position.x-w.width/2} x2={w.position.x+w.width/2} y1={w.position.y} y2={w.position.y} stroke="#426b87" strokeWidth=".12"/>)}
      <text x={scene.building.width/2} y={scene.building.height+.65} textAnchor="middle" fontSize=".29" fill="#292922">{scene.building.width} × {scene.building.height} m footprint</text>
    </svg>
    <table><caption>Room dimensions and allocation</caption><thead><tr><th scope="col">Room</th><th scope="col">Dimensions</th><th scope="col">Area</th></tr></thead><tbody>{scene.rooms.map(r=><tr key={r.id}><th scope="row">{r.name}</th><td>{r.bounds.width} × {r.bounds.height} m</td><td>{(r.bounds.width*r.bounds.height).toFixed(2)} m²</td></tr>)}</tbody></table>
    <h3>Spatial estimates</h3><p>{summary.total.toFixed(2)} m² modeled room area · estimated light {summary.averageLight}/100 · ventilation {summary.ventilation.toLowerCase()}.</p>
    <h3>Geometry Guardian</h3><p>{checks.errors.length} errors and {checks.warnings.length} warnings.</p>
    {[...checks.errors,...checks.warnings].length>0&&<ul>{[...checks.errors,...checks.warnings].map((message,i)=><li key={i}>{message}</li>)}</ul>}
    <h3>Methodology and assumptions</h3><p>Calculated from rectangular room bounds and modeled openings. Estimates depend on plan accuracy and do not establish structural safety, code compliance or actual daylight performance.</p>
    <div className="v2-toolbar report-controls"><button onClick={()=>window.print()}>Print / Save as PDF</button><button onClick={event=>{
      const svg=event.currentTarget.closest('article')?.querySelector('svg')
      if(!svg)return
      const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}))
      const link=document.createElement('a')
      link.href=url
      link.download='planmind-floor-plan.svg'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(url),1000)
    }}>Download plan SVG</button></div>
  </article>
}
