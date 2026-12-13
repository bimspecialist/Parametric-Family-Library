# Family review record — template (not test evidence)
Copy per design, including each variant. Fill actual measured values and evidence; never mark a blank as PASS.

## Identification
- Family ID, variant ID, page URL, source commit, standard version
- Review date, reviewer/visual inspection method
- Reference source/license, approved reference version/hash, dimension source and assumptions
- Use/function/category, design distinctness versus nearest existing models
- Overall status: NOT TESTED until actual evidence is recorded

## Traceability
| Feature ID | Reference description and view | Critical? | Model part/group | Expected / measured geometry | Status | Evidence path or reason |
|---|---|---|---|---|---|---|
| | | | | | NOT TESTED | |

## Gate results
| Gate | Test cases and expected values | Actual result | Status | Evidence |
|---|---|---|---|---|
| D01 Reference/uniqueness | | | NOT TESTED | |
| D02 Visual and dimensional match | | | NOT TESTED | |
| D03 Topology/self-intersection/clashes | | | NOT TESTED | |
| D04 Mounting | | | NOT TESTED | |
| D05 Parameters and JSON | | | NOT TESTED | |
| D06 Materials/preview | | | NOT TESTED | |
| D07 OBJ/MTL and individual parts | | | NOT TESTED | |
| D07 STL/PLY/DXF/glTF/GLB/IFC | | | NOT TESTED | |
| D07 Offline and consumer roundtrip | | | NOT TESTED | |
| D07 Actual Revit import/version | | | NOT TESTED | |
| D08 UI/routes | | | NOT TESTED | |
| D09 Deployment | | | NOT TESTED | |

## Mount and parameter cases
| Mount / preset / parameter inputs | Expected dimensions, origin and support | Measured dimensions, origin and support | Status | Evidence |
|---|---|---|---|---|

## Collision review
| Part A | Part B | Detection method / measured intersection | Intended connection? | Rationale and evidence | Status |
|---|---|---|---|---|---|

## Visual evidence
Original reference (locked); actual model default + front/side/top/rear views; exported geometry in independent viewer; before/after if repaired. Record actual screenshot paths, pose/parameters and what was visually inspected. A missing reference view or an unseen screenshot is not evidence of a pass.

## Decision
Record each open issue with priority, root cause, fix/regression test, unresolved limitation and next safe action. State separately: concept model accepted? actual Revit import verified? structural/fabrication approval (not within this generator's scope)? published commit and Actions link? Never infer a PASS from an empty section.
