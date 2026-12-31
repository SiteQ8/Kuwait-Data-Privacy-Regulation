// Scope, scoring, the breach clock and exports. No DOM and no files, so the page, the command line and the MCP server share it.

export const SCHEMA = 'kw-privacy-assessment/1';
export const STATUSES = ['done', 'partial', 'missing', 'na'];
// Four clauses bind only a provider that does the thing they speak of.
export const CASES = ['minors', 'share', 'market', 'abroad'];
export const BREACH = ['known', 'nature', 'data', 'people', 'security', 'effects', 'measures', 'contact'];
const VALUE = { done: 1, partial: 0.5, missing: 0 };

const cache = new WeakMap();
export function units(data) {
  if (!cache.has(data)) cache.set(data, data.articles.flatMap((art) => art.units.map((u) => ({ ...u, art }))));
  return cache.get(data);
}
export const applies = (u, e) => !u.when || e[u.when] === true;
export const binding = (data, e) => units(data).filter((u) => applies(u, e));
export const name = (u, lang) => u[`ref_${lang}`] || u.id;

export function emptyAssessment() {
  return { schema: SCHEMA, entity: { name: '', minors: false, share: false, market: false, abroad: false }, units: {}, breach: { large: false, safe: false, sent: {} } };
}

// Hours of the regulation are counted in Kuwait time, which is UTC+3 all year.
export const isTime = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}:00+03:00`));
export const kuwait = (date) => new Date(date.getTime() + 3 * 36e5).toISOString().slice(0, 16);

// Reads a saved file and keeps only what belongs to it.
export function clean(data, input) {
  const out = emptyAssessment();
  if (!input || typeof input !== 'object') return out;
  const e = input.entity || {};
  out.entity.name = String(e.name || '').slice(0, 200);
  for (const k of CASES) out.entity[k] = e[k] === true;
  for (const u of units(data)) {
    const v = (input.units || {})[u.id];
    if (!v || typeof v !== 'object') continue;
    const keep = {};
    if (STATUSES.includes(v.status)) keep.status = v.status;
    for (const k of ['owner', 'evidence']) if (typeof v[k] === 'string' && v[k].trim()) keep[k] = v[k].slice(0, 2000);
    if (Object.keys(keep).length) out.units[u.id] = keep;
  }
  const b = input.breach || {};
  for (const k of BREACH) if (typeof b[k] === 'string' && b[k].trim() && (k !== 'known' || isTime(b[k]))) out.breach[k] = b[k].slice(0, 2000);
  out.breach.large = b.large === true; out.breach.safe = b.safe === true;
  for (const k of ['authority', 'users', 'law']) if ((b.sent || {})[k] === true) out.breach.sent[k] = true;
  return out;
}

export function evaluate(data, a) {
  const list = binding(data, a.entity);
  const n = { done: 0, partial: 0, missing: 0, na: 0, open: 0 };
  let sum = 0;
  for (const u of list) {
    const st = (a.units[u.id] || {}).status;
    n[st || 'open'] += 1;
    if (st && st !== 'na') sum += VALUE[st];
  }
  // An unanswered clause counts as not met. Leaving it out would show a high figure on the first answer.
  const base = list.length - n.na;
  return { total: list.length, base, counts: n, percent: base ? Math.floor((sum / base) * 1000) / 10 : null };
}

// Who has to be told, by when, and which clause says so. hours null means that the clause sets no number of hours.
// Clause 4-15 does not say when its 72 hours begin, so they are counted from the same moment as the 24.
export function clock(b) {
  const out = [{ k: 'authority', hours: 24, refs: ['6-1', '5-12'] }];
  if (b.large) { out.push({ k: 'users', hours: 72, refs: ['4-15', '6-3'] }, { k: 'law', hours: 72, refs: ['4-15'] }); }
  else out.push({ k: 'users', hours: null, refs: b.safe ? ['6-4'] : ['6-3'], waived: b.safe === true });
  return out.map((x) => ({ ...x, at: x.hours && isTime(b.known) ? new Date(Date.parse(`${b.known}:00+03:00`) + x.hours * 36e5) : null }));
}

const ics1 = (s) => String(s).replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');
function foldLine(line) {
  // Lines of a calendar file hold 75 bytes, and Arabic letters take two.
  const out = []; let cur = ''; let n = 0;
  for (const ch of line) {
    const b = new TextEncoder().encode(ch).length;
    if (n + b > 73) { out.push(cur); cur = ' '; n = 1; }
    cur += ch; n += b;
  }
  return [...out, cur].join('\r\n');
}
const stamp = (d) => `${d.toISOString().slice(0, 19).replace(/[-:]/g, '')}Z`;
// Each deadline is an event that ends when the time is up, with a reminder three hours before.
export function ics(b, w, now = new Date()) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SiteQ8//Kuwait-Data-Privacy-Regulation//EN', 'CALSCALE:GREGORIAN'];
  for (const x of clock(b)) if (x.at && !b.sent?.[x.k]) {
    const title = `${w[`who_${x.k}`]} (${x.refs[0]})`;
    lines.push('BEGIN:VEVENT', `UID:${x.k}-${stamp(x.at)}@kw-data-privacy`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(new Date(x.at - 18e5))}`, `DTEND:${stamp(x.at)}`, `SUMMARY:${ics1(title)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${ics1(title)}`, 'TRIGGER:-PT3H', 'END:VALARM', 'END:VEVENT');
  }
  return `${[...lines, 'END:VCALENDAR'].map(foldLine).join('\r\n')}\r\n`;
}

const cell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};
export const full = (u, lang) => [u[lang], ...(u.items || []).map((i) => `${i.n}. ${i[lang]}`)].join(' ');
export function csv(data, a, lang, w) {
  const rows = [[w.c_clause, w.c_article, w.c_text, w.c_page, w.c_must, w.c_status, w.c_owner, w.c_evidence]];
  for (const u of units(data)) {
    const v = a.units[u.id] || {}; const must = applies(u, a.entity);
    rows.push([`\u200e${name(u, lang)}`, u.art[lang], full(u, lang), u.page, w[must ? 'must' : 'not'], must ? w[`st_${v.status || 'open'}`] : '', v.owner, v.evidence]);
  }
  return '\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

export const fold = (s) => String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
export function search(data, q) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return units(data).filter((u) => {
    const hay = fold([name(u, 'ar'), name(u, 'en'), full(u, 'ar'), full(u, 'en'), u.art.ar, u.art.en].join(' '));
    return words.every((x) => hay.includes(x));
  }).map((u) => u.id);
}
