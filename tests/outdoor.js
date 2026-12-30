// Ridge Valley terrain, respawn and automated lap checks.
import { buildCircuit, buildTraining } from '../js/track/trackGenerator.js';
import { OUTDOOR, CIRCUIT, TRAINING } from '../js/track/trackDefinition.js';
import { PhysicsWorld } from '../js/physics/physicsWorld.js';
import { ASSISTS } from '../js/config.js';
import { Autopilot } from '../js/autopilot.js';

const c = buildCircuit(OUTDOOR), L = c.line, T = c.terrain; let bad = 0;
const check = (n, ok, x = '') => { if (!ok) bad++; console.log(`[${ok ? 'PASS' : 'FAIL'}] ${n}${x ? ': ' + x : ''}`); };

check('track length 1500-1800 m', L.length > 1500 && L.length < 1800, L.length.toFixed(0) + ' m');
{ // the surface must be smooth: no height steps, no normal jumps along 5 lines around the lap
  const n = [0, 0, 0], p = [0, 0, 0]; let dh = 0, dn = 0;
  for (const off of [-4, -2, 0, 2, 4]) { let h0 = null; for (let i = 0; i < L.n * 10; i++) { const k = Math.floor(i / 10), f = i / 10 - k, a = k % L.n, b = (k + 1) % L.n, x = L.x[a] + (L.x[b] - L.x[a]) * f - L.tz[a] * off, z = L.z[a] + (L.z[b] - L.z[a]) * f + L.tx[a] * off, h = T.normal(x, z, n); if (h0 !== null) { dh = Math.max(dh, Math.abs(h - h0)); dn = Math.max(dn, Math.hypot(n[0] - p[0], n[1] - p[1], n[2] - p[2])); } h0 = h; p[0] = n[0]; p[1] = n[1]; p[2] = n[2]; } }
  check('no terrain steps (5 cm sampling)', dh < 0.06, `largest height change ${(dh * 100).toFixed(1)} cm`); check('continuous normals', dn < 0.16, `largest change ${(dn * 57.3).toFixed(1)} deg per 5 cm`);
}
for (const i of c.safe) { const w = new PhysicsWorld(T); w.spawn(L.x[i], L.z[i], c.heading(i)); for (let k = 0; k < 60; k++) w.step(); if (w.bike.speed > 0.8 || Math.abs(w.bike.lean) > 0.1 || w.bike.crashed) { check('safe respawn', false, `s=${(i * L.ds).toFixed(0)}`); } }
check(`respawn points settle upright`, true, `${c.safe.length} tested`);

function laps(preset, pace, n) {
  const w = new PhysicsWorld(T), b = w.bike, bot = new Autopilot(c, { pace }), o = {}, times = []; b.assist = { ...ASSISTS[preset] }; w.spawn(L.x[c.start], L.z[c.start], c.heading(c.start)); let crashes = 0, prev = 0, t0 = 0, air = 0;
  for (let k = 0; k < 120 * 170 * n && times.length < n; k++) { bot.drive(b, o); Object.assign(b.input, { steer: o.steer, throttle: o.throttle, brake: o.brake, rearBrake: o.rearBrake, riderX: o.riderX, riderZ: 0 }); b.rider.standing = o.stand; w.step(); const s = T.s[T.index(b.pos[0], b.pos[2])]; for (const e of w.events) if (e.type === 'crash') {crashes++; console.log('crash',s,w.crashReason,b.pos)}; w.events.length = 0; air = Math.max(air, b.airTime); if (w.bad) return { bad: true }; if (b.crashed && w.t.crash > 2) { const i = c.safeBefore(prev); w.spawn(L.x[i], L.z[i], c.heading(i)); } if (s >= 0) { if (prev > L.length * 0.9 && s < 100) { times.push((k - t0) / 120); t0 = k; } prev = s; } }
  return { times, crashes, air };
}
for (const [p, pace] of [['beginner', 0.7], ['beginner', 0.95], ['simulation', 0.65], ['simulation', 0.8]]) { const r = laps(p, pace, 2); check(`${p}, pace ${pace}: two clean laps`, !r.bad && r.times.length === 2 && r.crashes === 0, `${r.times?.map((t) => t.toFixed(1)).join(' / ')} s, longest flight ${r.air?.toFixed(2)} s`); }

process.exitCode = Number(bad > 0);
