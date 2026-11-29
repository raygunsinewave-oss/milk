'use strict';
// ======================= WORLD MAP GENERATION =======================
// Rasterizes real country borders, carves them into provinces (geodesic Voronoi
// with Lloyd relaxation), builds adjacency, terrain, heightmap and textures.
const MAP={W:4096,H:2048,TW:2048,TH:1024,HW:1024,HH:512};
window.MAP=MAP;

function lonToX(lon){return (lon+180)/360*MAP.W;}
function latToY(lat){return (90-lat)/180*MAP.H;}
function xToLon(x){return x/MAP.W*360-180;}
function yToLat(y){return 90-y/MAP.H*180;}
window.lonToX=lonToX;window.latToY=latToY;window.xToLon=xToLon;window.yToLat=yToLat;

// --------- value noise ---------
const NOISE=(()=>{const P=new Uint8Array(512);const r=U.seeded(1337);for(let i=0;i<256;i++)P[i]=i;for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1));[P[i],P[j]]=[P[j],P[i]];}for(let i=0;i<256;i++)P[i+256]=P[i];
 const V=new Float32Array(256);for(let i=0;i<256;i++)V[i]=r();
 const f=t=>t*t*(3-2*t);
 function n2(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;const a=V[P[(xi&255)+P[yi&255]]],b=V[P[((xi+1)&255)+P[yi&255]]],c=V[P[(xi&255)+P[(yi+1)&255]]],d=V[P[((xi+1)&255)+P[(yi+1)&255]]];const u=f(xf),v=f(yf);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
 function fbm(x,y,o=5){let s=0,a=0.5,fr=1,n=0;for(let i=0;i<o;i++){s+=a*n2(x*fr,y*fr);n+=a;a*=0.5;fr*=2.02;}return s/n;}
 return{n2,fbm};})();
window.NOISE=NOISE;

// --------- rasterize countries ---------
function rasterCountries(geo){
 const {W,H}=MAP;const R=new Uint16Array(W*H);
 geo.forEach((f,fi)=>{const val=fi+1;
  for(const poly of f.p){
   const edges=[];let minY=1e9,maxY=-1e9;
   for(const ring of poly){for(let i=0;i<ring.length-1;i++){const x0=lonToX(ring[i][0]),y0=latToY(ring[i][1]),x1=lonToX(ring[i+1][0]),y1=latToY(ring[i+1][1]);if(y0===y1)continue;edges.push([x0,y0,x1,y1]);minY=Math.min(minY,y0,y1);maxY=Math.max(maxY,y0,y1);}}
   const y0r=Math.max(0,Math.floor(minY)),y1r=Math.min(H-1,Math.ceil(maxY));const xs=[];
   for(let row=y0r;row<=y1r;row++){const y=row+0.5;xs.length=0;
    for(const e of edges){if((e[1]<=y&&e[3]>y)||(e[3]<=y&&e[1]>y)){xs.push(e[0]+(y-e[1])*(e[2]-e[0])/(e[3]-e[1]));}}
    if(xs.length<2)continue;xs.sort((a,b)=>a-b);
    for(let k=0;k+1<xs.length;k+=2){let a=Math.max(0,Math.ceil(xs[k]-0.5)),b=Math.min(W-1,Math.floor(xs[k+1]-0.5));const o=row*W;for(let x=a;x<=b;x++)R[o+x]=val;}
   }
  }
 });
 return R;
}

// --------- provinces ---------
function buildProvinces(geo,R,targetFn){
 const {W,H}=MAP,N=W*H;const P=new Uint16Array(N);
 for(let i=0;i<N;i++)P[i]=R[i]?65535:0;
 const provs=[null];// index 0 = sea
 const queue=new Int32Array(N);const comp=new Int32Array(Math.min(N,2500000));
 const tiny=[];
 const degPx=(360/W)*(180/H);
 // per-country total area for distribution
 const areaC=new Float64Array(geo.length+1);
 for(let y=0;y<H;y++){const c=Math.cos(yToLat(y+0.5)*Math.PI/180)*degPx*12321;const o=y*W;for(let x=0;x<W;x++){const v=R[o+x];if(v)areaC[v]+=c;}}
 const targetC=new Float64Array(geo.length+1);for(let v=1;v<=geo.length;v++)targetC[v]=targetFn(geo[v-1].id,areaC[v]);
 const nb=(i,cb)=>{const x=i%W;cb(x>0?i-1:i+W-1);cb(x<W-1?i+1:i-W+1);if(i>=W)cb(i-W);if(i<N-W)cb(i+W);};
 for(let start=0;start<N;start++){
  if(P[start]!==65535)continue;const cv=R[start];
  // flood component
  let n=0;P[start]=65534;comp[n++]=start;let qi=0;
  while(qi<n){const i=comp[qi++];nb(i,j=>{if(P[j]===65535&&R[j]===cv&&n<comp.length){P[j]=65534;comp[n++]=j;}});}
  // component area
  let area=0;for(let k=0;k<n;k++){const y=(comp[k]/W)|0;area+=Math.cos(yToLat(y+0.5)*Math.PI/180)*degPx*12321;}
  let k=Math.round(targetC[cv]*area/Math.max(1,areaC[cv]));
  if(k<1){ if(n<60&&area/Math.max(1,areaC[cv])<0.25){tiny.push([cv,comp.slice(0,n)]);for(let q=0;q<n;q++)P[comp[q]]=65533;continue;} k=1; }
  k=Math.min(k,Math.max(1,Math.floor(n/40)));
  // seeds
  let seeds=[];for(let s=0;s<k;s++)seeds.push(comp[Math.floor(Math.random()*n)]);
  const baseId=provs.length;
  const assign=()=>{for(let q=0;q<n;q++)P[comp[q]]=65534;let qn=0,qh=0;
   seeds.forEach((s,si)=>{P[s]=baseId+si;queue[qn++]=s;});
   while(qh<qn){const i=queue[qh++];const id=P[i];nb(i,j=>{if(P[j]===65534&&R[j]===cv){P[j]=id;queue[qn++]=j;}});}
   // any leftover (shouldn't) -> first seed
   for(let q=0;q<n;q++)if(P[comp[q]]===65534)P[comp[q]]=baseId;};
  assign();
  for(let it=0;it<(k>1?3:0);it++){
   const sx=new Float64Array(k),sy=new Float64Array(k),sc=new Float64Array(k);
   for(let q=0;q<n;q++){const i=comp[q],id=P[i]-baseId;sx[id]+=i%W;sy[id]+=(i/W)|0;sc[id]++;}
   const best=new Float64Array(k).fill(1e18),bi=new Int32Array(k).fill(-1);
   for(let s=0;s<k;s++){if(sc[s]){sx[s]/=sc[s];sy[s]/=sc[s];}}
   for(let q=0;q<n;q++){const i=comp[q],id=P[i]-baseId;const dx=i%W-sx[id],dy=((i/W)|0)-sy[id];const d=dx*dx+dy*dy;if(d<best[id]){best[id]=d;bi[id]=i;}}
   seeds=seeds.map((s,si)=>bi[si]>=0?bi[si]:s);
   assign();
  }
  for(let s=0;s<k;s++)provs.push({cv,geoId:geo[cv-1].id});
 }
 // stats
 const np=provs.length;const sx=new Float64Array(np),sy=new Float64Array(np),sc=new Float64Array(np),sa=new Float64Array(np);
 for(let i=0;i<N;i++){const id=P[i];if(id&&id<65533){sx[id]+=i%W;sy[id]+=(i/W)|0;sc[id]++;sa[id]+=Math.cos(yToLat(((i/W)|0)+0.5)*Math.PI/180)*degPx*12321;}}
 for(let id=1;id<np;id++){provs[id].px=sc[id];provs[id].area=sa[id];provs[id].cxp=sx[id]/Math.max(1,sc[id]);provs[id].cyp=sy[id]/Math.max(1,sc[id]);}
 // tiny islands -> nearest province of same country, else own province
 for(const [cv,pix] of tiny){let x=0,y=0;for(const i of pix){x+=i%W;y+=(i/W)|0;}x/=pix.length;y/=pix.length;let best=-1,bd=1e18;
  for(let id=1;id<np;id++){if(provs[id].cv!==cv)continue;const d=(provs[id].cxp-x)**2+(provs[id].cyp-y)**2;if(d<bd){bd=d;best=id;}}
  if(best<0||bd>250*250){best=provs.length;provs.push({cv,geoId:geo[cv-1].id,px:pix.length,area:0,cxp:x,cyp:y});}
  for(const i of pix)P[i]=best;provs[best].px+=0;}
 // label point: province pixel nearest to centroid
 const bestD=new Float64Array(provs.length).fill(1e18),bestI=new Int32Array(provs.length).fill(-1);
 for(let i=0;i<N;i++){const id=P[i];if(!id)continue;const p=provs[id];const dx=i%W-p.cxp,dy=((i/W)|0)-p.cyp;const d=dx*dx+dy*dy;if(d<bestD[id]){bestD[id]=d;bestI[id]=i;}}
 // adjacency + coast
 const adj=new Map();const coast=new Uint8Array(provs.length);
 const link=(a,b)=>{if(a===b)return;if(!a||!b){coast[a||b]=1;return;}const k=a<b?a*65536+b:b*65536+a;adj.set(k,(adj.get(k)||0)+1);};
 for(let y=0;y<H;y++){const o=y*W;for(let x=0;x<W;x++){const a=P[o+x];const b=x<W-1?P[o+x+1]:P[o];if(a!==b)link(a,b);if(y<H-1){const c=P[o+W+x];if(a!==c)link(a,c);}}}
 provs.forEach((p,id)=>{if(!p)return;p.id=id;p.neigh=[];p.coastal=!!coast[id];const li=bestI[id]>=0?bestI[id]:Math.round(p.cyp)*W+Math.round(p.cxp);p.lx=li%W;p.ly=(li/W)|0;p.lon=xToLon(p.lx+0.5);p.lat=yToLat(p.ly+0.5);p.clon=xToLon(p.cxp);p.clat=yToLat(p.cyp);});
 for(const [k,cnt] of adj){if(cnt<2)continue;const a=Math.floor(k/65536),b=k%65536;if(provs[a]&&provs[b]){provs[a].neigh.push(b);provs[b].neigh.push(a);}}
 return{P,provs};
}

// --------- mountains & biomes ---------
const RANGES=[
 [[[73,35],[80,31],[88,28],[95,28],[97,28]],1.0,2.2],[[[68,35],[73,36.5],[75,36]],0.75,2],[[[73,39],[80,42],[88,43],[95,43]],0.6,2],[[[78,36],[87,36],[95,35.5]],0.6,2],[[[85,50],[90,49],[97,48]],0.4,2],
 [[[-77,9],[-78,-2],[-76,-12],[-69,-17],[-68,-24],[-69.5,-30],[-71,-40],[-73,-48],[-73,-53]],0.85,1.8],
 [[[-152,62],[-138,60],[-126,55],[-117,48],[-110,43],[-107,38],[-106,33]],0.6,3.5],[[[-122,48],[-121,40],[-118,36]],0.4,1.5],
 [[[5.5,44.5],[7,46],[10,46.5],[13,47],[15.5,47.2]],0.55,1.1],[[[40,43.5],[44,42.8],[48,41.5]],0.55,1],[[[45,36],[49,33],[52,30],[57,27.5]],0.45,1.8],
 [[[59.5,68],[59.5,60],[59,55],[58,51]],0.3,1.3],[[[-8,31],[-4,32.5],[1,34.5],[9,35.5]],0.4,1.4],[[[-84,34],[-80,37],[-77,40],[-73,43],[-70,45]],0.25,1.8],
 [[[6,59],[9,61.5],[14,65.5],[19,69],[24,70]],0.35,1.6],[[[147,-38],[150,-33],[151,-28],[146,-18]],0.25,1.8],[[[19,49.5],[22,49],[25,47.5],[26,46],[23,45.3]],0.32,1],
 [[[-108,30],[-104,25],[-101,20],[-97,17]],0.4,1.8],[[[131,32],[136,35.5],[140,37.5],[142,42],[143,44]],0.35,0.9],[[[27.5,-31],[29.5,-29],[31,-26]],0.3,1.4],
 [[[100,26],[99,22],[98.5,16]],0.35,1.6],[[[105,28],[103,32],[104,35]],0.4,1.6],[[[34,37],[38,37.5],[42,38.5]],0.35,1.6],[[[67,31],[69,27],[67,25]],0.3,1.3],
 [[[-3,42.8],[1,42.7],[3,42.5]],0.35,0.8],[[[10,44.4],[12,43.5],[14,42],[16,40],[16.2,38.5]],0.25,0.9],[[[20,42],[22,41],[24,40]],0.3,1.2],
];
const PLATEAUS=[[88,33,13,5.5,0.65],[38,9,5,5,0.45],[-45,-17,7,6,0.18],[35,39,6,2.5,0.28],[55,32,8,4,0.3],[100,46,9,4,0.3],[-110,40,7,6,0.3],[-42,72,12,8,0.45],[0,-82,120,9,0.5],[17,-22,6,5,0.18],[-69,-20,4,5,0.6],[-100,58,12,6,0.05],[103,63,14,6,0.15],[78,15,6,5,0.12],[45,22,7,4,0.12]];
const DESERTS=[[-17,33,14,32],[35,60,13,32],[55,73,24,35],[75,118,36,46],[118,146,-32,-19],[13,25,-28,-19],[-72,-68,-28,-16],[-117,-104,25,37],[-70,-64,-50,-38],[50,66,36,45],[36,48,29,37]];
const JUNGLES=[[-80,-45,-15,8],[8,32,-7,6],[95,152,-10,12],[-92,-75,7,19],[74,92,8,26]];
function segDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay;const t=U.clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy),0,1);const x=ax+dx*t-px,y=ay+dy*t-py;return Math.sqrt(x*x+y*y);}
function heightAt(lon,lat){
 let h=NOISE.fbm(lon*0.09+11,lat*0.09+7,5)*0.22;
 for(const [pts,amp,w] of RANGES){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];if(Math.abs(lon-a[0])>w*4+Math.abs(b[0]-a[0])+5)continue;const d=segDist(lon,lat,a[0],a[1],b[0],b[1]);if(d<w*2.5){const r=NOISE.fbm(lon*0.6,lat*0.6,4);h+=amp*Math.exp(-(d*d)/(w*w*0.7))*(0.55+0.9*r);}}}
 for(const [x,y,rx,ry,amp] of PLATEAUS){const dx=(lon-x)/rx,dy=(lat-y)/ry;const d=dx*dx+dy*dy;if(d<2.5)h+=amp*Math.exp(-d*1.4)*(0.7+0.5*NOISE.fbm(lon*0.3,lat*0.3,3));}
 return h;
}
function inBoxes(lon,lat,boxes,j){const jl=j*3,jt=j*2;for(const b of boxes)if(lon>b[0]+jl&&lon<b[1]-jl&&lat>b[2]+jt&&lat<b[3]-jt)return true;return false;}
function biomeAt(lon,lat,h,id){
 const j=(NOISE.fbm(lon*0.15+3,lat*0.15+9,4)-0.5)*2;
 const geoId=id;
 if(geoId==='ATA'||(geoId==='GRL'&&lat>61.5)||lat<-60)return'ice';
 if(h>0.95)return'snow';
 if(h>0.55)return'mountain';
 if(Math.abs(lat)>67+j*2)return'tundra';
 if(inBoxes(lon,lat,DESERTS,j))return'desert';
 if(inBoxes(lon,lat,JUNGLES,j))return'jungle';
 if(lat>52+j*3)return'taiga';
 if(Math.abs(lat)<18+j*3&&lon>-20&&lon<50)return'savanna';
 if(lat>44&&lat<52&&lon>40&&lon<120)return'steppe';
 if(lat<-30&&lat>-40&&lon>-66&&lon<-56)return'plains';
 const f=NOISE.fbm(lon*0.25,lat*0.25,4);
 return f>0.55?'forest':(f<0.42?'plains':'grassland');
}
window.TERRAIN_INFO={
 plains:{n:'Plains',c:[150,152,88],def:1.0,mov:1.0},grassland:{n:'Grassland',c:[118,140,70],def:1.0,mov:1.0},forest:{n:'Forest',c:[62,98,48],def:1.25,mov:0.8},
 jungle:{n:'Jungle',c:[42,86,36],def:1.4,mov:0.6},taiga:{n:'Taiga',c:[56,82,58],def:1.25,mov:0.75},tundra:{n:'Tundra',c:[138,138,118],def:1.1,mov:0.7},
 desert:{n:'Desert',c:[214,186,132],def:0.9,mov:0.8},savanna:{n:'Savanna',c:[170,156,88],def:1.0,mov:0.95},steppe:{n:'Steppe',c:[160,150,98],def:0.95,mov:1.05},
 mountain:{n:'Mountains',c:[124,112,96],def:1.7,mov:0.55},snow:{n:'High Mountains',c:[236,238,242],def:2.0,mov:0.4},ice:{n:'Ice Sheet',c:[232,240,246],def:1.5,mov:0.3},
};

function buildTerrain(R,geo){
 const {TW,TH,HW,HH,W}=MAP;
 // heightmap
 const hm=new Float32Array(HW*HH);const land=new Uint8Array(HW*HH);
 for(let y=0;y<HH;y++){const lat=90-(y+0.5)/HH*180;for(let x=0;x<HW;x++){const lon=(x+0.5)/HW*360-180;const ri=Math.floor((y+0.5)*MAP.H/HH)*W+Math.floor((x+0.5)*W/HW);const l=R[ri]?1:0;land[y*HW+x]=l;hm[y*HW+x]=l?heightAt(lon,lat):0;}}
 // smooth coast falloff
 const dist=new Float32Array(HW*HH);for(let i=0;i<dist.length;i++)dist[i]=land[i]?0:999;
 for(let pass=0;pass<2;pass++){for(let y=0;y<HH;y++)for(let x=0;x<HW;x++){const i=y*HW+x;if(x>0)dist[i]=Math.min(dist[i],dist[i-1]+1);if(y>0)dist[i]=Math.min(dist[i],dist[i-HW]+1);}
  for(let y=HH-1;y>=0;y--)for(let x=HW-1;x>=0;x--){const i=y*HW+x;if(x<HW-1)dist[i]=Math.min(dist[i],dist[i+1]+1);if(y<HH-1)dist[i]=Math.min(dist[i],dist[i+HW]+1);}}
 // land distance-to-coast for beaches
 const ld=new Float32Array(HW*HH);for(let i=0;i<ld.length;i++)ld[i]=land[i]?999:0;
 for(let y=0;y<HH;y++)for(let x=0;x<HW;x++){const i=y*HW+x;if(x>0)ld[i]=Math.min(ld[i],ld[i-1]+1);if(y>0)ld[i]=Math.min(ld[i],ld[i-HW]+1);}
 for(let y=HH-1;y>=0;y--)for(let x=HW-1;x>=0;x--){const i=y*HW+x;if(x<HW-1)ld[i]=Math.min(ld[i],ld[i+1]+1);if(y<HH-1)ld[i]=Math.min(ld[i],ld[i+HW]+1);}
 for(let i=0;i<hm.length;i++)if(land[i])hm[i]*=U.clamp(ld[i]/3,0.25,1);
 // terrain color texture
 const cv=document.createElement('canvas');cv.width=TW;cv.height=TH;const ctx=cv.getContext('2d');const img=ctx.createImageData(TW,TH);const D=img.data;
 const hAt=(x,y)=>{x=U.clamp(x,0,HW-1);y=U.clamp(y,0,HH-1);const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0;const x1=Math.min(HW-1,x0+1),y1=Math.min(HH-1,y0+1);return(hm[y0*HW+x0]*(1-fx)+hm[y0*HW+x1]*fx)*(1-fy)+(hm[y1*HW+x0]*(1-fx)+hm[y1*HW+x1]*fx)*fy;};
 const dAt=(x,y)=>dist[U.clamp(Math.floor(y),0,HH-1)*HW+U.clamp(Math.floor(x),0,HW-1)];
 const sx=HW/TW,sy=HH/TH;
 for(let y=0;y<TH;y++){const lat=90-(y+0.5)/TH*180;for(let x=0;x<TW;x++){const lon=(x+0.5)/TW*360-180;const o=(y*TW+x)*4;const ri=Math.floor((y+0.5)*MAP.H/TH)*W+Math.floor((x+0.5)*W/TW);const cvv=R[ri];
  const hx=x*sx,hy=y*sy;
  if(cvv){const h=hAt(hx,hy);const b=biomeAt(lon,lat,h,geo[cvv-1].id);let c=TERRAIN_INFO[b].c;
   const nz=NOISE.fbm(lon*1.3,lat*1.3,3);let r=c[0]*(0.85+nz*0.3),g=c[1]*(0.85+nz*0.3),bl=c[2]*(0.85+nz*0.3);
   if(h>0.4&&b!=='ice'){const t=U.clamp((h-0.4)/0.5,0,1);r=U.lerp(r,128,t*0.6);g=U.lerp(g,118,t*0.6);bl=U.lerp(bl,104,t*0.6);if(h>0.85){const s=U.clamp((h-0.85)/0.25,0,1);r=U.lerp(r,240,s);g=U.lerp(g,242,s);bl=U.lerp(bl,246,s);}}
   const dx=hAt(hx+1,hy)-hAt(hx-1,hy),dy=hAt(hx,hy+1)-hAt(hx,hy-1);const shade=U.clamp(1+(-dx*1.0-dy*1.0)*5.5,0.45,1.45);
   D[o]=r*shade;D[o+1]=g*shade;D[o+2]=bl*shade;D[o+3]=255;
  }else{const d=dAt(hx,hy);const t=U.clamp(d/26,0,1);const nz=NOISE.fbm(lon*0.4,lat*0.4,3);
   D[o]=U.lerp(46,10,t)+nz*6;D[o+1]=U.lerp(112,38,t)+nz*8;D[o+2]=U.lerp(140,76,t)+nz*10;D[o+3]=Math.round(t*254);}
 }}
 ctx.putImageData(img,0,0);
 return{hm,land,terrainCanvas:cv};
}
window.buildTerrain=buildTerrain;window.rasterCountries=rasterCountries;window.buildProvinces=buildProvinces;window.heightAt=heightAt;window.biomeAt=biomeAt;
