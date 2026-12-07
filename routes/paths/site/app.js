// Loads the data, keeps the answers in the address, and redraws the page.
import { evaluate } from '../evaluate.mjs';
import { parseAnswers, answersToSearch, makeContext } from './derive.js';
import { render } from './views.js';
import { EXAMPLE } from './words.js';

const main = document.getElementById('main');
const nav = document.getElementById('nav');
let model, answers, lastRoute;
// Not answers, so not in the address: a tick-several question still being answered keeps its place
// (`hold`), and questions skipped on the first screen stay skipped until the page is reloaded.
const ui = { hold: null, skipped: [] };

function draw({ keepPlace = false, focus = null } = {}) {
  const ctx = makeContext(model, evaluate, answers);
  const view = render(ctx, location.hash, ui);
  const sameRoute = location.hash === lastRoute;
  // Keep folds open and the page where it is when only the answers changed.
  const open = new Set([...main.querySelectorAll('details[data-k]')].filter(d => d.open).map(d => d.dataset.k));
  const closed = new Set([...main.querySelectorAll('details[data-k]')].filter(d => !d.open).map(d => d.dataset.k));
  const y = window.scrollY;
  main.innerHTML = view.html;
  nav.innerHTML = view.nav;
  document.title = `${view.title} · Visa paths`;
  if (sameRoute || keepPlace) {
    for (const d of main.querySelectorAll('details[data-k]')) { if (open.has(d.dataset.k)) d.open = true; else if (closed.has(d.dataset.k)) d.open = false; }
    window.scrollTo(0, y);
    if (focus) {
      // The button just pressed, or, when its question has moved away, the question now in its place.
      const same = main.querySelector(`[data-set="${CSS.escape(focus.id)}"][data-val="${CSS.escape(focus.val)}"]`);
      const stayed = !focus.wasOpen || main.querySelector(`[data-open-q="${CSS.escape(focus.id)}"]`);
      (stayed ? same : main.querySelector('#next-h, [data-open-q] h3'))?.focus({ preventScroll: true });
    }
  } else {
    window.scrollTo(0, 0);
  }
  lastRoute = location.hash;
}

function setAnswers(next, focus) {
  answers = next;
  history.replaceState(null, '', `${location.pathname}${answersToSearch(model, answers)}${location.hash}`);
  draw({ keepPlace: true, focus });
}

main.addEventListener('click', async ev => {
  const set = ev.target.closest('[data-set]');
  if (set) {
    const id = set.dataset.set, val = set.dataset.val, next = { ...answers };
    const cond = model.conditions.find(c => c.id === id);
    const wasOpen = !!set.closest('[data-open-q]');
    if (cond.kind === 'groups') {
      const cur = new Set(next[id] ?? []);
      cur.has(val) ? cur.delete(val) : cur.add(val);
      if (cur.size) next[id] = cond.options.map(o => o.id).filter(o => cur.has(o)); else delete next[id];
      if (wasOpen) ui.hold = id;
    } else {
      if (next[id] === val) delete next[id]; else next[id] = val;
      ui.hold = null;
    }
    return setAnswers(next, { id, val, wasOpen });
  }
  if (ev.target.closest('[data-done]')) { const id = ui.hold; ui.hold = null; return draw({ keepPlace: true, focus: { id, val: '', wasOpen: true } }); }
  const skip = ev.target.closest('[data-skip]');
  if (skip) { ui.skipped.push(skip.dataset.skip); return draw({ keepPlace: true, focus: { id: skip.dataset.skip, val: '', wasOpen: true, skipped: true } }); }
  if (ev.target.closest('[data-example]')) { ui.hold = null; return setAnswers({ ...EXAMPLE }); }
  if (ev.target.closest('[data-clear]')) { ui.hold = null; ui.skipped = []; return setAnswers({}); }
  const copy = ev.target.closest('[data-copy]');
  if (copy) {
    const label = copy.textContent;
    let ok = false;
    try { await navigator.clipboard.writeText(copy.dataset.copy); ok = true; } catch {
      // The clipboard API needs https or localhost; this older route works on a plain http address.
      const t = document.createElement('textarea');
      t.value = copy.dataset.copy; t.style.cssText = 'position:fixed;opacity:0';
      document.body.append(t); t.select();
      try { ok = document.execCommand('copy'); } catch {}
      t.remove(); copy.focus();
    }
    copy.textContent = ok ? 'Copied' : 'Could not copy';
    setTimeout(() => { copy.textContent = label; }, 1600);
  }
});

window.addEventListener('hashchange', () => { ui.hold = null; draw(); });
window.addEventListener('popstate', () => { answers = parseAnswers(model, location.search); draw(); });

try {
  const res = await fetch('../paths.json');
  if (!res.ok) throw new Error(`paths.json: ${res.status}`);
  model = await res.json();
  answers = parseAnswers(model, location.search);
  draw();
} catch (e) {
  main.innerHTML = `<div class="page"><header class="hero"><h1>The data did not load</h1><p class="lead">This page reads <code>../paths.json</code>, so it must be opened through a web server, not as a file. From the <code>paths</code> folder run <code>python3 -m http.server 8000</code> and open <code>http://localhost:8000/site/</code>.</p><p class="sub">${String(e.message).replace(/[<&]/g, '')}</p></header></div>`;
}
