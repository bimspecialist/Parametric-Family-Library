# BIM Specialist — Revit material exchange (v1)

## Current workflow
1. Keep the original RFA file and its parametric relationships. Export a static model using an available exporter to OBJ or GLB. Do not overwrite the original family.
2. Open Material Studio, import the mesh with the correct units and axis, and change materials. Inspect the component list and dimensions.
3. Export BIM Material JSON. It contains deduplicated material definitions, RGB, PBR properties, texture images (when present), source metadata, original material names and component-to-material mappings, not native Revit geometry.
4. In Revit, use the mapping as a reference to create/assign materials to the original family material parameters. Native appearance assets and texture paths must be configured and verified separately. Do not replace the family geometry with the mesh if parametric behavior is required.

## Desktop adapter contract (not implemented)
For a future Revit add-in, require explicit user mapping from editor-local component ID to native element UniqueId or a named material parameter in the currently opened family, preview all assignments and material names, validate parameter storage type/writeability and document context, create or reuse materials only in an authorized transaction, abort/rollback on failures, and save a separate reviewed family copy. Do not infer an element ID from a part name. Decode texture images to an authorized persistent folder and map only properties supported by the selected native appearance asset. Preserve the source family geometry, constraints, type parameters and hosting. Record unsupported properties and do not claim renderer equivalence. Test separately in Revit 2025/2026/2027 before distribution.

Status: manifest implemented in web editor; desktop adapter and native RFA roundtrip NOT IMPLEMENTED / NOT TESTED. No native RFA import/export in browser.
