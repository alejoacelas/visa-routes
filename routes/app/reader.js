// Renders saved page text for reading, with the quote marked.
//
// The saved copies are markdown or plain text dumps of web pages, some with YAML front matter.
// Front matter becomes a list of named fields; headings, lists, tables and paragraphs are
// rendered; emphasis marks are dropped and a link keeps its text; long runs of short lines
// (menus, buttons, footers) are folded away unless the quote is inside one.
// `ranges` are [start, end) offsets into `text`, sorted, as returned by locate().
// Returns { node, first }: the rendered copy and the first marked element.

const el = (tag, cls) => { const n = document.createElement(tag); if (cls) n.className = cls; return n; };

const HEADING = /^(#{1,6})\s+(?=\S)/;
const RULE = /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/;
const ITEM = /^\s*(?:[-*+]|\d{1,3}[.)])\s+(?=\S)/;
const QUOTED = /^\s*>\s?/;
const META = /^(?:[-*] )?(URL|Fetched|Source|Title|Saved|Retrieved|Accessed|Date)\b[^:]{0,24}:\s+/i;
const FIELD = /^([A-Za-z_][\w-]*):(?:\s+|$)/;
const SHORT = 44;   // a line this short, in a run of them, is taken for a menu entry
const RUN = 8;      // lines in a run at the top or end of a page before it is folded
const LONG_RUN = 20; // and in a run elsewhere

export function readable(text, ranges = []) {
  let first = null;
  const touches = (s, e) => ranges.some(([a, b]) => a < e && b > s);

  // Inline text from offset s to e, with the quote marked.
  function inline(s, e) {
    const out = [];
    let buf = '';
    let marked = false;
    const flush = () => {
      if (!buf) return;
      if (marked) { const m = el('mark'); m.textContent = buf; first = first || m; out.push(m); } else out.push(document.createTextNode(buf));
      buf = '';
    };
    for (let i = s; i < e; i++) {
      const c = text[i];
      if (c === '*' || c === '`' || c === '\\') continue;
      if (c === '_' && (text[i + 1] === '_' || text[i - 1] === '_')) continue;
      if (c === '[' && /^\[[^\]\n]*\]\(/.test(text.slice(i, Math.min(e, i + 400)))) continue;
      if (c === ']' && text[i + 1] === '(') {
        const close = text.indexOf(')', i);
        if (close > 0 && close < e) { i = close; continue; }
      }
      const inMark = ranges.some(([a, b]) => a <= i && i < b);
      if (inMark !== marked) { flush(); marked = inMark; }
      buf += c;
    }
    flush();
    return out;
  }
  const fill = (node, s, e) => { node.append(...inline(s, e)); return node; };

  const lines = [];
  {
    let pos = 0;
    for (const raw of text.split('\n')) {
      const t = raw.endsWith('\r') ? raw.slice(0, -1) : raw;
      lines.push({ s: pos, e: pos + t.length, t });
      pos += raw.length + 1;
    }
  }
  const root = el('div', 'rd');
  let i = 0;

  // Front matter: one named field per key.
  if (lines.length && lines[0].t.trim() === '---') {
    let end = lines.findIndex((l, k) => k > 0 && l.t.trim() === '---');
    if (end < 0) end = 0;
    const dl = el('dl', 'rd-fm');
    let dd = null;
    for (let k = 1; k < end; k++) {
      const l = lines[k];
      const m = l.t.match(FIELD);
      if (m) {
        const dt = el('dt');
        dt.textContent = m[1].replace(/[_-]+/g, ' ').replace(/^./, (c) => c.toUpperCase());
        dd = el('dd');
        dl.append(dt, dd);
        let s = l.s + m[0].length;
        let e = l.e;
        if (e - s >= 2 && /["']/.test(text[s]) && text[e - 1] === text[s]) { s++; e--; } // quoted value
        fill(dd, s, e);
      } else if (dd && l.t.trim()) {
        dd.append(el('br'));
        fill(dd, l.s, l.e);
      }
    }
    if (dl.children.length) root.append(dl);
    i = end + 1;
  }

  // Blocks. Each is { node, s, e, lines, short }.
  const blocks = [];
  const add = (node, a, b, short = false) => blocks.push({ node, s: lines[a].s, e: lines[b - 1].e, lines: b - a, short });
  const isShort = (l) => l.t.trim().length <= SHORT;
  const top = i;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.t.trim()) { i++; continue; }
    // Where the copy was saved from: a few labelled lines near the top.
    if (i < top + 12 && META.test(l.t)) {
      const from = i;
      const meta = el('p', 'rd-meta');
      while (i < lines.length && META.test(lines[i].t)) {
        const m = lines[i];
        const url = m.t.match(/^(?:[-*] )?(?:URL|Source)[^:]*:\s+(https?:\S+)/i);
        if (meta.childNodes.length) meta.append(el('br'));
        if (url) {
          const a = el('a');
          a.href = url[1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = url[1];
          meta.append('Saved from ', a);
        } else fill(meta, m.s + (/^[-*] /.test(m.t) ? 2 : 0), m.e);
        i++;
      }
      add(meta, from, i);
      continue;
    }
    const hm = l.t.match(HEADING);
    if (hm) {
      const level = hm[1].length;
      add(fill(el(level <= 2 ? 'h3' : level === 3 ? 'h4' : 'h5'), l.s + hm[0].length, l.e), i, i + 1);
      i++;
      continue;
    }
    if (RULE.test(l.t)) { add(el('hr'), i, i + 1); i++; continue; }
    if (l.t.trimStart().startsWith('|')) {
      const from = i;
      const table = el('table');
      while (i < lines.length && lines[i].t.trimStart().startsWith('|')) {
        const row = lines[i];
        if (/^[\s|:-]+$/.test(row.t)) { i++; continue; } // the rule under the header
        const tr = el('tr');
        let s = row.s + row.t.indexOf('|') + 1;
        for (let k = s; k <= row.e; k++) {
          if (k === row.e || (text[k] === '|' && text[k - 1] !== '\\')) {
            if (k < row.e || text.slice(s, k).trim()) {
              const isHead = i === from && /^[\s|:-]+$/.test((lines[i + 1] || { t: 'x' }).t);
              tr.append(fill(el(isHead ? 'th' : 'td'), s, k));
            }
            s = k + 1;
          }
        }
        table.append(tr);
        i++;
      }
      const wrap = el('div', 'rd-table');
      wrap.append(table);
      add(wrap, from, i);
      continue;
    }
    if (ITEM.test(l.t)) {
      const from = i;
      const list = el(/^\s*\d/.test(l.t) ? 'ol' : 'ul');
      let short = true;
      while (i < lines.length && ITEM.test(lines[i].t)) {
        const it = lines[i];
        list.append(fill(el('li'), it.s + it.t.match(ITEM)[0].length, it.e));
        short = short && isShort(it);
        i++;
      }
      add(list, from, i, short);
      continue;
    }
    if (QUOTED.test(l.t)) {
      const from = i;
      const bq = el('blockquote');
      while (i < lines.length && QUOTED.test(lines[i].t)) {
        const q = lines[i];
        if (bq.childNodes.length) bq.append('\n');
        fill(bq, q.s + q.t.match(QUOTED)[0].length, q.e);
        i++;
      }
      add(bq, from, i);
      continue;
    }
    // A paragraph: lines up to a blank one or the start of another kind of block. Line breaks are kept.
    const from = i;
    const p = el('p');
    let short = true;
    while (i < lines.length && lines[i].t.trim() && !(i > from && (HEADING.test(lines[i].t) || ITEM.test(lines[i].t) || QUOTED.test(lines[i].t) || lines[i].t.trimStart().startsWith('|') || RULE.test(lines[i].t)))) {
      if (p.childNodes.length) p.append('\n');
      fill(p, lines[i].s, lines[i].e);
      short = short && isShort(lines[i]);
      i++;
    }
    add(p, from, i, short);
  }

  // Fold runs of short lines that do not hold the quote: the menu at the top of a page, the
  // footer at its end, and a very long run in between unless a line ending in a colon introduces it.
  const introduces = (b) => b && /:\s*$/.test(text.slice(b.s, b.e));
  for (let k = 0; k < blocks.length;) {
    let j = k;
    let n = 0;
    while (j < blocks.length && blocks[j].short && !touches(blocks[j].s, blocks[j].e)) { n += blocks[j].lines; j++; }
    const edge = k <= 3 || j === blocks.length;
    if (n >= RUN && (edge || (n >= LONG_RUN && !introduces(blocks[k - 1])))) {
      const fold = el('details', 'rd-fold');
      const sum = el('summary');
      sum.textContent = `${n} short lines (menus, buttons or lists)`;
      fold.append(sum, ...blocks.slice(k, j).map((b) => b.node));
      root.append(fold);
      k = j;
    } else {
      const to = Math.max(j, k + 1);
      root.append(...blocks.slice(k, to).map((b) => b.node));
      k = to;
    }
  }
  return { node: root, first };
}
