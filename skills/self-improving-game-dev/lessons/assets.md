# Assets

## Check what a model's licence leaves out, not only what it allows
- When: a free model is used in a game that will be sold
- Why: the model can be free to sell with a credit while the logos on it are not covered. Remove the logos and keep the credit in the game
- Checked: seen, in the licence notes of a CC BY 4.0 car model (2026-12)
- Games: 1

## Prefer CC0 libraries for materials
- When: surfaces need photo textures
- Why: CC0 asks for no credit and allows selling
- Checked: read, https://polyhaven.com/license
- Games: 0

## Add wear and uneven shine to surfaces
- When: realistic models still look fake
- Why: perfectly clean and even surfaces are rare in real life
- Checked: read, https://studioliddell.com/news/photorealism-in-games-a-guide-to-mastering-lifelike-rendering-techniques
- Games: 0

## Check Sculta bevel warnings even when strict geometry passes
- When: thin parts have edges that look different from the dimensions requested
- Why: the solver can clamp bevel widths without failing strict checks; reduce the width to fit and rebuild
- Checked: tested, two bevel warnings disappeared after narrowing the widths; all 36 constituent solids passed strict checks (2026-12)
- Games: 1

## Apply each GLB node transform, not just each unique mesh
- When: repeated model parts appear missing, stacked or incorrectly sized in a custom renderer
- Why: several nodes may share mesh data but have different translation and scale; transform normals with the inverse transpose
- Checked: tested, a 16-node export reused 11 meshes; transformed world bounds matched the expected dimensions (2026-12)
- Games: 1

## Verify UVs and textures separately, then round-trip the exported game asset
- When: a colored AI model must work in web and Unity
- Why: material factors alone contain no texture maps; use the same source, add UVs, convert as needed and compare bounds and triangle counts on reimport. Follow https://github.com/jj-171717/self-improving-game-dev/blob/main/skills/realistic-3d-assets/SKILL.md for the full asset workflow
- Checked: tested, three GLBs contained no UV attributes or images; Blender FBX reimport preserved all triangle counts, UV-bearing objects and bounds within 1 micrometre after UV creation (2026-12)
- Games: 1

## Preserve a hazard's warning contrast when replacing its placeholder mesh
- When: a more realistic obstacle is harder to read at gameplay distance
- Why: thin, dim markings can hide the intended action; compare the old and new asset at the same camera and light, then strengthen the markings without changing collision geometry
- Checked: tested, widening and brightening a warning symbol improved readability at the same 6 m view; bounds and 516 triangles stayed unchanged and the browser mission passed (2026-12)
- Games: 1
