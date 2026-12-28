# Audio

## After a stall, continue the music from now
- When: many notes sound at once after the tab was in the background
- Why: a scheduler that catches up plays every note it missed
- Checked: tested, a stalled clock does not fire the missed notes (2026-12)
- Games: 1

## Treat sound as optional
- When: the browser refuses to start audio before the first touch
- Why: a refused start that is not caught can stop the whole game
- Checked: tested, a rejected resume leaves the game silent and running (2026-12)
- Games: 1

## Put a soft limiter on the master output
- When: engine, music and effects together crackle
- Why: loud sounds add up past full volume. Bend the curve near the top, and leave quiet sound alone
- Checked: tested, the curve's output stays under 0.98 of full volume, whatever goes in (2026-12)
- Games: 1

## Cap the number of sounds and free every node
- When: sound gets heavier the longer the game runs
- Why: each effect leaves nodes behind unless they are stopped and let go
- Checked: tested, engine and music stay near 40 nodes each and free them all (2026-12)
- Games: 1
