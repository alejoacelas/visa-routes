// Finds a quote inside saved page text. Whitespace, case, markdown emphasis and the style of
// quote marks and dashes are ignored. A quote with "..." is matched piece by piece.
// Returns [[start, end], ...] as offsets into `text`, or null when no piece is found.

const SAME = { '‘': "'", '’': "'", '“': '"', '”': '"', '–': '-', '—': '-', ' ': ' ' };

function normalise(text) {
  let s = '';
  const at = []; // at[i] = offset in `text` of s[i]
  let afterSpace = true;
  for (let i = 0; i < text.length; i++) {
    const c = SAME[text[i]] || text[i];
    if (c === '*' || c === '_' || c === '`' || c === '\\') continue;
    if (/\s/.test(c)) {
      if (!afterSpace) { s += ' '; at.push(i); afterSpace = true; }
      continue;
    }
    s += c.toLowerCase();
    at.push(i);
    afterSpace = false;
  }
  return { s, at };
}

export function locate(text, quote) {
  if (!quote) return null;
  const hay = normalise(text);
  const pieces = quote.split(/\s*(?:\.\.\.|…)\s*/).map((q) => normalise(q).s.trim()).filter(Boolean);
  const ranges = [];
  let from = 0;
  for (const piece of pieces) {
    let i = hay.s.indexOf(piece, from);
    if (i < 0) i = hay.s.indexOf(piece);
    if (i < 0) continue;
    ranges.push([hay.at[i], hay.at[i + piece.length - 1] + 1]);
    from = i + piece.length;
  }
  return ranges.length ? ranges.sort((a, b) => a[0] - b[0]) : null;
}
