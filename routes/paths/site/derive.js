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

export const condShort = (ctx, id) => W.COND[id] ?? ctx.conds[id]?.question ?? id;
export function answerShort(ctx, condId, key) {
  const c = ctx.conds[condId];
  return W.ANSWER[condId]?.[key] ?? (c?.subgroups || c?.options || []).find(o => o.id === key)?.label ?? key;
}
export const groupShort = (ctx, id) => W.GROUP_SHORT[id] ?? ctx.MG[id]?.label ?? id;
export function pathShort(ctx, id) {
  const p = ctx.MP[id];
  return p.category && ctx.MG[p.group].paths.length > 1 ? W.CATEGORY[p.category] : groupShort(ctx, p.group);
}
export const pathFull = (ctx, id) => { const p = ctx.MP[id]; return ctx.MG[p.group].paths.length > 1 ? `${groupShort(ctx, p.group)}: ${W.CATEGORY[p.category] ?? p.label}` : groupShort(ctx, p.group); };
export const groupNames = (ctx, pathIds) => [...new Set(pathIds.map(id => ctx.MP[id].group))].map(g => groupShort(ctx, g));

export function statusOf(cell) {
  const id = cell.status === 'silent' && cell.othersObject?.length ? 'silent-others-object' : cell.status;
  return { id, ...W.STATUS[id] };
}
const KIND_ORDER = ['closes', 'against', 'ask', 'said', 'for', 'silent'];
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
export function pathCells(p) {
  return p.steps.flatMap(s => s.conditions.filter(c => c.answered).flatMap(c => c.cells.map(cell => ({ step: s.id, cond: c.condition, ...cell }))));
}
export function cellAt(p, cond, key) {
  for (const s of p.steps) for (const c of s.conditions) if (c.condition === cond && c.answered) { const cell = c.cells.find(x => x.answer === key); if (cell) return cell; }
  return null;
}
export const weighs = (mp, cond) => mp.steps.some(s => s.conditions.includes(cond));

// One sponsor or visa: its paths, why any are closed, and its answers merged across the paths
// still open (or across all of them when the whole group is closed).
export function groupView(ctx, gid) {
  const g = ctx.MG[gid], gr = ctx.G[gid];
  const paths = g.paths.map(id => ctx.P[id]);
  const live = paths.filter(p => p.tier !== 'closed-in-writing');
  const basis = live.length ? live : paths;
  const merged = new Map();
  for (const p of basis) for (const cell of pathCells(p)) {
    // Categories that stand differently on the same answer stay apart, each named.
    const st = statusOf(cell), k = `${cell.cond}|${cell.answer}|${st.id}`;
    const m = merged.get(k) ?? { cond: cell.cond, key: cell.answer, step: cell.step, paths: [], kind: st.kind, status: st, evidence: new Map(), outOfScope: new Set(), othersObject: new Set(), mixed: false };
    m.paths.push(p.id); m.mixed ||= cell.mixed;
    for (const e of cell.evidence) if (!m.evidence.has(e.id)) m.evidence.set(e.id, e.direction);
    for (const id of cell.outOfScope) m.outOfScope.add(id);
    for (const id of cell.othersObject) m.othersObject.add(id);
    merged.set(k, m);
  }
  const cells = [...merged.values()].map(m => ({ ...m, evidence: [...m.evidence].map(([id, direction]) => ({ id, direction })), outOfScope: [...m.outOfScope], othersObject: [...m.othersObject], allPaths: m.paths.length === basis.length }))
    .sort((a, b) => kindRank(a.kind) - kindRank(b.kind));
  // A point to raise is any merged cell that evaluate() lists under pointsToRaise on some path.
  const raised = new Map();
  for (const p of basis) for (const r of p.pointsToRaise) {
    const k = `${p.id}|${r.condition}|${r.answer}`;
    raised.set(k, r.ask);
  }
  const points = cells.map(c => ({ ...c, raisedOn: c.paths.filter(id => raised.has(`${id}|${c.cond}|${c.key}`)) })).filter(c => c.raisedOn.length)
    .map(c => ({ ...c, ask: [...new Set(c.raisedOn.flatMap(id => raised.get(`${id}|${c.cond}|${c.key}`)))] }));
  const closed = paths.filter(p => p.tier === 'closed-in-writing').map(p => ({ path: p.id, by: p.closedBy }));
  const part = paths.filter(p => p.tier === 'closed-for-part').map(p => ({ path: p.id, by: p.closedForPart }));
  const coverage = [...new Set(g.paths.map(id => ctx.MP[id].precedents.coverage))];
  const since = g.paths.map(id => ctx.MP[id].precedents.since).filter(Boolean)[0];
  return {
    g, tier: gr.tier, paths, basis, cells, points, closed, part, coverage, since,
    tooNew: g.paths.every(id => ctx.MP[id].precedents.coverage === 'too-new-to-show'),
    favour: cells.filter(c => c.kind === 'for'), against: cells.filter(c => c.kind === 'closes' || c.kind === 'against'),
    silent: cells.filter(c => c.kind === 'silent'),
  };
}

// How every sponsor and visa treats one answer to one condition, bucketed by kind of mark.
export function conditionView(ctx, condId, key) {
  const buckets = Object.fromEntries(KIND_ORDER.map(k => [k, []]));
  const notWeighed = [];
  for (const g of ctx.model.groups) {
    const rows = g.paths.filter(id => weighs(ctx.MP[id], condId)).map(id => {
      const raw = ctx.MP[id].cells[condId]?.[key] ?? { status: 'silent', evidence: [], outOfScope: [] };
      return { path: id, cell: raw };
    });
    if (!rows.length) { notWeighed.push(g.id); continue; }
    // Group the sponsor's paths by status, so "closed for Research Scholar only" stays visible.
    const byStatus = new Map();
    for (const r of rows) { const k = r.cell.status; (byStatus.get(k) ?? byStatus.set(k, []).get(k)).push(r); }
    for (const [status, rs] of byStatus) {
      const others = status === 'silent' && othersObject(ctx, rs[0].path, condId, key);
      const st = statusOf({ status, othersObject: others ? [1] : [] });
      const ev = new Map(); const oos = new Set();
      for (const r of rs) { r.cell.evidence.forEach(e => ev.set(e.id, e.direction)); r.cell.outOfScope.forEach(id => oos.add(id)); }
      buckets[st.kind].push({ group: g.id, paths: rs.map(r => r.path), all: rs.length === rows.length, status: st, evidence: [...ev].map(([id, direction]) => ({ id, direction })), outOfScope: [...oos] });
    }
  }
  return { buckets, notWeighed };
}

// Whether another path with the same chain of steps objects in writing to this answer (the same
// test evaluate() applies before it adds a silent cell to pointsToRaise).
function othersObject(ctx, pathId, condId, key) {
  const fam = ctx.MP[pathId].family;
  return ctx.model.paths.some(p => p.id !== pathId && p.family === fam && ['closed-in-writing', 'obstacle-in-writing'].includes(p.cells[condId]?.[key]?.status));
}

// Rows for the side-by-side grid: one per sponsor or visa, or one per path where its paths differ.
export function gridRows(ctx, cols) {
  const rows = [];
  for (const gr of ctx.res.groups) {
    const g = ctx.MG[gr.id];
    const sig = id => ctx.P[id].tier + cols.map(c => cellAt(ctx.P[id], c.cond, c.key)?.status ?? '-').join(',');
    const same = new Set(g.paths.map(sig)).size === 1;
    for (const id of same ? [g.paths[0]] : gr.paths) rows.push({ group: g.id, path: id, whole: same, label: same ? groupShort(ctx, g.id) : pathFull(ctx, id), count: same ? g.paths.length : 1 });
  }
  return rows;
}

// Reasons in words: "a house where visitors also live".
export const closedWhy = (ctx, by) => by.flatMap(b => b.answers.map(a => answerShort(ctx, b.condition, a)));
export const KINDS = KIND_ORDER;
