import {PhysicsWorld,FlatTerrain} from '../js/physics/physicsWorld.js';
for(const gas of [.2,.45,1]) {
 const w=new PhysicsWorld(new FlatTerrain()),b=w.bike; w.spawn(0,0,0);
 for(let i=0;i<120;i++)w.step();
 b.input.throttle=gas;let peak=0,last=0,vel=[];
 for(let i=0;i<240;i++){w.step();let t=b.gearbox.torque;if(i<60)peak=Math.max(peak,Math.abs(t-last));last=t;if([11,23,59,119,239].includes(i))vel.push((b.forwardSpeed*3.6).toFixed(2))}
 console.log(gas,peak,vel,b.crashed)
}
