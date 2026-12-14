# D17 · Website acceptance v1.0

Approved behavior as of 2026-12-14. Applies to manual edits, scheduled work, generated variants and offline packages. Preserve the geometry and evidence rules in [the family standard](family-design-standard.md). Record revisions here and update the matching test when an approved requirement changes.

## Catalog and generators

- Opening the homepage immediately shows search, illustrated discipline filters and static family cards. Do not preload a default family, embed a viewer, add a 3D badge, intercept a card with a preview dialog or push the results below a large banner.
- A thumbnail opens its selected variant directly. Preserve native keyboard and modifier-click behavior, favorites, pagination, filter reset, generator actions and offline download. Use the brand logo as the single family home link.
- At 1778 × 910 the catalog must use at least 90% of the viewport width, show at least four cards across and start the first row within the top third. These are regression thresholds for the approved desktop layout. Allow responsive reflow without horizontal page scrolling.
- Family information retains comparison of original reference and actual model, description, use and measured dimensions with parameter ranges. Keep design citations, requirements, review status and technical evidence in QA records. Never render the retired “Design sources & requirements” card, its translated versions, anchor or navigation link. Preserve applicable warnings, licensing notices and original evidence.
- Change the generator or shared template. Do not repair only one generated HTML file. Test every catalog entry and variant for the required sections and absence of the retired section. Sample actual browser views separately.

## Shared interface and studios

- Preserve the five palettes, reduced-motion preference, language flags, primary and secondary choices and unit settings where implemented. Maintain D14–D16 for new controls. Keep Arabic text legible without reversing the geometry, controls or identifiers.
- Material Studio must keep real local map packs distinct from procedural finishes. Verify source, license, map dimensions and hashes. Render previews from the associated finish, avoid distorted spheres and fetch full maps on selection. Verify Arabic search, per-part changes, undo and embedded GLB textures.
- Space Studio must use the shared catalog, variant generator snapshot and material identifiers. Keep simple drawing tools separate. Preserve part identities, units, wall drawing, synchronized 2D and 3D edits, drag, project reload, PNG and GLB. Never substitute an unrelated shape on failed insertion.
- When adding a family, palette, language or material, derive counts from the source where possible. For explicit fixtures, explain intentional count changes and retain coverage for existing items.

## Release evidence

1. Check current main, active deployments and outstanding changes. Follow the build order in the Pages workflow from a clean checkout. Do not commit generated release output.
2. After enrichment run `node scripts/family-page-details-qa.cjs`. This scans every generated family and opens representative pages at three widths.
3. `node scripts/site-release.cjs` stages the site and runs `node scripts/studio-release-qa.cjs _site` before creating the ZIP. The latter also runs independently against a complete staging directory. It executes visual-qa and space-qa. A failed or timed-out child must stop packaging.
4. Keep the bundled material, editor and extracted offline tests in the Pages workflow. Inspect desktop and mobile layouts, including the selected design and both studios. Check the live URLs after deployment.
5. Record commit, exact test scope, pass/fail, manual review gaps and deployment status. Static checks on all files do not prove all designs were exercised interactively. Preserve separate visual, geometry and Revit statuses.
