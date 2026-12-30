# What the best-looking racing games do with their models

Read this before you make or change cars, streets or lamps for a racing game. It was put together in 2026-12 from the store pictures of eight games, developer articles and one measurement.

How sure each rule is: **[seen]** in official store pictures (made to look good, so a game in motion can look plainer), **[read]** in a source at the end, **[tested]** measured, **[advice]** a conclusion that nobody has tested yet. Learn from pictures and talks. Never take models, textures, logos or real car designs out of a game.

## The games

| Game | Where | Look there for |
| --- | --- | --- |
| Forza Horizon 6 | Steam | night city, lamps, signs, paint |
| Forza Horizon 5 | Steam | far-off models, rooms behind windows |
| Need for Speed Heat | Steam | wet streets at night |
| Need for Speed Unbound | Steam | black parts, open wheels |
| Assetto Corsa Competizione and EVO | Steam | plain, believable light on race and road cars |
| Asphalt Legends | phones, Steam | a clear shape and strong colour on a small screen |
| CarX Street | phones, Steam | a dark street with one or two strong lights |

## Cars

1. **Spend triangles where the camera looks.** Draw the car with one colour per triangle from the real game camera and count what shows. [tested] On one car of 78,900 triangles a chase camera saw about 7,600. Rims and brakes had 25,000 triangles and almost no pixels, the tail lamps had 100.
2. **Build a lamp as a box, not as a glowing strip.** Dark bowl, then separate lit rings or bars, then a clear cover. The lit core is almost white, the rest deep red, and unlit parts still show. [seen: Forza Horizon 6, Need for Speed Heat] Forza Horizon 6 bends light in its lamp covers. [read 1] On a phone, a bowl with real depth plus a cover that only adds a reflection is the cheap version. [advice]
3. **Break up the paint.** The lower part of the bumper is black: diffuser, grille, exhaust tips, side skirts. One unbroken block of paint looks like a toy. [seen: all of them]
4. **Cut the shut lines.** Boot, bumper, doors, bonnet and fuel flap have thin, dark, even gaps, and the edges beside them are slightly round so that they catch a thin light. [seen]
5. **Fill the arch.** The tyre sits close under the wing. The rim has a bright lip, open spokes, and a disc and caliper behind them. The tyre is dull and never pure black. [seen]
6. **Let the paint mirror long, soft shapes.** Lamps and signs stretch along the body and bend with it, so a dent or a bad normal shows at once. Check the body with a striped picture as its surroundings. [seen, advice] Paint is two layers: colour with flakes, and a clear coat with its own highlight that reflects about 4% when seen straight on. [read 2]
7. **Keep glass almost black at night,** with a hint of seats, wheel and driver behind it. [seen]
8. **Put small true things where the eye rests:** a readable plate, badge, stickers, exhaust tips. They can be flat pictures. [seen]
9. **Give rivals their own shape.** Roof line, lamp pattern and wing must tell two cars apart as black shapes. Another colour is not another car. [seen]

## Streets

1. **Put the detail in the lowest two floors.** Shop fronts, awnings, machines, pipes and cables stand at street level; higher up, signs are enough. [seen: Forza Horizon 6]
2. **Stack signs of different sizes, colours and brightness,** also sideways over the pavement. They light the cars and the road. [seen: Forza Horizon 6, Need for Speed Heat]
3. **Build a window in three layers:** frame and glass, curtain or blind, room. The room is a baked picture with its own night light, up to eight rooms share one picture, and each building switches on and off at its own time. Far away it fades to one flat picture. [read 3]
4. **Make wet roads mirror in long upright streaks,** broken by the rough road, not as a clean mirror. [seen: Need for Speed Heat]
5. **Keep a colour in the dark.** Night is deep blue, purple or brown, with a few strong lights. [seen]

## Cost on a phone

1. **Join far things.** Forza Horizon 5 merges far objects, builds a new simple mesh round them and bakes their materials into one texture. Meshes with the same material are drawn in one call. [read 4]
2. **Mirror cheaply.** Even on consoles Forza Horizon 6 uses reflection cubes and screen reflections for the street, not ray tracing. [read 1]
3. **Take triangle numbers as a range, not a goal.** A games site says some Asphalt 9 cars have more than 90,000. [read 5] Forum numbers for phone racers start near 1,000. Studios rarely publish theirs. Measure on the phone.

## Check a car before it goes in

- [ ] Plain grey from the front, side, back and three-quarter: right shape, no holes.
- [ ] As a black shape it can't be mistaken for another car.
- [ ] Striped surroundings: the stripes run smoothly over the body.
- [ ] Night, game camera, real size: lamps have depth, the lower bumper is dark, the shut lines show.
- [ ] Triangles counted per part next to the pixels each part gets.
- [ ] Placed beside a store picture at the same angle: write down the three biggest differences and fix the first.
- [ ] Frame time on a real phone, before and after.

## Sources

1. https://en.wikipedia.org/wiki/Forza_Horizon_6
2. https://google.github.io/filament/Filament.md.html (clear coat model)
3. https://www.gamedeveloper.com/design/game-tech-deep-dive-a-window-into-playground-games-latest-shader-development
4. https://simplygon.com/blog/324fd07d-4706-4599-8e49-0521d739afe2
5. https://gamermatters.com/mobile-racer-asphalt-9-legends-sure-has-some-impressive-graphics/

Pictures: the Steam store pages of the games in the table.
