# Testing

## Let a robot with human limits play many runs to measure difficulty
- When: nobody knows if the game is fair, too hard or too easy
- Why: a perfect robot proves nothing. Give it 0.2 to 0.25 s of delay, a little aiming error and a limited view ahead, then look at the median run
- Checked: tested, 80 runs of a robot with 0.2 s of delay exposed a place where a player could hide for free (2026-12)
- Games: 1

## Test that the safest boring move does not win
- When: a score or survival game seems balanced
- Why: players find the spot where nothing can hit them. Script it (hug the edge, never steer, always brake) and require that it fails
- Checked: tested, a test holds the player at each edge of the road and requires the run to end (2026-12)
- Games: 1

## Check every random level for a way through
- When: obstacles or traffic are placed at random
- Why: rare unfair layouts never show up in a few hand-played runs
- Checked: tested, a script drove 20 km of traffic and required no overlaps and always an open way (2026-12)
- Games: 1

## Run the same input at different frame rates and compare
- When: the game feels different on another device
- Why: rules that use the frame time directly drift apart. Use a fixed step, and cap the longest frame so a stalled tab does not jump ahead
- Checked: tested, the same input at 60 and 240 steps a second ends in nearly the same place (2026-12)
- Games: 1

## Have someone with fresh eyes review the game before it is called done
- When: the builder's own tests all pass
- Why: the builder tests what they thought of
- Checked: seen, a separate reviewer reported 8 findings after the tests were green (2026-12)
- Games: 1

## Judge difficulty by the robot's best runs, not only its average
- When: robot scores do not match how hard real players find a level
- Why: an average robot fails in ways people do not, so its best runs can be closer to real players
- Checked: read, https://arxiv.org/abs/2107.12061v1
- Games: 0

## Probe GPU capability and confirm the active rendering path before visual QA
- When: a game has a high-quality renderer and a fallback for weaker devices
- Why: fallback gameplay can pass without ever loading the richer renderer; probe the required GPU features on the test device and keep functional and visual results separate
- Checked: tested, a managed browser lacked WebGL2; three missions passed on the fallback, while the richer PBR renderer remained visually unverified (2026-12)
- Games: 1
