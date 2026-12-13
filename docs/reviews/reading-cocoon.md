# Reading Cocoon — corrective review, standard v1.0
Status: REVIEW. Reference inspected directly: artwork/reading-cocoon/cover.webp (Git blob 57bf54ee25b004ec3a4b8545583fad54aaa3babe). Original concept board retained. Existing parameter ranges guide dimensions; no measured reference dimensions inferred.

| Reference feature | Before | Corrective geometry |
|---|---|---|
| Rounded rectangular timber pod, roof | Cylindrical wall without roof | Closed rounded timber profile, separate ribs |
| Closed rear and acoustic lining | Missing | Rear timber panel, felt panel |
| Upholstered seat/back | Box seat, no back | Rounded seat and back cushions |
| Right-side storage | Desk and leg | Sides, shelves, lower front, books |
| Integrated light | Housing | Separate inner diffuser ring |
| Power/USB | Missing | Schematic plate and details |
| Floor base | Missing | Plinth Z=0 |

Default 1800 × 1080 × 2200 mm, legacy diam/desk keys mapped to width/shelf datum. Depth and rib count are new. Floor only: occupied furniture; no wall/ceiling design. Decorative plant and pillow not modeled. Geometry tests: {"cases":275,"solidChecks":10322,"default":{"parts":38,"dimensions":[1800,1080,2200]}}; includes all 256 range corners, defaults, individual extremes and presets, closed consistently wound positive-volume parts, exact bounds and rectangular pair clearance. No full non-box collision/self-intersection proof. Reference inspection performed; actual model visual approval remains REVIEW until real model views and exported mesh are inspected. Browser CI and Revit import not yet verified. Electrical and acoustic performance not tested.
