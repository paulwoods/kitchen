// The 3D model, shared by model.html (both runs), island.html and wall.html (2026-11-29). A classic script, so it loads from file:;
// its page sets data-run="island" or "wall" on the script tag to show only that run, and declares the import map for three.
const RUN = document.currentScript.dataset.run; // undefined: both runs
(async () => {
const THREE = await import('three');
const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');

const { island, wall } = RUNS; // the runs, from ../kitchen.js

const { toe: TOE, box: BOX, top: TOP, ceiling: CEILING, outlet: OUTLET, depth: DEPTH, front: FRONT, counter: COUNTER, aisle: AISLE, cooktopV: CV } = DIMS; // from ../kitchen.js
const UPPER = 12, APPLIANCE = 14, HOOD = 23.625; // wall cabinet depth; appliance depth assumed; hood depth per the Proline PLFI 544-42 sheet (its curved glass top not drawn)
const len = run => run.reduce((s, c) => s + c.w, 0);
const total = Math.max(len(island), len(wall));
const ZWALL = 2 * COUNTER + AISLE; // the island's back is at z = 0, the room wall at ZWALL

const scene = new THREE.Scene();
scene.background = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue('--paper').trim());
document.addEventListener('themechange', () => scene.background.set(getComputedStyle(document.documentElement).getPropertyValue('--paper').trim())); // the light/dark button in ../nav.js
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
const M = {
  box: mat('#6d8390'), front: mat('#6d8390'), base: mat('#6d8390'), wall: mat('#bec6bd'), alabaster: mat('#6d8390'), fixture: mat('#ebeae6'), // Haven Harbor blue on every cabinet (budget plan, 2026-12-07; `alabaster` keeps its name); the island's back wall stays painted Haze
  toe: mat('#556'), counter: mat('#ecebe6', { roughness: 0.3 }),
  steel: mat('#c9ccd2', { metalness: 0.5, roughness: 0.4 }), black: mat('#1b1b1b', { roughness: 0.3 }), brass: mat('#b08d57', { metalness: 0.6, roughness: 0.35 }),
  glass: mat('#bcd7e8', { transparent: true, opacity: 0.5 }), ring: mat('#8a8f99', { roughness: 0.4 }), drain: mat('#4a4d52', { metalness: 0.5, roughness: 0.4 }), pull: mat('#2b2b2b'), slot: mat('#000000'), rack: mat('#d6d8dc', { metalness: 0.3 }), tray: mat('#6e7177'), disposal: mat('#55595f', { roughness: 0.6 }), purple: mat('#7a5bbf'), plate: mat('#ffffff'), drawer: mat('#dcc6a0'), // drawer boxes: natural wood (assumed)
  light: mat('#fff6d8', { emissive: '#fff1c0' }), wall: mat('#e9e4d8'), floor: mat('#dcc8a4'), // Flooret Soho, light oak; its herringbone map is added with the floor
};
const edges = new THREE.LineBasicMaterial({ color: '#223', transparent: true, opacity: 0.35 });
const geo = new THREE.BoxGeometry(1, 1, 1), edgeGeo = new THREE.EdgesGeometry(geo);
let group = scene; // where cube() and rod() put things
const stone = []; // the counter and backsplash boxes, for the slab photos
const appliances = []; // each run's appliance group
const lights = []; // the ceiling light fixtures (task spotlights with the island, ambient downlights in the scene), shown by the lights checkbox
const openings = []; // pivots of the doors and drawers that open on click
const SWING = 95 * Math.PI / 180, OUT = 21, SECONDS = 1; // door swing, drawer travel (full extension), time to open or close
const onSplash = []; // [plate on the wall, plate on the backsplash's face] over the counter
const cube = (x, y, z, w, h, d, m) => { // min corner, size
  const mesh = new THREE.Mesh(geo, m);
  mesh.scale.set(w, h, d);
  mesh.position.set(x + w / 2, y + h / 2, z + d / 2);
  mesh.add(new THREE.LineSegments(edgeGeo, edges));
  group.add(mesh);
  if (m === M.counter) stone.push(mesh);
  return mesh;
};
const rod = (a, b, r, m, r2 = r) => { // cylinder from point a (radius r) to point b (radius r2)
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, A.distanceTo(B), 16), m);
  mesh.position.copy(A).add(B).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  group.add(mesh);
};
// Cove crown profile, 3" × 3" (CROWN_MC7; the curve assumed): x out from the wall it's nailed to, y up; a 1/2" flat at the bottom, the cove, a 1/2" flat at the ceiling
const COVE = new THREE.Shape().moveTo(0, 0).lineTo(0.5, 0).absarc(3, 0, 2.5, Math.PI, Math.PI / 2, true).lineTo(3, 3).lineTo(0, 3).lineTo(0, 0);
const crown = (at, along, out, L, a = 0, b = 0) => { // a crown L long along its back face from point `at`, running along the unit vector `along`, facing `out`;
  // a, b: its start and end cut, 0 square, 1 a 45° outside miter (the face runs past the back by its depth), -1 an inside miter
  const g = new THREE.ExtrudeGeometry(COVE, { depth: L, bevelEnabled: false, curveSegments: 12 }), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) < L / 2 ? -a * p.getX(i) : L + b * p.getX(i));
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, M.alabaster);
  mesh.matrixAutoUpdate = false; // the profile's x goes `out`, its y up, the extrusion `along`
  mesh.matrix.makeBasis(new THREE.Vector3(...out), new THREE.Vector3(0, 1, 0), new THREE.Vector3(...along)).setPosition(...at);
  group.add(mesh);
};
const ring = (p, r, m) => { // flat ring centered at p
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 6, 48), m);
  mesh.position.set(...p);
  mesh.rotation.x = Math.PI / 2;
  group.add(mesh);
};

// One run in its own coordinates: u along the run from its left end, v from the cabinet backs toward the aisle, y up from the floor.
// The island faces +z from its back at zBack; the wall run faces -z from the wall and reads right to left.
function side(run, flip, zBack, back = 0, walls = false) { // back: counter past the cabinet backs (an item's own `back` wins); walls: side walls at the ends, so no overhang
  const n = len(run); // the wall run is flipped about its own length, so its right end meets the island's left end
  const B = (u, v, y, w, d, h, m) => cube(flip ? n - u - w : u, y, flip ? zBack - v - d : zBack + v, w, h, d, m);
  const P = (u, v, y) => [flip ? n - u : u, y, flip ? zBack - v : zBack + v];
  const dir = (du, dv) => { const [a, , c] = P(du, dv, 0), [o, , q] = P(0, 0, 0); return [a - o, 0, c - q]; }; // a run direction in the world

  // A front that opens on click: its meshes go in a pivot at the hinge edge hu (sign -1 hinged on its left as seen from the aisle, +1 its right),
  // or, with no hu, a drawer that slides out OUT. The flip turns the wall run 180°, so the same signs hold there.
  // With hy, a door hinged along its bottom front edge at that height instead (the dishwasher), dropping flat toward the aisle.
  const pivoted = (at, axis, move, build) => { // what build() draws turns `move` about `axis` through point `at` (or slides by the vector `move`) on click
    const g = group, pivot = new THREE.Group(), home = new THREE.Vector3(...at);
    g.add(pivot); group = pivot; build(); group = g;
    for (const m of pivot.children) m.position.sub(home);
    pivot.position.copy(home);
    pivot.userData.front = { home, t: 0, to: 0, axis, move };
    openings.push(pivot);
  };
  const opening = (v, build, hu, sign, hy) => pivoted(P(hu ?? 0, hy == null ? v : v + 0.75, hy ?? 0), hy == null ? 'y' : 'x', // the flip turns a drop-down door's swing around
    hy != null ? (flip ? -1 : 1) * Math.PI / 2 : hu == null ? new THREE.Vector3(0, 0, flip ? -OUT : OUT) : sign * SWING, build);
  // Stack of fronts from `top` down, on the face at v; each row is { h, pair, pull: 'mid' | 'top' | 'bottom', glass, one, left, hinge: 'left', fixed, drop }.
  // `drop`: drops down on a hinge along its bottom edge, and is called to draw what's on the door's back.
  // A pair hinges on its outer edges, `one` door opposite its pull, `hinge: 'left'` on its left; a row with none of these is a drawer, unless `fixed` (a false front).
  const fronts = (u, w, top, rows, v = DEPTH) => {
    let y = top;
    for (const r of rows) {
      const m = alabaster ? M.alabaster : base ? M.base : M.front, y0 = y - r.h + 0.125, h = r.h - 0.25;
      const shaker = r.pair || r.one || r.hinge; // hinged doors (not drawers): shaker, 2 1/4" stiles and rails around a panel recessed 1/4"
      const door = (du, dw) => {
        if (!r.glass && !shaker) return B(du, v, y0, dw, 0.75, h, m);
        const f = 2.25; // stiles and rails 2 1/4" wide around a glass pane or the recessed panel
        for (const fx of [du, du + dw - f]) B(fx, v, y0, f, 0.75, h, m);
        for (const fy of [y0, y0 + h - f]) B(du + f, v, fy, dw - 2 * f, 0.75, f, m);
        if (r.glass) B(du + f, v + 0.25, y0 + f, dw - 2 * f, 0.125, h - 2 * f, M.glass);
        else B(du + f, v, y0 + f, dw - 2 * f, 0.5, h - 2 * f, m);
      };
      if (r.pair) {
        const py = r.pull === 'bottom' ? y - r.h + 2 : y - 10; // Berenson 9020-4055-P pulls, 8" long
        opening(v, () => { door(u + 0.125, w / 2 - 0.1875); B(u + w / 2 - 1.4375, v + 0.75, py, 0.5, 0.75, 8, M.pull); }, u + 0.125, -1);
        opening(v, () => { door(u + w / 2 + 0.0625, w / 2 - 0.1875); B(u + w / 2 + 0.9375, v + 0.75, py, 0.5, 0.75, 8, M.pull); }, u + w - 0.125, 1);
      } else if (r.one) { // one hinged door: pull on its right, or its left with `left` (wall cabinets' hinge side assumed)
        opening(v, () => { door(u + 0.125, w - 0.25); B(r.left ? u + 1 : u + w - 1.5, v + 0.75, r.pull === 'top' ? y - 10 : y - r.h + 2, 0.5, 0.75, 8, M.pull); },
          r.left ? u + w - 0.125 : u + 0.125, r.left ? 1 : -1);
      } else {
        const build = () => { door(u + 0.125, w - 0.25); B(u + w / 2 - 4, v + 0.75, r.hinge ? y - 1.5 : r.pull === 'top' ? y - 3 : y - r.h / 2, 8, 0.75, 0.5, M.pull); }; // a hinged door's pull centered on its 2 1/4" top rail
        if (r.fixed) build();
        else if (r.drop) opening(v, () => { build(); r.drop(y0, h); }, null, null, y0);
        else if (r.hinge) opening(v, build, u + 0.125, -1);
        else opening(v, () => { // drawer box on full-extension glides, 1/2" sides (sizes assumed)
          build();
          const bu = u + 1.25, bw = w - 2.5, by = y0 + 1, bh = h - 2.5;
          if (r.bins) { // trash pull-out: a tray with 3" sides, two 17 1/2 qt bins front to back, each with its opening on top (sizes assumed)
            for (const x of [bu, bu + bw - 0.5]) B(x, 1.5, by, 0.5, v - 1.5, 3, M.drawer);
            B(bu + 0.5, 1.5, by, bw - 1, v - 1.5, 0.75, M.drawer);
            for (const bv of [2.5, 12.5]) {
              B(u + (w - 10.5) / 2, bv, by + 0.75, 10.5, 9.5, 14, M.plate);
              B(u + (w - 9.5) / 2, bv + 0.5, by + 14.75, 9.5, 8.5, 0.05, M.drain);
            }
            return;
          }
          for (const x of [bu, bu + bw - 0.5]) B(x, 1.5, by, 0.5, v - 1.5, bh, M.drawer);
          B(bu + 0.5, 1.5, by, bw - 1, 0.5, bh, M.drawer);
          B(bu + 0.5, 2, by, bw - 1, v - 2, 0.5, M.drawer);
        });
      }
      y -= r.h;
    }
  };
  let base = false; // drawing a base-height item
  let alabaster = false; // drawing the pantry or an upper cabinet
  let inside = 0; // the next riser's crown starts this far in, past a `side` return, with an inside miter
  const hollow = (u, y, w, d, h, m, open) => { // box of 3/4" panels, open at the front (and the top with `open`)
    const t = 0.75;
    for (const x of [u, u + w - t]) B(x, 0, y, t, d, h, m);
    B(u + t, 0, y, w - 2 * t, t, h, m);
    B(u + t, t, y, w - 2 * t, d - t, t, m);
    if (!open) B(u + t, t, y + h - t, w - 2 * t, d - t, t, m);
  };
  const rack = (u, v, y, w, d, h, tine) => { // wire rack: a grid floor, posts and a rim around it, two rows of tines `tine` tall, front to back
    const wire = (a, b) => rod(P(...a), P(...b), 0.08, M.rack);
    for (let x = u; x <= u + w + 0.01; x += 1.5) wire([x, v, y], [x, v + d, y]);
    for (let z = v; z <= v + d + 0.01; z += 1.5) wire([u, z, y], [u + w, z, y]);
    for (const yy of [y + h / 2, y + h]) {
      for (const z of [v, v + d]) wire([u, z, yy], [u + w, z, yy]);
      for (const x of [u, u + w]) wire([x, v, yy], [x, v + d, yy]);
    }
    for (let x = u; x <= u + w + 0.01; x += 2) for (const z of [v, v + d]) wire([x, z, y], [x, z, y + h]);
    for (let z = v + 1.5; z < v + d; z += 2) for (const x of [u, u + w]) wire([x, z, y], [x, z, y + h]);
    for (const x of [u + w / 3, u + 2 * w / 3]) for (let z = v + 1; z < v + d; z += 1.5) wire([x, z, y], [x, z, y + tine]);
  };
  const cabinet = (u, w, h, open) => { hollow(u, TOE, w, DEPTH, h - TOE, alabaster ? M.alabaster : base ? M.base : M.box, open); B(u, 0, 0, w, DEPTH - 3, TOE, M.toe); };
  const trays = (u, w, top, n) => { // n roll-out trays evenly spaced from the cabinet floor up to `top`, 3 1/2" sides, set in 1" each side to clear the hinges (sizes assumed)
    const lo = TOE + 0.75, tu = u + 1.75, tw = w - 3.5, td = DEPTH - 2.5;
    for (let i = 0; i < n; i++) {
      const ty = lo + 1 + i * (top - lo) / n;
      B(tu, 1.5, ty, tw, td, 0.5, M.drawer);
      for (const x of [tu, tu + tw - 0.5]) B(x, 1.5, ty, 0.5, td, 3.5, M.drawer);
      for (const v of [1.5, 1.5 + td - 0.5]) B(tu + 0.5, v, ty, tw - 1, 0.5, 3.5, M.drawer);
    }
  };

  const appl = new THREE.Group(); // this run's appliances, shown by the appliances checkbox
  group.add(appl); appliances.push(appl);
  const into = build => { const g = group; group = appl; build(); group = g; };
  let u = 0;
  for (const c of run) { c.u = u; u += c.w; }
  const face = BOX - TOE;
  for (const c of run) {
    if (c.kind === 'space') {
      continue;
    }
    const { u, w } = c;
    base = !c.h;
    alabaster = c.kind === 'pantry' || c.kind === 'oven';
    if (c.kind === 'gap' && c.h) { // fridge: stainless box c.d deep, French doors over a freezer drawer
      into(() => {
      const d = c.d || DEPTH;
      B(u + 0.25, 0, 0, w - 0.5, d, c.h, M.steel);
      B(u + w / 2 - 0.1, d, 30, 0.2, 0.1, c.h - 30, M.black);
      B(u + 0.25, d, 30, w - 0.5, 0.1, 0.2, M.black);
      for (const px of [u + w / 2 - 2.5, u + w / 2 + 2]) B(px, d + 0.5, 40, 0.5, 1, 24, M.steel);
      B(u + 4, d + 0.5, 25, w - 8, 1, 0.5, M.steel);
      });
    } else if (c.kind === 'gap') { // dishwasher: panel-ready front over a toe kick
      into(() => {
        B(u, 0, 0, w, DEPTH - 3, TOE, M.toe);
        // Bosch SHV78CM3N (from the product photo; sizes assumed): the panel on the door, a steel liner with the dispenser on its back,
        // a steel tub, a lower and an upper wire rack and a gray third-rack tray at the top, all pushed in
        fronts(u, w, BOX, [{ h: face, pull: 'top', drop: (y0, h) => {
          B(u + 0.75, DEPTH - 1.5, y0 + 0.75, w - 1.5, 1.5, h - 1.5, M.steel);
          B(u + 1.5, DEPTH - 1.75, y0 + 1.5, w - 3, 0.25, h - 3, M.steel); // raised rim
          B(u + w / 2 - 3, DEPTH - 2, y0 + h * 0.5, 6, 0.25, 4, M.tray); // dispenser
        } }]);
        hollow(u + 0.5, TOE, w - 1, DEPTH - 1.5, BOX - 1 - TOE, M.steel);
        const ru = u + 1.5, rw = w - 3, rd = DEPTH - 3.5; // racks: inside the tub, 3/4" in from its back
        rack(ru, 1, 6.5, rw, rd, 7, 8);
        for (const wu of [ru + 1, ru + rw - 1]) for (const wv of [3, rd - 1]) rod(P(wu - 0.4, wv, 6), P(wu + 0.4, wv, 6), 0.6, M.tray); // wheels
        B(ru + rw - 6, rd - 4.5, 6.75, 5.5, 4.5, 7, M.tray); // cutlery basket, front right
        rack(ru, 1, 18, rw, rd, 5.5, 5);
        B(ru, 1, 29.5, rw, rd, 0.25, M.tray); // third rack: a shallow tray
        for (const tv of [1, rd + 0.75]) B(ru, tv, 29.75, rw, 0.25, 1.25, M.tray);
        for (const tu of [ru, ru + rw - 0.25]) B(tu, 1, 29.75, 0.25, rd, 1.25, M.tray);
      });
    } else if (c.kind === 'panel') {
      if (c.split) { // TEPD2493 decorative door on the run's open end (2026-11-27): two panels across, split at c.split, 2 1/4" stiles and rails around panels recessed 1/4"
        const f = 2.25, v0 = 0.75, D = 24, m = M.alabaster;
        for (const v of [v0, v0 + D / 2 - f / 2, v0 + D - f]) B(u, v, 0, w, f, c.h, m);
        for (const y of [0, c.split - f / 2, c.h - f]) B(u, v0 + f, y, w, D - 2 * f, f, m);
        B(u + 0.25, v0, 0, w - 0.25, D, c.h, m); // the panels, 1/4" behind the frame's face
      } else if (c.at) { // BEPD decorative door on an island end cabinet's finished side (2026-11-27): one panel, from `at` to the counter, 24" from the cabinet backs; 2 1/4" stiles and rails, the panel recessed 1/4" on the outer face
        const f = 2.25, m = M.alabaster, h = BOX - c.at, out = u ? 0 : 0.25; // the outer face: the left end's at u, the right end's at u + w
        for (const v of [0, DEPTH - f]) B(u, v, c.at, w, f, h, m);
        for (const y of [c.at, BOX - f]) B(u, f, y, w, DEPTH - 2 * f, f, m);
        B(u + out, f, c.at + f, w - 0.25, DEPTH - 2 * f, h - 2 * f, m);
      } else B(u, 0, 0, w, DEPTH + 0.75, c.h || BOX, M.alabaster); // no `h`: a base end panel, under the counter
      if (c.h >= CEILING) { // the crown runs on across the faces of the panels at the fridge (2026-11-27); at the run's open end it returns to the wall along the first tall panel's side, mitered
        const end = c === run.find(x => x.h >= CEILING);
        crown(P(u, DEPTH + 0.75, CEILING - 3), dir(1, 0), dir(0, 1), w, end ? 1 : 0);
        if (end) crown(P(u, 0, CEILING - 3), dir(0, 1), dir(-1, 0), DEPTH + 0.75, 0, 1);
      }
    } else if (c.kind === 'pantry') {
      cabinet(u, w, c.h);
      // inside (HH-U309024, budget plan 2026-12-07; spacing assumed): a fixed shelf at the door split, 54" in line with the uppers' bottoms, two adjustable shelves above it and two below; no roll-outs
      const top = c.h - 54, split = c.h - top, low = split - TOE;
      for (let i = 0; i < 3; i++) B(u + 0.75, 0.75, split - 0.75 + i * top / 3, w - 1.5, DEPTH - 1.5, 0.75, M.alabaster);
      for (let i = 1; i < 3; i++) B(u + 0.75, 0.75, TOE + i * low / 3, w - 1.5, DEPTH - 1.5, 0.75, M.alabaster);
      fronts(u, w, c.h, [{ h: top, pair: true, pull: 'bottom' }, { h: c.h - TOE - top, pair: true, pull: 'top' }]);
    } else if (c.kind === 'oven') { // HH-O339024 (vendor's picture; sizes read off it, assumed): door pair 60"–90", open bay 28 1/2"–58 1/2", three 6" drawers over the toe kick
      cabinet(u, w, c.h);
      for (const y of [28.5 - 0.75, 60 - 0.75, 75 - 0.75]) B(u + 0.75, 0.75, y, w - 1.5, DEPTH - 0.75, 0.75, M.alabaster); // the bay's floor, the shelf under the doors and one shelf behind them
      for (const x of [u, u + w - 1.5]) B(x, DEPTH, 28.5, 1.5, 0.75, 30, M.alabaster); // face frame stiles beside the bay
      B(u, DEPTH, 22.5, w, 0.75, 6, M.alabaster); // rail under the bay
      B(u, DEPTH, 58.5, w, 0.75, 1.5, M.alabaster); // rail over it
      fronts(u, w, c.h, [{ h: 30, pair: true, pull: 'bottom' }]);
      fronts(u, w, 22.5, [{ h: 6 }, { h: 6 }, { h: 6 }]);
      into(() => {
      const ow = 29.75, ou = u + (w - ow) / 2;
      B(ou, DEPTH, 29, ow, 0.75, 29, M.steel); // a 30" single wall oven, model not chosen: 29 3/4" x 29" face from 29" to 58" (size assumed)
      B(ou + 8, DEPTH + 0.75, 55.25, ow - 16, 0.1, 2, M.black); // control panel, size assumed
      B(ou + 3, DEPTH + 1, 51.5, ow - 6, 1, 0.75, M.steel); // handle
      B(ou + 3, DEPTH + 0.75, 34, ow - 6, 0.1, 16, M.black); // drop-down door window, size assumed
      });
    } else if (c.bowl) { // open above the bowl's bottom: sides and back only, so the bowl shows
      const y = BOX - c.bowl.left - 0.5;
      cabinet(u, w, y, true);
      for (const x of [u, u + w - 0.75]) B(x, 0, y, 0.75, DEPTH, BOX - y, M.base);
      B(u, 0, y, w, 0.75, BOX - y, M.base);
      fronts(u, w, BOX, [{ h: 6, fixed: c.falseTop }, { h: face - 6, pair: true }]);
    } else {
      cabinet(u, w, BOX, c.cooktop);
      if (c.cooktop) for (const v of [0.75, DEPTH - 4]) B(u + 0.75, v, BOX - 0.75, w - 1.5, 4, 0.75, M.base); // DB36-3 (vendor picture): open top, a rail at the front and the back, 4" deep (assumed)
      if (c.trays) trays(u, w, BOX - (c.kind === 'base' ? 6.75 : 0.75), c.trays); // under the 6" drawer on a `base`
      if (c.kind === 'drawers') {
        const rest = (face - 6) / (c.n - 1);
        fronts(u, w, BOX, [{ h: 6, fixed: c.falseTop }, ...Array(c.n - 2).fill({ h: rest }), { h: rest, pull: 'top' }]);
      } else if (c.kind === 'door') fronts(u, w, BOX, [{ h: face, pull: 'top', one: c.one }]); // without `one`: a pull-out
      else if (c.kind === 'base') fronts(u, w, BOX, [{ h: 6 }, c.trash ? { h: face - 6, pull: 'top', bins: true } : { h: face - 6, pull: 'top', hinge: 'left' }]); // the trash's pull-out, else a door (hinge side assumed)
    }
    if (c.receptacle) { // vertical duplex plate (assumed) at OUTLET, or `receptacleAt`, on the wall; over the counter a second one on the backsplash's face, shown when a slab shows the backsplash
      const r = v => B(u + (w - 2.75) / 2, v, (c.receptacleAt || OUTLET) - 2.25, 2.75, 0.25, 4.5, M.plate);
      const plate = r(0);
      if (!c.h) { const face = r(TOP); face.visible = false; onSplash.push([plate, face]); }
    }
    const wb = (c.inside || []).find(b => b.label === 'ice maker');
    if (wb) B(u + wb.dx - wb.w / 2, 0, wb.at - wb.h / 2, wb.w, 0.25, wb.h, M.plate); // recessed ice maker outlet box on the wall (size and spot assumed)
    if (c.backReceptacle) { // vertical duplex plate on the island's back wall, centered at 29" (height assumed)
      B(u + ((c.inside || []).find(b => b.label === '120v' && b.at > 20)?.dx ?? w / 2) - 1.375, -4.75, 29 - 2.25, 2.75, 0.25, 4.5, M.plate); // at its 120v's dx
    }
    if (c.airSwitch) { // InSinkErator STS-OO disposal air button with the matte black STSButton, ring and button (size assumed; 2026-11-20)
      const p = (y) => P(u + c.airSwitch.dx, c.airSwitch.back, y);
      rod(p(BOX + TOP), p(BOX + TOP + 0.25), 0.875, M.pull);
      rod(p(BOX + TOP + 0.25), p(BOX + TOP + 0.75), 0.6, M.pull);
    }
    if (c.soap) { // Kohler K-1895-BL soap dispenser, matte black: 2" base, 1" column 3 3/16" tall, spout 3 7/16" toward the front (spec sheet)
      const p = (y, dv = 0) => P(u + c.soap.dx, c.soap.back + dv, y), y0 = BOX + TOP;
      rod(p(y0), p(y0 + 0.25), 1, M.pull);
      rod(p(y0 + 0.25), p(y0 + 3.1875), 0.5, M.pull, 0.45);
      rod(p(y0 + 2.6), p(y0 + 2.4, 3.4375), 0.2, M.pull);
    }
    if (c.topOutlet) { // Pass & Seymour CP498TR20BK-BK countertop receptacle: matte black lid 2.78" across, 0.27" thick (CP498L drawing), over a black face 2.29" across (CP498TR20 drawing)
      const y = BOX + TOP, p = (du, dv, h = y) => P(u + c.topOutlet.dx + du, c.topOutlet.back + dv, h);
      rod(p(0, 0), p(0, 0, y + 0.05), 1.145, M.pull);
      const slot = (du, dv, w, d) => B(u + c.topOutlet.dx + du - w / 2, c.topOutlet.back + dv - d / 2, y + 0.05, w, d, 0.01, M.slot);
      slot(0, -0.4, 0.3, 0.08); // the 20 A openings, laid out as in the product photo (approximate): a straight slot toward the hinge,
      slot(-0.35, 0.15, 0.3, 0.08); slot(-0.35, 0.29, 0.08, 0.2); // the T-slot lower left (as seen from the aisle),
      rod(p(0.4, 0.25, y + 0.05), p(0.4, 0.25, y + 0.06), 0.1, M.slot); // the ground hole lower right
      pivoted(p(0, -1.39, y + 0.135), 'x', (flip ? 1 : -1) * Math.PI, // the lid hinges on its stool-side edge, halfway up its thickness, and flips 180° onto the counter on click (owner, 2026-11-20)
        () => rod(p(0, 0), p(0, 0, y + 0.27), 1.39, M.pull));
    }
    if (c.cooktop) into(() => { // Bosch NIT8061UC: black glass, four zones, touch-control strip at the front (layout as in the top view)
      const cu = u + (w - 31) / 2, cv = CV - 21.25 / 2, // centered 10 1/2" from the cabinet backs: 2" back from centered on the 25" counter (2026-10-27), kept at 25 3/4" (2026-11-05)
        y = BOX + TOP + 0.25;
      B(cu, cv, BOX + TOP, 31, 21.25, 0.25, M.black);
      for (const [du, dv] of [[8, 6], [23, 6], [8, 15.25], [23, 15.25]]) ring(P(cu + du, cv + dv, y + 0.02), 4, M.ring);
      B(cu + 8, cv + 19.25, y, 15, 1, 0.02, M.ring);
    });
    if (c.bowl) into(() => { // Ruvati RVH6222ST undermount, under a cutout in the counter (see below): open steel bowl, workstation ledges front and back, drain on the left
      const s = c.bowl, su = u + (w - s.w) / 2, sv = s.v, y = BOX;
      B(su, sv, y - s.left, s.w, s.d, 0.1, M.steel); // bottom (flat; really slopes 10" to 9 1/5")
      B(su, sv, y - s.left, 0.1, s.d, s.left, M.steel);
      B(su + s.w - 0.1, sv, y - s.left, 0.1, s.d, s.left, M.steel);
      B(su, sv, y - s.left, s.w, 0.1, s.left, M.steel);
      B(su, sv + s.d - 0.1, y - s.left, s.w, 0.1, s.left, M.steel);
      for (const lv of [sv, sv + s.d - s.ledge]) B(su, lv, y - 1, s.w, s.ledge, 0.1, M.steel); // ledges the accessories ride on
      rod(P(u + s.drain, sv + s.d / 2, y - s.left + 0.1), P(u + s.drain, sv + s.d / 2, y - s.left + 0.2), 1.75, M.drain);
      const g = c.inside.find(b => b.label === 'disposal'), gv = sv + s.d / 2, gu = u + g.dx, gt = g.at + g.h / 2, gb = g.at - g.h / 2; // InSinkErator under the drain, from the `inside` list
      // as in the product photo (proportions assumed): steel sink mount, gray body tapering to the top with black grips each side, a purple band, ribbed light gray base
      rod(P(gu, gv, gt - 2), P(gu, gv, gt), 3.25, M.steel); // sink mount
      rod(P(gu, gv, gt - 2.75), P(gu, gv, gt - 2), 2.75, M.steel);
      rod(P(gu, gv, gb + 3.4), P(gu, gv, gt - 2.75), g.w / 2, M.disposal, 3.4); // body
      rod(P(gu, gv, gb + 3), P(gu, gv, gb + 3.4), g.w / 2 + 0.03, M.purple);
      rod(P(gu, gv, gb), P(gu, gv, gb + 3), g.w / 2 - 0.4, M.ring, g.w / 2 - 0.1); // base
      for (const s of [-1, 1]) B(gu + s * (g.w / 2 - 0.1) - 0.3, gv - 1.75, gb + 4.5, 0.6, 3.5, 4.5, M.black); // grips
      const dy = gt - 6, tv = gv - 5, tu = gu + 3; // outlet 6" below the sink bottom, out the back (clear of the grips), trap 5" over and 4" down (InSinkErator spec sheet), 1 1/2" pipe into the island's wall
      rod(P(gu, gv, dy), P(gu, tv, dy), 0.8, M.plate);
      rod(P(gu, tv, dy), P(gu, tv, dy - 4), 0.8, M.plate);
      rod(P(gu, tv, dy - 4), P(tu, tv, dy - 4), 0.8, M.plate);
      rod(P(tu, tv, dy - 4), P(tu, tv, dy + 1), 0.8, M.plate);
      rod(P(tu, tv, dy + 1), P(tu, 0, dy + 1), 0.8, M.plate);
    });
    if (c.faucet) into(() => { // Kohler spec sheet: a 13" column (from the drawing), the exposed spring arching up to h and over to the sprayhead
      // (9 1/2" clear under it) on a brass dock arm; side lever on a hub off the right side. Brass trim per the product photo
      const f = c.faucet, y0 = BOX + TOP, cu = u + w / 2, fv = f.back + f.reach, R = f.reach / 2, cy = y0 + f.h - 0.6 - R;
      if (f.plate) B(cu - f.plate.w / 2, f.back - f.plate.d / 2, y0, f.plate.w, f.plate.d, f.plate.t, M.black); // escutcheon plate
      rod(P(cu, f.back, y0), P(cu, f.back, y0 + 0.5), 1.25, M.black); // base
      rod(P(cu, f.back, y0), P(cu, f.back, y0 + 13), 0.65, M.black);
      const path = new THREE.CurvePath(); // spring centerline: up from the column, a half circle over, down to the sprayhead
      path.add(new THREE.LineCurve3(new THREE.Vector3(...P(cu, f.back, y0 + 13)), new THREE.Vector3(...P(cu, f.back, cy))));
      path.add(new THREE.CatmullRomCurve3(Array.from({ length: 17 }, (_, i) => { const t = Math.PI * (1 - i / 16);
        return new THREE.Vector3(...P(cu, f.back + R * (1 + Math.cos(t)), cy + R * Math.sin(t))); })));
      path.add(new THREE.LineCurve3(new THREE.Vector3(...P(cu, fv, cy)), new THREE.Vector3(...P(cu, fv, y0 + 14))));
      group.add(new THREE.Mesh(new THREE.TubeGeometry(path, 200, 0.3, 8), M.black)); // hose
      const len = path.getLength(), turns = Math.round(len / 0.5), side = new THREE.Vector3(1, 0, 0), coil = [];
      for (let i = 0; i <= turns * 16; i++) { // helix around the centerline (the run is along x, so x is always square to the arch)
        const s = i / (turns * 16), p = path.getPointAt(s), n = path.getTangentAt(s).cross(side), a = i / 16 * 2 * Math.PI;
        coil.push(p.clone().addScaledVector(n, 0.55 * Math.cos(a)).addScaledVector(side, 0.55 * Math.sin(a)));
      }
      group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), coil.length, 0.09, 5), M.black));
      rod(P(cu, f.back, y0 + 11.75), P(cu, f.back, y0 + 13), 0.72, M.brass); // collar
      rod(P(cu, f.back, y0 + 12.25), P(cu, fv, y0 + 12.25), 0.3, M.brass); // dock arm
      rod(P(cu, fv, y0 + 14), P(cu, fv, y0 + 9.5), 0.65, M.black); // sprayhead
      rod(P(cu, fv, y0 + 14), P(cu, fv, y0 + 13.4), 0.7, M.brass);
      B(cu - 0.2, fv + 0.6, y0 + 11, 0.4, 0.15, 2, M.brass); // buttons, facing the aisle
      rod(P(cu + 0.6, f.back, y0 + 5), P(cu + 2.9, f.back, y0 + 5), 0.6, M.black); // lever hub
      rod(P(cu + 2.6, f.back, y0 + 5), P(cu + 2.6, f.back, y0 + 5 + 3.3125), 0.2, M.brass); // lever, at rest
    });
    base = false;
    for (const x of c.upper || []) {
      if (x.spot) continue; // drawn with the island, below
      if (x.hood) into(() => { // flat steel box canopy (cassette filters, 4 lights, touch panel on the front edge), chimney to the ceiling; centered over the cooktop, 10 1/2" from the cabinet backs (2026-11-05)
        const top = x.at + x.h, cu = u + (w - x.w) / 2, cv = CV - HOOD / 2;
        B(cu, cv, x.at, x.w, HOOD, x.h, M.steel);
        for (const f of [0, 1]) B(cu + 3 + f * (x.w - 6) / 2, cv + 3, x.at - 0.05, (x.w - 6) / 2 - 1, HOOD - 6, 0.05, M.drain); // two filters (layout assumed)
        for (const [lu, lv] of [[1.5, 1.5], [x.w - 1.5, 1.5], [1.5, HOOD - 1.5], [x.w - 1.5, HOOD - 1.5]]) rod(P(cu + lu, cv + lv, x.at - 0.1), P(cu + lu, cv + lv, x.at), 0.75, M.light);
        B(u + w / 2 - 3, cv + HOOD, x.at + 0.5, 6, 0.05, 1, M.black); // touch panel
        B(u + (w - x.chimney) / 2, CV - x.chimneyD / 2, top, x.chimney, x.chimneyD, CEILING - top, M.steel);
      }); else if (x.coffee || x.appliance) into(() => B(u + (w - x.w) / 2, 2, x.at, x.w, APPLIANCE, x.h, M.black));
      else if (x.riser) { // riser molding to the ceiling, 3/4" thick, on the front of a cabinet x.d deep; side: a return past the 12" uppers on the right
        const d = x.d || UPPER;
        B(u + (x.dx || 0), d, x.at, x.w || w, 0.75, x.h, M.alabaster);
        if (x.side) B(u + w, UPPER + 0.75, x.at, 0.75, d - UPPER, x.h, M.alabaster);
        // crown over the riser, at the ceiling (budget plan, 2026-12-07: the riser is 6", the crown drawn as the 3" cove) (2026-11-27), mitered 45° around the `side` return:
        // outside where the front meets the return, inside where the return meets the next item's crown, whose start then moves past the return
        const cu = u + (x.dx || 0) + inside;
        crown(P(cu, d + 0.75, CEILING - 3), dir(1, 0), dir(0, 1), (x.w || w) - inside + (x.side ? 0.75 : 0), inside ? -1 : 0, x.side ? 1 : 0);
        inside = 0;
        if (x.side) { crown(P(u + w + 0.75, UPPER + 0.75, CEILING - 3), dir(0, 1), dir(1, 0), d - UPPER, -1, 1); inside = 0.75; }
      } else if (x.light) B(u + (w - x.w) / 2, (x.d || UPPER) - 4, x.at, x.w, 3.5, x.h, M.light); // light bar near the front edge of a cabinet x.d deep (3 1/2" wide, Nicor UCB sheet); under a cabinet, or inside a glass one under its top
      else { // wall cabinet: x.d deep, else 12"; x.w wide from x.dx, else the item's width
        const d = x.d || UPPER, cu = u + (x.dx || 0), cw = x.w || w;
        alabaster = true;
        hollow(cu, x.at, cw, d, x.h, M.alabaster);
        if (x.code === 'HH-W2136') { // vendor's picture: two shelves in thirds behind a 1 3/4" face frame (shelf heights assumed)
          for (const k of [1, 2]) B(cu + 0.75, 0.75, x.at + k * x.h / 3 - 0.375, cw - 1.5, d - 1.5, 0.75, M.alabaster);
          for (const fx of [cu, cu + cw - 1.75]) B(fx, d - 0.75, x.at, 1.75, 0.75, x.h, M.alabaster);
          for (const fy of [x.at, x.at + x.h - 1.75]) B(cu + 1.75, d - 0.75, fy, cw - 3.5, 0.75, 1.75, M.alabaster);
        }
        if (x.code === 'HH-W361824') { // a center stile at the front between the doors and one shelf halfway up (vendor's picture; stile width and shelf height assumed)
          B(cu + (cw - 1.5) / 2, d - 0.75, x.at + 0.75, 1.5, 0.75, x.h - 1.5, M.alabaster);
          B(cu + 0.75, 0.75, x.at + (x.h - 0.75) / 2, cw - 1.5, d - 1.5, 0.75, M.alabaster);
        }
        fronts(cu, cw, x.at + x.h, [{ h: x.h, pair: !x.one, one: x.one, left: x.left, pull: 'bottom', glass: x.glass }], d);
      }
    }
  }
  // Countertop over each stretch of base-height items; 1" overhang only at the ends of the run.
  run.forEach((c, i) => {
    if (c.h || (i > 0 && !run[i - 1].h)) return;
    let j = i;
    while (j + 1 < run.length && !run[j + 1].h) j++;
    const o = walls ? 0 : 1;
    const l = c.u - (i === 0 ? o : 0), r = run[j].u + run[j].w + (j === run.length - 1 ? o : 0);
    for (let k = i; k <= j; k++) { // counter behind the cabinet backs: c.back, else the run's back; neighbors with the same depth share a piece
      const d = run[k].back ?? back;
      if (!d || (k > i && (run[k - 1].back ?? back) === d)) continue;
      let m = k;
      while (m < j && (run[m + 1].back ?? back) === d) m++;
      const bl = k === i ? l : run[k].u, br = m === j ? r : run[m].u + run[m].w;
      B(bl, -d, BOX, br - bl, d, TOP, M.counter);
    }
    const cuts = []; // stone seams: where the depth behind the backs changes (the island's, between plates and trash)
    for (let k = i + 1; k <= j; k++) if ((run[k].back ?? back) !== (run[k - 1].back ?? back)) cuts.push(run[k].u);
    const C = (a, b, v, d) => { for (const s of [...cuts.filter(s => s > a && s < b), b]) { B(a, v, BOX, s - a, d, TOP, M.counter); a = s; } };
    const holes = run.slice(i, j + 1).flatMap(c => // [left, width, v, depth] of each cutout: the sink, and the cooktop's 28 7/8" x 20" centered under it (countertop.html's map)
      c.bowl ? [[c.u + (c.w - c.bowl.w) / 2, c.bowl.w, c.bowl.v, c.bowl.d]] : c.cooktop ? [[c.u + (c.w - 28.875) / 2, 28.875, CV - 10, 20]] : []);
    let a = l; // counter in pieces around each cutout
    for (const [hu, hw, hv, hd] of holes) {
      C(a, hu, 0, COUNTER);
      C(hu, hu + hw, 0, hv);
      C(hu, hu + hw, hv + hd, COUNTER - hv - hd);
      a = hu + hw;
    }
    C(a, r, 0, COUNTER);
  });
  return B;
}

const runs = { island: new THREE.Group(), wall: new THREE.Group() };
scene.add(runs.island, runs.wall);
group = runs.island;
side(island, false, 0, DIMS.islandBack); // counter 5 1/2" past the cabinet backs (the back wall, then 1"), 19 1/2" behind items with back: 19.5
cube(0, 0, -4.5, island.reduce((s, c) => s + c.w, 0), BOX, 4.5, M.wall); // the island's back wall (2x4 studs, 1/2" drywall each side), floor to the counter's underside, painted Haze
for (const x of DIMS.brackets) cube(x - 1.25, BOX - 0.5, -16.5, 2.5, 0.5, 16, M.pull); // seven Iron Supports 16" flat brackets, 2.5" x 1/2" steel, in channels flush with the top plate, from the studs' cabinet side to 3" short of the counter edge, at DIMS.brackets (walls.html)
for (const x of DIMS.stools) { // three counter stools at the seating overhang, 28" apart, tucked in 3 1/2" from the back wall; 16" round seat 25" high (stools not chosen, size assumed)
  const z = -16;
  rod([x, 24, z], [x, 25.5, z], 8, M.black);
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) rod([x + 6 * dx, 0, z + 6 * dz], [x + 4 * dx, 24, z + 4 * dz], 0.5, M.pull);
}
group = new THREE.Group(); runs.island.add(group); lights.push(group);
for (const [x, s] of island.flatMap(c => (c.upper || []).filter(p => p.spot).map(p => [c.u + p.dx, p]))) { // VANoopee ceiling spotlights at the task light marks on the top view, 18" from the cabinet backs, aimed straight down; canopy and stem sizes assumed
  const z = 18;
  rod([x, 95, z], [x, CEILING, z], 2.5, M.fixture); // canopy
  rod([x, s.at + s.h, z], [x, 95, z], 0.5, M.fixture); // stem
  rod([x, s.at, z], [x, s.at + s.h, z], s.w / 2, M.fixture); // head
  rod([x, s.at - 0.05, z], [x, s.at, z], s.w / 2 - 0.4, M.light); // lens
}
group = runs.wall;
const g = wall.find(c => !c.h), splash = side(wall, true, ZWALL, 0, true)(g.u, 0, DIMS.counterH, len(wall.filter(c => !c.h)), TOP, 54 - DIMS.counterH, M.counter); // one-piece stone backsplash, Garage to Coffee, counter to the W2127s at 54"; shown with a slab, receptacle cutouts not drawn
cube(-4.5, 0, ZWALL - DEPTH, 4.5, CEILING, DEPTH + 4.5, M.wall); // stud wall at the Coffee end of the wall run (2x4 studs, 1/2" drywall each side), as deep as the cabinets
// Lighting controls (Electrical), 4-gang plates 8.19" × 4.69" (assumed) centered on the 24" depth at 48", each with four paddles 1.8" apart, ambient to under-cabinet
// left to right as seen facing the plate: Caseta dimmers on the stud wall's outside face, Picos on a 3/4" × 9" × 5" backer block on the TEPD2493 door (2026-11-27)
const switches = (x, s) => { // x: the face it's on; s: +1 facing +x, -1 facing -x
  const z = ZWALL - DEPTH / 2, X = (t, d) => s > 0 ? x : x - d; // X: the min corner of a box t out from the face, d thick
  cube(X(0, 0.25), 48 - 4.69 / 2, z - 8.19 / 2, 0.25, 4.69, 8.19, M.plate);
  for (let i = 0; i < 4; i++) cube(X(0, 0.25) + s * 0.15, 48 - 1.3, z - 2.7 + i * 1.8 - 0.55, 0.25, 2.6, 1.1, M.plate);
};
switches(-4.5, -1);
cube(len(wall), 48 - 2.5, ZWALL - DEPTH / 2 - 4.5, 0.75, 5, 9, M.alabaster);
switches(len(wall) + 0.75, 1);
group = new THREE.Group(); scene.add(group); lights.push(group);
for (const k of [1, 3, 5, 7]) { // four Halo HLBC6 ambient downlights down the middle of the aisle, evenly spaced along the island (as in sketches/wall.html and island.html); trim 7 1/2" across (assumed)
  const x = DIMS.islandLen * k / 8, z = ZWALL / 2;
  rod([x, CEILING - 0.25, z], [x, CEILING, z], 3.75, M.plate); // trim
  rod([x, CEILING - 0.3, z], [x, CEILING - 0.25, z], 3, M.light); // lens
}
group = scene;

// Room: floor, and the wall behind the wall run, only as wide as the run (one-sided, so it hides itself when viewed from behind).
// The floor's herringbone (Flooret Soho, 4.2" × 23.3" planks), drawn on a canvas at PPI px per inch, one row per inch of z,
// the zigzag running along the runs, centered on the floor. Planks: a horizontal one at a(W, W) + b(L, −L), a vertical one W below it,
// turned 45°. Each plank gets its own shade; the seams are a darker line.
const herringbone = (w, d, L = 23.3, W = 4.2, PPI = 8) => {
  const c = Object.assign(document.createElement('canvas'), { width: w * PPI, height: d * PPI }), g = c.getContext('2d'), r = Math.SQRT1_2;
  g.setTransform(PPI * r, -PPI * r, PPI * r, PPI * r, c.width / 2, c.height / 2); // (x, y) → ((x + y)/√2, (y − x)/√2), in px from the center
  g.lineWidth = 0.12; g.strokeStyle = '#a8946f';
  const na = Math.ceil(w / 2 / (W / r)) + 2, nb = Math.ceil(d / 2 / (L / r)) + 2;
  for (let a = -na; a <= na; a++) for (let b = -nb; b <= nb; b++) {
    const x = a * W + b * L, y = a * W - b * L;
    for (const [px, py, pw, ph] of [[x, y, L, W], [x, y + W, W, L]]) {
      g.fillStyle = `hsl(38 ${38 + Math.random() * 10}% ${72 + Math.random() * 8}%)`;
      g.fillRect(px, py, pw, ph); g.strokeRect(px, py, pw, ph);
    }
  }
  return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
};
M.floor.map = herringbone(total + 96, ZWALL + 48);
M.floor.color.set('#fff');
const floor = new THREE.Mesh(new THREE.PlaneGeometry(total + 96, ZWALL + 48), M.floor);
floor.rotation.x = -Math.PI / 2;
floor.position.set(total / 2, 0, ZWALL / 2 - 24);
scene.add(floor);
const back = new THREE.Mesh(new THREE.PlaneGeometry(len(wall), CEILING), M.wall);
back.rotation.y = Math.PI;
back.position.set(len(wall) / 2, CEILING / 2, ZWALL);
scene.add(back);
if (RUN) scene.remove(RUN === 'island' ? runs.wall : runs.island); // a run's own page: the other run left out
if (RUN === 'island') scene.remove(back); // the room wall goes with the wall run

scene.add(new THREE.HemisphereLight('#ffffff', '#b0a080', 2.2));
for (const [x, y, z] of [[-100, 300, 200], [300, 250, -100]]) { // one light toward each run's fronts
  const sun = new THREE.DirectionalLight('#ffffff', 1);
  sun.position.set(x, y, z);
  scene.add(sun);
}

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(devicePixelRatio);
document.body.append(renderer.domElement);
const camera = new THREE.PerspectiveCamera(45, 1, 1, 5000);
const controls = new OrbitControls(camera, renderer.domElement);
const start = { // each page's first camera (2026-11-29): target, then facing, down and away (as in the header)
  island: [[len(island) / 2, 36, COUNTER / 2], 180, 45, 275], // straight at the island's front, from the aisle
  wall: [[len(wall) / 2, 48, ZWALL - COUNTER / 2], 0, 45, 275], // straight at the wall run's front
}[RUN] ?? [[total / 2, 36, ZWALL / 2], 45, 45, 275]; // both runs (2026-11-27): the middle of the aisle
controls.target.set(...start[0]);
// Colonial Maple colors, from the swatches on cabinets.com/kitchen-cabinets (2026-11-11); Fog, Sand and Latte are photo swatches, averaged; Unfinished is a guess at raw maple (its swatch is blank); the glazes use their base color
const PAINTS = { 'Haven Harbor': '#6d8390', 'Bright White': '#f1f1f1', Alabaster: '#e8e8e6', 'Antique White': '#ece6cf', 'Soft Beige': '#d1c7b8', Oyster: '#cdccca', 'Willow Gray': '#bbb7b0', Fog: '#909687', Moss: '#6c776f', Haze: '#c3cac2', 'Smoky Blue': '#708d9e', 'Creek Stone': '#7a7269', 'Thunder Gray': '#6d6c62', 'Billiard Green': '#4b5c52', Basil: '#465250', Naval: '#283846', Midnight: '#4e4b50', Raisin: '#50393c', Iron: '#362f27', Truffle: '#4d4840', Ebony: '#222124',
  Natural: '#f2c998', Toffee: '#c17c44', Sand: '#b49a7d', Latte: '#a68a6c', Storm: '#8c7e79', Slate: '#5d5860', Charcoal: '#3f312e', Java: '#6b2f1e', Pecan: '#271005', Espresso: '#1b1615', Unfinished: '#e8d5b5',
  'Bright White Brushed Gray Glaze': '#f4f4f4', 'Willow Gray Brushed Gray Glaze': '#c1bcb6' };
for (const [id, mats] of [['haze', [M.box, M.front, M.base]], ['alabaster', [M.alabaster]]]) { // both default to Haven Harbor (budget plan, 2026-12-07)
  const sel = document.getElementById('paint-' + id);
  sel.innerHTML = Object.keys(PAINTS).map(n => `<option>${n}</option>`).join('');
  sel.value = 'Haven Harbor';
  sel.onchange = () => mats.forEach(m => m.color.set(PAINTS[sel.value]));
}
document.getElementById('appliances').onchange = e => appliances.forEach(g => g.visible = e.target.checked);
document.getElementById('lights').onchange = e => lights.forEach(g => g.visible = e.target.checked);
// The camera's angle in the header, live and editable (2026-11-24): facing 0° looks at the wall run from the island side, clockwise from above
// (90° from the cabinet a end, 180° at the island, 270° from the spices end); down 0° is level, 90° straight down; away is inches to the target.
const cam = { facing: document.getElementById('cam-facing'), down: document.getElementById('cam-down'), away: document.getElementById('cam-away') };
const sph = new THREE.Spherical();
controls.addEventListener('change', () => {
  sph.setFromVector3(camera.position.clone().sub(controls.target));
  const v = { facing: (540 - THREE.MathUtils.radToDeg(sph.theta)) % 360 % 359.5, down: 90 - THREE.MathUtils.radToDeg(sph.phi), away: sph.radius };
  for (const k in cam) if (document.activeElement !== cam[k]) cam[k].value = Math.round(v[k]);
});
for (const k in cam) cam[k].onchange = () => {
  const r = +cam.away.value || 1, phi = THREE.MathUtils.degToRad(90 - THREE.MathUtils.clamp(+cam.down.value, -89.9, 90)), theta = THREE.MathUtils.degToRad(180 - +cam.facing.value);
  camera.position.setFromSpherical(new THREE.Spherical(r, phi, theta)).add(controls.target);
  controls.update();
};
[cam.facing.value, cam.down.value, cam.away.value] = start.slice(1);
cam.away.onchange();

const resize = () => {
  const w = document.documentElement.clientWidth, h = document.documentElement.clientHeight - document.querySelector('header').offsetHeight;
  renderer.setSize(w, h, false); // CSS sets the width, so a phone's layout viewport can't grow with the canvas
  renderer.domElement.style.height = h + 'px';
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
};
// Slab photos on the stone, as on docs/countertop-2.html's cutting maps: photo, slab size, and each piece's corner (x, y inside the 1" trim);
// the cooktop piece on the first slab, the rest on the second; front edges toward the slab's bottom, the backsplash above the wall piece.
const SLABS = {
  ebano:    { name: 'Ebano', img: 'ebano', w: 132, h: 79, cooktop: [44.25, 32.5], sink: [0, 46.5], wall: [0, 21.5], splash: [0, 3.25] },
  maestro:  { name: 'Maestro', img: 'maestro', w: 122, h: 77, cooktop: [34.25, 30.5], sink: [0, 44.5], wall: [0, 19.5], splash: [0, 1.25] },
  aurora:   { name: 'Aurora Borealis', img: 'aurora', w: 124, h: 78.75, cooktop: [36.25, 32.25], sink: [0, 46.25], wall: [0, 21.25], splash: [0, 3] },
  azulatto: { name: 'Bianco Azulatto', img: 'azulatto', w: 125.5, h: 77, cooktop: [37.75, 30.5], sink: [0, 44.5], wall: [0, 19.5], splash: [0, 1.25] },
  explosion: { name: 'Explosion Blue', img: 'explosion-blue', w: 124, h: 78.75, cooktop: [36.25, 32.25], sink: [0, 46.25], wall: [0, 21.25], splash: [0, 3] },
  taj:      { name: 'Taj Mahal', img: 'taj-mahal', w: 129, h: 77.75, cooktop: [41.25, 31.25], sink: [0, 45.25], wall: [0, 20.25], splash: [0, 2] },
  // Go-Granite's nominal 126" x 63": the backsplash is four 21" pieces there, not drawn (no splash)
  greenMaestro: { name: 'Green Maestro (Go-Granite)', img: 'green-maestro', w: 126, h: 63, cooktop: [38.25, 16.5], sink: [0, 30.5], wall: [0, 5.5] },
  blueLava: { name: 'Blue Lava (Go-Granite)', img: 'blue-lava', w: 126, h: 63, cooktop: [38.25, 16.5], sink: [0, 30.5], wall: [0, 5.5] },
  botanic:  { name: 'Botanic Maestro (Go-Granite)', img: 'botanic-maestro', w: 126, h: 63, cooktop: [38.25, 16.5], sink: [0, 30.5], wall: [0, 5.5] },
  ebanoLeathered: { name: 'Ebano Leathered (Go-Granite)', img: 'ebano-leathered', w: 126, h: 63, cooktop: [38.25, 16.5], sink: [0, 30.5], wall: [0, 5.5] },
};
const seam = island.find((c, k) => k && (c.back ?? DIMS.islandBack) !== (island[k - 1].back ?? DIMS.islandBack)).u;
const piece = m => m === splash ? 'splash' : m.parent === runs.wall ? 'wall' : m.position.x < seam ? 'cooktop' : 'sink';
const ext = {}; // each piece's min and max corners
for (const m of stone) {
  const e = ext[piece(m)] ??= [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]];
  for (const a of [0, 1, 2]) {
    e[0][a] = Math.min(e[0][a], m.position.getComponent(a) - m.scale.getComponent(a) / 2);
    e[1][a] = Math.max(e[1][a], m.position.getComponent(a) + m.scale.getComponent(a) / 2);
  }
}
const loader = new THREE.TextureLoader(), slabMats = {};
const slabMat = (img, n) => slabMats[img + n] ??= new THREE.MeshStandardMaterial({ roughness: 0.3,
  map: Object.assign(loader.load(SLAB_PHOTOS[img][n - 1]), { colorSpace: THREE.SRGBColorSpace, anisotropy: renderer.capabilities.getMaxAnisotropy() }) });
const photos = img => new Promise((ok, fail) => { // ../docs/<img>-slabs.js: the photos as data URIs, since WebGL can't use a .jpg opened from file:
  if (self.SLAB_PHOTOS?.[img]) return ok();
  document.head.append(Object.assign(document.createElement('script'), { src: `../docs/${img}-slabs.js`, onload: ok, onerror: fail }));
});
const setSlab = async key => {
  const s = SLABS[key];
  if (s) await photos(s.img);
  if (key !== slab.value) return; // picked another while loading
  splash.visible = !!s?.splash;
  for (const [plate, face] of onSplash) { plate.visible = !s?.splash; face.visible = !!s?.splash; }
  for (const m of stone) {
    if (!s) { m.material = M.counter; continue; }
    const k = piece(m);
    if (!s[k]) continue; // no splash on this slab: the mesh stays hidden
    const [px, py] = s[k], [lo, hi] = ext[k];
    if (m.geometry === geo) m.geometry = geo.clone();
    const p = m.geometry.attributes.position, uv = m.geometry.attributes.uv;
    for (let i = 0; i < p.count; i++) { // inches from the piece's left end (as seen from the aisle) and its back edge (the backsplash: its top); sides take the nearest stone
      const x = m.position.x + p.getX(i) * m.scale.x, y = m.position.y + p.getY(i) * m.scale.y, z = m.position.z + p.getZ(i) * m.scale.z;
      const [a, d] = k === 'wall' ? [hi[0] - x, hi[2] - z] : k === 'splash' ? [hi[0] - x, hi[1] - y] : [x - lo[0], z - lo[2]];
      uv.setXY(i, (1 + px + a) / s.w, 1 - (1 + py + d) / s.h);
    }
    uv.needsUpdate = true;
    m.material = slabMat(s.img, k === 'cooktop' ? 1 : 2);
  }
  try { localStorage.setItem('model-slab', key); } catch {}
};
const slab = document.getElementById('slab');
for (const k in SLABS) slab.add(new Option(SLABS[k].name, k));
try { const k = localStorage.getItem('model-slab'); if (Object.hasOwn(SLABS, k)) slab.value = k; } catch {}
slab.onchange = () => setSlab(slab.value);
setSlab(slab.value);

addEventListener('resize', resize);
resize();
// Click a door or drawer to open or close it; a press that moves (orbiting) isn't a click. Clicking one in motion turns it back from where it is.
const ray = new THREE.Raycaster(), down = new THREE.Vector2(), canvas = renderer.domElement;
const shown = o => !o || (o.visible && shown(o.parent)); // the raycaster ignores visibility (hidden runs, appliances)
const frontAt = e => {
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
  let o = ray.intersectObject(scene, true).find(h => h.object.isMesh && shown(h.object))?.object;
  while (o && !o.userData.front) o = o.parent;
  return o;
};
canvas.addEventListener('pointerdown', e => down.set(e.clientX, e.clientY));
canvas.addEventListener('pointerup', e => {
  if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
  const f = frontAt(e)?.userData.front;
  if (f) f.to = 1 - f.to;
});
canvas.addEventListener('pointermove', e => { if (!e.buttons) canvas.style.cursor = frontAt(e) ? 'pointer' : ''; });

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = clock.getDelta() / SECONDS;
  for (const p of openings) {
    const f = p.userData.front;
    if (f.t === f.to) continue;
    f.t = f.to ? Math.min(1, f.t + dt) : Math.max(0, f.t - dt);
    const e = f.t < 0.5 ? 2 * f.t * f.t : 1 - (2 - 2 * f.t) ** 2 / 2; // ease in and out
    if (typeof f.move === 'number') p.rotation[f.axis] = f.move * e;
    else p.position.copy(f.home).addScaledVector(f.move, e);
  }
  renderer.render(scene, camera);
});
})();
