# Why the skill works this way

Checked in December 2026. Each rule here comes from a source below. The numbers are from other tasks, such as office work and web search. Nobody has measured yet if this skill makes games better.

| What a source found | What the skill does |
| --- | --- |
| Skills written by people helped agents by 16.2 points on average. Skills that agents wrote from what they already knew, before trying the task, lost 1.3 points ([SkillsBench](https://arxiv.org/html/2602.12670v1)) | A lesson needs a check that ran in a real game |
| Using 2 or 3 skills helped most, and very long ones hurt ([SkillsBench](https://arxiv.org/html/2602.12670v1)) | A session picks at most 3 lessons, and SKILL.md stays under 100 lines |
| When a model keeps rewriting its memory, the memory can end up worse than none. Rewriting in place did the most damage, and deleting helped ([Zhang and others](https://arxiv.org/pdf/2605.12978)) | Lessons are added, deleted or replaced whole. The session's own record is kept |
| Accepting an edit only when a test score goes up, with few edits at a time, raised the average score from 58.8 to 82.3 ([SkillOpt](https://arxiv.org/html/2605.23904)) | `evals/` scores SKILL.md before and after a change |
| Remembering rejected edits helped too ([SkillOpt](https://arxiv.org/html/2605.23904)) | `evals/results.md` lists them |
| Such gains often shrink on tasks that are less alike ([process-level study](https://arxiv.org/pdf/2609.24663)) | A lesson moves into SKILL.md only after 2 games |
| In 155 game postmortems the design often went right (50%), and obstacles (37%) and the schedule (25%) went wrong. The authors advise prototypes and small plans ([Washburn and others](https://thomas-zimmermann.com/publications/files/washburn-icse-2016.pdf)) | Build the smallest playable version first |
| The best runs of a robot player can match real players better than its average runs ([study](https://arxiv.org/abs/2107.12061v1)) | `games.md` records both |
