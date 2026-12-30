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

## Count the triangles the game camera really sees before adding more
- When: a detailed car or hero prop still looks plain in the game
- Why: the detail can sit where the camera never looks. Draw each triangle with its own number from the game camera, then compare triangles and pixels per part. For more on racing cars and streets, read https://github.com/jj-171717/self-improving-game-dev/blob/main/skills/realistic-3d-assets/references/racing-games.md
- Checked: tested, a chase camera saw about 7,600 of 78,900 triangles of one car; rims and brakes held 25,000 of them for under 0.1% of the car's pixels, the tail lamps held 100 (2026-12)
- Games: 1
