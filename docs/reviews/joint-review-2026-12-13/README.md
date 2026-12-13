# Default assembly joint review · 13 December 2026

Source baseline 6de7ea5 with the repairs in this changeset. Standard v1.0. All 44 designs remain under review. The concept boards are preserved. The identifiers and the hashes of the boards and OBJ inputs are recorded in [pairs.json](pairs.json).

## Findings

The earlier release report flagged 373 overlapping aligned box pairs across 43 default models. The revised export audit found zero such pairs in the same 43 models and Holographic Professor. The latter must use its screen shape for the wall test. No blanket overlap exceptions were added.

The transforming bench backrest cut into the seat in the original assembly. Its offset now accounts for half the panel thickness plus 2 mm. The angle test checks the rear seat plane at the minimum, default and maximum control sets. On the reading chair and lean stool the rails now stop below the webbing or saddle shell.

A visual comparison of the default model views to the concept boards revealed remaining differences. Expandable Archive lacks the reference's front handwheels. The default AI booth has a simplified seat. The sliding panels lack the reference's framed artwork. The workshop and review tables omit some surrounding room furniture. References are not orthographic dimension sources. No visual acceptance is implied.

## Measurement scope

Local Chromium default geometry in millimetres. The browser export test checks downloaded OBJ files. An additional independent pass read the default OBJ API output, used axis-aligned bounds with over 0.5 mm common extent per axis, and intersected eligible solids using Manifold3D 4.0.0. Quads use a fixed diagonal and larger faces use projected earcut triangulation. The volume test uses single precision vertices. Positive means calculated overlap above 0.00001 mm³, not a physical tolerance. Rows in pairs.json list the two part names and volume in mm³. Small volumes, nonplanar faces, thin layers, penetrations, foliage, fixings, anatomy and intended joints require individual review. This procedure does not certify topology, moving clearances, host compatibility, product safety or fabrication. No native Revit session was available.

| Design | Extents X × Y × Z (mm) | Parts | Candidates | Positive | Largest pair by volume |
|---|---|---:|---:|---:|---|
| [kinetic-exhibit](../../../families/kinetic-exhibit/index.html) | 6000.0 × 900.0 × 3500.0 | 204 | 407 | 287 | toothed_disc_10 / hub_10 |
| [smart-garden](../../../families/smart-garden/index.html) | 2400.0 × 500.0 × 2400.0 | 527 | 2236 | 804 | reservoir_cabinet / return_riser_1 |
| [smart-book-wall](../../../families/smart-book-wall/index.html) | 3051.0 × 450.0 × 2400.0 | 537 | 0 | 0 | None in screen |
| [one-minute-museum](../../../families/one-minute-museum/index.html) | 1000.0 × 870.0 × 1850.0 | 23 | 2 | 2 | Main_gear_121 / Gear_hub_251 |
| [future-archive](../../../families/future-archive/index.html) | 6000.0 × 1620.0 × 3200.0 | 568 | 512 | 512 | Main_gear_7953 / Gear_hub_8083 |
| [reception-desk](../../../families/reception-desk/index.html) | 3600.0 × 850.0 × 1100.0 | 16 | 0 | 0 | None in screen |
| [magnetic-lab](../../../families/magnetic-lab/index.html) | 3200.0 × 1500.0 × 1377.0 | 135 | 37 | 22 | support_1_3_crossbar / support_1_3_post |
| [holographic-professor](../../../families/holographic-professor/index.html) | 1400.0 × 1400.0 × 2500.0 | 142 | 189 | 142 | avatar_hips / thigh_1 |
| [floating-books](../../../families/floating-books/index.html) | 4368.0 × 2769.6 × 1177.23 | 75 | 0 | 0 | None in screen |
| [transforming-bench](../../../families/transforming-bench/index.html) | 3600.0 × 708.38 × 783.38 | 46 | 112 | 108 | Backrest / Pivot_pin_0 |
| [amphitheatre-module](../../../families/amphitheatre-module/index.html) | 3600.0 × 2706.0 × 712.0 | 9 | 0 | 0 | None in screen |
| [digital-sand-table](../../../families/digital-sand-table/index.html) | 2400.0 × 1200.0 × 1520.0 | 12 | 1 | 1 | Sand_surface / Projection_mast |
| [ai-conversation-booth](../../../families/ai-conversation-booth/index.html) | 1400.0 × 1100.0 × 2300.0 | 8 | 0 | 0 | None in screen |
| [moss-sculpture-wall](../../../families/moss-sculpture-wall/index.html) | 2400.0 × 180.0 × 2400.0 | 40 | 59 | 59 | Backing / Moss_mound_1_1 |
| [solar-learning-station](../../../families/solar-learning-station/index.html) | 1200.0 × 825.4 × 1442.74 | 51 | 94 | 28 | A_frame_-1_-1 / A_frame_-1_1 |
| [book-arch](../../../families/book-arch/index.html) | 2100.0 × 320.0 × 2400.0 | 20 | 15 | 10 | Outer_arch / Radial_divider_4 |
| [expandable-archive](../../../families/expandable-archive/index.html) | 4800.0 × 450.0 × 2400.0 | 52 | 0 | 0 | None in screen |
| [giant-pendulum](../../../families/giant-pendulum/index.html) | 1666.0 × 582.02 × 2400.0 | 25 | 12 | 12 | Bob / Pendulum |
| [acoustic-meeting-pod](../../../families/acoustic-meeting-pod/index.html) | 2400.0 × 1800.0 × 2500.0 | 12 | 0 | 0 | None in screen |
| [expandable-classroom](../../../families/expandable-classroom/index.html) | 4250.0 × 800.0 × 2500.0 | 11 | 0 | 0 | None in screen |
| [transparent-collaboration-pod](../../../families/transparent-collaboration-pod/index.html) | 2540.0 × 1840.0 × 2540.0 | 22 | 0 | 0 | None in screen |
| [modular-podcast-booth](../../../families/modular-podcast-booth/index.html) | 2400.0 × 1800.0 × 2500.0 | 21 | 4 | 4 | Mic_-1 / Mic_arm_-1 |
| [sliding-exhibition-wall](../../../families/sliding-exhibition-wall/index.html) | 3950.0 × 300.0 × 2500.0 | 12 | 0 | 0 | None in screen |
| [foldable-study-station](../../../families/foldable-study-station/index.html) | 936.0 × 611.82 × 659.0 | 26 | 26 | 21 | Desk / Hinge |
| [infinity-mirror-portal](../../../families/infinity-mirror-portal/index.html) | 2080.0 × 660.0 × 2500.0 | 26 | 0 | 0 | None in screen |
| [reading-lounge-chair](../../../families/reading-lounge-chair/index.html) | 566.4 × 486.66 × 843.27 | 29 | 54 | 46 | Front_post_-1 / Seat_cushion |
| [perching-lean-stool](../../../families/perching-lean-stool/index.html) | 562.74 × 486.69 × 740.67 | 17 | 35 | 30 | Seat_cushion / Back_stile_-1 |
| [mobile-flip-top-table](../../../families/mobile-flip-top-table/index.html) | 1800.0 × 800.0 × 749.64 | 39 | 30 | 30 | Pivot_axle_-1 / Column_-1 |
| [media-review-table](../../../families/media-review-table/index.html) | 1800.0 × 800.0 × 755.0 | 6 | 0 | 0 | None in screen |
| [triangular-link-table](../../../families/triangular-link-table/index.html) | 1534.13 × 1330.06 × 750.0 | 22 | 7 | 3 | Centre_connector / Worktop_1 |
| [angled-feature-bookcase](../../../families/angled-feature-bookcase/index.html) | 1607.0 × 564.26 × 1800.0 | 57 | 0 | 0 | None in screen |
| [double-faced-bookstack](../../../families/double-faced-bookstack/index.html) | 1600.0 × 350.0 × 1800.0 | 7 | 0 | 0 | None in screen |
| [feature-book-tower](../../../families/feature-book-tower/index.html) | 1600.0 × 350.0 × 1800.0 | 8 | 0 | 0 | None in screen |
| [integrated-shelf-bench](../../../families/integrated-shelf-bench/index.html) | 1600.0 × 690.0 × 1800.0 | 91 | 9 | 8 | Book_shelf_0 / Loose_pillow |
| [step-bookshelf-seating](../../../families/step-bookshelf-seating/index.html) | 1600.0 × 1095.0 × 1800.0 | 93 | 6 | 6 | Shelf_foliage_3 / Shelf_foliage_0 |
| [brainstorm-table-with-writable-top](../../../families/brainstorm-table-with-writable-top/index.html) | 2400.0 × 1400.0 × 954.0 | 8 | 0 | 0 | None in screen |
| [project-review-table](../../../families/project-review-table/index.html) | 2400.0 × 1400.0 × 1640.0 | 13 | 0 | 0 | None in screen |
| [standing-huddle-table](../../../families/standing-huddle-table/index.html) | 2400.0 × 1400.0 × 1225.5 | 12 | 0 | 0 | None in screen |
| [peer-learning-bench-system](../../../families/peer-learning-bench-system/index.html) | 2489.98 × 1274.0 × 774.0 | 37 | 26 | 17 | Foliage_1 / Foliage_3 |
| [u-shape-workshop-table](../../../families/u-shape-workshop-table/index.html) | 2400.0 × 1372.0 × 950.0 | 14 | 0 | 0 | None in screen |
| [split-team-table](../../../families/split-team-table/index.html) | 2388.0 × 1400.0 × 1225.5 | 15 | 0 | 0 | None in screen |
| [kinetic-seating-wall](../../../families/kinetic-seating-wall/index.html) | 2600.0 × 970.0 × 1200.0 | 120 | 218 | 193 | Timber_backpanel / Back_cushion_4 |
| [charging-lounge-hub](../../../families/charging-lounge-hub/index.html) | 2589.6 × 854.07 × 1232.0 | 48 | 137 | 51 | Planter_trough / Back_cushion_2 |
| [sculptural-landmark-bench](../../../families/sculptural-landmark-bench/index.html) | 2600.0 × 1000.0 × 1200.0 | 110 | 0 | 0 | None in screen |
