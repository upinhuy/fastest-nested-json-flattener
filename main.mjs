import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

// Fastest Nested JSON Flattener to Dotted CSV.
// Reads the single JSON array of objects in the input dir, flattens nested
// plain objects to dotted keys, keeps arrays as compact JSON strings, and
// writes the deterministic CSV table (UTF-16 default sort, RFC 4180 quoting
// only where needed, LF line ends incl. a trailing LF) to the output dir.
// Kept as plain .mjs behind a one-line main.ts so Node runs it without
// type-stripping the bulk of the code: the work is one JSON.parse, one
// recursive walk per row into flat name/value pairs, one sort, then one
// join per line. Numbers print with String(v), identical to JSON.stringify
// for finite numbers; only strings and array text can need CSV quoting.

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const files = readdirSync(inDir);
let inName = files[0];
for (let i = 0; i < files.length; i++) {
  if (files[i].endsWith('.in')) { inName = files[i]; break; }
}
const id = inName.endsWith('.in') ? inName.slice(0, -3) : inName;

const rows = JSON.parse(readFileSync(inDir + '/' + inName, 'utf8'));

const NEED_QUOTE = /[",\n\r]/;
function quote(s) {
  return NEED_QUOTE.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

// Flatten one value to its cell text. Strings stay raw; numbers and booleans
// use String(v); arrays stay compact JSON; null becomes an empty cell.
function cellText(v) {
  if (v === null) return '';
  if (typeof v === 'string') return quote(v);
  if (Array.isArray(v)) return quote(JSON.stringify(v));
  return String(v);
}

const colSet = new Set();
const flatRows = new Array(rows.length);

function walk(obj, prefix, out) {
  for (const k in obj) {
    const v = obj[k];
    const name = prefix === '' ? k : prefix + '.' + k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, name, out);
    } else {
      out.push(name, cellText(v));
      colSet.add(name);
    }
  }
}

for (let i = 0; i < rows.length; i++) {
  const out = [];
  walk(rows[i], '', out);
  flatRows[i] = out;
}

// Default sort: UTF-16 code units, whole names, dots included.
const cols = [...colSet].sort();
const n = cols.length;
const colIndex = Object.create(null);
for (let i = 0; i < n; i++) colIndex[cols[i]] = i;

const lines = new Array(rows.length + 1);
lines[0] = cols.map(quote).join(',');
for (let i = 0; i < rows.length; i++) {
  const flat = flatRows[i];
  const cells = new Array(n).fill('');
  for (let j = 0; j < flat.length; j += 2) {
    cells[colIndex[flat[j]]] = flat[j + 1];
  }
  lines[i + 1] = cells.join(',');
}

lines.push('');
writeFileSync(outDir + '/' + id + '.out', lines.join('\n'), 'utf8');
