// Haven Harbor quote data (rtawoodcabinets.com, RTA, face frame), shown in docs/cabinets.html (the run tables and #quote-haven)
var quotes = quotes || [];
{
// [planned, rtawoodcabinets.com code, qty, regular, sale, glass add-on, notes]; web prices read 2026-12-07
const lines = [
  ['HH-3DB24', 'HH-3DB24', 2, 682.08, 436.53, 0, 'island: spices, plates, three drawers'],
  ['HH-3DB36', 'HH-3DB36', 1, 874.72, 559.82, 0, 'island: cooktop, three drawers'],
  ['HH-B18TCPO', 'HH-B18TCPO', 1, 996.24, 637.59, 0, 'island: trash, soft-close trash pull-out'],
  ['HH-SB36', 'HH-SB36', 1, 547.12, 350.16, 0, 'island: sink, two doors, two false drawer fronts'],
  ['HH-BDEP', 'HH-BDEP', 2, 161.84, 103.58, 0, 'island: island left end door, island right end door, base decorative end panel, 29" × 23.5"'],
  ['DW panel', 'HH-BDEP', 1, 161.84, 103.58, 0, 'island: dishwasher front, base decorative end panel (the HH-DWR3 is a 3" return); confirm it fits the Bosch'],
  ['HH-B242RS', 'HH-B242RS', 1, 708.40, 453.38, 0, 'island: cabinet a, drawer over door, two roll-outs'],
  ['HH-TDEP2490', 'HH-TDEP2490', 1, 495.60, 317.18, 0, "wall: decorative end panel on the left REP's exposed side, 90\" tall"],
  ['HH-REPV3096', 'HH-REPV3096', 2, 241.36, 154.47, 0, 'wall: each side of the Fridge, 1.5" × 96" × 30" deep, ripped to 24"'],
  ['HH-W361824', 'HH-W361824', 1, 388.64, 248.73, 0, 'wall: over the Fridge, two doors (read 2026-12-07)'],
  ['HH-U309024', 'HH-U309024', 1, 1314.32, 841.16, 0, 'wall: Pantry, two pairs of doors, four adjustable shelves'],
  ['HH-O339024', 'HH-O339024', 1, 1603.28, 1026.10, 0, 'wall: Oven column, two doors, wall oven opening with one shelf, three drawers'],
  ['HH-B21FH2RS', 'HH-B21FH2RS', 1, 858.48, 549.43, 0, 'wall: Garage, full-height door, two roll-outs'],
  ['HH-3DB21', 'HH-3DB21', 3, 643.44, 411.80, 0, 'wall: Toaster, Air Fryer, Coffee, three drawers'],
  ['HH-W2136', 'HH-W2136', 4, 369.60, 236.54, 0, 'wall: over the Garage, Toaster, Air Fryer and Coffee, one door'],
  ['HH-F696', 'HH-F696', 3, 132.16, 84.58, 0, 'wall: riser, 6" × 96" filler boards'],
  ['HH-ACM8', 'HH-ACM8', 3, 88.48, 56.63, 0, 'wall: crown molding, shaker, 1 3/4" × 96"'],
];
// 'planned / code' lines whose size (W × H × D, as supplied) differs from the plan's in cabinets.html
const resized = ['HH-BDEP / HH-BDEP', 'HH-REPV3096 / HH-REPV3096'];
quotes.push({ id: 'haven', label: 'Haven Harbor', rank: 1, lines, resized });
}
