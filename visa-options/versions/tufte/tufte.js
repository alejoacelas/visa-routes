/* Builds the page from window.VISA_DATA and window.HOST_DATA (../../data/data.js).
   Nothing from the data is copied here except the chart numbers in derived.js, which are
   checked against the live text before a bar is drawn. */
(function () {
  'use strict';

  const D = window.VISA_DATA, H = window.HOST_DATA, CH = window.TUFTE_CHARTS || null;
  const $ = id => document.getElementById(id);

  if (!D || !H) {
    document.querySelector('main').innerHTML =
      '<p class="fail">The data did not load. This page expects <code>../../data/data.js</code> beside the <code>versions</code> folder.</p>';
    return;
  }

  /* ---------- small helpers ---------- */

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cls = s => String(s).replace(/[^a-zA-Z0-9_-]/g, '');
  const safeUrl = u => (/^(https?:|file:)/i.test(u || '') ? u : '');
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : (many || one + 's'));
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtDate = iso => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? (+m[3]) + ' ' + MONTHS[+m[2] - 1] + ' ' + m[1] : (iso || '');
  };

  /* Presentation labels. The data gives each source kind an id and a definition but no display
     name or letter, and gives each option only its full name; these are this page's own short
     forms. An id missing from a map falls back to the id or full name, visibly. */
  const KORD = Object.keys(D.sourceKinds);
  const KLET = { law: 'L', guidance: 'G', sponsor: 'S', practitioner: 'P', reading: 'R', unverified: 'U' };
  const KNAME = { law: 'Law', guidance: 'Agency guidance', sponsor: 'Sponsor policy',
                  practitioner: 'Practitioner', reading: 'Our reading', unverified: 'Unverified' };
  const WEAK = { reading: 1, unverified: 1 };
  const kLet = k => KLET[k] || String(k).charAt(0).toUpperCase();
  const kName = k => KNAME[k] || k;
  const kOrd = k => { const i = KORD.indexOf(k); return i < 0 ? 99 : i; };
  const ABBR = { esta: 'ESTA', b1b2: 'B-1/B-2', jSpecialist: 'J Specialist', jShortTermScholar: 'J Short-term',
                 jResearchScholar: 'J Research', jInternTrainee: 'J Intern/Trainee', o1a: 'O-1A',
                 h1bCapExempt: 'H-1B exempt', tn: 'TN', e3: 'E-3', h1b1: 'H-1B1' };
  const BLOCK_ABBR = { who: 'who', do: 'can do', time: 'time', nat: 'nation', file: 'files',
                       money: 'money', arrive: 'arr.', prac: 'practical' };
  const NAV_ABBR = { who: 'Who', do: 'Can do', time: 'Time', nat: 'Nationality', file: 'Who files',
                     money: 'Money', arrive: 'Arrival', prac: 'Practical' };
  const FITS = ['blocked', 'limited', 'good', 'na'];
  const FITWORD = { blocked: 'blocked', limited: 'limited', good: 'good', na: 'n/a' };
  const VERDICTS = ['gap', 'unknown', 'meets'];
  const VERDICT_FIT = { gap: 'blocked', unknown: 'limited', meets: 'good' };
  const VERDICT_DEF = {
    gap: 'FPI does not meet this today; the last column says how to close it.',
    unknown: 'Depends on an answer nobody has given yet, usually a sponsor’s or Mox’s.',
    meets: 'FPI meets this as it is.'
  };

  const V = D.visas;
  const vById = {}; V.forEach(v => { vById[v.id] = v; });
  const vIdx = {}; V.forEach((v, i) => { vIdx[v.id] = i; });
  const abbr = id => ABBR[id] || (vById[id] ? vById[id].name : id);
  const Q = [];
  D.blocks.forEach(b => b.questions.forEach(q => Q.push({ q: q, block: b })));
  const qById = {}; Q.forEach(x => { qById[x.q.id] = x; });
  const EMPTY = { short: '—', detail: 'No answer in the data for this option and question.', fit: 'na', sources: [] };
  const cell = (v, q) => D.cells[v + '.' + q] || EMPTY;
  const groupStart = {}; // visa index -> true when it is the first of a group after the first group
  V.forEach((v, i) => { if (i > 0 && V[i - 1].group !== v.group) groupStart[i] = true; });

  const sortSrc = list => list.slice().sort((a, b) => kOrd(a.kind) - kOrd(b.kind));
  const uniqSrc = cells => {
    const seen = {}, out = [];
    cells.forEach(c => (c.sources || []).forEach(s => { if (!seen[s.id]) { seen[s.id] = 1; out.push(s); } }));
    return out;
  };
  const srcSummary = list => {
    const n = {}; list.forEach(s => { n[s.kind] = (n[s.kind] || 0) + 1; });
    return Object.keys(n).sort((a, b) => kOrd(a) - kOrd(b)).map(k => n[k] + ' ' + kName(k).toLowerCase()).join(', ');
  };
  const marks = list => {
    if (!list.length) return '';
    return '<span class="sk" title="Rests on: ' + esc(srcSummary(list)) + '">' +
      sortSrc(list).map(s => '<i class="k-' + cls(s.kind) + '">' + esc(kLet(s.kind)) + '</i>').join('') + '</span>';
  };

  /* The same eleven short names in the same order every time; the ones that apply are black. */
  const wordStrip = (ids, lead) => {
    const on = {}; ids.forEach(i => { on[i] = 1; });
    let html = '<span class="ws" role="img" aria-label="' + esc((lead || 'Applies to') + ': ' +
      (ids.length ? V.filter(v => on[v.id]).map(v => v.name).join(', ') : 'none')) + '">';
    V.forEach((v, i) => {
      html += (i === 0 ? '<span class="wg">' : groupStart[i] ? '</span> <span class="wg">' : ' ') +
        '<i class="' + (on[v.id] ? 'on' : 'off') + '">' + esc(abbr(v.id)) + '</i>';
    });
    return html + '</span></span>';
  };

  /* Value sets: a letter per value, in the order the data lists them. */
  const vsLetter = (setId, valueId) => {
    const set = D.valueSets[setId]; if (!set) return null;
    const i = set.values.findIndex(x => x.id === valueId);
    return i < 0 ? null : { letter: String.fromCharCode(97 + i), value: set.values[i], set: set };
  };

  /* ---------- header and key ---------- */

  const allCells = []; V.forEach(v => Q.forEach(x => allCells.push(cell(v.id, x.q.id))));
  const fitCount = {}; allCells.forEach(c => { fitCount[c.fit] = (fitCount[c.fit] || 0) + 1; });
  const kindCount = {}; let citations = 0;
  const countSrc = s => { kindCount[s.kind] = (kindCount[s.kind] || 0) + 1; citations++; };
  allCells.forEach(c => c.sources.forEach(countSrc));
  H.requirements.forEach(r => r.sources.forEach(countSrc));

  /* Every source once, with where it is cited. */
  const SRC = {}; const srcOrder = [];
  const noteSrc = (s, ref) => {
    if (!SRC[s.id]) { SRC[s.id] = { s: s, refs: [] }; srcOrder.push(s.id); }
    SRC[s.id].refs.push(ref);
  };
  V.forEach(v => Q.forEach(x => cell(v.id, x.q.id).sources.forEach(s => noteSrc(s, { v: v.id, q: x.q.id }))));
  H.requirements.forEach(r => r.sources.forEach(s => noteSrc(s, { h: r.id })));

  $('sub').innerHTML = 'Judged for ' + esc(D.meta.scenario) + '. Sources checked ' + esc(fmtDate(D.meta.checked)) + '.';
  $('scenario').textContent = D.meta.scenarioDetail;
  $('count').innerHTML =
    esc(V.length + ' options × ' + Q.length + ' questions = ' + allCells.length + ' answers: ') +
    FITS.filter(f => fitCount[f]).map(f => '<span class="nw"><b>' + fitCount[f] + '</b> ' + esc(FITWORD[f]) + '</span>').join(', ') +
    '. With the ' + H.requirements.length + ' host requirements they rest on ' + citations + ' citations of ' +
    srcOrder.length + ' sources.';
  $('disc').textContent = D.meta.disclaimer;

  $('key-fit').innerHTML =
    '<h3>The rule above each answer: fit for the scenario</h3><dl class="fitkey">' +
    FITS.map(f => '<div><dt><span class="swatch fit-' + f + '"></span>' + esc(FITWORD[f]) +
      ' <span class="n">' + (fitCount[f] || 0) + '</span></dt><dd>' + esc(D.meta.fitScale[f] || '') + '</dd></div>').join('') +
    '</dl><p class="how">Click an answer, or move to it with the arrow keys and press Enter, to open its full detail, ' +
    'the exact quotes and the links beneath its row. Esc closes.</p>';

  $('key-kind').innerHTML =
    '<h3>The letters after each answer: what it rests on</h3><dl class="kindkey">' +
    KORD.map(k => '<div><dt><span class="sk"><i class="k-' + cls(k) + '">' + esc(kLet(k)) + '</i></span> ' + esc(kName(k)) +
      ' <span class="n">' + (kindCount[k] || 0) + '</span></dt><dd>' + esc(D.sourceKinds[k]) + '</dd></div>').join('') +
    '</dl><p class="how">One letter per source cited; the small numbers count citations on this page. ' +
    '<span class="sk"><i class="k-reading">R</i></span> and <span class="sk"><i class="k-unverified">U</i></span> are set in red because they are the ones to check.</p>';

  /* ---------- section links ---------- */

  $('nav').innerHTML =
    '<a href="#patterns">Across options</a><a href="#glance">At a glance</a><a href="#host">FPI as a host</a>' +
    '<span class="navgrp"><a href="#compare">Every question</a>' +
    D.blocks.map(b => '<a class="sub" href="#b-' + cls(b.id) + '" title="' + esc(b.label) + '">' + esc(NAV_ABBR[b.id] || b.label) + '</a>').join('') + '</span>' +
    '<a href="#types">Answer types</a><a href="#weak">Weakest evidence</a><a href="#sources">Sources</a>';

  /* ---------- the options at a glance ---------- */

  const chartOK = (spec, vid) => {
    if (!spec || !spec.rows || !spec.rows[vid]) return null;
    const r = spec.rows[vid];
    for (const qid in r.from) if (cell(vid, qid).short !== r.from[qid]) return null;
    return r;
  };
  const pct = x => (Math.max(0, Math.min(1, x)) * 100).toFixed(2) + '%';
  const STALE = '<span class="stale">No bar: this text changed after the chart numbers in derived.js were set.</span>';

  const startWeeks = (() => {
    if (!CH || !CH.startDate) return null;
    const a = Date.parse(D.meta.checked + 'T00:00:00Z'), b = Date.parse(CH.startDate + 'T00:00:00Z');
    return isNaN(a) || isNaN(b) ? null : (b - a) / (7 * 864e5);
  })();

  function rangeTrack(r, scale, opts) {
    const lo = scale(r.lo), hi = scale(r.hi);
    let h = '<span class="track" aria-hidden="true">' + (opts.furniture || '');
    if (r.soft != null) h += '<i class="soft" style="left:' + pct(hi) + ';width:' + pct(Math.min(1, scale(r.soft)) - hi) + '"></i>';
    h += '<i class="bar' + (opts.short ? ' short' : '') + '" style="left:' + pct(lo) + ';width:' + pct(Math.min(1, hi) - lo) + '"></i>';
    if (hi > 1 || (r.soft != null && scale(r.soft) > 1)) h += '<i class="over">›</i>';
    if (r.wages != null) h += '<i class="hollow" style="left:' + pct(scale(r.wages)) + '"></i>';
    return h + '</span>';
  }

  function stayChart(vid) {
    const spec = CH && CH.stay, r = chartOK(spec, vid);
    const mn = cell(vid, 'timeMin'), mx = cell(vid, 'timeMax');
    let text = esc(mx.short);
    if (!/^none$/i.test(mn.short)) text += '; minimum ' + esc(mn.short.toLowerCase());
    const furn = spec ? '<i class="need" style="left:0;width:' + pct(spec.need / spec.axisMax) + '"></i>' : '';
    return '<span class="lbl">Longest stay</span>' +
      (r ? rangeTrack(r, m => m / spec.axisMax, { furniture: furn, short: r.hi < spec.need }) : '') +
      '<a class="say" href="#c-' + cls(vid) + '-timeMax" data-jump="' + esc(vid) + '.timeMax">' + text + '</a>' +
      marks(uniqSrc([mx])) + (r ? '' : STALE);
  }
  function arriveChart(vid) {
    const spec = CH && CH.arrive, r = chartOK(spec, vid), c = cell(vid, 'arriveWeeks');
    const furn = spec && startWeeks != null && startWeeks > 0 && startWeeks < spec.axisMax
      ? '<i class="refline" style="left:' + pct(startWeeks / spec.axisMax) + '"></i>' : '';
    return '<span class="lbl">Weeks to arrival</span>' +
      (r ? rangeTrack(r, w => w / spec.axisMax, { furniture: furn }) : '') +
      '<a class="say" href="#c-' + cls(vid) + '-arriveWeeks" data-jump="' + esc(vid) + '.arriveWeeks">' + esc(c.short) + '</a>' +
      marks(uniqSrc([c])) + (r ? '' : STALE);
  }
  function feeChart(vid) {
    const spec = CH && CH.fees, r = chartOK(spec, vid), c = cell(vid, 'moneyTotal');
    const scale = spec ? (d => (Math.log10(d) - Math.log10(spec.axisMin)) / (Math.log10(spec.axisMax) - Math.log10(spec.axisMin))) : null;
    const furn = '<i class="grid" style="left:25%"></i><i class="grid" style="left:50%"></i><i class="grid" style="left:75%"></i>';
    return '<span class="lbl">Fees and insurance, one stay</span>' +
      (r ? rangeTrack(r, scale, { furniture: furn }) : '') +
      '<a class="say" href="#c-' + cls(vid) + '-moneyTotal" data-jump="' + esc(vid) + '.moneyTotal">' + esc(c.short) + '</a>' +
      marks(uniqSrc([c])) + (r ? '' : STALE);
  }

  function fitStrip(vid) {
    let h = '<span class="strip">';
    D.blocks.forEach(b => {
      h += '<span class="sb">';
      b.questions.forEach(q => {
        const c = cell(vid, q.id);
        h += '<a class="m fit-' + cls(c.fit) + '" tabindex="-1" href="#c-' + cls(vid) + '-' + cls(q.id) + '" data-jump="' +
          esc(vid + '.' + q.id) + '" title="' + esc(q.label + ': ' + c.short + ' (' + FITWORD[c.fit] + ')') + '"><i></i></a>';
      });
      h += '</span>';
    });
    return h + '</span>';
  }

  function evidenceRow(vid) {
    const n = {}; Q.forEach(x => cell(vid, x.q.id).sources.forEach(s => { n[s.kind] = (n[s.kind] || 0) + 1; }));
    return '<span class="ev" role="img" aria-label="Sources cited: ' +
      esc(KORD.map(k => (n[k] || 0) + ' ' + kName(k).toLowerCase()).join(', ')) + '">' +
      KORD.map(k => '<i class="' + (n[k] ? (WEAK[k] ? 'weak' : '') : 'zero') + '">' + (n[k] || '·') + '</i>').join('') + '</span>';
  }

  (function renderOverview() {
    const sp = CH || {};
    const startNote = startWeeks != null ? 'red line: ' + esc(fmtDate(CH.startDate).replace(/ \d{4}$/, '')) + ', counting from ' + esc(fmtDate(D.meta.checked).replace(/ \d{4}$/, '')) : '';
    $('ov-cap').innerHTML = 'Bars share one scale down the page. Longest stay: 0 to ' + (sp.stay ? sp.stay.axisMax : '') + ' months, shaded for January to June, red when the stay cannot cover it, \u203a when it runs past the scale. ' +
      'Weeks to arrival: 0 to ' + (sp.arrive ? sp.arrive.axisMax : '') + (startNote ? '; ' + startNote : '') + '. ' +
      'Fees and insurance: $10 to $100,000 on a log scale; the ring adds the wages an employer must pay. ' +
      'Marks: one per question in the eight blocks of the full table, tall red for blocked, half for limited. ' +
      'Numbers: sources cited, by kind (' + esc(KORD.map(k => kLet(k) + ' ' + kName(k).toLowerCase()).join(', ')) + ').';
    let h = '<div class="ov-row ov-head" aria-hidden="true">' +
      '<div class="o-name">Option</div><div class="o-fit">Overall fit</div>' +
      '<div class="o-ch"><span class="ch-t">Longest stay, months</span><span class="ch-n">shaded: January to June</span><span class="axis">' +
        '<i style="left:0">0</i>' + (sp.stay ? '<i class="mid" style="left:' + pct(sp.stay.need / sp.stay.axisMax) + '">' + sp.stay.need + '</i><i class="end">' + sp.stay.axisMax + '+</i>' : '') +
        '</span></div>' +
      '<div class="o-ch"><span class="ch-t">Weeks from deciding to arriving</span><span class="ch-n">' + startNote + '</span><span class="axis">' +
        '<i style="left:0">0</i>' + (sp.arrive ? '<i class="mid" style="left:50%">' + (sp.arrive.axisMax / 2) + '</i><i class="end">' + sp.arrive.axisMax + '+</i>' : '') +
        '</span></div>' +
      '<div class="o-ch"><span class="ch-t">Fees and insurance for one stay</span><span class="ch-n">log scale; ring: with required wages</span><span class="axis">' +
        '<i style="left:0">$10</i><i class="mid" style="left:25%">100</i><i class="mid" style="left:50%">1K</i><i class="mid" style="left:75%">10K</i><i class="end">100K</i>' +
        '</span></div>' +
      '<div class="o-strip"><span class="ch-t">Fit on each of the ' + Q.length + ' questions</span><span class="strip strip-l">' +
        D.blocks.map(b => '<span class="sb" style="--k:' + b.questions.length + '"><a tabindex="-1" href="#b-' + cls(b.id) + '" title="' + esc(b.label) + '">' + esc(BLOCK_ABBR[b.id] || b.label) + '</a></span>').join('') +
        '</span></div>' +
      '<div class="o-ev"><span class="ch-t">Sources cited</span><span class="ev evh">' +
        KORD.map(k => '<i class="' + (WEAK[k] ? 'weak' : '') + '" title="' + esc(kName(k)) + '">' + esc(kLet(k)) + '</i>').join('') + '</span></div>' +
      '</div>';
    D.groups.forEach(g => {
      const vs = V.filter(v => v.group === g.id); if (!vs.length) return;
      h += '<div class="ov-group"><span class="g-l">' + esc(g.label) + '</span> <span class="g-b">' + esc(g.blurb) + '</span></div>';
      vs.forEach(v => {
        const verdict = cell(v.id, 'pracVerdict');
        h += '<div class="ov-row" id="o-' + cls(v.id) + '">' +
          '<div class="o-name"><b>' + esc(v.name) + '</b> <span>' + esc(v.oneLine) + '</span></div>' +
          '<div class="o-fit fitrule fit-' + cls(verdict.fit) + '"><span class="lbl">Overall fit: ' + esc(FITWORD[verdict.fit]) + '</span>' +
            '<a class="say" href="#c-' + cls(v.id) + '-pracVerdict" data-jump="' + esc(v.id) + '.pracVerdict">' + esc(verdict.short) + '</a>' + marks(uniqSrc([verdict])) + '</div>' +
          '<div class="o-ch">' + stayChart(v.id) + '</div>' +
          '<div class="o-ch">' + arriveChart(v.id) + '</div>' +
          '<div class="o-ch">' + feeChart(v.id) + '</div>' +
          '<div class="o-strip"><span class="lbl">Fit on each question</span>' + fitStrip(v.id) + '</div>' +
          '<div class="o-ev"><span class="lbl">Sources cited (' + esc(KORD.map(kLet).join(' ')) + ')</span>' + evidenceRow(v.id) + '</div>' +
          '</div>';
      });
    });
    $('ov').innerHTML = h;
  })();

  /* ---------- what holds across options ---------- */

  $('pt').innerHTML =
    '<div class="pt-row pt-head" aria-hidden="true"><div>Statement</div><div>Holds for the options in black</div><div>Exceptions</div></div>' +
    D.patterns.map(p =>
      '<div class="pt-row"><p class="pt-t">' + esc(p.text) + '</p><div class="pt-c">' + wordStrip(p.covers, 'Holds for') +
      '</div><p class="pt-x">' + (/^none\.?$/i.test(p.exceptions || '') ? '<span class="none">None.</span>' : esc(p.exceptions)) + '</p></div>'
    ).join('');

  /* ---------- FPI as a host ---------- */

  const applies = (r, sid) => r.scenario === sid || (r.scenario === 'both' && (sid === 'A' || sid === 'B'));
  (function renderHost() {
    let h = '<div class="sc3">';
    H.scenarios.forEach(s => {
      const rs = H.requirements.filter(r => applies(r, s.id));
      const n = {}; rs.forEach(r => { n[r.verdict] = (n[r.verdict] || 0) + 1; });
      const sorted = rs.slice().sort((a, b) => VERDICTS.indexOf(a.verdict) - VERDICTS.indexOf(b.verdict));
      h += '<div class="sc"><h3><span class="sc-id">' + esc(s.id) + '</span> ' + esc(s.label) + '</h3><p>' + esc(s.verdict) + '</p>' +
        '<p class="sc-n"><span class="strip">' + sorted.map(r =>
          '<a class="m fit-' + VERDICT_FIT[r.verdict] + '" tabindex="-1" href="#h-' + cls(r.id) + '" data-hjump="' + esc(r.id) + '" title="' + esc(r.label + ' (' + r.verdict + ')') + '"><i></i></a>').join('') +
        '</span> <span>' + VERDICTS.filter(x => n[x]).map(x => '<span class="nw"><b>' + n[x] + '</b> ' + (x === 'meets' ? 'met' : x === 'gap' ? (n[x] === 1 ? 'gap' : 'gaps') : x) + '</span>').join(', ') +
        ' of ' + plural(rs.length, 'requirement') + '</span></p></div>';
    });
    h += '</div>';

    h += '<p class="lede">The ' + H.requirements.length + ' requirements behind those verdicts, the open ones first. ' +
      VERDICTS.map(x => '<span class="nw"><span class="swatch fit-' + VERDICT_FIT[x] + '"></span><b>' + x + '</b></span> ' + esc(VERDICT_DEF[x])).join(' ') +
      ' Click a requirement for the quotes it rests on.</p>';

    h += '<div class="ht"><div class="hrow hhead" aria-hidden="true"><span>Requirement</span><span>Verdict</span><span>FPI today</span><span>How to close it</span><span>Rests on</span></div>';
    const scopes = ['both', 'A', 'B', 'B-visitor'];
    H.requirements.forEach(r => { if (scopes.indexOf(r.scenario) < 0) scopes.push(r.scenario); });
    scopes.forEach(sc => {
      const rs = H.requirements.filter(r => r.scenario === sc); if (!rs.length) return;
      const s = H.scenarios.find(x => x.id === sc);
      const label = sc === 'both' ? '<span class="sc-id">A and B</span> Either J-1 route' : '<span class="sc-id">' + esc(sc) + ' only</span> ' + esc(s ? s.label : '');
      h += '<h3 class="ht-g">' + label + '</h3>';
      rs.slice().sort((a, b) => VERDICTS.indexOf(a.verdict) - VERDICTS.indexOf(b.verdict)).forEach(r => {
        h += '<button type="button" class="hrow v-' + cls(r.verdict) + '" id="h-' + cls(r.id) + '" data-h="' + esc(r.id) + '" aria-expanded="false">' +
          '<span class="h-l fitrule fit-' + (VERDICT_FIT[r.verdict] || 'na') + '">' + esc(r.label) + '</span>' +
          '<span class="h-v fitrule fit-' + (VERDICT_FIT[r.verdict] || 'na') + '">' + esc(r.verdict) + '</span>' +
          '<span class="h-s">' + esc(r.fpiState) + '</span>' +
          '<span class="h-c">' + esc(r.howToClose) + '</span>' +
          '<span class="h-k">' + esc(kName(r.sourceKind)) + ' ' + marks(r.sources) + '</span>' +
          '</button>';
      });
    });
    h += '</div>';
    $('hs').innerHTML = h;
  })();

  /* ---------- every option against every question ---------- */

  const SPANS = {}; // question id -> [{start, end, ids, cells}]
  Q.forEach(x => {
    const spans = [];
    V.forEach((v, i) => {
      const c = cell(v.id, x.q.id), last = spans[spans.length - 1];
      if (last && last.cells[0].short === c.short && last.cells[0].fit === c.fit && (last.cells[0].valueId || '') === (c.valueId || '')) {
        last.end = i; last.ids.push(v.id); last.cells.push(c);
      } else spans.push({ start: i, end: i, ids: [v.id], cells: [c] });
    });
    SPANS[x.q.id] = spans;
  });
  const spanCount = Object.keys(SPANS).reduce((n, k) => n + SPANS[k].length, 0);

  $('mx-lede').innerHTML = 'Read across a row to compare the options on one question, down a column for one option’s whole profile. ' +
    'Where neighbouring options have the same answer it is printed once, under a single rule that runs across them, so the ' +
    allCells.length + ' answers take ' + spanCount + ' entries. Each row of <a href="#b-prac">Practical</a> says first what kind of answer it is and how far to trust it.';

  (function renderMatrix() {
    let h = '<div class="mx" style="--n:' + V.length + '"><div class="mx-head" aria-hidden="true"><div class="mh-c">' +
      esc(Q.length + ' questions ↓') + '<br>' + esc(V.length + ' options →') + '</div>';
    D.groups.forEach(g => {
      const vs = V.filter(v => v.group === g.id); if (!vs.length) return;
      h += '<div class="mh-g' + (groupStart[vIdx[vs[0].id]] ? ' gs' : '') + '" style="grid-column:span ' + vs.length + '">' + esc(g.label) + '</div>';
    });
    V.forEach((v, i) => { h += '<div class="mh-n' + (groupStart[i] ? ' gs' : '') + '"><a tabindex="-1" href="#o-' + cls(v.id) + '">' + esc(v.name) + '</a></div>'; });
    h += '</div>';

    D.blocks.forEach(b => {
      h += '<div class="mx-block" id="b-' + cls(b.id) + '"><h3 class="mx-bh">' + esc(b.label) + '</h3>';
      b.questions.forEach(q => {
        const set = q.valueSet && D.valueSets[q.valueSet];
        h += '<div class="mx-row' + (q.trust ? ' has-trust' : '') + '" id="q-' + cls(q.id) + '" data-q="' + esc(q.id) + '">' +
          '<div class="q"><span class="ql">' + esc(q.label) + '</span> <span class="qq">' + esc(q.question) + '</span>' +
          (set ? ' <a class="qv" tabindex="-1" href="#vs-' + cls(q.valueSet) + '"><i>a</i>–<i>' + String.fromCharCode(96 + set.values.length) + '</i> defined below</a>' : '') + '</div>';
        if (q.trust) {
          const lvl = esc(q.trust.trustLevel).replace(/\b(High|Medium|Low)\b/g, '<b>$1</b>');
          h += '<div class="trust"><span><i>Kind of answer.</i> ' + esc(q.trust.answerType) + '</span> <span><i>Measured by.</i> ' +
            esc(q.trust.proxy) + '</span> <span><i>Trust.</i> ' + lvl + '</span></div>';
        }
        h += '<div class="cells">';
        SPANS[q.id].forEach((sp, si) => {
          const c = sp.cells[0], srcs = uniqSrc(sp.cells), vl = q.valueSet && c.valueId ? vsLetter(q.valueSet, c.valueId) : null;
          const names = sp.ids.map(id => vById[id].name).join(', ');
          h += '<button type="button" class="cell fit-' + cls(c.fit) + (groupStart[sp.start] ? ' gs' : '') + '" id="c-' + cls(sp.ids[0]) + '-' + cls(q.id) + '"' +
            ' data-q="' + esc(q.id) + '" data-i="' + si + '" tabindex="-1" aria-expanded="false"' +
            ' style="grid-column:' + (sp.start + 2) + ' / span ' + sp.ids.length + '"' +
            ' aria-label="' + esc(names + '. ' + q.label + ': ' + c.short + '. Fit: ' + FITWORD[c.fit] + '. Rests on: ' + (srcSummary(srcs) || 'no source') + '.') + '">' +
            '<span class="ci"><span class="who">' + sp.ids.map(id => esc(abbr(id))).join(' · ') + '</span>' +
            (vl ? '<i class="vl" title="' + esc(vl.value.label + ': ' + vl.value.prose) + '">' + vl.letter + '</i> ' : '') +
            '<span class="tx">' + esc(c.short) + '</span>' + marks(srcs) + '</span></button>';
        });
        h += '</div></div>';
      });
      h += '</div>';
    });
    $('mx').innerHTML = h + '</div>';
  })();

  /* ---------- answer types ---------- */

  (function renderTypes() {
    const order = []; Q.forEach(x => { if (x.q.valueSet && order.indexOf(x.q.valueSet) < 0) order.push(x.q.valueSet); });
    Object.keys(D.valueSets).forEach(k => { if (order.indexOf(k) < 0) order.push(k); });
    $('vs').innerHTML = order.map(sid => {
      const set = D.valueSets[sid]; if (!set) return '';
      const qs = Q.filter(x => x.q.valueSet === sid);
      return '<div class="vset" id="vs-' + cls(sid) + '"><h3>' + esc(set.label) + '</h3>' +
        (qs.length ? '<p class="vq">' + qs.map(x => '<a href="#q-' + cls(x.q.id) + '">' + esc(x.q.question) + '</a>').join(' ') + '</p>' : '') +
        '<dl>' + set.values.map((val, i) => {
          const ids = []; qs.forEach(x => V.forEach(v => { if (cell(v.id, x.q.id).valueId === val.id && ids.indexOf(v.id) < 0) ids.push(v.id); }));
          return '<div><dt><i class="vl">' + String.fromCharCode(97 + i) + '</i> ' + esc(val.label) + '</dt><dd>' + esc(val.prose) +
            '<span class="vw">' + wordStrip(ids, 'Answer for') + '</span></dd></div>';
        }).join('') + '</dl></div>';
    }).join('');
  })();

  /* ---------- weakest evidence and all sources ---------- */

  const refLinks = refs => {
    const byQ = {}, order = [], host = [];
    refs.forEach(r => {
      if (r.h) { if (host.indexOf(r.h) < 0) host.push(r.h); return; }
      if (!byQ[r.q]) { byQ[r.q] = []; order.push(r.q); }
      byQ[r.q].push(r.v);
    });
    const parts = order.map(qid =>
      '<span class="ref"><a href="#c-' + cls(byQ[qid][0]) + '-' + cls(qid) + '" data-jump="' + esc(byQ[qid][0] + '.' + qid) + '">' +
      esc(qById[qid].q.label) + '</a> <span class="rv">' + byQ[qid].map(v => esc(abbr(v))).join(', ') + '</span></span>');
    host.forEach(id => {
      const r = H.requirements.find(x => x.id === id);
      parts.push('<span class="ref"><a href="#h-' + cls(id) + '" data-hjump="' + esc(id) + '">' + esc(r ? r.label : id) + '</a> <span class="rv">host requirement</span></span>');
    });
    return parts.join(' ');
  };

  (function renderWeak() {
    const ids = srcOrder.filter(id => WEAK[SRC[id].s.kind]).sort((a, b) => kOrd(SRC[a].s.kind) - kOrd(SRC[b].s.kind));
    $('wk').innerHTML = '<div class="wk-row wk-head" aria-hidden="true"><div>Kind</div><div>What we inferred, or could not find</div><div>Answers that rest on it</div></div>' +
      ids.map(id => {
        const e = SRC[id], s = e.s, u = safeUrl(s.url);
        return '<div class="wk-row"><div class="wk-k"><span class="sk"><i class="k-' + cls(s.kind) + '">' + esc(kLet(s.kind)) + '</i></span> ' + esc(kName(s.kind)) + '</div>' +
          '<div class="wk-n"><b>' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(s.title) + '</a>' : esc(s.title)) + '</b> ' +
          esc(s.note || s.claim || '') + (s.quote ? ' <q>' + esc(s.quote) + '</q>' : '') + '</div>' +
          '<div class="wk-r">' + refLinks(e.refs) + '</div></div>';
      }).join('');
  })();

  function sourceHtml(s, tag) {
    const u = safeUrl(s.url);
    let h = '<span class="kn k-' + cls(s.kind) + '" title="' + esc(D.sourceKinds[s.kind] || '') + '">' + esc(kName(s.kind)) + '</span> ' +
      (u ? '<a class="st" href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(s.title) + '</a>' : '<span class="st">' + esc(s.title) + '</span>') +
      (tag ? ' <span class="only">' + tag + '</span>' : '');
    if (s.quote) h += ' <q>' + esc(s.quote) + '</q>';
    if (s.note) h += ' <span class="note">' + (s.kind === 'unverified' ? 'Gap: ' : s.kind === 'reading' ? 'Our inference: ' : '') + esc(s.note) + '</span>';
    if (s.claim) h += ' <span class="claim">' + esc(s.claim) + '</span>';
    h += ' <span class="meta">checked ' + esc(fmtDate(s.checked)) +
      (s.localFile ? ' · <a href="../../' + esc(s.localFile) + '" target="_blank" rel="noopener">saved copy</a>' : '') + '</span>';
    return h;
  }

  (function renderSources() {
    $('src-lede').textContent = srcOrder.length + ' sources, grouped by kind and listed once each with the exact text quoted and the answers that cite it. Search the page to find a rule or a name.';
    $('sr').innerHTML = KORD.concat(Object.keys(kindCount).filter(k => KORD.indexOf(k) < 0)).map(k => {
      const ids = srcOrder.filter(id => SRC[id].s.kind === k).sort((a, b) => SRC[a].s.title.localeCompare(SRC[b].s.title));
      if (!ids.length) return '';
      return '<h3 class="sr-h"><span class="sk"><i class="k-' + cls(k) + '">' + esc(kLet(k)) + '</i></span> ' + esc(kName(k)) + ' <span class="n">' + ids.length + '</span> <span class="sr-d">' + esc(D.sourceKinds[k] || '') + '</span></h3><ol class="sr-l">' +
        ids.map(id => '<li id="s-' + cls(id) + '">' + sourceHtml(SRC[id].s) + ' <span class="by">Cited for ' + refLinks(SRC[id].refs) + '</span></li>').join('') + '</ol>';
    }).join('');
  })();

  /* ---------- the detail band ---------- */

  let open = null;   // { owner: button, band: element }
  let current = null; // the comparison answer that holds the tab stop
  let curCol = 0;

  function bandSources(cells, ids) {
    // union of sources; tag any source that only some of the merged options cite
    const who = {}, list = [];
    cells.forEach((c, i) => c.sources.forEach(s => {
      if (!who[s.id]) { who[s.id] = []; list.push(s); }
      who[s.id].push(ids ? ids[i] : null);
    }));
    return '<ol class="b-src">' + sortSrc(list).map(s => {
      const tag = ids && who[s.id].length < ids.length ? who[s.id].map(v => esc(abbr(v))).join(', ') + ' only' : '';
      return '<li>' + sourceHtml(s, tag) + '</li>';
    }).join('') + '</ol>';
  }

  function cellBandHtml(qid, sp) {
    const x = qById[qid], q = x.q, c0 = sp.cells[0];
    const groups = []; // options whose detail is word-for-word the same are shown together
    sp.cells.forEach((c, i) => {
      const g = groups.find(g => g.detail === c.detail);
      if (g) g.ids.push(sp.ids[i]); else groups.push({ detail: c.detail, ids: [sp.ids[i]] });
    });
    const vl = q.valueSet && c0.valueId ? vsLetter(q.valueSet, c0.valueId) : null;
    return '<div class="b-main"><p class="b-h"><b>' + sp.ids.map(id => esc(vById[id].name)).join(', ') + '</b></p>' +
      '<p class="b-q">' + esc(x.block.label) + ' · ' + esc(q.label) + '. ' + esc(q.question) + '</p>' +
      '<p class="b-short">' + esc(c0.short) + '</p>' +
      groups.map(g => '<p class="b-d">' + (groups.length > 1 ? '<span class="only">' + g.ids.map(id => esc(abbr(id))).join(', ') + '</span> ' : '') + esc(g.detail) + '</p>').join('') +
      (vl ? '<p class="b-v"><i class="vl">' + vl.letter + '</i> <b>' + esc(vl.value.label) + '.</b> ' + esc(vl.value.prose) +
        ' <a href="#vs-' + cls(q.valueSet) + '">All answer types for this question</a></p>' : '') +
      '<p class="b-f"><span class="swatch fit-' + cls(c0.fit) + '"></span><b>' + esc(FITWORD[c0.fit]) + '</b> ' + esc(D.meta.fitScale[c0.fit] || '') + '</p>' +
      '</div>' + bandSources(sp.cells, sp.ids) +
      '<button type="button" class="b-x" aria-label="Close detail" title="Close (Esc)">×</button>';
  }

  function hostBandHtml(r) {
    return '<div class="b-main"><p class="b-h"><b>' + esc(r.label) + '</b></p>' +
      '<p class="b-q">Basis: ' + esc(kName(r.sourceKind)) + '. ' + esc(D.sourceKinds[r.sourceKind] || '') + '</p>' +
      '<p class="b-f"><span class="swatch fit-' + (VERDICT_FIT[r.verdict] || 'na') + '"></span><b>' + esc(r.verdict) + '</b> ' + esc(VERDICT_DEF[r.verdict] || '') + '</p></div>' +
      bandSources([r], null) +
      '<button type="button" class="b-x" aria-label="Close detail" title="Close (Esc)">×</button>';
  }

  function stickyOffset() {
    let off = $('nav').getBoundingClientRect().height;
    const head = document.querySelector('.mx-head');
    if (head && getComputedStyle(head).position === 'sticky') off += head.getBoundingClientRect().height;
    return off + 8;
  }
  function reveal(top, bottom, inMatrix) {
    const off = inMatrix ? stickyOffset() : $('nav').getBoundingClientRect().height + 8;
    const t = top.getBoundingClientRect().top, b = bottom.getBoundingClientRect().bottom;
    if (t < off) window.scrollBy(0, t - off);
    else if (b > window.innerHeight - 8) window.scrollBy(0, Math.min(b - window.innerHeight + 8, t - off));
  }

  function closeBand(refocus) {
    if (!open) return;
    open.band.remove();
    open.owner.setAttribute('aria-expanded', 'false');
    open.owner.classList.remove('open');
    const owner = open.owner; open = null;
    if (refocus) owner.focus({ preventScroll: true });
  }
  function setHash(id) { try { history.replaceState(null, '', '#' + id); } catch (e) { /* file:// in some browsers */ } }

  function setCurrent(btn) {
    if (current) current.tabIndex = -1;
    current = btn; btn.tabIndex = 0;
  }
  function openCell(btn) {
    closeBand(false);
    const qid = btn.dataset.q, sp = SPANS[qid][+btn.dataset.i], row = btn.closest('.mx-row');
    const band = document.createElement('div');
    band.className = 'band'; band.setAttribute('role', 'region'); band.setAttribute('aria-label', 'Detail and sources');
    band.innerHTML = cellBandHtml(qid, sp);
    row.appendChild(band);
    btn.setAttribute('aria-expanded', 'true'); btn.classList.add('open');
    open = { owner: btn, band: band };
    setCurrent(btn);
    setHash(btn.id);
    reveal(btn, band, true);
  }
  function openHost(btn) {
    closeBand(false);
    const r = H.requirements.find(x => x.id === btn.dataset.h); if (!r) return;
    const band = document.createElement('div');
    band.className = 'band'; band.setAttribute('role', 'region'); band.setAttribute('aria-label', 'Sources for this requirement');
    band.innerHTML = hostBandHtml(r);
    btn.insertAdjacentElement('afterend', band);
    btn.setAttribute('aria-expanded', 'true'); btn.classList.add('open');
    open = { owner: btn, band: band };
    setHash(btn.id);
    reveal(btn, band, false);
  }
  function toggle(btn) {
    if (open && open.owner === btn) { closeBand(true); return; }
    if (btn.classList.contains('cell')) { curCol = SPANS[btn.dataset.q][+btn.dataset.i].start; openCell(btn); }
    else openHost(btn);
  }

  /* Any answer can be reached by option and question, including ones merged into a wider entry. */
  function cellButton(vid, qid) {
    const spans = SPANS[qid]; if (!spans || vIdx[vid] == null) return null;
    const si = spans.findIndex(sp => sp.ids.indexOf(vid) >= 0);
    return si < 0 ? null : document.querySelector('.mx-row[data-q="' + qid + '"] .cell[data-i="' + si + '"]');
  }
  function jumpTo(vid, qid) {
    const btn = cellButton(vid, qid); if (!btn) return;
    curCol = vIdx[vid];
    openCell(btn);
    btn.focus({ preventScroll: true });
  }
  function jumpHost(id) {
    const btn = $('h-' + cls(id)); if (!btn) return;
    openHost(btn);
    btn.focus({ preventScroll: true });
  }

  const cellList = Array.prototype.slice.call(document.querySelectorAll('.mx .cell'));
  if (cellList.length) setCurrent(cellList[0]);

  function moveCell(from, key) {
    const qi = Q.findIndex(x => x.q.id === from.dataset.q), spans = SPANS[from.dataset.q], si = +from.dataset.i;
    let tq = qi, tsi = si;
    if (key === 'ArrowLeft') { if (si === 0) return; tsi = si - 1; curCol = spans[tsi].start; }
    else if (key === 'ArrowRight') { if (si === spans.length - 1) return; tsi = si + 1; curCol = spans[tsi].start; }
    else {
      tq = qi + (key === 'ArrowUp' ? -1 : 1);
      if (tq < 0 || tq >= Q.length) return;
      if (curCol < spans[si].start || curCol > spans[si].end) curCol = spans[si].start;
      tsi = SPANS[Q[tq].q.id].findIndex(sp => sp.start <= curCol && curCol <= sp.end);
    }
    const target = document.querySelector('.mx-row[data-q="' + Q[tq].q.id + '"] .cell[data-i="' + tsi + '"]');
    if (!target) return;
    if (open && open.owner.classList.contains('cell')) openCell(target);
    else { setCurrent(target); reveal(target, target, true); }
    target.focus({ preventScroll: true });
  }
  function moveHost(from, key) {
    const rows = Array.prototype.slice.call(document.querySelectorAll('.ht button.hrow'));
    const t = rows[rows.indexOf(from) + (key === 'ArrowUp' ? -1 : 1)];
    if (!t) return;
    if (open && open.owner.classList.contains('hrow')) openHost(t); else reveal(t, t, false);
    t.focus({ preventScroll: true });
  }

  document.addEventListener('click', e => {
    const t = e.target.closest ? e.target : e.target.parentElement;
    if (!t) return;
    if (t.closest('.b-x')) { closeBand(true); return; }
    if (t.closest('.band')) return; // links and text inside the open detail behave normally
    const j = t.closest('[data-jump]');
    if (j) { e.preventDefault(); const p = j.dataset.jump.split('.'); jumpTo(p[0], p[1]); return; }
    const hj = t.closest('[data-hjump]');
    if (hj) { e.preventDefault(); jumpHost(hj.dataset.hjump); return; }
    const btn = t.closest('button.cell, button.hrow');
    if (btn) toggle(btn);
  });

  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') { if (open) { e.preventDefault(); closeBand(true); } return; }
    const t = e.target;
    if (!t || !t.classList) return;
    if (/^Arrow(Up|Down|Left|Right)$/.test(e.key)) {
      if (t.classList.contains('cell')) { e.preventDefault(); moveCell(t, e.key); }
      else if (t.classList.contains('hrow') && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); moveHost(t, e.key); }
    }
  });
  document.addEventListener('focusin', e => {
    if (e.target.classList && e.target.classList.contains('cell') && e.target !== current) setCurrent(e.target);
  });

  /* Sticky column heads need their own height as the scroll margin for the block anchors. */
  function measure() {
    const head = document.querySelector('.mx-head'), nav = $('nav');
    document.documentElement.style.setProperty('--nav-h', nav.getBoundingClientRect().height + 'px');
    document.documentElement.style.setProperty('--head-h',
      (head && getComputedStyle(head).position === 'sticky' ? head.getBoundingClientRect().height : 0) + 'px');
  }
  measure();
  window.addEventListener('resize', measure);

  /* A link straight to one answer or one host requirement opens it. */
  function fromHash() {
    const m = /^#c-([A-Za-z0-9_]+)-([A-Za-z0-9_]+)$/.exec(location.hash);
    if (m) { jumpTo(m[1], m[2]); return; }
    const hm = /^#h-([A-Za-z0-9_-]+)$/.exec(location.hash);
    if (hm && document.querySelector('button#h-' + hm[1])) jumpHost(hm[1]);
  }
  fromHash();
  window.addEventListener('hashchange', fromHash);
})();
