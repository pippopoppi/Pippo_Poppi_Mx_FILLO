// Track data only, no code paths. Metres. x east, z south, y up.
// Control points: [x, z, elevation, width]. Features start at the centreline point closest to `at`
// and run in riding direction.
//   table  { h, up, top, down }           ramp, flat top, landing
//   double { h, up, gap, h2, down }       ramp, gap, landing crest
//   single { h, up, down }
//   rollers{ h, len, n }                  n rounded humps, len = spacing
//   whoops { h, len, n }
//   bumps  { h, len, n }                  mild braking bumps
export const CIRCUIT = {
  name: 'Pippo Poppi Circuit',
  bounds: [-84, -40, 208, 185], cell: 0.4,
  points: [
    [-18, 0, 0, 12], [20, 0, 0, 12], [60, 0, 0, 12], [100, 0, 0, 12], [130, 0, 0.3, 12],
    [145, 0, 0.5, 12], [162, 7, 0.8, 12], [169, 24, 1.2, 12], [162, 41, 1.5, 12], [145, 48, 1.6, 11],      // T1 sweeper
    [115, 48, 1.5, 10], [85, 48, 1.2, 10], [68, 48, 1.0, 10],
    [58, 48, 0.9, 9.5], [50.6, 50.6, 0.9, 9.5], [48, 57.5, 0.8, 9.5], [50.6, 64.4, 0.8, 9.5], [58, 67, 0.8, 9.5], // T2 hairpin
    [85, 67, 0.8, 10], [115, 67, 1.2, 10], [136, 67, 2.0, 10],
    [145, 67, 2.2, 10], [155.6, 71.4, 2.4, 10], [160, 82, 2.6, 10], [155.6, 92.6, 2.8, 10], [145, 97, 3.0, 10],   // T3 berm
    [110, 97, 3.2, 10], [75, 97, 3.0, 10], [45, 97, 3.0, 10],
    [32, 97, 3.0, 9.5], [24.2, 100.2, 3.1, 9.5], [21, 108, 3.2, 9.5], [24.2, 115.8, 3.4, 9.5], [32, 119, 3.6, 9.5], // T4 flat
    [55, 119, 5.0, 10], [80, 119, 7.2, 10], [100, 119, 8.4, 10],
    [110, 119, 8.8, 10], [119.2, 122.8, 9.0, 10], [123, 132, 9.0, 10], [119.2, 141.2, 9.0, 10], [110, 145, 8.8, 10], // T5 sand
    [80, 145, 7.6, 11], [50, 145, 5.2, 11], [20, 145, 3.0, 11], [0, 145, 2.0, 11],
    [-18, 145, 1.6, 11], [-36.4, 137.4, 1.4, 11], [-44, 119, 1.2, 11],                                      // T6 fast, flat
    [-44, 90, 1.0, 10], [-44, 60, 0.8, 10], [-44, 35, 0.4, 10],
    [-44, 26, 0.2, 11], [-36.4, 7.6, 0, 12],                                                                // T7 back to the straight
  ],
  start: [2, 0], finish: [10, 0],
  features: [
    { type: 'bumps', at: [112, 0], h: 0.07, len: 2.4, n: 7 },
    { type: 'table', at: [124, 48], h: 1.15, up: 7, top: 6.5, down: 6.5, label: 'First tabletop' },
    { type: 'single', at: [94, 48], h: 0.45, up: 3.8, down: 4.5 },
    { type: 'double', at: [82, 67], h: 1.25, up: 6.2, gap: 7, h2: 1.1, down: 6, label: 'Double' },
    { type: 'bumps', at: [120, 67], h: 0.06, len: 2.3, n: 6 },
    { type: 'whoops', at: [126, 97], h: 0.38, len: 3.3, n: 11, label: 'Whoops' },
    { type: 'rollers', at: [80, 97], h: 0.65, len: 6.6, n: 3, label: 'Rhythm' },
    { type: 'table', at: [58, 119], h: 1.35, up: 7.2, top: 7.5, down: 7, label: 'Uphill table' },
    { type: 'table', at: [86, 145], h: 1.7, up: 8.5, top: 10, down: 9, label: 'Big table' },
    { type: 'single', at: [36, 145], h: 0.85, up: 5, down: 6.5 },
    { type: 'double', at: [-44, 103], h: 1.2, up: 6.2, gap: 6.5, h2: 1.05, down: 6, label: 'Second double' },
    { type: 'rollers', at: [-44, 70], h: 0.5, len: 6, n: 4 },
  ],
  // banked outside edge: height at the edge, centred on the apex, half length along the track
  berms: [
    { at: [169, 24], h: 1.5, half: 40 }, { at: [48, 57.5], h: 1.5, half: 19 }, { at: [160, 82], h: 1.6, half: 27 },
    { at: [123, 132], h: 0.9, half: 22 }, { at: [-36.4, 7.6], h: 1.3, half: 24 },
  ],
  surfaces: [
    { at: [21, 108], half: 20, surf: 1 }, { at: [123, 132], half: 21, surf: 3 }, { at: [-36.4, 137.4], half: 14, surf: 1 },
  ],
};

// Training ground: an oval of lanes on flat ground. Rectangles are [x0, z0, x1, z1].
export const TRAINING = {
  name: 'Training area',
  bounds: [-56, -34, 216, 92], cell: 0.4,
  start: [4, 0, 0],
  dirt: [[-8, -6, 162, 6], [-8, 10, 162, 20], [-8, 22, 162, 34]],
  turns: [{ c: [162, 14], r0: 8, r1: 20.5, side: 1, bank: 1.5 }, { c: [-8, 14], r0: 8, r1: 20.5, side: -1, bank: 0 }],
  ramps: [
    { x: 40, z: 15, w: 8, h: 0.7, up: 4.6, top: 3, down: 4.5 },
    { x: 92, z: 15, w: 8, h: 1.4, up: 7, top: 7, down: 7 },
  ],
  bumps: { x: 128, z: 28, w: 10, h: 0.20, len: 4, n: 14, dir: -1 },
  patches: [[-4, 42, 36, 54, 0], [40, 42, 80, 54, 1], [84, 42, 124, 54, 2], [128, 42, 168, 54, 3]],
};

// Outdoor MX. Heights are relative to the start straight. Long landings
// leave an uninterrupted braking zone before each banked turn.
export const OUTDOOR = {
  name: 'Ridge Valley MX', demoBrake: 3.8, demoReturn: [65,248], bounds: [-94,-36,316,290], cell: 0.5,
  start: [2,0], finish: [10,0],
  points: [
    [-18,0,0,14],[25,0,0,14],[98,0,0,14],[168,0,1,14],[210,0,2,14],
    [228,0,2.4,14],[249,9,3,14],[258,30,4,14],[249,51,5,14],[228,60,6,14],
    [200,60,6.8,13],[145,60,9,13],[106,60,11,13],[74,54,13,12],[44,54,14,12],
    [30,60,14.4,12],[24,74,15,12],[30,88,15.2,12],[44,94,15,12],
    [69,97,14,12],[110,102,12,12],[147,107,10,12],[183,110,8,12],
    [197,116,7.6,12],[203,130,7,12],[197,144,6.7,12],[183,150,6.5,12],
    [159,150,6,12],[114,150,5,12],[77,150,4,12],[48,150,4,12],
    [33,156,4.4,12],[27,171,5,12],[33,186,6,12],[48,192,7,12],
    [76,192,9,13],[123,192,13,13],[174,192,16,13],[224,192,17,13],
    [245,201,17,14],[254,222,16,14],[245,243,15,14],[224,252,14,14],
    [193,252,13,14],[139,252,10,14],[90,252,7,14],[45,244,5,14],[-16,235,4,14],
    [-44,223,3,14],[-56,195,2,14],[-56,154,1,13],[-56,100,0,13],[-56,55,0,13],
    [-56,38,0,13],[-45,11,0,14]
  ],
  features: [
    { type:'table', at:[172,60], h:1.55, up:11, top:15, down:18, label:'Skyline' },
    { type:'table', at:[88,97], h:1.35, up:10, top:13, down:17, label:'Drop' },
    { type:'rollers', at:[145,150], h:0.36, len:9, n:4, label:'Rhythm' },
    { type:'double', at:[95,192], h:1.6, up:10, gap:13, h2:1.45, down:17, label:'Ridge double' },
    { type:'table', at:[158,252], h:1.8, up:13, top:19, down:21, label:'Valley flight' },
    { type:'bumps', at:[-56,83], h:0.045, len:3.3, n:5 }
  ],
  berms: [
    {at:[258,30],h:1.8,half:53},{at:[24,74],h:1.7,half:36},
    {at:[203,130],h:1.5,half:36},{at:[27,171],h:1.6,half:35},
    {at:[254,222],h:1.8,half:52},{at:[-44,223],h:1.3,half:40},
    {at:[-45,11],h:1.65,half:29}
  ],
  surfaces: [{at:[203,130],half:29,surf:3},{at:[-44,223],half:36,surf:1}]
};
