// Loads the data, keeps the answers in the address, and redraws the page.
import { evaluate } from '../evaluate.mjs';
import { parseAnswers, answersToSearch, makeContext } from './derive.js';
import { render } from './views.js';
import { EXAMPLE } from './words.js';

const main = document.getElementById('main');
const nav = document.getElementById('nav');
let model, answers, lastRoute;

function draw({ keepPlace = false } = {}) {
  const ctx = makeContext(model, evaluate, answers);
  const view = render(ctx, location.hash);
  const routeKey = location.hash;
  const sameRoute = routeKey === lastRoute;
  // Keep folds open and focus in place when only the answers changed.
  const open = new Set([...main.querySelectorAll('details[data-k]')].filter(d => d.open).map(d => d.dataset.k));
  const closed = new Set([...main.querySelectorAll('details[data-k]')].filter(d => !d.open).map(d => d.dataset.k));
  const f = document.activeElement;
  const focusSel = f?.dataset?.set ? `[data-set="${CSS.escape(f.dataset.set)}"][data-val="${CSS.escape(f.dataset.val)}"]` : null;
  const y = window.scrollY;
  main.innerHTML = view.html;
  nav.innerHTML = view.nav;
  document.title = `${view.title} · Visa paths`;
  if (sameRoute || keepPlace) {
    for (const d of main.querySelectorAll('details[data-k]')) { if (open.has(d.dataset.k)) d.open = true; else if (closed.has(d.dataset.k)) d.open = false; }
    window.scrollTo(0, y);
    if (focusSel) main.querySelector(focusSel)?.focus({ preventScroll: true });
  } else if (view.route === 'you' && view.arg) {
    document.getElementById(`q-${view.arg}`)?.scrollIntoView({ block: 'start' });
  } else {
    window.scrollTo(0, 0);
  }
  lastRoute = routeKey;
}

function setAnswers(next) {
  answers = next;
  history.replaceState(null, '', `${location.pathname}${answersToSearch(model, answers)}${location.hash}`);
  draw({ keepPlace: true });
}

main.addEventListener('click', async ev => {
  const set = ev.target.closest('[data-set]');
  if (set) {
    const id = set.dataset.set, val = set.dataset.val, next = { ...answers };
    const cond = model.conditions.find(c => c.id === id);
    if (cond.kind === 'groups') {
      const cur = new Set(next[id] ?? []);
      cur.has(val) ? cur.delete(val) : cur.add(val);
      if (cur.size) next[id] = cond.options.map(o => o.id).filter(o => cur.has(o)); else delete next[id];
    } else if (next[id] === val) delete next[id];
    else next[id] = val;
    return setAnswers(next);
  }
  if (ev.target.closest('[data-example]')) return setAnswers({ ...EXAMPLE });
  if (ev.target.closest('[data-clear]')) return setAnswers({});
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

window.addEventListener('hashchange', () => draw());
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
