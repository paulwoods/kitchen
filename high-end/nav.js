// Sticky bar across the top of every page (2026-11-29): the site name (to the index), the pages in labelled groups in index.html's order,
// the light/dark button, and an "On this page" row of jump links to the page's h2s. Under 760px the groups fold behind a Pages button.
// Loaded with defer, so it runs after sketches/sketch.js has added the drawings. On model.html it goes inside the header,
// which the canvas subtracts from the window height.
// An entry [label, [links]] is a drop-down menu of those links (2026-11-29: the sketch pages and the three model pages; index.html lists them separately).
const groups = [
  ['Design', [['Sketches', [['sketches/existing.html', 'Existing'], ['sketches/new.html', 'New layout'], ['sketches/wall.html', 'Wall'], ['sketches/island.html', 'Island'], ['sketches/framing.html', 'Framing'], ['sketches/flooring.html', 'Flooring']]], ['3D Model', [['drawings/model.html', 'Model'], ['drawings/island.html', 'Island'], ['drawings/wall.html', 'Wall']]], ['docs/countertop.html', 'Countertop']]],
  ['Choices', [['docs/cabinets.html', 'Cabinets'], ['design/options.html', 'Options'], ['docs/countertop-2.html', 'Countertop 2']]],
  ['To do', [['docs/decisions.html', 'Decisions'], ['docs/existing.html', 'Existing'], ['docs/permits.html', 'Permits'], ['docs/trades.html', 'Trades'], ['docs/clarification.html', 'Clarifications'], ['pricing/price.html', 'Price']]],
  ['The work', [['docs/sequence.html', 'Sequence'], ['docs/demolition.html', 'Demolition']]],
  ['Old design', [['docs/design-package.html', 'Design Package'], ['docs/electrical.html', 'Electrical'], ['docs/lighting.html', 'Lighting'], ['docs/walls.html', 'Walls']]],
  ['Stone', [['docs/backsplash.html', 'Backsplash'], ['docs/pick.html', 'Pick']]],
];
// Links are relative to this script's folder (the site root), so pages in subfolders load it as ../nav.js.
const root = document.currentScript.src;
const url = href => new URL(href, root).href;
const here = location.href.split('#')[0].replace(/\/$/, '/index.html');
const header = document.querySelector('header'); // model.html: the bar goes in its header and stays put (the canvas fills the rest)
const nav = document.createElement('nav');
nav.className = 'links';
nav.ariaLabel = 'Pages';
const drop = ([label, g]) => `<details class="drop"><summary${g.some(([h]) => url(h) === here) ? ' aria-current="page"' : ''}>${label} ▾</summary><div>${g.map(link).join('')}</div></details>`;
const item = x => Array.isArray(x[1]) ? drop(x) : link(x);
const link = ([href, label]) => url(href) === here ? `<a href="${url(href)}" aria-current="page">${label}</a>` : `<a href="${url(href)}">${label}</a>`;
nav.innerHTML = `<style>
  nav.links { position: ${header ? 'static' : 'sticky'}; top: 0; z-index: 50; padding: 10px 24px; background: color-mix(in srgb, var(--paper) 88%, transparent); backdrop-filter: blur(8px); border-bottom: 1px solid var(--rule); font: 500 14px/1.4 var(--font, system-ui), sans-serif; }
  header nav.links { margin: -24px -24px 12px; }
  nav.links .bar { display: flex; align-items: center; gap: 8px 20px; }
  nav.links .home { font-weight: 700; font-size: 15px; letter-spacing: -0.01em; line-height: 1.2; color: var(--ink); text-decoration: none; white-space: nowrap; }
  nav.links .groups { display: flex; flex-wrap: wrap; gap: 6px 18px; flex: 1; }
  nav.links .group { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px; }
  nav.links .group > b { font: 600 10.5px/1 var(--font, system-ui), sans-serif; text-transform: uppercase; letter-spacing: .08em; color: var(--muted); margin-right: 4px; }
  nav.links .group a, nav.links .toc a { color: var(--ink); text-decoration: none; padding: 4px 7px; border-radius: 6px; transition: background .15s, color .15s; }
  nav.links .group a:hover, nav.links .toc a:hover, nav.links summary:hover { background: var(--head); color: var(--ink); }
  nav.links :is(a, summary)[aria-current] { background: var(--ink); color: var(--paper); }
  nav.links :is(a, summary)[aria-current]:hover { background: var(--ink); color: var(--paper); }
  nav.links .drop { position: relative; }
  nav.links summary { list-style: none; cursor: pointer; padding: 4px 7px; border-radius: 6px; transition: background .15s, color .15s; }
  nav.links summary::-webkit-details-marker { display: none; }
  nav.links .drop > div { position: absolute; top: 100%; left: 0; z-index: 60; margin-top: 4px; display: flex; flex-direction: column; min-width: max-content; padding: 4px; background: var(--sheet); border: 1px solid var(--rule); border-radius: 8px; }
  nav.links a.home, nav.links a.home:hover { background: none; color: var(--ink); padding: 0; }
  nav.links .toc { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px; margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--rule); font-size: 13px; }
  nav.links .toc > b { font: 600 10.5px/1 var(--font, system-ui), sans-serif; text-transform: uppercase; letter-spacing: .08em; color: var(--muted); margin-right: 4px; }
  nav.links .toc a { color: var(--muted); }
  nav.links button { font: inherit; min-width: 36px; min-height: 32px; padding: 0 10px; background: var(--sheet); border: 1px solid var(--rule); border-radius: 8px; color: var(--ink); cursor: pointer; transition: background .15s, transform .1s; }
  nav.links button:hover { background: var(--head); } nav.links button:active { transform: translateY(1px); }
  nav.links .menu { display: none; margin-left: auto; }
  nav.links i { display: inline-block; font: 700 10.5px/1 var(--font, system-ui), sans-serif; font-style: normal; margin-left: 5px; padding: 2px 6px; border-radius: 8px; vertical-align: 1px; background: var(--yellow); color: #111; }
  .skip { position: absolute; left: 8px; top: -60px; z-index: 60; padding: 10px 14px; background: var(--ink); color: var(--paper); border-radius: 8px; }
  .skip:focus { top: 8px; }
  @media (max-width: 760px) {
    nav.links .menu { display: inline-flex; align-items: center; min-height: 44px; }
    nav.links button.theme { min-height: 44px; min-width: 44px; }
    nav.links a.home { display: inline-flex; flex-direction: column; justify-content: center; min-height: 44px; }
    nav.links .groups, nav.links .toc { display: none; }
    nav.links.open .groups { display: flex; flex-direction: column; flex-wrap: nowrap; gap: 12px; position: absolute; left: 0; right: 0; top: 100%; max-height: calc(100dvh - 64px); overflow: auto; padding: 16px 24px 24px; background: var(--paper); border-bottom: 1px solid var(--rule); }
    nav.links .group a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 10px; }
    nav.links .group > b { flex-basis: 100%; margin: 4px 0; }
    nav.links summary { display: inline-flex; align-items: center; min-height: 44px; padding: 0 10px; }
    nav.links .drop[open] { flex-basis: 100%; }
    nav.links .drop > div { position: static; align-items: flex-start; margin: 0; padding: 0 0 0 12px; border: 0; background: none; }
  }
  @media print { nav.links { display: none; } }
</style>
<div class="bar"><a class="home" href="${url('index.html')}"${url('index.html') === here ? ' aria-current="page"' : ''}>Galley Kitchen<br>High-end</a>
<div class="groups">${groups.map(([name, g]) => `<div class="group"><b>${name}</b>${g.map(item).join('')}</div>`).join('')}</div>
<button class="menu" aria-expanded="false" aria-label="Open the page menu">Pages</button></div>`;
const menu = nav.querySelector('.menu');
// Drop-downs close on a click outside them or Escape.
const drops = nav.querySelectorAll('details.drop');
document.addEventListener('click', e => drops.forEach(d => d.contains(e.target) || (d.open = false)));
document.addEventListener('keydown', e => e.key === 'Escape' && drops.forEach(d => d.open && (d.open = false, d.querySelector('summary').focus())));
menu.onclick = () => { const open = nav.classList.toggle('open'); menu.ariaExpanded = open; menu.ariaLabel = `${open ? 'Close' : 'Open'} the page menu`; menu.textContent = open ? 'Close' : 'Pages'; };
// "On this page": a jump link to each h2 (an id is made from its text when it has none).
const heads = [...document.querySelectorAll('h2')].filter(h => h.textContent.trim());
if (heads.length > 1) {
  const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  heads.forEach(h => h.id ||= slug(h.textContent));
  nav.insertAdjacentHTML('beforeend', `<div class="toc"><b>On this page</b>${heads.map(h => `<a href="#${h.id}">${h.textContent.trim()}</a>`).join('')}</div>`);
}
// Light/dark button at the right end: swaps the page's theme stylesheet, remembered for the whole site (dark by default).
// Fires 'themechange' on document once the new sheet has loaded (model.html repaints its scene).
const sheet = document.querySelector('link[href$="theme.css"], link[href$="theme-light.css"]');
const btn = document.createElement('button');
btn.className = 'theme';
const setTheme = light => {
  sheet.onload = () => document.dispatchEvent(new Event('themechange'));
  sheet.href = url(light ? 'theme-light.css' : 'theme.css');
  btn.textContent = light ? '☾' : '☀';
  btn.title = btn.ariaLabel = `Switch to ${light ? 'dark' : 'light'} theme`;
};
let light = false;
try { light = localStorage.getItem('theme') === 'light'; } catch {}
if (sheet) {
  setTheme(light);
  btn.onclick = () => { setTheme(light = !light); try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch {} };
  nav.querySelector('.bar').append(btn);
}
const framed = self !== top; // a page shown inside another (the New layout sheet in the engineer's email on clarification.html) gets no bar
if (!framed) (header ?? document.body).prepend(nav);
// Full bleed: the bar reaches past the body's margin, whatever the page sets.
if (!header) { const m = getComputedStyle(document.body); nav.style.margin = `-${m.marginTop} -${m.marginRight} 24px -${m.marginLeft}`; }
if (!header && !framed) document.body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#${(document.querySelector('main, h1') ?? document.body).id ||= 'content'}">Skip to content</a>`);
// Anchored headings land below the sticky bar.
new ResizeObserver(() => document.documentElement.style.setProperty('--navh', header ? '0px' : nav.offsetHeight + 8 + 'px')).observe(nav);
// A pill after each label counting the open items on that page (every <ol> after h2#open).
// The current page counts its own list; others are fetched, or read from open.js when opened from the folder (file:).
const count = doc => doc.querySelectorAll('#open ~ ol > li').length;
const pill = (e, n) => n && e.insertAdjacentHTML('beforeend', `<i title="${n} open item${n === 1 ? '' : 's'}">${n}</i>`);
const fromFile = new Promise(ok => { const s = document.createElement('script'); s.src = url('open.js'); s.onload = () => ok(OPEN); s.onerror = () => ok({}); document.head.append(s); });
groups.flatMap(([, g]) => g.flatMap(x => Array.isArray(x[1]) ? x[1] : [x])).forEach(([href], k) => {
  const e = nav.querySelectorAll('.group a')[k];
  if (url(href) === here) return pill(e, count(document));
  fetch(url(href)).then(r => r.text()).then(html => count(new DOMParser().parseFromString(html, 'text/html')))
    .catch(() => fromFile.then(o => o[href] ?? 0)).then(n => pill(e, n));
});
document.head.insertAdjacentHTML('beforeend', `<link rel="icon" href="${url('favicon.svg')}" type="image/svg+xml">`);

// Numbers from kitchen.js: <span data-k="counter + seat">45 1/4</span> shows DIMS.counter + DIMS.seat as inches (the typed text is the fallback).
// Loads kitchen.js when the page hasn't already.
const fillDims = () => {
  const val = k => new Function(...Object.keys(DIMS), 'return ' + k)(...Object.values(DIMS));
  for (const e of document.querySelectorAll('[data-k]')) e.textContent = inch(val(e.dataset.k));
};
if (document.querySelector('[data-k]')) {
  if (typeof DIMS === 'undefined') {
    const s = document.createElement('script');
    s.src = url('kitchen.js'); s.onload = fillDims;
    document.head.append(s);
  } else fillDims();
}
