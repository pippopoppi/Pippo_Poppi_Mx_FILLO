import assert from 'node:assert/strict';
import { Soil } from '../js/track/soil.js';
import { buildTraining,buildCircuit } from '../js/track/trackGenerator.js';
import { TRAINING,OUTDOOR,CIRCUIT } from '../js/track/trackDefinition.js';
import { PhysicsWorld } from '../js/physics/physicsWorld.js';
import { ASSISTS } from '../js/config.js';
import { Autopilot } from '../js/autopilot.js';

const t=buildTraining(TRAINING),T=t.terrain,S=T.soil=new Soil(T);
const base=T.height(32,0);
function pass(wet,evo,slip=0){
  S.reset(false);S.configure(wet,evo);
  const w={N:1100,t:[1,0,0],point:[0,0,0],vx:12,kappa:slip,alpha:0,slipV:12*slip,contact:true,surf:0};
  for(let i=0;i<80;i++){w.point[0]=28+i*.1;S.wheel(w,1/120);}
  return base-T.height(32,0);
}
assert.equal(pass(1,0),0);
const dry=pass(0,2),normal=pass(1,2),mud=pass(4,2);
assert(dry>0&&dry<normal&&normal<mud);
assert(pass(1,2,.8)>normal);
assert(pass(1,3)>normal);
assert(S.sample(32,.3)>0);
console.log('Single tyre pass depth in mm', [dry,normal,mud].map(x=>(1000*x).toFixed(2)));
for(const x of [31.9999,32,32.0001,32.05])for(const z of [-.12,.05,.22]){
 const n=[],e=1e-5;T.normal(x,z,n);
 assert(Math.abs((T.height(x+e,z)-T.height(x-e,z))/(2*e)+n[0]/n[1])<1e-5);
 assert(Math.abs((T.height(x,z+e)-T.height(x,z-e))/(2*e)+n[2]/n[1])<1e-5);
}
S.configure(4,3);
for(let i=0;i<400;i++)S.stamp(32,0,1,0,.005,0);
assert(S.deepest<.097);
S.reset(false);assert.equal(T.height(32,0),base);
for(let wet=0;wet<=4;wet++){
 S.configure(wet,2);S.reset(false);
 const w=new PhysicsWorld(T);w.spawn(4,0,0);w.bike.input.throttle=.6;
 for(let i=0;i<480;i++)w.step();
 assert(!w.bad && !w.bike.crashed && S.count>0);
 console.log('Launch',wet,w.bike.forwardSpeed.toFixed(2),'m/s',S.deepest.toFixed(4),'m');
}
S.reset(true);S.seed(t);assert(S.deepest>.01);
for(const def of [CIRCUIT,OUTDOOR]){
 const track=buildCircuit(def),L=track.line,terrain=track.terrain,soil=terrain.soil=new Soil(terrain);
 const w=new PhysicsWorld(terrain), b=w.bike,o={},bot=new Autopilot(track,{pace:def===CIRCUIT ? .65 : .8});
 b.assist={...ASSISTS.simulation};w.spawn(L.x[track.start],L.z[track.start],track.heading(track.start));
 let laps=0,prev=0;
 for(let k=0;k<120*320&&laps<2;k++){
  bot.drive(b,o);Object.assign(b.input,o);b.rider.standing=o.stand;
  w.step();w.events.length=0;const s=terrain.s[terrain.index(b.pos[0],b.pos[2])];
  assert(!w.bad&&!b.crashed,def.name+' '+s+' '+w.crashReason);
  if(prev>.9*L.length&&s>=0&&s<80)laps++;
  if(s>=0)prev=s;
 }
 console.log(def.name,laps,'laps, peak wear',soil.deepest,'bytes',soil.pages.filter(Boolean).length*1600);
 assert(laps===2&&soil.deepest>0);
 soil.reset(true);soil.seed(track);assert(soil.count>0);
}
// Fixed line with spin, braking, and side slip. The field persists with
// evolution disabled, then reset must remove both height and slope.
S.reset(false);S.configure(4,3);
const locked={N:1650,t:[1,0,0],point:[32,0,0],vx:0,kappa:1,alpha:.2,slipV:10,contact:true,surf:0};
for(let i=0;i<200;i++)S.wheel(locked,1/120);
const sunk=T.height(32,0);
assert(sunk<base-.03);
S.configure(1,0);S.wheel(locked,1/120);assert.equal(sunk,T.height(32,0));
S.reset(false);assert.equal(T.height(32,0),base);
S.configure(1,3);
locked.contact=false;S.wheel(locked,1/120);assert.equal(S.count,0);
locked.contact=true;locked.slipV=0;S.wheel(locked,1/120);assert.equal(S.count,0);
console.log('PASS soil geometry, launches, laps, freeze, reset and contact tests');
