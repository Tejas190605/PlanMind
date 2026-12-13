import { lazy, Suspense, useState } from 'react'
import { projects } from './data/projects'
import type { SceneGraph } from './types/sceneGraph'
import { Plan2D } from './components/Plan2D'
import { Chat } from './components/Chat'
import { metrics, dna } from './intelligence/metrics'
import { validateScene } from './geometry/guardian'
import { wallSegments } from './geometry/walls'
import { analyzePlan } from './ai/planAnalyzer'
import './studio.css'

const Model = lazy(() => import('./components/Plan3D').then(m => ({ default: m.Plan3D })))
const descriptions = ['A central gallery separates gathering spaces from private rooms.', 'A compact home organized around one adaptable living space.', 'A four-room plan with a broad coastal-facing living zone.', 'Three bedrooms open to a shared circulation spine.', 'A flexible work floor with meeting and arrival spaces.', 'A single-floor layout organized around a generous hall.']

function Drawing({ scene, mode = 'axon' }: { scene: SceneGraph; mode?: 'axon' | 'plan' }) {
  const project = (x: number, y: number, z = 0) => mode === 'plan' ? [x, y] : [(x - y) * .88, (x + y) * .4 - z]
  const polygon = (points: number[][]) => points.map(([x,y,z]) => project(x,y,z).join(',')).join(' ')
  const { width: w, height: h } = scene.building
  const floors = ['#d9b98d','#e4cfc0','#ced1ab','#bfa78d','#dec8a5','#c9cfc1']
  return <svg className="studio-drawing" role="img" aria-label={`${scene.name} ${mode === 'axon' ? 'cutaway' : 'floor plan'}`} viewBox={mode === 'axon' ? `${-h*.88-1.2} -3 ${(w+h)*.88+2.4} ${(w+h)*.4+4}` : `-1 -1 ${w+2} ${h+2}`}>
    {scene.rooms.map(({id,bounds:b},i) => <polygon key={id} points={polygon([[b.x,b.y],[b.x+b.width,b.y],[b.x+b.width,b.y+b.height],[b.x,b.y+b.height]])} fill={floors[i%floors.length]} stroke="#524940" strokeWidth=".08"/>)}
    {scene.furniture.map(({id,bounds:b}) => <polygon key={id} points={polygon([[b.x,b.y,.22],[b.x+b.width,b.y,.22],[b.x+b.width,b.y+b.height,.22],[b.x,b.y+b.height,.22]])} fill="#756c58" stroke="#f4ebdc" strokeWidth=".08"/>)}
    {mode === 'axon' && wallSegments(scene).sort((a,b)=>a.at+a.center-b.at-b.center).map(({vertical,at,center,length},i) => {
      const start=center-length/2, end=center+length/2
      const [x,y,a,b]=vertical?[at,start,at,end]:[start,at,end,at]
      const top=at===0?1.25:.55
      return <polygon key={i} points={polygon([[x,y],[a,b],[a,b,top],[x,y,top]])} fill={vertical?'#c5b597':'#f7e9d6'} stroke="#6a5a47" strokeWidth=".07"/>
    })}
  </svg>
}

function Gallery() {
  const [query,setQuery] = useState('')
  return <section className="v2-gallery"><p className="v2-kicker">Synthetic project collection</p><h2>Six ways to inhabit a plan.</h2><label>Search projects <input value={query} onChange={e=>setQuery(e.target.value)} /></label><div className="v2-projects">{projects.map((scene,i)=>({scene,i})).filter(({scene})=>scene.name.toLowerCase().includes(query.toLowerCase())).map(({scene,i})=><a key={scene.id} href={`/studio/${scene.id}`}><Drawing scene={scene}/><span className="v2-kicker">{scene.rooms.length} spaces · {metrics(scene).total.toFixed(0)} m²</span><h3>{scene.name} ↗</h3><p>{descriptions[i]}</p></a>)}</div>{!projects.some(scene=>scene.name.toLowerCase().includes(query.toLowerCase())) && <p>No projects match your search.</p>}</section>
}

function Studio({scene}: {scene:SceneGraph}) {
  const [selected,select] = useState(scene.rooms[0]?.id)
  const [view,setView] = useState('Plan')
  const [finish,setFinish] = useState('#cbb08e')
  const room = scene.rooms.find(r=>r.id===selected)
  const checks = validateScene(scene), summary = metrics(scene)
  return <section className="v2-studio"><p className="v2-kicker">{scene.source === 'demo' ? 'Synthetic architectural concept' : 'AI interpretation · approximate'}</p><h1>{scene.name}</h1><div className="v2-toolbar" aria-label="Viewport controls">{['Plan','Model','Split'].map(mode=><button key={mode} aria-pressed={view===mode} onClick={()=>setView(mode)}>{mode}</button>)}<label>Floor finish <select value={finish} onChange={e=>setFinish(e.target.value)}><option value="#cbb08e">Oak</option><option value="#805d45">Walnut</option><option value="#ddd8ce">Limestone</option></select></label></div>
    <div className="v2-workbench"><details open><summary>Spaces</summary>{scene.rooms.map(r=><button key={r.id} aria-pressed={selected===r.id} onClick={()=>select(r.id)}>{r.name}</button>)}</details><div className={`v2-viewport ${view==='Split'?'v2-split':''}`}>{view!=='Model' && <Plan2D scene={scene} selected={selected} onSelect={select}/ >}{view!=='Plan' && <Suspense fallback={<p role="status">Preparing model…</p>}><Model scene={scene} selected={selected} onSelect={select} finish={finish}/></Suspense>}</div><aside><p className="v2-kicker">Room inspector</p><h2>{room?.name ?? 'Select a room'}</h2>{room&&<p>{room.bounds.width} × {room.bounds.height} m<br/>{(room.bounds.width*room.bounds.height).toFixed(1)} m²</p>}<hr/><h3>Geometry Guardian</h3><p>{checks.score}/100 · {checks.errors.length} errors · {checks.warnings.length} warnings</p>{[...checks.errors,...checks.warnings].map((message,i)=><p key={i}>{message}</p>)}</aside></div>
    <div className="v2-insights"><div><p className="v2-kicker">Spatial estimates</p><h2>{summary.total.toFixed(1)} m²</h2><p>Modeled room area</p><dl><dt>Natural light</dt><dd>{summary.averageLight}/100</dd><dt>Ventilation</dt><dd>{summary.ventilation}</dd><dt>Accessibility screening</dt><dd>{summary.accessibility}</dd></dl></div><div><p className="v2-kicker">Design DNA</p><h2>{dna(scene).archetype}</h2>{Object.entries(dna(scene).values).map(([label,value])=><p className="v2-score" key={label}>{label}<meter min={0} max={100} value={value}/><span>{value}</span></p>)}</div><div><p className="v2-kicker">PlanChat</p><h2>Ask about this plan</h2><Chat scene={scene}/></div></div>
  </section>
}

function Analyze() {
  const [file,setFile] = useState<File>()
  const [scene,setScene] = useState<SceneGraph>()
  const [message,setMessage] = useState('')
  const [busy,setBusy] = useState(false)
  return <section className="v2-studio"><p className="v2-kicker">Floor plan intake</p><h1>Analyze a drawing.</h1><p>PNG and JPEG drawings are sent to Gemini for interpretation when analysis is available.</p><form onSubmit={async e=>{e.preventDefault(); if(!file)return; setBusy(true); setMessage('Analyzing drawing…'); setScene(undefined); try {const result=await analyzePlan(file); if(result.mode==='ai' && result.scene.rooms.length && validateScene(result.scene).valid) {setScene(result.scene);setMessage('Analysis complete.')} else setMessage(result.notice ?? 'The generated plan needs geometry corrections before it can be displayed.')} catch(error) {setMessage(error instanceof Error?error.message:'Analysis failed.')} finally {setBusy(false)}}}><label>Floor plan <input type="file" accept="image/png,image/jpeg" onChange={e=>setFile(e.target.files?.[0])}/></label><button disabled={!file||busy}>Analyze floor plan</button></form><p role="status">{message}</p><a href="/studio/courtyard">Open a synthetic guest project ↗</a>{scene&&<Studio key={scene.id} scene={scene}/>}</section>
}

export default function StudioApp() {
  const [mode,setMode] = useState<'plan'|'axon'>('axon')
  const [,page,id] = location.pathname.split('/')
  const scene = projects.find(p=>p.id===id)
  return <div className="v2"><header><a className="v2-brand" href="/"><img src="/planmind.svg" alt=""/>PLANMIND.</a><nav aria-label="Main navigation"><a href="/projects">Projects</a><a href="/case-study">Case study</a><a href="/analyze">Analyze</a></nav></header><main>
  {!page ? <><section className="v2-hero"><div><p className="v2-kicker">Spatial Intelligence Studio</p><h1>See beyond<br/>the floor plan.</h1><p>Explore architectural drawings as interactive spaces. Inspect rooms, compare spatial qualities and understand what the geometry tells you.</p><a className="v2-cta" href="/studio/courtyard">Explore interactive demo ↗</a><a className="v2-secondary" href="/analyze">Analyze your floor plan</a></div><figure><Drawing scene={projects[0]} mode={mode}/><figcaption><span>Courtyard Residence · synthetic concept</span><div><button aria-pressed={mode==='plan'} onClick={()=>setMode('plan')}>Plan</button><button aria-pressed={mode==='axon'} onClick={()=>setMode('axon')}>Cutaway</button></div></figcaption></figure></section><Gallery/></> :
  page==='projects' ? <Gallery/> : page==='studio' && scene ? <Studio scene={scene}/> : page==='analyze' ? <Analyze/> : page==='case-study' || page==='methodology' ? <article className="v2-studio v2-essay"><p className="v2-kicker">Design case study</p><h1>From drawing to workbench.</h1><p>The original PlanMind placed a small plan preview alongside a large headline. This iteration makes the geometry the centerpiece and gives the guest project a dedicated workbench.</p><h2>One spatial model</h2><p>Room bounds, furniture and openings live in a typed scene graph. The SVG plan and interactive model use those same room identifiers. Gemini interprets uploads, while local code checks geometry and computes the displayed estimates.</p><h2>Design and development</h2><p>Original synthetic layouts and their illustrations were built in the repository using Codex as an AI pair programmer. This case study reflects an internal design review.</p><a href="/studio/courtyard">Explore the guest project ↗</a></article> : <section className="v2-studio"><h1>Page unavailable</h1><a href="/projects">Browse projects</a></section>}
  </main><footer>PlanMind provides approximate spatial insights for visualization and planning. Consult qualified professionals for architectural, structural or accessibility advice.</footer></div>
}
