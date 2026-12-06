// Usage: node dump_form_frames.cjs <url> <out_prefix>
// Loads a page, waits, then writes every frame's visible text and form fields
// (labels, names, types, options) to <out_prefix>.frames.json, and saves JSON
// network responses from form hosts to <out_prefix>.net.json. Never submits.
const { chromium } = require(process.env.PW_PATH || 'playwright');
const fs = require('fs');
(async () => {
  const [url, out] = process.argv.slice(2);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' });
  const net = [];
  page.on('response', async (r) => {
    const u = r.url();
    if (/hsforms|hubspot|jotform|typeform|formstack|cognito|google\.com\/forms|wufoo|gravity|formsite|smartsheet|airtable|salesforce|force\.com|monday\.com/i.test(u)) {
      const ct = r.headers()['content-type'] || '';
      if (ct.includes('json')) { try { net.push({ url: u, body: await r.text() }); } catch (e) {} }
    }
  });
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.mouse.move(200,300); await page.mouse.wheel(0,600); await page.keyboard.press('Tab'); await page.waitForTimeout(4000); await page.mouse.wheel(0,600); await page.waitForTimeout(8000);
  const frames = [];
  for (const f of page.frames()) {
    try {
      const data = await f.evaluate(() => {
        const fields = [...document.querySelectorAll('input,select,textarea')].map((el) => {
          let label = '';
          if (el.id) { const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`); if (l) label = l.innerText; }
          if (!label) { const l = el.closest('label'); if (l) label = l.innerText; }
          if (!label) { const fs = el.closest('fieldset'); if (fs) { const lg = fs.querySelector('legend'); if (lg) label = lg.innerText; } }
          return { tag: el.tagName, type: el.type, name: el.name, id: el.id, label, required: el.required, value: el.type === 'checkbox' || el.type === 'radio' ? el.value : undefined,
            options: el.tagName === 'SELECT' ? [...el.options].map((o) => o.text) : undefined };
        });
        return { text: document.body ? document.body.innerText : '', fields };
      });
      frames.push({ url: f.url(), ...data });
    } catch (e) { frames.push({ url: f.url(), error: String(e) }); }
  }
  fs.writeFileSync(out + '.frames.json', JSON.stringify(frames, null, 1));
  fs.writeFileSync(out + '.net.json', JSON.stringify(net, null, 1));
  await browser.close();
})();
