import { BIKE } from './config.js';

// Percent of stock, except preload which is an offset in newtons at the strut / rear wheel.
export const knobs = [
  ['Spring', 'Spring rate', 80, 120, 100],
  ['Preload', 'Preload Δ', -40, 80, 0],
  ['Comp', 'Compression', 65, 135, 100],
  ['Fast', 'Fast compression', 60, 140, 100],
  ['Reb', 'Rebound', 65, 145, 100],
];
export const stock = Object.fromEntries(['fork','shock'].flatMap(end =>
  knobs.map(([k,,,,v]) => [end+k, v])));
export const profiles = {
  Stock: stock,
  Soft: { ...stock, forkSpring:90, shockSpring:90, forkComp:85, shockComp:85, forkFast:85, shockFast:85 },
  Jump: { ...stock, shockReb:135, shockComp:85, forkReb:85 },
};
export const defaults = { ...stock, setup:'Stock' };

export function resolveSetup(s) {
  if (Object.hasOwn(profiles, s.setup)) return profiles[s.setup];
  const out = { ...stock };
  for (const end of ['fork','shock']) for (const [k,,lo,hi] of knobs) {
    const key = end+k, v = s[key];
    if (Number.isFinite(v)) out[key] = Math.max(lo, Math.min(hi, Math.round(v/5)*5));
  }
  return out;
}

export function tune(bike, settings) {
  const values = resolveSetup(settings);
  for (const [end, base] of [['fork',BIKE.suspF], ['shock',BIKE.suspR]]) {
    const factor = key => values[end+key]/100;
    bike[end+'Spec'] = {
      ...base, preload:base.preload + values[end+'Preload'],
      k1:base.k1*factor('Spring'), k2:base.k2*factor('Spring'),
      cComp:base.cComp*factor('Comp'), cReb:base.cReb*factor('Reb'),
      fastComp:base.highSpeed*factor('Fast'),
    };
  }
}
