// Revision U · 2026-12-17 (Proline PLFI 544-42 hood, budget plan; HH-W361824 over the fridge, 72"–90"; fridge side spaces removed, wall run 1" shorter; budget plan: Haven Harbor RTA cabinets, Harbor blue, 90" talls, a 36" sink base and a 30" pantry, both runs 6" shorter, W2136 uppers) (raise both when a size or a run changes)
// The kitchen, one source for the drawings and the docs. Inches. A plain script (not a module) so the pages still work when opened from the folder.
// Text pages show these values with <span data-k="name or expression">fallback</span> (nav.js fills them in, e.g. data-k="counter + seat").
const DIMS = {
  toe: 4.5,        // toe kick height (3" deep)
  box: 34.5,       // base cabinet height
  top: 1.25,       // 3 cm quartz countertop (budget plan, 2026-12-07)
  depth: 24,       // base cabinet box
  front: 0.75,     // door and drawer fronts: 3/4" measured on the owner's door sample (2026-12-06; was assumed 1/2", owner, 2026-11-09)
  counter: 25,     // countertop depth: 1" past the cabinet boxes, 1/2" past the fronts (2026-11-09)
  aisle: 56,       // between the finished countertop edges, the required minimum (2026-11-09: keeps the wall behind the wall run on the line of the old kitchen wall; was 56 1/2" between the door and drawer faces from 2026-11-08)
  ceiling: 96,
  wall: 4.5,       // stud walls: 2x4 studs, 1/2" drywall each side (the island's back wall, the side wall, the room wall as drawn)
  seat: 19.5,      // island counter past the cabinet backs behind spices, cooktop and plates (the seating overhang)
  islandBack: 5.5, // island counter past the cabinet backs elsewhere: the back wall, then 1"
  cooktopV: 10.5,  // cooktop and hood centers from the island cabinet backs (2026-11-05)
  outlet: 44,      // center of a wall receptacle off the floor (assumed)
  stools: [14.75, 42.75, 70.75], // counter stool centers from the island's left end, behind spices, cooktop and plates (3/4" more since the BEPD end door, 2026-11-27)
  brackets: Array.from({ length: 7 }, (_, i) => 0.75 + 4 + i * 76 / 6), // Iron Supports 16" flat bracket centers from the island's left end: 4" in from each end of the 84" overhang, which starts past the 3/4" BEPD, spaced evenly (walls.html)
};
DIMS.counterH = DIMS.box + DIMS.top; // counter height
DIMS.faces = DIMS.aisle + 2 * (DIMS.counter - DIMS.depth - DIMS.front); // between the door and drawer faces across the aisle

// The two runs, the one source for every drawing (the sketch pages in sketches/, and drawings/model.js).
// Left to right as seen from the aisle. Each view draws the fields it needs and ignores the rest; fields are listed in CLAUDE.md.
const RUNS = {
  island: [
    { role: 'island left end door', note: `Decorative door on the island's left end, screwed to the spices cabinet's finished left side (decided 2026-11-27; the BEP2434 end panel under it was dropped the same day): one shaker panel in Harbor blue, 24" wide, flush with the cabinet backs and the box front, 30" tall from the top of the toe kick to the counter's underside, the cabinet's side showing below it; size not listed, <a href="decisions.html#order">open</a> (3/4" thick assumed).`,
      code: 'HH-BDEP', w: 0.75, kind: 'panel', at: DIMS.toe, drop: 1, url: 'https://rtawoodcabinets.com/products/hh-bdep', back: DIMS.seat }, // `at`: its bottom off the floor; drawn shaker in the model
    { note: `Three-drawer base: 6" top drawer over two equal deep drawers. 1" counter overhang at the left end of the island.`,
      name: 'spices',    code: 'HH-3DB24', url: 'https://rtawoodcabinets.com/products/hh-3db24', w: 24, kind: 'drawers', n: 3, back: DIMS.seat, backReceptacle: true,
      topOutlet: { dx: 22.75, back: -DIMS.wall / 2 }, // Pass & Seymour CP498TR20BK-BK countertop receptacle (black, matte black lid, 2026-11-20), centered over the island's back wall, 3 3/4" from the cooktop's left edge (27 1/4") (moved 10" toward the cooktop 2026-11-18)
      inside: [{ label: '120v', w: 2.75, h: 4.5, at: 29, dx: 12 }, // GFCI on the island's back wall, behind the cabinet (height assumed)
                { label: 'outlet', w: 4.74, h: 3.58, at: DIMS.counterH - 1.79, dx: 21.835 }], // below it, in the back wall's top plate: 3.58" below the counter's top, its wiring tail reaching 3.29" to the left of center (drawing CP498TR15 in manuals/countertop outlets - legrand - cp498tr20bk-bk/)
      upper: [ { spot: true, w: 3, h: 5.625, at: 87.875, dx: 12 } ] }, // VANoopee B0BRMX76K2 at a task light mark on the island top, aimed straight down: head 2.99" x 5.60" per the listing; bottom 87 7/8" off the floor assumes a 1" canopy and 1 1/2" stem
    { note: `Three-drawer base under the Bosch NIT8061UC induction cooktop (decided 2026-10-24). The cooktop body drops 4 1/8" below the counter and needs a 1" air gap, which takes the top drawer's space: the top drawer is a false front (fixed, no drawer box; decided 2026-10-25). The cooktop's junction box (240 V 30 A, hardwired) goes in the back wall behind the cabinet, centered 2 9/16" from its left side (beside the bracket stud, 2026-11-18), centered 29.5" off the floor behind the false front, below the cooktop's 4" (to 31.75") and above the middle drawer box (moved up from 25.75" 2026-11-11), through a cutout in the cabinet back (2026-11-02); its cover is reached by taking out the middle drawer and reaching up, or by lifting out the cooktop.`,
      name: 'cooktop',   code: 'HH-3DB36', url: 'https://rtawoodcabinets.com/products/hh-3db36', w: 36, kind: 'drawers', n: 3, cooktop: true, falseTop: true, back: DIMS.seat,
      inside: [{ label: 'j box', w: 4, h: 4, at: 29.5, dx: DIMS.brackets[2] - 0.75 - 2 - 24.75 }, // in the island's back wall, through a cutout in the cabinet back; beside the stud under the third bracket, on its spices side (2026-11-18, was 3")
                { label: '', w: 28.875, h: 3.625, at: 32.6875, dx: 18 }], // GCCI3070BM body (budget plan, 2026-12-17): cutout width, 3 5/8" below the counter
      upper: [ { hood: true, w: 41.5, h: 2, at: 66.1875, chimney: 13.375, chimneyD: 10.625 } ] }, // Proline PLFI 544-42 (budget plan, 2026-12-17): canopy 41 1/2" x 23 5/8" x 2", chimney 13 3/8" across the run, 10 5/8" deep
    { note: `Three-drawer base, same as spices.`,
      name: 'plates',    code: 'HH-3DB24', url: 'https://rtawoodcabinets.com/products/hh-3db24', w: 24, kind: 'drawers', n: 3, back: DIMS.seat, backReceptacle: true,
      topOutlet: { dx: 0.75, back: -DIMS.wall / 2 }, // the second countertop receptacle, centered over the back wall, 3 1/4" from the cooktop's right edge (58 1/4") (moved 10" toward the cooktop 2026-11-18)
      inside: [{ label: '120v', w: 2.75, h: 4.5, at: 29, dx: 12 }, // GFCI on the island's back wall, behind the cabinet (height assumed)
                { label: 'outlet', w: 4.74, h: 3.58, at: DIMS.counterH - 1.79, dx: 1.665 }] }, // as on spices, its tail to the right
    { note: `Base trash cabinet (B18-BDA304, changed from the TRB18FH 2026-11-13): a 6" drawer over a pull-out: two bins, 35 quarts in all, front to back on a tray fixed to the door, which pulls out on soft-close undermount slides (drawing of the cabinet, 2026-11-13). Across the aisle from the oven door. A 120 V receptacle goes in the back wall behind the cabinet, centered 21" off the floor, through a cutout in the cabinet back (2026-11-02), 9 7/8" from the cabinet's left side, against the stud at 96 3/4" (2026-11-18).`,
      name: 'trash',     code: 'HH-B18TCPO', url: 'https://rtawoodcabinets.com/products/hh-b18tcpo', w: 18, kind: 'base', trash: true, backReceptacle: true,
      inside: [{ label: '120v', w: 2.75, h: 4.5, at: 21, dx: 9.875 },
                { label: '120v', w: 2.75, h: 4.5, at: 29, dx: 9.875 }], // both in the island's back wall: the first opens into the cabinet, the second faces away from the aisle; 94 5/8" from the island's left end, against the stud at 96 3/4" (2026-11-18, were centered)
      upper: [ { spot: true, w: 3, h: 5.625, at: 87.875, dx: 0 } ] },
    { note: `Sink base: false front over two doors. Holds the Ruvati RVH6222ST undermount sink (needs ≥ 36"), the InSinkErator disposal, the trap and the dishwasher drain loop. A 120 V receptacle goes inside at the bottom left, with the disposal air switch's power module plugged into it (2026-10-25). A 120 V GFCI goes in the back wall behind the cabinet, facing away from the aisle, centered at 29" (2026-11-04).`,
      name: 'sink',      code: 'HH-SB36', url: 'https://rtawoodcabinets.com/products/hh-sb36', w: 36, kind: 'sink', falseTop: true, backReceptacle: true, airSwitch: { dx: 9.625, back: 2 }, // 36" (budget plan, 2026-12-07; was the 42" SB42): everything in it 3" farther left
      soap: { dx: 26.375, back: 2 }, // Kohler K-1895-BL soap dispenser, 8 3/8" right of the faucet, mirroring the air button; 1 1/2" hole under its 2" base, 3 3/16" tall, spout 3 7/16" toward the front (spec sheet, manuals/soap dispenser - kohler - k-1895-bl/, 2026-11-20)
      inside: [{ label: '120v', w: 2.75, h: 4.5, at: 9, dx: 3 },
                { label: 'air sw', w: 4.375, h: 4.375, at: 9, dx: 5, within: true }, // STS-OO power module, plugged into the 120v, the disposal plugs into it
                { label: 'disposal', w: 8.25, h: 12.25, at: 18.5, dx: 8.3125, within: true }, // InSinkErator 81225K (budget plan, 2026-12-17): 12 1/4" tall, 8 1/4" across, under the drain (spec sheet in manuals/disposal - insinkerator - 81225k/)
                { label: '120v', w: 2.75, h: 4.5, at: 29, dx: 18 }], // GFCI on the island's back wall, behind the cabinet (height assumed)
      // Ruvati RVH6222ST bowl opening: w wide, left/right deep below the counter at each end (sloped bottom), d front to back, v from the cabinet backs
      // (spec sheet, manuals/sink - ruvati - rvh6222st/RVH6222ST.pdf: 10" at the drain end, 9 1/5" at the other; centered in its 33.5" x 19" outline, 2" from the counter front), ledge: workstation ledges, drain: from the item's left end, 6 1/4" in from the bowl's left wall
      bowl: { w: 31.875, left: 10, right: 9.2, d: 17.375, v: 4.8125, ledge: 0.6875, drain: 8.3125 },
      faucet: { h: 22.4375, reach: 9.5, back: 2, plate: { w: 10.125, d: 2.5, t: 0.25 } }, // Kohler K-R30937-BMB on its escutcheon plate (plate: 10 1/8" long along the run, from the spec sheet; 2 1/2" deep and 1/4" thick assumed, 2026-11-20), 2" from the cabinet backs, centered between them and the sink's back edge at 4"; InSinkErator STS-OO button (matte black STSButton) 8 3/8" left of it, centered between the sink's left edge and the faucet
      upper: [ { spot: true, w: 3, h: 5.625, at: 87.875, dx: 18 } ] },
    { orders: 'DW panel', role: 'dishwasher front (Bosch SHV78CM3N, panel-ready)', note: `Opening for the Bosch SHV78CM3N panel-ready dishwasher (cutout 24 × 33 7/8 × 24). Not a cabinet, but the cabinet maker supplies its door panel; its pull is the Berenson 9020-4055-P.`,
      name: 'dishwasher', code: '24" gap', w: 24, kind: 'gap', tag: 'DW', dishwasher: true, backReceptacle: true,
      inside: [{ label: '120v', w: 2.75, h: 4.5, at: 29, dx: 12 }] }, // on the island's back wall, behind the dishwasher
    { note: `Base cabinet at the right end of the island; the only Cabinet A (decided 2026-10-24). One drawer over one door with two roll-out trays behind it (the B24-ROT/2-SINGLE, 2026-11-16; was the B24-2; drawer over door confirmed 2026-10-24). 1" counter overhang at the right end.`,
      name: 'cabinet a', code: 'HH-B242RS', url: 'https://rtawoodcabinets.com/products/hh-b242rs', w: 24, kind: 'base', trays: 2, backReceptacle: true,
      inside: [{ label: '120v', w: 2.75, h: 4.5, at: 29, dx: 12 }], // on the island's back wall
      upper: [ { spot: true, w: 3, h: 5.625, at: 87.875, dx: 0 } ] },
    { role: 'island right end door', note: `Decorative door on the island's right end, screwed to cabinet a's finished right side (decided 2026-11-27; the BEP2434 end panel under it was dropped the same day): one shaker panel in Harbor blue, 24" wide, flush with the cabinet backs and the box front, 30" tall from the top of the toe kick to the counter's underside, the cabinet's side showing below it; size not listed, <a href="decisions.html#order">open</a> (3/4" thick assumed).`,
      code: 'HH-BDEP', w: 0.75, kind: 'panel', at: DIMS.toe, drop: 1, url: 'https://rtawoodcabinets.com/products/hh-bdep' }, // `at`: its bottom off the floor; drawn shaker in the model
  ],
  wall: [ // `h` marks a tall item (no countertop)
    { role: "decorative door on the left REP's exposed side", url: 'https://www.cabinets.com/tepd2493-colonial-maple-alabaster-decorative-door-4-door.html',
      note: `Decorative door (four panels, two across and two high) on the left side of the REP2496-1.5, the run's exposed end, floor to 93"; the crown's return covers the REP above it, 93"–96" (decided 2026-11-27; replaced the FP2496 skin). Made for a 93" × 24" frameless tall cabinet with finished sides: whether it mounts on the REP, its thickness (3/4", assumed) and its panel split (54", assumed, in line with the pantry's) are <a href="decisions.html#order">open</a>. The four Pico remotes are on it at 48", on a backer block.`,
                         code: 'HH-TDEP2490', url: 'https://rtawoodcabinets.com/products/hh-tdep2490', w: 0.75, kind: 'panel', h: 90, split: 54, drop: 1 }, // 3/4" thick and the 54" split assumed; `split` draws it shaker in the model
    { role: 'each side of the Fridge', note: `Refrigerator end panel, floor to ceiling, left of the fridge (replaced the TEP 2026-10-28).`,
                         code: 'HH-REPV3096', url: 'https://rtawoodcabinets.com/products/hh-repv3096', w: 1.5, kind: 'panel', h: 96 },
    { note: `Space for the Frigidaire PRFC2383AF (70" tall with hinges). The panels stand 36" apart, tight to the fridge (budget plan, 2026-12-07; was 37" with 1/2" clear each side, the manual asks for 3/8"). On the wall behind it: the receptacle and a recessed ice maker outlet box (<a href="../design/options.html#refrigerator">Options</a>).`,
      name: 'Fridge',    code: '36" gap', w: 36,  kind: 'gap', h: 70, tag: 'REF', fridge: true, receptacle: true, receptacleAt: 12, d: 28.5, // 28 1/2" deep with doors
      inside: [{ label: 'ice maker', w: 5, h: 6, at: 12, dx: 29 }], // recessed ice maker outlet box behind the fridge (size and spot assumed)
      upper: [{ note: `Over the fridge, 36" × 18" × 24", two doors, 72"–90", panel to panel, 2" over the fridge's 70" hinges (budget plan, 2026-12-07; was the HH-W362424 at 66"–90", which hit the fridge; Haven Harbor sells no 20" or 21" tall size). 24" deep to line up with the fridge. Riser and crown above it to the ceiling.`, code: 'HH-W361824', url: 'https://rtawoodcabinets.com/products/hh-w361824', w: 36, h: 18, at: 72, d: 24 }, { riser: true, h: 6, at: 90, d: 24 }] },
    { role: 'each side of the Fridge', note: `Refrigerator end panel, floor to ceiling, between the fridge and the pantry (replaced the TEP 2026-10-28).`,
                         code: 'HH-REPV3096', url: 'https://rtawoodcabinets.com/products/hh-repv3096', w: 1.5, kind: 'panel', h: 96 },
    { note: `Pantry, 30" × 90" × 24" (budget plan, 2026-12-07; was the 36" × 93" UT362493ROT4 with four roll-out trays): two pairs of doors, four adjustable shelves (two above, two below), a rail across the middle of the lower doors. Its top in line with the oven cabinet and the HH-W2136s at 90", riser and crown above to the ceiling. Sides finished to match.`,
      name: 'Pantry',    code: 'HH-U309024', url: 'https://rtawoodcabinets.com/products/hh-u309024', w: 30,  kind: 'pantry', h: 90, upper: [{ riser: true, h: 6, at: 90, d: 24 }] },
    { url: 'https://rtawoodcabinets.com/products/hh-o339024', role: 'Oven column, wall oven', note: `Oven cabinet in Harbor blue, 33" × 90" × 24", in line with the pantry (budget plan, 2026-12-07; was the 93" OVD3393): two doors at the top, a wall oven opening with one shelf, three drawers below. A 30" single wall oven, model not chosen: check its cutout against the opening. The junction box goes on the back wall above the unit, at 64". Its right side shows above the counter, past the 12" deep HH-W2136s, and comes finished to match.`,
      name: 'Oven',      code: 'HH-O339024', w: 33,  kind: 'oven', h: 90, inside: [{ label: 'oven j box', w: 4, h: 4, at: 64, dx: 11 }],
      upper: [{ riser: true, h: 6, at: 90, d: 24, side: true }] },
    { note: `Full-height base, one door over two roll-out trays (the B21-FH with the ROT/2 option, 2026-11-16; was one shelf), hinged on the left with its pull at the top right (2026-11-04). The counter butts the OVD3393 at its left end.`,
      name: 'Garage',    code: 'HH-B21FH2RS', url: 'https://rtawoodcabinets.com/products/hh-b21fh2rs', w: 21,  kind: 'door', one: true, trays: 2, receptacle: true,
      upper: [{ light: 'UCB118SNWH', w: 18, h: 1.1, at: 52.9 }, { note: `Wall cabinet, 21" × 36" × 12", one door, 54"–90", in line with the talls (budget plan, 2026-12-07; was a W2127 under a W2112 glass cabinet, 54"–93"). 18.25" clear above the counter.`, code: 'HH-W2136', url: 'https://rtawoodcabinets.com/products/hh-w2136', one: true, h: 36, at: 54 }, { riser: true, h: 6, at: 90 }] },
    { note: `Three-drawer base. The 21.5" wide toaster oven sits on the counter above it, 1/4" past the cabinet on each side.`,
      name: 'Toaster',   code: 'HH-3DB21', url: 'https://rtawoodcabinets.com/products/hh-3db21', w: 21,  kind: 'drawers', n: 3, receptacle: true,
      upper: [{ off: true, appliance: 'toaster oven', w: 21.5, h: 12.7, at: DIMS.counterH }, { light: 'UCB118SNWH', w: 18, h: 1.1, at: 52.9 }, { note: `Wall cabinet, one door, 54"–81", hinged on the right with its pull on the left (2026-11-04).`, code: 'HH-W2136', url: 'https://rtawoodcabinets.com/products/hh-w2136', one: true, left: true, h: 36, at: 54 }, { riser: true, h: 6, at: 90 }] },
    { note: `Three-drawer base. The Ninja Air Fryer XL sits on the counter above it.`,
      name: 'Air Fryer', code: 'HH-3DB21', url: 'https://rtawoodcabinets.com/products/hh-3db21', w: 21,  kind: 'drawers', n: 3, receptacle: true,
      upper: [{ off: true, appliance: 'air fryer', w: 11, h: 14.75, at: DIMS.counterH }, { light: 'UCB118SNWH', w: 18, h: 1.1, at: 52.9 }, { note: `Wall cabinet, one door, 54"–81".`, code: 'HH-W2136', url: 'https://rtawoodcabinets.com/products/hh-w2136', one: true, h: 36, at: 54 }, { riser: true, h: 6, at: 90 }] },
    { note: `Three-drawer base. The Breville BDC650BSS coffee maker sits on the counter above it. The counter stops at the side wall at the right end of the run (no overhang, 2026-10-31).`,
      name: 'Coffee',    code: 'HH-3DB21', url: 'https://rtawoodcabinets.com/products/hh-3db21', w: 21,  kind: 'drawers', n: 3, receptacle: true,
      upper: [{ off: true, coffee: true, w: 8.5, h: 16.3, at: DIMS.counterH }, { light: 'UCB118SNWH', w: 18, h: 1.1, at: 52.9 }, { note: `Wall cabinet, one door, 54"–81", hinged on the right with its pull on the left (2026-11-04).`, code: 'HH-W2136', url: 'https://rtawoodcabinets.com/products/hh-w2136', one: true, left: true, h: 36, at: 54 }, { riser: true, h: 6, at: 90 }] },
  ],
};

// Molding bought by the stick, not part of any one item: rows at the foot of a run's table in docs/cabinets.html and in the order summary, `qty` sticks.
// It follows the `riser` items: the riser closes 90" to the 96" ceiling and the crown covers its top (budget plan, 2026-12-07). The drawings draw both from the riser items.
const TRIM = {
  wall: [
    { code: 'HH-F696', qty: 3, w: 96, h: 6, d: 0.75, url: 'https://rtawoodcabinets.com/products/hh-f696', role: 'riser molding',
      note: `Riser: Haven Harbor 6" × 96" filler boards, scribed to the ceiling, 90"–96", across the HH-W361824, the pantry and the oven cabinet, back along the oven cabinet's right side above the 12" uppers, and across the uppers to the side wall, about 197" in all (budget plan, 2026-12-07). Three boards, so no run has a seam.` },
    { code: 'HH-ACM8', qty: 3, w: 96, h: 1.75, d: 2, url: 'https://rtawoodcabinets.com/products/hh-acm8', role: 'crown molding',
      note: `Haven Harbor shaker crown molding, 1 3/4" × 2", 96" sticks (budget plan, 2026-12-07), at the ceiling along the riser's route and on across the faces of the REP panels at the fridge, returning to the wall along the left REP's side above the 90" HH-TDEP2490. Mitered at the oven cabinet's return and at the open end; it ends square at the side wall. Three sticks.` },
  ],
};

// Inches to the nearest 1/16, as fractions: 34.5 -> "34 1/2", 0.25 -> "1/4".
const inch = x => {
  const n = Math.round(x * 16), w = Math.floor(n / 16);
  let a = n % 16, b = 16;
  if (!a) return String(w);
  while (a % 2 === 0) { a /= 2; b /= 2; }
  return (w ? w + ' ' : '') + a + '/' + b;
};

// What to order, [code, qty, where], shown by docs/cabinets.html, whose run tables price each item from the quotes.
// Every coded item, wall cabinet and TRIM stick; a gap is ordered only when it says what (`orders`). `role` replaces the name in "where".
const orderSummary = (() => {
  const rows = new Map();
  const add = (code, run, label) => {
    const r = rows.get(code) || rows.set(code, { run, labels: [] }).get(code);
    r.labels.push(label);
  };
  for (const run of ['island', 'wall']) for (const c of RUNS[run]) {
    const code = c.kind === 'gap' ? c.orders : c.code;
    if (code) add(code, run, c.role || c.name);
    for (const u of c.upper || []) if (u.code) add(u.code, run, 'over the ' + c.name);
  }
  for (const run of ['island', 'wall']) for (const t of TRIM[run] || []) for (let i = 0; i < t.qty; i++) add(t.code, run, t.role);
  return [...rows].map(([code, { run, labels }]) => {
    const uniq = [...new Set(labels)], over = uniq.every(l => l.startsWith('over the '));
    const list = over ? 'over the ' + uniq.map(l => l.slice(9)).join(', ') : uniq.join(', ');
    return [code, labels.length, `${run}: ${list}`];
  });
})();

DIMS.islandLen = RUNS.island.reduce((s, c) => s + c.w, 0);
DIMS.wallLen = RUNS.wall.reduce((s, c) => s + c.w, 0);

// Flooring (2026-11-29): the open floor only; the cabinets sit on the subfloor. Drawn on sketches/flooring.html, priced on pricing/price.html.
// Pieces [name, x, y, w, h], inches: x from the island's left end, y from its cabinet backs toward the room wall.
DIMS.spices = 48 + 5.5; // the island's left end from the inside face of the house's outer wall (the New layout sketch)
DIMS.waste = 0.15;      // herringbone cuts and waste, an estimate until the floor installer gives one
const FLOOR = (() => {
  const { depth, counter, aisle, wall, seat, spices, wallLen } = DIMS, room = 2 * counter + aisle; // room: the room wall's face
  const find = (run, f) => { let u = 0; for (const c of RUNS[run]) { if (f(c)) return [u, c.w]; u += c.w; } };
  const [fu, fw] = find('wall', c => c.fridge), [du, dw] = find('island', c => c.dishwasher);
  const pieces = [
    ['aisle', -spices, depth, spices + wallLen, room - 2 * depth], // box front to box front (under the toe kicks), from the outer wall to the wall run's end
    ['nook', -spices, room - depth, spices - wall, depth],         // between the outer wall and the side wall at Coffee
    ['fridge', wallLen - fu - fw, room - depth, fw, depth],         // the wall run is seen from the island, so its left end is at the right
    ['dishwasher', du, 0, dw, depth],
    ['island end', -spices, -seat, spices, seat + depth],          // left of the island and its seating overhang
  ];
  const area = pieces.reduce((s, p) => s + p[3] * p[4], 0) / 144; // sq ft
  return { pieces, area, buy: area * (1 + DIMS.waste) };
})();
