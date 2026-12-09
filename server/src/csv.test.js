import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCsv } from './csv.js';

test('plain rows', () => {
  assert.deepEqual(parseCsv('a,b\n1,2\n'), [{ a: '1', b: '2' }]);
});

test('a quoted field may contain commas', () => {
  const [row] = parseCsv('name,note\nPatola,"Patan, Gujarat"\n');
  assert.equal(row.note, 'Patan, Gujarat');
});

test('a quoted field may contain newlines', () => {
  const [row] = parseCsv('name,story\nKota,"line one\nline two"\n');
  assert.equal(row.story, 'line one\nline two');
});

test('doubled quotes become one quote', () => {
  const [row] = parseCsv('name,note\nKasavu,"called ""kasavu"" locally"\n');
  assert.equal(row.note, 'called "kasavu" locally');
});

test('a missing trailing field reads as empty, not undefined', () => {
  const [row] = parseCsv('a,b,c\n1,2\n');
  assert.equal(row.c, '');
});

test('the last line needs no newline', () => {
  assert.equal(parseCsv('a,b\n1,2').length, 1);
});

test('empty input gives no rows', () => {
  assert.deepEqual(parseCsv(''), []);
  assert.deepEqual(parseCsv('a,b\n'), []);
});

test('the real saree file parses with every field present', () => {
  const rows = parseCsv(readFileSync(new URL('../../data/saree-types.csv', import.meta.url), 'utf8'));
  assert.equal(rows.length, 18, '18 saree types');
  for (const r of rows) {
    assert.ok(r.name, 'every row has a name');
    assert.ok(r.origin_state, `${r.name} has a state`);
    assert.ok(r.origin_story.length > 80, `${r.name} has a real origin story`);
    assert.ok(r.care, `${r.name} has care notes`);
    assert.ok(/^\d+-\d+$/.test(r.price_band_inr_indicative), `${r.name} has a price band`);
  }
  assert.ok(rows.some(r => r.name === 'Banarasi'));
  assert.ok(rows.some(r => r.name === 'Kanjivaram'));
});
