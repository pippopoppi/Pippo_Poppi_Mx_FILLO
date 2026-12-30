import { buildTraining } from '../js/track/trackGenerator.js';
import { TRAINING } from '../js/track/trackDefinition.js';
import { PhysicsWorld } from '../js/physics/physicsWorld.js';
import { tune, profiles } from '../js/setup.js';
import assert from 'node:assert/strict';
const terrain = buildTraining(TRAINING).terrain;
function jump(setup, speed, drift=0) {
  const w = new PhysicsWorld(terrain), b = w.bike;
  if (setup) tune(b, {setup});
  w.spawn(68,15,0,speed);
  b.rider.standing=true;
  b.input.throttle=0.25;
  let flight=0, pitch=null, fork=0,rear=0;
  for(let i=0;i<480;i++){
    // Controlled lateral velocity disturbance in flight, shared by rider and bike.
    if (drift && b.airTime>0.4) { b.vel[2]+=drift; b.rider.vel[2]+=drift; drift=0; }
    w.step();
    assert(!w.bad && Number.isFinite(b.pitch));
    if(b.pos[0]<92) continue;
    flight=Math.max(flight,b.airTime);
    if(flight>0.1 && b.grounded) pitch ??= b.pitch*180/Math.PI;
    if(pitch!==null){
      fork=Math.max(fork,b.compF*1000);
      rear=Math.max(rear,b.compR*1000);
    }
    if(b.pos[0]>150 || b.crashed) break;
  }
  return {flight,pitch,fork,rear,crash:w.crashReason};
}
for(const v of [13,16,19,22]){
  assert.deepEqual(jump(null,v),jump('Stock',v));
  const stock = jump('Stock',v);
  const tuned = jump('Jump',v);
  assert(tuned.pitch !== null && stock.pitch !== null && tuned.pitch > stock.pitch);
  assert(!tuned.crash);
  console.log(v,stock.pitch,tuned.pitch);
}
for (const setup of Object.keys(profiles)) {
  for (const drift of [1.5,2,-2,3,-3,5]) {
    const r=jump(setup,16,drift);
    console.log(setup,drift,r.pitch,r.crash || 'OK');
    assert(r.pitch !== null);
    if (setup==='Stock' && Math.abs(drift)<=2) assert(!r.crash);
  }
}

// No cross-talk between bikes or between high-speed compression and rebound.
import { damperForce } from '../js/physics/suspension.js';
const bike = new PhysicsWorld(terrain).bike;
const ref = new PhysicsWorld(terrain).bike;
tune(bike, {setup:'Custom', forkFast:65, shockPreload:30});
for (const v of [-4,0,1.6]) assert.equal(damperForce(bike.forkSpec,0.1,v), damperForce(ref.forkSpec,0.1,v));
assert(damperForce(bike.forkSpec,0.1,4) < damperForce(ref.forkSpec,0.1,4));
assert.equal(bike.shockSpec.preload,ref.shockSpec.preload+30);
assert.equal(bike.forkSpec.preload,ref.forkSpec.preload);
