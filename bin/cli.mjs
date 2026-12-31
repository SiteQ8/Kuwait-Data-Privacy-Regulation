#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync, createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as core from '../src/core.js';
import { FORMS, form, formName } from '../src/forms.js';
import { serveMcp } from '../src/mcp.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const data = JSON.parse(readFileSync(join(root, 'data/regulation.json'), 'utf8'));
const ui = JSON.parse(readFileSync(join(root, 'data/ui.json'), 'utf8'));
const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(`--${n}`); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, v && !v.startsWith('--') ? 2 : 1); return v && !v.startsWith('--') ? v : true; };
const bare = (n) => { const i = args.indexOf(`--${n}`); if (i < 0) return false; args.splice(i, 1); return true; };
const lang = bare('ar') ? 'ar' : 'en';
const cases = Object.fromEntries(core.CASES.map((k) => [k, bare(k)]));
const [large, safe] = [bare('large'), bare('protected')];
const o = { out: flag('out'), name: flag('name') };
const [cmd = 'help', file] = args;
const t = (k, v = {}) => ui[k][lang].replace(/\{(\w+)\}/g, (_, x) => v[x]);
const die = (m) => { console.error(m); process.exit(1); };
const entity = { name: typeof o.name === 'string' ? o.name : '', ...cases };
const words = () => Object.fromEntries(Object.keys(ui).map((k) => [k, ui[k][lang]]));
const moment = (d) => d.toLocaleString(lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kuwait' });
function load(f = file) {
  if (!f) die(`Give the assessment file: ${cmd} assessment.json`);
  let j; try { j = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { die(`${f}: ${e.message}`); }
  if (j.schema !== core.SCHEMA) die(t('badfile'));
  return core.clean(data, j);
}
function write(f, content) {
  if (existsSync(f)) die(`${f} is already there. Choose another name with --out.`);
  writeFileSync(f, content); console.log(`wrote ${f}`);
}
const scope = () => { console.log(`${core.binding(data, entity).length} ${t('count_l')}\n${t('fits_1')}`); for (const u of core.units(data)) if (u.when && !entity[u.when]) console.log(`  ${t('not')}: ${u.id} (--${u.when})`); };
const print = (u) => { console.log(`${core.name(u, lang).padEnd(6)}${u[lang]}`); for (const i of u.items || []) console.log(`        ${i.n}  ${i[lang]}`); };

const commands = {
  help() {
    console.log(`Kuwait Data Privacy Protection Regulation, CITRA Decision 26 of 2024

  scope                                   how many clauses bind you
  list                                    the clauses
  show   4                                one article, with evidence
  init   assessment.json --name "..."
  report assessment.json                  the result and what is still open
  breach 2027-01-03T14:30 [--large] [--protected] [--out breach.ics]
                                          who to notify and by when, in Kuwait time
  form   policy [assessment.json]         a Word file: ${FORMS.join(', ')}
  serve                                   the tool on this computer
  mcp                                     the MCP server, over standard input and output

Add what applies to you: --minors (users under 18), --share (disclosure to an affiliate, parent company or third party),
--market (disclosure for marketing), --abroad (transfer outside Kuwait). Add --ar for Arabic.
The page and the command line read the same assessment file.`);
  },
  scope,
  list() { core.binding(data, entity).forEach(print); },
  show() {
    const s = data.articles.find((x) => x.id === file) || die(`No article ${file || ''}. Articles with requirements run from 2 to 6.`);
    console.log(`${t('article', { n: s.id })} ${s[lang]}\n${s[`goal_${lang}`]}\n`);
    for (const u of core.units(data).filter((x) => x.art.id === s.id)) { print(u); console.log(`        ${t('page', { n: u.page })} | ${t('proof', { x: u[`proof_${lang}`] })}\n`); }
  },
  init() { write(file || 'assessment.json', `${JSON.stringify(core.clean(data, { entity }), null, 1)}\n`); scope(); },
  report() {
    const a = load(); const m = core.evaluate(data, a);
    if (a.entity.name) console.log(a.entity.name);
    console.log(`${m.percent ?? 0}% ${t('met')}`);
    for (const k of ['done', 'partial', 'missing', 'na', 'open']) console.log(`  ${t(`st_${k}`)}: ${m.counts[k]}`);
    for (const u of core.binding(data, a.entity)) { const s = (a.units[u.id] || {}).status; if (s === 'missing' || s === 'partial') console.log(`  ${core.name(u, lang)}  ${t(`st_${s}`)}  ${u[lang]}`); }
  },
  breach() {
    if (!core.isTime(file)) die('Give the time you learned of the breach in Kuwait time, such as breach 2027-01-03T14:30');
    const b = { known: file, large, safe, sent: {} };
    if (typeof o.out === 'string') return write(o.out, core.ics(b, words()));
    for (const x of core.clock(b)) console.log(`${t(`who_${x.k}`)}: ${x.waived ? t('waived') : x.at ? moment(x.at) : t('no_hours')} (${x.refs[0]})`);
    if (large) console.log(`\n${t('both')}`);
  },
  form() {
    if (!FORMS.includes(file)) die(`Name the form: ${FORMS.join(', ')}`);
    const a = args[2] ? load(args[2]) : core.clean(data, { entity });
    write(typeof o.out === 'string' ? o.out : formName(file, lang), form(file, a, lang, { known: a.breach.known ? moment(new Date(`${a.breach.known}:00+03:00`)) : '' }));
  },
  serve() {
    const docs = join(root, 'docs'); const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.gif': 'image/gif' };
    const s = createServer((q, r) => {
      let p; try { p = normalize(join(docs, decodeURIComponent(q.url.split('?')[0]))); } catch { r.writeHead(400); return r.end(); }
      if (p !== docs && !p.startsWith(docs.endsWith(sep) ? docs : docs + sep)) { r.writeHead(404); return r.end(); }
      if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
      if (!existsSync(p)) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'content-type': types[extname(p)] || 'text/plain' }); createReadStream(p).pipe(r);
    });
    s.on('error', (e) => die(e.message));
    s.listen(Number(process.env.PORT) || 8080, '127.0.0.1', () => console.log(`http://127.0.0.1:${s.address().port}/  (Ctrl+C stops it)`));
  },
  mcp: () => serveMcp(data),
};
if (!Object.hasOwn(commands, cmd)) die(`Unknown command: ${cmd}. Run it without a command to see the list.`);
await commands[cmd]();
