/**
 * Reads CSV into objects keyed by the header row. Handles quoted fields that
 * contain commas, newlines and doubled quotes, which the saree origin stories
 * all do. Not a general CSV library: no custom delimiters, no type guessing.
 */
export function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (c !== '\r') field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }

  const real = rows.filter(r => r.some(v => v !== ''));
  if (!real.length) return [];
  const [head, ...rest] = real;
  return rest.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}
