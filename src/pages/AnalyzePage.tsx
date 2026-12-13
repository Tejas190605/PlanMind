import { useRef, useState } from 'react'
import { ArrowUpRight, CheckCircle2, FileUp, RotateCcw, ShieldCheck, Sparkles, XCircle } from 'lucide-react'
import type { SceneGraph } from '../types/sceneGraph'
import { analyzePlan } from '../ai/planAnalyzer'
import { validateScene } from '../geometry/guardian'
import { curatedCollection } from '../data/catalog'
import { Drawing } from '../components/Drawing'
import { StudioPage } from './StudioPage'
import { navigate } from '../navigation'

export function AnalyzePage() {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [stageLabel, setStageLabel] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [scene, setScene] = useState<SceneGraph | null>(null)
  const [isPrecomputedDemo, setIsPrecomputedDemo] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSelectFile = (next?: File) => {
    if (!next) return
    setFile(next)
    setErrorMsg('')
    setScene(null)
    setIsPrecomputedDemo(false)
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(URL.createObjectURL(next))
  }

  const runUploadAnalysis = async () => {
    if (!file) return
    setBusy(true)
    setErrorMsg('')
    setScene(null)
    setIsPrecomputedDemo(false)
    setStageLabel('Validating image & sending to server-side Gemini intake…')

    try {
      const result = await analyzePlan(file)
      if (result.status === 'success') {
        setStageLabel('Validating SceneGraph with Geometry Guardian…')
        const checks = validateScene(result.scene)
        if (result.scene.rooms.length > 0 && checks.valid) {
          setScene(result.scene)
          setStageLabel('Analysis complete — SceneGraph validated.')
        } else {
          setErrorMsg('The generated plan needs geometry corrections before it can be displayed.')
          setStageLabel('')
        }
      } else {
        setErrorMsg(result.message)
        setStageLabel('')
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Analysis failed. Please try again.')
      setStageLabel('')
    } finally {
      setBusy(false)
    }
  }

  const loadPrecomputedSample = (sample: SceneGraph) => {
    setScene(structuredClone(sample))
    setIsPrecomputedDemo(true)
    setErrorMsg('')
    setStageLabel(`Loaded precomputed Guest Demo: ${sample.name}`)
  }

  return (
    <section className="pm-page">
      <div className="pm-container">
        <header className="pm-page-header">
          <p className="pm-kicker">AI FLOOR-PLAN INTAKE · HONEST PIPELINE</p>
          <h1>Analyze a 2D architectural drawing.</h1>
          <p className="pm-prose">
            Upload a PNG or JPEG floor plan for server-side Gemini vision interpretation, Zod schema validation, and Geometry Guardian verification — or launch a precomputed Guest Demo immediately without an API key.
          </p>
        </header>

        <div className="pm-analyze-grid">
          {/* Upload Dropzone */}
          <div
            className={`pm-dropzone ${dragging ? 'is-dragging' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              handleSelectFile(e.dataTransfer.files?.[0])
            }}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg"
              aria-label="Floor plan image"
              hidden
              onChange={(e) => handleSelectFile(e.target.files?.[0])}
            />

            {previewUrl ? (
              <div className="pm-upload-preview">
                <img src={previewUrl} alt="Selected floor plan preview" />
                <p className="pm-mono">{file?.name} · {Math.round((file?.size ?? 0) / 1024)} KB</p>
              </div>
            ) : (
              <div className="pm-dropzone-empty">
                <FileUp size={32} />
                <strong>Drag &amp; drop a PNG or JPEG floor plan</strong>
                <span>Max 10 MB · Interpreted server-side, never silently mocked</span>
              </div>
            )}

            <div className="pm-dropzone-actions">
              <button type="button" className="pm-btn pm-btn-outline pm-btn-sm" onClick={() => inputRef.current?.click()}>
                Choose File
              </button>
              <button type="button" className="pm-btn pm-btn-primary pm-btn-sm" disabled={!file || busy} onClick={runUploadAnalysis}>
                <Sparkles size={15} /> {busy ? 'Analyzing…' : 'Analyze Floor Plan'}
              </button>
              {file && (
                <button type="button" className="pm-btn pm-btn-outline pm-btn-sm" onClick={() => { setFile(null); setPreviewUrl(''); setErrorMsg(''); setScene(null) }}>
                  <RotateCcw size={14} /> Clear
                </button>
              )}
            </div>

            {stageLabel && (
              <p className="pm-status-ok" role="status">
                <CheckCircle2 size={15} /> {stageLabel}
              </p>
            )}
            {errorMsg && (
              <div className="pm-status-err" role="alert">
                <XCircle size={16} />
                <div>
                  <strong>Analysis could not complete</strong>
                  <p>{errorMsg}</p>
                </div>
              </div>
            )}
          </div>

          {/* Precomputed Guest Demo Pathway */}
          <div className="pm-demo-intake-box">
            <span className="pm-badge-subtle"><ShieldCheck size={13} /> ZERO-LOGIN GUEST DEMO</span>
            <h3>Explore a precomputed example</h3>
            <p className="pm-small-note">
              No Gemini API key? Select any pre-validated synthetic floor plan below to inspect the full 2D/3D Studio immediately.
            </p>
            <div className="pm-demo-sample-list">
              {curatedCollection.slice(0, 4).map((sample) => (
                <button key={sample.id} type="button" className="pm-demo-sample-btn" onClick={() => loadPrecomputedSample(sample)}>
                  <div className="pm-demo-sample-thumb">
                    <Drawing scene={sample} mode="plan" />
                  </div>
                  <div>
                    <strong>{sample.name}</strong>
                    <span>{sample.rooms.length} spaces · {sample.building.width} × {sample.building.height} m</span>
                  </div>
                  <ArrowUpRight size={15} />
                </button>
              ))}
            </div>
            <a className="pm-link-btn" href="/studio/courtyard" onClick={(e) => { e.preventDefault(); navigate('/studio/courtyard') }}>
              Or launch Courtyard Residence directly in Studio →
            </a>
          </div>
        </div>

        {scene && (
          <div style={{ marginTop: '2.5rem' }}>
            <div className="pm-studio-notice">
              <span>
                {isPrecomputedDemo
                  ? `Precomputed Guest Demo loaded (${scene.name})`
                  : `Live AI SceneGraph validated (${scene.name})`}
              </span>
            </div>
            <StudioPage key={scene.id} initialScene={scene} />
          </div>
        )}
      </div>
    </section>
  )
}
