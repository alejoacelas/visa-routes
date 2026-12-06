// Scoring engine for the routes decision tool. Plain ES module, no dependencies.
// Runs in the browser and in node. Formulas are documented in MODEL.md.
//
//   const model = loadModel(premisesJson, routesJson);
//   const { routes, questions, blockers, total } = analyse(model, answers);
//
// Answers: { premiseId: value }. Leave a premise out, or give null or "unknown", when unknown.
//   binary / categorical : a value id, e.g. "yes", "residential"
//   threshold            : a band id (e.g. "2000to4999") or an exact number (e.g. 3000)
//   fraction             : a level id (e.g. "few") or a number from 0 to 1
//   mix                  : { groupId: true | level id | number }: the groups expected, with a share
//                          where one is stated. Groups left out count as nobody. See mixShares.
// Any answer except a mix may be a list of possible answers: "one of these, not the others".

const EPS = 1e-12;

// ---------- model ----------

export function loadModel(premisesJson, routesJson, { specialistProgram } = {}) {
  const vars = {}; // every variable an answer can set; a mix premise contributes one per part
  const premises = premisesJson.premises;
  const levels = premisesJson.levels || [];
  for (const p of premises) {
    if (p.type === 'mix') {
      // Unanswered, each part takes the weight of the groups it belongs to.
      for (const part of p.parts) {
        const id = `${p.id}.${part.id}`;
        const mean = p.groups.reduce((t, g) => t + (g.parts.includes(part.id) ? g.weight.value : 0), 0);
        vars[id] = { id, type: 'fraction', parent: p.id, part: part.id, label: part.label, mean, levels };
      }
    } else if (p.type === 'fraction') {
      vars[p.id] = { id: p.id, type: 'fraction', label: p.question, mean: p.baseRate.mean, levels };
    } else if (p.type === 'threshold') {
      vars[p.id] = { id: p.id, type: 'threshold', label: p.question, bands: p.bands, dist: p.baseRate.dist };
    } else {
      vars[p.id] = { id: p.id, type: p.type, label: p.question, values: p.values, dist: p.baseRate.dist };
    }
  }

  const { categories, ruleSets, effortLevels, meta } = routesJson;
  const routes = routesJson.routes.map((route) => ({
    ...route,
    variants: route.categories.map((catId) => resolveVariant(route, catId, categories, ruleSets, meta)),
  }));
  if (specialistProgram) {
    const program = meta.specialistPrograms.find(p => p.number === specialistProgram);
    if (!program) throw new Error('Unknown Japanese language Specialist program');
    const variant = routes.find(r => r.id === program.route).variants.find(v => v.category === 'jSpecialist');
    variant.maxStayMonths = program.maxStayMonths;
    variant.specialistProgram = program.number;
  }
  return { vars, premises, levels, routes, categories, effortLevels, meta };
}

// One variant = one visa category the route can use. A sponsor that offers three J-1
// categories has three variants; the route is scored on its best one.
function resolveVariant(route, catId, categories, ruleSets, meta) {
  const cat = categories[catId];
  const inherited = (cat.inherits || []).map((id) => ruleSets[id]);
  const applies = (x) => !x.appliesTo || x.appliesTo.includes(catId);
  const merge = (key) => {
    const base = [...inherited.flatMap((s) => s[key] || []), ...(cat[key] || [])];
    const own = (route[key] || []).filter(applies);
    const overridden = new Set(own.flatMap((x) => (x.overrides ? [].concat(x.overrides) : [])));
    return [...base.filter((x) => !overridden.has(x.id)), ...own];
  };
  const cost = route.perVisaCost
    ? (route.perVisaCost.byCategory && route.perVisaCost.byCategory[catId]) || route.perVisaCost.usd
    : cat.perVisaCost.usd;
  const rules = merge('rules');
  rules.push({
    id: 'cost', premise: meta.costPremise, kind: 'hard', when: { lt: cost }, factor: 0,
    reason: `Fees of about $${cost.toLocaleString('en-US')} per participant are above the stated budget.`,
    basis: 'decision', sources: [],
  });
  return {
    category: catId, categoryLabel: cat.label, base: route.base.p, cost,
    schedule: (route.perVisaCost || cat.perVisaCost).schedule,
    maxStayMonths: cat.maxStayMonths.value, rules, terms: merge('participants'),
    stayPremise: meta.stayPremise,
  };
}

// ---------- answers ----------

function normalise(model, answers = {}) {
  const out = new Map();
  const known = (a) => a !== undefined && a !== null && a !== 'unknown';
  for (const p of model.premises) {
    if (p.type === 'mix') {
      const shares = known(answers[p.id]) ? mixShares(model, p.id, answers[p.id]) : null;
      for (const part of p.parts) {
        const id = `${p.id}.${part.id}`;
        // Without an answer to the whole question, one part may still be set on its own ("nationality.vwp").
        if (shares) out.set(id, shares.parts[part.id]);
        else if (known(answers[id])) out.set(id, checkAnswer(model.vars[id], answers[id]));
      }
    } else if (known(answers[p.id])) {
      out.set(p.id, checkAnswer(model.vars[p.id], answers[p.id]));
    }
  }
  return out;
}

// A share given as a level id ("few") or a number from 0 to 1, as a number. Undefined if it is neither.
function shareOf(levels, a) {
  if (typeof a === 'number') return a >= 0 && a <= 1 ? a : undefined;
  const l = levels.find((x) => x.id === a);
  return l ? l.share : undefined;
}

// The answer to a mix question, as shares of participants.
//   answer: { groupId: true | level id | number }. A group left out is not expected: nobody.
//   - A group with a stated share (level or number) takes it. If stated shares sum to more than 1
//     they are scaled down to sum to 1.
//   - The groups marked true split what is left in proportion to their weights (the mix assumed
//     when the question is unanswered).
//   - If every group has a stated share and they sum to less than 1, the rest is taken as the
//     group that belongs to no part (people on none of the lists), ticked or not.
// Returns { groups: { groupId: share }, parts: { partId: share } }; a part's share is the sum over
// the groups that contain it.
export function mixShares(model, premiseId, answer) {
  const p = model.premises.find((x) => x.id === premiseId);
  const bad = () => { throw new Error(`Invalid answer for ${premiseId}: ${JSON.stringify(answer)}`); };
  if (!p || p.type !== 'mix' || typeof answer !== 'object' || Array.isArray(answer)) bad();
  for (const id of Object.keys(answer)) if (!p.groups.some((g) => g.id === id)) bad();
  const stated = {};
  const open = [];
  for (const g of p.groups) {
    const a = answer[g.id];
    if (a === undefined || a === null || a === false) continue;
    if (a === true) { open.push(g); continue; }
    const x = shareOf(model.levels, a);
    if (x === undefined) bad();
    stated[g.id] = x;
  }
  if (!open.length && !Object.keys(stated).length) bad(); // nothing expected is not an answer: leave the question out
  const sum = Object.values(stated).reduce((t, x) => t + x, 0);
  const scale = sum > 1 ? 1 / sum : 1;
  const rest = Math.max(0, 1 - sum * scale);
  const weight = open.reduce((t, g) => t + g.weight.value, 0);
  const groups = {};
  for (const g of p.groups) {
    groups[g.id] = g.id in stated ? stated[g.id] * scale : open.includes(g) && weight > 0 ? (rest * g.weight.value) / weight : 0;
  }
  if (!open.length) for (const g of p.groups) if (!g.parts.length) groups[g.id] += rest;
  const parts = {};
  for (const part of p.parts) parts[part.id] = Math.min(1, p.groups.reduce((t, g) => t + (g.parts.includes(part.id) ? groups[g.id] : 0), 0));
  return { groups, parts };
}

// An answer may also be a list of possible answers ("one of these, not the others").
// A list of shares is taken as their mean; a list of options keeps the base rates among them.
// A share given as a level id is returned as its number.
function checkAnswer(v, a) {
  const bad = () => { throw new Error(`Invalid answer for ${v.id}: ${JSON.stringify(a)}`); };
  if (Array.isArray(a)) {
    if (!a.length) bad();
    const list = a.map((x) => checkAnswer(v, x));
    if (list.length === 1) return list[0];
    if (v.type === 'fraction') return list.reduce((s, x) => s + x, 0) / list.length;
    if (v.type === 'threshold' && list.some((x) => typeof x === 'number')) bad();
    return [...new Set(list)];
  }
  if (v.type === 'fraction') { const x = shareOf(v.levels || [], a); if (x === undefined) bad(); return x; }
  if (v.type === 'threshold') {
    if (typeof a === 'number') { if (!bandOf(v, a)) bad(); }
    else if (!v.bands.some((b) => b.id === a)) bad();
  } else if (!v.values.some((x) => x.id === a)) bad();
  return a;
}

// Open-ended exact answers share the last band; its finite hi still bounds the unanswered prior.
export const bandOf = (v, x) => Number.isFinite(x) && v.bands.find(b => x >= b.lo && (b.openEnded || x < b.hi));

// The possible values of a variable given its answer, as weighted points.
// Unknown categorical: the base rates. Threshold given as a band (or unknown): the number is
// taken as equally likely anywhere in the band, and the band is split at `cuts` so every
// rule threshold falls on a boundary. Fraction: its answer, or its base-rate mean.
function atoms(v, a, cuts = []) {
  if (v.type === 'fraction') return [{ x: a === undefined ? v.mean : a, p: 1 }];
  if (Array.isArray(a)) {
    const list = v.type === 'threshold' ? v.bands.filter((b) => a.includes(b.id)).map((b) => b.id) : a;
    const w = list.map((id) => v.dist[id] || 0);
    const total = w.reduce((s, x) => s + x, 0);
    const share = list.map((id, i) => (total > 0 ? w[i] / total : 1 / list.length));
    if (v.type !== 'threshold') return list.map((x, i) => ({ x, p: share[i] }));
    return list.flatMap((id, i) => atoms(v, id, cuts).map((at) => ({ ...at, p: at.p * share[i] })));
  }
  if (v.type !== 'threshold') {
    if (a !== undefined) return [{ x: a, p: 1 }];
    return Object.entries(v.dist).map(([x, p]) => ({ x, p }));
  }
  if (typeof a === 'number') return [{ x: a, band: bandOf(v, a).id, p: 1 }];
  const bands = a !== undefined ? [[v.bands.find((b) => b.id === a), 1]] : v.bands.map((b) => [b, v.dist[b.id]]);
  const out = [];
  for (const [b, pb] of bands) {
    const edges = [b.lo, ...cuts.filter((c) => c > b.lo && c < b.hi).sort((x, y) => x - y), b.hi];
    for (let i = 0; i < edges.length - 1; i++) {
      out.push({ x: (edges[i] + edges[i + 1]) / 2, band: b.id, p: (pb * (edges[i + 1] - edges[i])) / (b.hi - b.lo) });
    }
  }
  return out;
}

// ---------- scoring one variant ----------

function ruleFactor(rule, v, atom) {
  if (rule.kind === 'allow') return 1;
  if (rule.levels) {
    const key = v.type === 'threshold' ? atom.band : atom.x;
    return key in rule.levels ? rule.levels[key] : 1;
  }
  const { lt, gte } = rule.when;
  const hit = (lt === undefined || atom.x < lt) && (gte === undefined || atom.x >= gte);
  return hit ? rule.factor : 1;
}

function termValue(term, frac) {
  if (term.scale !== undefined) return term.scale;
  if (term.only) return frac(term.only);
  if (term.onlyAnyOf) return 1 - term.onlyAnyOf.reduce((acc, id) => acc * (1 - frac(id)), 1);
  let lost = 0;
  for (const part of term.lose || []) {
    const ids = [].concat(part.share);
    let joint = ids.reduce((acc, id) => acc * frac(id), 1);
    if (part.complement) joint = 1 - joint;
    lost += part.weight * joint;
  }
  return Math.min(1, Math.max(0, 1 - lost));
}

const termVars = (term) => (term.only ? [term.only] : term.onlyAnyOf ? [...term.onlyAnyOf] : (term.lose || []).flatMap((p) => [].concat(p.share)));

function scoreVariant(model, variant, ans) {
  const { vars } = model;
  const byPremise = new Map();
  const stayVar = vars[variant.stayPremise];
  const schedule = variant.schedule;
  const cuts = schedule ? Array.from({ length: variant.maxStayMonths }, (_, i) => i + 1) : [variant.maxStayMonths];
  const stays = atoms(stayVar, ans.get(variant.stayPremise), cuts);
  let cost = variant.cost;
  let costLabel = 'six-month estimate';
  let feeRule;
  if (schedule) {
    for (const stay of stays) {
      const months = Math.min(stay.x, variant.maxStayMonths);
      const [, sponsorFee] = schedule.tiers.find(([limit]) => months <= limit);
      stay.cost = sponsorFee + schedule.fixed + Math.ceil(months) * schedule.monthly;
    }
    cost = stays.reduce((sum, stay) => sum + stay.p * stay.cost, 0);
    costLabel = typeof ans.get(variant.stayPremise) === 'number' ? 'for the covered stay' : 'average over possible stay lengths';
  }
  for (const r of variant.rules) {
    if (schedule && r.id === 'cost') {
      feeRule = r;
      continue;
    }
    if (!byPremise.has(r.premise)) byPremise.set(r.premise, []);
    byPremise.get(r.premise).push(r);
  }

  let probability = variant.base;
  const factors = [];
  const blockedBy = [];
  const needsExact = [];
  for (const [pid, rules] of byPremise) {
    const v = vars[pid];
    const a = ans.get(pid);
    const cuts = rules.flatMap((r) => (r.when ? [r.when.lt, r.when.gte].filter((c) => c !== undefined) : []));
    let expected = 0;
    let blockRisk = 0;
    const hits = new Map();
    for (const atom of atoms(v, a, cuts)) {
      let f = 1;
      for (const r of rules) {
        const fr = ruleFactor(r, v, atom);
        if (fr !== 1) hits.set(r, (hits.get(r) || 0) + atom.p);
        f *= fr;
      }
      expected += atom.p * f;
      if (f === 0) blockRisk += atom.p;
    }
    probability *= expected;
    const answered = a !== undefined;
    const active = [...hits].map(([r, p]) => ({
      id: r.id, kind: r.kind, p, reason: r.reason, basis: r.basis, sources: r.sources || [], quote: r.quote, quoteSource: r.quoteSource, cites: r.cites,
    }));
    const allowed = rules.filter((r) => r.kind === 'allow').map((r) => ({
      id: r.id, kind: 'allow', reason: r.reason, basis: r.basis, sources: r.sources || [], quote: r.quote, quoteSource: r.quoteSource, cites: r.cites,
    }));
    if (expected !== 1 || allowed.length) factors.push({ premise: pid, answered, factor: expected, blockRisk, rules: [...active, ...allowed] });
    if (answered && blockRisk >= 1 - EPS) {
      for (const r of active.filter((x) => x.kind === 'hard')) blockedBy.push({ premise: pid, rule: r.id, reason: r.reason, basis: r.basis, sources: r.sources, quote: r.quote, quoteSource: r.quoteSource, cites: r.cites });
    }
    if (answered && typeof a === 'string' && v.type === 'threshold') {
      const b = v.bands.find((x) => x.id === a);
      if (cuts.some((c) => c > b.lo && c < b.hi)) needsExact.push(pid);
    }
  }

  let stayCoverage = stays.reduce((sum, stay) => sum + stay.p * Math.min(1, variant.maxStayMonths / stay.x), 0);
  if (feeRule) {
    const pid = feeRule.premise;
    const budget = ans.get(pid);
    const thresholds = [...new Set(stays.map((stay) => stay.cost))];
    const budgets = atoms(vars[pid], budget, thresholds);
    let affordable = 0;
    let affordableCoverage = 0;
    for (const stay of stays) {
      const share = budgets.reduce((sum, b) => sum + (b.x >= stay.cost ? b.p : 0), 0);
      affordable += stay.p * share;
      affordableCoverage += stay.p * share * Math.min(1, variant.maxStayMonths / stay.x);
    }
    const risk = Math.max(0, 1 - affordable);
    if (risk > EPS) {
      const min = Math.min(...thresholds).toLocaleString('en-US');
      const max = Math.max(...thresholds).toLocaleString('en-US');
      const price = min === max ? '$' + min : '$' + min + '–$' + max;
      const reason = 'Estimated fees are ' + price + ' per participant across the covered stay lengths.';
      const rule = { ...feeRule, reason, p: risk };
      const answered = budget !== undefined;
      factors.push({ premise: pid, answered, factor: affordable, blockRisk: risk, rules: [rule] });
      if (answered && affordable < EPS) blockedBy.push({ premise: pid, rule: rule.id, reason, basis: rule.basis, sources: rule.sources });
      if (risk < 1 - EPS && typeof budget === 'string') needsExact.push(pid);
      if (risk < 1 - EPS && typeof ans.get(variant.stayPremise) === 'string') needsExact.push(variant.stayPremise);
    }
    probability *= affordable;
    if (affordable > EPS) stayCoverage = affordableCoverage / affordable;
  }

  const frac = (id) => (ans.has(id) ? ans.get(id) : vars[id].mean);
  let participantShare = 1;
  const terms = [];
  for (const t of variant.terms) {
    let value = termValue(t, frac);
    const ids = termVars(t);
    if (t.given) {
      // The term applies only when `given.premise` has one of `given.levels`.
      const g = vars[t.given.premise];
      const pApplies = atoms(g, ans.get(g.id))
        .reduce((acc, at) => acc + (t.given.levels.includes(g.type === 'threshold' ? at.band : at.x) ? at.p : 0), 0);
      value = pApplies * value + (1 - pApplies);
      ids.unshift(g.id);
    }
    const answered = ids.length > 0 && ids.every((id) => ans.has(id));
    participantShare *= value;
    terms.push({ id: t.id, label: t.label, value, premises: ids, answered, allow: Boolean(t.allow), reason: t.reason, basis: t.basis, sources: t.sources || [], quote: t.quote, quoteSource: t.quoteSource, cites: t.cites });
    if (value <= EPS && answered) {
      for (const pid of ids) blockedBy.push({ premise: pid, rule: t.id, reason: t.reason, basis: t.basis, sources: t.sources || [], quote: t.quote, quoteSource: t.quoteSource, cites: t.cites });
    }
  }

  const blocked = blockedBy.length > 0;
  const value = stayCoverage * participantShare;
  return {
    category: variant.category, categoryLabel: variant.categoryLabel, blocked, blockedBy,
    probability: blocked ? 0 : probability, value, stayCoverage, participantShare,
    expectedValue: blocked ? 0 : probability * value,
    perVisaCostUsd: cost, costLabel, specialistProgram: variant.specialistProgram, maxStayMonths: variant.maxStayMonths, base: variant.base,
    factors, terms, needsExact,
    openRisks: factors.filter((f) => !f.answered && f.blockRisk > EPS).map((f) => ({ premise: f.premise, blockRisk: f.blockRisk })),
  };
}

function scoreRoute(model, route, ans) {
  const variants = route.variants.map((v) => scoreVariant(model, v, ans));
  const best = variants.reduce((a, b) => (b.expectedValue > a.expectedValue + EPS ? b : a));
  const blocked = variants.every((v) => v.blocked);
  const seen = new Set();
  const blockedBy = [];
  if (blocked) {
    for (const v of variants) for (const b of v.blockedBy) {
      const key = `${b.premise}|${b.rule}`;
      if (!seen.has(key)) { seen.add(key); blockedBy.push({ ...b, category: v.category }); }
    }
  }
  const level = model.effortLevels[route.effort.channel];
  return {
    id: route.id, label: route.label, kind: route.kind, group: route.group, categories: route.categories,
    blocked, blockedBy, ...best, blocked, blockedBy,
    effort: { ...route.effort, weight: level.weight, label: level.label, action: level.action },
    priority: best.expectedValue / level.weight,
    variants: variants.map((v) => ({ category: v.category, blocked: v.blocked, probability: v.probability, value: v.value, expectedValue: v.expectedValue })),
  };
}

function scoreAll(model, ans) {
  return model.routes.map((r) => scoreRoute(model, r, ans));
}

// ---------- public API ----------

// Per route: blocked, blockedBy, probability, value, expectedValue, effort, priority, and the
// factors and terms behind them. Sorted by priority (expected value / effort weight).
export function evaluate(model, answers) {
  const routes = scoreAll(model, normalise(model, answers));
  routes.sort((a, b) => b.priority - a.priority || a.label.localeCompare(b.label));
  return {
    routes,
    total: routes.reduce((s, r) => s + r.expectedValue, 0),
    needsExact: [...new Set(routes.filter((r) => !r.blocked).flatMap((r) => r.needsExact))],
  };
}

// The answers a variable could take, with probabilities, used to rank open questions.
function answerDistribution(v) {
  if (v.type === 'fraction') {
    const m = v.mean;
    return [{ answer: 0, p: (1 - m) / 2 }, { answer: m, p: 0.5 }, { answer: 1, p: m / 2 }];
  }
  if (v.type === 'threshold') return v.bands.map((b) => ({ answer: b.id, p: v.dist[b.id] }));
  return v.values.map((x) => ({ answer: x.id, p: v.dist[x.id] }));
}

function answerLabel(v, answer) {
  if (Array.isArray(answer)) return answer.map((x) => answerLabel(v, x)).join(' or ');
  if (v.type === 'fraction') return `${Math.round(answer * 100)}%`;
  const list = v.type === 'threshold' ? v.bands : v.values;
  return list.find((x) => x.id === answer).label;
}

// For each unanswered premise: score = sum over possible answers of
//   P(answer) x sum over routes of |EV(route | answer) - EV(route now)|.
export function rankQuestions(model, answers) {
  const ans = normalise(model, answers);
  const now = scoreAll(model, ans);
  const perVar = [];
  for (const v of Object.values(model.vars)) {
    if (ans.has(v.id)) continue;
    let score = 0;
    const affected = new Set();
    const couldBlock = new Set();
    const byAnswer = [];
    for (const { answer, p } of answerDistribution(v)) {
      const then = scoreAll(model, new Map(ans).set(v.id, answer));
      let abs = 0;
      let net = 0;
      then.forEach((r, i) => {
        const d = r.expectedValue - now[i].expectedValue;
        if (Math.abs(d) > EPS) affected.add(r.id);
        if (r.blocked && !now[i].blocked) couldBlock.add(r.id);
        abs += Math.abs(d);
        net += d;
      });
      score += p * abs;
      byAnswer.push({ answer, label: answerLabel(v, answer), p, totalChange: net, absChange: abs });
    }
    perVar.push({ variable: v.id, premise: v.parent || v.id, part: v.part, label: v.label, score, routesAffected: affected.size, couldBlock: [...couldBlock], byAnswer });
  }
  // A multi premise is one question: its score is the sum of its parts' scores.
  const grouped = new Map();
  for (const q of perVar) {
    if (!grouped.has(q.premise)) grouped.set(q.premise, { premise: q.premise, score: 0, routesAffected: 0, couldBlock: new Set(), parts: [] });
    const g = grouped.get(q.premise);
    g.score += q.score;
    g.routesAffected = Math.max(g.routesAffected, q.routesAffected);
    q.couldBlock.forEach((id) => g.couldBlock.add(id));
    g.parts.push(q);
  }
  const out = [...grouped.values()].map((g) => {
    const single = g.parts.length === 1 && !g.parts[0].part;
    return {
      premise: g.premise, score: g.score, routesAffected: g.routesAffected, couldBlock: [...g.couldBlock],
      ...(single ? { byAnswer: g.parts[0].byAnswer } : { parts: g.parts.sort((a, b) => b.score - a.score) }),
    };
  });
  return out.sort((a, b) => b.score - a.score);
}

// For each answered premise: regain = sum over routes of
//   max(0, best EV the route reaches under any other answer to this premise - EV now).
// Each route is judged against the answer most favourable to it, because one answer can
// open some routes and close others. `bestSingleAnswer` gives the one alternative answer
// that raises total expected value most, and by how much. `alternatives` lists every other
// answer with the expected value it adds (`gain`), the expected value it takes away (`loss`)
// and the routes it changes, so the cost of relaxing a constraint is visible beside the gain.
export function rankBlockers(model, answers) {
  const ans = normalise(model, answers);
  const now = scoreAll(model, ans);
  const totalNow = now.reduce((s, r) => s + r.expectedValue, 0);
  const out = [];
  for (const [id, current] of ans) {
    const v = model.vars[id];
    const candidates = v.type === 'fraction' ? [0, 1]
      : v.type === 'threshold' ? v.bands.map((b) => b.id)
      : v.values.map((x) => x.id);
    const best = now.map((r) => ({ ev: r.expectedValue, answer: null }));
    let bestSingle = null;
    const alternatives = [];
    for (const c of candidates) {
      if (c === current || (typeof current === 'number' && v.type === 'threshold' && bandOf(v, current).id === c)) continue;
      const then = scoreAll(model, new Map(ans).set(id, c));
      const total = then.reduce((s, r) => s + r.expectedValue, 0);
      if (!bestSingle || total > bestSingle.total) bestSingle = { answer: c, label: answerLabel(v, c), total };
      then.forEach((r, i) => { if (r.expectedValue > best[i].ev + EPS) best[i] = { ev: r.expectedValue, answer: c }; });
      // What this one answer does to every route: the trade-off that `regain` leaves out.
      const alt = { answer: c, label: answerLabel(v, c), gain: 0, loss: 0, routes: [] };
      then.forEach((r, i) => {
        const change = r.expectedValue - now[i].expectedValue;
        if (Math.abs(change) <= EPS) return;
        if (change > 0) alt.gain += change; else alt.loss += change;
        alt.routes.push({ id: r.id, change, unblocked: now[i].blocked && !r.blocked, blocked: r.blocked && !now[i].blocked });
      });
      alt.net = alt.gain + alt.loss;
      alternatives.push(alt);
    }
    const routes = [];
    let regain = 0;
    best.forEach((b, i) => {
      const gain = b.ev - now[i].expectedValue;
      if (gain > EPS) {
        regain += gain;
        routes.push({ id: now[i].id, label: now[i].label, gain, answer: b.answer, answerLabel: answerLabel(v, b.answer), unblocked: now[i].blocked });
      }
    });
    out.push({
      variable: id, premise: v.parent || id, part: v.part, label: v.label,
      current, currentLabel: typeof current === 'number' && v.type === 'threshold' ? String(current) : answerLabel(v, current),
      regain,
      blocks: now.filter((r) => r.blockedBy.some((b) => b.premise === id)).map((r) => r.id),
      routes: routes.sort((a, b) => b.gain - a.gain),
      bestSingleAnswer: bestSingle && { answer: bestSingle.answer, label: bestSingle.label, netChange: bestSingle.total - totalNow },
      alternatives: alternatives.sort((a, b) => b.net - a.net),
    });
  }
  return out.sort((a, b) => b.regain - a.regain || b.blocks.length - a.blocks.length);
}

// How each stated answer compares with the other possible answers to the same question, with
// every other answer held as stated. One entry per answered question; the nationality question
// is one entry, compared with "everyone from this group" for each group.
//   total    sum of expected value over all routes, as answered
//   options  every possible answer, best first: its total, `rel` (its total minus the best
//            total, so the best is 0), whether it is the stated answer, and the routes it would
//            change against the stated answer
//   other    the best option that is not the stated answer
//   lead     total minus other.total. Positive: the stated answer beats every alternative by
//            this much. Negative: the best alternative would add this much.
// Sorted from the most negative lead to the most positive.
export function rankAnswers(model, answers) {
  const stated = Object.entries(answers || {}).filter(([, a]) => a !== undefined && a !== null && a !== 'unknown');
  const now = evaluate(model, answers);
  const before = new Map(now.routes.map((r) => [r.id, r]));
  const out = [];
  for (const [id, current] of stated) {
    const p = model.premises.find((x) => x.id === id);
    const candidates = p.type === 'mix' ? p.groups.map((g) => ({ id: g.id, answer: { [g.id]: true }, label: g.label }))
      : p.type === 'fraction' ? model.levels.map((l) => ({ id: l.id, answer: l.id, label: l.label }))
      : (p.bands || p.values).map((x) => ({ id: x.id, answer: x.id, label: x.label }));
    // The option the stated answer is, when it is exactly one of them.
    const statedId = Array.isArray(current) ? null
      : p.type === 'mix' ? (Object.keys(current).length === 1 && Object.values(current)[0] === true ? Object.keys(current)[0] : null)
      : p.type === 'fraction' ? (typeof current === 'number' ? (model.levels.find((l) => Math.abs(l.share - current) < EPS) || {}).id || null : current)
      : p.type === 'threshold' && typeof current === 'number' ? null
      : current;
    const options = candidates.map((c) => {
      const then = evaluate(model, { ...answers, [id]: c.answer });
      const routes = then.routes
        .map((r) => ({ id: r.id, change: r.expectedValue - before.get(r.id).expectedValue, unblocked: before.get(r.id).blocked && !r.blocked, blocked: r.blocked && !before.get(r.id).blocked }))
        .filter((r) => Math.abs(r.change) > EPS || r.unblocked || r.blocked);
      return { id: c.id, answer: c.answer, label: c.label, total: then.total, stated: c.id === statedId, routes };
    }).sort((a, b) => b.total - a.total);
    for (const o of options) o.rel = o.total - options[0].total;
    const other = options.find((o) => !o.stated) || null;
    out.push({ premise: id, current, total: now.total, options, other, lead: other ? now.total - other.total : 0 });
  }
  return out.sort((a, b) => a.lead - b.lead);
}

export function analyse(model, answers) {
  return { ...evaluate(model, answers), questions: rankQuestions(model, answers), blockers: rankBlockers(model, answers), answers: rankAnswers(model, answers) };
}
