import { ArrowUpRight } from 'lucide-react'
import { navigate } from '../navigation'

export function CaseStudyPage() {
  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(href)
  }

  return (
    <article className="pm-page pm-case-study">
      <div className="pm-container">
        <header className="pm-case-hero">
          <span className="pm-eyebrow">UI/UX &amp; FRONTEND ENGINEERING CASE STUDY · PROJECT PHOENIX</span>
          <h1>
            Rebuilding PlanMind AI from a 1-star prototype into an{' '}
            <em>architectural intelligence atelier.</em>
          </h1>
          <p className="pm-hero-lead">
            Why passing unit tests and clean builds were not enough — and how we redesigned the typography, color system, 3D WebGL geometry, Material Lab, and Spatial Intelligence experience from the ground up.
          </p>

          <div className="pm-case-meta-grid">
            <div><span>PROJECT</span><strong>PlanMind AI V3</strong></div>
            <div><span>ARCHITECTURE</span><strong>15 Functional Routes</strong></div>
            <div><span>GEOMETRY ENGINE</span><strong>Validated SceneGraph + Guardian</strong></div>
            <div><span>ACCESSIBILITY</span><strong>Zero-Login Guest Demo</strong></div>
          </div>

          <div className="pm-hero-ctas">
            <a className="pm-btn pm-btn-primary" href="/studio/courtyard" onClick={(e) => go(e, '/studio/courtyard')}>
              Launch Live V3 Studio <ArrowUpRight size={16} />
            </a>
            <a className="pm-btn pm-btn-outline" href="/materials" onClick={(e) => go(e, '/materials')}>
              Explore Material Lab
            </a>
          </div>
        </header>

        <section className="pm-case-section">
          <p className="pm-kicker">01 · BASELINE DIAGNOSIS &amp; VISUAL EVOLUTION</p>
          <h2>Why the previous V1/V2 experience failed first-time visitors.</h2>
          <div className="pm-case-two-col" style={{ marginBottom: '1.5rem' }}>
            <figure className="pm-editorial-photo-frame">
              <img src="/media/evidence/v1-baseline.png" alt="Baseline PlanMind interface before V3 rebuild" width={1440} height={900} loading="eager" />
              <figcaption>BEFORE · Baseline production interface: small rounded card, flat rectangles, minimal visual craft.</figcaption>
            </figure>
            <figure className="pm-editorial-photo-frame">
              <img src="/media/evidence/v3-landing.png" alt="PlanMind V3 Phoenix interactive 5-stage architectural hero" width={1440} height={900} loading="eager" />
              <figcaption>AFTER · V3 Phoenix Atelier: full-width 5-stage 3D architectural stage, Instrument Serif &amp; Limestone identity.</figcaption>
            </figure>
          </div>
          <div className="pm-case-two-col">
            <div className="pm-chart-card">
              <h3>What Was Working (Engineering)</h3>
              <ul className="pm-case-list">
                <li>Zod-validated canonical <code>SceneGraph</code> in <code>src/types/sceneGraph.ts</code>.</li>
                <li>Deterministic Geometry Guardian overlap &amp; boundary checks.</li>
                <li>Accurate Euclidean distance measurement in meters &amp; feet.</li>
                <li>Server-side Gemini intake with honest error boundaries.</li>
              </ul>
            </div>
            <div className="pm-chart-card pm-card-alert">
              <h3>Why It Felt Like a 1-Star Product (UX &amp; Visuals)</h3>
              <ul className="pm-case-list">
                <li>Generic SaaS landing card with flat colored rectangles and grey furniture blocks.</li>
                <li>Bare-bones <code>StudioApp.tsx</code> using unstyled HTML <code>&lt;details&gt;</code>, <code>&lt;select&gt;</code>, and <code>&lt;meter&gt;</code>.</li>
                <li>No real Material Laboratory, no Spatial Intelligence overlays, and no Scenario Lab.</li>
                <li>Primitive 3D boxes lacking wall caps, window mullions, rugs, cushions, or lighting presets.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="pm-case-section">
          <p className="pm-kicker">02 · CREATIVE DIRECTION</p>
          <h2>Architectural Intelligence Atelier — distinct from Runlytics &amp; NutriChat.</h2>
          <p className="pm-prose">
            While Runlytics AI V2 embodies dark endurance telemetry and NutriChat AI V3 embodies botanical editorial nutrition, PlanMind V3 establishes a warm, tactile architectural studio identity anchored in Limestone (<code>#F4F0E8</code>), Gallery White (<code>#FCFAF6</code>), Obsidian (<code>#171D1A</code>), Forest (<code>#30473D</code>), and Terracotta (<code>#B76E52</code>), paired with <em>Instrument Serif</em>, <em>Plus Jakarta Sans</em>, and <em>JetBrains Mono</em>.
          </p>

          <div className="pm-palette-swatch-strip">
            {[
              { name: 'Limestone', hex: '#F4F0E8', dark: false },
              { name: 'Gallery White', hex: '#FCFAF6', dark: false },
              { name: 'Obsidian', hex: '#171D1A', dark: true },
              { name: 'Forest', hex: '#30473D', dark: true },
              { name: 'Terracotta', hex: '#8F4930', dark: true },
              { name: 'Walnut', hex: '#765744', dark: true },
              { name: 'Blueprint', hex: '#395566', dark: true },
              { name: 'Sand', hex: '#CCBDA7', dark: false },
            ].map((c) => (
              <div key={c.name} className="pm-token-chip" style={{ background: c.hex, color: c.dark ? '#F4F0E8' : '#171D1A' }}>
                <strong>{c.name}</strong>
                <span>{c.hex}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="pm-case-section">
          <p className="pm-kicker">03 · PRODUCT WALKTHROUGH &amp; EVIDENCE</p>
          <h2>Live recorded walkthrough &amp; honest boundaries.</h2>
          <div className="pm-case-two-col">
            <div className="pm-walkthrough-box">
              <video controls preload="metadata" playsInline poster="/media/atelier-living.jpg" className="pm-walkthrough-video">
                <source src="/media/planmind-walkthrough.webm" type="video/webm" />
              </video>
            </div>
            <div className="pm-chart-card">
              <h3>Honest Scope &amp; AI Process Disclosure</h3>
              <ul className="pm-case-list">
                <li><strong>Screening, Not Certification:</strong> Daylight, ventilation, and door-width checks are conceptual screening heuristics — never building-code or structural certification.</li>
                <li><strong>Editorial vs. Geometric Imagery:</strong> Bespoke editorial photographs in <code>public/media/</code> illustrate architectural atmosphere and material moodboards; all 2D/3D models derive deterministically from validated <code>SceneGraph</code> coordinates.</li>
                <li><strong>Collaborative Attribution:</strong> Earlier V1/V2 domain foundations were built with OpenAI Codex; the V3 Phoenix creative rebuild, 3D upgrades, Material Lab, Spatial Intelligence, and Scenario Lab were engineered with Antigravity under Tejas Sawant’s product direction.</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </article>
  )
}
