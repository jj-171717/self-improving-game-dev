import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** A function ends at the first "}" on the indentation of the line that opened it. */
function longFunctions(lines) {
  return lines.flatMap((line, start) => {
    if (!/(\bfunction\b.*|=>\s*)\{$/.test(line)) return [];
    const indent = line.match(/^ */)[0];
    const end = lines.findIndex((l, i) => i > start && l.startsWith(`${indent}}`));
    return end >= 0 && end - start < 15 ? [] : [`line ${start + 1}`];
  });
}

test('functions are at most 15 lines and lines at most 100 characters', () => {
  const names = readdirSync(ROOT, { recursive: true }).filter((name) => name.endsWith('.mjs'));
  assert.ok(names.length >= 7, names.join());
  for (const name of names) {
    const lines = readFileSync(join(ROOT, name), 'utf8').split('\n');
    assert.deepEqual(longFunctions(lines), [], name);
    assert.deepEqual(lines.filter((line) => line.length > 100), [], name);
  }
});
