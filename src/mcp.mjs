// A read-only MCP server over standard input and output. It answers from the bundled data and opens no connection.
import { createInterface } from 'node:readline';
import { readFileSync } from 'node:fs';
import * as core from './core.js';

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const NOTE = 'Independent summary of the Kuwait Data Privacy Protection Regulation, CITRA Decision 26 of 2024. The Arabic text of CITRA is the one that counts. The evidence is a suggestion of this toolkit.';
const str = (description) => ({ type: 'string', description });
const bool = (description) => ({ type: 'boolean', description });
const CASES = { minors: bool('The provider has users under 18'), share: bool('It discloses data to an affiliate, a parent company or a third party'), market: bool('It discloses data to a third party for marketing not related to the service'), abroad: bool('It transfers data outside Kuwait') };

export function tools(data) {
  const all = core.units(data);
  const flat = (u) => ({ id: u.id, clause: core.name(u, 'en'), article: u.art.en, article_ar: u.art.ar, text: u.en, text_ar: u.ar, ...(u.items ? { items: u.items } : {}), page: u.page, ...(u.when ? { binds_only_if: u.when } : {}), evidence: u.proof_en, evidence_ar: u.proof_ar });
  return {
    kwdp_scope: { description: 'The clauses that bind a service provider licensed by CITRA', props: CASES, run: (e) => { const list = core.binding(data, e); return { clauses: list.length, requirements: list.map(flat), applies_to: 'Service providers licensed by CITRA: public telecom services, networks, internet service, and information or content over a telecom network' }; } },
    kwdp_article: { description: 'One article in full with suggested evidence', props: { id: str('Article number, 2 to 6') }, need: ['id'], run: ({ id }) => { const r = data.articles.find((x) => x.id === String(id)); if (!r) throw new Error(`No article ${id}. Articles with requirements run from 2 to 6.`); return { id: r.id, en: r.en, ar: r.ar, goal: r.goal_en, goal_ar: r.goal_ar, requirements: all.filter((u) => u.art.id === r.id).map(flat) }; } },
    kwdp_search: { description: 'Clauses that match words in Arabic or English, or a number', props: { query: str('Words or a clause number') }, need: ['query'], run: ({ query }) => { const ids = new Set(core.search(data, query)); return all.filter((u) => ids.has(u.id)).map(flat); } },
    kwdp_breach: { description: 'Who a provider notifies after a personal data breach, and by when', props: { known: str('When the provider learned of it, Kuwait time, YYYY-MM-DDTHH:MM'), large: bool('The disclosure harmed a large number of users'), protected: bool('Suitable protection was applied to the affected data') }, need: ['known'],
      run: (x) => { if (!core.isTime(x.known)) throw new Error('known must be YYYY-MM-DDTHH:MM'); return { notify: core.clock({ known: x.known, large: x.large === true, safe: x.protected === true }).map((c) => ({ who: { authority: 'CITRA', users: 'data subjects', law: 'law enforcement' }[c.k], deadline_kuwait: c.at && core.kuwait(c.at), hours: c.hours, clauses: c.refs, not_required: c.waived === true })), notes: ['The regulation does not say when the 72 hours of clause 4-15 begin, or how many users is a large number. They are counted here from the moment the provider knew.'] }; } },
    kwdp_report: { description: 'Score and open work of an assessment saved by the page or the command line', props: { assessment: { type: 'object', description: 'The content of the saved file' } }, need: ['assessment'],
      run: ({ assessment }) => { if (assessment.schema !== core.SCHEMA) throw new Error(`Expected a file with schema ${core.SCHEMA}`); const a = core.clean(data, assessment); return { entity: a.entity, ...core.evaluate(data, a), open: core.binding(data, a.entity).filter((u) => !['done', 'na'].includes((a.units[u.id] || {}).status)).map((u) => u.id) }; } },
  };
}
export function answer(data, m) {
  const T = tools(data);
  const ok = (result) => ({ jsonrpc: '2.0', id: m.id, result });
  const bad = (code, message) => ({ jsonrpc: '2.0', id: m.id ?? null, error: { code, message } });
  if (!m || typeof m !== 'object' || typeof m.method !== 'string') return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid request' } };
  if (m.id === undefined) return null;
  if (m.method === 'initialize') return ok({ protocolVersion: m.params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'kuwait-data-privacy-regulation', version }, instructions: NOTE });
  if (m.method === 'ping') return ok({});
  if (m.method === 'tools/list') return ok({ tools: Object.entries(T).map(([name, x]) => ({ name, description: x.description, inputSchema: { type: 'object', properties: x.props, required: x.need || [] }, annotations: { readOnlyHint: true, openWorldHint: false } })) });
  if (m.method === 'tools/call') {
    const name = m.params?.name;
    if (!Object.hasOwn(T, name)) return bad(-32602, `Unknown tool ${name}`);
    const args = m.params.arguments || {};
    try {
      for (const k of T[name].need || []) if (args[k] === undefined || args[k] === null) throw new Error(`${k} is required`);
      return ok({ content: [{ type: 'text', text: JSON.stringify(T[name].run(args), null, 1) }] });
    } catch (e) { return ok({ isError: true, content: [{ type: 'text', text: e.message }] }); }
  }
  return bad(-32601, `Unknown method ${m.method}`);
}

export function serveMcp(data) {
  createInterface({ input: process.stdin }).on('line', (line) => {
    if (!line.trim()) return;
    let m; try { m = JSON.parse(line); } catch { process.stdout.write('{"jsonrpc":"2.0","id":null,"error":{"code":-32700,"message":"Parse error"}}\n'); return; }
    const r = answer(data, m);
    if (r) process.stdout.write(`${JSON.stringify(r)}\n`);
  });
}
