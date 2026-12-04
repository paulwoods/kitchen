// Draws a run of cabinets in front elevation on graph paper.
// All units are inches; one grid square = 6".
const SQ = 6, BOLD = 30, PX = 5;      // inches per square, per bold line (from the run's left end and the floor), screen px per inch
const { toe: TOE, box: BOX, top: TOP, ceiling: CEILING, outlet: OUTLET } = DIMS; // from ../kitchen.js
const MARGIN = 12;

// Duplex receptacle plate on the wall, vertical, centered at OUTLET.
const RECEPTACLE = { w: 2.75, h: 4.5, at: OUTLET };

// Items with `h` are tall (panels, pantry, fridge space) and get no countertop. `kind: 'space'` is an empty, unlabeled gap.
function sketch(title, run, opts = {}) {
  const total = run.reduce((s, c) => s + c.w, 0);
  const tallest = Math.max(CEILING, ...run.map(c => c.h || 0), ...run.flatMap(c => (c.upper || []).map(u => u.at + (u.h || 0))));
  const low = 6 * Math.max(0, ...run.map(c => c.drop || 0)); // `drop: n` moves an item's labels n rows down, clear of a neighbor's
  const FLOOR = Math.ceil((tallest + 12) / SQ) * SQ, H = FLOOR + 24 + low;
  const W = MARGIN * 2 + Math.max(total, 96) + 24 + (opts.walls ? WALL : 0); // + room for the elevation ruler (and a side wall)
  const out = [];
  const rect = (x, y, w, h, cls = '') => out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}${ap}"/>`);
  const line = (x1, y1, x2, y2, cls = '') => out.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}${ap}"/>`);
  const text = (x, y, s, cls = '') => out.push(`<text x="${x}" y="${y}" class="${cls}${ap}">${s}</text>`);
  // opts.toggles: each appliance's shapes get the class ap-N, and a checkbox per appliance hides them (`off: true` starts hidden).
  // Shapes classed apoff-N show only while appliance N is hidden.
  const apps = [];
  let ap = '';
  let paint = ''; // ' alabaster' while drawing a tall item or an upper cabinet: Alabaster instead of Haze
  const tag = (label, off) => { if (opts.toggles) { ap = ` ap-${apps.length}`; apps.push({ label, off }); } };

  // Stack of fronts from `top` down: each row is { h, pair, pull: 'mid' | 'top' | 'bottom' }.
  const fronts = (x, w, top, rows) => {
    let y = top + 0.25;
    for (const r of rows) {
      const mid = x + w / 2;
      if (r.pair) {
        rect(x + 0.25, y, w / 2 - 0.375, r.h - 0.5, 'front' + paint);
        rect(mid + 0.125, y, w / 2 - 0.375, r.h - 0.5, 'front' + paint);
        const py = r.pull === 'bottom' ? y + r.h - 10.5 : y + 2;
        line(mid - 1.5, py, mid - 1.5, py + 8, 'pull'); // Berenson 9020-4055-P, 8" long
        line(mid + 1.5, py, mid + 1.5, py + 8, 'pull');
      } else {
        rect(x + 0.25, y, w - 0.5, r.h - 0.5, 'front' + paint);
        const py = r.pull === 'top' ? y + 3 : y + r.h / 2;
        if (r.one) { const oy = r.pull === 'top' ? y + 2 : y + r.h - 10.5; const ox = r.left ? x + 1.75 : x + w - 1.75; line(ox, oy, ox, oy + 8, 'pull'); } // one hinged door: pull on its right, or its left with `left` (wall cabinets' hinge side assumed)
        else line(mid - 4, py, mid + 4, py, 'pull');
      }
      y += r.h;
    }
  };
  const cabinet = (x, w, h) => { rect(x, FLOOR - h, w, h - TOE, 'box' + paint); rect(x, FLOOR - TOE, w, TOE, 'toe'); };

  let x = MARGIN;
  const face = BOX - TOE;
  for (const c of run) {
    if (c.kind === 'space') {
      c.x = x; x += c.w; continue;
    }
    paint = c.h ? ' alabaster' : '';
    if (c.kind === 'gap') {
      const h = c.h || BOX;
      tag(c.name || c.tag, c.off);
      c.ap = ap;
      if (c.fridge) { // Frigidaire PRFC2383AF: French doors over a freezer drawer, 68.3" body + hinge caps to c.h; split, handles and dispenser assumed
        const fx = x + 0.125, fw = c.w - 0.25, mid = x + c.w / 2, body = 68.3;
        rect(fx, FLOOR - body, fw, body, 'oven');
        for (const hx of [fx, fx + fw - 4]) rect(hx, FLOOR - h, 4, h - body, 'oven'); // hinge caps
        rect(fx, FLOOR - 3.5, fw, 3.5, 'toe'); // grille
        rect(fx + 0.25, FLOOR - 29.75, fw - 0.5, 26, 'oven'); // freezer drawer, 3.75"–29.75"
        rect(fx + 0.25, FLOOR - body + 0.25, fw / 2 - 0.375, body - 30.25, 'oven'); // doors, 30"–68.05"
        rect(mid + 0.125, FLOOR - body + 0.25, fw / 2 - 0.375, body - 30.25, 'oven');
        rect(x + 7, FLOOR - 52, 7, 11, 'window'); // ice and water dispenser on the left door, 41"–52"
        for (const px of [mid - 2.75, mid + 2]) rect(px, FLOOR - 64, 0.75, 24, 'faucet'); // door handles, 40"–64"
        rect(x + 4, FLOOR - 26.25, c.w - 8, 0.75, 'faucet'); // drawer handle
      } else if (c.dishwasher) { // Bosch SHV78CM3N, panel-ready: custom cabinet panel and pull over its toe kick; controls hide in the door's top edge
        rect(x, FLOOR - TOE, c.w, TOE, 'toe');
        fronts(x, c.w, FLOOR - BOX, [{ h: face, pull: 'top' }]);
      } else {
        rect(x, FLOOR - h, c.w, h, 'gap');
        text(x + c.w / 2, FLOOR - h / 2, c.tag, 'gaplabel');
      }
      ap = '';
    } else if (c.kind === 'panel') {
      rect(x, FLOOR - (c.h || BOX), c.w, (c.h || BOX) - (c.at || 0), 'box' + paint); // no `h`: a base end panel, under the counter; `at`: its bottom off the floor
      if (c.h >= CEILING) line(x, FLOOR - CEILING + 0.5, x + c.w, FLOOR - CEILING + 0.5, 'tick'); // the crown runs on across the panels at the fridge (2026-11-27)
    } else if (c.kind === 'pantry') {
      cabinet(x, c.w, c.h);
      const upper = 39, lower = c.h - TOE - upper; // top doors match a 39" wall cabinet
      fronts(x, c.w, FLOOR - c.h, [{ h: upper, pair: true, pull: 'bottom' }, { h: lower, pair: true }]);
    } else if (c.kind === 'oven') { // OVD3393 (cabinets.com cut-out sheet): 22 3/8" door pair at the top, 7 1/16" drawer over the toe kick
      cabinet(x, c.w, c.h);
      fronts(x, c.w, FLOOR - c.h, [{ h: 22.375, pair: true, pull: 'bottom' }]);
      fronts(x, c.w, FLOOR - 11.5625, [{ h: 7.0625 }]);
      const ow = 29.75, ox = x + (c.w - ow) / 2, top = FLOOR - 61, low = FLOOR - 38.625; // Bosch HBL87M53UC: 29 3/4" x 49" face from 12" to 61" off the floor (position assumed), 26 5/8" oven under the microwave
      tag(c.name || 'oven', c.off);
      rect(ox, top, ow, 22.375, 'oven');
      rect(ox + 8, top + 0.75, ow - 16, 2, 'window'); // control panel, size assumed
      line(ox + 3, top + 4.5, ox + ow - 3, top + 4.5, 'handle');
      rect(ox + 3, top + 6, ow - 6, 12, 'window'); // drop-down doors, window sizes assumed
      rect(ox, low, ow, 26.625, 'oven');
      line(ox + 3, low + 3.5, ox + ow - 3, low + 3.5, 'handle');
      rect(ox + 3, low + 6, ow - 6, 17.5, 'window');
      ap = '';
    } else {
      cabinet(x, c.w, BOX);
      if (c.kind === 'drawers') {
        const rest = (face - 6) / (c.n - 1);
        fronts(x, c.w, FLOOR - BOX, [{ h: 6 }, ...Array(c.n - 2).fill({ h: rest }), { h: rest, pull: 'top' }]);
      } else if (c.kind === 'door') fronts(x, c.w, FLOOR - BOX, [{ h: face, pull: 'top', one: c.one }]);
      else if (c.kind === 'sink') fronts(x, c.w, FLOOR - BOX, [{ h: 6 }, { h: face - 6, pair: true }]); // false front over doors
      else if (c.kind === 'base') fronts(x, c.w, FLOOR - BOX, [{ h: 6 }, { h: face - 6, pull: 'top' }]); // drawer over one door
      if (c.falseTop) text(x + c.w / 2 + 5, FLOOR - BOX + 3.3, 'false front', 'code start on'); // top row is a fixed front, labeled right of its pull
    }
    // Things hung above this item. Cabinet: { code, h, at: bottom off the floor, glass, w, dx: wider than the item, from its left end }; hood: { hood: true, w, h, at, chimney }; coffee maker: { coffee: true, w, h, at }; other appliance: { appliance, w, h, at, dx }; light bar: { light, w, h, at, inside }.
    for (const u of c.upper || []) {
      ap = '';
      if (u.coffee || u.appliance) tag(u.coffee ? 'coffee maker' : u.appliance, u.off);
      u.ap = ap;
      if (u.coffee) { // drip coffee maker, centered: { coffee: true, w, h, at: bottom off the floor }
        const cx = x + (c.w - u.w) / 2, top = FLOOR - u.at - u.h;
        rect(cx, top, u.w, u.h, 'oven');
        rect(cx + 1.5, top + u.h - 7, u.w - 3, 6, 'glass'); // carafe
        text(cx + u.w / 2, top + 3, 'coffee', 'code on');
        continue;
      }
      if (u.appliance) { // plain appliance box: { appliance: label, w, h, at: bottom off the floor, dx: offset from the left (default centered) }
        const ax = x + (u.dx ?? (c.w - u.w) / 2), top = FLOOR - u.at - u.h;
        rect(ax, top, u.w, u.h, 'oven');
        text(ax + u.w / 2, top + u.h / 2 + 0.8, u.appliance, 'code on');
        continue;
      }
      if (u.hood) { // island hood, centered: { hood: true, w, h: canopy height, at: canopy bottom off the floor, chimney: width }; chimney runs to the ceiling
        const top = FLOOR - u.at - u.h;
        rect(x + (c.w - u.chimney) / 2, FLOOR - CEILING, u.chimney, CEILING - u.at - u.h, 'oven');
        rect(x + (c.w - u.w) / 2, top, u.w, u.h, 'oven');
        text(x + c.w / 2, top - 2, 'hood', 'code on');
        continue;
      }
      if (u.spot) { // ceiling spotlight aimed straight down: { spot: true, w, h: head size, at: head bottom off the floor, dx: its center from the item's left end }; canopy and stem sizes as in model.html (assumed)
        const px = x + u.dx, top = FLOOR - u.at - u.h, ceil = FLOOR - CEILING;
        rect(px - 0.5, ceil + 1, 1, top - ceil - 1, 'front alabaster');
        rect(px - 2.5, ceil, 5, 1, 'front alabaster');
        rect(px - u.w / 2, top, u.w, u.h, 'front alabaster');
        text(px, FLOOR - u.at + 2.5, 'spot', 'code');
        continue;
      }
      if (u.riser) { // riser molding to the ceiling: { riser: true, h, at, w, dx }, behind the CROWN_MC7 cove crown that covers it (2026-11-27): a line at its 1/2" top flat
        const rx = x + (u.dx || 0), rw = u.w || c.w, top = FLOOR - u.at - u.h;
        rect(rx, top, rw, u.h, 'front alabaster');
        line(rx, top + 0.5, rx + rw, top + 0.5, 'tick');
        continue;
      }
      if (u.light) { rect(x + (c.w - u.w) / 2, FLOOR - u.at - u.h, u.w, u.h, u.inside ? 'hidden' : 'light'); continue; } // light bar, centered: { light: model, w, h, at: bottom off the floor, inside: in a cabinet, behind its door (dashed) }
      const top = FLOOR - u.at - u.h;
      paint = ' alabaster';
      rect(x + (u.dx || 0), top, u.w || c.w, u.h, 'box' + paint);
      fronts(x + (u.dx || 0), u.w || c.w, top, [u.one ? { h: u.h, one: true, left: u.left } : { h: u.h, pair: true, pull: 'bottom' }]);
      if (u.glass && u.one) rect(x + 2, top + 2, c.w - 4, u.h - 4.5, 'glass');
      else if (u.glass) for (const gx of [x + 2, x + c.w / 2 + 1.875]) rect(gx, top + 2, c.w / 2 - 3.875, u.h - 4.5, 'glass');
    }
    ap = '';
    // Upper cabinet codes in the margin above the ceiling, top cabinet first, the lowest nearest the drawing.
    const codes = (c.upper || []).filter(u => u.code).sort((a, b) => b.at - a.at);
    codes.forEach((u, i) => text(x + c.w / 2, FLOOR - CEILING - 2 - 3 * (codes.length - 1 - i), u.code, 'code'));
    if (c.cooktop) rect(x + (c.w - 30) / 2, FLOOR - BOX - TOP - 0.75, 30, 0.75, 'cooktop');
    if (c.faucet) { // { h, reach, back }, centered (Kohler spec sheet): a column 13" tall (from the sheet's drawing), then the exposed spring
      // arching up to h and over to the sprayhead, docked in front with 9 1/2" clear under it; seen end-on, the arch is one band.
      // Side lever: a black hub off the right side, a 3 5/16" brass lever up from its end at rest. Brass trim per the product photo:
      // the collar at the column top (the dock arm there is hidden behind the sprayhead), the sprayhead's top ring and button strip.
      const fx = x + c.w / 2, deck = FLOOR - BOX - TOP, top = deck - c.faucet.h;
      if (c.faucet.plate) rect(fx - c.faucet.plate.w / 2, deck - c.faucet.plate.t, c.faucet.plate.w, c.faucet.plate.t, 'faucet'); // escutcheon plate
      rect(fx - 1.25, deck - 0.5, 2.5, 0.5, 'faucet');
      rect(fx - 0.65, deck - 13, 1.3, 12.5, 'faucet');
      rect(fx - 0.5, top, 1, c.faucet.h - 13, 'faucet'); // hose inside the spring
      for (let y = deck - 13; y > top + 0.3; y -= 0.5) line(fx - 0.7, y, fx + 0.7, y - 0.25, 'coil');
      rect(fx - 0.72, deck - 13, 1.44, 1.25, 'brass'); // collar
      rect(fx + 0.65, deck - 5.6, 2.25, 1.2, 'faucet'); // lever hub
      rect(fx + 2.4, deck - 5 - 3.3125, 0.375, 3.3125, 'brass'); // lever
      rect(fx - 0.65, deck - 14, 1.3, 4.5, 'faucet'); // sprayhead
      rect(fx - 0.7, deck - 14, 1.4, 0.6, 'brass');
      rect(fx - 0.2, deck - 13, 0.4, 2, 'brass'); // buttons
    }
    if (c.bowl) { // undermount sink bowl, centered, dashed: { w, left, right: depth below the counter at each end (sloped bottom) }
      const l = x + (c.w - c.bowl.w) / 2, r = l + c.bowl.w, t = FLOOR - BOX;
      const cls = 'hidden';
      line(l, t, r, t, cls); line(r, t, r, t + c.bowl.right, cls);
      line(r, t + c.bowl.right, l, t + c.bowl.left, cls); line(l, t + c.bowl.left, l, t, cls);
    }
    if (c.receptacle) { // duplex receptacle centered on the cabinet (assumed): a vertical 2.75" x 4.5" plate centered at OUTLET, or `receptacleAt`, on the wall
      const r = { ...RECEPTACLE, at: c.receptacleAt || RECEPTACLE.at }, px = x + (c.w - r.w) / 2, top = FLOOR - r.at - r.h / 2;
      const behind = (c.upper || []).find(u => { // a countertop appliance stands in front of it: dashed
        const ax = x + (u.dx ?? (c.w - u.w) / 2);
        return (u.appliance || u.coffee) && ax <= px && ax + u.w >= px + r.w && u.at <= r.at - r.h / 2 && u.at + u.h >= r.at + r.h / 2;
      }) || (c.kind === 'gap' && c.h >= r.at + r.h / 2 && c); // or behind the fridge
      const plate = () => {
        rect(px, top, r.w, r.h, 'plate');
        for (const d of [0.6, 2.4]) rect(px + 0.6, top + d, 1.55, 1.5, 'outlet');
      };
      if (!behind) plate();
      else {
        ap = behind.ap || '';
        rect(px, top, r.w, r.h, 'hidden');
        if (ap) { ap = ap.replace('ap-', 'apoff-'); plate(); } // in plain view while the appliance is hidden
        ap = '';
      }
      text(px + r.w / 2, top - 0.4, '120v', 'dim volts');
    }
    if (c.airSwitch) { // InSinkErator STS-OO disposal air button on the counter: { dx: center from the item's left end, back: from the cabinet backs }
      // matte black STSButton, ring and button, 1 3/4" across and 3/4" tall (assumed; in a 1 1/2" hole, though it needs only 1 1/4") (2026-11-20)
      const bx = x + c.airSwitch.dx, deck = FLOOR - BOX - TOP;
      rect(bx - 0.875, deck - 0.25, 1.75, 0.25, 'soap');
      rect(bx - 0.6, deck - 0.75, 1.2, 0.5, 'soap');
      text(bx - 1.2, deck - 0.4, 'disposal', 'dim volts end');
    }
    if (c.soap) { // Kohler K-1895-BL soap dispenser, matte black (spec sheet): a 2" base, a 1" column 3 3/16" tall, the spout toward the viewer
      const sx = x + c.soap.dx, deck = FLOOR - BOX - TOP;
      rect(sx - 1, deck - 0.25, 2, 0.25, 'soap');
      rect(sx - 0.5, deck - 3.1875, 1, 2.9375, 'soap');
      text(sx + 1.2, deck - 0.4, 'soap', 'dim volts start');
    }
    for (const b of c.inside || []) { // hidden inside the cabinet, dashed: { label, w, h, at: center off the floor, dx: center from the item's left end, within: label inside the box }
      const side = Math.sign(c.w / 2 - b.dx), top = FLOOR - b.at - b.h / 2; // the label runs from the box's outer edge toward the cabinet's middle (centered when it's in the middle)
      rect(x + b.dx - b.w / 2, top, b.w, b.h, 'hidden');
      if (b.within) text(x + b.dx, top + b.h / 2 + 0.5, b.label, 'dim on'); // label inside the box
      else text(x + b.dx - side * b.w / 2, top - 1, b.label, `dim on ${['end', '', 'start'][side + 1]}`);
    }
    const dy = 6 * (c.drop || 0);
    if (c.name) text(x + c.w / 2, FLOOR + 5 + dy, c.name, 'name');
    text(x + c.w / 2, FLOOR + 8.5 + dy, c.code, 'code');
    text(x + c.w / 2, FLOOR + 11.5 + dy, `${c.w}"`, 'dim');
    line(x, FLOOR + 1, x, FLOOR + 12, 'tick');
    c.x = x;
    x += c.w;
  }

  // Countertop over each stretch of base-height items; 1" overhang only at the ends of the run.
  run.forEach((c, i) => {
    if (c.h || (i > 0 && !run[i - 1].h)) return;
    let j = i;
    while (j + 1 < run.length && !run[j + 1].h) j++;
    const o = opts.walls ? 0 : 1; // no overhang into a side wall
    const l = c.x - (i === 0 ? o : 0), r = run[j].x + run[j].w + (j === run.length - 1 ? o : 0);
    rect(l, FLOOR - BOX - TOP, r - l, TOP, 'counter');
  });
  if (opts.walls) rect(MARGIN + total, FLOOR - CEILING, WALL, CEILING, 'roomwall'); // stud wall at the run's right end

  // Elevation ruler on the right, off the floor; marks at the same height share a label.
  const rx = MARGIN + Math.max(total, 96) + 4 + (opts.walls ? WALL : 0);
  const marks = new Map();
  const mark = (at, label) => marks.set(at, [...new Set([...(marks.get(at) || []), label])]);
  mark(TOE, 'toe kick');
  mark(BOX + TOP, 'counter');
  if (run.some(c => c.receptacle && !c.receptacleAt)) mark(RECEPTACLE.at, 'receptacles');
  for (const c of run) if (c.receptacleAt) mark(c.receptacleAt, 'fridge receptacle');
  for (const c of run) if (c.faucet) mark(BOX + TOP + c.faucet.h, 'faucet');
  for (const u of run.flatMap(c => c.upper || [])) {
    if (u.hood) mark(u.at, 'hood');
    else if (u.spot) mark(u.at, 'spots');
    else if (u.code) mark(u.at + u.h, 'uppers');
  }
  mark(CEILING, 'ceiling');
  line(rx, FLOOR, rx, FLOOR - CEILING, 'dimline');
  for (const [m, labels] of marks) {
    line(rx - 1, FLOOR - m, rx + 1, FLOOR - m, 'tick');
    text(rx + 1.5, FLOOR - m + 0.7, `${m}" ${labels.join(', ')}`, 'dim ruler');
  }

  if (total) {
    line(x, FLOOR + 1, x, FLOOR + 12, 'tick');
    line(MARGIN, FLOOR + 15 + low, x, FLOOR + 15 + low, 'dimline');
    text(MARGIN + total / 2, FLOOR + 18.5 + low, `${total}"`, 'dim');
  } else {
    text(W / 2, FLOOR - 18, 'no cabinets yet', 'code');
  }
  line(0, FLOOR, W, FLOOR, 'floor');

  const svg = page(title, 'Front elevation', W, H, FLOOR, out, ['from the left end', 'off the floor']);
  if (!apps.length) return svg;
  const p = document.createElement('p');
  p.innerHTML = `<label><input type="checkbox" checked> <b>all appliances</b></label>` +
    apps.map((a, i) => ` <label><input type="checkbox"${a.off ? '' : ' checked'} data-i="${i}"> ${a.label}</label>`).join('');
  svg.before(p);
  const all = p.querySelector('input'), boxes = [...p.querySelectorAll('[data-i]')];
  const show = () => {
    for (const b of boxes) {
      for (const el of svg.querySelectorAll(`.ap-${b.dataset.i}`)) el.style.display = b.checked ? '' : 'none';
      for (const el of svg.querySelectorAll(`.apoff-${b.dataset.i}`)) el.style.display = b.checked ? 'none' : '';
    }
    all.checked = boxes.every(b => b.checked);
    all.indeterminate = !all.checked && boxes.some(b => b.checked);
  };
  for (const b of boxes) b.onchange = show;
  all.onchange = () => { for (const b of boxes) b.checked = all.checked; show(); };
  show();
  return svg;
}

// Draws one run in plan (top view), as if standing in the aisle looking down: the cabinet backs at the top, the fronts facing down,
// left to right as in the run's front sketch. It runs to just past the middle of the aisle. Depths are measured from the cabinet backs.
// opts.island: the island, with its back wall and the counter strip behind it; else the wall run, with the room wall behind it
// and the stud wall at its right (Coffee) end.
const { depth: DEPTH, front: FRONT, counter: COUNTER, aisle: AISLE, wall: WALL } = DIMS; // from ../kitchen.js
function plan(title, run, opts = {}) {
  const n = run.reduce((s, c) => s + c.w, 0), isl = opts.island;
  const low = 6 * Math.max(0, ...run.map(c => c.drop || 0)); // `drop: n` as in sketch()
  const MID = COUNTER + AISLE / 2; // the cabinet backs to the middle of the aisle
  const BACKY = MARGIN + 20 + low + (isl ? 19.75 : WALL), H = BACKY + MID + 12;
  const W = MARGIN * 2 + n + 40; // + the side wall, the dimmers and the ruler
  const out = [];
  const rect = (x, y, w, h, cls = '') => out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}"/>`);
  const line = (x1, y1, x2, y2, cls = '') => out.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>`);
  const text = (x, y, s, cls = '') => out.push(`<text x="${x}" y="${y}" class="${cls}">${s}</text>`);
  const circle = ([cx, cy], r, cls) => out.push(`<circle cx="${cx}" cy="${cy}" r="${r}" class="${cls}"/>`);
  // u along the run from its left end, v from the cabinet backs toward the aisle.
  const P = (u, v) => [MARGIN + u, BACKY + v];
  const box = (u, v, w, h, cls) => rect(...P(u, v), w, h, cls);
  const back = isl ? DIMS.islandBack : 0, walls = !isl; // back: counter past the cabinet backs (an item's own `back` wins); walls: a side wall at the counter's end, so no overhang
  let u = 0;
  for (const c of run) { c.u = u; u += c.w; }

  // Countertop over each stretch of base-height items; 1" overhang only at the ends of the run.
  run.forEach((c, i) => {
    if (c.h || (i > 0 && !run[i - 1].h)) return;
    let j = i;
    while (j + 1 < run.length && !run[j + 1].h) j++;
    const o = walls ? 0 : 1;
    const l = c.u - (i === 0 ? o : 0), r = run[j].u + run[j].w + (j === run.length - 1 ? o : 0);
    box(l, 0, r - l, COUNTER, 'counter top');
    for (let k = i; k <= j; k++) { // counter behind the cabinet backs: c.back, else the run's back; neighbors with the same depth share a piece
      const d = run[k].back ?? back;
      if (!d || (k > i && (run[k - 1].back ?? back) === d)) continue;
      let m = k;
      while (m < j && (run[m + 1].back ?? back) === d) m++;
      const bl = k === i ? l : run[k].u, br = m === j ? r : run[m].u + run[m].w;
      box(bl, -d, br - bl, d, 'counter top');
    }
  });
  const labelY = MARGIN - 2;
  for (const c of run) {
    if (c.kind === 'space') continue;
    const mid = (v) => P(c.u + c.w / 2, v);
    if (c.kind === 'gap') { // c.d: how far the appliance stands from the wall (default flush with the cabinets)
      box(c.u, 0, c.w, c.d || DEPTH, c.h ? 'oven' : 'gap');
      const [tx, ty] = mid((c.d || DEPTH) / 2);
      text(tx, ty + 1, c.tag, 'gaplabel on');
    } else box(c.u, 0, c.w, DEPTH, c.h ? 'box alabaster' : 'hidden'); // base cabinets sit under the counter
    if (c.cooktop) { // Bosch NIT8061UC: 31" x 21 1/4", centered along the cabinet, 2" back from centered on the counter
      const cu = c.u + (c.w - 31) / 2, cv = DIMS.cooktopV - 21.25 / 2; // centered 10 1/2" from the cabinet backs: 2" back from centered on the 25" counter (2026-10-27), kept when it grew to 25 3/4" (2026-11-05)
      box(cu, cv, 31, 21.25, 'cooktop');
      for (const [du, dv] of [[8, 6], [23, 6], [8, 15.25], [23, 15.25]]) circle(P(cu + du, cv + dv), 4, 'burner');
    }
    if (c.receptacle) box(c.u + (c.w - 2.75) / 2, 0, 2.75, 0.25, 'plate'); // on the wall face, over the counter
    if (c.backReceptacle) box(c.u + ((c.inside || []).find(b => b.label === '120v' && b.at > 20)?.dx ?? c.w / 2) - 1.375, -WALL - 0.25, 2.75, 0.25, 'plate'); // vertical plate on the island's back wall
    if (c.airSwitch) circle(P(c.u + c.airSwitch.dx, c.airSwitch.back), 0.875, 'soap'); // STS-OO disposal button, matte black STSButton
    if (c.soap) { // Kohler K-1895-BL soap dispenser: 2" base, spout 3 7/16" toward the front
      const [x1, y1] = P(c.u + c.soap.dx, c.soap.back), [x2, y2] = P(c.u + c.soap.dx, c.soap.back + 3.4375);
      line(x1, y1, x2, y2, 'pump');
      circle([x1, y1], 1, 'soap');
    }
    if (c.topOutlet) circle(P(c.u + c.topOutlet.dx, c.topOutlet.back), 1.39, 'soap'); // Pass & Seymour CP498TR20BK-BK countertop receptacle: matte black lid 2.78" across, 2 1/4" hole
    if (c.kind === 'sink') box(c.u + (c.w - 33.5) / 2, 4, 33.5, 19, 'sinkbowl'); // Ruvati RVH6222ST: 33.5" x 19" outer, 4"–23" from the cabinet backs, 2" from the counter front
    if (c.faucet) { // hole c.faucet.back in front of the cabinet backs, spout reaching c.faucet.reach toward the front
      const [x1, y1] = mid(c.faucet.back), [x2, y2] = mid(c.faucet.back + c.faucet.reach);
      const pl = c.faucet.plate; // escutcheon plate, rounded ends, long side along the run
      if (pl) out.push(`<rect x="${x1 - pl.w / 2}" y="${y1 - pl.d / 2}" width="${pl.w}" height="${pl.d}" rx="${pl.d / 2}" class="faucet"/>`);
      line(x1, y1, x2, y2, 'spout');
      circle([x1, y1], 1.25, 'faucet');
      circle([x2, y2], 0.65, 'brass');
    }
    // Upper cabinets, dotted: x.d deep, else 12"; x.w wide from x.dx, else the item's width.
    const ups = (c.upper || []).filter(x => x.code), ud = Math.max(0, ...ups.map(x => x.d || 12));
    if (ud) box(c.u + (ups[0].dx || 0), 0, ups[0].w || c.w, ud, 'upper');
    const [tx] = mid(0);
    const dy = 6 * (c.drop || 0);
    if (c.name) text(tx, labelY + 5 + dy, c.name, 'name');
    text(tx, labelY + 8.5 + dy, c.code, 'code');
    text(tx, labelY + 11.5 + dy, `${c.w}"`, 'dim');
    line(P(c.u, 0)[0], labelY + 1, P(c.u, 0)[0], labelY + 12, 'tick');
  }
  const [x0] = P(0, 0), [x1] = P(n, 0);
  line(x1, labelY + 1, x1, labelY + 12, 'tick');
  line(x0, labelY + 15 + low, x1, labelY + 15 + low, 'dimline');
  text((x0 + x1) / 2, labelY + 18.5 + low, `${n}"`, 'dim');

  if (isl) rect(MARGIN, BACKY - WALL, n, WALL, 'hidden'); // the island's back wall (2x4 studs, 1/2" drywall each side), under the counter
  else {
    rect(MARGIN, BACKY - WALL, n + WALL, WALL, 'roomwall'); // the room wall behind the wall run
    rect(MARGIN + n, BACKY, WALL, DEPTH, 'roomwall'); // stud wall at the Coffee end, as deep as the cabinets
    // Lighting controls, 4-gang plates (8.19" wide, assumed) centered on the 24" depth at 48": Caseta dimmers on the side wall's outside face by Coffee,
    // Picos on a 3/4" backer block (9" across, assumed) on the TEPD2493 decorative door by the fridge (2026-11-27).
    rect(MARGIN - 0.75, BACKY + DEPTH / 2 - 4.5, 0.75, 9, 'box alabaster');
    for (const [x, label] of [[MARGIN + n + WALL, '4 dimmers'], [MARGIN - 1, '4 Picos']]) {
      rect(x, BACKY + DEPTH / 2 - 4.1, 0.25, 8.19, 'plate');
      const tx = x < MARGIN ? x - 1 : x + 3; // label runs along the wall, outside it (rotated glyphs sit left of tx)
      out.push(`<text x="${tx}" y="${BACKY + DEPTH / 2}" class="dim" transform="rotate(-90 ${tx} ${BACKY + DEPTH / 2})">${label}</text>`);
    }
  }

  // Depth ruler on the right, from the cabinet backs.
  const rx = MARGIN + n + (isl ? 7 : WALL + 10); // clear of the side wall and the dimmers
  const marks = [[0, isl ? 'cabinet backs' : 'wall'], [DEPTH + FRONT, 'cabinet fronts'], [MID, `middle of the ${AISLE}" aisle`]];
  line(rx, BACKY - (isl ? WALL : 0), rx, BACKY + MID, 'dimline');
  if (isl) { line(rx - 1, BACKY - WALL, rx + 1, BACKY - WALL, 'tick'); text(rx + 1.5, BACKY - WALL + 0.7, `back wall, ${WALL}" behind`, 'dim ruler'); }
  for (const [m, label] of marks) {
    line(rx - 1, BACKY + m, rx + 1, BACKY + m, 'tick');
    text(rx + 1.5, BACKY + m + 0.7, `${m}" ${label}`, 'dim ruler');
  }
  // opts.extra: draws more on top (out: raw svg strings), given the page x of a u and the page y of a v (as in P).
  opts.extra?.({ out, text, x: u => P(u, 0)[0], y: v => P(0, v)[1] });
  if (opts.raw) return { out, oy: BACKY }; // the shapes only, to place in another drawing (the New layout)
  return page(title, `Plan of the ${isl ? 'island' : 'wall run'}`, W, H, BACKY, out, ['from the left end', isl ? 'from the cabinet backs' : 'from the wall', -1]);
}

// Adds a drawing to the page as a <section> (id: the title, e.g. #wall-front), on graph paper with bold lines every BOLD" from (MARGIN, oy).
// axes: how to say x (from MARGIN, or from axes[3]) and y (up from oy) in the tape measure's readout. Returns the svg.
const REV = 'V · 2026-12-03'; // revision and date printed on every sheet; bump both when a sheet changes
function page(title, view, W, H, oy, out, axes) {
  const n = document.querySelectorAll('section.sketch').length; // keeps the pattern ids apart when a page has several drawings
  const [rev, date] = REV.split(' · ');
  for (const e of document.querySelectorAll('[data-rev]')) e.innerHTML = `<b>Revision ${rev}</b> · ${date}`; // the page's revision line under its h1
  const section = document.createElement('section');
  section.className = 'sketch';
  section.id = title.toLowerCase().replace(/ /g, '-'); // 'Wall front' → #wall-front
  section.innerHTML = (n ? '' : `
    <style>
      body { margin: 24px; background: var(--paper); color: var(--ink); font-family: system-ui, sans-serif; }
      h1, h2 { margin: 0; } section.sketch { margin-top: 32px; } p { margin: 4px 0 16px; color: var(--muted); } a { color: var(--link); }
      svg { width: 100%; height: auto; background: var(--sheet); box-shadow: 0 1px 4px #0002; cursor: crosshair; touch-action: pinch-zoom; user-select: none; -webkit-user-select: none; }
      .readout { min-height: 1.5em; font-variant-numeric: tabular-nums; } .readout b { color: var(--ink); }
      button { font: inherit; margin-left: 8px; padding: 0 8px; }
      .grid { fill: none; stroke: var(--grid); stroke-width: 0.1; } .ft { stroke: var(--grid-bold); stroke-width: 0.2; }
      .box { fill: #ebeae6; stroke: #223; stroke-width: 0.3; }
      .front { fill: #ebeae6; stroke: #223; stroke-width: 0.2; } /* Colonial Maple Alabaster, every cabinet (2026-11-19) */
      .alabaster { fill: #ebeae6; } /* Colonial Maple Alabaster: the tall items and upper cabinets */
      .toe { fill: #556; } .counter { fill: #8a8f99; stroke: #223; stroke-width: 0.2; }
      .roomwall { fill: #e4dccb; stroke: #223; stroke-width: 0.25; }
      .cooktop { fill: #111; stroke: var(--muted); stroke-width: 0.1; } .burner { fill: none; stroke: #667; stroke-width: 0.3; }
      .top { fill: #e9eaed; } .hidden { fill: none; stroke: #223; stroke-width: 0.2; stroke-dasharray: 1 0.6; }
      .faucet { fill: #2b2b2b; stroke: #b08d57; stroke-width: 0.2; } .spout { stroke: #2b2b2b; stroke-width: 1.375; } .soap { fill: #2b2b2b; } .pump { stroke: #2b2b2b; stroke-width: 0.5; }
      .brass { fill: #b08d57; stroke: #223; stroke-width: 0.1; } .coil { stroke: #2b2b2b; stroke-width: 0.2; }      .sinkbowl { fill: #c9ccd2; stroke: #223; stroke-width: 0.3; }
      .upper { fill: none; stroke: #223; stroke-width: 0.3; stroke-dasharray: 0.01 0.8; stroke-linecap: round; } .pull { stroke: #e07000; stroke-width: 0.4; stroke-linecap: round; } .handle { stroke: #2b2b2b; stroke-width: 0.4; stroke-linecap: round; } /* cabinet pulls orange on the sketches (2026-11-05); the oven's handles stay black */
      .oven { fill: #c9ccd2; stroke: #223; stroke-width: 0.25; } .window { fill: #3a3f4a; }
      .glass { fill: #dbe9f2; stroke: #223; stroke-width: 0.15; }
      .light { fill: #fff6d8; stroke: #223; stroke-width: 0.15; } .chrome { fill: #c9ccd2; stroke: #223; stroke-width: 0.1; } .plate { fill: #fff; stroke: #223; stroke-width: 0.15; } .outlet { fill: #fffdf7; stroke: #223; stroke-width: 0.1; }
      .gap { fill: none; stroke: #223; stroke-width: 0.25; stroke-dasharray: 1.5 1; }
      .floor { stroke: var(--ink); stroke-width: 0.4; } .tick, .dimline { stroke: var(--muted); stroke-width: 0.15; }
      text { text-anchor: middle; font-size: 2.4px; fill: var(--ink); paint-order: stroke; stroke: var(--sheet); stroke-width: 0.4; } /* halo: labels cross both the sheet and light cabinets */
      .volts { font-size: 1.6px; stroke-width: 0.5; } text.on, text.volts { fill: #223; stroke: #fff; } /* on a light material, not the sheet */
      .start { text-anchor: start; } .end { text-anchor: end; } .name { font-weight: 700; } .code { font-size: 2.2px; } .dim { font-size: 2px; fill: var(--muted); }
      .zone { fill: var(--green); font-weight: 700; } .lamp { fill: #e07000; font-weight: 700; font-size: 2.25px; } /* the top views */
      .gaplabel { font-size: 3px; fill: var(--muted); } .ruler { text-anchor: start; }
      .tapes { pointer-events: none; } .tape .blade { pointer-events: visiblePainted; cursor: pointer; }
      .blade { fill: #f5c400; fill-opacity: 0.85; } .tick-mark { stroke: #223; stroke-width: 1px; vector-effect: non-scaling-stroke; }
      .hook { fill: #223; } .chip { fill: #223; } .chip-text { fill: #fffdf7; stroke: none; font-weight: 700; font-variant-numeric: tabular-nums; }
      .chip-text.sub { font-weight: 400; }
      .snapped { stroke: var(--ink); stroke-width: 2.5px; vector-effect: non-scaling-stroke; }
      .snap-pt { fill: none; stroke: var(--ink); stroke-width: 1.5px; vector-effect: non-scaling-stroke; }
    </style>`) + `
    <h2>${title}</h2>
    <p>${view} · 1 square = 6" · bold line = ${BOLD}" · <b>Revision ${REV}</b></p>
    <p class="readout"><span class="readout-text">Drag on the drawing to measure. It snaps to edges; Shift keeps it level or plumb.</span><button class="clear" hidden>Clear tapes</button></p>
    <svg viewBox="0 0 ${W} ${H}" width="${W * PX}" height="${H * PX}">
      <defs>
        <pattern id="sq${n}" width="${SQ}" height="${SQ}" patternUnits="userSpaceOnUse">
          <path d="M ${SQ} 0 L 0 0 0 ${SQ}" class="grid"/></pattern>
        <pattern id="ft${n}" x="${axes[3] ?? MARGIN}" y="${oy}" width="${BOLD}" height="${BOLD}" patternUnits="userSpaceOnUse">
          <rect width="${BOLD}" height="${BOLD}" fill="url(#sq${n})"/>
          <path d="M ${BOLD} 0 L 0 0 0 ${BOLD}" class="grid ft"/></pattern>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#ft${n})"/>
      ${out.join('\n')}
      <g class="tapes"></g>
    </svg>`;
  document.body.append(section);
  const svg = section.querySelector('svg');
  tape(svg, oy, axes);
  return svg;
}

// Tape measure: drag on the drawing to measure. Ends snap to the nearest rect or line edge within 8 screen px,
// else to 1/8"; a drag within ~8° of level or plumb locks to it (Shift always locks). Tap a tape to remove it, Esc clears.
function tape(svg, oy, [xLabel, yLabel, sy = 1, ox = MARGIN, sx = 1]) { // sy: -1 when y is measured down from oy; ox: where x is measured from; sx: -1 when x is measured leftward
  const g = svg.querySelector('.tapes'), readout = svg.parentNode.querySelector('.readout-text'), clear = svg.parentNode.querySelector('.clear');
  const hint = readout.textContent;
  // Edges: vertical { at: x, from: y1, to: y2 } and horizontal { at: y, from: x1, to: x2 }.
  const vs = [], hs = [];
  for (const el of svg.querySelectorAll(':scope > rect[class], :scope > line')) {
    const v = n => el[n].baseVal.value;
    if (el.tagName === 'rect') {
      const [x, y, w, h] = ['x', 'y', 'width', 'height'].map(v);
      vs.push({ at: x, from: y, to: y + h, el }, { at: x + w, from: y, to: y + h, el });
      hs.push({ at: y, from: x, to: x + w, el }, { at: y + h, from: x, to: x + w, el });
    } else {
      const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map(v);
      if (x1 === x2) vs.push({ at: x1, from: Math.min(y1, y2), to: Math.max(y1, y2), el });
      if (y1 === y2) hs.push({ at: y1, from: Math.min(x1, x2), to: Math.max(x1, x2), el });
    }
  }
  const scale = () => 1 / svg.getScreenCTM().a; // drawing inches per screen px
  const at = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const snap = p => {
    const t = 8 * scale();
    const near = (list, a, b) => list.reduce((best, e) => {
      const d = Math.abs(e.at - a);
      return e.el.style.display !== 'none' && d < t && d < (best ? Math.abs(best.at - a) : t) && b > e.from - t && b < e.to + t ? e : best;
    }, null);
    const ex = near(vs, p.x, p.y), ey = near(hs, p.y, p.x), r = v => Math.round(v * 8) / 8;
    return { x: ex ? ex.at : r(p.x), y: ey ? ey.at : r(p.y), ex, ey };
  };
  const lock = (a, p, shift) => {
    const dx = Math.abs(p.x - a.x), dy = Math.abs(p.y - a.y);
    if (!shift && dy > dx * 0.15 && dx > dy * 0.15) return p;
    return dy < dx ? { ...p, y: a.y, ey: null } : { ...p, x: a.x, ex: null };
  };
  // Inches to the nearest 1/16, the way a tape reads; ≈ when the true value is off the 1/16 marks.
  const fmt = v => {
    const s = Math.round(Math.abs(v) * 16), whole = Math.floor(s / 16);
    let n = s % 16, d = 16;
    while (n && n % 2 === 0) { n /= 2; d /= 2; }
    const exact = Math.abs(Math.abs(v) - s / 16) < 0.001;
    return `${exact ? '' : '≈ '}${v < 0 && s ? '−' : ''}${whole || !n ? whole : ''}${n ? `${whole ? ' ' : ''}${n}/${d}` : ''}"`;
  };
  const where = p => `${fmt(sx * (p.x - ox))} ${xLabel} · ${fmt(sy * (oy - p.y))} ${yLabel}`;
  const size = ({ a, b }) => {
    const dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y);
    return [fmt(Math.hypot(dx, dy)), dx && dy ? `${fmt(dx)} across · ${fmt(dy)} ${sy < 0 ? 'deep' : 'up'}` : ''];
  };

  const tapes = [];
  let drag = null, hover = null;
  const draw = () => {
    const k = scale(), bw = 14 * k, out = [];
    const mark = p => {
      if (p.ex) out.push(`<line x1="${p.ex.at}" y1="${p.ex.from}" x2="${p.ex.at}" y2="${p.ex.to}" class="snapped"/>`);
      if (p.ey) out.push(`<line x1="${p.ey.from}" y1="${p.ey.at}" x2="${p.ey.to}" y2="${p.ey.at}" class="snapped"/>`);
      out.push(`<rect x="${p.x - 4 * k}" y="${p.y - 4 * k}" width="${8 * k}" height="${8 * k}" class="snap-pt"/>`);
    };
    const blade = (t, i) => {
      const { a, b } = t, L = Math.hypot(b.x - a.x, b.y - a.y);
      if (L < 0.01) return;
      const deg = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      const step = k <= 0.25 ? 1 : 6; // a tick every inch when an inch is at least 4 px on screen
      const ticks = [];
      for (let s = step; s < L - 0.01; s += step) ticks.push(`M ${s} ${-bw / 2} v ${bw * (s % 12 ? s % 6 ? 0.25 : 0.4 : 0.6)}`);
      out.push(`<g class="tape" data-i="${i}" transform="translate(${a.x} ${a.y}) rotate(${deg})">
        <rect x="0" y="${-bw / 2}" width="${L}" height="${bw}" class="blade"/>
        <path d="${ticks.join(' ')}" class="tick-mark"/>
        <rect x="${-2.5 * k}" y="${-bw / 2 - 3 * k}" width="${2.5 * k}" height="${bw + 6 * k}" class="hook"/>
        <rect x="${L}" y="${-bw / 2 - 3 * k}" width="${1.5 * k}" height="${bw + 6 * k}" class="hook"/></g>`);
      const [main, sub] = size(t), fs = 11 * k, w = Math.max(main.length, sub.length * 0.85) * fs * 0.6 + 12 * k;
      const h = (sub ? 2.4 : 1.4) * fs, cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
      out.push(`<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" class="chip"/>
        <text x="${cx}" y="${cy - h / 2 + fs * 1.05}" class="chip-text" style="font-size:${fs}px">${main}</text>`);
      if (sub) out.push(`<text x="${cx}" y="${cy - h / 2 + fs * 2.1}" class="chip-text sub" style="font-size:${fs * 0.85}px">${sub}</text>`);
    };
    tapes.forEach(blade);
    if (drag) { blade(drag, -1); mark(drag.a); mark(drag.b); } else if (hover) mark(hover);
    g.innerHTML = out.join('');
    clear.hidden = !tapes.length;
    if (drag) readout.innerHTML = `Tape <b>${size(drag).filter(Boolean).join(' · ')}</b>`;
    else if (hover) readout.textContent = where(hover);
    else readout.textContent = tapes.length ? `${tapes.length} tape${tapes.length > 1 ? 's' : ''} on the drawing. Tap a tape to remove it.` : hint;
  };

  svg.addEventListener('pointerdown', e => {
    if (e.button) return;
    svg.setPointerCapture(e.pointerId);
    const p = snap(at(e));
    drag = { a: p, b: p, hit: e.target.closest('.tape'), x0: e.clientX, y0: e.clientY };
    draw();
  });
  svg.addEventListener('pointermove', e => {
    const p = snap(at(e));
    if (drag) drag.b = lock(drag.a, p, e.shiftKey); else if (e.pointerType === 'mouse') hover = p;
    draw();
  });
  svg.addEventListener('pointerup', e => {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 4) tapes.push({ a: drag.a, b: drag.b });
    else if (drag.hit) tapes.splice(+drag.hit.dataset.i, 1); // a tap on a tape removes it
    drag = null;
    hover = e.pointerType === 'mouse' ? snap(at(e)) : null;
    draw();
  });
  svg.addEventListener('pointercancel', () => { drag = null; draw(); });
  svg.addEventListener('pointerleave', () => { if (!drag) { hover = null; draw(); } });
  clear.addEventListener('click', () => { tapes.length = 0; draw(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { tapes.length = 0; drag = null; draw(); } });
  addEventListener('resize', draw);
}

// Shared by the sheet pages (moved from drawings/sketches.html, 2026-11-29).
// The runs, from ../kitchen.js; the plans mark the work areas and the lights.
const { island, wall } = RUNS;
for (const run of [island, wall]) { let u = 0; for (const c of run) { c.u = u; u += c.w; } } // each plan needs the other run's positions too
const I = Object.fromEntries(island.map(c => [c.name, c])), Wl = Object.fromEntries(wall.filter(c => c.name).map(c => [c.name, c]));
const mid = (a, b = a) => (a.u + b.u + b.w) / 2; // middle of a, or of a through b
const wallLen = wall.reduce((s, c) => s + c.w, 0);
// A: four lights down the middle of the aisle, evenly spaced along the island (2026-11-11): 24", 72", 120", 168" (the wall run faces the island, so its u runs the other way).
const A = [1, 3, 5, 7].map(k => DIMS.islandLen * k / 8);
const AISLE_MID = COUNTER + AISLE / 2;
// Lights in island [u, v]: T over the island counter, A down the middle of the aisle.
const T = [mid(I.spices), I.trash.u, mid(I.sink), I['cabinet a'].u].map(u => [u, 18]);
const AL = A.map(u => [u, AISLE_MID]);
// The fixtures, dotted (on the ceiling) and always shown: the Halo trim 7 1/2" across (assumed), the VANoopee's 5" canopy (as in drawings/model.js).
const HALO = 3.75, SPOT = 2.5;
const fixtures = (lights, r, px, py) => lights.map(([u, v]) => `<circle class="upper" cx="${px(u)}" cy="${py(v)}" r="${r}"/>`);
// The light legend over a plan: a checkbox per light group (and the 74" people on the island top), off by default (2026-11-29: each page's on its own).
// A light turned off hides its marks, arrows and shadows; people turned off hide themselves and all the shadows.
const legend = (svg, people) => {
  svg.insertAdjacentHTML('beforebegin', `<style>.legend { color: #e07000; } .lights label { display: block; } .zone, .lamp { paint-order: stroke; stroke: var(--sheet); stroke-width: 0.6; }
  svg .off, svg:has(.person.off) .shadow { display: none; }</style>
  <p class="lights"><label><input type="checkbox" data-light="T"> <b class="legend">task</b> light (ceiling spot; shadows figured from the ceiling)</label><label><input type="checkbox" data-light="A"> <b class="legend">ambient</b> light</label>
  <label><input type="checkbox" data-light="X"> <b class="legend">accent</b> light (toe kick, inside the glass cabinets)</label><label><input type="checkbox" data-light="UC"> <b class="legend">under-cabinet</b> light</label>${people ? '<label><input type="checkbox" data-light="people"> 74" people</label>' : ''}</p>`);
  for (const box of svg.parentElement.querySelectorAll('[data-light]')) {
    box.onchange = () => svg.querySelectorAll(`.l-${box.dataset.light}`).forEach(el => el.classList.toggle('off', !box.checked));
    box.onchange();
  }
};
