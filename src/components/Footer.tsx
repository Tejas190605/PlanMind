import { BrandMark } from './BrandMark'
import { navigate } from '../navigation'

export function Footer() {
  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(href)
  }

  return (
    <footer className="pm-footer">
      <div className="pm-container pm-footer-grid">
        <div className="pm-footer-brand">
          <div className="pm-brand">
            <BrandMark size={30} />
            <span className="pm-brand-word">PLANMIND<span className="pm-brand-dot">.</span></span>
          </div>
          <p>
            Architectural intelligence atelier. Transform 2D floor-plan drawings into validated SceneGraphs, interactive 3D models, and deterministic spatial screening.
          </p>
          <p className="pm-footer-caveat">
            Conceptual spatial screening &amp; visualization estimates only — not structural engineering or building-code certification.
          </p>
        </div>

        <div>
          <h4>Explore</h4>
          <ul>
            <li><a href="/projects" onClick={(e) => go(e, '/projects')}>Project Portfolio</a></li>
            <li><a href="/studio/courtyard" onClick={(e) => go(e, '/studio/courtyard')}>Flagship 3D Studio</a></li>
            <li><a href="/materials" onClick={(e) => go(e, '/materials')}>Material Laboratory</a></li>
            <li><a href="/intelligence/courtyard" onClick={(e) => go(e, '/intelligence/courtyard')}>Spatial Intelligence</a></li>
          </ul>
        </div>

        <div>
          <h4>Decision Tools</h4>
          <ul>
            <li><a href="/scenarios" onClick={(e) => go(e, '/scenarios')}>Design Scenario Lab</a></li>
            <li><a href="/compare" onClick={(e) => go(e, '/compare')}>Layout Comparison</a></li>
            <li><a href="/analyze" onClick={(e) => go(e, '/analyze')}>AI Floor-Plan Intake</a></li>
            <li><a href="/saved" onClick={(e) => go(e, '/saved')}>Saved Local Projects</a></li>
          </ul>
        </div>

        <div>
          <h4>Documentation</h4>
          <ul>
            <li><a href="/case-study" onClick={(e) => go(e, '/case-study')}>UI/UX Case Study</a></li>
            <li><a href="/methodology" onClick={(e) => go(e, '/methodology')}>Analytical Methodology</a></li>
            <li><a href="/reports/courtyard" onClick={(e) => go(e, '/reports/courtyard')}>Screening Report</a></li>
            <li><a href="/settings" onClick={(e) => go(e, '/settings')}>Studio Preferences</a></li>
          </ul>
        </div>
      </div>

      <div className="pm-container pm-footer-bottom">
        <span>PlanMind AI V3 · Project Phoenix</span>
        <span>Zero-login Guest Demo · Deterministic SceneGraph Engine</span>
      </div>
    </footer>
  )
}
