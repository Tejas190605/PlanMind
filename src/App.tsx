import { useMemo, useRef, useState } from 'react'
import { ArrowRight, Box, CheckCircle2, FileUp, Layers3, RotateCcw, Sparkles, Upload, XCircle } from 'lucide-react'
import { demos, DEMO_PLAN_META, modernApartment } from './data/demos'
import type { SceneGraph } from './types/sceneGraph'
import { Plan2D } from './components/Plan2D'
import { Plan3D } from './components/Plan3D'
import { Chat } from './components/Chat'
import { validateScene } from './geometry/guardian'
import { dna, lightScore, metrics } from './intelligence/metrics'
import { analyzePlan } from './ai/planAnalyzer'

type Tab = '2D plan' | '3D space'
type UploadError = { message: string; retryable: boolean } | null

export default function App() {
  const [scene, setScene] = useState<SceneGraph>(modernApartment)
  const [tab, setTab] = useState<Tab>('2D plan')
  const [selected, setSelected] = useState('living')
  const [notice, setNotice] = useState('')
  const [uploadError, setUploadError] = useState<UploadError>(null)
  const [lastFile, setLastFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [planCategory, setPlanCategory] = useState<string>('ALL')
  const [comparePlanId, setComparePlanId] = useState<string>(demos[8]?.id || demos[1].id)
  const file = useRef<HTMLInputElement>(null)

  const validation = useMemo(() => validateScene(scene), [scene])
  const summary = useMemo(() => metrics(scene), [scene])
  const design = useMemo(() => dna(scene), [scene])
  const room = scene.rooms.find((item) => item.id === selected) || scene.rooms[0]

  const runAnalysis = async (targetFile: File) => {
    setBusy(true)
    setUploadError(null)
    setNotice('')
    try {
      const result = await analyzePlan(targetFile)
      if (result.status === 'success') {
        setScene(result.scene)
        setSelected(result.scene.rooms[0]?.id ?? '')
        setNotice('Plan analyzed successfully via vision AI.')
      } else {
        setUploadError({ message: result.message, retryable: result.retryable })
      }
    } catch (error) {
      setUploadError({
        message: error instanceof Error ? error.message : 'Could not analyze this image. Please try again.',
        retryable: true,
      })
    } finally {
      setBusy(false)
    }
  }

  const upload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.files?.[0]
    event.target.value = ''
    if (!next) return
    setLastFile(next)
    await runAnalysis(next)
  }

  const loadDemo = (next: SceneGraph) => {
    setScene(next)
    setSelected(next.rooms[0].id)
    setUploadError(null)
    setNotice(next.id === modernApartment.id ? 'Demo plan loaded.' : '')
  }

  return (
    <>
      <header>
        <a className="brand" href="#top"><span>PM</span> PlanMind <i>AI</i></a>
        <nav>
          <a href="#workspace">Workspace</a>
          <a href="#method">Methodology</a>
        </nav>
        <button className="outline-btn" onClick={() => file.current?.click()}>
          <Upload size={16} /> Upload plan
        </button>
        <input ref={file} hidden type="file" aria-label="Upload floor plan" accept="image/png,image/jpeg" onChange={upload} />
      </header>

      <main id="top">
        <section className="hero">
          <div>
            <p className="eyebrow">SPATIAL INTELLIGENCE PLATFORM</p>
            <h1>Understand your space.<br /><em>Improve your space.</em></h1>
            <p className="hero-copy">AI-powered spatial intelligence from your floor plan. Interpret, validate, and improve every modeled space.</p>
            <div className="actions">
              <button onClick={() => file.current?.click()}><FileUp size={18} /> Analyze a floor plan</button>
              <button className="outline-btn" onClick={() => loadDemo(demos[0])}>Try demo <ArrowRight size={18} /></button>
            </div>
            <small>PNG and JPEG · Interactive Demo Mode works without an API key</small>
          </div>
          <div className="hero-card">
            <div className="mini-head"><span>LIVE PLAN MODEL</span><b>Validated</b></div>
            <Plan2D scene={modernApartment} selected="living" onSelect={() => undefined} />
            <div className="mini-stats"><span>108 m² modeled</span><span>94% confidence</span></div>
          </div>
        </section>

        <section id="workspace" className="workspace">
          <div className="workspace-head">
            <div>
              <p className="eyebrow">{scene.source === 'demo' ? 'DEMO MODE • CONCEPTUAL LAYOUTS (NOT CONSTRUCTION BLUEPRINTS)' : 'AI INTERPRETATION'}</p>
              <h2>{scene.name}</h2>
              <p>{scene.rooms.length} spaces · {summary.total.toFixed(1)} m² modeled area · {demos.length} Sample Plans</p>
            </div>
            <div className="demo-picker" style={{ flexWrap: 'wrap', gap: '0.45rem' }}>
              <select
                aria-label="Filter architectural plan category"
                value={planCategory}
                onChange={(e) => setPlanCategory(e.target.value)}
                style={{ padding: '0.4rem 0.6rem', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.82rem' }}
              >
                {['ALL', 'Residential', 'Commercial', 'Hospitality & Civic'].map((c) => (
                  <option key={c} value={c}>{c === 'ALL' ? 'All Categories (25)' : c}</option>
                ))}
              </select>
              <select
                aria-label="Select architectural sample plan"
                value={scene.id}
                onChange={(e) => {
                  const found = demos.find((d) => d.id === e.target.value)
                  if (found) loadDemo(found)
                }}
                style={{ padding: '0.4rem 0.6rem', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '0.82rem', maxWidth: '260px' }}
              >
                {demos
                  .filter((d) => planCategory === 'ALL' || DEMO_PLAN_META[d.id]?.category === planCategory)
                  .map((item, idx) => (
                    <option key={item.id} value={item.id}>
                      {idx + 1}. {item.name} ({DEMO_PLAN_META[item.id]?.complexity || 'Standard'})
                    </option>
                  ))}
              </select>
              {demos.slice(0, 2).map((item) => (
                <button key={item.id} className={scene.id === item.id ? 'active' : ''} onClick={() => loadDemo(item)}>
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', padding: '0.65rem 1rem', borderRadius: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: '1rem', fontSize: '0.82rem' }}>
            <strong>Plan Comparison:</strong>
            <select
              aria-label="Compare floor plan"
              value={comparePlanId}
              onChange={(e) => setComparePlanId(e.target.value)}
              style={{ padding: '0.3rem 0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            >
              {demos.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            {(() => {
              const cmp = demos.find((d) => d.id === comparePlanId) || demos[1]
              const cmpSummary = metrics(cmp)
              const delta = (summary.total - cmpSummary.total).toFixed(1)
              return (
                <span>
                  <strong>{scene.name}</strong> ({summary.total.toFixed(1)} m², {scene.rooms.length} spaces) vs{' '}
                  <strong>{cmp.name}</strong> ({cmpSummary.total.toFixed(1)} m², {cmp.rooms.length} spaces) · Delta:{' '}
                  <strong>{Number(delta) >= 0 ? `+${delta}` : delta} m²</strong>
                </span>
              )
            })()}
          </div>

          {uploadError && (
            <div className="notice notice-error" role="alert">
              <div className="notice-copy">
                <strong>Upload analysis failed — current workspace left unchanged</strong>
                <span>{uploadError.message}</span>
              </div>
              <div className="notice-actions">
                {uploadError.retryable && lastFile && (
                  <button type="button" className="notice-btn" onClick={() => void runAnalysis(lastFile)} disabled={busy}>
                    <RotateCcw size={13} /> Retry upload
                  </button>
                )}
                <button type="button" className="notice-btn" onClick={() => loadDemo(demos[0])}>
                  Load Demo Plan
                </button>
                <button type="button" aria-label="Dismiss error" onClick={() => setUploadError(null)}>×</button>
              </div>
            </div>
          )}

          {notice && (
            <div className="notice" role="status">
              <span>{notice}</span>
              <button type="button" aria-label="Dismiss notice" onClick={() => setNotice('')}>×</button>
            </div>
          )}

          <div className="workspace-grid">
            <section className="viewer card">
              <div className="tabs">
                {(['2D plan', '3D space'] as Tab[]).map((item) => (
                  <button key={item} onClick={() => setTab(item)} className={tab === item ? 'active' : ''}>
                    {item === '2D plan' ? <Layers3 size={16} /> : <Box size={16} />} {item}
                  </button>
                ))}
                <span className="status"><CheckCircle2 size={15} /> {validation.score}% geometry confidence</span>
              </div>
              <div className="canvas">
                {busy ? (
                  <div className="loading">Analyzing plan geometry…</div>
                ) : tab === '2D plan' ? (
                  <Plan2D scene={scene} selected={selected} onSelect={setSelected} />
                ) : (
                  <Plan3D scene={scene} />
                )}
              </div>
              <div className="legend">
                <span><i className="dot living" /> Living</span>
                <span><i className="dot bedroom" /> Bedroom</span>
                <span><i className="dot kitchen" /> Kitchen</span>
                <span><i className="dot bathroom" /> Bathroom</span>
              </div>
            </section>

            <aside className="side">
              <section className="card room-card">
                <p className="eyebrow">SELECTED SPACE</p>
                <h3>{room.name}</h3>
                <div className="pill">{room.type}</div>
                <div className="two">
                  <div><b>{(room.bounds.width * room.bounds.height).toFixed(1)}</b><span>m² area</span></div>
                  <div><b>{Math.round(room.confidence * 100)}%</b><span>AI confidence</span></div>
                </div>
                <hr />
                <p className="muted">Estimated natural light</p>
                <div className="progress"><i style={{ width: `${lightScore(scene, room)}%` }} /></div>
                <b>{lightScore(scene, room)}/100</b>
              </section>

              <section className="card validation">
                <div className="row"><h3>Geometry Guardian</h3><b>{validation.score}/100</b></div>
                {validation.results.slice(0, 4).map((item) => (
                  <p key={item.message} className={item.severity === 'warning' ? 'warn' : item.severity === 'error' ? 'error' : ''}>
                    {item.severity === 'error' ? <XCircle size={15} /> : item.severity === 'warning' ? '⚠' : <CheckCircle2 size={15} />} {item.message}
                  </p>
                ))}
              </section>
            </aside>
          </div>

          <section className="metrics">
            <Metric label="Space utilization" value={`${summary.utilization}/100`} detail="Estimated usable space" />
            <Metric label="Natural light" value={`${summary.averageLight}/100`} detail="Estimated design metric" />
            <Metric label="Ventilation" value={summary.ventilation} detail={`${scene.windows.length} detected openings`} />
            <Metric label="Accessibility" value={summary.accessibility} detail="Screening, not certification" />
          </section>

          <section className="insight-grid">
            <section className="card dna">
              <p className="eyebrow">DESIGN DNA</p>
              <h2>{design.archetype}</h2>
              <div className="dna-bars">
                {Object.entries(design.values).map(([label, value]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <i><b style={{ width: `${value}%` }} /></i>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            </section>
            <section className="card">
              <p className="eyebrow"><Sparkles size={14} /> PLANCHAT</p>
              <h2>Ask your plan, not a generic chatbot.</h2>
              <Chat scene={scene} />
            </section>
          </section>
        </section>

        <section id="method" className="method">
          <p className="eyebrow">THE METHOD</p>
          <h2>Perception meets proof.</h2>
          <p>PlanMind uses AI to recognize spatial meaning, then deterministic geometry to validate it. Every metric and answer traces back to the same structured scene graph.</p>
          <div>
            <span>Vision AI<br /><b>Perceives</b></span>
            <i>+</i>
            <span>Geometry Guardian<br /><b>Validates</b></span>
            <i>=</i>
            <span>Spatial intelligence<br /><b>Explains</b></span>
          </div>
        </section>
      </main>

      <footer>© 2026 PlanMind AI · Estimated insights, not architectural certification.</footer>
    </>
  )
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <article className="card metric"><p>{label}</p><h3>{value}</h3><small>{detail}</small></article>
}
