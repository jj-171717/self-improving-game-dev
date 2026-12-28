/** Reads the table of games.md. Used by the checker and by the evals. */

function cells(line) {
  const inner = line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '');
  return inner.split(/(?<!\\)\|/).map((cell) => cell.trim());
}

/** A table starts at a "|" line and ends at a blank line. The first row is the header. */
export function tableRows(lines) {
  let inside = false;
  return lines.flatMap((text, index) => {
    inside = text.trim() !== '' && (inside || text.trim().startsWith('|'));
    return inside ? [{ line: index + 1, cells: cells(text) }] : [];
  });
}

const isSeparator = (row) => row.cells.every((cell) => /^:?-+:?$/.test(cell));

/** The rows under the header, without the "---" row. */
export function gameRows(rows) {
  return rows.slice(1).filter((row) => !isSeparator(row));
}

/** The first block of rows. A blank line ends it, as it does when the page is shown. */
const firstTable = (rows) => rows.filter((row, index) => row.line === rows[0].line + index);

/** Problems with where the lines are, as [line, message]. Needs at least one row. */
export function placeProblems(lines) {
  const table = firstTable(tableRows(lines));
  const inside = new Set(table.map((row) => row.line));
  const separated = table[1] && isSeparator(table[1]);
  const missing = [table[0].line, 'the row under the header must be ---'];
  const outside = lines.flatMap((text, index) =>
    text.includes('|') && !inside.has(index + 1) ? [[index + 1, 'pipe outside the table']] : [],
  );
  return [...(separated ? [] : [missing]), ...outside];
}
