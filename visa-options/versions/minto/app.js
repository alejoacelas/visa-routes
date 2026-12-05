/* Renders the pyramid in content.js on top of the facts in ../../data/data.js. */
(function () {
  'use strict';

  var V = window.VISA_DATA, H = window.HOST_DATA, C = window.MINTO;
  var main = document.getElementById('main');

  if (!V || !H || !C) {
    var err = document.createElement('p');
    err.className = 'loaderr';
    err.textContent = 'Could not load ' +
      (!V || !H ? 'the visa data (../../data/data.js)' : 'the argument (content.js)') +
      '. Open this page from its place inside the visa-options folder.';
    main.appendChild(err);
    return;
  }

  /* ---------- DOM helper: all data text goes in as text nodes ---------- */

  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') e.className = v;
        else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v === true ? '' : v);
      });
    }
    add(e, kids);
    return e;
  }
  function add(e, kids) {
    if (kids === null || kids === undefined || kids === false) return;
    if (Array.isArray(kids)) { kids.forEach(function (k) { add(e, k); }); return; }
    e.appendChild(typeof kids === 'object' ? kids : document.createTextNode(String(kids)));
  }
  function safeUrl(u) { return /^(https?|file):\/\//i.test(u || '') ? u : null; }
  function hostOf(u) {
    if (/^file:/i.test(u || '')) return 'file on this computer';
    var m = /^https?:\/\/([^\/]+)/i.exec(u || '');
    return m ? m[1].replace(/^www\./, '') : '';
  }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1] : (iso || '');
  }

  /* ---------- indexes over the data ---------- */

  var visas = V.visas, visaById = {}, groupById = {}, qList = [], qById = {}, blockOfQ = {};
  visas.forEach(function (v) { visaById[v.id] = v; });
  V.groups.forEach(function (g) { groupById[g.id] = g; });
  V.blocks.forEach(function (b) {
    b.questions.forEach(function (q) { qList.push(q); qById[q.id] = q; blockOfQ[q.id] = b; });
  });
  var reqById = {}, scenById = {};
  H.requirements.forEach(function (r) { reqById[r.id] = r; });
  H.scenarios.forEach(function (s) { scenById[s.id] = s; });
  var KINDS = Object.keys(V.sourceKinds);

  function reqsOfScenario(id) {
    return H.requirements.filter(function (r) {
      return r.scenario === id || (r.scenario === 'both' && (id === 'A' || id === 'B'));
    });
  }

  /* ---------- references from the argument to the data ---------- */

  function expand(refs) {
    var out = [];
    (refs || []).forEach(function (r) {
      if (r.slice(0, 2) === '*.') visas.forEach(function (v) { out.push(v.id + r.slice(1)); });
      else out.push(r);
    });
    return out;
  }

  function resolve(ref) {
    var i, rest;
    if (ref.indexOf('scenario:') === 0) {
      rest = ref.slice(9);
      return scenById[rest] ? { type: 'scenario', ref: ref, scen: scenById[rest] } : null;
    }
    if (ref.indexOf('host:') === 0) {
      rest = ref.slice(5);
      return reqById[rest] ? { type: 'req', ref: ref, req: reqById[rest] } : null;
    }
    if (ref.indexOf('trust:') === 0) {
      rest = ref.slice(6);
      return qById[rest] && qById[rest].trust ? { type: 'trust', ref: ref, q: qById[rest] } : null;
    }
    if (ref.indexOf('pattern#') === 0) {
      i = Number(ref.slice(8));
      return V.patterns[i] ? { type: 'pattern', ref: ref, index: i, pattern: V.patterns[i] } : null;
    }
    if (ref.indexOf('pattern:') === 0) {
      rest = ref.slice(8);
      for (i = 0; i < V.patterns.length; i++) {
        if (V.patterns[i].text.indexOf(rest) === 0) {
          return { type: 'pattern', ref: 'pattern#' + i, index: i, pattern: V.patterns[i] };
        }
      }
      return null;
    }
    var dot = ref.indexOf('.');
    if (dot > 0 && V.cells[ref]) {
      var vid = ref.slice(0, dot), qid = ref.slice(dot + 1);
      if (visaById[vid] && qById[qid]) {
        return { type: 'cell', ref: ref, visa: visaById[vid], q: qById[qid], block: blockOfQ[qid], cell: V.cells[ref] };
      }
    }
    return null;
  }

  function sourcesOf(res) {
    if (res.type === 'cell') return res.cell.sources || [];
    if (res.type === 'req') return res.req.sources || [];
    return [];
  }

  /* Which claims cite each piece of evidence, and which refs are broken. */
  var usedBy = {}, missing = [];
  function register(refs, num, id, text) {
    expand(refs).forEach(function (r) {
      var res = resolve(r);
      if (!res) { missing.push({ ref: r, where: num }); return; }
      var list = usedBy[res.ref] = usedBy[res.ref] || [];
      if (!list.some(function (u) { return u.id === id; })) list.push({ num: num, id: id, text: text });
    });
  }
  C.answer.routes.forEach(function (r) { register(r.refs, 'Answer', 'answer', C.answer.headline); });
  C.steps.forEach(function (s, i) { register(s.refs, 'Step ' + (i + 1), 'steps', s.text); });
  C.points.forEach(function (p, pi) {
    register(p.refs, String(pi + 1), p.id, p.claim);
    p.claims.forEach(function (c, ci) {
      c.num = (pi + 1) + '.' + (ci + 1);
      c.id = 'c' + (pi + 1) + '-' + (ci + 1);
      register(c.refs, c.num, c.id, c.text);
    });
  });

  function tally(refs) {
    var seen = {}, counts = {};
    expand(refs).forEach(function (r) {
      var res = resolve(r);
      if (!res) return;
      sourcesOf(res).forEach(function (s) {
        if (seen[s.id]) return;
        seen[s.id] = true;
        counts[s.kind] = (counts[s.kind] || 0) + 1;
      });
    });
    return counts;
  }
  function allRefsOfPoint(p) {
    var refs = (p.refs || []).slice();
    p.claims.forEach(function (c) { refs = refs.concat(c.refs || []); });
    return refs;
  }

  /* ---------- small visual pieces ---------- */

  function kindChip(kind, n, mini) {
    return h('span', { class: 'kind kind-' + kind + (mini ? ' mini' : ''), title: V.sourceKinds[kind] || '' },
      [C.kindLabels[kind] || kind, n ? h('span', { class: 'kn' }, ' ' + n) : null]);
  }
  function kindsOf(sources) {
    var have = {};
    sources.forEach(function (s) { have[s.kind] = true; });
    return KINDS.filter(function (k) { return have[k]; });
  }
  function kindsMini(sources) {
    return h('span', { class: 'kinds' }, kindsOf(sources).map(function (k) { return kindChip(k, 0, true); }));
  }
  function tallyEl(refs) {
    var counts = tally(refs);
    var ks = KINDS.filter(function (k) { return counts[k]; });
    if (!ks.length) return null;
    return h('span', { class: 'tally' }, [
      h('span', { class: 'tally-lbl' }, 'Rests on'),
      ks.map(function (k) { return kindChip(k, counts[k]); })
    ]);
  }
  function fitChip(fit) {
    return h('span', { class: 'fit fit-' + fit, title: V.meta.fitScale[fit] || '' }, C.fitLabels[fit] || fit);
  }
  function verdictChip(v, n) {
    return h('span', { class: 'vd vd-' + v, title: C.verdictDefs[v] || '' },
      [C.verdictLabels[v] || v, n !== undefined ? h('span', { class: 'kn' }, ' ' + n) : null]);
  }
  function verdictCounts(reqs) {
    var c = { meets: 0, gap: 0, unknown: 0 };
    reqs.forEach(function (r) { c[r.verdict] = (c[r.verdict] || 0) + 1; });
    return c;
  }
  function verdictTally(reqs) {
    var c = verdictCounts(reqs);
    return h('span', { class: 'tally' }, ['meets', 'gap', 'unknown'].map(function (k) { return verdictChip(k, c[k]); }));
  }

  /* One line of evidence. Opens the sources panel. */
  function evRow(ref) {
    var res = resolve(ref);
    if (!res) {
      return h('li', { class: 'ev-missing' }, 'Missing reference "' + ref + '": the data no longer has this item. Re-check the claim above.');
    }
    var what, ans, meta;
    if (res.type === 'cell') {
      what = [h('strong', null, res.visa.name), h('span', { class: 'ev-q' }, res.q.label)];
      ans = res.cell.short;
      meta = [fitChip(res.cell.fit), kindsMini(res.cell.sources),
        res.q.trust ? h('span', { class: 'ev-note' }, 'practical estimate') : null];
    } else if (res.type === 'req') {
      what = [h('strong', null, 'FPI as host'), h('span', { class: 'ev-q' }, res.req.label)];
      ans = 'FPI today: ' + res.req.fpiState;
      meta = [verdictChip(res.req.verdict), kindsMini(res.req.sources)];
    } else if (res.type === 'scenario') {
      what = [h('strong', null, 'Hosting scenario'), h('span', { class: 'ev-q' }, res.scen.label)];
      ans = res.scen.verdict;
      meta = [verdictTally(reqsOfScenario(res.scen.id))];
    } else {
      what = [h('strong', null, 'Pattern across options'),
        h('span', { class: 'ev-q' }, 'Stated for ' + res.pattern.covers.length + ' of ' + visas.length)];
      ans = res.pattern.text;
      meta = [h('span', { class: 'ev-note' }, /^none\.?$/i.test(res.pattern.exceptions) ? 'no exceptions' : 'has exceptions')];
    }
    return h('li', null, h('button', { type: 'button', class: 'evrow', 'data-ref': res.ref, 'data-node': 'row' }, [
      h('span', { class: 'ev-what' }, what),
      h('span', { class: 'ev-ans' }, ans),
      h('span', { class: 'ev-meta' }, meta)
    ]));
  }

  function setOpen(toggle, open) {
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.getElementById(toggle.getAttribute('aria-controls')).hidden = !open;
    toggle.querySelector('.tg-lbl').textContent = (open ? 'Hide ' : 'Show ') + toggle.getAttribute('data-label');
  }

  function evidenceBlock(refs, idBase, label, rowsOverride) {
    var list = rowsOverride || expand(refs);
    var boxId = idBase + '-ev';
    var lbl = label + ' (' + list.length + ')';
    var toggle = h('button', {
      type: 'button', class: 'toggle', 'aria-expanded': 'false', 'aria-controls': boxId,
      'data-node': 'toggle', 'data-label': lbl,
      onclick: function () { setOpen(toggle, toggle.getAttribute('aria-expanded') !== 'true'); }
    }, [h('span', { class: 'chev', 'aria-hidden': 'true' }), h('span', { class: 'tg-lbl' }, 'Show ' + lbl)]);
    return h('div', { class: 'evwrap' }, [
      h('div', { class: 'evbar' }, [toggle, tallyEl(list)]),
      h('div', { class: 'evbox', id: boxId, hidden: true }, h('ul', { class: 'ev' }, list.map(evRow)))
    ]);
  }

  /* ---------- the answer ---------- */

  function renderAnswer() {
    var a = C.answer;
    return h('section', { id: 'answer', class: 'answer', 'data-spy': 'answer' }, [
      h('p', { class: 'eyebrow' }, 'The question'),
      h('p', { class: 'question' }, C.question),
      h('p', { class: 'eyebrow' }, 'The answer'),
      h('h1', null, a.headline),
      h('ul', { class: 'routes' }, a.routes.map(function (r) {
        return h('li', null, [h('strong', null, r.name), ' ', r.text]);
      })),
      h('div', { class: 'answer-foot' }, [
        h('div', { id: 'steps', class: 'steps' }, [
          h('h2', { class: 'h-small' }, C.stepsTitle),
          h('ol', null, C.steps.map(function (s) {
            return h('li', null, [s.text, ' ', h('a', { href: '#' + s.to, class: 'why' }, 'Why')]);
          }))
        ]),
        h('div', { class: 'basis' }, [
          h('h2', { class: 'h-small' }, 'What this answers, and how sure it is'),
          h('p', null, V.meta.scenarioDetail),
          h('p', null, [a.confidence, ' ', h('a', { href: '#kinds' }, 'How trust is shown')]),
          h('p', { class: 'muted' }, V.meta.disclaimer)
        ])
      ])
    ]);
  }

  function renderKeyLine() {
    return h('section', { class: 'keyline', 'aria-labelledby': 'keyline-h' }, [
      h('h2', { id: 'keyline-h', class: 'h-small' }, 'Why: the ' + C.points.length + ' points the answer rests on'),
      h('ol', { class: 'kl' }, C.points.map(function (p, i) {
        return h('li', null, h('a', { href: '#' + p.id, class: 'kl-card' }, [
          h('span', { class: 'kl-name' }, [h('span', { class: 'kl-num' }, String(i + 1)), p.name]),
          h('span', { class: 'kl-claim' }, p.claim),
          h('span', { class: 'kl-go' }, p.claims.length + ' supporting claims')
        ]));
      }))
    ]);
  }

  /* ---------- the four points ---------- */

  function claimCovering(point, ref) {
    for (var i = 0; i < point.claims.length; i++) {
      if (expand(point.claims[i].refs).indexOf(ref) !== -1) return point.claims[i];
    }
    return null;
  }

  function verdictOverview(point) {
    return h('div', { class: 'overview' }, [
      h('h3', { class: 'h-small' }, 'Overall fit of each of the ' + visas.length + ' options'),
      h('p', { class: 'muted' }, ['Taken from the last row of the ', h('a', { href: '#table' }, 'comparison table'),
        '. No option is rated "' + C.fitLabels.good + '" for the stay as FPI describes it.']),
      h('ul', { class: 'vlist' }, visas.map(function (v) {
        var ref = v.id + '.pracVerdict', cell = V.cells[ref];
        if (!cell) return h('li', { class: 'ev-missing' }, 'No overall-fit cell for ' + v.name);
        var cov = claimCovering(point, ref);
        return h('li', null, h('button', { type: 'button', class: 'vrow', 'data-ref': ref, 'data-node': 'row' }, [
          h('span', { class: 'v-name' }, [h('strong', null, v.name), h('span', { class: 'ev-q' }, groupById[v.group].label)]),
          h('span', { class: 'v-short' }, cell.short),
          h('span', { class: 'v-meta' }, [fitChip(cell.fit), cov ? h('span', { class: 'ev-note' }, 'claim ' + cov.num) : null])
        ]));
      }))
    ]);
  }

  function scenarioOverview() {
    var order = ['B-visitor', 'A', 'B'];
    return h('div', { class: 'overview' }, [
      h('h3', { class: 'h-small' }, 'The three ways FPI could host, with the verdict on each'),
      h('ul', { class: 'scen' }, order.map(function (id) {
        var s = scenById[id];
        if (!s) return h('li', { class: 'ev-missing' }, 'Missing scenario ' + id);
        return h('li', null, [
          h('h4', null, s.label),
          h('p', null, s.verdict),
          h('p', { class: 'scen-t' }, [h('span', { class: 'tally-lbl' }, 'Requirements'), verdictTally(reqsOfScenario(id))])
        ]);
      }))
    ]);
  }

  function renderPoint(p, i) {
    return h('section', { id: p.id, class: 'point', 'data-spy': p.id, 'aria-labelledby': p.id + '-h' }, [
      h('p', { class: 'eyebrow' }, 'Point ' + (i + 1) + ' of ' + C.points.length + ' · ' + p.name +
        (p.isHostSection ? ' · How suitable FPI is as a host' : '')),
      h('h2', { id: p.id + '-h', class: 'point-claim' }, p.claim),
      evidenceBlock(p.refs, p.id, 'evidence for the point as a whole'),
      i === 0 ? verdictOverview(p) : null,
      p.isHostSection ? scenarioOverview() : null,
      h('ol', { class: 'claims' }, p.claims.map(function (c) {
        return h('li', { id: c.id, class: 'claim' }, [
          h('p', { class: 'claim-text' }, [h('span', { class: 'num' }, c.num), c.text]),
          c.body ? h('p', { class: 'claim-body' }, c.body) : null,
          evidenceBlock(c.refs, c.id, 'evidence')
        ]);
      }))
    ]);
  }

  /* ---------- evidence layer ---------- */

  function renderLegend() {
    var total = 0, per = {};
    function count(s) { per[s.kind] = (per[s.kind] || 0) + 1; total++; }
    Object.keys(V.cells).forEach(function (k) { V.cells[k].sources.forEach(count); });
    H.requirements.forEach(function (r) { r.sources.forEach(count); });
    return h('section', { id: 'kinds', class: 'ev-sec' }, [
      h('h3', null, 'How trust is shown'),
      h('p', null, 'Every fact carries the kind of source it comes from. The kinds run from binding text down to gaps. ' +
        'The count is how many of the ' + total + ' citations in the data are of that kind.'),
      h('dl', { class: 'legend' }, KINDS.map(function (k) {
        return [h('dt', null, [kindChip(k), h('span', { class: 'muted' }, ' ' + (per[k] || 0))]), h('dd', null, V.sourceKinds[k])];
      })),
      h('p', null, 'Each cell of the comparison table is rated for this situation: ' + V.meta.scenario + '.'),
      h('dl', { class: 'legend' }, Object.keys(V.meta.fitScale).map(function (k) {
        return [h('dt', null, fitChip(k)), h('dd', null, V.meta.fitScale[k])];
      })),
      h('p', null, 'Each thing asked of FPI as a host is rated against FPI as it is today.'),
      h('dl', { class: 'legend' }, Object.keys(C.verdictDefs).map(function (k) {
        return [h('dt', null, verdictChip(k)), h('dd', null, C.verdictDefs[k])];
      }))
    ]);
  }

  var currentCols = C.columnSets[0];
  function visasOfSet(set) {
    if (set.visas) return visas.filter(function (v) { return set.visas.indexOf(v.id) !== -1; });
    if (set.groups) return visas.filter(function (v) { return set.groups.indexOf(v.group) !== -1; });
    return visas;
  }

  function buildMatrix() {
    var cols = visasOfSet(currentCols);
    var head = h('tr', null, [h('th', { class: 'corner', scope: 'col' }, 'Question')].concat(cols.map(function (v, ci) {
      var first = ci === 0 || cols[ci - 1].group !== v.group;
      return h('th', { scope: 'col', class: first ? 'gstart' : '', title: v.oneLine }, [
        h('span', { class: 'grp' }, groupById[v.group].label), h('span', { class: 'vn' }, v.name)
      ]);
    })));
    var body = [], r = 0;
    V.blocks.forEach(function (b) {
      body.push(h('tr', { class: 'blockrow', id: 'block-' + b.id },
        h('th', { colspan: cols.length + 1, scope: 'colgroup' }, h('span', { class: 'blocklabel' }, b.label))));
      b.questions.forEach(function (q) {
        var rowIdx = r++;
        var headKids = [h('span', { class: 'rh-label' }, q.label), h('span', { class: 'rh-q' }, q.question)];
        if (q.valueSet && V.valueSets[q.valueSet]) {
          headKids.push(h('a', { class: 'rh-link', href: '#type-' + q.valueSet }, 'Answer types defined'));
        }
        if (q.trust) {
          headKids.push(h('button', { type: 'button', class: 'rh-trust', 'data-ref': 'trust:' + q.id },
            [h('strong', null, 'Trust: '), q.trust.trustLevel]));
        }
        var tds = cols.map(function (v, ci) {
          var ref = v.id + '.' + q.id, cell = V.cells[ref];
          var first = ci === 0 || cols[ci - 1].group !== v.group;
          if (!cell) return h('td', { class: 'ev-missing' }, 'No data');
          return h('td', { class: 'fitbg-' + cell.fit + (first ? ' gstart' : '') },
            h('button', {
              type: 'button', class: 'cell', 'data-ref': ref, 'data-r': rowIdx, 'data-c': ci,
              'aria-label': v.name + ', ' + q.label + ': ' + cell.short + '. ' + (C.fitLabels[cell.fit] || cell.fit) + '.'
            }, [
              h('span', { class: 'c-short' }, cell.short),
              h('span', { class: 'c-meta' }, [
                h('span', { class: 'fitword fitword-' + cell.fit }, C.fitLabels[cell.fit] || cell.fit),
                kindsMini(cell.sources)
              ])
            ]));
        });
        body.push(h('tr', null, [h('th', { scope: 'row', class: 'rowhead' }, headKids)].concat(tds)));
      });
    });
    return h('table', { class: 'matrix' }, [h('thead', null, head), h('tbody', null, body)]);
  }

  function renderMatrixSection() {
    var wrap = h('div', { class: 'matrix-wrap', id: 'matrix-wrap', tabindex: '0', role: 'region', 'aria-label': 'Comparison table' });
    function redraw() {
      var top = wrap.scrollTop;
      wrap.textContent = '';
      wrap.appendChild(buildMatrix());
      wrap.scrollTop = top;
      wrap.scrollLeft = 0;
    }
    var colBtns = C.columnSets.map(function (set) {
      var b = h('button', {
        type: 'button', class: 'seg', 'aria-pressed': set === currentCols ? 'true' : 'false',
        onclick: function () {
          currentCols = set;
          colBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          closePanel(false);
          redraw();
        }
      }, set.label);
      return b;
    });
    var blockBtns = V.blocks.map(function (b) {
      return h('button', {
        type: 'button', class: 'chipbtn',
        onclick: function () {
          var row = document.getElementById('block-' + b.id);
          var headH = wrap.querySelector('thead').offsetHeight;
          wrap.scrollTop += row.getBoundingClientRect().top - wrap.getBoundingClientRect().top - headH;
        }
      }, b.label);
    });
    redraw();
    var nCells = Object.keys(V.cells).length;
    return h('section', { id: 'table', class: 'ev-sec wide' }, [
      h('h3', null, 'Comparison table: ' + visas.length + ' options by ' + qList.length + ' questions'),
      h('p', null, 'All ' + nCells + ' cells. Select a cell to read its detail, exact quotes and links. ' +
        'Arrow keys move between cells once one has focus.'),
      h('div', { class: 'controls' }, [
        h('div', { class: 'ctl', role: 'group', 'aria-label': 'Options shown as columns' }, [h('span', { class: 'ctl-lbl' }, 'Columns')].concat(colBtns)),
        h('div', { class: 'ctl', role: 'group', 'aria-label': 'Jump to a block of questions' }, [h('span', { class: 'ctl-lbl' }, 'Jump to')].concat(blockBtns))
      ]),
      wrap
    ]);
  }

  function renderHostTable() {
    var order = ['B-visitor', 'both', 'A', 'B'];
    var rows = [];
    order.forEach(function (sc) {
      var reqs = H.requirements.filter(function (r) { return r.scenario === sc; });
      if (!reqs.length) return;
      rows.push(h('tr', { class: 'blockrow' }, h('th', { colspan: 5, scope: 'colgroup' },
        [h('span', { class: 'blocklabel' }, C.scenarioApplies[sc] || sc), ' ', verdictTally(reqs)])));
      reqs.forEach(function (r) {
        rows.push(h('tr', null, [
          h('th', { scope: 'row', 'data-l': 'Requirement' },
            h('button', { type: 'button', class: 'reqbtn', 'data-ref': 'host:' + r.id, 'data-node': 'row' }, r.label)),
          h('td', { 'data-l': 'FPI today' }, r.fpiState),
          h('td', { 'data-l': 'Verdict' }, verdictChip(r.verdict)),
          h('td', { 'data-l': 'How to close it' }, r.howToClose),
          h('td', { 'data-l': 'Rests on' }, kindsMini(r.sources))
        ]));
      });
    });
    var others = H.requirements.filter(function (r) { return order.indexOf(r.scenario) === -1; });
    return h('section', { id: 'host-reqs', class: 'ev-sec wide' }, [
      h('h3', null, 'What is asked of FPI as a host: ' + H.requirements.length + ' requirements'),
      h('p', null, 'Select a requirement to read the quotes behind it.'),
      others.length ? h('p', { class: 'ev-missing' }, others.length + ' requirements have a scenario this page does not know and are not shown.') : null,
      h('div', { class: 'tablewrap' }, h('table', { class: 'hosttable' }, [
        h('thead', null, h('tr', null, ['Requirement', 'FPI today', 'Verdict', 'How to close it', 'Rests on'].map(function (t) {
          return h('th', { scope: 'col' }, t);
        }))),
        h('tbody', null, rows)
      ]))
    ]);
  }

  function renderTypes() {
    var secs = Object.keys(V.valueSets).map(function (key) {
      var set = V.valueSets[key];
      var qs = qList.filter(function (q) { return q.valueSet === key; });
      return h('div', { class: 'typeset', id: 'type-' + key }, [
        h('h4', null, set.label),
        qs.length ? h('p', { class: 'muted' }, qs.map(function (q) { return q.question; }).join(' ')) : null,
        h('dl', null, set.values.map(function (val) {
          var users = [];
          qs.forEach(function (q) {
            visas.forEach(function (v) {
              var c = V.cells[v.id + '.' + q.id];
              if (c && c.valueId === val.id) users.push(v.name);
            });
          });
          return [
            h('dt', null, val.label),
            h('dd', null, [val.prose, h('span', { class: 'usedby' }, users.length ? 'Applies to: ' + users.join(', ') + '.' : 'No option has this answer.')])
          ];
        }))
      ]);
    });
    return h('section', { id: 'types', class: 'ev-sec' }, [
      h('h3', null, 'Answer types, each defined once'),
      h('p', null, Object.keys(V.valueSets).length + ' questions have a small set of possible answers shared across options. ' +
        'Cells in those rows point here.'),
      h('div', { class: 'typegrid' }, secs)
    ]);
  }

  function citedLinks(ref) {
    var list = usedBy[ref] || [];
    if (!list.length) return null;
    return h('span', { class: 'cited' }, ['Cited by ', list.map(function (u, i) {
      return [i ? ', ' : '', h('a', { href: '#' + u.id, class: 'jump' }, u.num)];
    })]);
  }

  function renderPatterns() {
    return h('section', { id: 'patterns', class: 'ev-sec' }, [
      h('h3', null, 'Patterns that hold across options'),
      h('ol', { class: 'patterns' }, V.patterns.map(function (p, i) {
        return h('li', { id: 'pattern-' + i }, [
          h('p', { class: 'pat-text' }, p.text),
          h('p', { class: 'muted' }, 'Stated for: ' + p.covers.map(function (id) { return visaById[id] ? visaById[id].name : id; }).join(', ') + '.'),
          h('p', { class: 'muted' }, 'Exceptions: ' + p.exceptions),
          h('p', { class: 'muted' }, citedLinks('pattern#' + i))
        ]);
      }))
    ]);
  }

  function renderWeak() {
    function cellsWith(kind) {
      var out = [];
      qList.forEach(function (q) {
        visas.forEach(function (v) {
          var ref = v.id + '.' + q.id, c = V.cells[ref];
          if (c && c.sources.some(function (s) { return s.kind === kind; })) out.push(ref);
        });
      });
      H.requirements.forEach(function (r) {
        if (r.sources.some(function (s) { return s.kind === kind; })) out.push('host:' + r.id);
      });
      return out;
    }
    return h('section', { id: 'weak', class: 'ev-sec' }, [
      h('h3', null, 'Where the evidence is weakest'),
      h('p', null, 'These items rest at least partly on our own inference or on a gap we could not fill. ' +
        'They are the ones to put to a sponsor or an immigration lawyer.'),
      evidenceBlock(null, 'weak-reading', 'items that rest on our reading', cellsWith('reading')),
      evidenceBlock(null, 'weak-unverified', 'items with an unverified gap', cellsWith('unverified')),
      h('p', null, ['Conflicts between sources and what could not be retrieved are written up in ',
        h('a', { href: '../../data/NOTES.md' }, 'the research notes'), '.'])
    ]);
  }

  function renderEvidence() {
    var links = [['#kinds', 'How trust is shown'], ['#table', 'Comparison table'], ['#host-reqs', 'Host requirements'],
      ['#types', 'Answer types'], ['#patterns', 'Patterns'], ['#weak', 'Weakest evidence']];
    return h('section', { id: 'evidence', class: 'evidence', 'data-spy': 'evidence' }, [
      h('p', { class: 'eyebrow' }, 'The base of the pyramid'),
      h('h2', { class: 'point-claim' }, 'The evidence: everything above rests on this.'),
      h('p', { class: 'muted' }, 'Checked ' + fmtDate(V.meta.checked) + '.'),
      h('ul', { class: 'ev-contents' }, links.map(function (l) { return h('li', null, h('a', { href: l[0] }, l[1])); })),
      renderLegend(), renderMatrixSection(), renderHostTable(), renderTypes(), renderPatterns(), renderWeak()
    ]);
  }

  /* ---------- sources panel ---------- */

  var panel = document.getElementById('panel');
  var panelBody = document.getElementById('panel-body');
  var panelKicker = document.getElementById('panel-kicker');
  var panelOpener = null, panelRef = null;

  function srcItem(s) {
    var url = safeUrl(s.url);
    var isOurs = s.kind === 'reading' || s.kind === 'unverified';
    return h('li', { class: 'src' }, [
      h('p', { class: 'src-top' }, [kindChip(s.kind), ' ', h('span', { class: 'src-title' }, s.title)]),
      s.claim ? h('p', { class: 'src-claim' }, s.claim) : null,
      s.quote ? h('blockquote', null, s.quote)
        : h('p', { class: 'src-noquote' }, s.kind === 'reading' ? 'No quote: this is our inference.' : 'No quote available.'),
      s.note ? h('p', { class: 'src-note' }, [h('strong', null, 'Our note: '), s.note]) : null,
      h('p', { class: 'src-link' }, [
        url ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' },
          (isOurs && !s.quote ? 'Open the text this is based on' : 'Open the source') + ' (' + hostOf(url) + ')') : 'No link: nothing was found to cite.',
        s.checked ? h('span', { class: 'muted' }, ' · checked ' + fmtDate(s.checked)) : null
      ])
    ]);
  }
  function sourcesBlock(sources) {
    return [
      h('h3', null, 'Sources (' + sources.length + ')'),
      sources.length ? h('ol', { class: 'srcs' }, sources.map(srcItem)) : h('p', { class: 'muted' }, 'No sources attached.')
    ];
  }
  function usedBlock(ref) {
    var list = usedBy[ref] || [];
    return [
      h('h3', null, 'Claims that rest on this'),
      list.length ? h('ul', { class: 'usedlist' }, list.map(function (u) {
        return h('li', null, h('a', { href: '#' + u.id, class: 'jump' }, [h('span', { class: 'num' }, u.num), u.text]));
      })) : h('p', { class: 'muted' }, 'No claim in the argument cites this. It is part of the full record only.')
    ];
  }
  function trustBlock(q) {
    return h('div', { class: 'trustbox' }, [
      h('h3', null, 'How far to trust this row'),
      h('dl', null, [
        h('dt', null, 'Kind of answer'), h('dd', null, q.trust.answerType),
        h('dt', null, 'Stand-in used'), h('dd', null, q.trust.proxy),
        h('dt', null, 'Trust'), h('dd', null, q.trust.trustLevel)
      ])
    ]);
  }

  function panelContent(res) {
    if (res.type === 'cell') {
      var c = res.cell, set = res.q.valueSet && V.valueSets[res.q.valueSet], val = null;
      if (set && c.valueId) set.values.forEach(function (x) { if (x.id === c.valueId) val = x; });
      panelKicker.textContent = res.visa.name + ' · ' + res.q.label;
      return [
        h('p', { class: 'p-q' }, res.q.question),
        h('h2', null, c.short),
        h('p', { class: 'p-fit' }, [fitChip(c.fit), ' ', V.meta.fitScale[c.fit] || '']),
        h('p', { class: 'p-detail' }, c.detail),
        val ? h('div', { class: 'typebox' }, [
          h('p', null, [h('strong', null, 'Answer type: '), val.label]),
          h('p', null, val.prose),
          h('p', null, h('a', { href: '#type-' + res.q.valueSet, class: 'jump' }, 'All answer types for "' + set.label + '"'))
        ]) : null,
        res.q.trust ? trustBlock(res.q) : null,
        sourcesBlock(c.sources), usedBlock(res.ref)
      ];
    }
    if (res.type === 'req') {
      var r = res.req;
      panelKicker.textContent = 'FPI as host · ' + (C.scenarioApplies[r.scenario] || r.scenario);
      return [
        h('h2', null, r.label),
        h('p', { class: 'p-fit' }, [verdictChip(r.verdict), ' ', C.verdictDefs[r.verdict] || '']),
        h('dl', { class: 'p-dl' }, [
          h('dt', null, 'FPI today'), h('dd', null, r.fpiState),
          h('dt', null, 'How to close it'), h('dd', null, r.howToClose)
        ]),
        sourcesBlock(r.sources), usedBlock(res.ref)
      ];
    }
    if (res.type === 'scenario') {
      var reqs = reqsOfScenario(res.scen.id);
      panelKicker.textContent = 'Hosting scenario';
      return [
        h('h2', null, res.scen.label),
        h('p', { class: 'p-detail' }, res.scen.verdict),
        h('h3', null, 'Its ' + reqs.length + ' requirements'),
        h('ul', { class: 'reqlist' }, reqs.map(function (q) { return h('li', null, [verdictChip(q.verdict), ' ', q.label]); })),
        h('p', null, h('a', { href: '#host-reqs', class: 'jump' }, 'Open the requirements table')),
        usedBlock(res.ref)
      ];
    }
    if (res.type === 'pattern') {
      var p = res.pattern;
      panelKicker.textContent = 'Pattern across options';
      return [
        h('h2', null, p.text),
        h('dl', { class: 'p-dl' }, [
          h('dt', null, 'Stated for'),
          h('dd', null, p.covers.map(function (id) { return visaById[id] ? visaById[id].name : id; }).join(', ')),
          h('dt', null, 'Exceptions'), h('dd', null, p.exceptions)
        ]),
        h('p', { class: 'muted' }, 'A pattern summarises cells of the comparison table. The quotes are on those cells.'),
        h('p', null, h('a', { href: '#pattern-' + res.index, class: 'jump' }, 'See all patterns')),
        usedBlock(res.ref)
      ];
    }
    panelKicker.textContent = 'Practical question · ' + res.q.label;
    return [h('p', { class: 'p-q' }, res.q.question), trustBlock(res.q)];
  }

  function openPanel(ref, opener) {
    var res = resolve(ref);
    if (!res) return;
    if (panelOpener) panelOpener.classList.remove('is-open');
    panelOpener = opener; panelRef = res.ref;
    if (opener) opener.classList.add('is-open');
    panelBody.textContent = '';
    add(panelBody, panelContent(res));
    panelBody.scrollTop = 0;
    panel.hidden = false;
    document.documentElement.classList.add('panel-open');
    if (opener && opener.scrollIntoView && !opener.classList.contains('cell')) {
      opener.scrollIntoView({ block: 'nearest' });
    }
  }
  function closePanel(restoreFocus) {
    if (panel.hidden) return;
    var op = panelOpener;
    panel.hidden = true;
    document.documentElement.classList.remove('panel-open');
    if (op) op.classList.remove('is-open');
    panelOpener = null; panelRef = null;
    if (restoreFocus && op && document.body.contains(op)) op.focus();
  }
  document.getElementById('panel-close').addEventListener('click', function () { closePanel(true); });

  /* ---------- build the page ---------- */

  if (missing.length) {
    main.appendChild(h('div', { class: 'loaderr', role: 'alert' }, [
      h('strong', null, missing.length + ' references in content.js no longer match the data. '),
      'The claims that cite them need re-checking: ',
      missing.map(function (m) { return m.where + ' → ' + m.ref; }).join('; ') + '.'
    ]));
  }
  main.appendChild(renderAnswer());
  main.appendChild(renderKeyLine());
  C.points.forEach(function (p, i) { main.appendChild(renderPoint(p, i)); });
  main.appendChild(renderEvidence());

  var topnav = document.getElementById('topnav');
  var navItems = [['answer', 'Answer']].concat(C.points.map(function (p, i) { return [p.id, (i + 1) + ' ' + p.name]; }), [['evidence', 'Evidence']]);
  var navLinks = {};
  navItems.forEach(function (n) {
    var a = h('a', { href: '#' + n[0] }, n[1]);
    navLinks[n[0]] = a;
    topnav.appendChild(a);
  });

  /* Highlight the section being read. */
  function spy() {
    var line = 120, current = navItems[0][0];
    navItems.forEach(function (n) {
      var el = document.getElementById(n[0]);
      if (el && el.getBoundingClientRect().top <= line) current = n[0];
    });
    navItems.forEach(function (n) {
      if (n[0] === current) navLinks[n[0]].setAttribute('aria-current', 'true');
      else navLinks[n[0]].removeAttribute('aria-current');
    });
    /* On a narrow screen the bar scrolls sideways: keep the current link in sight. */
    if (current !== spyCurrent) {
      spyCurrent = current;
      var a = navLinks[current], left = a.offsetLeft - topnav.offsetLeft;
      if (left < topnav.scrollLeft) topnav.scrollLeft = left;
      else if (left + a.offsetWidth > topnav.scrollLeft + topnav.clientWidth) topnav.scrollLeft = left + a.offsetWidth - topnav.clientWidth;
    }
  }
  var spyCurrent = null;
  var spyQueued = false;
  window.addEventListener('scroll', function () {
    if (spyQueued) return;
    spyQueued = true;
    requestAnimationFrame(function () { spyQueued = false; spy(); });
  }, { passive: true });
  spy();

  document.getElementById('open-all').addEventListener('click', function () {
    Array.prototype.forEach.call(main.querySelectorAll('.point .toggle'), function (t) { setOpen(t, true); });
  });
  document.getElementById('close-all').addEventListener('click', function () {
    closePanel(false);
    Array.prototype.forEach.call(main.querySelectorAll('.toggle'), function (t) { setOpen(t, false); });
  });

  /* ---------- pointer and keyboard ---------- */

  var lastInputWasKey = false;
  document.addEventListener('mousedown', function () { lastInputWasKey = false; }, true);
  document.addEventListener('touchstart', function () { lastInputWasKey = false; }, { capture: true, passive: true });

  function refEl(t) { return t && t.closest ? t.closest('[data-ref]') : null; }

  document.addEventListener('click', function (e) {
    var jump = e.target.closest ? e.target.closest('#panel a.jump') : null;
    if (jump) {
      /* Get the panel out of the way and let the browser follow the link. */
      closePanel(false);
      return;
    }
    var el = refEl(e.target);
    if (!el || panel.contains(el)) return;
    var ref = el.getAttribute('data-ref');
    if (!panel.hidden && panelOpener === el) closePanel(false);
    else openPanel(ref, el);
  });

  /* While the panel is open, it follows keyboard focus from item to item. */
  document.addEventListener('focusin', function (e) {
    if (!lastInputWasKey || panel.hidden) return;
    var el = refEl(e.target);
    if (!el || panel.contains(el) || el === panelOpener) return;
    openPanel(el.getAttribute('data-ref'), el);
  });

  function visibleNodes() {
    return Array.prototype.filter.call(main.querySelectorAll('[data-node]'), function (n) { return n.offsetParent !== null; });
  }
  function focusables(root) {
    return Array.prototype.filter.call(root.querySelectorAll('a[href], button'), function (n) { return n.offsetParent !== null; });
  }

  document.addEventListener('keydown', function (e) {
    lastInputWasKey = true;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target, key = e.key;

    if (key === 'Escape') {
      if (!panel.hidden) { closePanel(true); e.preventDefault(); return; }
      var wrap = t.closest ? t.closest('.evwrap') : null;
      if (wrap) {
        var tg = wrap.querySelector('.toggle');
        if (tg.getAttribute('aria-expanded') === 'true') { setOpen(tg, false); tg.focus(); e.preventDefault(); }
      }
      return;
    }

    if (key === 'Tab' && !panel.hidden) {
      var f = focusables(panel);
      if (t === panelOpener && !e.shiftKey && f.length) { f[0].focus(); e.preventDefault(); return; }
      if (panel.contains(t) && panelOpener && document.body.contains(panelOpener)) {
        if ((e.shiftKey && t === f[0]) || (!e.shiftKey && t === f[f.length - 1])) {
          panelOpener.focus(); e.preventDefault();
        }
      }
      return;
    }

    if (key.indexOf('Arrow') !== 0 || !t.matches) return;

    if (t.matches('.cell')) {
      var r = Number(t.getAttribute('data-r')), c = Number(t.getAttribute('data-c'));
      if (key === 'ArrowLeft') c--; else if (key === 'ArrowRight') c++;
      else if (key === 'ArrowUp') r--; else r++;
      var next = main.querySelector('.cell[data-r="' + r + '"][data-c="' + c + '"]');
      if (next) next.focus();
      e.preventDefault();
      return;
    }

    if (t.hasAttribute('data-node')) {
      var nodes = visibleNodes(), idx = nodes.indexOf(t), isToggle = t.getAttribute('data-node') === 'toggle';
      if (key === 'ArrowDown' && nodes[idx + 1]) nodes[idx + 1].focus();
      else if (key === 'ArrowUp' && nodes[idx - 1]) nodes[idx - 1].focus();
      else if (key === 'ArrowRight') {
        if (isToggle) {
          if (t.getAttribute('aria-expanded') !== 'true') setOpen(t, true);
          else {
            var firstRow = document.getElementById(t.getAttribute('aria-controls')).querySelector('[data-node]');
            if (firstRow) firstRow.focus();
          }
        } else if (panelOpener !== t || panel.hidden) openPanel(t.getAttribute('data-ref'), t);
      } else if (key === 'ArrowLeft') {
        if (isToggle) {
          if (t.getAttribute('aria-expanded') === 'true') setOpen(t, false);
        } else if (!panel.hidden && panelOpener === t) closePanel(false);
        else {
          var w = t.closest('.evwrap');
          if (w) w.querySelector('.toggle').focus();
        }
      }
      e.preventDefault();
    }
  });

  /* A link that points at a claim opens nothing; one that points inside a closed box would be lost,
     so make sure the target of the current hash is visible. */
  function revealHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var el = document.getElementById(id);
    if (!el) return;
    var box = el.closest('.evbox');
    if (box && box.hidden) {
      var tg = main.querySelector('.toggle[aria-controls="' + box.id + '"]');
      if (tg) setOpen(tg, true);
    }
    el.scrollIntoView();
  }
  window.addEventListener('hashchange', revealHash);
  if (location.hash) revealHash();
})();
