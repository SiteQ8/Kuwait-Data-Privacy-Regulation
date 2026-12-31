import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as core from '../src/core.js';
import { FORMS, form, texts } from '../src/forms.js';
import { pieces } from '../src/print.js';
import { answer } from '../src/mcp.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const data = json('data/regulation.json'); const ui = json('data/ui.json');
const all = core.units(data);
const words = (l) => Object.fromEntries(Object.keys(ui).map((k) => [k, ui[k][l]]));
const cli = (...a) => spawnSync(process.execPath, [join(root, 'bin/cli.mjs'), ...a], { encoding: 'utf8' });
const AR = /[\u0600-\u06FF]/;
const numbers = (s) => (s.replace(/\{\w+\}/g, '').replace(/,(?=\d{3})/g, '').match(/\d+/g) || []).sort();
const every = { minors: true, share: true, market: true, abroad: true };
const make = (e = {}) => { const a = core.emptyAssessment(); Object.assign(a.entity, e); return a; };

test('the clauses follow the numbering of the regulation', () => {
  assert.deepEqual(data.articles.map((r) => [r.id, r.units.length]), [['2', 3], ['3', 3], ['4', 16], ['5', 12], ['6', 4]]);
  const run = (n, k) => Array.from({ length: k }, (_, i) => `${n}-${i + 1}`);
  assert.deepEqual(all.map((u) => u.id), [...run(2, 3), '3', '3-5', '3-0', ...run(4, 16), ...run(5, 12), '6-1', '6-2', '6-3', '6-5']);
  assert.deepEqual(all.filter((u) => u.items).map((u) => [u.id, u.items.length]), [['3', 5], ['4-13', 3], ['4-14', 2], ['5-1', 4], ['5-4', 5], ['6-2', 3]]);
  let page = 2; for (const u of all) { assert.ok(u.page >= page && u.page <= 5, u.id); page = u.page; }
});

test('four clauses bind only a provider that does what they speak of', () => {
  assert.equal(core.binding(data, {}).length, 34); assert.equal(core.binding(data, every).length, 38);
  assert.deepEqual(all.filter((u) => u.when).map((u) => [u.id, u.when]), [['3-5', 'minors'], ['4-5', 'share'], ['4-9', 'abroad'], ['4-11', 'market']]);
});

test('every text has both languages, the same numbers, and clean Arabic', () => {
  const pairs = [];
  const add = (w, ar, en, sentence) => pairs.push([w, ar, en, sentence]);
  for (const r of data.articles) { add(r.id, r.ar, r.en); add(`${r.id} short`, r.short_ar, r.short_en); add(`${r.id} goal`, r.goal_ar, r.goal_en, true); }
  for (const u of all) { add(u.id, u.ar, u.en, true); add(`${u.id} proof`, u.proof_ar, u.proof_en, true); if (u.ref_ar) add(`${u.id} ref`, u.ref_ar, u.ref_en); for (const i of u.items || []) add(`${u.id}.${i.n}`, i.ar, i.en, true); }
  for (const [k, v] of Object.entries(ui)) add(k, v.ar, v.en);
  const flat = (x) => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(flat) : x && typeof x === 'object' ? Object.values(x).flatMap(flat) : []);
  for (const k of FORMS) { const ar = flat(texts[k].ar); const en = flat(texts[k].en); assert.equal(ar.length, en.length, k); ar.forEach((x, i) => { if (x || en[i]) add(`form ${k} ${i}`, x, en[i]); }); }
  for (const [w, x, en, sentence] of pairs) {
    assert.ok(x && en, w);
    assert.ok(!AR.test(en), `${w}: Arabic inside the English`);
    assert.ok(!/[\u064B-\u0652]/.test(x), `${w}: diacritics`);
    assert.ok(!/[;؛]|\s،|،(?!\s)/.test(x), `${w}: punctuation`);
    const dots = (x.replace(/(\d)\.(?=\d)/g, '$1').match(/\./g) || []).length;
    assert.ok(dots <= 1 && (!dots || x.trim().endsWith('.')), `${w}: a period closes the sentence only`);
    if (sentence) assert.ok(x.endsWith('.') && en.endsWith('.'), `${w}: closing period`);
    assert.deepEqual(numbers(x), numbers(en), `${w}: numbers differ`);
  }
});

test('scoring counts unanswered as not met', () => {
  const a = make();
  assert.equal(core.evaluate(data, a).percent, 0);
  a.units = { '2-1': { status: 'done' }, '2-2': { status: 'partial' }, '2-3': { status: 'na' }, '4-9': { status: 'done' } };
  const m = core.evaluate(data, a);
  assert.deepEqual([m.total, m.base, m.percent], [34, 33, 4.5], 'a clause that does not bind adds nothing');
  for (const u of all) a.units[u.id] = { status: 'na' };
  assert.equal(core.evaluate(data, a).percent, null);
});

test('the breach clock runs in Kuwait time, day and night', () => {
  const at = (b) => Object.fromEntries(core.clock(b).map((x) => [x.k, x.at && core.kuwait(x.at)]));
  assert.deepEqual(at({ known: '2026-12-31T14:30' }), { authority: '2027-01-01T14:30', users: null });
  assert.deepEqual(at({ known: '2026-12-31T14:30', large: true }), { authority: '2027-01-01T14:30', users: '2027-01-03T14:30', law: '2027-01-03T14:30' });
  assert.equal(core.clock({ safe: true })[1].waived, true); assert.equal(core.clock({ safe: true, large: true })[1].hours, 72, 'a large number keeps the 72 hours');
  assert.equal(core.clock({ known: 'soon' })[0].at, null); assert.equal(core.isTime('2027-13-40T99:99'), false);
  assert.equal(core.kuwait(new Date('2026-12-31T22:00:00Z')), '2027-01-01T01:00');
});

test('the calendar file holds what is not sent yet', () => {
  for (const l of ['ar', 'en']) {
    const f = core.ics({ known: '2027-01-03T10:00', large: true, sent: { law: true } }, words(l));
    assert.equal(f.match(/BEGIN:VEVENT/g).length, 2); assert.ok(f.includes('DTEND:20270104T070000Z')); assert.ok(f.includes('TRIGGER:-PT3H'));
    assert.ok(f.split('\r\n').every((x) => Buffer.byteLength(x) <= 75)); assert.ok(!f.includes('undefined'));
  }
});

test('a loaded file is cleaned', () => {
  const a = core.clean(data, { entity: { name: 'x', minors: 'yes', share: true }, units: { '9-9': { status: 'done' }, '2-1': { status: 'great', owner: 'IT' } }, breach: { known: '<b>', nature: 'n', other: 'x', large: 1, sent: { law: true, boss: true } } });
  assert.deepEqual(a.entity, { name: 'x', minors: false, share: true, market: false, abroad: false });
  assert.deepEqual(a.units, { '2-1': { owner: 'IT' } }); assert.deepEqual(a.breach, { large: false, safe: false, sent: { law: true }, nature: 'n' });
  assert.deepEqual(core.clean(data, null), core.emptyAssessment());
});

test('the spreadsheet does not run what a user typed', () => {
  const a = make(); a.units['2-1'] = { owner: '=HYPERLINK("x")' };
  for (const l of ['ar', 'en']) { const out = core.csv(data, a, l, words(l)); assert.ok(out.includes('"\'=HYPERLINK(""x"")"')); assert.equal(out.trim().split('\r\n').length, 39); assert.ok(!out.includes('undefined')); }
});

test('search finds Arabic without its spelling variants, and numbers', () => {
  assert.ok(core.search(data, 'ازاله البيانات').includes('4-10')); assert.deepEqual(core.search(data, '4-15'), ['4-15']); assert.ok(core.search(data, 'law enforcement').includes('4-15')); assert.deepEqual(core.search(data, ' '), []);
});

test('the print has one ridge for each clause', () => {
  const p = pieces(all.map((u) => u.id));
  assert.deepEqual(p.map((x) => x.id), all.map((u) => u.id));
  for (const { id, d } of p) { assert.match(d, /^M[\d.]+ [\d.]+L/, id); assert.ok(!d.includes('NaN'), id); }
});

test('the Word files are readable zips and follow what applies', () => {
  const dir = mkdtempSync(join(tmpdir(), 'forms-')); const read = (k, e) => Buffer.from(form(k, make(e), 'en')).toString('utf8');
  assert.ok(!read('policy', {}).includes('Transfers outside Kuwait')); assert.ok(read('policy', every).includes('Transfers outside Kuwait')); assert.ok(!read('consent', {}).includes('Guardian')); assert.ok(read('consent', every).includes('Guardian'));
  const a = make({ name: 'A & B <Co>\u0001', ...every }); a.breach.nature = '<x>&'; a.breach.known = '2027-01-03T10:00';
  for (const l of ['ar', 'en']) for (const k of FORMS) writeFileSync(join(dir, `${k}-${l}.docx`), form(k, a, l, { known: 'x' }));
  const r = spawnSync('python3', ['-I', '-c', 'import sys,zipfile,glob\nfrom xml.dom.minidom import parseString\nn=0\nfor f in glob.glob(sys.argv[1]+"/*.docx"):\n z=zipfile.ZipFile(f); assert z.testzip() is None\n for i in z.namelist(): parseString(z.read(i))\n assert b"undefined" not in z.read("word/document.xml")\n n+=1\nprint(n)', dir], { encoding: 'utf8' });
  if (r.error) return;
  assert.equal(r.stdout.trim(), '10', r.stderr);
});

test('the command line', () => {
  assert.match(cli('scope').stdout, /^34 clauses/); assert.match(cli('scope', '--minors', '--abroad').stdout, /^36/); assert.match(cli('--ar', 'scope').stdout, /^34 بندا/);
  for (const bad of [['constructor'], ['form', 'poem'], ['show', '1'], ['breach', 'today'], ['report']]) assert.equal(cli(...bad).status, 1, bad.join(' '));
  assert.match(cli('show', '6').stdout, /within 24 hours/); assert.match(cli('breach', '2027-01-03T14:30', '--large').stdout, /^Notify CITRA: Monday,? 4 January 2027 at 14:30/);
  const dir = mkdtempSync(join(tmpdir(), 'cli-')); const f = join(dir, 'a.json');
  assert.equal(cli('init', f, '--name', 'Demo', '--abroad').status, 0); assert.equal(cli('init', f).status, 1, 'never writes over an assessment');
  assert.match(cli('report', f).stdout, /^Demo\n0% of the clauses met/);
  assert.equal(cli('form', 'policy', f, '--out', join(dir, 'q.docx')).status, 0); assert.ok(readFileSync(join(dir, 'q.docx')).includes('Transfers outside Kuwait'));
});

test('the MCP server', () => {
  const call = (name, args) => answer(data, { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } });
  const read = (r) => JSON.parse(r.result.content[0].text);
  assert.equal(answer(data, { jsonrpc: '2.0', id: 1, method: 'tools/list' }).result.tools.length, 5);
  assert.equal(read(call('kwdp_scope', {})).clauses, 34); assert.equal(read(call('kwdp_scope', every)).requirements.length, 38);
  assert.equal(read(call('kwdp_article', { id: '4' })).requirements.length, 16); assert.ok(read(call('kwdp_search', { query: 'marketing' })).length);
  assert.equal(read(call('kwdp_breach', { known: '2027-01-03T10:00' })).notify[0].deadline_kuwait, '2027-01-04T10:00'); assert.ok(call('kwdp_breach', { known: 'x' }).result.isError);
  assert.ok(call('kwdp_article', {}).result.isError); assert.ok(call('toString', {}).error);
  assert.equal(read(call('kwdp_report', { assessment: make() })).open.length, 34);
  assert.equal(answer(data, { jsonrpc: '2.0', method: 'notifications/initialized' }), null);
});

test('the site is built from the current data and keeps its policy', () => {
  assert.equal(spawnSync(process.execPath, [join(root, 'scripts/build.mjs'), '--check']).status, 0);
  for (const p of ['docs/index.html', 'docs/about/index.html', 'docs/about/en/index.html']) {
    const h = readFileSync(join(root, p), 'utf8');
    assert.match(h, /default-src 'none'/); assert.ok(!/\sstyle=|\son\w+=|<script>/.test(h), p);
    for (const [, u] of h.matchAll(/(?:src|href|poster)="([^"#]+)"/g)) if (!/^https?:/.test(u)) { const f = join(root, p, '..', u); assert.ok(existsSync(u.endsWith('/') ? join(f, 'index.html') : f), `${p}: ${u}`); }
  }
});

test('plain text: no long dashes', () => {
  const walk = (d) => readdirSync(d).flatMap((n) => (['.git', 'node_modules'].includes(n) ? [] : statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
  for (const f of walk(root)) if (['.js', '.mjs', '.json', '.md', '.html', '.css', '.svg'].includes(extname(f))) assert.ok(!/[\u2012-\u2015\u2212]/.test(readFileSync(f, 'utf8')), relative(root, f));
});
