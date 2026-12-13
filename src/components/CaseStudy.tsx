const evidence=import.meta.glob('../../docs/screenshots/**/*.png',{eager:true,query:'?url',import:'default'}) as Record<string,string>

function Figure({path,caption}:{path:string;caption:string}){
  return <figure><img loading="lazy" src={evidence['../../docs/screenshots/'+path]} alt={caption}/><figcaption>{caption}</figcaption></figure>
}

export function CaseStudy(){
  return <article className="v2-studio case-study">
    <p className="v2-kicker">Product design and engineering</p>
    <h1>From drawing<br/>to workbench.</h1>
    <p className="case-lead">PlanMind turns a floor plan into a space you can inspect. The redesign moves the drawing to the center of the experience and gives every estimate a visible geometric source.</p>
    <a className="v2-cta" href="/studio/courtyard">Open the guest Studio ↗</a><a className="v2-secondary" href="https://github.com/Tejas190605/PlanMind">Source repository ↗</a>
    <section><h2>Walk through the Studio</h2><video controls preload="none" poster={evidence['../../docs/screenshots/after/landing-1440.png']} src="/media/planmind-walkthrough.webm" aria-label="Silent PlanMind product walkthrough"/><p><a href="/media/planmind-walkthrough.webm">Open the walkthrough video</a></p></section>
    <section><h2>Give the plan room to breathe</h2><p>The original page made the plan compete with a large headline. V2 keeps the editorial type and warm paper palette while giving the cutaway a larger surface and moving technical controls into the Studio.</p>
    <div className="case-pair"><Figure path="before/local-1440.png" caption="Baseline landing page with the plan in a framed preview."/><Figure path="after/landing-1440.png" caption="V2 landing page with an original cutaway derived from room geometry."/></div></section>
    <section><h2>Three compositions, one drawing</h2><p>The Atelier made the entry point clearest. The Workbench gave the inspector a useful position, while the immersive layout gave the drawing more space but pushed the entry action lower.</p>
    <div className="case-pair">{['Atelier','Workbench','Immersive-gallery'].map(name=><Figure key={name} path={`concepts/${name}.png`} caption={name.replace('-',' ')}/>)}</div></section>
    <section><h2>Make room selection carry across views</h2><p>The hierarchy, SVG and Three.js viewport share scene IDs. Procedural furniture fits canonical footprints, and floor finishes are drawn as small seeded textures. Selection is a visual overlay on the material, so a walnut room stays walnut while selected.</p>
    <Figure path="phase3/material-two-rooms.png" caption="Fixed top view showing separate walnut and marble finishes in the guest project."/></section>
    <section><h2>From exploration to evidence</h2><p>Open a synthetic project, inspect a room, measure on the scaled SVG, then compare plans or save a browser-local copy. Exports include a standalone SVG and an A4 print layout. Estimates use modeled geometry and opening data.</p>
    <div className="case-pair"><Figure path="phase3/measurement.png" caption="Known-distance fixture measured through the Studio."/><Figure path="phase3/touch-390.png" caption="Room selection and measurement in a touch-emulated 390 px viewport."/></div></section>
    <section><h2>What testing established</h2><p>Browser tests click actual SVG and WebGL surfaces, parse exports, and verify local restoration. Room selection has a keyboard-accessible hierarchy. The first local desktop and mobile landing audits each scored 98 for performance, with LCP around 0.50 and 1.59 seconds respectively. These are laboratory observations.</p><p>Codex assisted implementation, debugging and browser checks. The projects are synthetic. Materials are illustrative, saved projects stay in the current browser, and screening estimates depend on the accuracy of the plan.</p></section>
  </article>
}
