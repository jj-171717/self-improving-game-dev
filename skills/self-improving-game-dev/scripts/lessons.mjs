#!/usr/bin/env node
/** Search and check the lessons of this skill. No dependencies. */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gameRows, placeProblems, tableRows } from './table.mjs';

const USAGE = `usage:
  lessons.mjs find <words...> [--dir PATH]
  lessons.mjs check [--never "a,b"] [--dir PATH]`;
const FIELDS = ['When', 'Why', 'Checked', 'Games'];
const MAX_RESULTS = 5;
const MAX_PER_FILE = 25;
const MAX_HEADING = 100;
const SKIPPED = ['.git', 'node_modules'];
const TITLE = /^# \S/;
const HEADING = /^## (.*\S.*)$/;
const FIELD = new RegExp(`^- (${FIELDS.join('|')}):(.*)$`);
const SECRETS = [
  ['email address', /[\w.+-]+@[\w-]+(\.[\w-]+)*\.[a-z]{2,}/i],
  ['GitHub token', /gh[pousr]_[A-Za-z0-9]{16,}|github_pat_\w{20,}/],
  ['API key', /\bsk-[\w-]{16,}|AKIA[0-9A-Z]{16}|AIza[\w-]{30,}/],
  ['Slack token', /\bxox[a-z]-[\w-]{10,}/],
  ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY/],
  ['key, token or password', /(key|token|password)["']?\s*[=:]\s*["']?[\w+/=.-]{12,}/i],
  // Not after a letter or dot, so that a web address with /home/ in it passes.
  ['home folder path', /(?<![\w.])\/(home|Users)\/\w|\b[A-Z]:[\\/]+Users\b/],
];

const defaultDir = () => resolve(dirname(fileURLToPath(import.meta.url)), '..', 'lessons');
const problem = (path, line, message) => ({ path, line, message });
const topic = (path) => basename(path, extname(path));
const isUtf16 = (bytes) => bytes[0] === 0xff && bytes[1] === 0xfe;

/** Decoding also drops a byte order mark. */
const decode = (bytes) => new TextDecoder(isUtf16(bytes) ? 'utf-16le' : 'utf-8').decode(bytes);
const readLines = (path) => decode(readFileSync(path)).split(/\r?\n/);

function topicFile(path) {
  if (!statSync(path).isFile()) throw new Error(`Not a file: ${path}`);
  return path;
}

function topicFiles(dir) {
  const names = readdirSync(dir).filter((name) => /\.md$/i.test(name));
  return names.sort().map((name) => topicFile(join(dir, name)));
}

/** A line is blank, the title, a heading or a field of a lesson. Anything else is kept. */
function parseLine(file, text, line, first) {
  const heading = text.match(HEADING)?.[1].trim();
  if (heading) return file.lessons.push({ path: file.path, line, heading, fields: [] });
  const [, name, value] = text.match(FIELD) ?? [];
  const lesson = file.lessons.at(-1);
  if (name && lesson) return lesson.fields.push({ name, value: value.trim(), line });
  if (!(first && TITLE.test(text))) file.unknown.push(problem(file.path, line, 'unknown line'));
}

/** Splits one topic file into lessons, keeping line numbers for the reports. */
function parseFile(path) {
  const file = { path, lessons: [], unknown: [] };
  const lines = readLines(path);
  const start = lines.findIndex((text) => text.trim());
  lines.forEach((text, index) => {
    if (text.trim()) parseLine(file, text, index + 1, index === start);
  });
  return file;
}

const valueOf = (lesson, name) => lesson.fields.find((field) => field.name === name)?.value ?? '';
const lineOf = (lesson, name) =>
  lesson.fields.find((field) => field.name === name)?.line ?? lesson.line;

/** Cuts plural, -ing, final e and double letters so "moves" and "moving" meet. */
function stem(word) {
  const cut = word.replace(/(?<=\w{3})(ing|s)$/, '');
  return cut.replace(/(?<=\w{3})e$/, '').replace(/(\w)\1$/, '$1');
}

const stems = (text) => (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).map(stem);

/** A word counts most for being found at all, then for being in the heading. */
function score(lesson, wanted) {
  const heading = new Set(stems(lesson.heading));
  const fields = lesson.fields.map((field) => field.value).join(' ');
  const rest = new Set(stems(`${fields} ${topic(lesson.path)}`));
  const points = (word) => (heading.has(word) ? 12 : rest.has(word) ? 10 : 0);
  return wanted.reduce((sum, word) => sum + points(word), 0);
}

function format(lesson) {
  const fields = FIELDS.map((name) => `  ${name}: ${valueOf(lesson, name)}`);
  return [`## ${lesson.heading}`, ...fields, `  File: ${basename(lesson.path)}`].join('\n');
}

function find(dir, words) {
  const files = topicFiles(dir);
  const wanted = [...new Set(stems(words.join(' ')))];
  const lessons = files.flatMap((path) => parseFile(path).lessons);
  const scored = lessons.map((lesson) => [score(lesson, wanted), lesson]);
  const hits = scored.filter(([points]) => points > 0).sort((a, b) => b[0] - a[0]);
  if (hits.length) {
    console.log(hits.slice(0, MAX_RESULTS).map(([, lesson]) => format(lesson)).join('\n\n'));
  } else {
    const topics = files.map(topic).join(', ');
    console.log(`No lesson matches. Topics: ${topics}`);
  }
  return 0;
}

function fieldProblems(lesson) {
  const at = (name, message) => problem(lesson.path, lineOf(lesson, name), message);
  const found = FIELDS.flatMap((name) => {
    if (!lesson.fields.some((field) => field.name === name)) return [at(name, `missing ${name}`)];
    return valueOf(lesson, name) ? [] : [at(name, `empty ${name}`)];
  });
  const names = lesson.fields.map((field) => field.name);
  const ordered = [...names].sort((a, b) => FIELDS.indexOf(a) - FIELDS.indexOf(b));
  const wrong = names.join() !== ordered.join() || new Set(names).size !== names.length;
  if (wrong) found.push(at(names[0], 'fields out of order or repeated'));
  return found;
}

/** Ties the kind of evidence to what it needs: a link, a date, a game count. */
function evidenceRules(checked, games) {
  const kind = checked.match(/^(tested|seen|read),/)?.[1];
  const ran = kind === 'tested' || kind === 'seen';
  const whole = /^\d+$/.test(games);
  return [
    [checked && !kind, 'Checked', 'Checked must start with "tested,", "seen," or "read,"'],
    [kind === 'read' && !/https:\/\/\S+/.test(checked), 'Checked', 'read needs an https link'],
    [ran && !/\(\d{4}-(0[1-9]|1[0-2])\)/.test(checked), 'Checked', `${kind} needs (YYYY-MM)`],
    [games && !whole, 'Games', 'Games must be a whole number'],
    [kind === 'read' && whole && Number(games) !== 0, 'Games', 'read needs Games: 0'],
    [ran && whole && Number(games) < 1, 'Games', `${kind} needs Games of 1 or more`],
  ];
}

function evidenceProblems(lesson) {
  const rules = evidenceRules(valueOf(lesson, 'Checked'), valueOf(lesson, 'Games'));
  const failed = rules.filter(([bad]) => bad);
  return failed.map(([, name, text]) => problem(lesson.path, lineOf(lesson, name), text));
}

function headingProblems(lessons) {
  const seen = new Set();
  return lessons.flatMap((lesson) => {
    const id = lesson.heading.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const found = [];
    if (seen.has(id)) found.push('duplicate heading');
    if (lesson.heading.length > MAX_HEADING) found.push(`heading over ${MAX_HEADING} characters`);
    seen.add(id);
    return found.map((message) => problem(lesson.path, lesson.line, message));
  });
}

function sizeProblems(lessons) {
  const extra = lessons[MAX_PER_FILE];
  const message = `more than ${MAX_PER_FILE} lessons in one file`;
  return extra ? [problem(extra.path, extra.line, message)] : [];
}

function rowProblems(row, width) {
  const count = row.cells.length;
  return [
    ...(count === width ? [] : [`row has ${count} cells, header has ${width}`]),
    ...(row.cells.includes('') ? ['empty cell'] : []),
  ].map((message) => [row.line, message]);
}

function numberProblems(games) {
  return games.flatMap((row, index) => {
    const number = Number(row.cells[0].match(/^\d+\b/)?.[0]);
    return number === index + 1 ? [] : [[row.line, `game number must be ${index + 1}`]];
  });
}

/** games.md is optional. When it is there, its table must be whole. */
function gameProblems(path) {
  if (!existsSync(path)) return [];
  const lines = readLines(topicFile(path));
  const rows = tableRows(lines);
  if (!rows.length) return [problem(path, 1, 'no table')];
  const width = rows[0].cells.length;
  const shape = rows.flatMap((row) => rowProblems(row, width));
  const found = [...placeProblems(lines), ...shape, ...numberProblems(gameRows(rows))];
  return found.map(([line, message]) => problem(path, line, message));
}

/** Messages never repeat the match, because CI logs are public. */
function privacyRules(never) {
  const banned = never.map((word, index) => {
    const safe = word.normalize('NFC').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return [`--never word number ${index + 1}`, new RegExp(safe, 'iu')];
  });
  return [...SECRETS, ...banned];
}

function matches(text, rules) {
  const normal = text.normalize('NFC');
  return rules.filter(([, pattern]) => pattern.test(normal)).map(([name]) => name);
}

/** Every file and folder under a folder, apart from the skipped ones. */
function walk(folder) {
  const entries = readdirSync(folder, { withFileTypes: true });
  const kept = entries.filter((entry) => !SKIPPED.includes(entry.name));
  return kept.flatMap((entry) => {
    const path = join(folder, entry.name);
    return [[path, entry], ...(entry.isDirectory() ? walk(path) : [])];
  });
}

function contentProblems(path, rules) {
  const bytes = readFileSync(path);
  if (bytes.includes(0) && !isUtf16(bytes)) {
    return [{ ...problem(path, 0, 'not scanned: not a text file'), note: true }];
  }
  return readLines(path).flatMap((text, index) => {
    const found = matches(text, rules);
    return found.map((name) => problem(path, index + 1, `private data: ${name}`));
  });
}

function entryProblems([path, entry], rules) {
  const named = matches(entry.name, rules).map((name) =>
    problem(path, 0, `private data in file name: ${name}`),
  );
  if (entry.isDirectory()) return named;
  if (!entry.isFile()) return [...named, problem(path, 0, 'not scanned: not a plain file')];
  return [...named, ...contentProblems(path, rules)];
}

/** The whole skill folder is published, so all of it is scanned when there is one. */
function scanRoot(dir) {
  const parent = dirname(resolve(dir));
  return existsSync(join(parent, 'SKILL.md')) ? parent : resolve(dir);
}

/** Hides the parts of a path that are themselves private. */
function shown(root, path, rules) {
  const parts = relative(root, path).split(sep);
  const safe = parts.map((part) => (matches(part, rules).length ? '[hidden]' : part));
  return join(root, ...safe);
}

function lessonProblems(files) {
  const lessons = files.flatMap((file) => file.lessons);
  return [
    ...files.flatMap((file) => file.unknown),
    ...lessons.flatMap((lesson) => [...fieldProblems(lesson), ...evidenceProblems(lesson)]),
    ...headingProblems(lessons),
    ...files.flatMap((file) => sizeProblems(file.lessons)),
  ];
}

function allProblems(dir, rules) {
  const root = scanRoot(dir);
  const files = topicFiles(resolve(dir)).map(parseFile);
  const count = files.flatMap((file) => file.lessons).length;
  const found = [
    ...(count ? [] : [problem(resolve(dir), 0, 'no lessons found')]),
    ...lessonProblems(files),
    ...gameProblems(join(root, 'games.md')),
    ...walk(root).flatMap((entry) => entryProblems(entry, rules)),
  ];
  const safe = found.map((one) => ({ ...one, path: shown(root, one.path, rules) }));
  return { found: safe, count };
}

function check(dir, never) {
  const { found, count } = allProblems(dir, privacyRules(never));
  for (const { path, line, message } of found) {
    console.log(`${path}${line ? `:${line}` : ''} ${message}`);
  }
  const failed = found.some((one) => !one.note);
  if (!failed) console.log(`OK: ${count} lessons`);
  return failed ? 1 : 0;
}

const list = (text) => text.split(',').map((word) => word.trim()).filter(Boolean);

/** Adds one option, or returns false when it is repeated, empty or looks like an option. */
function addOption(options, name, value) {
  if (name in options || !value || value.startsWith('--')) return false;
  options[name] = name === 'never' ? list(value) : value;
  return options[name].length > 0;
}

/** Returns null for anything wrong, which shows the usage. */
function parseArgs(argv) {
  const args = { words: [], options: {} };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--dir' || argv[i] === '--never') {
      if (!addOption(args.options, argv[i].slice(2), argv[i + 1])) return null;
      i += 1;
    } else if (argv[i].startsWith('--')) return null;
    else args.words.push(argv[i]);
  }
  return args;
}

function run(argv) {
  const args = parseArgs(argv);
  const [command, ...words] = args?.words ?? [];
  const { dir = defaultDir(), never } = args?.options ?? {};
  const isFind = command === 'find' && words.length > 0 && never === undefined;
  const isCheck = command === 'check' && words.length === 0;
  if (!isFind && !isCheck) return console.error(USAGE) ?? 1;
  const isFolder = statSync(dir, { throwIfNoEntry: false })?.isDirectory();
  if (!isFolder) return console.error(`No lessons folder at ${dir}`) ?? 1;
  return isFind ? find(dir, words) : check(dir, never ?? []);
}

/** File system errors become one line, without a stack trace. */
function main(argv) {
  try {
    return run(argv);
  } catch (error) {
    return console.error(error.message) ?? 1;
  }
}

process.exitCode = main(process.argv.slice(2));
