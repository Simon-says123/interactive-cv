// The Study room scene, built from code primitives (Three.js 0.170).
// Moved from the v3 mock-up. Used only at build time by bake.html; the site ships baked images.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export async function buildScene(){
const PAL={blue:0x2F4A6D,ochre:0xC8963E,sage:0x8A9A7B,brick:0xA4533F,cream:0xEADFC8,sand:0xE2CFA4,wood:0xC49A62,ink:0x232323,white:0xF4F1EA,charcoal:0x2A2A2A};

const scene=new THREE.Scene();
const reg=[]; // {mat, obj, hex}
let CUR='room';
function M(hex,o={}){const m=new THREE.MeshStandardMaterial({color:hex,roughness:o.r??0.75,metalness:o.m??0,map:o.map||null,transparent:!!o.t,side:o.side||THREE.FrontSide});reg.push({mat:m,obj:CUR,hex,map:o.map,mapGrey:o.mapGrey});return m;}
function add(geo,mat,x,y,z,parent=scene){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;m.userData.obj=CUR;parent.add(m);return m;}
// box by min corner (x,z floor coords, y height)
function B(x,y,z,w,h,d,mat,r=0.03,parent=scene){const g=r>0?new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2-0.001,h/2-0.001,d/2-0.001)):new THREE.BoxGeometry(w,h,d);return add(g,mat,x+w/2,y+h/2,z+d/2,parent);}
function cyl(rt,rb,h,mat,x,y,z,seg=28){return add(new THREE.CylinderGeometry(rt,rb,h,seg),mat,x,y+h/2,z);}
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return {t,c};}
function greyTex(src){const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.filter='grayscale(1) contrast(1.1)';g.drawImage(src,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};

// ---------------- ROOM ----------------
const W=10,D=10,H=6.6;
CUR='room';
const floorTex=canvasTex(1024,1024,(g,w,h)=>{g.fillStyle='#D8C3A0';g.fillRect(0,0,w,h);const n=10;for(let i=0;i<n;i++){const y=i*h/n;g.fillStyle=`hsl(36,${30+rnd()*8}%,${70+rnd()*6}%)`;g.fillRect(0,y,w,h/n);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,y,w,2);let x=-rnd()*w*0.6;while(x<w){g.fillRect(x,y,2,h/n);x+=w*(0.45+rnd()*0.4);}for(let k=0;k<40;k++){g.strokeStyle='rgba(90,60,30,.06)';g.beginPath();const yy=y+rnd()*h/n;g.moveTo(0,yy);g.bezierCurveTo(w*.3,yy+rnd()*6-3,w*.6,yy+rnd()*6-3,w,yy);g.stroke();}}});
B(-0.3,-0.4,-0.3,W+0.3,0.4,D+0.3,M(0xE9E4DA),0.02);
const fl=add(new THREE.PlaneGeometry(W,D),M(0xffffff,{map:floorTex.t,r:0.6}),W/2,0.001,D/2);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
reg[reg.length-1].mapGrey=greyTex(floorTex.c);
B(-0.3,0,-0.3,0.3,H,D+0.3,M(0xE6DED0,{r:0.9}),0.02);           // left wall (warm white)
B(0,0,-0.3,W,H,0.3,M(0xF2EFE9,{r:0.9}),0.02);                     // right wall (white)
B(0,0,0,0.06,0.28,D,M(0xD8D0C2));B(0,0,0,W,0.28,0.06,M(0xE6E1D8)); // skirting

// ---------------- BOOKSHELF (left wall, back) ----------------
CUR='bookshelf';
{const x=0,z=0.9,w=1.25,h=5.0,d=3.6;const wood=M(0xB08850,{r:0.6});
 B(x,0,z,w,0.12,d,wood,0.02);B(x,h-0.12,z,w,0.12,d,wood,0.02);B(x,0,z,w,h,0.1,wood,0.02);B(x,0,z+d-0.1,w,h,0.1,wood,0.02);B(x,0,z+d/2-0.05,w,h,0.1,wood,0.02);
 B(x,0,z,0.06,h,d,M(0x3a3a3a),0);
 const shelves=[0.12,1.35,2.55,3.75];shelves.forEach(s=>B(x,s,z,w,0.08,d,wood,0.02));
 const cols=[PAL.blue,PAL.white,PAL.brick,PAL.ink,PAL.cream,PAL.sage,PAL.blue,PAL.white,PAL.ochre];
 shelves.forEach((s,i)=>{[z+0.1,z+d/2+0.05].forEach((zz,half)=>{
   if(i===0&&half===1){ // storage boxes
     B(x+0.1,s+0.08,zz+0.08,1.0,0.95,1.55,M(PAL.ink,{r:0.8}),0.04);B(x+1.08,s+0.55,zz+0.65,0.02,0.12,0.4,M(0xffffff),0);return;}
   let p=zz+0.06;const end=zz+d/2-0.2;let k=i*3+half;
   if(i===2&&half===0){ // trophy + a couple of books lying flat
     const cup=new THREE.LatheGeometry([[0,0],[0.22,0],[0.22,0.06],[0.07,0.1],[0.05,0.38],[0.2,0.5],[0.26,0.8],[0.24,0.82],[0,0.7]].map(a=>new THREE.Vector2(a[0],a[1])),32);
     add(cup,M(PAL.ochre,{r:0.25,m:0.8}),x+0.65,s+0.08,zz+0.5);
     for(let j=0;j<3;j++)B(x+0.15,s+0.08+j*0.13,zz+0.95,0.95,0.12,0.7,M(cols[(j+3)%cols.length]),0.02);
     p=zz+1.75;}
   while(p<end){const bw=0.12+rnd()*0.12,bh=0.75+rnd()*0.32,bd=0.85+rnd()*0.2;B(x+1.1-bd,s+0.08,p,bd,bh,bw,M(cols[k++%cols.length],{r:0.7}),0.015);p+=bw+0.012;}
 });});
 // plant on top
 cyl(0.28,0.22,0.45,M(PAL.white),x+0.62,h,z+0.6);
 for(let j=0;j<9;j++){const a=j/9*Math.PI*2;const leaf=add(new THREE.SphereGeometry(0.5,16,12),M(PAL.sage,{r:0.7}),x+0.62+Math.cos(a)*0.28,h+0.7,z+0.6+Math.sin(a)*0.28);leaf.scale.set(0.12,0.55,0.3);leaf.rotation.set(Math.sin(a)*0.8,a,-Math.cos(a)*0.8);}
}

// ---------------- PINBOARD (left wall) ----------------
CUR='pinboard';
{const z0=5.0,z1=8.4,y0=2.6,y1=4.9;B(0,y0,z0,0.1,y1-y0,z1-z0,M(PAL.white),0.02);B(0.06,y0+0.1,z0+0.1,0.06,y1-y0-0.2,z1-z0-0.2,M(0x9C7A4E,{r:0.95}),0);
 const notes=[[5.5,4.4],[6.6,4.55],[7.7,4.3],[5.8,3.5],[6.95,3.65],[7.85,3.15],[6.3,2.95]];const nc=[PAL.cream,0xB9C7D3,PAL.cream,PAL.sand,0xffffff,0xB9C7D3,PAL.sand];
 notes.forEach(([z,y],i)=>{B(0.12,y-0.45,z,0.015,0.45,0.48,M(nc[i]),0);const pin=add(new THREE.SphereGeometry(0.05,12,8),M(PAL.brick,{r:0.3}),0.16,y-0.08,z+0.24);});
 const edges=[[0,1],[1,2],[0,3],[3,4],[1,4],[4,5],[2,5],[3,6],[6,4]];const sm=M(PAL.brick,{r:0.5});
 edges.forEach(([a,b])=>{const A=new THREE.Vector3(0.18,notes[a][1]-0.08,notes[a][0]+0.24),Bv=new THREE.Vector3(0.18,notes[b][1]-0.08,notes[b][0]+0.24);const len=A.distanceTo(Bv);const c=add(new THREE.CylinderGeometry(0.012,0.012,len,6),sm,(A.x+Bv.x)/2,(A.y+Bv.y)/2,(A.z+Bv.z)/2);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),Bv.clone().sub(A).normalize());});
}
// floating shelf above pinboard, decorative
CUR='deco';
{B(0,5.35,5.2,0.75,0.1,3.0,M(PAL.white),0.02);
 cyl(0.2,0.16,0.35,M(PAL.ink),0.38,5.45,5.6);
 for(let j=0;j<7;j++){const a=j/7*Math.PI*2;const l=add(new THREE.SphereGeometry(0.5,12,10),M(PAL.sage),0.38+Math.cos(a)*0.15,5.95,5.6+Math.sin(a)*0.15);l.scale.set(0.08,0.35,0.18);l.rotation.set(Math.sin(a)*0.9,a,-Math.cos(a)*0.9);}
 B(0.08,5.45,6.3,0.55,0.75,0.08,M(PAL.white),0.01); // small frame
 B(0.12,5.55,6.25,0.45,0.55,0.05,M(PAL.blue),0);
 for(let j=0;j<4;j++)B(0.1,5.45,7.2+j*0.14,0.55,0.6+rnd()*0.2,0.12,M([PAL.white,PAL.ink,PAL.cream,PAL.brick][j]),0.01);
 // wall sconce
 B(0,3.7,8.95,0.12,0.4,0.2,M(PAL.ink),0.02);const arm=add(new THREE.CylinderGeometry(0.025,0.025,0.6,8),M(PAL.ink),0.3,3.9,9.05);arm.rotation.z=Math.PI/2;
 const sh=add(new THREE.SphereGeometry(0.25,24,16,0,Math.PI*2,0,Math.PI/2),M(PAL.white,{side:THREE.DoubleSide}),0.62,3.7,9.05);
}

// ---------------- PORTRAIT (right wall) ----------------
CUR='portrait';
const portraitImg=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src='./portrait.jpg';});
{const x0=1.3,w=1.9,y0=2.6,h=2.3;B(x0,y0,0,w,h,0.12,M(PAL.ink,{r:0.4}),0.02);
 const t=new THREE.Texture(portraitImg);t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;
 const m=M(0xffffff,{map:t,r:0.9});reg[reg.length-1].mapGrey=greyTex(portraitImg);
 add(new THREE.PlaneGeometry(w-0.3,h-0.3),m,x0+w/2,y0+h/2,0.125).castShadow=false;
 B(x0+0.55,y0-0.45,0,0.8,0.2,0.04,M(PAL.ochre,{r:0.3,m:0.6}),0.01);
}
// ---------------- WINDOW (right wall) ----------------
CUR='window';
{const x0=4.1,w=3.4,y0=2.0,h=3.3;
 const view=canvasTex(680,660,(g,W2,H2)=>{const sky=g.createLinearGradient(0,0,0,H2*0.55);sky.addColorStop(0,'#8FB0C8');sky.addColorStop(1,'#E9E2D0');g.fillStyle=sky;g.fillRect(0,0,W2,H2);
   g.fillStyle='#F2D59A';g.beginPath();g.arc(W2*0.68,H2*0.28,40,0,7);g.fill();
   g.fillStyle='#6F8064';g.beginPath();g.moveTo(0,H2*0.5);g.lineTo(0,H2*0.3);g.quadraticCurveTo(W2*0.18,H2*0.26,W2*0.32,H2*0.5);g.fill();
   const sea=g.createLinearGradient(0,H2*0.5,0,H2*0.68);sea.addColorStop(0,'#2F4A6D');sea.addColorStop(1,'#5D86A3');g.fillStyle=sea;g.fillRect(0,H2*0.5,W2,H2*0.2);
   g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=4;for(let i=0;i<4;i++){g.beginPath();const y=H2*(0.6+i*0.025);g.moveTo(W2*0.05+i*30,y);g.bezierCurveTo(W2*0.3,y-8,W2*0.6,y+8,W2*0.95-i*20,y);g.stroke();}
   g.fillStyle='#E2CFA4';g.beginPath();g.moveTo(0,H2*0.7);g.quadraticCurveTo(W2*0.5,H2*0.66,W2,H2*0.71);g.lineTo(W2,H2);g.lineTo(0,H2);g.fill();
   g.fillStyle='rgba(0,0,0,.6)';[[0.4,0.2],[0.45,0.17]].forEach(([u,v])=>{g.beginPath();g.moveTo(W2*u-10,H2*v);g.quadraticCurveTo(W2*u-4,H2*v-8,W2*u,H2*v);g.quadraticCurveTo(W2*u+4,H2*v-8,W2*u+10,H2*v);g.lineWidth=3;g.strokeStyle='#333';g.stroke();});
 });
 const vm=M(0xffffff,{map:view.t,r:0.4});reg[reg.length-1].mapGrey=greyTex(view.c);
 add(new THREE.PlaneGeometry(w,h),vm,x0+w/2,y0+h/2,0.01).castShadow=false;
 const fr=M(PAL.white,{r:0.5});
 B(x0-0.12,y0-0.12,0,w+0.24,0.14,0.18,fr,0.02);B(x0-0.12,y0+h-0.02,0,w+0.24,0.14,0.18,fr,0.02);
 B(x0-0.12,y0,0,0.14,h,0.18,fr,0.02);B(x0+w-0.02,y0,0,0.14,h,0.18,fr,0.02);B(x0+w/2-0.05,y0,0,0.1,h,0.14,fr,0.02);B(x0,y0+h*0.6,0,w,0.1,0.14,fr,0.02);
 B(x0-0.35,y0-0.32,0,w+0.7,0.16,0.5,fr,0.03); // sill
 cyl(0.16,0.12,0.3,M(PAL.brick),x0+0.4,y0-0.16,0.25); // small succulent pot
 add(new THREE.SphereGeometry(0.17,16,12),M(PAL.sage),x0+0.4,y0+0.24,0.25).scale.set(1,0.7,1);
}

// ---------------- RACKET + BALLS ----------------
CUR='racket';
{const g=new THREE.Group();const frame=M(PAL.ink,{r:0.35});
 const head=add(new THREE.TorusGeometry(0.42,0.045,12,64),frame,0,2.35,0,g);head.scale.set(1,1.35,1);
 const strings=canvasTex(256,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#d9d9d9';c.lineWidth=3;for(let i=0;i<=14;i++){c.beginPath();c.moveTo(i*w/14,0);c.lineTo(i*w/14,h);c.stroke();c.beginPath();c.moveTo(0,i*h/14);c.lineTo(w,i*h/14);c.stroke();}});
 const sm=new THREE.MeshStandardMaterial({map:strings.t,transparent:true,alphaTest:0.3,side:THREE.DoubleSide});
 const sp=add(new THREE.CircleGeometry(0.42,48),sm,0,2.35,0,g);sp.scale.set(1,1.35,1);
 const thr1=add(new THREE.CylinderGeometry(0.035,0.035,0.55,8),frame,-0.12,1.65,0,g);thr1.rotation.z=-0.35;
 const thr2=add(new THREE.CylinderGeometry(0.035,0.035,0.55,8),frame,0.12,1.65,0,g);thr2.rotation.z=0.35;
 add(new THREE.CylinderGeometry(0.06,0.06,1.45,12),frame,0,0.72,0,g);
 add(new THREE.CylinderGeometry(0.068,0.068,0.75,12),M(PAL.white,{r:0.9}),0,0.42,0,g);
 g.position.set(8.0,0.02,0.75);g.rotation.x=-0.22;g.rotation.y=-0.15;scene.add(g);
 const ball=M(0xC9D45A,{r:0.95});[[8.55,0.12,1.5],[8.85,0.12,1.25],[8.3,0.12,1.9]].forEach(p=>add(new THREE.SphereGeometry(0.12,20,14),ball,...p));
}
// ---------------- SURFBOARD ----------------
CUR='surfboard';
{const L=5.4,Wd=1.15;const sh=new THREE.Shape();const pts=[];for(let i=0;i<=60;i++){const t=i/60;const hw=Wd/2*Math.pow(Math.sin(Math.PI*Math.min(t*1.02,1)),0.6)*(1-0.3*t)+ (t<0.05?0.12*(1-t/0.05)*0:0);pts.push([hw,t*L]);}
 sh.moveTo(0,0);pts.forEach(([x,y])=>sh.lineTo(x,y));for(let i=pts.length-1;i>=0;i--)sh.lineTo(-pts[i][0],pts[i][1]);
 const geo=new THREE.ExtrudeGeometry(sh,{depth:0.06,bevelEnabled:true,bevelThickness:0.05,bevelSize:0.05,bevelSegments:6,curveSegments:24});
 const g=new THREE.Group();add(geo,M(PAL.white,{r:0.35}),0,0,0,g);
 // stripes
 const band=(t0,t1,col)=>{const s=new THREE.Shape();const seg=[];for(let i=0;i<=20;i++){const t=t0+(t1-t0)*i/20;const hw=Wd/2*Math.pow(Math.sin(Math.PI*Math.min(t*1.02,1)),0.6)*(1-0.3*t);seg.push([hw*0.999,t*L]);}
   s.moveTo(-seg[0][0],seg[0][1]);seg.forEach(([x,y])=>s.lineTo(x,y));for(let i=seg.length-1;i>=0;i--)s.lineTo(-seg[i][0],seg[i][1]);
   add(new THREE.ShapeGeometry(s,12),M(col,{r:0.4}),0,0,0.115,g).castShadow=false;};
 band(0.30,0.36,PAL.blue);band(0.38,0.40,PAL.ochre);band(0.88,0.985,PAL.blue);
 add(new THREE.BoxGeometry(0.02,L*0.92,0.003),M(PAL.ochre),0,L*0.48,0.117,g);
 const fin=new THREE.Shape();fin.moveTo(0,0);fin.lineTo(0.35,0);fin.quadraticCurveTo(0.1,0.1,-0.05,0.35);fin.lineTo(0,0);
 const fg=add(new THREE.ExtrudeGeometry(fin,{depth:0.03,bevelEnabled:false}),M(PAL.ink),0.015,0.35,-0.02,g);fg.rotation.y=Math.PI/2;fg.rotation.z=-Math.PI/2;
 g.position.set(9.2,0.05,1.05);g.rotation.x=-0.2;g.rotation.y=-0.25;scene.add(g);
}

// ---------------- RUG ----------------
CUR='room';
{const rt=canvasTex(1024,800,(g,w,h)=>{g.fillStyle='#E7E1D4';g.fillRect(0,0,w,h);g.strokeStyle='#3a3a3a';g.lineWidth=10;g.strokeRect(40,40,w-80,h-80);g.lineWidth=3;g.strokeRect(70,70,w-140,h-140);g.fillStyle='rgba(0,0,0,.05)';for(let i=0;i<4000;i++)g.fillRect(rnd()*w,rnd()*h,2,2);});
 const rm=M(0xffffff,{map:rt.t,r:1});reg[reg.length-1].mapGrey=greyTex(rt.c);
 const rug=B(2.6,0,3.4,6.4,0.04,5.4,rm,0.02);rug.castShadow=false;}

// ---------------- CHESS TABLE ----------------
CUR='chess';
{const x=0.9,z=7.0,s=1.9,h=1.6;const wood=M(PAL.ink,{r:0.5});
 cyl(0.06,0.05,h,wood,x+0.25,0,z+0.25);cyl(0.06,0.05,h,wood,x+s-0.25,0,z+0.25);cyl(0.06,0.05,h,wood,x+0.25,0,z+s-0.25);cyl(0.06,0.05,h,wood,x+s-0.25,0,z+s-0.25);
 B(x,h,z,s,0.1,s,M(PAL.white,{r:0.6}),0.03);
 const bt=canvasTex(512,512,(g,w)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle=(i+j)%2?'#2F4A6D':'#EADFC8';g.fillRect(i*64,j*64,64,64);}});
 const bm=M(0xffffff,{map:bt.t,r:0.4});reg[reg.length-1].mapGrey=greyTex(bt.c);
 const bx=x+0.2,bz=z+0.2,bs=1.5;B(bx-0.05,h+0.1,bz-0.05,bs+0.1,0.06,bs+0.1,M(PAL.wood),0.02);
 const top=add(new THREE.PlaneGeometry(bs,bs),bm,bx+bs/2,h+0.161,bz+bs/2);top.rotation.x=-Math.PI/2;top.castShadow=false;
 const pawn=[[0,0],[0.07,0],[0.07,0.02],[0.05,0.04],[0.03,0.12],[0.045,0.14],[0.03,0.15],[0.045,0.19],[0.03,0.23],[0,0.24]];
 const king=[[0,0],[0.09,0],[0.09,0.03],[0.06,0.05],[0.035,0.22],[0.06,0.25],[0.035,0.27],[0.055,0.33],[0.04,0.36],[0,0.37]];
 const lathe=p=>new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(a[0]*1.25,a[1]*1.25)),24);
 const wM=M(0xF4F1EA,{r:0.3}),kM=M(0x1d1d1d,{r:0.3}),sq=bs/8;
 [[4,0,'k',wM],[3,1,'p',wM],[4,1,'p',wM],[5,2,'p',wM],[2,1,'p',wM],[4,7,'k',kM],[3,5,'p',kM],[4,6,'p',kM],[5,6,'p',kM],[1,4,'p',kM]].forEach(([i,j,t,m])=>{
   const geo=lathe(t==='k'?king:pawn);add(geo,m,bx+(i+0.5)*sq,h+0.16,bz+(j+0.5)*sq);
   if(t==='k'){add(new THREE.BoxGeometry(0.025,0.12,0.025),m,bx+(i+0.5)*sq,h+0.16+0.5,bz+(j+0.5)*sq);add(new THREE.BoxGeometry(0.08,0.025,0.025),m,bx+(i+0.5)*sq,h+0.16+0.52,bz+(j+0.5)*sq);}});
 // a toppled pawn
 const tp=add(lathe(pawn),kM,x+s-0.3,h+0.2,z+s-0.25);tp.rotation.z=Math.PI/2;
}
// stool next to chess
CUR='deco';
{cyl(0.42,0.38,0.14,M(PAL.white,{r:0.8}),3.25,1.05,8.6);[[-0.25,-0.25],[0.25,-0.25],[-0.25,0.25],[0.25,0.25]].forEach(([a,b])=>{const l=cyl(0.03,0.03,1.08,M(PAL.wood),3.25+a,0,8.6+b);});}
// floor plant (front-left corner)
{cyl(0.38,0.3,0.85,M(PAL.ink,{r:0.6}),0.65,0,9.25);cyl(0.36,0.36,0.04,M(0x5b4a3a),0.65,0.82,9.25);
 const cm=M(0x5E7D57,{r:0.7});const cap=(r,h,x,y,z,rx=0,rz=0)=>{const c=add(new THREE.CapsuleGeometry(r,h,8,16),cm,x,y,z);c.rotation.set(rx,0,rz);return c;};
 cap(0.2,1.5,0.65,1.75,9.25);cap(0.12,0.5,0.4,2.0,9.25,0,0.9);cap(0.11,0.45,0.25,2.35,9.25);cap(0.12,0.55,0.9,2.2,9.3,0,-0.9);cap(0.1,0.4,1.08,2.55,9.3);}

// ---------------- ARMCHAIR + FLOOR LAMP (front right) ----------------
CUR='deco';
{const g=new THREE.Group();const fab=M(0xD9D4CA,{r:1});
 B(0,0.55,0,1.7,0.45,1.6,fab,0.18,g);B(0,0.55,0,1.7,1.5,0.35,fab,0.16,g);B(0,0.55,0,0.3,1.0,1.6,fab,0.14,g);B(1.4,0.55,0,0.3,1.0,1.6,fab,0.14,g);
 B(0.35,0.95,0.35,1.0,0.22,1.1,M(PAL.white,{r:1}),0.1,g);
 [[0.15,0.15],[1.55,0.15],[0.15,1.45],[1.55,1.45]].forEach(([a,b])=>{const l=add(new THREE.CylinderGeometry(0.04,0.03,0.55,8),M(PAL.wood),a,0.27,b,g);});
 g.position.set(9.3,0,6.2);g.rotation.y=Math.PI*0.75;scene.add(g);
 B(9.1,0,3.6,0.5,0.05,0.5,M(PAL.ink),0.02);
 const pole=cyl(0.03,0.03,3.6,M(PAL.ink),9.35,0,3.85);
 const shade=add(new THREE.CylinderGeometry(0.3,0.45,0.55,28,1,true),M(PAL.white,{side:THREE.DoubleSide,r:0.9}),9.35,3.75,3.85);}

// ---------------- CHAIR + DESK ----------------
CUR='desk';
{const x=3.5,z=4.6,w=4.1,d=1.9,h=2.3;const top=M(0xB08850,{r:0.55}),leg=M(0xB08850,{r:0.55});
 // chair (behind desk)
 const shell=M(PAL.white,{r:0.5});
 B(4.85,1.45,3.0,1.3,0.16,1.2,shell,0.07);B(4.85,1.6,2.85,1.3,1.35,0.16,shell,0.07);
 [[4.95,3.1],[6.05,3.1],[4.95,4.1],[6.05,4.1]].forEach(([a,b])=>cyl(0.035,0.03,1.45,M(PAL.wood),a,0,b));
 // desk
 [[x+0.2,z+0.2],[x+w-0.2,z+0.2],[x+w-0.2,z+d-0.2]].forEach(([a,b])=>{const l=add(new THREE.CylinderGeometry(0.06,0.04,h,12),leg,a,h/2,b);l.rotation.set((b>z+1?0.06:-0.06),0,(a>x+2?-0.06:0.06));});
 B(x+0.1,0.05,z+0.15,1.25,h-0.1,1.6,M(PAL.white,{r:0.6}),0.04);
 [0.55,1.25].forEach(y=>B(x+1.33,y,z+0.35,0.04,0.05,1.2,M(PAL.ink),0.01));
 B(x,h,z,w,0.14,d,top,0.04);
 // CV papers
 const paper=M(0xFFFDF7,{r:0.9});[0,1,2].forEach(i=>{const p=B(x+0.55+i*0.04,h+0.14+i*0.012,z+0.45-i*0.03,1.0,0.01,1.3,paper,0);p.rotation.y=0.12-i*0.06;});
 const lines=canvasTex(256,330,(g,w,hh)=>{g.fillStyle='#FFFDF7';g.fillRect(0,0,w,hh);g.fillStyle='#2F4A6D';g.fillRect(24,30,120,14);g.fillStyle='#777';for(let i=0;i<12;i++)g.fillRect(24,70+i*20,w-48-(i%3)*40,5);});
 const lm=M(0xffffff,{map:lines.t,r:0.9});reg[reg.length-1].mapGrey=greyTex(lines.c);
 const sheet=add(new THREE.PlaneGeometry(1.0,1.3),lm,x+0.55+0.08+0.5,h+0.14+0.03,z+0.39+0.65);sheet.rotation.x=-Math.PI/2;sheet.rotation.z=0;sheet.castShadow=false;
 const pen=add(new THREE.CylinderGeometry(0.02,0.02,0.6,8),M(PAL.ink),x+1.85,h+0.17,z+1.2);pen.rotation.set(Math.PI/2,0,0.3);
 // mug
 cyl(0.13,0.12,0.3,M(PAL.white,{r:0.4}),x+3.6,h+0.14,z+1.45);const hdl=add(new THREE.TorusGeometry(0.07,0.02,8,16),M(PAL.white),x+3.75,h+0.3,z+1.45);
 // desk lamp
 const lk=M(PAL.ink,{r:0.4});cyl(0.22,0.24,0.06,lk,x+0.35,h+0.14,z+0.35);
 const a1=add(new THREE.CylinderGeometry(0.025,0.025,1.0,8),lk,x+0.45,h+0.62,z+0.35);a1.rotation.z=-0.25;
 const a2=add(new THREE.CylinderGeometry(0.025,0.025,0.9,8),lk,x+0.85,h+1.15,z+0.4);a2.rotation.z=-1.15;
 const sh=add(new THREE.ConeGeometry(0.22,0.38,24,1,true),M(PAL.ink,{side:THREE.DoubleSide,r:0.4}),x+1.25,h+1.0,z+0.45);sh.rotation.z=0.6;
}
CUR='laptop';
{const x=5.75,z=4.85,h=2.44;const al=M(0xB8BCC2,{r:0.35,m:0.6});
 B(x,h,z,1.6,0.05,1.1,al,0.03);B(x+0.12,h+0.051,z+0.15,1.36,0.005,0.55,M(0x2a2a2a),0);
 const scr=new THREE.Group();B(0,0,0,1.6,1.05,0.04,al,0.02,scr);
 const ui=canvasTex(512,330,(g,w,hh)=>{g.fillStyle='#F3EFE6';g.fillRect(0,0,w,hh);g.fillStyle='#1E1E1E';g.font='bold 30px serif';g.fillText('AI builds',30,55);[[30,85,'#2F4A6D'],[180,85,'#C8963E'],[330,85,'#8A9A7B'],[30,205,'#A4533F'],[180,205,'#2F4A6D']].forEach(([a,b,c])=>{g.fillStyle=c;g.fillRect(a,b,135,100);});g.fillStyle='#E9C46A';g.fillRect(400,215,85,85);g.fillStyle='#333';g.font='14px sans-serif';g.fillText('how this',410,245);g.fillText('site was',410,263);g.fillText('built',410,281);});
 const um=M(0xffffff,{map:ui.t,r:0.5});reg[reg.length-1].mapGrey=greyTex(ui.c);
 add(new THREE.PlaneGeometry(1.48,0.95),um,0.8,0.525,0.041,scr).castShadow=false;
 scr.position.set(x,h+0.03,z+0.02);scr.rotation.x=-0.22;scene.add(scr);scr.traverse(o=>o.userData.obj='laptop');
}

// ---------------- LIGHTS ----------------
scene.add(new THREE.HemisphereLight(0xffffff,0xb8b0a0,0.75));
const sun=new THREE.DirectionalLight(0xfff6ea,3.2);sun.position.set(16,20,7);sun.target.position.set(5,0,5);scene.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:60});sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.02;sun.shadow.radius=6;
const fill=new THREE.DirectionalLight(0xffffff,0.6);fill.position.set(-4,8,16);scene.add(fill);

return {scene, reg, sun};
}
