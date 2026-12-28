# Self-improving game dev

A skill for AI coding agents that make video games. A game session starts by reading lessons from earlier games. It ends by writing down what it learned.

It is for three.js, web, phone, Unity and other engines. It is not for Roblox.

## How it improves itself

1. A session builds or fixes a game.
2. It writes a lesson with its evidence, tested, seen or read, in your local copy of the skill.
3. A checker looks at the form of the lesson and for private data.
4. The session shows you the exact text and asks if it may be published.
5. Only after your yes does it open a pull request.
6. The owner reads it and merges it, or not.

Nothing changes this GitHub repository without the owner's merge. The copy on your computer is different: a session can edit it. Copying a new version over it replaces local lessons that were not published, so publish or save them first.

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

`find` shows up to 5 lessons, best match first. `check` prints each problem with its file and line. It fails on a line it does not understand, and when there are no lessons.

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

## Limits

- The lessons so far come from one three.js phone racing game. That game has not been tried on a real phone.
- The skill is instructions. An agent can skip or misread them.
- The checker cannot recognise every private fact. A person has to read each change.
- The checker checks the form of the evidence, not whether it is true.

No affiliation with Anthropic.
