# BIM Specialist — Multidisciplinary catalog standard

## Scope
This is a design and QA checklist, not evidence of 100 human reviewers or completed engineering certification. The existing catalog is generic parametric web generators; do not advertise native RFA, verified Revit connectors, photometry, structural capacity or code compliance without evidence.

## Catalog contract
Keep id, title, ar, category, url, preview immutable where practical. Use a unique stable library code (default BS-<uppercase id>), not a manufacturer part number. Set discipline explicitly for new families: Architecture, Structural, Interior Design, Electrical, Mechanical, HVAC, Plumbing, Piping, Fire Protection, Lighting, Landscape, Infrastructure, ELV & ICT, Special Equipment, Generic Models. Unknown records must be visible as Unclassified until reviewed. Existing category fallback is maintained for compatibility. Primary discipline is a navigation label, not necessarily the native Revit category.

Optional verified metadata fields: code, manufacturerCode, manufacturer, keywords (string array), revitCategory, mounting (array of Wall/Floor/Ceiling/Face/Work plane/Free-standing), formats (array of actual exports), classification (string with scheme and edition), verificationStatus (factual test status). Future fields: dimensions with units and bounds, materials, technicalSpecs with source/unit, revitVersions tested, connectors and system data, LOD/LOI with evidence, file sizes, revision, date, source and license. Omit unknown values, never invent them. Keep original generator and download links. Add translations and use actual model geometry as cover. Document conceptual references separately. Do not repeat geometry with just color changes.

## 100-point multidisciplinary review matrix
Each numbered item is an acceptance check, not a completed test. Mark PASS/FAIL/NOT TESTED/NOT APPLICABLE with evidence and date before release.
### Architecture
1. Correct wall/floor/roof host
2. Door/window opening relationship
3. Realistic dimensions
4. Clearance and access
5. Material layers identified
6. Section geometry consistent
7. Architectural category accurate
8. Installation orientation
9. Parametric bounds
10. Documentation matches geometry
### Structural
11. Correct element type
12. Local axes defined
13. Units checked
14. Cross-section geometry
15. Connection detail assumptions
16. Reinforcement geometry if present
17. No unsupported strength claims
18. Analytical model status
19. Load capacity evidence if claimed
20. Engineer review required where applicable
### MEP HVAC and mechanical
21. Equipment function correct
22. Duct dimensions
23. Flow direction
24. Connection sizes
25. Connector presence verified
26. Maintenance envelope
27. Pressure data sourced
28. Equipment operating bounds
29. System assignment checked
30. No invented performance ratings
### Plumbing and piping
31. Nominal diameter vs actual diameter
32. Fitting angle correct
33. Pipe wall geometry
34. Connection orientation
35. Slope assumptions
36. Valve operating clearance
37. Material specification source
38. Pressure class evidence
39. System type accuracy
40. Insulation clearance
### Electrical, ELV and lighting
41. Voltage source if stated
42. Power source if stated
43. Circuit connector verified if claimed
44. Mounting type
45. Cable route clearance
46. Luminaire optical data source
47. IES file only if valid
48. IP rating evidence
49. CCT and CRI sourced
50. ELV system category correct
### Fire, infrastructure and landscape
51. Fire classification evidence
52. Fire device coverage not inferred
53. Safety clearances documented
54. Civil coordinate assumptions
55. Site scale and units
56. Outdoor suitability sourced
57. Plant size plausible
58. Equipment support documented
59. Accessibility assumptions disclosed
60. No certification without evidence
### BIM data and classification
61. Stable unique ID
62. Stable unique library code
63. Manufacturer code distinct
64. Primary discipline present
65. Category valid
66. Bilingual title accurate
67. Keywords meaningful
68. Classification scheme and edition
69. File type accurately declared
70. Revision and verification status
### Geometry and export QA
71. Default geometry generated
72. Min parameters tested
73. Max parameters tested
74. Invalid input handled
75. No unintended intersections
76. No disconnected pieces
77. Actual cover matches output
78. Material export verified
79. Each advertised format opened
80. Revit version tested before claims
### UX, accessibility and localization
81. Search by name
82. Search by library code
83. Arabic search
84. Discipline count correct
85. Category filter works
86. Reset clears state
87. Empty results explained
88. Keyboard navigation
89. Mobile layout
90. RTL direction
### Performance, release and security
91. Pagination correct
92. Lazy image loading
93. Broken image fallback
94. Generator links intact
95. Offline ZIP contents verified
96. No external secrets
97. Safe user input rendering
98. No duplicate geometry
99. Deployment and smoke tests
100. Rollback commit documented

## Reference sites
BIMsmith Market — search and product filters; BIMobject — browse and collections; iGuzzini — technical sections and product codes; BIM&CO — multidiscipline content and data. Use original interface and content; do not copy proprietary assets. 
