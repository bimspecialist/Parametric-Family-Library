# Parametric Family Library

BIM Specialist — browser-based parametric design generators for Revit workflows.

The interior furniture collection contains 36 furniture types in 14 coordinated suites. To generate the 504 family pages and extend the catalog, run `node scripts/build-interiors.cjs`. Then run `node scripts/interior-previews.cjs` with Playwright and Chromium installed to render the three model views for each design. The Pages workflow runs these steps after preparing the architectural collection.

The original generators are conceptual geometry tools, not native RFA files or certified fabrication designs. Public repository: do not add confidential project models, drawings, credentials, or unlicensed reference media.

## Quality and offline distribution
The Pages release builds actual-model WebP covers and keeps concept artwork separate. The downloadable ZIP contains the complete staged site, including a file:// catalog. Unzip all files before opening index.html. Automated release-audit.json records exposed mounting modes, export format structure checks and review findings. Bounds checks are not a structural mounting approval, and no native Revit import is claimed. All generator pages use conceptual geometry; keep intended assembly joints and inspect unresolved overlap candidates individually.

The normalized generator export bridge shares the actual OBJ button serializer and material generator, and centers single pieces at XY midpoint and base Z=0. The release audit gates deployment on default geometry and six additional format structure checks for every published design. Mounting/layout findings remain explicit review items; this is not structural or Revit validation.

## Design acceptance policy (v1.0)
Read [AGENTS.md](AGENTS.md) and [Family Design & Acceptance Standard](docs/family-design-standard.md) before changing any generator. Use the [per-design evidence template](docs/family-review-template.md) for existing repairs and new families. The policy is stricter than the existing automated checks; a passing build is not a visual approval or proof of Revit compatibility.

The build produces design-review-index.json for every actual design/variant with separate technical, visual and Revit status. See docs/reviews/reading-cocoon.md for the first reference-driven corrective case.
