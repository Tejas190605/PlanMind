# Phase 3 bundle evidence

Vite 7.3.6 measured approximately 299 kB of initial application JavaScript (92 kB gzip), 13 kB of CSS (4 kB gzip), and 881 kB of deferred 3D JavaScript (238 kB gzip). The dynamic import is mounted by Model and Split views. The warning threshold was left in place. Production-equivalent network traces, Brotli measurements and repeat Lighthouse audits remain pending.

The sprint's first [desktop landing audit](lighthouse/landing-desktop.json), run in headless Edge against Vite preview, measured performance 98, accessibility 100, best practices 100, SEO 92, LCP 498 ms, CLS 0.096, and TBT 0 ms. This is one laboratory run, and SEO missed the target. The audited build measured 299.28 kB initial JavaScript (92.35 kB gzip), 13.18 kB CSS (4.02 kB gzip), and an 882.18 kB deferred 3D chunk (238.07 kB gzip).

Desktop Studio scored 100/100/100/92 and case study 96/100/100/92 for performance, accessibility, best practices and SEO. The desktop gallery run returned `NO_FCP` and provides no score. These Studio measurements cover the initial 2D route.

The [mobile landing audit](lighthouse/landing-mobile.json) scored 98/100/100/92 with 1.59 s LCP. Neither landing profile has repeated runs, so these are single observations.

The failing SEO audit was `robots-txt`: the Vite fallback served HTML for that URL. The repository now includes a real robots.txt, verified on the first preview through the authorized CLI. The repeated Lighthouse shell launch was rejected by the execution environment, so no new SEO score is claimed.
