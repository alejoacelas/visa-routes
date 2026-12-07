// Every page as a pure function from context to an HTML string, so check.mjs can render them in Node.
import * as W from './words.js';
import * as D from './derive.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const enc = encodeURIComponent;
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const list = a => a.length <= 1 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`;
const clip = (s, n) => s.length > n ? `${s.slice(0, n).replace(/\s+\S*$/, '')}…` : s;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const uniq = a => [...new Set(a)];

const mark = kind => `<span class="mk mk-${kind}" aria-hidden="true"></span>`;
const chip = st => `<span class="st st-${st.kind}">${mark(st.kind)}${esc(st.label)}</span>`;
const hrefGroup = (ctx, gid) => ctx.MG[gid].paths.length === 1 ? `#/path/${enc(ctx.MG[gid].paths[0])}` : `#/sponsor/${enc(gid)}`;
const isSponsor = (ctx, deciderId) => ctx.model.deciders[deciderId]?.kind === 'sponsor';
const deciderName = (ctx, id) => ctx.model.deciders[id]?.label.replace(/ \(.*\)$/, '') ?? 'This decider';

// ---------- shared pieces ----------

function tierTag(tier) {
  return tier === 'closed-in-writing' ? `<span class="tier tier-closed">${mark('closes')}Closed in writing</span>`
    : tier === 'closed-for-part' ? `<span class="tier tier-part">${mark('against')}Closed for some visitors</span>`
    : `<span class="tier tier-open">Open</span>`;
}

// The 44 paths as 44 ticks, in evaluate()'s order: open, closed for some, closed.
function tickStrip(ctx) {
  const { counts: c } = ctx;
  const ticks = ctx.res.paths.map(p => `<i class="tick tick-${p.tier}"></i>`).join('');
  const parts = [`<span><i class="tick tick-open"></i>${c.open} open</span>`];
  if (c.part) parts.push(`<span><i class="tick tick-closed-for-part"></i>${c.part} closed for some visitors</span>`);
  parts.push(`<span><i class="tick tick-closed-in-writing"></i>${c.closed} closed in writing</span>`);
  return `<div class="strip" role="img" aria-label="${c.open} of ${c.paths} paths open, ${c.part} closed for some visitors, ${c.closed} closed in writing">
    <div class="ticks">${ticks}</div><div class="strip-key">${parts.join('')}</div></div>`;
}

function measureShort(m) {
  return m.known ? `<span class="know-s measured"><b>${D.fmtRate(m.rate)}</b> ${esc(m.counts)}</span>` : `<span class="know-s unknown">no count</span>`;
}

// A path's chain of steps as a row of nodes. `p` is an evaluated path; `generic` drops what is
// specific to one path, for the header that stands for every J-1 sponsor.
function chainStrip(ctx, p, { generic = false } = {}) {
  const stopAt = generic ? -1 : p.steps.findIndex(s => p.closedBy.some(b => b.step === s.id));
  const items = p.steps.map((s, i) => {
    const state = stopAt === i ? 'closed' : stopAt >= 0 && i > stopAt ? 'after' : s.measure.known ? 'measured' : 'unknown';
    const who = generic && isSponsor(ctx, s.decider) ? 'Each sponsor decides' : esc(s.deciderLabel.replace(/ \(.*\)$/, ''));
    const know = stopAt === i ? `<span class="know-s closed">closed here</span>` : measureShort(s.measure);
    return `<li class="cs cs-${state}"><span class="cs-node"></span><span class="cs-label">${esc(W.STEP_SHORT[s.id] ?? s.label)}</span><span class="cs-who">${who}</span>${know}</li>`;
  }).join('');
  return `<ol class="chain-strip">${items}</ol>`;
}

// Where the evidence is thin, as a quiet line: what is not known and what would settle it.
function gapLines(ctx, ids, shown) {
  return D.gapsOf(ctx, ids, shown).map(g => `<p class="gap"><span class="gap-label">Thin spot</span>${esc(g.statement.replace(/`/g, ''))}${g.settledBy ? ` <span class="gap-settle">What would settle it: ${esc(g.settledBy)}.</span>` : ''}</p>`).join('');
}

function sourceLine(ctx, e) {
  const src = ctx.model.sources[e.source];
  const kind = W.DATE_KIND[e.dateKind] ?? '';
  return `<div class="ev-foot">${esc(kind)} ${esc(D.fmtDate(e.date))} · <a href="#/evidence/${enc(e.id)}">Quote and source</a>${src?.url ? ` · <a href="${esc(src.url)}" target="_blank" rel="noopener">Original page ↗</a>` : ''}</div>`;
}

function quoteBlock(e, n = 0) {
  const q = n ? clip(e.quote, n) : e.quote;
  return e.quoteIs === 'verbatim' || e.type === 'reply'
    ? `<blockquote class="quote">“${esc(q)}”</blockquote>`
    : `<p class="quote-not"><span>${esc(W.QUOTE_IS[e.quoteIs] ?? 'Our record')}:</span> ${esc(q)}</p>`;
}

// One piece of evidence: its type, who said it, how it reads on this path, our plain statement, the quote.
function evCard(ctx, id, direction, { muted = false, shown } = {}) {
  const e = ctx.model.evidence[id];
  if (!e) return '';
  const dir = direction ?? e.direction;
  const tags = [];
  if (e.origin === 'general') tags.push('binds every decider');
  if (e.scopeUnclear) tags.push('unclear which categories it covers');
  if (e.type === 'precedent' && e.years) tags.push(e.years);
  return `<article class="ev ev-${e.type}${muted ? ' ev-muted' : ''}">
    <div class="ev-head"><span class="ev-type">${esc(W.EV_TYPE[e.type]?.label ?? e.type)}</span><span class="ev-by">${esc(e.byLabel)}</span>${muted ? '' : `<span class="ev-dir dir-${dir}">${esc(W.DIRECTION[dir])}</span>`}${tags.map(t => `<span class="ev-tag">${esc(t)}</span>`).join('')}</div>
    <p class="ev-text">${esc(e.text)}</p>
    ${quoteBlock(e)}
    ${sourceLine(ctx, e)}
    ${muted ? '' : gapLines(ctx, e.gaps, shown)}
  </article>`;
}

// The place for a sponsor's answer: not asked yet, asked and awaiting, or answered.
function enquirySlot(name, q) {
  if (!q) return '';
  if (q.state === 'asked') return `<div class="reply-slot reply-asked"><span class="reply-label">${esc(name)}’s reply</span><span class="reply-state">Asked on ${esc(D.fmtDate(q.dateAsked))}, awaiting an answer</span>${q.question ? `<span class="reply-q">We asked: ${esc(q.question)}</span>` : ''}</div>`;
  if (q.state === 'answered') return `<div class="reply-slot reply-answered"><span class="reply-label">${esc(name)}’s reply</span><span class="reply-state">Answered${q.dateAnswered ? ` on ${esc(D.fmtDate(q.dateAnswered))}` : ''}${q.dateAsked ? `, asked on ${esc(D.fmtDate(q.dateAsked))}` : ''}. The reply is shown above and decides this point.</span></div>`;
  return `<div class="reply-slot"><span class="reply-label">${esc(name)}’s reply</span><span class="reply-empty">Not asked yet</span></div>`;
}

// What sits behind one cell: questions to ask, evidence, what does not apply, who else objects,
// what would settle it, and the sponsor's reply.
function cellBody(ctx, cell, { decider, ask = [], fold = false, shown = new Set() }) {
  const dName = deciderName(ctx, decider);
  const out = [];
  if (ask.length) out.push(`<div class="ask"><span class="ask-label">Ask</span>${ask.map(q => `<p>${esc(q)}</p>`).join('')}</div>`);
  const evs = `<div class="evs">${cell.evidence.map(e => evCard(ctx, e.id, e.direction, { shown })).join('')}</div>`;
  if (cell.evidence.length) out.push(fold ? `<details class="oos"><summary>What is written: ${plural(cell.evidence.length, 'statement')}</summary>${evs}</details>` : evs);
  else out.push(`<p class="nothing">${esc(dName)} has written nothing we found on this. That is not the same as accepting it.</p>`);
  if (cell.othersObject?.length) {
    const names = D.groupNames(ctx, cell.othersObject);
    out.push(`<p class="others">${mark('ask')}<span>${esc(list(names))} ${names.length === 1 ? 'objects' : 'object'} to this in writing on the same kind of path. <a href="#/condition/${enc(cell.cond)}/${enc(cell.key)}">Who says what</a></span></p>`);
  }
  if (cell.outOfScope?.length) {
    out.push(`<details class="oos"><summary>${plural(cell.outOfScope.length, 'statement')} written for another category: does not apply here</summary><div class="evs">${cell.outOfScope.map(id => evCard(ctx, id, null, { muted: true })).join('')}</div></details>`);
  }
  out.push(gapLines(ctx, cell.gaps, shown));
  out.push(enquirySlot(dName, cell.enquiry));
  return out.join('');
}

function feeFact(f) {
  if (f?.usd == null) return '';
  const flag = f.withinBudget === false ? ' <span class="flag">over your budget</span>' : '';
  if (f.amountIs === 'estimated-from-other-sponsors') return `<div><dt>Fees per visitor</dt><dd>No published fee${flag}</dd><dd class="sub">Other sponsors’ fees put the total near $${D.fmtInt(f.usd)}. This is an estimate, not this sponsor’s price.</dd></div>`;
  const amount = f.usd === 0 ? 'None' : f.amountIs === 'published' ? `$${D.fmtInt(f.usd)}` : `About $${D.fmtInt(f.usd)}`;
  return `<div><dt>Fees per visitor</dt><dd>${amount}${flag}</dd><dd class="sub">${esc(W.FEE_IS[f.amountIs] ?? cap(f.basis ?? ''))}</dd></div>`;
}

function factsRow(ctx, p, extra = '') {
  const pr = p.practical, items = [feeFact(p.fees)];
  if (pr.maxStay?.months != null) items.push(`<div><dt>Longest stay</dt><dd>${D.fmtStay(pr.maxStay.months)}</dd></div>`);
  const c = pr.contact;
  if (c) {
    const links = c.contacts.map(x => x.type === 'email' ? `<a href="mailto:${esc(x.value)}">${esc(x.value)}</a>` : x.type === 'phone' ? esc(x.value) : `<a href="${esc(x.value)}" target="_blank" rel="noopener">${esc(x.note ?? (x.type === 'form' ? 'Enquiry form' : 'Page'))} ↗</a>`);
    items.push(`<div><dt>${esc(W.CHANNEL[c.channel] ?? 'Contact')}</dt>${links.map(l => `<dd>${l}</dd>`).join('')}${c.note ? `<dd class="sub">${esc(c.note)}</dd>` : ''}</div>`);
  }
  return `<dl class="facts">${items.join('')}${extra}</dl>`;
}

function precedentsBlock(ctx, mp, fold = false) {
  const pr = mp.precedents;
  const head = {
    'in-data': ['Looked for, in the placement records', 'cov-in'],
    'too-new-to-show': [`Too new to show${pr.since ? `: began in ${pr.since}` : ''}`, 'cov-new'],
    'category-not-in-data': ['This category is missing from the placement records', 'cov-new'],
    'not-applicable': ['No sponsor, so no placements to look for', 'cov-na'],
  }[pr.coverage];
  const items = pr.items.map(id => evCard(ctx, id, null)).join('');
  return `<div class="cov ${head[1]}"><p class="cov-head">${esc(head[0])}</p><p>${esc(pr.note ?? '')}</p></div>${!items ? '' : fold ? `<details class="oos"><summary>${plural(pr.items.length, 'record')} found</summary><div class="evs">${items}</div></details>` : `<div class="evs">${items}</div>`}`;
}

function notesBlock(ctx, notes) {
  if (!notes?.length) return '';
  return `<ul class="notes">${notes.map(n => `<li><span class="note-label">${esc(W.NOTE_LABEL[n.label] ?? cap(n.label))}</span> ${esc(n.text)}${n.source && ctx.model.sources[n.source]?.url ? ` <a href="${esc(ctx.model.sources[n.source].url)}" target="_blank" rel="noopener">Source ↗</a>` : ''}</li>`).join('')}</ul>`;
}

function thinFold(ctx, ids, key, title) {
  const html = gapLines(ctx, ids, new Set());
  return html ? `<details class="blk blk-fold" data-k="${esc(key)}"><summary><h2>${esc(title)} (${D.gapsOf(ctx, ids).length})</h2></summary><div class="gaps">${html}</div></details>` : '';
}

// ---------- questions ----------

function optionButtons(ctx, cond, cons) {
  const cur = ctx.answers[cond.id];
  return cond.options.map(o => {
    const on = cond.kind === 'groups' ? [].concat(cur ?? []).includes(o.id) : cur === o.id;
    const c = cons?.options.find(x => x.id === o.id);
    let note = '';
    if (c && !on) {
      const names = D.groupNames(ctx, c.wouldClose);
      if (c.wouldClose.length) note = `<small class="cons cons-closes">closes ${plural(c.wouldClose.length, 'path')}${names.length <= 3 ? `: ${esc(names.join(', '))}` : ` at ${names.length} sponsors and visas`}</small>`;
      else if (c.wouldCloseForPart.length) note = `<small class="cons cons-part">closes ${plural(c.wouldCloseForPart.length, 'path')} for some visitors</small>`;
    }
    return `<button type="button" class="opt" data-set="${esc(cond.id)}" data-val="${esc(o.id)}" aria-pressed="${on}"><span class="opt-label">${esc(o.label)}${o.examples ? ` <span class="opt-eg">${esc(o.examples)}</span>` : ''}</span>${note}</button>`;
  }).join('');
}

const impactText = n => n ? `An answer could close ${plural(n, 'path')}` : 'Closes nothing in writing; it changes what to raise';

// One question, ready to answer. Used as the card on the first screen and as each row of the
// questionnaire, so the two never differ.
function questionBody(ctx, cond, cons, { held = false } = {}) {
  const multi = cond.kind === 'groups';
  return `${multi ? '<p class="q-hint">Tick every group that applies. A path closes only when it is closed for every group ticked.</p>' : ''}
    <div class="opts${multi ? ' opts-multi' : ''}">${optionButtons(ctx, cond, cons)}</div>
    ${held ? '<p><button type="button" class="btn btn-solid" data-done>Done, next question</button></p>' : ''}
    <details class="q-detail" data-k="qd-${esc(cond.id)}"><summary>What counts, and why it matters</summary><p>${esc(cond.detail)}</p>${multi ? `<dl class="q-defs">${cond.options.map(o => `<dt>${esc(o.label)}</dt><dd>${esc(o.detail ?? '')}</dd>`).join('')}</dl>` : ''}</details>`;
}

// The first thing on the first screen: the next question in evaluate()'s order, answerable in place.
function nextQuestion(ctx, ui) {
  const levels = D.questionOrder(ctx, ui.hold);
  const rows = levels.flatMap(l => l.rows);
  const total = ctx.model.conditions.length;
  const done = total - ctx.res.unansweredInOrder.length;
  const row = rows.find(r => r.held) ?? rows.find(r => !ui.skipped.includes(r.condition));
  if (!row) {
    return `<section class="next next-done" aria-labelledby="next-h"><h2 id="next-h" tabindex="-1">${rows.length ? `You skipped ${plural(rows.length, 'question')}` : 'Every question is answered'}</h2>
      <p class="next-more"><a href="#/you">${rows.length ? 'Go back to them' : 'Review your answers'}</a></p></section>`;
  }
  const cond = ctx.conds[row.condition];
  const cons = D.consequences(ctx)[cond.id];
  return `<section class="next" aria-labelledby="next-h" data-open-q="${esc(cond.id)}">
    <p class="eyebrow"><span>Question ${Math.min(done + (row.held ? 0 : 1), total)} of ${total}</span><span>${esc(W.EASE[row.ease].title)}</span><span class="q-impact${row.pathsAnAnswerCouldClose ? '' : ' q-none'}">${impactText(row.pathsAnAnswerCouldClose)}</span></p>
    <h2 id="next-h" tabindex="-1">${esc(cond.question)}</h2>
    ${questionBody(ctx, cond, cons, { held: row.held })}
    <p class="next-more">${row.held ? '' : `<button type="button" class="linkish" data-skip="${esc(cond.id)}">Skip for now</button> · `}<a href="#/you">See all the questions</a>${ctx.answered ? '' : ' · <button type="button" class="linkish" data-example>Fill in an example: a small research nonprofit</button>'}</p>
  </section>`;
}

// ---------- Paths (first screen) ----------

function groupRow(ctx, gid) {
  const v = D.groupView(ctx, gid), g = v.g;
  const single = g.paths.length === 1;
  const lines = [];
  const phrases = cells => esc(uniq(cells.map(c => D.answerShort(ctx, c.cond, c.key))).join('; '));
  const quoteOf = by => { const id = by.flatMap(b => b.evidence)[0]; const e = id && ctx.model.evidence[id]; return e ? ` <span class="ln-quote">“${esc(clip(e.quote, 110))}”</span>` : ''; };
  if (v.tier === 'closed-in-writing') {
    const why = uniq(v.closed.flatMap(c => D.closedWhy(ctx, c.by)));
    lines.push(`<p class="ln ln-closes">${mark('closes')}<span><b>Closed in writing:</b> ${esc(list(why))}.${quoteOf(v.closed[0].by)}</span></p>`);
  } else {
    for (const c of v.closed) lines.push(`<p class="ln ln-closes">${mark('closes')}<span><b>${esc(D.pathShort(ctx, c.path))} is closed:</b> ${esc(list(D.closedWhy(ctx, c.by)))}.</span></p>`);
    for (const c of v.part) lines.push(`<p class="ln ln-against">${mark('against')}<span><b>${single ? 'Closed' : `${esc(D.pathShort(ctx, c.path))} is closed`} for some visitors:</b> ${esc(list(D.closedWhy(ctx, c.by)))}.</span></p>`);
    const against = v.against.filter(c => c.kind === 'against');
    if (against.length) lines.push(`<p class="ln ln-against">${mark('against')}<span><b>Something against:</b> ${phrases(against)}.</span></p>`);
    if (v.favour.length) lines.push(`<p class="ln ln-for">${mark('for')}<span><b>In your favour:</b> ${phrases(v.favour)}.</span></p>`);
    const asks = v.points.filter(c => c.kind !== 'against' && c.kind !== 'closes');
    if (asks.length) lines.push(`<p class="ln ln-ask">${mark('ask')}<span><b>${plural(uniq(asks.map(c => c.cond)).length, 'more point')} to raise:</b> ${esc(uniq(asks.map(c => D.condShort(ctx, c.cond).toLowerCase())).join(', '))}.</span></p>`);
    if (!ctx.answered) {
      const closing = [...new Map(v.paths.flatMap(p => p.closingAnswers).map(c => [`${c.condition}|${c.answer}`, c])).values()];
      if (closing.length) lines.push(`<p class="ln ln-silent">${mark('silent')}<span>${plural(closing.length, 'answer')} would close it in writing, such as ${esc(closing.slice(0, 2).map(c => D.answerShort(ctx, c.condition, c.answer)).join(' or '))}.</span></p>`);
    } else if (!lines.length) lines.push(`<p class="ln ln-silent">${mark(v.allowed.length ? 'ok' : 'silent')}<span>${v.allowed.length ? 'Nothing against your answers; the rules allow ' + phrases(v.allowed) + '.' : 'Nothing written on any of your answers.'}</span></p>`);
  }
  const meta = [W.CHANNEL[g.contact.channel]];
  if (v.tooNew) meta.push(`new in ${v.since}: no past placements to see yet`);
  if (v.enquiry?.asked) meta.push(`${plural(v.enquiry.asked, 'question')} sent, ${v.enquiry.answered} answered`);
  const cats = single ? '' : `<span class="cats">${v.paths.map(p => `<span class="cat cat-${p.tier}">${esc(D.pathShort(ctx, p.id))}</span>`).join('')}</span>`;
  const chain = g.kind.startsWith('j1') ? '' : chainStrip(ctx, v.paths[0]);
  return `<li class="row row-${v.tier}${chain ? ' row-chain' : ''}">
    <div class="row-id"><h3><a class="row-link" href="${hrefGroup(ctx, gid)}">${esc(g.label)}</a></h3><p class="row-meta">${esc(meta.filter(Boolean).join(' · '))}</p>${cats}</div>
    <div class="row-lines">${lines.join('')}</div>
    ${chain ? `<div class="row-chainbox">${chain}</div>` : ''}
  </li>`;
}

export function pathsView(ctx, ui) {
  const { counts: c } = ctx;
  const closedNames = ctx.res.groups.filter(g => g.tier === 'closed-in-writing').map(g => D.groupShort(ctx, g.id));
  const result = ctx.answered
    ? `<h2 class="result-h">${c.groupsOpen} of ${c.groups} sponsors and visas remain open</h2>${tickStrip(ctx)}
       <p class="lead">Open means nothing they have written rules your organisation out. It does not mean they will say yes: no sponsor publishes how often it accepts a host. Writing to each open sponsor is cheap, and each row below shows what to raise.${closedNames.length ? ` Closed by your answers: ${esc(list(closedNames))}.` : ''}</p>`
    : `<h2 class="result-h">All ${c.groups} sponsors and visas are open until you answer</h2>${tickStrip(ctx)}
       <p class="lead">There are ${c.paths} paths in all. Each is a chain of decisions made by different people. As you answer, the paths that something in writing closes drop to the bottom, and each open sponsor shows what to raise before you apply.</p>`;
  const order = Object.fromEntries(ctx.res.groups.map((g, i) => [g.id, i]));
  const sent = ctx.res.groups.reduce((n, g) => n + (g.enquiry?.asked ?? 0), 0);
  const sections = W.SECTIONS.map(s => {
    const ids = ctx.model.groups.filter(g => s.kinds.includes(g.kind)).map(g => g.id).sort((a, b) => order[a] - order[b]);
    const open = ids.filter(id => ctx.G[id].tier !== 'closed-in-writing').length;
    const chain = s.id === 'j1' ? `<div class="sec-chain">${chainStrip(ctx, ctx.P[ctx.model.paths.find(p => p.family === 'j1-scholar' && isSponsor(ctx, p.decider)).id], { generic: true })}<p class="sec-chain-note">${sent ? `${plural(sent, 'question')} sent to sponsors so far. Replies appear on each sponsor’s page.` : 'No sponsor has been asked anything yet. Their replies will appear on each sponsor’s page as they come in.'}</p></div>` : '';
    return `<section class="sec"><header class="sec-head"><h2>${esc(s.title)}</h2><span class="sec-count">${ctx.answered ? `${open} of ${ids.length} open` : ''}</span><p>${esc(s.sub)}</p></header>${chain}<ul class="rows">${ids.map(id => groupRow(ctx, id)).join('')}</ul></section>`;
  }).join('');
  return { title: 'Paths', html: `<div class="page page-paths">
    <header class="hero hero-q"><h1>Which ways of bringing a visitor to the US are open to your organisation?</h1>${nextQuestion(ctx, ui)}</header>
    <section class="result" aria-label="Where the paths stand">${result}</section>${legend()}${sections}</div>` };
}

function legend(open = false) {
  const item = (k, t) => `<li>${mark(k)}<span>${t}</span></li>`;
  return `<details class="legend"${open ? ' open' : ' data-k="legend"'}><summary>How to read the marks</summary><ul class="legend-list">
    ${item('closes', '<b>Ruled out in writing.</b> Their own words, or a regulator’s, close the path for this answer.')}
    ${item('against', '<b>Something against it.</b> A hedged or unclear statement, or past decisions that went against hosts like this.')}
    ${item('ask', '<b>Nothing written here, but others object.</b> Worth asking.')}
    ${item('said', '<b>Asked or mentioned.</b> Their form asks about it, or they write about it without taking a side.')}
    ${item('for', '<b>In your favour.</b> This decider accepts it in its own words, confirmed it in a reply, or has done it before.')}
    ${item('ok', '<b>Allowed by the rules.</b> The rules that bind every decider allow it. It does not tell sponsors apart.')}
    ${item('silent', '<b>Nothing written.</b> Not a yes and not a no.')}
  </ul>${open ? '' : '<p><a href="#/guide">The full guide</a></p>'}</details>`;
}

// ---------- Your organisation ----------

const RESP = { closes: 'rule it out', against: 'against', ask: 'silent, others object', said: 'ask or mention it', for: 'in favour', ok: 'allowed by the rules', silent: 'nothing written' };

export function youView(ctx, ui, focus) {
  const cons = D.consequences(ctx);
  const levels = D.questionOrder(ctx, ui.hold);
  const rows = Object.fromEntries(levels.flatMap(l => l.rows).map(r => [r.condition, r]));
  const picked = focus && ctx.conds[focus] ? focus : null;
  const openBlock = (id, first) => {
    const cond = ctx.conds[id], row = rows[id];
    const n = row?.pathsAnAnswerCouldClose ?? 0;
    return `<div class="q q-open${first ? ' q-first' : ''}" data-open-q="${esc(id)}">
      <div class="q-head"><h3 tabindex="-1">${esc(cond.question)}</h3><span class="q-impact${n ? '' : ' q-none'}">${impactText(n)}</span></div>
      ${questionBody(ctx, cond, cons[id], { held: row?.held })}
    </div>`;
  };
  const answeredBlock = cond => {
    const a = ctx.res.answers[cond.id];
    let resp = '';
    if (!cond.comparedWith) {
      resp = a.map(key => {
        const { buckets } = D.conditionView(ctx, cond.id, key);
        const bits = D.KINDS.filter(k => buckets[k].length).map(k => `<span class="resp-bit">${mark(k)}${buckets[k].length} ${esc(RESP[k])}</span>`).join('');
        return `<a class="q-resp" href="#/condition/${enc(cond.id)}/${enc(key)}"><span class="q-resp-key">${esc(cap(D.answerShort(ctx, cond.id, key)))}</span>${bits}<span class="q-resp-go">Who says what →</span></a>`;
      }).join('');
    } else {
      const over = ctx.res.paths.filter(p => p.fees.withinBudget === false).length;
      resp = `<p class="q-note">${over ? `${plural(over, 'path')} cost more than this per visitor; each is flagged where its fees are shown.` : 'Every path with a known fee is within this.'} Fees never close a path.</p>`;
    }
    return `<div class="q q-answered" id="q-${esc(cond.id)}">
      <div class="q-head"><h3>${esc(cond.question)}</h3></div>
      ${questionBody(ctx, cond, cons[cond.id])}${resp}
    </div>`;
  };
  // A question reached from another page is shown first, so nobody arrives mid-page.
  const pickedOpen = picked && rows[picked] ? `<section class="qsec qsec-picked"><header class="lvl-head"><h2>The question you picked</h2></header>${openBlock(picked, true)}</section>` : '';
  const pickedAnswered = picked && !rows[picked] ? `<section class="qsec qsec-picked"><header class="lvl-head"><h2>The question you picked</h2><p>Already answered. Pick another answer to change it.</p></header>${answeredBlock(ctx.conds[picked])}</section>` : '';
  let first = !picked;
  const open = levels.map(l => {
    const rs = l.rows.filter(r => r.condition !== picked);
    if (!rs.length) return '';
    const html = rs.map(r => { const h = openBlock(r.condition, first); first = false; return h; }).join('');
    return `<section class="qsec"><header class="lvl-head"><h2>${esc(W.EASE[l.level].title)}</h2><p>${esc(W.EASE[l.level].sub)}</p></header>${html}</section>`;
  }).join('');
  const done = ctx.model.conditions.filter(c => ctx.res.answers[c.id] && !rows[c.id] && c.id !== picked);
  const answered = done.length ? `<section class="qsec qsec-done"><header class="sec-head"><h2>Answered</h2><span class="sec-count">${done.length} of ${ctx.model.conditions.length}</span><p>Pick another answer to change one, or the same answer again to clear it.</p></header>${done.map(answeredBlock).join('')}</section>` : '';
  const { counts: c } = ctx;
  const closedList = ctx.res.groups.filter(g => g.tier === 'closed-in-writing').map(g => {
    const v = D.groupView(ctx, g.id);
    return `<li>${mark('closes')}<span><a href="${hrefGroup(ctx, g.id)}">${esc(D.groupShort(ctx, g.id))}</a> <span class="why">${esc(uniq(v.closed.flatMap(x => D.closedWhy(ctx, x.by))).join('; '))}</span></span></li>`;
  }).join('');
  const partial = ctx.res.paths.filter(p => p.tier !== 'open' && ctx.G[p.group].tier !== 'closed-in-writing').map(p =>
    `<li>${mark(p.tier === 'closed-in-writing' ? 'closes' : 'against')}<span><a href="#/path/${enc(p.id)}">${esc(D.pathFull(ctx, p.id))}</a> <span class="why">${esc(D.closedWhy(ctx, p.tier === 'closed-in-writing' ? p.closedBy : p.closedForPart).join('; '))}${p.tier === 'closed-for-part' ? ' (some visitors)' : ''}</span></span></li>`).join('');
  const aside = `<aside class="effect" aria-label="What your answers do">
    <p class="eyebrow">What your answers do</p>
    <p class="effect-num"><b>${c.open}</b> of ${c.paths} paths open</p>
    ${tickStrip(ctx)}
    ${closedList || partial ? `<p class="effect-h">Closed in writing by your answers</p><ul class="effect-list">${closedList}${partial}</ul>` : `<p class="effect-none">${ctx.answered ? 'Nothing you have answered closes a path.' : 'Nothing is closed yet. Each answer shows what it would close before you pick it.'}</p>`}
    <p class="effect-go"><a class="btn btn-solid" href="#/">See the paths</a></p>
    <p class="effect-tools">${ctx.answered ? '<button type="button" class="linkish" data-clear>Clear all answers</button>' : '<button type="button" class="linkish" data-example>Fill in the example</button>'}</p>
  </aside>`;
  const left = ctx.res.unansweredInOrder.length;
  return { title: 'Your organisation', html: `<div class="page page-you">
    <header class="hero"><h1>Describe your organisation</h1><p class="lead">${left ? `${plural(left, 'question')} left. What you already know comes first, then what you would have to decide, then what depends on who comes. Within each, the question whose answer could close the most paths is on top.` : 'Every question is answered.'} Skip what you do not know: an unanswered question closes nothing.</p></header>
    <div class="you-grid"><div class="you-qs">${pickedOpen}${pickedAnswered}${open}${answered}</div>${aside}</div>
    <div class="effect-bar"><span><b>${c.open}</b> of ${c.paths} paths open</span><a href="#/">See the paths →</a></div>
  </div>` };
}

// ---------- One sponsor ----------

const onlyCats = (ctx, v, pt) => pt.allPaths || v.paths.length === 1 ? '' : `${esc(pt.paths.map(id => D.pathShort(ctx, id)).join(', '))} only`;
const deciderOf = (ctx, pt) => ctx.MP[pt.paths[0]].steps.find(s => s.id === pt.step).decider;

function pointCard(ctx, v, pt, shown) {
  const cats = onlyCats(ctx, v, pt);
  return `<article class="pt pt-${pt.kind}">
    <header class="pt-head"><div><p class="pt-cond">${esc(D.condShort(ctx, pt.cond))}</p><h3>${esc(cap(D.answerShort(ctx, pt.cond, pt.key)))}</h3></div><div class="pt-status">${chip(pt.status)}${cats ? `<span class="pt-cats">${cats}</span>` : ''}</div></header>
    ${cellBody(ctx, pt, { decider: deciderOf(ctx, pt), ask: pt.ask, fold: pt.kind !== 'against' && pt.kind !== 'closes', shown })}
  </article>`;
}

export function sponsorView(ctx, gid) {
  const g = ctx.MG[gid];
  if (!g) return notFound();
  if (g.paths.length === 1) return pathView(ctx, g.paths[0]);
  const v = D.groupView(ctx, gid);
  const name = D.groupShort(ctx, gid);
  const shown = new Set(v.gaps); // sponsor-wide thin spots are listed once, at the foot
  const questions = uniq(v.points.flatMap(pt => pt.ask));
  const copyText = `Questions for ${g.label}\n\n${questions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`;
  const closedGroups = [...v.closed.reduce((m, c) => { const k = JSON.stringify(c.by.map(b => [b.condition, b.answers, b.evidence])); (m.get(k) ?? m.set(k, { by: c.by, paths: [] }).get(k)).paths.push(c.path); return m; }, new Map()).values()];
  const closedBlock = v.closed.length ? `<section class="blk"><h2>${v.tier === 'closed-in-writing' ? 'Why it is closed' : 'What is closed'}</h2>
    ${closedGroups.map(c => `<div class="closedby">${mark('closes')}<div><p><b>${c.paths.length === v.paths.length && c.paths.length > 1 ? `All ${c.paths.length} categories` : esc(list(c.paths.map(id => D.pathShort(ctx, id))))}</b> ${c.paths.length > 1 ? 'are' : 'is'} closed by your answer: ${esc(list(D.closedWhy(ctx, c.by)))}.</p><div class="evs">${uniq(c.by.flatMap(b => b.evidence)).map(id => evCard(ctx, id, 'closes', { shown })).join('')}</div></div></div>`).join('')}
    <p class="blk-note">This is what ${esc(name)} has published. Only its own reply can change it; a reply is read before anything else.</p></section>` : '';
  const paths = `<ul class="pathcards">${v.paths.map(p => `<li class="pathcard pc-${p.tier}"><div class="pathcard-head"><h3><a class="row-link" href="#/path/${enc(p.id)}">${esc(D.pathShort(ctx, p.id))}</a></h3>${tierTag(p.tier)}</div><p class="row-meta">Stay up to ${D.fmtStay(p.practical.maxStay?.months)}${ctx.MP[p.id].precedents.coverage === 'too-new-to-show' ? ` · began in ${ctx.MP[p.id].precedents.since}` : ''}</p>${chainStrip(ctx, p)}</li>`).join('')}</ul>`;
  const raise = !ctx.answered
    ? `<p class="empty">Nothing to raise yet. <a href="#/">Answer the questions</a> and this list fills with what ${esc(name)} has written about each answer.</p>`
    : v.points.length ? `<div class="pts">${v.points.map(pt => pointCard(ctx, v, pt, shown)).join('')}</div>` : `<p class="empty">Nothing in ${esc(name)}’s texts bears on your answers.</p>`;
  // What this sponsor itself says or has done stands out; what the rules allow everyone stays quiet.
  const favour = v.favour.length ? `<section class="blk"><h2>In your favour: what ${esc(name)} itself says or has done</h2><div class="pts">${v.favour.map(pt => {
    const own = pt.evidence.filter(e => e.origin === 'decider'), rest = pt.evidence.filter(e => e.origin !== 'decider');
    const cats = onlyCats(ctx, v, pt);
    return `<article class="pt pt-for"><header class="pt-head"><div><p class="pt-cond">${esc(D.condShort(ctx, pt.cond))}</p><h3>${esc(cap(D.answerShort(ctx, pt.cond, pt.key)))}</h3></div><div class="pt-status">${chip(pt.status)}${cats ? `<span class="pt-cats">${cats}</span>` : ''}</div></header>
      <div class="evs">${own.map(e => evCard(ctx, e.id, e.direction, { shown })).join('')}</div>
      ${rest.length ? `<details class="oos"><summary>${plural(rest.length, 'general rule')} on the same answer</summary><div class="evs">${rest.map(e => evCard(ctx, e.id, e.direction, { shown })).join('')}</div></details>` : ''}${gapLines(ctx, pt.gaps, shown)}</article>`;
  }).join('')}</div></section>` : '';
  const allowed = v.allowed.length ? `<section class="blk blk-quiet"><h2>Allowed by the rules for every sponsor</h2><p class="blk-note">These hold whichever sponsor you choose, so they say nothing in ${esc(name)}’s favour.</p><div class="weighs">${v.allowed.map(pt => {
    const cats = onlyCats(ctx, v, pt);
    return `<details class="cellrow cr-ok" data-k="ok-${esc(gid)}-${esc(pt.cond)}-${esc(pt.key)}-${esc(pt.paths[0])}"><summary><span class="cr-cond">${esc(D.condShort(ctx, pt.cond))}</span><span class="cr-ans">${esc(cap(D.answerShort(ctx, pt.cond, pt.key)))}${cats ? ` <span class="why">${cats}</span>` : ''}</span>${chip(pt.status)}</summary><div class="cr-body"><div class="evs">${pt.evidence.map(e => evCard(ctx, e.id, e.direction, { shown })).join('')}</div></div></details>`;
  }).join('')}</div></section>` : '';
  const silentBlock = v.silent.length ? `<section class="blk blk-quiet"><h2>Nothing written</h2><p class="silent-line">${mark('silent')}<span>${esc(name)} has written nothing on ${plural(v.silent.length, 'of your answers', 'of your answers')}, and no other sponsor objects to them: ${esc(uniq(v.silent.map(c => D.answerShort(ctx, c.cond, c.key))).join('; '))}.</span></p></section>` : '';
  const closing = [...new Map(v.paths.flatMap(p => p.closingAnswers.map(c => [`${c.condition}|${c.answer}`, { ...c, paths: v.paths.filter(x => x.closingAnswers.some(y => y.condition === c.condition && y.answer === c.answer)).map(x => x.id) }]))).values()];
  const closingBlock = closing.length ? `<details class="blk blk-fold" data-k="closing-${esc(gid)}"${ctx.answered ? '' : ' open'}><summary><h2>Answers that would close it (${closing.length})</h2></summary><ul class="closing">${closing.map(c => `<li>${mark('closes')}<span>${esc(cap(D.answerShort(ctx, c.condition, c.answer)))}${c.paths.length < v.paths.length ? ` <span class="why">${esc(c.paths.map(id => D.pathShort(ctx, id)).join(', '))} only</span>` : ''} ${c.evidence.slice(0, 1).map(id => `<a href="#/evidence/${enc(id)}">source</a>`).join('')}</span></li>`).join('')}</ul></details>` : '';
  const raisedQ = new Set(questions);
  const openQ = [...new Map(v.paths.flatMap(p => p.openQuestions).filter(q => !raisedQ.has(q.question)).map(q => [q.question, q])).values()];
  const openBlock = openQ.length ? `<details class="blk blk-fold" data-k="openq-${esc(gid)}"><summary><h2>Other questions its texts leave open (${openQ.length})</h2></summary><ul class="openq">${openQ.map(q => `<li><span class="pt-cond">${esc(D.condShort(ctx, q.condition))}</span> ${esc(q.question)} <a href="#/evidence/${enc(q.evidence)}">source</a></li>`).join('')}</ul></details>` : '';
  const precs = [...new Map(g.paths.map(id => [JSON.stringify(ctx.MP[id].precedents), id])).values()];
  const precBlock = `<section class="blk"><h2>Past placements</h2>${precs.map(id => `${precs.length > 1 ? `<p class="prec-for">${esc(g.paths.filter(x => JSON.stringify(ctx.MP[x].precedents) === JSON.stringify(ctx.MP[id].precedents)).map(x => D.pathShort(ctx, x)).join(', '))}</p>` : ''}${precedentsBlock(ctx, ctx.MP[id], true)}`).join('')}</section>`;
  const q = v.enquiry;
  const enquiryFact = q ? `<div><dt>Questions sent</dt><dd>${q.asked ? `${q.asked} sent${q.firstAsked ? `, first on ${esc(D.fmtDate(q.firstAsked))}` : ''}` : 'None yet'}</dd>${q.asked ? `<dd class="sub">${q.awaiting} awaiting an answer · ${q.answered} answered</dd>` : ''}</div>` : '';
  const pointStates = v.points.reduce((n, pt) => { n[pt.enquiry?.state ?? 'not-asked']++; return n; }, { 'not-asked': 0, asked: 0, answered: 0 });
  return { title: g.label, html: `<div class="page page-sponsor">
    <nav class="crumbs"><a href="#/">Paths</a> <span>›</span> ${esc(name)}</nav>
    <header class="hero"><p class="eyebrow">${esc(W.GROUP_KIND[g.kind])}</p><h1>${esc(g.label)}</h1><div class="hero-tags">${tierTag(v.tier)}${v.tooNew ? `<span class="tier tier-new">New in ${esc(v.since)}</span>` : ''}</div>
    ${factsRow(ctx, v.basis[0], enquiryFact)}${notesBlock(ctx, g.notes)}</header>
    ${closedBlock}
    <section class="blk"><div class="blk-head"><h2>What to raise when you write to ${esc(name)}</h2>${questions.length ? `<button type="button" class="btn" data-copy="${esc(copyText)}">Copy the ${plural(questions.length, 'question')}</button>` : ''}</div>
      ${v.points.length ? `<p class="blk-note">${v.tier === 'closed-in-writing' ? 'Closed paths are included, in case you ask anyway.' : `Merged across the ${plural(v.basis.length, 'category', 'categories')} still open.`} Of ${plural(v.points.length, 'point')}: ${pointStates['not-asked']} not asked yet, ${pointStates.asked} awaiting an answer, ${pointStates.answered} answered.</p>` : ''}
      ${raise}</section>
    ${favour}${allowed}${silentBlock}
    <section class="blk"><h2>Its ${plural(v.paths.length, 'path')}</h2>${paths}</section>
    ${precBlock}${closingBlock}${openBlock}${thinFold(ctx, v.gaps, `thin-${gid}`, `Where the evidence on ${name} is thin`)}
  </div>` };
}

// ---------- One path ----------

function knowPanel(ctx, s, gaps, shown) {
  const m = s.measure;
  if (!m.known) return `<div class="know know-unknown"><p class="know-tag">No count exists</p><p>${esc(m.because)}</p>${gapLines(ctx, gaps, shown)}</div>`;
  const counts = m.numerator != null ? `${D.fmtInt(m.numerator)} of ${D.fmtInt(m.denominator)} ${esc(m.counts)}. ` : '';
  return `<div class="know know-measured"><p class="know-tag">Measured</p>
    <p class="know-num"><b>${D.fmtRate(m.rate)}</b> ${esc(m.counts)}</p>
    <div class="bar" aria-hidden="true"><span style="width:${Math.max(1, m.rate * 100).toFixed(1)}%"></span></div>
    <p>${counts}${esc(m.population)}, ${esc(m.period)}.</p>
    <p class="caveat">${esc(m.caveat ?? '')}</p>
    <p><a href="#/measure/${enc(m.key)}">Counts and source</a></p>${gapLines(ctx, [...(gaps ?? []), ...(m.gaps ?? [])], shown)}</div>`;
}

function stepConditions(ctx, p, s, shown) {
  if (!s.conditions.length) return `<p class="weighs-none">Nothing about your organisation is weighed at this step in what we found.</p>`;
  const rows = [], silent = [], unanswered = [];
  for (const c of s.conditions) {
    if (!c.answered) { unanswered.push(c); continue; }
    for (const cell of c.cells) {
      const st = D.statusOf(cell);
      const full = { ...cell, cond: c.condition, key: cell.answer };
      if (st.kind === 'silent') { silent.push(full); continue; }
      const ask = p.pointsToRaise.find(r => r.condition === c.condition && r.answer === cell.answer)?.ask ?? [];
      const state = cell.enquiry?.state === 'asked' ? '<span class="ev-tag">asked, awaiting an answer</span>' : '';
      rows.push({ st, html: `<details class="cellrow cr-${st.kind}" data-k="cell-${esc(p.id)}-${esc(c.condition)}-${esc(cell.answer)}"${st.kind === 'closes' ? ' open' : ''}>
        <summary><span class="cr-cond">${esc(D.condShort(ctx, c.condition))}</span><span class="cr-ans">${esc(cap(D.answerShort(ctx, c.condition, cell.answer)))}</span>${chip(st)}${cell.mixed ? '<span class="ev-tag">evidence on both sides</span>' : ''}${state}</summary>
        <div class="cr-body">${cellBody(ctx, full, { decider: s.decider, ask, shown })}</div></details>` });
    }
  }
  rows.sort((a, b) => D.kindRank(a.st.kind) - D.kindRank(b.st.kind));
  const closing = cond => p.closingAnswers.filter(x => x.condition === cond).map(x => D.answerShort(ctx, cond, x.answer));
  const silentHtml = silent.length ? `<details class="cellrow cr-silent" data-k="silent-${esc(p.id)}-${esc(s.id)}"><summary><span class="cr-cond">Nothing written</span><span class="cr-ans">${esc(uniq(silent.map(x => D.condShort(ctx, x.cond).toLowerCase())).join(', '))}</span>${chip(W.STATUS.silent)}</summary>
    <div class="cr-body">${silent.map(x => `<div class="silent-item"><p><b>${esc(cap(D.answerShort(ctx, x.cond, x.key)))}.</b></p>${cellBody(ctx, x, { decider: s.decider, shown })}</div>`).join('')}</div></details>` : '';
  const unHtml = unanswered.length ? `<div class="unans"><p class="unans-h">Not answered yet</p><ul>${unanswered.map(c => { const cl = closing(c.condition); return `<li><a href="#/you/${enc(c.condition)}">${esc(D.condShort(ctx, c.condition))}</a>${cl.length ? ` <span class="why">${mark('closes')}would close this path: ${esc(cl.join('; '))}</span>` : ''}</li>`; }).join('')}</ul></div>` : '';
  return `<div class="weighs"><p class="weighs-h">What is weighed here</p>${rows.map(r => r.html).join('')}${silentHtml}${unHtml}</div>`;
}

export function pathView(ctx, pid) {
  const p = ctx.P[pid], mp = ctx.MP[pid];
  if (!p) return notFound();
  const g = ctx.MG[p.group], multi = g.paths.length > 1;
  const name = D.groupShort(ctx, g.id);
  const shown = new Set();
  const stopAt = p.steps.findIndex(s => p.closedBy.some(b => b.step === s.id));
  const sibs = multi ? `<nav class="sibs" aria-label="Categories at this sponsor">${g.paths.map(id => `<a href="#/path/${enc(id)}"${id === pid ? ' aria-current="page"' : ''}>${esc(D.pathShort(ctx, id))}</a>`).join('')}</nav>` : '';
  let verdict;
  if (p.tier === 'closed-in-writing') verdict = `<p class="verdict v-closed">${mark('closes')}<span><b>Closed in writing</b> at step ${stopAt + 1} by your answer: ${esc(list(D.closedWhy(ctx, p.closedBy)))}.</span></p>`;
  else if (p.tier === 'closed-for-part') verdict = `<p class="verdict v-part">${mark('against')}<span><b>Closed for some visitors:</b> ${esc(list(D.closedWhy(ctx, p.closedForPart)))}. Open for ${esc(list(p.closedForPart.flatMap(b => b.stillOpenFor.map(a => D.answerShort(ctx, b.condition, a)))))}.</span></p>`;
  else verdict = ctx.answered ? `<p class="verdict v-open"><span><b>Open.</b> Nothing in writing rules out any of your ${plural(ctx.answered, 'answer')}. ${p.pointsToRaise.length ? `${plural(p.pointsToRaise.length, 'point')} to raise.` : ''}</span></p>`
    : `<p class="verdict v-open"><span>No answers yet, so nothing is weighed. <a href="#/">Answer the questions</a> to see what each decider has written about your organisation.</span></p>`;
  const steps = p.steps.map((s, i) => {
    const state = stopAt === i ? 'closed' : stopAt >= 0 && i > stopAt ? 'after' : 'on';
    return `<li class="step step-${state}"><div class="step-rail"><span class="step-node">${i + 1}</span></div><div class="step-main">
      <p class="step-who">Decided by ${esc(s.deciderLabel)}</p><h2>${esc(s.label)}</h2>
      ${state === 'after' ? '<p class="step-after">Not reached with your answers. Shown for completeness.</p>' : ''}
      <div class="step-grid">${knowPanel(ctx, s, mp.steps[i].gaps, shown)}${stepConditions(ctx, p, s, shown)}</div></div></li>`;
  }).join('');
  const home = mp.practical.twoYearHomeRule ? `<section class="blk"><h2>Afterwards: the two-year home rule</h2><p>${esc(mp.practical.twoYearHomeRule.text)}</p></section>` : '';
  const closing = p.closingAnswers.length ? `<details class="blk blk-fold" data-k="closing-${esc(pid)}"${ctx.answered ? '' : ' open'}><summary><h2>Answers that would close this path (${p.closingAnswers.length})</h2></summary><ul class="closing">${p.closingAnswers.map(c => `<li>${mark('closes')}<span>${esc(cap(D.answerShort(ctx, c.condition, c.answer)))} ${c.evidence.slice(0, 1).map(id => `<a href="#/evidence/${enc(id)}">source</a>`).join('')}</span></li>`).join('')}</ul></details>` : '';
  const fees = p.fees?.what ? `<p class="fees-what">${esc(p.fees.what)}${p.fees.note ? ` ${esc(p.fees.note)}` : ''}</p>` : '';
  const stepsHtml = steps; // rendered first, so thin spots already shown at a step are not repeated below
  const thin = gapLines(ctx, [...p.gaps, ...(multi ? [] : ctx.G[g.id].gaps)], shown);
  return { title: mp.label, html: `<div class="page page-path">
    <nav class="crumbs"><a href="#/">Paths</a> <span>›</span> ${multi ? `<a href="#/sponsor/${enc(g.id)}">${esc(name)}</a> <span>›</span> ${esc(D.pathShort(ctx, pid))}` : esc(name)}</nav>
    <header class="hero"><p class="eyebrow">${esc(W.GROUP_KIND[g.kind])}${multi ? ` · one of ${g.paths.length} categories` : ''}</p><h1>${esc(mp.label)}</h1>${sibs}${verdict}
    ${chainStrip(ctx, p)}</header>
    <ol class="steps">${stepsHtml}</ol>
    <section class="blk"><h2>Practical</h2>${factsRow(ctx, p)}${fees}${notesBlock(ctx, [...(multi ? [] : g.notes), ...mp.notes.filter(n => !g.notes.some(x => x.text === n.text))])}</section>
    ${mp.precedents.coverage === 'not-applicable' ? '' : `<section class="blk"><h2>Past placements</h2>${precedentsBlock(ctx, mp)}</section>`}
    ${thin ? `<section class="blk blk-quiet"><h2>Where the evidence on this path is thin</h2><div class="gaps">${thin}</div></section>` : ''}
    ${home}${closing}
  </div>` };
}

// ---------- Side by side ----------

export function gridView(ctx) {
  const cols = D.answeredKeys(ctx);
  if (!cols.length) return { title: 'Side by side', html: `<div class="page"><header class="hero"><h1>Side by side</h1><p class="lead">One row for each sponsor or visa, one column for each answer you give. This fills in once you have answered some questions.</p><p class="cta"><a class="btn btn-solid" href="#/">Answer the questions</a><button type="button" class="btn" data-example>See an example</button></p></header></div>` };
  const rows = D.gridRows(ctx, cols);
  const head = cols.map(c => `<th scope="col"><a href="#/condition/${enc(c.cond)}/${enc(c.key)}" title="${esc(cap(D.answerShort(ctx, c.cond, c.key)))}"><span>${esc(cap(D.answerShort(ctx, c.cond, c.key)))}</span></a></th>`).join('');
  const body = rows.map(r => {
    const p = ctx.P[r.path];
    const cells = cols.map(c => {
      if (!D.weighs(ctx.MP[r.path], c.cond)) return `<td class="gc gc-na" title="Not weighed on this path"></td>`;
      const st = D.statusOf(D.cellAt(p, c.cond, c.key));
      return `<td class="gc"><a href="#/path/${enc(r.path)}" title="${esc(`${r.label}: ${st.label}`)}">${mark(st.kind)}<span class="sr">${esc(st.label)}</span></a></td>`;
    }).join('');
    return `<tr class="gr gr-${p.tier}"><th scope="row"><a href="${r.whole ? hrefGroup(ctx, r.group) : `#/path/${enc(r.path)}`}">${esc(r.label)}</a>${p.tier === 'closed-in-writing' ? '<span class="gr-tag">closed</span>' : p.tier === 'closed-for-part' ? '<span class="gr-tag">closed for some</span>' : ''}</th>${cells}</tr>`;
  }).join('');
  return { title: 'Side by side', html: `<div class="page page-grid"><header class="hero"><h1>Your answers against every sponsor and visa</h1><p class="lead">Each column is one of your answers; each row is a sponsor or a visa, split by category where the categories differ. A solid green dot is the sponsor’s own word or record; a green ring is a rule that allows it for everyone. A dashed ring means nothing is written, and a question mark means nothing is written there while another sponsor objects.</p></header>
    ${legend()}
    <div class="grid-wrap" tabindex="0" role="region" aria-label="Answers against sponsors"><table class="grid"><thead><tr><td></td>${head}</tr></thead><tbody>${body}</tbody></table></div>
    <p class="blk-note">A blank cell means that path does not weigh that answer. Pick a column heading to see who says what about that answer.</p></div>` };
}

// ---------- One answer across everyone ----------

export function conditionView(ctx, condId, keyIn) {
  const cond = ctx.conds[condId];
  if (!cond || cond.comparedWith) return notFound();
  const keys = cond.subgroups ?? cond.options;
  const mine = ctx.res.answers[condId] ?? [];
  const key = keys.some(k => k.id === keyIn) ? keyIn : mine[0] ?? keys[0].id;
  const { buckets, notWeighed, anyoneWritten } = D.conditionView(ctx, condId, key);
  const shown = new Set();
  const condGaps = gapLines(ctx, cond.gaps, shown);
  const tabs = `<nav class="sibs" aria-label="Answers">${keys.map(k => `<a href="#/condition/${enc(condId)}/${enc(k.id)}"${k.id === key ? ' aria-current="page"' : ''}>${esc(cap(D.answerShort(ctx, condId, k.id)))}${mine.includes(k.id) ? ' <span class="yours">your answer</span>' : ''}</a>`).join('')}</nav>`;
  const item = (it, k) => {
    const g = ctx.MG[it.group];
    const cats = it.all ? '' : ` <span class="why">${esc(it.paths.map(id => D.pathShort(ctx, id)).join(', '))} only</span>`;
    const first = it.evidence.map(e => ({ e: ctx.model.evidence[e.id], dir: e.direction })).sort((a, b) => (a.e.by === it.group ? 0 : 1) - (b.e.by === it.group ? 0 : 1))[0];
    const ev = first ? `<p class="ci-ev"><span class="ev-type">${esc(W.EV_TYPE[first.e.type].label)}</span> ${first.e.by !== it.group ? `<span class="ev-by">${esc(first.e.byLabel)}</span> ` : ''}${first.e.quoteIs === 'verbatim' ? `<span class="quote-in">“${esc(clip(first.e.quote, 180))}”</span>` : esc(clip(first.e.text, 180))} <a href="#/evidence/${enc(first.e.id)}">source</a>${it.evidence.length > 1 ? ` <span class="why">+${it.evidence.length - 1} more on its page</span>` : ''}</p>` : '';
    return `<li class="ci"><p class="ci-name"><a href="${it.all ? hrefGroup(ctx, it.group) : `#/path/${enc(it.paths[0])}`}">${esc(g.label)}</a>${cats} ${k === 'against' || k === 'for' || k === 'said' ? `<span class="ci-status">${esc(it.status.label)}</span>` : ''}</p>${ev}${gapLines(ctx, it.gaps, shown)}</li>`;
  };
  const names = items => `<p class="silent-names">${items.map(it => `<a href="${hrefGroup(ctx, it.group)}">${esc(D.groupShort(ctx, it.group))}</a>${it.all ? '' : ` (${esc(it.paths.map(id => D.pathShort(ctx, id)).join(', '))})`}`).join(' · ')}</p>`;
  const sections = D.KINDS.filter(k => buckets[k].length).map(k => {
    const items = buckets[k];
    const head = `<h2>${mark(k)}${esc(W.KIND[k])} <span class="sec-count">${items.length}</span></h2>`;
    if (k === 'silent' || k === 'ask') return `<section class="bucket bucket-${k}">${head}${names(items)}</section>`;
    if (k === 'ok') return `<section class="bucket bucket-ok">${head}${names(items)}<p class="blk-note">${esc(uniq(items.flatMap(it => it.evidence.map(e => ctx.model.evidence[e.id].text))).slice(0, 2).join(' '))}</p></section>`;
    return `<section class="bucket bucket-${k}">${head}<ul class="cis">${items.map(it => item(it, k)).join('')}</ul></section>`;
  }).join('');
  return { title: D.condShort(ctx, condId), html: `<div class="page page-cond">
    <nav class="crumbs"><a href="#/you/${enc(condId)}">Your organisation</a> <span>›</span> ${esc(D.condShort(ctx, condId))}</nav>
    <header class="hero"><p class="eyebrow">Who says what about one answer</p><h1>${esc(cond.question)}</h1>${tabs}
    ${anyoneWritten ? '' : `<p class="lead">Nobody has written anything about this answer.</p>`}${condGaps ? `<div class="gaps">${condGaps}</div>` : ''}</header>
    ${sections}
    ${notWeighed.length ? `<p class="blk-note">Not weighed on: ${esc(notWeighed.map(id => D.groupShort(ctx, id)).join(', '))}.</p>` : ''}
    <details class="q-detail" data-k="cd-${esc(condId)}"><summary>What counts, and why it matters</summary><p>${esc(cond.detail)}</p></details>
  </div>` };
}

// ---------- Sources (may be dense) ----------

export function evidenceView(ctx, id) {
  const e = ctx.model.evidence[id];
  if (!e) return notFound();
  const src = ctx.model.sources[e.source];
  const cond = ctx.conds[e.condition];
  const dirOn = pid => { for (const a of e.answers) { const hit = ctx.MP[pid].cells[e.condition]?.[a]?.evidence.find(x => x.id === id); if (hit) return hit.direction; } return e.direction; };
  const srcRow = s => s ? `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)} ↗</a><br><span class="sub">${esc(W.DATE_KIND[s.dateKind] ?? '')} ${esc(D.fmtDate(s.date))}${s.savedCopy ? ` · saved copy: <a href="../../../${esc(s.savedCopy)}">${esc(s.savedCopy)}</a>${s.savedCopyIs === 'summary' ? ' (a summary of the page)' : ''}` : ''}</span></li>` : '';
  const extra = [];
  if (e.host) extra.push(['Host', `${e.host}${e.place ? `, ${e.place}` : ''}`]);
  if (e.category) extra.push(['Category', e.category]);
  if (e.years) extra.push(['Years', e.years]);
  if (e.hostEvidence) extra.push(['What its records show', e.hostEvidence]);
  if (e.aggregate) extra.push(['Counts', Object.entries(e.aggregate).map(([k, v]) => `${k.replace(/([A-Z])/g, ' $1').toLowerCase()}: ${v}`).join('; ')]);
  if (e.counts) extra.push(['Counts', Object.entries(e.counts).filter(([k]) => k !== 'file').map(([k, v]) => `${k}: ${v}`).join('; ')]);
  if (e.questionAsked) extra.push(['Question asked', e.questionAsked]);
  const origin = ctx.model.origins?.find(o => o.id === e.origin)?.meaning;
  const thin = gapLines(ctx, e.gaps, new Set());
  return { title: 'Source', html: `<div class="page page-source">
    <nav class="crumbs"><a href="#/sources">Sources</a> <span>›</span> ${esc(e.byLabel)}</nav>
    <header class="hero"><p class="eyebrow">${esc(W.EV_TYPE[e.type]?.label)} · ${esc(e.byLabel)}</p><h1 class="h1-long">${esc(e.text)}</h1></header>
    <section class="blk"><h2>${esc(W.QUOTE_IS[e.quoteIs] ?? 'Quote')}</h2>${quoteBlock(e)}
      <ul class="srcs">${srcRow(src)}${e.alsoSources.map(s => srcRow(ctx.model.sources[s])).join('')}</ul>
      <p class="sub">${esc(W.DATE_KIND[e.dateKind] ?? '')} ${esc(D.fmtDate(e.date))}. ${esc(W.EV_TYPE[e.type]?.meaning ?? '')}</p>${thin ? `<div class="gaps">${thin}</div>` : ''}</section>
    <section class="blk"><h2>What it bears on</h2><dl class="kv">
      <dt>Question</dt><dd>${cond ? `<a href="#/condition/${enc(cond.id)}/${enc(e.answers[0] ?? '')}">${esc(cond.question)}</a>` : 'No single question'}</dd>
      <dt>Answers</dt><dd>${esc(e.answers.map(a => cap(D.answerShort(ctx, e.condition, a))).join('; ') || 'None')}</dd>
      ${origin ? `<dt>Whose statement</dt><dd>${esc(origin)}</dd>` : ''}
      <dt>Categories its text covers</dt><dd>${e.categories ? esc(e.categories.map(c => W.CATEGORY[c] ?? c).join(', ')) : 'Not a J-1 category rule'}${e.scopeUnclear ? '. <b>The text does not say which categories it covers</b>, so it can count against an answer but cannot close a path' : ''}</dd>
      ${e.question ? `<dt>What to ask</dt><dd>${esc(e.question)}</dd>` : ''}
      ${e.directionNote ? `<dt>How it is read</dt><dd>${esc(e.directionNote)}</dd>` : ''}
      ${extra.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}
    </dl></section>
    <section class="blk"><h2>Paths it counts on (${e.paths.length})</h2><ul class="onpaths">${e.paths.map(pid => `<li><a href="#/path/${enc(pid)}">${esc(D.pathFull(ctx, pid))}</a> <span class="ev-dir dir-${dirOn(pid)}">${esc(W.DIRECTION[dirOn(pid)])}</span></li>`).join('')}</ul>
      ${e.outOfScopeOn.length ? `<p class="blk-note">Listed, but does not apply, on: ${e.outOfScopeOn.map(pid => `<a href="#/path/${enc(pid)}">${esc(D.pathFull(ctx, pid))}</a>`).join(', ')}. Its text is written for another category.</p>` : ''}</section>
    <p class="sub">Id in the data file: <code>${esc(e.id)}</code></p>
  </div>` };
}

export function measureView(ctx, key) {
  const m = ctx.model.measures[key];
  if (!m) return notFound();
  const src = ctx.model.sources[m.source];
  const used = ctx.model.paths.filter(p => p.steps.some(s => s.measure === key));
  let table = '';
  if (m.breakdown) {
    const rows = m.breakdown.rows, cols = Object.keys(rows[0]);
    const cell = (k, v) => k === 'rate' ? D.fmtRate(v) : typeof v === 'number' ? (k.endsWith('Percent') ? `${v}%` : D.fmtInt(v)) : esc(v);
    table = `<section class="blk"><h2>By ${esc(m.breakdown.by)}</h2><p class="sub">${esc(m.breakdown.what)} ${esc(m.breakdown.period)}.</p><div class="grid-wrap"><table class="tbl"><thead><tr>${cols.map(c => `<th>${esc(c.replace(/([A-Z])/g, ' $1').toLowerCase())}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map(c => `<td>${cell(c, r[c])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  }
  const thin = gapLines(ctx, m.gaps, new Set());
  return { title: m.label, html: `<div class="page page-source">
    <nav class="crumbs"><a href="#/sources">Sources</a> <span>›</span> Measured rates</nav>
    <header class="hero"><p class="eyebrow">Measured rate</p><h1>${esc(m.label)}</h1>
    <div class="know know-measured know-big"><p class="know-num"><b>${D.fmtRate(m.rate)}</b> ${esc(m.counts)}</p><div class="bar"><span style="width:${Math.max(1, m.rate * 100).toFixed(1)}%"></span></div>
    <p>${m.numerator != null ? `${D.fmtInt(m.numerator)} of ${D.fmtInt(m.denominator)} ${esc(m.counts)}. ` : 'Published as a percentage only. '}${esc(m.population)}, ${esc(m.period)}.</p><p class="caveat">${esc(m.caveat ?? '')}</p>
    ${m.earlier ? `<p class="sub">Earlier: ${m.earlier.map(x => `${esc(x.period)} ${D.fmtRate(x.rate)}`).join(', ')}.</p>` : ''}</div>${thin ? `<div class="gaps">${thin}</div>` : ''}</header>
    <section class="blk"><h2>Source</h2><ul class="srcs">${src ? `<li><a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.title)} ↗</a><br><span class="sub">${esc(W.DATE_KIND[src.dateKind] ?? '')} ${esc(D.fmtDate(src.date))}${src.savedCopy ? ` · saved copy: <a href="../../../${esc(src.savedCopy)}">${esc(src.savedCopy)}</a>` : ''}</span></li>` : ''}</ul></section>
    <section class="blk"><h2>Steps that use it</h2><p>${used.length > 6 ? `${used.length} paths, at the step “${esc(used[0].steps.find(s => s.measure === key).label)}”.` : used.map(p => `<a href="#/path/${enc(p.id)}">${esc(D.pathFull(ctx, p.id))}</a>`).join(', ')}</p></section>
    ${table}</div>` };
}

export function sourcesView(ctx) {
  const by = new Map();
  for (const e of Object.values(ctx.model.evidence)) (by.get(e.byLabel) ?? by.set(e.byLabel, []).get(e.byLabel)).push(e);
  const typeCounts = ctx.model.meta.counts.evidenceByType;
  const groups = [...by].sort((a, b) => b[1].length - a[1].length).map(([label, items]) => `<details class="srcgroup" data-k="src-${esc(label)}"><summary><span>${esc(label)}</span><span class="sec-count">${items.length}</span></summary><ul class="srclist">${items.map(e => `<li><span class="ev-type">${esc(W.EV_TYPE[e.type]?.label)}</span><a href="#/evidence/${enc(e.id)}">${esc(clip(e.text, 150))}</a><span class="sub">${esc(D.fmtDate(e.date))}</span></li>`).join('')}</ul></details>`).join('');
  const measures = Object.entries(ctx.model.measures).map(([k, m]) => `<li><a href="#/measure/${enc(k)}">${esc(m.label)}</a><span class="know-s measured"><b>${D.fmtRate(m.rate)}</b> ${esc(m.counts)}</span><span class="sub">${esc(m.period)}</span></li>`).join('');
  const sectionTitle = { stance: 'What sponsors accept', precedents: 'Past placements', measures: 'Measured rates', sources: 'Sources' };
  const gapSecs = uniq(ctx.model.gaps.map(g => g.section)).map(sec => `<details class="srcgroup" data-k="gap-${esc(sec)}"><summary><span>${esc(sectionTitle[sec] ?? cap(sec))}</span><span class="sec-count">${ctx.model.gaps.filter(g => g.section === sec).length}</span></summary><div class="gaps">${gapLines(ctx, ctx.model.gaps.filter(g => g.section === sec).map(g => g.id), new Set())}</div></details>`).join('');
  return { title: 'Sources', html: `<div class="page page-source">
    <header class="hero"><h1>Everything the paths rest on</h1><p class="lead">${Object.keys(ctx.model.evidence).length} sourced statements and ${Object.keys(ctx.model.measures).length} measured rates. Each statement has a quote, a link and a date; every quote was checked against a saved copy of the page.</p>
    <ul class="typekey">${Object.entries(W.EV_TYPE).map(([k, t]) => `<li><span class="ev-type">${esc(t.label)}</span><b>${typeCounts[k] ?? 0}</b> ${esc(t.meaning)}${k === 'reply' && !typeCounts[k] ? ' None yet.' : ''}</li>`).join('')}</ul></header>
    <section class="blk"><h2>Measured rates</h2><ul class="measlist">${measures}</ul></section>
    <section class="blk"><h2>Statements, by who made them</h2>${groups}</section>
    <section class="blk"><h2>Where the evidence is thin, and what would settle each</h2>${gapSecs}</section>
  </div>` };
}

// ---------- Guide ----------

export function guideView(ctx) {
  const m = ctx.model.meta.counts;
  const ex = ctx.P[ctx.model.paths.find(p => p.family === 'j1-scholar' && isSponsor(ctx, p.decider)).id];
  return { title: 'How to read this', html: `<div class="page page-guide">
    <header class="hero"><h1>How to read this</h1><p class="lead">This site says what is written down about each way to bring a visitor, and where nothing is. It gives no score and no probability for a path, because none can be had honestly.</p></header>
    <section class="blk"><h2>A path is a chain of steps</h2><p>Each step has its own decider. A J-1 path has four:</p>${chainStrip(ctx, ex, { generic: true })}
      <p>There are ${m.paths} paths at ${m.groups} sponsors and visas. A sponsor offers up to three J-1 categories, and each category is its own path because the rules differ.</p></section>
    <section class="blk"><h2>Measured, or no count exists</h2><div class="two">
      <div class="know know-measured"><p class="know-tag">Measured</p><p class="know-num"><b>11%</b> refused</p><div class="bar"><span style="width:11%"></span></div><p>A count of real decisions, shown with its numbers, who it covers and when. ${m.measures} exist, all for consulates, USCIS and ESTA.</p></div>
      <div class="know know-unknown"><p class="know-tag">No count exists</p><p>Nobody publishes how this step turns out. It is not zero and not bad news; it is a blank. No sponsor publishes how many hosts it accepts.</p></div></div>
      <p>Rates at different steps are never multiplied together: a measured 11% at one step and a blank at another do not combine.</p></section>
    <section class="blk"><h2>At a sponsor, knowledge is what they have written</h2><p>For each of your answers, the site shows the statements that bear on it and what kind each is.</p>
      <ul class="typekey">${Object.entries(W.EV_TYPE).map(([k, t]) => `<li><span class="ev-type">${esc(t.label)}</span>${esc(t.meaning)}</li>`).join('')}</ul>
      <p>Text in serif with quotation marks is the decider’s own wording. Everything else is ours.</p>
      <p><b>A sponsor’s reply has three states.</b> Not asked yet; asked on a date and awaiting an answer; answered. An answer overrides what the sponsor published.</p></section>
    <section class="blk"><h2>The marks</h2>${legend(true)}
      <p><b>Their own word, or the rules.</b> A solid green dot means this sponsor itself accepts the answer or has done it before. A green ring means the rules that bind every sponsor allow it, which is true wherever you apply and does not tell sponsors apart.</p>
      <p><b>Three kinds of nothing.</b> “Nothing written” means this sponsor is silent and no other objects. “Nothing written here, but others object” means this sponsor is silent while another sponsor on the same kind of path objects in writing. “Too new to show” is about past placements only: the placement records end in 2023, so a sponsor that began later cannot appear in them.</p>
      <p><b>What closes a path.</b> Only the decider’s own published words, or a regulator’s, quoted exactly and clearly covering the category. A hedged sentence, a sentence written for another category, or our summary of a page can count against an answer but cannot close a path.</p></section>
    <section class="blk"><h2>The order of the questions</h2><p>What you already know comes first, then what you would have to decide or check, then what depends on who comes. Within each, the question whose answers could close the most paths still open is on top.</p></section>
    <section class="blk"><h2>The order of the paths</h2><p>${esc(ctx.res.orderingRule)}</p></section>
    <section class="blk"><h2>Where the evidence is thin</h2><p>A line marked “Thin spot” says what is not known at that point and what would settle it. The <a href="#/sources">Sources</a> page lists all ${ctx.model.gaps.length}. The model is described in <a href="../README.md">README.md</a>.</p></section>
  </div>` };
}

export function notFound() {
  return { title: 'Not found', html: `<div class="page"><header class="hero"><h1>Nothing at this address</h1><p class="lead"><a href="#/">Back to the paths</a></p></header></div>` };
}

// ---------- shell ----------

export function navHtml(ctx, route) {
  const tabs = [['', 'Paths', `${ctx.counts.open} open`], ['you', 'Your organisation', `${ctx.answered} answered`], ['grid', 'Side by side', ''], ['sources', 'Sources', ''], ['guide', 'How to read this', '']];
  const active = { '': '', path: '', sponsor: '', you: 'you', condition: 'you', grid: 'grid', sources: 'sources', evidence: 'sources', measure: 'sources', guide: 'guide' }[route] ?? '';
  return tabs.map(([r, label, n]) => `<a href="#/${r}"${active === r ? ' aria-current="page"' : ''}>${esc(label)}${n ? `<span class="nav-n">${esc(n)}</span>` : ''}</a>`).join('');
}

// `ui` is what the page remembers that is not an answer: a tick-several question still being
// answered (`hold`) and questions skipped on the first screen (`skipped`).
export function render(ctx, hash, ui = {}) {
  const u = { hold: ui.hold ?? null, skipped: ui.skipped ?? [] };
  const [route = '', a, b] = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  const view = route === '' ? pathsView(ctx, u) : route === 'you' ? youView(ctx, u, a) : route === 'grid' ? gridView(ctx)
    : route === 'sponsor' ? sponsorView(ctx, a) : route === 'path' ? pathView(ctx, a) : route === 'condition' ? conditionView(ctx, a, b)
    : route === 'evidence' ? evidenceView(ctx, a) : route === 'measure' ? measureView(ctx, a) : route === 'sources' ? sourcesView(ctx)
    : route === 'guide' ? guideView(ctx) : notFound();
  return { ...view, route, arg: a, nav: navHtml(ctx, route) };
}
