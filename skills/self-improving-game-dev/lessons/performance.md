# Performance

## Keep only a window of the endless world, and reuse its objects
- When: memory grows or the game stutters on long runs
- Why: road, traffic and scenery behind the player are never needed again. Take them from a pool and put them back
- Checked: tested, 100 km of road keeps a small fixed number of points and a long drive does not grow memory (2026-12)
- Games: 1

## Work out pickups and scenery from the seed instead of storing them
- When: an endless world needs to be the same each time it is drawn
- Why: a function of seed and position needs no memory, and it lets a test replay a run exactly
- Checked: tested, the same seed and input give the same run (2026-12)
- Games: 1

## Turn off culling for a mesh that a shader moves
- When: scenery vanishes at the edge of the picture on a bent or curved world
- Why: three.js decides what is visible from the position before the shader moves it
- Checked: seen, in a game that bends its road in the vertex shader (2026-12)
- Games: 1

## Draw the sky after the other solid things
- When: a sky shader costs too much
- Why: pixels already covered by the road and buildings are skipped, so the sky is worked out only where it shows
- Checked: seen, the picture is right, the time saved was not measured (2026-12)
- Games: 1

## Time a continuous run against game time on the actual rendering path
- When: more detailed assets look correct but gameplay slows on a software renderer
- Why: triangle counts and screenshots miss simulation slowdown; compare wall time with game duration while playing, and keep a cheaper playable quality option
- Checked: tested, bounded rendering, textures and LOD reduced a cloud software-rendered browser run from 3.37× to 2.47× wall/game time; 26 game seconds took 64.115 wall seconds including cloud/UI overhead, not phone FPS (2026-12)
- Games: 1
