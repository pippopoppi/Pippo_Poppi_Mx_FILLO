import { THREE } from './geo.js';

// Refine only worn chunks close to the camera. The unmodified coarse
// geometry is kept for immediate restoration on reset or at distance.
function refine(c,T,grid) {
  const scale=T.cell===.5?4:3,q=grid(1/scale),w=q.w;
  const count=w*w+q.ring.length,g=new THREE.BufferGeometry();
  const attr=(name,A,n,norm=false)=>g.setAttribute(name,new THREE.BufferAttribute(new A(count*n),n,norm));
  attr('position',Float32Array,3);attr('normal',Int8Array,4,true);attr('color',Uint8Array,4,true);
  g.setAttribute('uv',q.uv); g.setIndex(q.lods[0]);
  g.boundingSphere=c.g.boundingSphere.clone();g.boundingSphere.radius+=.3;
  c.mesh.geometry=g;
  c.fine={g,q,scale};
}
const normal=[0,0,0];
function refresh(c,T,box) {
  const {g,q,scale}=c.fine, {m,w}=q;
  const step=T.cell/scale,X=c.mesh.position.x,Z=c.mesh.position.z;
  const x0=box?Math.max(0,Math.floor((box.x0+T.x0-X)/step)):0;
  const x1=box?Math.min(m,Math.ceil((box.x1+T.x0-X)/step)):m;
  const z0=box?Math.max(0,Math.floor((box.z0+T.z0-Z)/step)):0;
  const z1=box?Math.min(m,Math.ceil((box.z1+T.z0-Z)/step)):m;
  const P=g.attributes.position.array,N=g.attributes.normal.array,K=g.attributes.color.array;
  const B=c.g.attributes.color.array;
  const put=(v,i,j,drop)=>{
    const x=X+i*step,z=Z+j*step,h=T.normal(x,z,normal);
    P[v*3]=i*step;P[v*3+1]=h-drop;P[v*3+2]=j*step;
    const k=4*v;
    for(let n=0;n<3;n++)N[k+n]=127*normal[n];
    const a=Math.min(39,i/scale|0),b=Math.min(39,j/scale|0);
    const u=i/scale-a,t=j/scale-b,l=4*(b*41+a);
    const depth=T.soil.sample(x,z);
    const shade=1+Math.max(-.70,Math.min(.26,depth*42));
    for(let n=0;n<3;n++){
      const p=l+n;
      K[k+n]=Math.min(255,shade*((1-t)*((1-u)*B[p]+u*B[p+4])+t*((1-u)*B[p+164]+u*B[p+168])));
    }
    K[k+3]=255;
  };
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++)put(j*w+i,i,j,0);
  const border=x0===0||x1===m||z0===0||z1===m;
  if(border)q.ring.forEach(([i,j],k)=>{if(i>=x0&&i<=x1&&j>=z0&&j<=z1)put(w*w+k,i,j,.35);});
  for(const name of ['position','normal','color']){
    const a=g.attributes[name];
    if(box&&a.addUpdateRange){
      a.addUpdateRange(z0*w*a.itemSize,(z1-z0+1)*w*a.itemSize);
      if(border)a.addUpdateRange(w*w*a.itemSize,q.ring.length*a.itemSize);
    }
    a.needsUpdate=true;
  }
}
export function soilView(env,cam){
  const T=env.track.terrain,S=T.soil;
  if(!S)return;
  // Retain a small hysteresis band. Only one distant tile built per frame.
  let budget=1;
  for(const c of env.chunks){
    const box=S.regions.get(c.key);
    const dist=Math.hypot(c.x-cam.x,c.z-cam.z);
    const range=[20,26,34][env.q];
    if(c.fine&&(!box||dist>range+7||c.serial!==S.serial)){
      c.mesh.geometry=c.g;c.fine.g.dispose();c.fine=null;
    }
    if(!box||dist>range&&!c.fine)continue;
    if(!c.fine){
      if(budget<=0&&dist>16)continue;
      refine(c,T,env.soilGrid);refresh(c,T,null);c.serial=S.serial;budget--;
    }else if(box.x0!==Infinity)refresh(c,T,box);
    box.x0=box.z0=Infinity;box.x1=box.z1=-Infinity;
  }
}
