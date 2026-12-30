import assert from 'node:assert/strict';
import { THREE } from '../js/graphics/geo.js';
import { Environment } from '../js/graphics/environment.js';
import { soilView } from '../js/graphics/soilMesh.js';
import { Soil } from '../js/track/soil.js';
import { buildTraining } from '../js/track/trackGenerator.js';
import { TRAINING } from '../js/track/trackDefinition.js';
const track=buildTraining(TRAINING), T=track.terrain;
const env=Object.assign(Object.create(Environment.prototype),{track,chunks:[],shade:[],group:new THREE.Group(),terrainMat:new THREE.MeshLambertMaterial(),q:1});
env.terrain(track);
const soil=T.soil=new Soil(T);
const cam={x:24,z:0}; // x=24 lies on two neighbouring chunks
for(let pass=0;pass<6;pass++){
 soil.stamp(24,0,1,0,.005,0);
 soilView(env,cam);
 const near=env.chunks.filter(c=>c.fine);
 assert.equal(near.length,2);
 for(const c of near){
  const pos=c.mesh.geometry.attributes.position;
  let err=0;
  for(let i=0;i<c.fine.q.w**2;i++){
    const x=pos.getX(i)+c.mesh.position.x,z=pos.getZ(i)+c.mesh.position.z;
    err=Math.max(err,Math.abs(T.height(x,z)-pos.getY(i)));
  }
  assert(err<.00001,'mesh error '+err);
 }
}
soil.reset(false);soilView(env,cam);
assert(env.chunks.every(c=>c.mesh.geometry===c.g));
console.log('PASS rendered vertices match physics across chunk seam, incremental wear and reset');
