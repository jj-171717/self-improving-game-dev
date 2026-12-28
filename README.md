# Self-improving game dev

A skill for AI coding agents that make video games. A game session starts by reading lessons from earlier games. It ends by writing down what it learned.

It is for three.js, web, phone, Unity and other engines. It is not for Roblox.

## How it improves itself

1. A session builds or fixes a game. For a new game, it takes the `Next target` of the newest row in `games.md` as a goal.
2. It writes a lesson with its evidence, tested, seen or read, in your local copy of the skill.
3. When a game is finished or handed to players, it adds the game's row to `games.md`, with the next target.
4. A checker looks at the form of the lessons and the table, and for private data.
5. The session shows you the exact text of the lessons and the row, and asks if they may be published.
6. Only after your yes does it open a pull request.
7. The owner reads it and merges it, or not.

[games.md](skills/self-improving-game-dev/games.md) has the same measures for every game, so you can see if the games get better.

Nothing changes this GitHub repository without the owner's merge. The copy on your computer is different: a session can edit it. Copying a new version over it replaces local lessons and `games.md` rows that were not published, so publish or save them first.

## Install

Claude Code:

```sh
git clone https://github.com/jj-171717/self-improving-game-dev
mkdir -p ~/.claude/skills
cp -r self-improving-game-dev/skills/self-improving-game-dev ~/.claude/skills/
```

claude.ai: zip the folder `skills/self-improving-game-dev` and upload the zip in the skills settings. The folder itself must be in the zip. Code execution must be turned on. The menu is changing, so see [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude). When this was written it was either Customize > Skills, or Plugins in the sidebar.

## Commands

Node 20 or newer. No packages to install. Run these in the skill folder.

```sh
node scripts/lessons.mjs find camera wall
node scripts/lessons.mjs check
node scripts/lessons.mjs check --never "game title,owner name"
```

`find` shows up to 5 lessons, best match first. `check` also checks the table of `games.md`. It prints each problem with its file and line. It fails on a line it does not understand, and when there are no lessons.

`check` looks for private data in every text file and file name of the skill folder, apart from `.git` and `node_modules`. Without a `SKILL.md` above the lessons folder, it looks only in the lessons folder. A binary file is named as not scanned, so look at it yourself.

`--never` takes words separated by commas. It ignores case and finds a word also inside a longer one, so `moonrace` catches `MoonRace2`. A short word can hit by accident.

To run the tests, from the repository root:

```sh
node --test tests/*.test.mjs
```

## Add a lesson

Add it to a topic file in `skills/self-improving-game-dev/lessons/`.

```markdown
## The advice itself, in at most 100 characters
- When: what you see
- Why: the cause
- Checked: tested, what ran and what it showed (YYYY-MM)
- Games: 1
```

Apart from lessons, a topic file holds only blank lines and one `# title` at the top. Each field is one line. `Checked` starts with `tested,`, `seen,` or `read,`. A `read` lesson needs an https link and `Games: 0`. A file holds at most 25 lessons. Leave out names, titles, keys and paths. Run `check`, then open a pull request. The full rules are in [SKILL.md](skills/self-improving-game-dev/SKILL.md).

## Changes to the skill

- [evals/](evals/README.md): a small task to score a change to `SKILL.md` before you keep it.
- [evals/results.md](evals/results.md): what was changed, the scores, and if it was kept.
- [RESEARCH.md](RESEARCH.md): the research behind the skill.

## Limits

- The lessons so far come from one three.js phone racing game and a few published sources. That game has not been tried on a real phone.
- Only the Learn step was tested: what a session writes down, leaves out and keeps. Nobody has tested whether games get better.
- The skill is instructions. An agent can skip or misread them.
- The checker cannot recognise every private fact. A person has to read each change.
- The checker checks the form of the evidence, not whether it is true.

No affiliation with Anthropic.
