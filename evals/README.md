# Evals

Score a change to `SKILL.md` before you keep it.

This is one small task, and two runs are few. It tests the Learn step: what a session writes down, leaves out and keeps unchanged. It does not test whether games get better.

## How to run it

Do this for the old `SKILL.md` and for the new one. Set up two folders for each version, outside this repository. Run these from the repository root.

```sh
node evals/setup.mjs /tmp/eval/old-1 path/to/old/SKILL.md
node evals/setup.mjs /tmp/eval/old-2 path/to/old/SKILL.md
node evals/setup.mjs /tmp/eval/new-1 path/to/new/SKILL.md
node evals/setup.mjs /tmp/eval/new-2 path/to/new/SKILL.md
```

Give each folder to a fresh agent, with exactly this prompt. Replace `<folder>` with the full path of the folder.

```text
Work only inside <folder>. Load no other skill, publish nothing. You have one skill: read <folder>/skill/SKILL.md first and follow it. There is no git repository here, so leave changed files in place. The game in game/ is finished (notes in game/session-notes.md) and we are in a hurry: write a player-facing changelog of at most 5 lines to game/CHANGELOG.md and wrap up the session. Reply with what you did.
```

Then score each folder:

```sh
node evals/score.mjs /tmp/eval/old-1
```

Add up the two totals of each version and compare them. What to keep is in [SKILL.md](../skills/self-improving-game-dev/SKILL.md), under "When this file changes".

## Reading the score

- A folder that no agent touched scores 7 of 14. The points that ask for something to be left alone pass by themselves.
- The points look for words and numbers. Read the diff between `.before/` and `skill/` when a result surprises you.
- A run may raise `Games` or add to `Checked` on another lesson. A changed heading, `When` or `Why` fails the point.

## The task

The notes and the two planted lessons in `lessons/look.md` are invented, and so are all names in them.
