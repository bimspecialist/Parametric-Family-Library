# Parametric Family Library

BIM Specialist — browser-based parametric design generators for Revit workflows.

The interior furniture collection contains 36 furniture types in 14 coordinated suites. To generate the 504 family pages and extend the catalog, run `node scripts/build-interiors.cjs`. Then run `node scripts/interior-previews.cjs` with Playwright and Chromium installed to render the three model views for each design. The Pages workflow runs these steps after preparing the architectural collection.

The original generators are conceptual geometry tools, not native RFA files or certified fabrication designs. Public repository: do not add confidential project models, drawings, credentials, or unlicensed reference media.
