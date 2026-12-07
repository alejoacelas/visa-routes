// Derived helpers over paths.json and evaluate(). Pure: no DOM, so check.mjs can run them in Node.
// Nothing here changes what evaluate() decides; it only regroups its output for display.
import * as W from './words.js';

// ---------- answers in the address ----------

export function parseAnswers(model, search) {
  const out = {};
  const q = new URLSearchParams(search);
  for (const c of model.conditions) {
    const raw = q.get(c.id);
    if (!raw) continue;
    const ok = id => c.options.some(o => o.id === id);
    if (c.kind === 'groups') { const list = raw.split(',').filter(ok); if (list.length) out[c.id] = list; }
    else if (ok(raw)) out[c.id] = raw;
  }
  return out;
}

export function answersToSearch(model, answers) {
  const parts = [];
  for (const c of model.conditions) {
    const a = answers[c.id];
    if (a == null || (Array.isArray(a) && !a.length)) continue;
    parts.push(`${c.id}=${[].concat(a).map(encodeURIComponent).join(',')}`);
  }
  return parts.length ? `?${parts.join('&')}` : '';
}

// ---------- wording ----------

export const condShort = (ctx, id) => ctx.conds[id]?.short ?? ctx.conds[id]?.question ?? id;
export function answerShort(ctx, condId, key) {
  const c = ctx.conds[condId];
  const o = (c?.subgroups || c?.options || []).find(x => x.id === key);
  return o?.phrase ?? o?.label ?? key;
}
export const groupShort = (ctx, id) => W.GROUP_SHORT[id] ?? ctx.MG[id]?.label ?? id;
export function pathShort(ctx, id) {
  const p = ctx.MP[id];
  return p.category && ctx.MG[p.group].paths.length > 1 ? W.CATEGORY[p.category] : groupShort(ctx, p.group);
}
export const pathFull = (ctx, id) => { const p = ctx.MP[id]; return ctx.MG[p.group].paths.length > 1 ? `${groupShort(ctx, p.group)}: ${W.CATEGORY[p.category] ?? p.label}` : groupShort(ctx, p.group); };
export const groupNames = (ctx, pathIds) => [...new Set(pathIds.map(id => ctx.MP[id].group))].map(g => groupShort(ctx, g));

// The mark and plain label for a cell. A favourable cell that rests only on rules binding every
// decider is "allowed by the rules" (kind ok): it says nothing in this sponsor's favour.
const GOOD = ['confirmed-by-reply', 'accepted-in-writing', 'precedent-exists'];
export function statusOf(cell) {
  let id = cell.status;
  if (id === 'silent' && (cell.silentWhileOthersObject ?? cell.othersObject?.length)) id = 'silent-others-object';
  else if (GOOD.includes(id) && !cell.evidence?.some(e => e.origin === 'decider' && (e.direction === 'for' || e.direction === 'allows'))) id = 'allowed-by-rules';
  return { id, ...W.STATUS[id] };
}
const KIND_ORDER = ['closes', 'against', 'ask', 'said', 'for', 'ok', 'silent'];
export const kindRank = k => KIND_ORDER.indexOf(k);

export function fmtDate(iso) {
  if (!iso) return '';
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(iso);
  if (!m) return iso;
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[2] - 1];
  return `${m[3] ? `${+m[3]} ` : ''}${mon} ${m[1]}`;
}
export const fmtInt = n => n == null ? '' : Number(n).toLocaleString('en-US');
export function fmtRate(r) { const p = r * 100; return `${p < 10 ? p.toFixed(1).replace(/\.0$/, '') : Math.round(p)}%`; }
export function fmtStay(months) { return months == null ? '' : months >= 24 ? `${months / 12} years` : months === 12 ? '12 months' : `${months} months`; }

// ---------- context ----------

export function makeContext(model, evaluate, answers) {
  const res = evaluate(model, answers);
  const ctx = {
    model, evaluate, answers, res,
    conds: Object.fromEntries(model.conditions.map(c => [c.id, c])),
    MG: Object.fromEntries(model.groups.map(g => [g.id, g])),
    MP: Object.fromEntries(model.paths.map(p => [p.id, p])),
    P: Object.fromEntries(res.paths.map(p => [p.id, p])),
    G: Object.fromEntries(res.groups.map(g => [g.id, g])),
    answered: Object.keys(res.answers).length,
  };
  ctx.counts = {
    paths: res.paths.length,
    open: res.paths.filter(p => p.tier === 'open').length,
    part: res.paths.filter(p => p.tier === 'closed-for-part').length,
    closed: res.paths.filter(p => p.tier === 'closed-in-writing').length,
    groups: res.groups.length,
    groupsOpen: res.groups.filter(g => g.tier !== 'closed-in-writing').length,
  };
  return ctx;
}

// For every condition, what each answer would close given the other answers. Used by the questions
// page, so an answered question still shows what its other answers would do.
export function consequences(ctx) {
  const out = {};
  for (const c of ctx.model.conditions) {
    if (c.comparedWith) continue;
    let u = ctx.res.unanswered.find(x => x.condition === c.id);
    if (!u) {
      const rest = { ...ctx.answers }; delete rest[c.id];
      u = ctx.evaluate(ctx.model, rest).unanswered.find(x => x.condition === c.id);
    }
    out[c.id] = u;
  }
  return out;
}

// Every (condition, answer key) the person has given, in the data's order.
export function answeredKeys(ctx) {
  return ctx.model.conditions.filter(c => ctx.res.answers[c.id] && !c.comparedWith).flatMap(c => ctx.res.answers[c.id].map(key => ({ cond: c.id, key })));
}

// The cells of one evaluated path, flat.
export function cellAt(p, cond, key) {
  for (const s of p.steps) for (const c of s.conditions) if (c.condition === cond && c.answered) { const cell = c.cells.find(x => x.answer === key); if (cell) return cell; }
  return null;
}
export const weighs = (mp, cond) => mp.steps.some(s => s.conditions.includes(cond));

// One sponsor or visa: its paths, why any are closed, and its answered cells as evaluate() merged
// them across categories. Each variant is shown for the paths still open, or for all of them when
// the whole group is closed.
export function groupView(ctx, gid) {
  const g = ctx.MG[gid], gr = ctx.G[gid];
  const paths = g.paths.map(id => ctx.P[id]);
  const live = paths.filter(p => p.tier !== 'closed-in-writing');
  const basis = live.length ? live : paths;
  const cells = gr.cells.flatMap(c => c.variants.map(v => {
    const on = live.length ? v.openPaths : v.paths;
    const status = statusOf(v);
    return { ...v, cond: c.condition, key: c.answer, step: c.step, paths: on, status, kind: status.kind, allPaths: on.length === basis.length };
  }).filter(v => v.paths.length)).sort((a, b) => kindRank(a.kind) - kindRank(b.kind));
  const closed = paths.filter(p => p.tier === 'closed-in-writing').map(p => ({ path: p.id, by: p.closedBy }));
  const part = paths.filter(p => p.tier === 'closed-for-part').map(p => ({ path: p.id, by: p.closedForPart }));
  const since = g.paths.map(id => ctx.MP[id].precedents.since).filter(Boolean)[0];
  return {
    g, tier: gr.tier, paths, basis, cells, closed, part, since, enquiry: gr.enquiry, gaps: gr.gaps,
    points: cells.filter(c => c.raised),
    tooNew: g.paths.every(id => ctx.MP[id].precedents.coverage === 'too-new-to-show'),
    favour: cells.filter(c => c.kind === 'for'), allowed: cells.filter(c => c.kind === 'ok'),
    against: cells.filter(c => c.kind === 'closes' || c.kind === 'against'),
    silent: cells.filter(c => c.kind === 'silent'),
  };
}

// How every sponsor and visa treats one answer to one condition, bucketed by kind of mark.
export function conditionView(ctx, condId, key) {
  const buckets = Object.fromEntries(KIND_ORDER.map(k => [k, []]));
  const by = ctx.res.byAnswer[condId][key];
  for (const g of ctx.model.groups) {
    const rows = g.paths.filter(id => weighs(ctx.MP[id], condId)).map(id => ({ path: id, cell: ctx.MP[id].cells[condId]?.[key] ?? { status: 'silent', evidence: [], outOfScope: [] } }));
    if (!rows.length) continue;
    // Group the sponsor's paths by status, so "closed for Research Scholar only" stays visible.
    const byStatus = new Map();
    for (const r of rows) {
      const st = statusOf({ ...r.cell, silentWhileOthersObject: by.silentWhileOthersObject.includes(r.path) });
      (byStatus.get(st.id) ?? byStatus.set(st.id, { st, rs: [] }).get(st.id)).rs.push(r);
    }
    for (const { st, rs } of byStatus.values()) {
      const ev = new Map(); const oos = new Set(); const gaps = new Set();
      for (const r of rs) { r.cell.evidence.forEach(e => ev.set(e.id, e)); r.cell.outOfScope.forEach(id => oos.add(id)); (r.cell.gaps ?? []).forEach(id => gaps.add(id)); }
      buckets[st.kind].push({ group: g.id, paths: rs.map(r => r.path), all: rs.length === rows.length, status: st, evidence: [...ev.values()], outOfScope: [...oos], gaps: [...gaps] });
    }
  }
  return { buckets, notWeighed: by.notWeighedBy, anyoneWritten: by.anyoneWritten };
}

// The questions still to answer, in evaluate()'s order, grouped by how readily the organiser knows
// the answer. `hold` is a tick-several question being answered: it keeps its place until done.
export function questionOrder(ctx, hold) {
  let rows = ctx.res.unansweredInOrder;
  if (hold && ctx.res.answers[hold]) {
    const rest = { ...ctx.answers }; delete rest[hold];
    const at = ctx.evaluate(ctx.model, rest).unansweredInOrder;
    const held = at.find(u => u.condition === hold);
    const before = new Set(at.slice(0, at.indexOf(held)).map(u => u.condition));
    rows = [...rows.filter(u => before.has(u.condition)), { ...held, held: true }, ...rows.filter(u => !before.has(u.condition))];
  }
  return ctx.model.easeLevels.map(l => ({ level: l.id, rows: rows.filter(u => u.ease === l.id) })).filter(l => l.rows.length);
}

// Rows for the side-by-side grid: one per sponsor or visa, or one per path where its paths differ.
export function gridRows(ctx, cols) {
  const rows = [];
  for (const gr of ctx.res.groups) {
    const g = ctx.MG[gr.id];
    const sig = id => ctx.P[id].tier + cols.map(c => { const cell = cellAt(ctx.P[id], c.cond, c.key); return cell ? statusOf(cell).id : '-'; }).join(',');
    const same = new Set(g.paths.map(sig)).size === 1;
    for (const id of same ? [g.paths[0]] : gr.paths) rows.push({ group: g.id, path: id, whole: same, label: same ? groupShort(ctx, g.id) : pathFull(ctx, id), count: same ? g.paths.length : 1 });
  }
  return rows;
}

// Reasons in words: "a house where visitors also live".
export const closedWhy = (ctx, by) => by.flatMap(b => b.answers.map(a => answerShort(ctx, b.condition, a)));
export const KINDS = KIND_ORDER;

// Gap records for a list of ids, leaving out any already shown higher on the page.
export function gapsOf(ctx, ids = [], shown = new Set()) {
  const out = [];
  for (const id of ids) { if (shown.has(id)) continue; const g = ctx.model.gaps.find(x => x.id === id); if (g) { shown.add(id); out.push(g); } }
  return out;
}
