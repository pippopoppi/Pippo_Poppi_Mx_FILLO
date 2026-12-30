import { OUTDOOR } from '../js/track/trackDefinition.js';
import { buildCircuit } from '../js/track/trackGenerator.js';
import { PhysicsWorld } from '../js/physics/physicsWorld.js';
import { Autopilot } from '../js/autopilot.js';
import { ASSISTS } from '../js/config.js';
const t=buildCircuit(OUTDOOR), L=t.line, T=t.terrain;
const pilot=new Autopilot(t);
for (const f of t.features.filter(f=>f.up)) for(const speed of [45,55,65,75,85]){
 const w=new PhysicsWorld(T),b=w.bike,o={},i=Math.round((f.s0-16)/L.ds);
 b.assist={...ASSISTS.simulation};
 w.spawn(L.x[i],L.z[i],t.heading(i),speed/3.6);
 let lip=null,land=null,ready=0;
 for(let j=0;j<800&&!b.crashed;j++){
  const u=T.s[T.index(b.pos[0],b.pos[2])]-f.s0-f.up;
  if(u>f.len-f.up+10)break;
  pilot.drive(b,o);
  if(b.grounded&&u<0){o.brake=0;o.throttle=Math.max(0,Math.min(1,0.22+0.6*(speed/3.6-b.forwardSpeed)))}
  Object.assign(b.input,o); b.rider.standing=true;
  w.step();
  if(u>=0&&lip===null)lip=Math.round(b.forwardSpeed*3.6);
  ready=Math.max(ready,b.rider.ready);
  if(u>0&&land===null&&w.events.some(e=>e.type==='landing'&&e.air>.12))land=u.toFixed(1);
  w.events.length=0;
 }
 console.log(f.label,lip,land,ready.toFixed(2),w.crashReason||'ok');
}
