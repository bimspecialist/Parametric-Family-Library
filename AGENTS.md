# BIM Specialist — repository instructions
Read [Family Design & Acceptance Standard v1.0](docs/family-design-standard.md) before creating, modifying, reviewing or publishing any family. Treat its MUST requirements as binding project acceptance criteria. Use [the family review template](docs/family-review-template.md) to record evidence for each actual design, including generated interior variants.

Read [D17 — Website acceptance](docs/website-acceptance.md) before any manual, scheduled or generated change to the catalog, a family, Material Studio, Space Studio or the release pipeline. Apply it to the generated and offline outputs as well as the source.

Core rules:
- Prioritize faithful model geometry over the reference image's attractiveness, count of families, or speed. Preserve approved references; never replace a reference to hide a mismatch. Trace every critical reference feature to actual geometry and inspect the real exported mesh and actual model views. No visual sign-off without visual evidence.
- Validate units, dimensional fidelity, mesh topology, intended joins vs actual clashes, all applicable mounting modes, parameter changes and presets, and complete/individual exports. Do not conflate AABB candidates with confirmed collisions, or CI success with visual/structural/Revit approval.
- Every newly published family must meet the standard; if evidence is missing record REVIEW/NOT TESTED and do not publish as approved. Keep legacy entries and repair them in prioritized batches rather than deleting or relabeling them to conceal problems. For concept models explicitly disclose untested Revit import and fabrication/structural limitations.
- Keep the approved website identity, original IDs/routes, files and working features. Use safe atomic commits, no force push or confidential data. Read current main and Actions before changes; avoid canceling a running deployment. Report commit, tests actually run, remaining issues and deployment status. Never promise or fabricate completed tests.
- Scheduled work: follow this file and the standard at every run; prioritize existing fidelity/geometry issues, then at most one genuinely new family after the acceptance gates pass. Skip addition rather than publish an incomplete family.
- Maintain versioned standards and regression tests for new defect types. Documentation is an acceptance policy, not proof that all checks are implemented in CI.

- Before release, enrich every actual family/variant page with description, original reference versus actual cover, measured default mesh envelope, and numeric control ranges. Keep dimensional sources and requirement status in QA records only. Follow CATALOG-STANDARD.md (including Neufert); preserve references and separate REVIEW from PASS. Use the visual-review queue for repairs; never claim a match based on filenames, technical checks or automatically generated covers.

- Facility tags are suggested uses, not regulatory approval; prefer reviewed explicit multi-value metadata. Material Studio must open the actual edited full visible assembly, preserve its geometry and source units, expose independent per-component assignments, identify procedural/custom textures and document export limits. No claim of renderer parity, native Revit materials, or verified product performance.

- Follow D13 shared family workspace and format-specific guidance. Keep original generator event handlers and verification evidence; no decorative warning banners or misleading export claims.

- D14: All pages use fixed LTR layout, with independent EN/AR/ZH-Hans/ES primary and optional secondary languages; preserve original technical information and file identifiers. Extend the curated translation dictionary as new controls and families are added.

- D15: one settings gear, fixed LTR, language pair, theme and length preference. mm canonical geometry; never rescale geometry on preference change. Convert only explicit length parameters and keep export-specific units unchanged.

- D16: use the approved Scientific Studio light/dark direction; preserve all geometry, IDs and exports. Do not label procedural swatches as scanned material, or publish unverified real-world texture assets.

- D17: The approved homepage is a static catalog. Keep all interactive 3D out of it, including dialogs, embeds and 3D badges. Open the selected generator directly. Do not restore the retired design sources section or its navigation link on any family. Preserve the separate visual comparison, description and dimensions.
- Every change must address the generating source. Rebuild and run the applicable D17 checks before claiming success. Never bypass a failed check or silently change an expected value to make a release pass.
