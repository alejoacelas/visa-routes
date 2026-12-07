// evaluate(model, answers): what the evidence in paths.json says about each path for one host.
// Pure: no file access, no dates, no randomness. build.mjs reuses deriveStatus.

// Listed from the most adverse to the least informative. This is the display order, not the
// derivation order: a sponsor's reply is read first (see deriveStatus).
export const STATUSES = [
  { id: 'closed-in-writing', label: 'closed in writing', meaning: 'The decider, or a regulator that binds it, states a rule that this answer fails, in words that cover this category.' },
  { id: 'obstacle-in-writing', label: 'obstacle in writing', meaning: 'A written statement counts against this answer but does not settle it: it is hedged, its scope is unclear, it is a recommendation, it is our reading of a rule, or it comes from a decider that does not decide this path.' },
  { id: 'obstacle-in-outcomes', label: 'obstacle in outcomes', meaning: 'Nothing in writing, but decisions went against hosts like this: a measured denial rate or the reasons given in appeal decisions.' },
  { id: 'confirmed-by-reply', label: 'confirmed by reply', meaning: 'The decider answered our question and accepts this answer.' },
  { id: 'accepted-in-writing', label: 'accepted in writing', meaning: 'The decider, or a regulator that binds it, states that this answer is acceptable.' },
  { id: 'precedent-exists', label: 'precedent exists', meaning: 'Nothing in writing, but the decider placed a visitor at a named host that matches this answer.' },
  { id: 'asked-on-form', label: 'asked on a form', meaning: 'The decider\'s form asks about this. Which answer it accepts is not stated.' },
  { id: 'addressed-in-writing', label: 'addressed in writing', meaning: 'The decider writes about this without saying which answer it accepts.' },
  { id: 'silent', label: 'silent', meaning: 'Nothing found from this decider on this answer. Not the same as accepted.' },
];
const ADVERSE = ['closed-in-writing', 'obstacle-in-writing', 'obstacle-in-outcomes'];
const POSITIVE = ['confirmed-by-reply', 'accepted-in-writing', 'precedent-exists'];
const UNSETTLED = ['asked-on-form', 'addressed-in-writing'];

export const ORDERING_RULE =
  'Paths are ordered by what is written down, not by a probability. First: paths nothing closes, then paths closed for only part of the cohort, then paths closed in writing. ' +
  'Within each: fewer answers with an obstacle in writing, then fewer with an obstacle in outcomes, then more answers accepted in writing, confirmed by reply or backed by a precedent, ' +
  'then fewer answers on which this decider is silent while another decider objects in writing, then catalogue order. ' +
  'Step measures (refusal and denial rates) are shown beside each step and never enter the order. With no answers every path ties and the catalogue order is returned.';

// The status of one cell from the evidence that bears on it. `items` carry the direction as it
// reads on this path. Out-of-scope items must not be passed in.
export function deriveStatus(items) {
  const replies = items.filter(i => i.type === 'reply' && i.direction !== 'neutral')
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  if (replies.length) {
    const d = replies[0].direction;
    return d === 'closes' ? 'closed-in-writing' : d === 'against' ? 'obstacle-in-writing' : 'confirmed-by-reply';
  }
  const has = f => items.some(f);
  const written = i => i.type === 'written-rule';
  const outcome = i => i.type === 'measured-rate' || i.type === 'refusal-reason';
  const bad = i => i.direction === 'against' || i.direction === 'closes';
  const good = i => i.direction === 'allows' || i.direction === 'for';
  if (has(i => written(i) && i.direction === 'closes')) return 'closed-in-writing';
  if (has(i => (written(i) || i.type === 'form-question') && bad(i))) return 'obstacle-in-writing';
  if (has(i => outcome(i) && bad(i))) return 'obstacle-in-outcomes';
  if (has(i => written(i) && good(i))) return 'accepted-in-writing';
  if (has(i => i.type === 'precedent' && good(i))) return 'precedent-exists';
  if (has(i => i.type === 'form-question')) return 'asked-on-form';
  if (has(i => written(i) || i.type === 'reply')) return 'addressed-in-writing';
  return 'silent'; // neutral precedents and neutral measures are listed in the cell but decide nothing
}

const SILENT = { status: 'silent', evidence: [], outOfScope: [] };
const OBJECTS = ['closed-in-writing', 'obstacle-in-writing'];

// The other paths with the same chain of steps that object in writing to an answer. A decider's
// silence on that answer is worth a question.
export function othersObjecting(model, pathId, condition, answer) {
  const me = model.paths.find(p => p.id === pathId);
  return model.paths.filter(p => p.id !== pathId && p.family === me.family && OBJECTS.includes(p.cells[condition]?.[answer]?.status)).map(p => p.id);
}

export const QUESTION_ORDER_RULE =
  'Unanswered questions are ordered by how readily the organiser knows the answer: known, then decision, then depends-on-visitors. ' +
  'Within a level: more paths that some answer would close among those still open, then more paths that weigh the condition.';

function keysFor(cond, answer) {
  if (answer == null) return null;
  if (cond.kind === 'cohort') {
    const a = cond.alsoAccepts?.[answer] ?? answer;
    if (!cond.present[a]) throw new Error(`"${answer}" is not an answer to ${cond.id}; use one of ${Object.keys(cond.present).join(', ')}`);
    return cond.present[a];
  }
  const list = cond.kind === 'groups' ? [].concat(answer) : [answer];
  for (const k of list) if (!cond.options.some(o => o.id === k)) throw new Error(`"${k}" is not an answer to ${cond.id}; use one of ${cond.options.map(o => o.id).join(', ')}`);
  return list.length ? list : null;
}
const keyLabel = (cond, key) => (cond.subgroups || cond.options).find(o => o.id === key)?.label ?? key;

export function evaluate(model, answers = {}) {
  const conds = Object.fromEntries(model.conditions.map(c => [c.id, c]));
  for (const id of Object.keys(answers)) if (!conds[id]) throw new Error(`Unknown condition "${id}"`);
  const answered = Object.fromEntries(Object.entries(answers).map(([id, a]) => [id, keysFor(conds[id], a)]).filter(([, k]) => k));
  const cellOf = (path, c, k) => path.cells[c]?.[k] ?? SILENT;
  const groupOf = Object.fromEntries(model.groups.map(g => [g.id, g]));
  const optOf = (c, k) => (conds[c].subgroups || conds[c].options).find(o => o.id === k);
  // Only a named sponsor can be sent a question; other paths have no enquiry state.
  const enquiryOf = (path, cell) => groupOf[path.group].kind === 'j1-sponsor' ? (cell.enquiry ?? { state: 'not-asked' }) : null;

  // For each chain of steps, which other paths object in writing to an answer.
  const objectors = {};
  for (const p of model.paths) for (const [c, byKey] of Object.entries(p.cells)) for (const [k, cell] of Object.entries(byKey)) {
    if (OBJECTS.includes(cell.status)) ((objectors[`${p.family}|${c}|${k}`] ||= [])).push(p.id);
  }
  const objectorsTo = (p, c, k) => (objectors[`${p.family}|${c}|${k}`] || []).filter(id => id !== p.id);

  const closesPath = (path, condId, keys) => {
    const closed = keys.filter(k => cellOf(path, condId, k).status === 'closed-in-writing');
    return closed.length === 0 ? 'no' : closed.length === keys.length ? 'all' : 'part';
  };

  const results = model.paths.map((path, order) => {
    const closedBy = [], closedForPart = [], pointsToRaise = [];
    const tally = { obstacleInWriting: 0, obstacleInOutcomes: 0, positive: 0, unsettled: 0, silentWhereOthersObject: 0 };
    const steps = path.steps.map(step => {
      const conditions = step.conditions.map(condId => {
        const cond = conds[condId], keys = answered[condId];
        if (!keys) return { condition: condId, question: cond.question, answered: false };
        const cells = keys.map(k => {
          const cell = cellOf(path, condId, k);
          const others = cell.status === 'silent' ? objectorsTo(path, condId, k) : [];
          return { answer: k, label: keyLabel(cond, k), status: cell.status, evidence: cell.evidence, outOfScope: cell.outOfScope, mixed: !!cell.mixed, othersObject: others, gaps: cell.gaps ?? [], enquiry: enquiryOf(path, cell) };
        });
        const ev = cells.flatMap(c => c.status === 'closed-in-writing' ? c.evidence.filter(e => e.direction === 'closes').map(e => e.id) : []);
        const closes = closesPath(path, condId, keys);
        if (closes === 'all') closedBy.push({ step: step.id, condition: condId, answers: keys, evidence: [...new Set(ev)] });
        if (closes === 'part') closedForPart.push({ step: step.id, condition: condId, answers: cells.filter(c => c.status === 'closed-in-writing').map(c => c.answer), stillOpenFor: cells.filter(c => c.status !== 'closed-in-writing').map(c => c.answer), evidence: [...new Set(ev)] });
        for (const c of cells) {
          if (c.status === 'obstacle-in-writing') tally.obstacleInWriting++;
          else if (c.status === 'obstacle-in-outcomes') tally.obstacleInOutcomes++;
          else if (POSITIVE.includes(c.status)) tally.positive++;
          else if (UNSETTLED.includes(c.status)) tally.unsettled++;
          else if (c.status === 'silent' && c.othersObject.length) tally.silentWhereOthersObject++;
          const raise = c.status === 'obstacle-in-writing' || c.status === 'obstacle-in-outcomes' || UNSETTLED.includes(c.status) || (c.status === 'silent' && c.othersObject.length) || (c.status === 'closed-in-writing' && closes === 'part');
          if (!raise) continue;
          const ids = c.evidence.map(e => e.id);
          const specific = [...new Set(ids.map(id => model.evidence[id]?.question).filter(Boolean))];
          pointsToRaise.push({
            step: step.id, decider: step.decider, condition: condId, question: cond.question, answer: c.answer, answerLabel: c.label, status: c.status,
            why: c.status === 'silent'
              ? `This decider publishes nothing on this. ${c.othersObject.length} other path${c.othersObject.length > 1 ? 's' : ''} with the same steps object in writing.`
              : STATUSES.find(s => s.id === c.status).meaning,
            ask: specific.length ? specific : [optOf(condId, c.answer).ask].filter(Boolean), askIsDefault: !specific.length,
            evidence: ids, othersObject: c.othersObject, enquiry: c.enquiry,
          });
        }
        const statuses = [...new Set(cells.map(c => c.status))];
        return { condition: condId, question: cond.question, answered: true, status: statuses.length === 1 ? statuses[0] : 'varies-by-subgroup', closes, cells };
      });
      const measure = step.measure ? { known: true, key: step.measure, ...model.measures[step.measure] } : { known: false, value: 'unknown', because: step.unknownBecause };
      return { id: step.id, label: step.label, decider: step.decider, deciderLabel: model.deciders[step.decider]?.label ?? step.decider, measure, conditions };
    });

    const tier = closedBy.length ? 'closed-in-writing' : closedForPart.length ? 'closed-for-part' : 'open';
    const fees = path.practical.fees;
    const budget = answered.feeBudget ? conds.feeBudget.options.find(o => o.id === answered.feeBudget[0]) : null;
    return {
      id: path.id, label: path.label, group: path.group, family: path.family, category: path.category ?? null, order,
      tier, closedInWriting: tier === 'closed-in-writing', closedBy, closedForPart, tally, steps, pointsToRaise,
      // Every question our reading of this decider's texts leaves open, whatever the answers.
      openQuestions: path.evidence.filter(id => model.evidence[id].question).map(id => ({ evidence: id, condition: model.evidence[id].condition, question: model.evidence[id].question })),
      // Which answers would close this path, whatever the answers given.
      closingAnswers: Object.entries(path.cells).flatMap(([c, byKey]) => Object.entries(byKey).filter(([, cell]) => cell.status === 'closed-in-writing')
        .map(([k, cell]) => ({ condition: c, answer: k, answerLabel: keyLabel(conds[c], k), evidence: cell.evidence.filter(e => e.direction === 'closes').map(e => e.id) }))),
      precedents: path.precedents, gaps: path.gaps ?? [],
      fees: { ...fees, withinBudget: budget && fees?.usd != null ? fees.usd < budget.hi : null },
      practical: path.practical, notes: path.notes,
    };
  });

  const tierRank = { open: 0, 'closed-for-part': 1, 'closed-in-writing': 2 };
  const ranked = [...results].sort((a, b) =>
    tierRank[a.tier] - tierRank[b.tier] ||
    a.tally.obstacleInWriting - b.tally.obstacleInWriting ||
    a.tally.obstacleInOutcomes - b.tally.obstacleInOutcomes ||
    b.tally.positive - a.tally.positive ||
    a.tally.silentWhereOthersObject - b.tally.silentWhereOthersObject ||
    a.order - b.order);
  ranked.forEach((r, i) => { r.rank = i + 1; delete r.order; });

  // Conditions not answered yet, with the paths each answer would close among those still open.
  const stillOpen = model.paths.filter(p => results.find(r => r.id === p.id).tier !== 'closed-in-writing');
  const unanswered = model.conditions.filter(c => !answered[c.id] && !c.comparedWith).map(c => {
    const options = c.options.map(o => {
      const keys = c.kind === 'cohort' ? c.present[o.id] : [o.id];
      const used = p => p.steps.some(s => s.conditions.includes(c.id));
      const wouldClose = stillOpen.filter(p => used(p) && closesPath(p, c.id, keys) === 'all').map(p => p.id);
      const wouldCloseForPart = c.kind === 'cohort' ? stillOpen.filter(p => used(p) && closesPath(p, c.id, keys) === 'part').map(p => p.id) : [];
      return { id: o.id, label: o.label, wouldClose, wouldCloseForPart };
    });
    const groups = new Set(options.flatMap(o => o.wouldClose).map(id => model.paths.find(p => p.id === id).group));
    return { condition: c.id, question: c.question, kind: c.kind, pathsAnAnswerCouldClose: new Set(options.flatMap(o => o.wouldClose)).size, groupsAnAnswerCouldClose: groups.size, options,
      note: c.kind === 'groups' ? 'Tick several: a path closes only when it is closed for every group ticked.' : undefined };
  }).sort((a, b) => b.groupsAnAnswerCouldClose - a.groupsAnAnswerCouldClose || b.pathsAnAnswerCouldClose - a.pathsAnAnswerCouldClose);

  // A group (one sponsor, or one visa) is closed only when every path in it is closed.
  const groups = model.groups.map(g => {
    const mine = ranked.filter(r => r.group === g.id);
    const best = mine[0];
    // The group's answered cells merged across its categories. Categories that stand differently on
    // an answer stay apart as variants, each naming its paths.
    const merged = new Map();
    for (const r of mine) for (const s of r.steps) for (const c of s.conditions) if (c.answered) for (const cell of c.cells) {
      const k = `${c.condition}|${cell.answer}`;
      const m = merged.get(k) ?? merged.set(k, { condition: c.condition, answer: cell.answer, answerLabel: cell.label, step: s.id, variants: [] }).get(k);
      const silentOthers = cell.status === 'silent' && cell.othersObject.length > 0;
      let v = m.variants.find(x => x.status === cell.status && x.silentWhileOthersObject === silentOthers);
      if (!v) m.variants.push(v = { status: cell.status, silentWhileOthersObject: silentOthers, paths: [], openPaths: [], evidence: [], outOfScope: [], othersObject: [], gaps: [], mixed: false, raised: false, ask: [], enquiry: cell.enquiry });
      v.paths.push(r.id); if (r.tier !== 'closed-in-writing') v.openPaths.push(r.id);
      for (const e of cell.evidence) if (!v.evidence.some(x => x.id === e.id)) v.evidence.push(e);
      for (const [key, list] of [['outOfScope', cell.outOfScope], ['othersObject', cell.othersObject], ['gaps', cell.gaps]]) for (const id of list) if (!v[key].includes(id)) v[key].push(id);
      v.mixed ||= cell.mixed;
      const point = r.pointsToRaise.find(x => x.condition === c.condition && x.answer === cell.answer);
      if (point) { v.raised = true; for (const q of point.ask) if (!v.ask.includes(q)) v.ask.push(q); }
      if (cell.enquiry && cell.enquiry.state !== 'not-asked' && (v.enquiry?.state === 'not-asked' || (cell.enquiry.state === 'answered' && v.enquiry?.state !== 'answered'))) v.enquiry = cell.enquiry;
    }
    const cells = [...merged.values()].map(m => ({ ...m, sameInEveryCategory: m.variants.length === 1 }));
    const sent = (model.enquiries || []).filter(q => q.sponsor === g.id);
    const enquiry = g.kind !== 'j1-sponsor' ? null : { state: sent.some(q => q.state === 'asked') ? 'asked' : sent.length ? 'answered' : 'not-asked', asked: sent.length, awaiting: sent.filter(q => q.state === 'asked').length, answered: sent.filter(q => q.state === 'answered').length,
      firstAsked: sent.map(q => q.dateAsked).filter(Boolean).sort()[0] ?? null, enquiries: sent.map(q => q.id) };
    return { cells, enquiry, gaps: g.gaps ?? [], id: g.id, label: g.label, tier: mine.every(r => r.tier === 'closed-in-writing') ? 'closed-in-writing' : mine.some(r => r.tier === 'open') ? 'open' : 'closed-for-part', bestPath: best.id, rank: best.rank, paths: mine.map(r => r.id) };
  }).sort((a, b) => a.rank - b.rank);

  // For every answer to every condition, whether anyone has written on it. Does not depend on the answers given.
  const byAnswer = {};
  for (const c of model.conditions) {
    if (c.comparedWith) continue;
    byAnswer[c.id] = {};
    const weighing = model.paths.filter(p => p.cells[c.id]);
    for (const o of c.subgroups || c.options) {
      const st = s => weighing.filter(p => s.includes(cellOf(p, c.id, o.id).status)).map(p => p.id);
      const silent = st(['silent']);
      const silentWhileOthersObject = silent.filter(id => othersObjecting(model, id, c.id, o.id).length);
      const written = weighing.filter(p => cellOf(p, c.id, o.id).status !== 'silent').map(p => p.id);
      byAnswer[c.id][o.id] = { anyoneWritten: written.length > 0, written, objecting: st(OBJECTS), closing: st(['closed-in-writing']), favourable: st(POSITIVE), silent, silentWhileOthersObject,
        notWeighedBy: model.groups.filter(g => !g.paths.some(id => weighing.some(p => p.id === id))).map(g => g.id) };
    }
  }

  // The same unanswered conditions in the order to ask them, plus the fee budget, which closes nothing.
  const easeRank = Object.fromEntries((model.easeLevels || []).map((l, i) => [l.id, i]));
  const touched = c => model.paths.filter(p => p.steps.some(s => s.conditions.includes(c.id))).length;
  const unansweredInOrder = model.conditions.filter(c => !answered[c.id]).map(c => {
    const u = unanswered.find(x => x.condition === c.id);
    return { condition: c.id, question: c.question, short: c.short, ease: c.ease, easeReason: c.easeReason,
      pathsAnAnswerCouldClose: u?.pathsAnAnswerCouldClose ?? 0, groupsAnAnswerCouldClose: u?.groupsAnAnswerCouldClose ?? 0, pathsTouched: c.comparedWith ? model.paths.length : touched(c) };
  }).sort((a, b) => easeRank[a.ease] - easeRank[b.ease] || b.pathsAnAnswerCouldClose - a.pathsAnAnswerCouldClose || b.pathsTouched - a.pathsTouched);

  return { orderingRule: ORDERING_RULE, answers: answered, paths: ranked, groups, unanswered, questionOrderRule: QUESTION_ORDER_RULE, unansweredInOrder, nextQuestion: unansweredInOrder[0]?.condition ?? null, byAnswer };
}
