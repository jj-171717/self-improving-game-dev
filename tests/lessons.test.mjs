import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = join(ROOT, 'skills', 'self-improving-game-dev');
const CLI = join(SKILL, 'scripts', 'lessons.mjs');
const GOOD = { When: 'w', Why: 'y', Checked: 'tested, ran it (2026-12)', Games: '1' };

const cli = (...args) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });

const lesson = (heading, fields = {}) => {
  const lines = Object.entries({ ...GOOD, ...fields })
    .filter(([, value]) => value !== null)
    .map(([name, value]) => `- ${name}: ${value}`);
  return `## ${heading}\n${lines.join('\n')}\n`;
};

/** Runs a command against throwaway lesson files. */
function onFiles(t, files, ...args) {
  const root = mkdtempSync(join(tmpdir(), 'lessons-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'lessons'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  return cli(...args, '--dir', join(root, 'lessons'));
}

function rejects(t, text, pattern, ...args) {
  const result = onFiles(t, { 'lessons/a.md': `# A\n\n${text}` }, 'check', ...args);
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stdout, pattern);
}

function accepts(t, text, ...args) {
  const result = onFiles(t, { 'lessons/a.md': `# A\n\n${text}` }, 'check', ...args);
  assert.equal(result.status, 0, result.stdout);
}

test('a good lesson passes and is counted', (t) => {
  const result = onFiles(t, { 'lessons/a.md': lesson('One') + lesson('Two') }, 'check');
  assert.equal(result.status, 0, result.stdout);
  assert.match(result.stdout, /OK: 2 lessons/);
});

test('each field must be there', (t) => {
  for (const name of Object.keys(GOOD)) {
    rejects(t, lesson('H', { [name]: null }), new RegExp(`a\\.md:3 missing ${name}`));
  }
});

test('each field must have a value', (t) => {
  for (const name of Object.keys(GOOD)) {
    rejects(t, lesson('H', { [name]: '' }), new RegExp(`a\\.md:\\d+ empty ${name}`));
  }
});

test('fields must be in order and not repeated', (t) => {
  const swapped = lesson('H').replace('- When: w\n- Why: y', '- Why: y\n- When: w');
  rejects(t, swapped, /out of order/);
  rejects(t, `${lesson('H')}- Games: 1\n`, /out of order or repeated/);
});

test('Checked starts with a known word', (t) => {
  rejects(t, lesson('H', { Checked: 'guessed, maybe' }), /a\.md:6 Checked must start/);
  rejects(t, lesson('H', { Checked: 'tested it (2026-12)' }), /Checked must start/);
});

test('read needs an https link and no games', (t) => {
  const link = 'read, https://example.com/home/page';
  accepts(t, lesson('H', { Checked: link, Games: '0' }));
  rejects(t, lesson('H', { Checked: 'read, a book', Games: '0' }), /needs an https link/);
  rejects(t, lesson('H', { Checked: link, Games: '1' }), /read needs Games: 0/);
});

test('tested and seen need at least one game', (t) => {
  rejects(t, lesson('H', { Games: '0' }), /tested needs Games of 1/);
  rejects(t, lesson('H', { Checked: 'seen, ok (2026-12)', Games: '0' }), /seen needs Games/);
});

test('Games is a whole number', (t) => {
  for (const Games of ['1.5', '-1', 'two']) {
    rejects(t, lesson('H', { Games }), /Games must be a whole number/);
  }
});

test('tested and seen need a month', (t) => {
  rejects(t, lesson('H', { Checked: 'tested, ran it' }), /tested needs \(YYYY-MM\)/);
  rejects(t, lesson('H', { Checked: 'seen, ok (2026)' }), /seen needs \(YYYY-MM\)/);
});

test('headings are unique across files, ignoring case and punctuation', (t) => {
  const files = { 'lessons/a.md': lesson('Do it!'), 'lessons/b.md': lesson('do  IT') };
  const result = onFiles(t, files, 'check');
  assert.equal(result.status, 1);
  assert.match(result.stdout, /b\.md:1 duplicate heading/);
});

test('headings are at most 100 characters', (t) => {
  accepts(t, lesson('x'.repeat(100)));
  rejects(t, lesson('x'.repeat(101)), /heading over 100/);
});

test('a file holds at most 25 lessons', (t) => {
  const many = (count) => Array.from({ length: count }, (_, i) => lesson(`H${i}`)).join('');
  accepts(t, many(25));
  rejects(t, many(26), /more than 25 lessons/);
});

/** Built from pieces so that the repository holds nothing that looks like a secret. */
const FAKES = [
  ['someone', '@', 'example', '.com'],
  ['gh', 'p_', 'a1'.repeat(18)],
  ['github', '_pat_', 'a1'.repeat(20)],
  ['s', 'k-', 'a1'.repeat(12)],
  ['AK', 'IA', 'A1'.repeat(8)],
  ['AI', 'za', 'a1'.repeat(18)],
  ['xo', 'xb-', '1234567890-abc'],
  ['-----BEGIN ', 'RSA PRIVATE', ' KEY-----'],
  ['pass', 'word = ', 'a1'.repeat(8)],
  ['api_', 'key: "', 'a1'.repeat(8), '"'],
  ['tok', 'en=', 'a1'.repeat(8)],
  ['/ho', 'me/', 'someone/game'],
  ['/Us', 'ers/', 'someone'],
  ['C:', '\\Us', 'ers\\someone'],
].map((pieces) => pieces.join(''));

test('secrets and private data are refused without being printed', (t) => {
  for (const fake of FAKES) {
    const result = onFiles(t, { 'lessons/a.md': lesson('H', { Why: fake }) }, 'check');
    assert.equal(result.status, 1, fake);
    assert.match(result.stdout, /a\.md:3 private data/);
    assert.ok(!result.stdout.includes(fake), 'the match was printed');
  }
});

test('SKILL.md is scanned too', (t) => {
  const result = onFiles(t, { 'lessons/a.md': lesson('H'), 'SKILL.md': FAKES[0] }, 'check');
  assert.equal(result.status, 1);
  assert.match(result.stdout, /SKILL\.md:1 private data: email/);
});

test('--never refuses words in any case', (t) => {
  const never = ['--never', 'Zed Game, bob'];
  rejects(t, lesson('H', { Why: 'made for BOB.' }), /--never word number 2/, ...never);
  rejects(t, lesson('H', { Why: 'in zed game' }), /--never word number 1/, ...never);
  accepts(t, lesson('H', { Why: 'a bo b' }), ...never);
});

test('find puts the best match first and handles plurals and -ing', (t) => {
  const files = {
    'lessons/feel.md': lesson('Walls matter') + lesson('Camera near a wall'),
  };
  const { stdout, status } = onFiles(t, files, 'find', 'CAMERAS', 'walls');
  assert.equal(status, 0);
  assert.ok(stdout.indexOf('Camera near a wall') < stdout.indexOf('Walls matter'), stdout);
  assert.match(stdout, /When: w[\s\S]*Why: y[\s\S]*Checked: tested[\s\S]*Games: 1/);
  assert.match(stdout, /File: feel\.md/);
  assert.match(onFiles(t, files, 'find', 'mattering').stdout, /Walls matter/);
});

test('find matches the topic name and shows at most 5', (t) => {
  const text = Array.from({ length: 8 }, (_, i) => lesson(`H${i}`)).join('');
  const { stdout } = onFiles(t, { 'lessons/audio.md': text }, 'find', 'audio');
  assert.equal(stdout.match(/^## /gm).length, 5);
});

test('find lists the topics when nothing matches', (t) => {
  const files = { 'lessons/a.md': lesson('H'), 'lessons/b.md': lesson('I') };
  const { stdout, status } = onFiles(t, files, 'find', 'zzz');
  assert.equal(status, 0);
  assert.match(stdout, /No lesson matches\. Topics: a, b/);
});

test('bad commands show the usage', () => {
  for (const args of [[], ['nope'], ['find'], ['check', '--bad'], ['check', '--never']]) {
    const result = cli(...args);
    assert.equal(result.status, 1, args.join(' '));
    assert.match(result.stderr, /usage:/);
  }
});

/** Checks files and expects a failure that names each pattern. */
function fails(t, files, patterns, ...args) {
  const result = onFiles(t, files, 'check', ...args);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  for (const pattern of patterns) assert.match(result.stdout, pattern);
  return result;
}

test('a byte order mark does not hide the first lesson', (t) => {
  const result = onFiles(t, { 'lessons/a.md': `\uFEFF${lesson('H')}` }, 'check');
  assert.equal(result.status, 0, result.stdout);
  assert.match(result.stdout, /OK: 1 lessons/);
});

test('every line that is not understood is reported', (t) => {
  const bad = ['text', '### H', '##H', '## ', '  - When: w', '- Other: x', '# Second', '* a'];
  for (const line of bad) {
    rejects(t, `${lesson('H')}${line}\n`, /a\.md:8 unknown line/);
  }
  rejects(t, `- When: w\n${lesson('H')}`, /a\.md:3 unknown line/);
  rejects(t, lesson('H').replaceAll('\n', '\r'), /a\.md:3 unknown line/);
});

test('a title is only allowed as the first non-blank line', (t) => {
  const result = onFiles(t, { 'lessons/a.md': `\n  \n# A\n${lesson('H')}` }, 'check');
  assert.equal(result.status, 0, result.stdout);
  fails(t, { 'lessons/a.md': `${lesson('H')}# A\n` }, [/a\.md:6 unknown line/]);
});

test('no lessons at all fails', (t) => {
  for (const files of [{}, { 'lessons/a.md': '# A\n' }]) {
    fails(t, files, [/no lessons found/]);
  }
});

test('files ending in .MD are read', (t) => {
  fails(t, { 'lessons/a.MD': lesson('H', { Why: null }) }, [/a\.MD:1 missing Why/]);
  const { stdout } = onFiles(t, { 'lessons/audio.MD': lesson('H') }, 'find', 'audio');
  assert.match(stdout, /## H/);
});

function usage(...args) {
  const result = cli(...args);
  assert.equal(result.status, 1, args.join(' '));
  assert.match(result.stderr, /usage:/, args.join(' '));
}

test('repeated, empty or option-like values show the usage', () => {
  for (const name of ['--never', '--dir']) {
    usage('check', name, 'a', name, 'b');
    usage('check', name, '');
    usage('check', name, '--x');
  }
  usage('check', '--never', ' , ');
  usage('check', '--never', '--dir', 'x');
});

test('--never finds a word inside a longer word, in any case', (t) => {
  for (const Why of ['moonrace_beta', 'MoonRace2', 'xMOONRACE']) {
    rejects(t, lesson('H', { Why }), /word number 1/, '--never', 'Moonrace');
  }
});

test('--never matches composed and decomposed letters', (t) => {
  const [composed, split] = ['Zo\u00eb', 'Zoe\u0308'];
  rejects(t, lesson('H', { Why: composed }), /word number 1/, '--never', split);
  rejects(t, lesson('H', { Why: split }), /word number 1/, '--never', composed);
});

const inSkill = (files) => ({ 'SKILL.md': 'x', 'lessons/a.md': lesson('H'), ...files });

test('every text file in the skill folder is scanned', (t) => {
  for (const name of ['notes.txt', 'scripts/deep/x.mjs', '.env', 'lessons/b.txt']) {
    const result = fails(t, inSkill({ [name]: FAKES[0] }), [/:1 private data: email/]);
    assert.ok(result.stdout.includes(basename(name)), result.stdout);
  }
  const wide = Buffer.from(`\uFEFF${FAKES[0]}`, 'utf16le');
  fails(t, inSkill({ 'wide.txt': wide }), [/wide\.txt:1 private data: email/]);
});

test('.git, node_modules and binary files are left out', (t) => {
  const files = inSkill({
    '.git/config': FAKES[0],
    'node_modules/x/a.js': FAKES[0],
    'picture.bin': `\0${FAKES[0]}`,
  });
  const result = onFiles(t, files, 'check');
  assert.equal(result.status, 0, result.stdout);
  assert.match(result.stdout, /picture\.bin not scanned: not a text file/);
});

test('without SKILL.md only the lessons folder is scanned', (t) => {
  const files = { 'lessons/a.md': lesson('H'), 'notes.txt': FAKES[0] };
  assert.equal(onFiles(t, files, 'check').status, 0);
  fails(t, { ...files, 'lessons/b.txt': FAKES[0] }, [/b\.txt:1 private data/]);
});

test('file and folder names are scanned without being printed', (t) => {
  for (const name of ['zedgame.txt', 'zedgame/x.txt', 'lessons/zedgame.md']) {
    const files = inSkill({ [name]: lesson('I', { Why: null }) });
    const result = fails(t, files, [/private data in file name: --never/], '--never', 'zedgame');
    assert.ok(!result.stdout.includes('zedgame'), result.stdout);
  }
});

test('the script does not trip on itself', (t) => {
  const script = { 'scripts/lessons.mjs': readFileSync(CLI, 'utf8') };
  assert.equal(onFiles(t, inSkill(script), 'check').status, 0);
  fails(t, inSkill({ 'scripts/other.mjs': FAKES[0] }), [/other\.mjs:1 private data/]);
});

function clearError(result, pattern) {
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, pattern);
  assert.doesNotMatch(result.stderr, /\n\s+at /);
}

test('--dir at a file or a missing path gives a clear message', () => {
  for (const command of [['check'], ['find', 'x']]) {
    clearError(cli(...command, '--dir', CLI), /No lessons folder at/);
    clearError(cli(...command, '--dir', join(ROOT, 'missing')), /No lessons folder at/);
  }
});

test('a folder named like a lesson file gives a clear message', (t) => {
  for (const command of [['check'], ['find', 'x']]) {
    const files = { 'lessons/x.md/inner.txt': 'a' };
    clearError(onFiles(t, files, ...command), /Not a file: .*x\.md/);
  }
});

test('the shipped lessons pass', () => {
  const result = cli('check');
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('SKILL.md is short and named after its folder', () => {
  const text = readFileSync(join(SKILL, 'SKILL.md'), 'utf8');
  assert.ok(text.trimEnd().split('\n').length < 100);
  const front = text.match(/^---\n([\s\S]*?)\n---/)[1];
  assert.equal(front.match(/^name: (.+)$/m)[1], basename(SKILL));
});

const HEADER = '# Games\n\nText.\n\n| Game | Kind |\n| --- | --- |\n';
const withGames = (rows) => inSkill({ 'games.md': `${HEADER}${rows}` });

test('a whole games table passes, and so does a missing games.md', (t) => {
  for (const files of [inSkill({}), withGames('| 1 (2026-12) | a \\| b |\n| 2 | c |\n\nEnd.\n')]) {
    const result = onFiles(t, files, 'check');
    assert.equal(result.status, 0, result.stdout);
  }
});

test('every row has as many cells as the header', (t) => {
  fails(t, withGames('| 1 |\n'), [/games\.md:7 row has 1 cells, header has 2/]);
  fails(t, withGames('| 1 | a | b |\n'), [/games\.md:7 row has 3 cells/]);
  fails(t, withGames('| 1 | a |\n2 | b | c\n'), [/games\.md:8 row has 3 cells/]);
  fails(t, inSkill({ 'games.md': '| Game | Kind |\n| --- |\n' }), [/games\.md:2 row has 1/]);
});

test('no cell is empty', (t) => {
  fails(t, withGames('| 1 |  |\n'), [/games\.md:7 empty cell/]);
});

test('game numbers count 1, 2, 3 without gaps', (t) => {
  fails(t, withGames('| 2 | a |\n'), [/games\.md:7 game number must be 1/]);
  fails(t, withGames('| 1 | a |\n| 3 | b |\n'), [/games\.md:8 game number must be 2/]);
  fails(t, withGames('| 1 | a |\n| 1 | b |\n'), [/games\.md:8 game number must be 2/]);
  fails(t, withGames('| one | a |\n'), [/games\.md:7 game number must be 1/]);
  fails(t, withGames('| 1 | a |\n\n| 3 | b |\n'), [/games\.md:9 game number must be 2/]);
});

test('games.md without a table fails', (t) => {
  fails(t, inSkill({ 'games.md': '# Games\n' }), [/games\.md:1 no table/]);
});

const SEPARATOR = /games\.md:\d+ the row under the header must be ---/;

test('the row after the header is a separator', (t) => {
  const table = (rest) => inSkill({ 'games.md': `| Game | Kind |\n${rest}` });
  fails(t, table('| 1 | a |\n'), [SEPARATOR]);
  fails(t, table(''), [SEPARATOR]);
  fails(t, table('\n| --- | --- |\n| 1 | a |\n'), [SEPARATOR]);
});

test('a line with a pipe outside the table is reported', (t) => {
  const outside = (line) => new RegExp(`games\\.md:${line} pipe outside the table`);
  fails(t, withGames('| 1 | a |\n\n2 | b\n'), [outside(9)]);
  fails(t, withGames('| 1 | a |\n\n| 2 | b |\n'), [outside(9)]);
  fails(t, inSkill({ 'games.md': `a | b\n\n${HEADER}| 1 | a |\n` }), [outside(1)]);
});
