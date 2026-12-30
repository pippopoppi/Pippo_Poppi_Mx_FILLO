import { SURFACES } from '../config.js';

// Calibrated for play, not a measured soil constitutive law. Each column
// follows the original material order: hardpack, loose, grass, sand.
const grip = [
  [.94,.91,.94,.93], [1,1,1,1], [.97,1.02,.82,1.08],
  [.81,.84,.64,1.01], [.63,.68,.5,.84]
];
const drag = [
  [.94,1,1,1.03], [1,1,1,1], [1.18,1.12,1.15,.91],
  [1.8,1.6,1.4,1.1], [3.8,2.4,1.9,1.45]
];
const softness = [.35,1,1.55,2.5,4];
const rate = [0,.45,1,2.35];
const limit = [.058,.078,.024,.094];
const clamp = (x,a,b) => Math.min(b,Math.max(a,x));

// Sparse 2 m pages. Read across page boundaries before interpolation so
// adjacent pages share both height and slope. No per-contact allocations.
export class Soil {
  constructor(T) {
    this.T=T;
    this.cols=Math.ceil(T.nx*T.cell/2)+1;
    this.pages=[];
    this.regions=new Map();
    this.grad=[0,0];
    this.reset(false);
    this.configure(1,2);
  }
  configure(wet,evolution) {
    this.wet=grip[wet] ? wet : 1;
    this.rate=rate[evolution] ?? 1;
    this.T.materials=SURFACES.map((s,i)=>({...s,mu:s.mu*grip[this.wet][i],crr:s.crr*drag[this.wet][i]}));
  }
  reset(prepared) {
    this.pages.length=0; this.regions.clear();
    this.prepared=prepared; this.count=0; this.deepest=0;
    this.serial=(this.serial||0)+1;
  }
  at(i,j) {
    if(i<0||j<0) return 0;
    const a=(i/20)|0,b=(j/20)|0,p=this.pages[b*this.cols+a];
    return p ? p[(j-b*20)*20+i-a*20] : 0;
  }
  sample(x,z,gradient=null) {
    const u=(x-this.T.x0)*10,v=(z-this.T.z0)*10;
    const i=Math.round(u),j=Math.round(v),a=u-i,b=v-j;
    const l=.5*(.5-a)**2,c=.75-a*a,r=.5*(.5+a)**2;
    const d=.5*(.5-b)**2,m=.75-b*b,t=.5*(.5+b)**2;
    let h=0,dx=0,dz=0;
    for(let k=-1;k<=1;k++){
      const A=this.at(i-1,j+k),B=this.at(i,j+k),C=this.at(i+1,j+k);
      const row=l*A+c*B+r*C,w=k===0?m:k<0?d:t;
      h+=w*row;
      if(gradient){
        dx+=w*((a-.5)*A-2*a*B+(a+.5)*C);
        dz+=row*(k===0?-2*b:k<0?b-.5:b+.5);
      }
    }
    if(gradient){gradient[0]=10*dx;gradient[1]=10*dz;}
    return h;
  }
  // Aggregate dirty bounds per render chunk, including shared edges.
  dirty(x,z) {
    const w=40*this.T.cell;
    for(let j=Math.floor((z-.8)/w);j<=Math.floor((z+.8)/w);j++)
    for(let i=Math.floor((x-.8)/w);i<=Math.floor((x+.8)/w);i++){
      const key=j*1024+i;
      let box=this.regions.get(key);
      if(!box){box={x0:Infinity,z0:Infinity,x1:-Infinity,z1:-Infinity};this.regions.set(key,box);}
      box.x0=Math.min(box.x0,x-.8); box.z0=Math.min(box.z0,z-.8);
      box.x1=Math.max(box.x1,x+.8); box.z1=Math.max(box.z1,z+.8);
    }
  }
  stamp(x,z,tx,tz,amount,sf) {
    const T=this.T;
    if(!T.inside(x,z,1)||amount<=0) return;
    x-=T.x0; z-=T.z0;
    const u=x*10,v=z*10,I=Math.round(u),J=Math.round(v);
    const depth=limit[sf]*(.78+.22*this.wet);
    // Elliptical contact core and two small shoulders of displaced soil.
    // The remaining pore volume decreases with depth (compaction).
    for(let j=J-5;j<=J+5;j++)for(let i=I-5;i<=I+5;i++){
      const dx=i-u,dz=j-v,along=dx*tx+dz*tz,side=Math.abs(dz*tx-dx*tz);
      if(Math.abs(along)>=3.4||side>=4.4)continue;
      const core=Math.max(0,1-side*side/4.84);
      const ridge=Math.max(0,1-((side-3.1)/1.3)**2);
      const delta=amount*(1-along*along/11.56)**2*(.22*ridge*ridge-core*core);
      const a=i/20|0,b=j/20|0,idx=b*this.cols+a;
      const p=this.pages[idx] ||= new Float32Array(400);
      const k=(j-b*20)*20+i-a*20,old=p[k];
      const capacity=delta<0?depth:depth*.33;
      const next=old+delta*clamp(1-Math.sign(delta)*old/capacity,0,1);
      p[k]=clamp(next,Math.min(old,-depth),Math.max(old,depth*.33));
      this.deepest=Math.max(this.deepest,-p[k]);
    }
    this.count++; this.dirty(x,z);
  }
  wheel(w,dt) {
    if(!this.rate||!w.contact||w.N<20)return;
    const speed=Math.abs(w.vx), slip=Math.min(12,w.slipV);
    if(speed+slip<.23)return;
    const scale=Math.hypot(w.t[0],w.t[2])||1;
    const tx=w.t[0]/scale,tz=w.t[2]/scale;
    const length=speed*dt,n=Math.max(1,Math.ceil(length/.10));
    const load=Math.min(2.4,w.N/1000);
    const scrub=1+Math.min(2.5,Math.abs(w.kappa)*1.8+Math.abs(w.alpha)*3);
    const wear=.0034*this.rate*softness[this.wet]*[1,1.42,.46,2][w.surf];
    const bite=Math.min(.005,wear*load*scrub*(length+.32*slip*dt)/n);
    for(let k=0;k<n;k++){
      const d=(k+.5)*dt*w.vx/n;
      this.stamp(w.point[0]-tx*d,w.point[2]-tz*d,tx,tz,bite,w.surf);
    }
  }
  seed(track) {
    const L=track.line, T=this.T;
    const lane=(x,z,tx,tz,s,curve,offset,fade=1)=>{
      const shift=offset+.45*Math.sin(s*.052)+.19*Math.sin(s*.117);
      x-=tz*shift;z+=tx*shift;
      const d=(.007+.007*curve)*(.8+.2*Math.cos(s*.31))*(offset>0 ? .73 : 1);
      this.stamp(x,z,tx,tz,d*fade,T.surface(x,z));
    };
    if(L){
      const N=L.n*4;
      for(let k=0;k<N;k++){
        const i=k>>2,j=(i+1)%L.n,f=(k%4)/4;
        const x=L.x[i]+(L.x[j]-L.x[i])*f,z=L.z[i]+(L.z[j]-L.z[i])*f;
        const s=k*L.ds/4, curve=Math.min(1,Math.abs(L.k[i])*22);
        // Keep the grid flat, blend racing lines through the seam.
        const fade=clamp((Math.min(s,L.length-s)-35)/15,0,1);
        if(!fade)continue;
        for(const offset of [-.85,1.25])lane(x,z,L.tx[i],L.tz[i],s,curve,offset,fade);
      }
    }else{
      for(const z of [0,15,28])for(let x=14;x<154;x+=.125)
        for(const offset of [-.85,1.25])lane(x,z,1,0,x,.65,offset);
    }
  }
}
