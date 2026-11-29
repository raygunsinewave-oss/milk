'use strict';
// ======================= 3D RENDERER =======================
const R={};window.R=R;
const HSCALE=1.35;
R.mapMode='political';R.dayNight=true;R.show3D=true;R.showCities=true;R.showLabels=true;R.quality=1;

R.init=function(container){
 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(container.clientWidth,container.clientHeight);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 container.appendChild(renderer.domElement);R.renderer=renderer;R.canvas=renderer.domElement;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x070b14);R.scene=scene;
 const cam=new THREE.PerspectiveCamera(42,container.clientWidth/container.clientHeight,0.02,2000);R.camera=cam;
 R.cam={x:10,z:-40,h:120,yaw:0,th:120,tx:10,tz:-40};
 scene.add(new THREE.HemisphereLight(0xdfe8ff,0x3a3020,1.1));const sun=new THREE.DirectionalLight(0xfff2dd,1.6);sun.position.set(-30,60,40);scene.add(sun);R.sun=sun;
 // overlay canvas for labels
 const lc=document.createElement('canvas');lc.id='labelCanvas';container.appendChild(lc);R.lc=lc;R.lctx=lc.getContext('2d');
 R.bannerLayer=document.createElement('div');R.bannerLayer.id='bannerLayer';container.appendChild(R.bannerLayer);
 window.addEventListener('resize',()=>R.resize());R.resize();
 R.clock=new THREE.Clock();R.fx=[];
};
R.resize=function(){const c=R.renderer.domElement.parentElement;const w=c.clientWidth,h=c.clientHeight;R.renderer.setSize(w,h);R.camera.aspect=w/h;R.camera.updateProjectionMatrix();const dpr=Math.min(window.devicePixelRatio||1,2);R.lc.width=w*dpr;R.lc.height=h*dpr;R.lc.style.width=w+'px';R.lc.style.height=h+'px';R.lctx.setTransform(dpr,0,0,dpr,0,0);R.W=w;R.H=h;};

// ---------------- map ----------------
R.buildMap=function(G,terrain){
 const {W,H,HW,HH}=MAP;
 // id texture (RG = province id)
 const idData=new Uint8Array(W*H*4);const P=G.provRaster;
 for(let y=0;y<H;y++){const src=y*W,dst=(H-1-y)*W;for(let x=0;x<W;x++){const id=P[src+x];const o=(dst+x)*4;idData[o]=id&255;idData[o+1]=id>>8;idData[o+2]=0;idData[o+3]=255;}}
 const idTex=new THREE.DataTexture(idData,W,H,THREE.RGBAFormat);idTex.magFilter=THREE.NearestFilter;idTex.minFilter=THREE.NearestFilter;idTex.generateMipmaps=false;idTex.needsUpdate=true;
 R.idTex=idTex;
 const LS=256;R.LS=LS;
 R.colData=new Uint8Array(LS*LS*4);R.ownData=new Uint8Array(LS*LS*4);R.ctrlData=new Uint8Array(LS*LS*4);
 const mk=d=>{const t=new THREE.DataTexture(d,LS,LS,THREE.RGBAFormat);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.needsUpdate=true;return t;};
 R.colTex=mk(R.colData);R.ownTex=mk(R.ownData);R.ctrlTex=mk(R.ctrlData);
 const terrTex=new THREE.CanvasTexture(terrain.terrainCanvas);terrTex.colorSpace=THREE.SRGBColorSpace;terrTex.anisotropy=8;terrTex.generateMipmaps=true;terrTex.minFilter=THREE.LinearMipmapLinearFilter;
 // city lights texture
 const lcv=document.createElement('canvas');lcv.width=2048;lcv.height=1024;const lx=lcv.getContext('2d');lx.fillStyle='#000';lx.fillRect(0,0,2048,1024);lx.globalCompositeOperation='lighter';
 for(const ci of CITIES){const x=(ci[3]+180)/360*2048,y=(90-ci[2])/180*1024;const r=1.2+Math.sqrt(ci[4])*1.9;const g=lx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,220,150,0.9)');g.addColorStop(1,'rgba(255,180,90,0)');lx.fillStyle=g;lx.beginPath();lx.arc(x,y,r,0,7);lx.fill();}
 for(const p of G.provinces){if(!p||p.pop<0.3)continue;const x=(p.lon+180)/360*2048,y=(90-p.lat)/180*1024;const r=0.6+Math.sqrt(p.pop)*0.5;lx.fillStyle='rgba(255,200,120,0.12)';lx.beginPath();lx.arc(x,y,r,0,7);lx.fill();}
 const lightTex=new THREE.CanvasTexture(lcv);R.lightTex=lightTex;
 // geometry with heights
 const SEG_X=R.quality>0?900:540,SEG_Y=SEG_X/2;
 const geom=new THREE.PlaneGeometry(360,180,SEG_X,SEG_Y);geom.rotateX(-Math.PI/2);
 const pos=geom.attributes.position;R.hm=terrain.hm;
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,R.heightAt(x,-z));}
 geom.computeVertexNormals();
 const mat=new THREE.ShaderMaterial({
  uniforms:{idTex:{value:idTex},terrTex:{value:terrTex},colTex:{value:R.colTex},ownTex:{value:R.ownTex},ctrlTex:{value:R.ctrlTex},lightTex:{value:lightTex},
   idSize:{value:new THREE.Vector2(W,H)},time:{value:0},hoverId:{value:-1},selId:{value:-1},selOwner:{value:-1},playerOwner:{value:-1},sunLon:{value:0},dayNight:{value:1},overlay:{value:0.78},provBorders:{value:1},lightK:{value:1},camH:{value:100},noiseTex:{value:R.makeNoiseTex()}},
  vertexShader:`varying vec2 vUv;varying vec3 vN;varying vec3 vW;void main(){vUv=uv;vN=normal;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`
  precision highp float;
  uniform sampler2D idTex,terrTex,colTex,ownTex,ctrlTex,lightTex,noiseTex;uniform vec2 idSize;uniform float time,hoverId,selId,selOwner,playerOwner,sunLon,dayNight,overlay,provBorders,lightK,camH;
  varying vec2 vUv;varying vec3 vN;varying vec3 vW;
  float gid(vec2 uv){vec4 c=texture2D(idTex,uv);return floor(c.r*255.+.5)+floor(c.g*255.+.5)*256.;}
  vec2 luv(float id){return vec2((mod(id,256.)+.5)/256.,(floor(id/256.)+.5)/256.);}
  float owner(float id){vec4 c=texture2D(ownTex,luv(id));return floor(c.r*255.+.5)+floor(c.g*255.+.5)*256.;}
  void main(){
   vec2 uv=vUv;vec4 terr=texture2D(terrTex,uv);
   vec2 tpp=fwidth(uv)*idSize;float px=max(tpp.x,tpp.y);
   bool sm=px<0.85;
   float id,a,b,c,d,wa,wb,wc,wd,fP=1.;
   if(sm){vec2 st=uv*idSize-0.5;vec2 i0=floor(st);vec2 f=st-i0;
    a=gid((i0+vec2(.5,.5))/idSize);b=gid((i0+vec2(1.5,.5))/idSize);c=gid((i0+vec2(.5,1.5))/idSize);d=gid((i0+vec2(1.5,1.5))/idSize);
    wa=(1.-f.x)*(1.-f.y);wb=f.x*(1.-f.y);wc=(1.-f.x)*f.y;wd=f.x*f.y;
    float sa=wa+(b==a?wb:0.)+(c==a?wc:0.)+(d==a?wd:0.);float sb=wb+(a==b?wa:0.)+(c==b?wc:0.)+(d==b?wd:0.);
    float sc=wc+(a==c?wa:0.)+(b==c?wb:0.)+(d==c?wd:0.);float sd=wd+(a==d?wa:0.)+(b==d?wb:0.)+(c==d?wc:0.);
    id=a;fP=sa;if(sb>fP){fP=sb;id=b;}if(sc>fP){fP=sc;id=c;}if(sd>fP){fP=sd;id=d;}
   }else id=gid(uv);
   float lat=(uv.y-.5)*3.14159265;float lon=(uv.x-.5)*6.2831853;
   vec3 P=vec3(cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon));vec3 S=vec3(cos(sunLon),0.08,sin(sunLon));
   float day=dot(P,normalize(S));float night=smoothstep(0.12,-0.18,day)*dayNight;
   vec3 n=normalize(vN);float diff=clamp(dot(n,normalize(vec3(-0.4,0.8,0.45))),0.,1.);
   float nz=texture2D(noiseTex,uv*vec2(900.,450.)).r*0.6+texture2D(noiseTex,uv*vec2(230.,115.)).r*0.4;
   float detail=mix(1.,0.86+0.28*nz,smoothstep(40.,4.,camH));
   vec3 col;
   if(id<0.5){
    float depth=terr.a;vec3 w=terr.rgb;
    float wv=sin(uv.x*2400.+time*1.3+sin(uv.y*900.)*2.)*sin(uv.y*1800.-time*.9)*.5+.5;
    col=w*(0.92+0.12*wv)*(0.95+0.1*nz);
    float sp=pow(max(0.,sin(uv.x*5200.+time*2.)*sin(uv.y*3100.+time*1.4)),18.)*0.25*(1.-depth);col+=vec3(sp);
    float foam=0.;
    if(sm){foam=1.-smoothstep(0.5,0.5+clamp(fwidth(fP),0.01,0.3)*3.,fP);}
    else{vec2 dx=vec2(px/idSize.x,0.),dy=vec2(0.,px/idSize.y);float nl=gid(uv+dx)+gid(uv-dx)+gid(uv+dy)+gid(uv-dy);foam=nl>0.5?1.:0.;}
    col=mix(col,vec3(0.78,0.86,0.88),0.35*foam);
    col*=mix(1.,0.55,night);
    gl_FragColor=vec4(col,1.);return;}
   vec4 mc=texture2D(colTex,luv(id));
   vec3 base=terr.rgb*(0.82+0.3*diff)*detail;
   float lum=dot(base,vec3(.299,.587,.114));
   col=mix(base,mc.rgb*(0.55+0.75*lum),mc.a*overlay*mix(0.5,1.,smoothstep(3.,35.,camH)));
   vec4 ow=texture2D(ownTex,luv(id));
   if(ow.b>.5){vec3 cc=texture2D(ctrlTex,luv(id)).rgb;float xx=(uv.x*idSize.x+uv.y*idSize.y*0.5)/(8.*max(px,0.12));float sv=sin(xx*6.2831);float aa=fwidth(sv)+0.001;float s=smoothstep(-aa,aa,sv);col=mix(col,cc*(0.6+0.6*lum),s*0.85);}
   if(ow.a>0.02){float f=ow.a;col=mix(col,vec3(0.55,0.75,0.12)*(0.7+0.3*sin(time*2.+uv.x*400.)),f*0.55);}
   float o=owner(id);float cl=0.,pl=0.;
   if(sm){
    float fC=wa*(owner(a)==o?1.:0.)+wb*(owner(b)==o?1.:0.)+wc*(owner(c)==o?1.:0.)+wd*(owner(d)==o?1.:0.);
    cl=1.-smoothstep(0.5,0.5+clamp(fwidth(fC),0.01,0.35)*1.7,fC);
    pl=1.-smoothstep(0.5,0.5+clamp(fwidth(fP),0.01,0.35)*1.1,fP);
   }else{
    vec2 dx=vec2(px/idSize.x,0.),dy=vec2(0.,px/idSize.y);
    float iL=gid(uv-dx),iR=gid(uv+dx),iU=gid(uv+dy),iD=gid(uv-dy);
    pl=(iL!=id||iR!=id||iU!=id||iD!=id)?1.:0.;
    cl=(owner(iL)!=o||owner(iR)!=o||owner(iU)!=o||owner(iD)!=o)?1.:0.;
   }
   float zoomFade=clamp(2.2-px*0.9,0.,1.);
   if(provBorders>.5)col=mix(col,col*0.5,pl*0.6*zoomFade*(1.-cl));
   col=mix(col,vec3(0.04,0.04,0.05),cl*0.88);
   if(id==hoverId)col+=vec3(0.10);
   if(o==selOwner&&selOwner>=0.)col+=vec3(0.05,0.05,0.03);
   if(id==selId){col=mix(col,vec3(1.,0.95,0.7),0.22+0.1*sin(time*4.));col=mix(col,vec3(1.,0.85,0.3),pl);}
   col*=mix(1.,0.55,night);
   vec3 L=texture2D(lightTex,uv).rgb;col+=L*night*vec3(1.,.78,.45)*0.65*lightK*smoothstep(3.,25.,camH);
   gl_FragColor=vec4(col,1.);
  }`});
 mat.extensions={derivatives:true};
 const mesh=new THREE.Mesh(geom,mat);R.scene.add(mesh);R.mapMesh=mesh;R.mapMat=mat;
 // ocean floor beyond map edges
 const frame=new THREE.Mesh(new THREE.PlaneGeometry(2000,1000),new THREE.MeshBasicMaterial({color:0x0a1830}));frame.rotateX(-Math.PI/2);frame.position.y=-0.2;R.scene.add(frame);
 R.initUnits();R.initCities(G);R.initFxPools();
 R.ownerIndex={};let k=1;for(const t in G.countries)R.ownerIndex[t]=k++;
 R.refreshAll();
};
R.makeNoiseTex=function(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const d=x.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=NOISE.n2((i/4)%256*0.15,Math.floor(i/1024)*0.15)*0.5+Math.random()*0.5;d.data[i]=d.data[i+1]=d.data[i+2]=v*255;d.data[i+3]=255;}x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
R.heightAt=function(lon,lat){const hm=R.hm;if(!hm)return 0;const {HW,HH}=MAP;const x=(lon+180)/360*HW-0.5,y=(90-lat)/180*HH-0.5;const x0=U.clamp(Math.floor(x),0,HW-1),y0=U.clamp(Math.floor(y),0,HH-1),x1=Math.min(HW-1,x0+1),y1=Math.min(HH-1,y0+1);const fx=U.clamp(x-x0,0,1),fy=U.clamp(y-y0,0,1);return((hm[y0*HW+x0]*(1-fx)+hm[y0*HW+x1]*fx)*(1-fy)+(hm[y1*HW+x0]*(1-fx)+hm[y1*HW+x1]*fx)*fy)*HSCALE;};

R.ownerIdx=function(t){if(!t)return 0;if(!R.ownerIndex[t]){R.ownerIndex[t]=Object.keys(R.ownerIndex).length+1;}return R.ownerIndex[t];};
R.refreshAll=function(){R.updateLookup();R.labelsDirty=true;R.minimapDirty=true;};

const GOV_COL={PRES:'#3b6fd4',SEMI:'#5a7fd8',PARL:'#4aa0d8',FED:'#3a8ac0',CMON:'#8a6ad0',AMON:'#c8a03a',THEO:'#2a8a3a',ONEP:'#c8302c',JUNT:'#6a6a3a',DICT:'#8a3a3a',TRAN:'#9a9a9a',TERR:'#aaaaaa',NSA:'#2a2a2a',TRIB:'#8a6a4a',FASC:'#4a4a4a',COMM:'#d02020',ANAR:'#111'};
const BLOC_COL={NATO:'#2b5fb3',CSTO:'#8a4f2a',SCO:'#3a9f9a',GCC:'#2b9a3d',AES:'#9a7a2a',AU:'#6a9a2a',ASEAN:'#2a7aba',MERCOSUR:'#2aaa8a',AL:'#4a7a3a',BRICS:'#c0842b',EU:'#2f49a8'};
function grad(t){t=U.clamp(t,0,1);const a=[200,40,40],b=[220,200,60],c=[40,170,70];const m=t<0.5?a.map((v,i)=>U.lerp(v,b[i],t*2)):b.map((v,i)=>U.lerp(v,c[i],(t-0.5)*2));return m;}
R.updateLookup=function(){
 const G=window.G;if(!G||!R.colData)return;const LS=R.LS;const cd=R.colData,od=R.ownData,kd=R.ctrlData;const me=G.countries[G.player];
 const mode=R.mapMode;
 let maxV=0;if(mode==='gdppc'||mode==='military'||mode==='pop'){for(const t in G.countries){const c=G.countries[t];if(!c.alive)continue;const v=mode==='gdppc'?c.gdp/c.pop:mode==='military'?c.str:0;maxV=Math.max(maxV,v);}}
 G.provinces.forEach((p,id)=>{if(!p||id>=LS*LS)return;const o=id*4;const c=G.countries[p.owner];let rgb=[110,100,80],a=0.25;
  if(c){const base=U.hexToRgb(c.puppetOf&&G.countries[c.puppetOf]?mixHex(c.color,G.countries[c.puppetOf].color,0.45):c.color);rgb=base;a=1;
   switch(mode){
    case'terrain':a=0;break;
    case'diplomatic':{if(p.owner===G.player){rgb=[230,190,60];}else if(atWar(G,G.player,p.owner)){rgb=[200,30,30];}else if(me&&me.allies.includes(p.owner)){rgb=[40,160,60];}else{const r=me?(me.relations[p.owner]||0):0;rgb=r>0?[60,U.lerp(120,200,r/200),U.lerp(140,230,r/200)]:[U.lerp(160,230,-r/200),U.lerp(130,90,-r/200),60];}break;}
    case'government':rgb=U.hexToRgb(GOV_COL[c.gov]||'#888');break;
    case'alliances':{const b=c.blocs.find(x=>BLOC_COL[x]);rgb=b?U.hexToRgb(BLOC_COL[b]):[120,120,120];a=b?1:0.45;break;}
    case'stability':rgb=grad(c.stability/100);break;
    case'approval':rgb=grad(c.approval/100);break;
    case'gdppc':rgb=grad(Math.log10(1+c.gdp/c.pop)/Math.log10(1+maxV));break;
    case'popdens':rgb=grad(1-U.clamp(Math.log10(1+p.pop*1e6/Math.max(1,p.area))/3.2,0,1));rgb=[rgb[2],rgb[1]*0.8,rgb[0]];break;
    case'military':rgb=grad(1-Math.sqrt(c.str/(maxV||1)));break;
    case'nuclear':rgb=c.nukes>0?[U.lerp(200,255,Math.min(1,c.nukes/5000)),40,30]:c.nukeProgram>0?[230,150,40]:[90,90,100];a=c.nukes>0||c.nukeProgram>0?1:0.5;break;
    case'war':rgb=warsOf(G,p.owner).length?[200,40,40]:[90,100,110];if(p.owner===G.player)rgb=[230,190,60];break;
    case'development':rgb=grad((p.dev||1)/60);break;
    case'unrest':rgb=grad(1-(c.protest||0)/80);break;
   }}
  else{if(G.era<5){rgb=[130,110,80];a=0.22;}else a=0;}
  cd[o]=rgb[0];cd[o+1]=rgb[1];cd[o+2]=rgb[2];cd[o+3]=Math.round(a*255);
  const oi=R.ownerIdx(p.owner);od[o]=oi&255;od[o+1]=oi>>8;od[o+2]=p.ctrl&&p.ctrl!==p.owner?255:0;od[o+3]=Math.round(U.clamp(p.fallout||0,0,1)*255);
  const cc=G.countries[p.ctrl];const crgb=cc?U.hexToRgb(cc.color):[60,60,60];kd[o]=crgb[0];kd[o+1]=crgb[1];kd[o+2]=crgb[2];kd[o+3]=255;
 });
 R.colTex.needsUpdate=true;R.ownTex.needsUpdate=true;R.ctrlTex.needsUpdate=true;
 if(R.mapMat){R.mapMat.uniforms.playerOwner.value=R.ownerIdx(G.player);}
 R.minimapDirty=true;
};
function mixHex(a,b,t){const A=U.hexToRgb(a),B=U.hexToRgb(b);return U.rgbToHex(U.lerp(A[0],B[0],t),U.lerp(A[1],B[1],t),U.lerp(A[2],B[2],t));}

// ---------------- camera ----------------
R.camPos=function(){const c=R.cam;const t=U.clamp((c.h-2)/150,0,1);const tilt=U.lerp(0.95,0.18,Math.pow(t,0.6));const off=c.h*Math.tan(tilt);return{x:c.x+Math.sin(c.yaw)*off,y:c.h+R.heightAt(c.x,-c.z)*0.6,z:c.z+Math.cos(c.yaw)*off};};
R.updateCamera=function(dt){const c=R.cam;const k=1-Math.pow(0.0008,dt);c.h=U.lerp(c.h,c.th,k);c.x=U.lerp(c.x,c.tx,k);c.z=U.lerp(c.z,c.tz,k);
 const p=R.camPos();R.camera.position.set(p.x,p.y,p.z);R.camera.lookAt(c.x,R.heightAt(c.x,-c.z)*0.6,c.z);
 if(R.shake>0){R.camera.position.x+=(Math.random()-0.5)*R.shake*c.h*0.01;R.camera.position.y+=(Math.random()-0.5)*R.shake*c.h*0.01;R.shake*=0.92;if(R.shake<0.01)R.shake=0;}};
R.lookAt=function(lon,lat,h){R.cam.tx=lon;R.cam.tz=-lat;if(h)R.cam.th=h;};
R.zoomBy=function(f,sx,sy){const c=R.cam;const nh=U.clamp(c.th*f,1.0,230);if(sx!==undefined){const w=R.screenToWorld(sx,sy);if(w){const k=1-nh/c.th;c.tx+=(w.x-c.tx)*k;c.tz+=(w.z-c.tz)*k;}}c.th=nh;R.clampCam();};
R.pan=function(dx,dy){const c=R.cam;const s=c.th*0.0016;const cs=Math.cos(c.yaw),sn=Math.sin(c.yaw);c.tx+=(-dx*cs-dy*sn)*s;c.tz+=(dx*sn-dy*cs)*s;R.clampCam();};
R.clampCam=function(){const c=R.cam;c.tx=U.clamp(c.tx,-190,190);c.tz=U.clamp(c.tz,-88,85);};
R.screenToWorld=function(sx,sy){const ray=new THREE.Raycaster();const v=new THREE.Vector2(sx/R.W*2-1,-(sy/R.H)*2+1);ray.setFromCamera(v,R.camera);const o=ray.ray.origin,d=ray.ray.direction;if(d.y>=0)return null;
 let y=0,pt=null;for(let i=0;i<4;i++){const t=(y-o.y)/d.y;pt={x:o.x+d.x*t,z:o.z+d.z*t};y=R.heightAt(pt.x,-pt.z);}return pt;};
R.pickProvince=function(sx,sy){const w=R.screenToWorld(sx,sy);if(!w)return 0;const lon=w.x,lat=-w.z;if(lon<-180||lon>180||lat<-90||lat>90)return 0;const x=Math.floor(lonToX(lon)),y=Math.floor(latToY(lat));return G.provRaster[U.clamp(y,0,MAP.H-1)*MAP.W+U.clamp(x,0,MAP.W-1)]||0;};
R.project=function(lon,lat,h){const v=new THREE.Vector3(lon,h===undefined?R.heightAt(lon,lat):h,-lat);v.project(R.camera);return{x:(v.x+1)/2*R.W,y:(1-v.y)/2*R.H,z:v.z,vis:v.z<1&&v.z>-1};};

// ---------------- units (instanced 3D figures) ----------------
function mergeGeoms(list){// [geom, color?]
 let pos=[],nor=[],col=[];for(const [g,c] of list){const gg=g.index?g.toNonIndexed():g;const p=gg.attributes.position.array,n=gg.attributes.normal.array;for(let i=0;i<p.length;i++){pos.push(p[i]);nor.push(n[i]);}const cc=new THREE.Color(c||0xffffff);for(let i=0;i<p.length/3;i++)col.push(cc.r,cc.g,cc.b);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g;}
function T(g,x,y,z,rx,ry,rz){if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);g.translate(x,y,z);return g;}
R.initUnits=function(){
 const S=0.012;// scale unit
 const soldier=mergeGeoms([[T(new THREE.BoxGeometry(S*0.9,S*1.4,S*0.6),0,S*1.6,0),0xffffff],[T(new THREE.BoxGeometry(S*0.35,S*1.0,S*0.4),-S*0.25,S*0.5,0),0x2a2a22],[T(new THREE.BoxGeometry(S*0.35,S*1.0,S*0.4),S*0.25,S*0.5,0),0x2a2a22],[T(new THREE.SphereGeometry(S*0.42,8,6),0,S*2.65,0),0xd8b090],[T(new THREE.SphereGeometry(S*0.5,8,4,0,Math.PI*2,0,Math.PI/2),0,S*2.75,0),0xffffff],[T(new THREE.BoxGeometry(S*0.15,S*0.15,S*1.4),S*0.45,S*1.7,S*0.3),0x111111],[T(new THREE.BoxGeometry(S*0.6,S*0.7,S*0.3),0,S*1.7,-S*0.42),0x3a3a2a]]);
 const tank=mergeGeoms([[T(new THREE.BoxGeometry(S*3,S*1,S*5),0,S*0.8,0),0xffffff],[T(new THREE.BoxGeometry(S*3.4,S*0.8,S*5.2),0,S*0.4,0),0x222222],[T(new THREE.BoxGeometry(S*2,S*0.9,S*2.2),0,S*1.7,-S*0.2),0xffffff],[T(new THREE.CylinderGeometry(S*0.18,S*0.22,S*3.6,6),0,S*1.75,S*2.4,Math.PI/2),0x333333]]);
 const art=mergeGeoms([[T(new THREE.BoxGeometry(S*2.2,S*0.8,S*2.6),0,S*0.6,0),0xffffff],[T(new THREE.CylinderGeometry(S*0.2,S*0.25,S*4.5,6),0,S*1.6,S*1.2,Math.PI/2.6),0x333333],[T(new THREE.CylinderGeometry(S*0.6,S*0.6,S*0.3,10),-S*1.2,S*0.6,-S*0.6,0,0,Math.PI/2),0x222222],[T(new THREE.CylinderGeometry(S*0.6,S*0.6,S*0.3,10),S*1.2,S*0.6,-S*0.6,0,0,Math.PI/2),0x222222]]);
 const jet=mergeGeoms([[T(new THREE.CylinderGeometry(S*0.4,S*0.25,S*7,8),0,0,0,Math.PI/2),0xffffff],[T(new THREE.BoxGeometry(S*7,S*0.15,S*2.4),0,0,-S*0.4),0xffffff],[T(new THREE.BoxGeometry(S*2.6,S*0.12,S*1.2),0,0,-S*3),0xffffff],[T(new THREE.BoxGeometry(S*0.12,S*1.6,S*1.2),0,S*0.8,-S*3),0xcccccc],[T(new THREE.ConeGeometry(S*0.4,S*1.2,8),0,0,S*4,Math.PI/2),0x333333]]);
 const ship=mergeGeoms([[T(new THREE.BoxGeometry(S*4,S*1.6,S*20),0,S*0.6,0),0x8a929a],[T(new THREE.ConeGeometry(S*2,S*5,4),0,S*0.6,S*12.4,Math.PI/2,Math.PI/4),0x8a929a],[T(new THREE.BoxGeometry(S*3,S*0.2,S*19),0,S*1.5,0),0x5a6068],[T(new THREE.BoxGeometry(S*1.6,S*3.2,S*3),S*0.9,S*3,-S*2),0xa0a8b0],[T(new THREE.CylinderGeometry(S*0.15,S*0.15,S*3,4),S*0.9,S*5.5,-S*2),0x333333],[T(new THREE.BoxGeometry(S*1.2,S*0.6,S*1.4),0,S*2,S*6),0xffffff]]);
 const launcher=mergeGeoms([[T(new THREE.BoxGeometry(S*2.4,S*1.2,S*6),0,S*0.9,0),0xffffff],[T(new THREE.CylinderGeometry(S*0.5,S*0.5,S*6,8),0,S*2.2,-S*0.5,Math.PI/2.3),0xdddddd],[T(new THREE.ConeGeometry(S*0.5,S*1.2,8),0,S*4.6,S*2.3,Math.PI/2.3),0xaa2222]]);
 const mat=new THREE.MeshLambertMaterial({vertexColors:true});
 const make=(g,n)=>{const m=new THREE.InstancedMesh(g,mat,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.frustumCulled=false;m.setColorAt(0,new THREE.Color());R.scene.add(m);return m;};
 R.inst={soldier:make(soldier,9000),tank:make(tank,2500),artillery:make(art,1500),jet:make(jet,800),ship:make(ship,700),launcher:make(launcher,600)};
 R.tmpM=new THREE.Matrix4();R.tmpQ=new THREE.Quaternion();R.tmpE=new THREE.Euler();R.tmpS=new THREE.Vector3();R.tmpP=new THREE.Vector3();R.tmpC=new THREE.Color();
 R.banners={};
};
R.seaPoint=function(p){if(p._sea)return p._sea;const W=MAP.W,Pr=G.provRaster;let best=null;for(let r=2;r<60&&!best;r+=2){for(let a=0;a<16&&!best;a++){const x=Math.round(p.lx+Math.cos(a/16*6.283)*r),y=Math.round(p.ly+Math.sin(a/16*6.283)*r);if(x<0||x>=W||y<0||y>=MAP.H)continue;if(!Pr[y*W+x]){best={lon:xToLon(x+0.5),lat:yToLat(y+0.5)};}}}p._sea=best||{lon:p.lon,lat:p.lat};return p._sea;};
R.unitWorldPos=function(u,slot,n){const p=G.provinces[u.prov];if(!p)return null;let lon=p.lon,lat=p.lat;const ut=UNIT_TYPES[u.type];
 if(ut.naval){const s=R.seaPoint(p);lon=s.lon;lat=s.lat;}
 if(u.path.length&&!ut.air){const q=G.provinces[u.path[0]];if(q){const need=Math.max(30,U.dist(p,q));const t=U.clamp(u.prog/need,0,1);let tl=q.lon,ta=q.lat;if(ut.naval){const s=R.seaPoint(q);tl=s.lon;ta=s.lat;}lon=U.lerp(lon,tl,t);lat=U.lerp(lat,ta,t);}}
 if(u.attacking!=null){const q=G.provinces[u.attacking];if(q){lon=U.lerp(lon,q.lon,0.35);lat=U.lerp(lat,q.lat,0.35);}}
 const ang=slot/Math.max(1,n)*Math.PI*2,rad=n>1?0.12+0.05*Math.floor(slot/8):0;lon+=Math.cos(ang)*rad;lat+=Math.sin(ang)*rad*0.8;
 return{lon,lat};};

R.updateUnits=function(t){
 const I=R.inst;for(const k in I)I[k].count=0;
 const h=R.cam.h;const show3D=R.show3D&&h<26;
 const cx=R.cam.x,cz=R.cam.z;const range=h*2.2+4;
 // stacks per province (for banners)
 const stacks=new Map();const byProv={};
 for(const u of G.units){(byProv[u.prov]=byProv[u.prov]||[]).push(u);}
 const M=R.tmpM,Q=R.tmpQ,E=R.tmpE,Sv=R.tmpS,Pv=R.tmpP,C=R.tmpC;
 const sc=U.clamp(0.4+h*0.23,0.6,6.5);
 for(const pid in byProv){const list=byProv[pid];list.forEach((u,slot)=>{
  const wp=R.unitWorldPos(u,slot,list.length);if(!wp)return;u._wp=wp;
  const key=pid+'|'+u.owner+(UNIT_TYPES[u.type].naval?'n':UNIT_TYPES[u.type].air?'a':'');if(!stacks.has(key))stacks.set(key,{units:[],wp,owner:u.owner,prov:+pid});stacks.get(key).units.push(u);
  if(!show3D)return;const dx=wp.lon-cx,dz=-wp.lat-cz;if(dx*dx+dz*dz>range*range)return;
  const c=G.countries[u.owner];C.set(c?c.color:'#888');const uniform=C.clone().lerp(new THREE.Color(0x4a5a3a),0.45);
  const moving=u.path.length>0||u.attacking!=null;const tgt=u.path.length?G.provinces[u.path[0]]:(u.attacking!=null?G.provinces[u.attacking]:null);
  const yaw=tgt?Math.atan2(tgt.lon-wp.lon,-(tgt.lat-wp.lat)):(u.id%8)*0.8;
  const baseH=R.heightAt(wp.lon,wp.lat);
  const fig=UNIT_TYPES[u.type].fig;const n=Math.max(1,Math.round(u.str/u.maxStr*(fig==='soldier'?(u.type==='spc'?12:30):fig==='ship'?3:fig==='jet'?3:6)));
  const cols=fig==='soldier'?6:3;
  for(let i=0;i<n;i++){
   const row=Math.floor(i/cols),col=i%cols;let ox=(col-(cols-1)/2)*(fig==='soldier'?0.032:fig==='tank'?0.09:0.08)*sc,oz=row*(fig==='soldier'?0.04:0.11)*sc;
   const cs=Math.cos(yaw),sn=Math.sin(yaw);const x=wp.lon+ox*cs-oz*sn,z=-wp.lat-ox*sn-oz*cs;
   let y=R.heightAt(x,-z);let inst=I[fig];if(!inst)inst=I.soldier;
   if(fig==='jet'){const a=t*0.6+u.id+i*2.1;const rr=0.6*sc;const jx=wp.lon+Math.cos(a)*rr,jz=-wp.lat+Math.sin(a)*rr;Pv.set(jx,baseH+0.7*sc+i*0.05,jz);E.set(0,-a,Math.sin(a)*0.3);Q.setFromEuler(E);Sv.setScalar(sc*1.4);M.compose(Pv,Q,Sv);inst.setMatrixAt(inst.count,M);inst.setColorAt(inst.count,C);inst.count++;continue;}
   if(fig==='ship'){const bob=Math.sin(t*1.5+i+u.id)*0.003;Pv.set(x+i*0.05*sc,0.02+bob,z+i*0.12*sc);E.set(Math.sin(t+i)*0.03,yaw,0);Q.setFromEuler(E);Sv.setScalar(sc*1.2);M.compose(Pv,Q,Sv);inst.setMatrixAt(inst.count,M);inst.setColorAt(inst.count,C.clone().lerp(new THREE.Color(0x8a929a),0.6));inst.count++;continue;}
   const bob=moving&&fig==='soldier'?Math.abs(Math.sin(t*9+i*1.7))*0.006*sc:0;
   Pv.set(x,y+bob,z);E.set(0,yaw,0);Q.setFromEuler(E);Sv.setScalar(sc*(fig==='soldier'?1:1.1));M.compose(Pv,Q,Sv);
   if(inst.count<inst.instanceMatrix.count){inst.setMatrixAt(inst.count,M);inst.setColorAt(inst.count,fig==='soldier'?uniform:C.clone().lerp(new THREE.Color(0x5a5a40),0.5));inst.count++;}
  }
 });}
 for(const k in I){I[k].instanceMatrix.needsUpdate=true;if(I[k].instanceColor)I[k].instanceColor.needsUpdate=true;}
 R.stacks=stacks;
};
R.updateBanners=function(){
 const layer=R.bannerLayer;const h=R.cam.h;const show=h<70;const seen=new Set();
 if(show&&R.stacks){for(const [key,s] of R.stacks){const pr=R.project(s.wp.lon,s.wp.lat,R.heightAt(s.wp.lon,s.wp.lat)+(h<26?0.15:0.05));if(!pr.vis||pr.x<-50||pr.y<-50||pr.x>R.W+50||pr.y>R.H+50)continue;seen.add(key);
  let el=R.banners[key];if(!el){el=document.createElement('div');el.className='ubanner';el.innerHTML='<img><span class="ust"></span><span class="ucnt"></span>';el.onmousedown=e=>{e.stopPropagation();};el.onclick=e=>{e.stopPropagation();UI.selectStack(R.stacks.get(key),e.shiftKey);};el.oncontextmenu=e=>{e.preventDefault();};layer.appendChild(el);R.banners[key]=el;}
  const c=G.countries[s.owner];const tot=s.units.reduce((a,u)=>a+u.str,0);const own=s.owner===G.player;const enemy=atWar(G,G.player,s.owner);
  const img=el.firstChild;const src=c&&c.iso2?`data/flags/${c.iso2}.svg`:'';if(img.getAttribute('src')!==src){if(src)img.setAttribute('src',src);else img.removeAttribute('src');img.style.background=c?c.color:'#555';}
  el.children[1].textContent=(tot>=1?tot.toFixed(1):tot.toFixed(2))+'k';el.children[2].textContent=s.units.length>1?'×'+s.units.length:(UNIT_TYPES[s.units[0].type].naval?'⚓':UNIT_TYPES[s.units[0].type].air?'✈':'');
  el.className='ubanner'+(own?' own':enemy?' enemy':'')+(s.units.some(u=>UI.sel&&UI.sel.units&&UI.sel.units.includes(u))?' sel':'')+(s.units.some(u=>u.inBattle)?' battle':'');
  const org=s.units.reduce((a,u)=>a+u.org,0)/s.units.length;el.style.setProperty('--org',Math.round(org*100)+'%');
  el.style.transform=`translate(${pr.x-30}px,${pr.y-26}px)`;}}
 for(const k in R.banners){if(!seen.has(k)){R.banners[k].remove();delete R.banners[k];}}
};

// ---------------- cities, skylines & traffic ----------------
R.initCities=function(G){
 const era=G.era;const buildings=[];const cars=[];const roads=[];
 const cvW=document.createElement('canvas');cvW.width=64;cvW.height=128;const wx=cvW.getContext('2d');wx.fillStyle='#2a3040';wx.fillRect(0,0,64,128);
 for(let y=4;y<124;y+=8)for(let x=4;x<60;x+=8){const lit=Math.random()<0.55;wx.fillStyle=lit?['#ffe2a0','#ffd27a','#cfe8ff','#fff4d0'][Math.floor(Math.random()*4)]:'#1a2030';wx.fillRect(x,y,5,5);}
 const winTex=new THREE.CanvasTexture(cvW);winTex.colorSpace=THREE.SRGBColorSpace;
 const cvD=document.createElement('canvas');cvD.width=64;cvD.height=128;const dx=cvD.getContext('2d');dx.fillStyle='#000';dx.fillRect(0,0,64,128);dx.drawImage(cvW,0,0);const id=dx.getImageData(0,0,64,128);for(let i=0;i<id.data.length;i+=4){if(id.data[i]<150){id.data[i]=id.data[i+1]=id.data[i+2]=0;}}dx.putImageData(id,0,0);
 const emTex=new THREE.CanvasTexture(cvD);
 const rnd=U.seeded(99);
 const list=CITIES.slice();
 for(const ci of list){const [name,iso,lat,lon,pop]=ci;const n=Math.round(U.clamp(pop*(era>=6?9:3),4,era>=6?170:24));const rad=0.06+Math.sqrt(pop)*0.05;
  for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,d=Math.pow(rnd(),0.7)*rad;const x=lon+Math.cos(a)*d,z=-(lat+Math.sin(a)*d*0.85);
   let h;if(era>=7){h=(0.02+Math.pow(rnd(),2.4)*Math.pow(pop,0.5)*0.11)*(1-d/rad*0.75);}else if(era>=5){h=0.012+rnd()*0.025*Math.sqrt(pop);}else h=0.008+rnd()*0.012;
   const w=era>=7?0.012+rnd()*0.02:0.01+rnd()*0.012;buildings.push({x,z,h,w,d:w*(0.7+rnd()*0.6),c:0.65+rnd()*0.35});}
  // landmark for ancient capitals
  if(era<=1&&iso==='EGY'&&name==='Cairo'){roads.push({pyr:true,x:lon-0.15,z:-lat});}
  if(pop>0.4){const nc=Math.round(U.clamp(pop*5,3,45));for(let i=0;i<nc;i++)cars.push({cx:lon,cz:-lat,rad,axis:rnd()<0.5?0:1,lane:(rnd()-0.5)*rad*1.4,ph:rnd()*2,spd:(0.02+rnd()*0.04)*(rnd()<0.5?1:-1),col:new THREE.Color().setHSL(rnd(),0.6,0.55)});}
 }
 const bGeo=new THREE.BoxGeometry(1,1,1);bGeo.translate(0,0.5,0);
 const bMat=new THREE.MeshStandardMaterial({map:winTex,emissiveMap:emTex,emissive:new THREE.Color(1,0.85,0.6),emissiveIntensity:0.2,roughness:0.6,metalness:0.2});
 if(era<6){bMat.map=null;bMat.emissiveMap=null;bMat.color=new THREE.Color(era<4?0xd8c8a0:0xb8a890);bMat.emissiveIntensity=0;}
 const bm=new THREE.InstancedMesh(bGeo,bMat,buildings.length);const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),P=new THREE.Vector3();const C=new THREE.Color();
 buildings.forEach((b,i)=>{P.set(b.x,R.heightAt(b.x,-b.z)-0.002,b.z);S.set(b.w,b.h,b.d);M.compose(P,Q,S);bm.setMatrixAt(i,M);C.setRGB(b.c,b.c,b.c*1.02);bm.setColorAt(i,C);});
 bm.frustumCulled=false;R.scene.add(bm);R.cityMesh=bm;R.cityMat=bMat;
 for(const r of roads){if(r.pyr){for(let k=0;k<3;k++){const g=new THREE.ConeGeometry(0.05-k*0.012,0.06-k*0.015,4);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xe0c890}));m.position.set(r.x+k*0.07,R.heightAt(r.x,-r.z)+0.03,r.z+k*0.03);m.rotation.y=Math.PI/4;R.scene.add(m);(R.landmarks=R.landmarks||[]).push(m);}}}
 // cars
 const cg=new THREE.BoxGeometry(0.0045,0.003,0.009);const cm=new THREE.MeshBasicMaterial({color:0xffffff});const carMesh=new THREE.InstancedMesh(cg,cm,Math.max(1,cars.length));carMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);carMesh.frustumCulled=false;cars.forEach((c,i)=>carMesh.setColorAt(i,c.col));R.scene.add(carMesh);R.carMesh=carMesh;R.cars=era>=6?cars:[];carMesh.count=0;
 // highways between cities of same country (modern)
 if(era>=6){const pts=[];const byIso={};for(const ci of CITIES)(byIso[ci[1]]=byIso[ci[1]]||[]).push(ci);
  for(const iso in byIso){const l=byIso[iso];for(let i=0;i<l.length;i++){let best=null,bd=1e9;for(let j=0;j<l.length;j++){if(i===j)continue;const d=(l[i][2]-l[j][2])**2+(l[i][3]-l[j][3])**2;if(d<bd){bd=d;best=l[j];}}if(best&&bd<120){const a=l[i],b=best;const seg=8;for(let s=0;s<seg;s++){const t0=s/seg,t1=(s+1)/seg;const x0=U.lerp(a[3],b[3],t0),y0=U.lerp(a[2],b[2],t0),x1=U.lerp(a[3],b[3],t1),y1=U.lerp(a[2],b[2],t1);pts.push(x0,R.heightAt(x0,y0)+0.004,-y0,x1,R.heightAt(x1,y1)+0.004,-y1);}}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));const lines=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xb8a888,transparent:true,opacity:0.55}));R.scene.add(lines);R.roads=lines;}
};
R.resetCities=function(G){for(const o of [R.cityMesh,R.carMesh,R.roads,...(R.landmarks||[])]){if(o){R.scene.remove(o);o.geometry&&o.geometry.dispose();}}R.landmarks=[];R.roads=null;R.initCities(G);if(R.mapMat)R.mapMat.uniforms.lightK.value=G.era>=6?1:G.era>=4?0.35:0.12;};
R.updateCities=function(t,night){
 const h=R.cam.h;const vis=R.showCities&&h<22;if(R.cityMesh)R.cityMesh.visible=vis;if(R.roads)R.roads.visible=vis&&h<16;if(R.landmarks)R.landmarks.forEach(m=>m.visible=vis);
 if(R.cityMat&&R.cityMat.emissiveMap)R.cityMat.emissiveIntensity=0.15+night*1.6;
 const cm=R.carMesh;if(!cm)return;cm.count=0;if(!vis||h>9)return;const M=R.tmpM,Q=R.tmpQ,S=R.tmpS,P=R.tmpP,E=R.tmpE;S.set(1,1,1);const cx=R.cam.x,cz=R.cam.z;const rr=h*2+2;
 R.cars.forEach((c,i)=>{if((c.cx-cx)**2+(c.cz-cz)**2>rr*rr)return;let u=((t*c.spd+c.ph)%2+2)%2-1;const along=u*c.rad;let x,z;if(c.axis===0){x=c.cx+along;z=c.cz+c.lane;E.set(0,Math.PI/2,0);}else{x=c.cx+c.lane;z=c.cz+along;E.set(0,0,0);}
  Q.setFromEuler(E);P.set(x,R.heightAt(x,-z)+0.002,z);M.compose(P,Q,S);cm.setMatrixAt(cm.count,M);cm.setColorAt(cm.count,c.col);cm.count++;});
 cm.instanceMatrix.needsUpdate=true;if(cm.instanceColor)cm.instanceColor.needsUpdate=true;
};

// ---------------- FX (nukes, missiles, battles) ----------------
R.initFxPools=function(){
 const tex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.4,'rgba(255,255,255,0.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
 R.glowTex=tex;
 const N=500;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(N*3),3));g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(N*3),3));
 const m=new THREE.PointsMaterial({size:0.12,map:tex,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});
 R.sparks=new THREE.Points(g,m);R.sparks.frustumCulled=false;R.scene.add(R.sparks);R.sparkData=[];R.sparkN=N;
 const sm=new THREE.PointsMaterial({size:0.3,map:tex,color:0x6a6a6a,transparent:true,opacity:0.5,depthWrite:false,sizeAttenuation:true});const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(N*3),3));R.smoke=new THREE.Points(sg,sm);R.smoke.frustumCulled=false;R.scene.add(R.smoke);R.smokeData=[];
};
R.spark=function(x,y,z,vx,vy,vz,life,col,smoke){const arr=smoke?R.smokeData:R.sparkData;if(arr.length>=R.sparkN)arr.shift();arr.push({x,y,z,vx,vy,vz,life,max:life,col});};
R.fxBattle=function(p){};
R.updateBattleFx=function(dt){
 if(!G.battles)return;const h=R.cam.h;if(h>40)return;
 for(const b of G.battles){const p=G.provinces[b.prov];if(!p)continue;if(Math.random()<dt*14){const x=p.lon+(Math.random()-0.5)*0.4,z=-p.lat+(Math.random()-0.5)*0.4,y=R.heightAt(x,-z)+0.02;R.spark(x,y,z,0,0.05,0,0.25,[1,0.7,0.3]);R.spark(x,y,z,(Math.random()-0.5)*0.02,0.03,(Math.random()-0.5)*0.02,2.5,null,true);}}
};
R.updateParticles=function(dt){
 const pa=R.sparks.geometry.attributes.position.array,ca=R.sparks.geometry.attributes.color.array;let i=0;
 R.sparkData=R.sparkData.filter(s=>(s.life-=dt)>0);for(const s of R.sparkData){s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;const f=s.life/s.max;pa[i*3]=s.x;pa[i*3+1]=s.y;pa[i*3+2]=s.z;ca[i*3]=s.col[0]*f;ca[i*3+1]=s.col[1]*f;ca[i*3+2]=s.col[2]*f;i++;}
 for(let k=i;k<R.sparkN;k++){pa[k*3+1]=-999;}R.sparks.geometry.attributes.position.needsUpdate=true;R.sparks.geometry.attributes.color.needsUpdate=true;
 const sa=R.smoke.geometry.attributes.position.array;i=0;R.smokeData=R.smokeData.filter(s=>(s.life-=dt)>0);for(const s of R.smokeData){s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;sa[i*3]=s.x;sa[i*3+1]=s.y;sa[i*3+2]=s.z;i++;}for(let k=i;k<R.sparkN;k++)sa[k*3+1]=-999;R.smoke.geometry.attributes.position.needsUpdate=true;
 R.sparks.material.size=U.clamp(R.cam.h*0.012,0.03,0.6);R.smoke.material.size=U.clamp(R.cam.h*0.03,0.08,1.6);
};
function arcCurve(a,b){const ax=a.lon,az=-a.lat,bx=b.lon,bz=-b.lat;const d=Math.sqrt((ax-bx)**2+(az-bz)**2);const mid=new THREE.Vector3((ax+bx)/2,Math.max(2,d*0.35),(az+bz)/2);return new THREE.QuadraticBezierCurve3(new THREE.Vector3(ax,R.heightAt(a.lon,a.lat)+0.05,az),mid,new THREE.Vector3(bx,R.heightAt(b.lon,b.lat),bz));}
R.fxMissile=function(a,b){if(!a||!b)return;const curve=arcCurve(a,b);const m=new THREE.Mesh(new THREE.ConeGeometry(0.04,0.18,6),new THREE.MeshBasicMaterial({color:0xffd080}));m.rotation.x=Math.PI/2;R.scene.add(m);
 const trailG=new THREE.BufferGeometry().setFromPoints(curve.getPoints(60));const trail=new THREE.Line(trailG,new THREE.LineBasicMaterial({color:0xffc070,transparent:true,opacity:0.7}));trailG.setDrawRange(0,0);R.scene.add(trail);
 R.fx.push({t:0,dur:1.6,upd:(f,dt)=>{const p=curve.getPoint(Math.min(1,f));m.position.copy(p);const tg=curve.getTangent(Math.min(1,f));m.lookAt(p.clone().add(tg));m.rotateX(Math.PI/2);trailG.setDrawRange(0,Math.floor(f*60));if(f>=1){for(let i=0;i<25;i++)R.spark(p.x,p.y,p.z,(Math.random()-0.5)*0.5,Math.random()*0.4,(Math.random()-0.5)*0.5,0.6,[1,0.6,0.2]);}},end:()=>{R.scene.remove(m);R.scene.remove(trail);}});};
R.fxNuke=function(a,b,hits,intercepted){
 const curve=arcCurve(a,b);const dur=2.6;
 const mis=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.05,0.35,8),new THREE.MeshBasicMaterial({color:0xeeeeee}));R.scene.add(mis);
 const pts=curve.getPoints(100);const tg=new THREE.BufferGeometry().setFromPoints(pts);tg.setDrawRange(0,0);const trail=new THREE.Line(tg,new THREE.LineBasicMaterial({color:0xff5030,transparent:true,opacity:0.9}));R.scene.add(trail);
 const end=pts[pts.length-1];
 R.fx.push({t:0,dur,upd:f=>{const p=curve.getPoint(Math.min(1,f));mis.position.copy(p);mis.lookAt(p.clone().add(curve.getTangent(Math.min(1,f))));mis.rotateX(Math.PI/2);tg.setDrawRange(0,Math.floor(f*100));if(Math.random()<0.5)R.spark(p.x,p.y,p.z,0,0,0,0.6,[1,0.5,0.2]);},end:()=>{R.scene.remove(mis);setTimeout(()=>R.scene.remove(trail),4000);if(hits>0)R.fxDetonate(end,hits);else{for(let i=0;i<40;i++)R.spark(end.x,end.y+2,end.z,(Math.random()-0.5)*1,(Math.random()-0.5)*1,(Math.random()-0.5)*1,0.8,[0.6,0.8,1]);}}});
 R.lookAt(b.lon,b.lat,Math.min(R.cam.th,30));
};
R.fxDetonate=function(p,hits){
 const s=0.6+Math.min(hits,5)*0.25;
 const flash=new THREE.Sprite(new THREE.SpriteMaterial({map:R.glowTex,color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));flash.position.copy(p);R.scene.add(flash);
 const fire=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshBasicMaterial({color:0xffaa33,transparent:true}));fire.position.copy(p);R.scene.add(fire);
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.3,1,16,1,true),new THREE.MeshBasicMaterial({color:0x8a6040,transparent:true,side:THREE.DoubleSide}));R.scene.add(stem);
 const cap=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshLambertMaterial({color:0xb07040,emissive:0xff6020,emissiveIntensity:1,transparent:true}));cap.scale.set(1,0.55,1);R.scene.add(cap);
 const ring=new THREE.Mesh(new THREE.RingGeometry(0.9,1,48),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.copy(p).y+=0.02;R.scene.add(ring);
 const fl=document.getElementById('flash');if(fl){fl.style.opacity=1;setTimeout(()=>fl.style.opacity=0,120);}
 R.shake=3;
 R.fx.push({t:0,dur:9,upd:f=>{const T=f*9;
  flash.scale.setScalar(s*U.lerp(14,4,Math.min(1,T/0.6)));flash.material.opacity=Math.max(0,1-T/1.2);
  fire.scale.setScalar(s*0.3*Math.min(1,T/0.5));fire.material.opacity=Math.max(0,1-T/2);fire.material.color.setHSL(0.08-T*0.01,1,Math.max(0.2,0.7-T*0.2));
  const hgt=s*Math.min(1.8,T*0.7);stem.scale.set(s,hgt,s);stem.position.set(p.x,p.y+hgt/2,p.z);stem.material.opacity=Math.max(0,Math.min(1,T)-(T>6?(T-6)/3:0))*0.85;
  cap.position.set(p.x,p.y+hgt+0.1*s,p.z);const cs=s*U.clamp(T*0.3,0.1,0.75);cap.scale.set(cs,cs*0.55,cs);cap.material.emissiveIntensity=Math.max(0,1.2-T*0.25);cap.material.opacity=T>6?Math.max(0,1-(T-6)/3):1;
  ring.scale.setScalar(s*T*1.2);ring.material.opacity=Math.max(0,0.8-T/3);
  if(Math.random()<0.7)R.spark(p.x+(Math.random()-0.5)*s*1.4,p.y+hgt*Math.random(),p.z+(Math.random()-0.5)*s*1.4,(Math.random()-0.5)*0.15,0.12,(Math.random()-0.5)*0.15,4,null,true);if(T<1.5&&Math.random()<0.8)R.spark(p.x,p.y+0.1,p.z,(Math.random()-0.5)*s*2,Math.random()*s,(Math.random()-0.5)*s*2,1.2,[1,0.55,0.15]);
 },end:()=>{[flash,fire,stem,cap,ring].forEach(o=>R.scene.remove(o));}});
};
R.updateFx=function(dt){R.fx=R.fx.filter(e=>{e.t+=dt;const f=e.t/e.dur;e.upd(Math.min(1,f),dt);if(f>=1){e.end&&e.end();return false;}return true;});};

// ---------------- labels (country names, Paradox style) ----------------
R.computeLabels=function(){
 const L=[];for(const t in G.countries){const c=G.countries[t];if(!c.alive||!c._prov||!c._prov.length)continue;
  // largest connected blob
  const set=new Set(c._prov);const seen=new Set();let best=null,ba=0;
  for(const id of c._prov){if(seen.has(id))continue;const comp=[];const q=[id];seen.add(id);while(q.length){const x=q.pop();comp.push(x);for(const n of G.provinces[x].neigh)if(set.has(n)&&!seen.has(n)){seen.add(n);q.push(n);}}const a=comp.reduce((s,i)=>s+G.provinces[i].area,0);if(a>ba){ba=a;best=comp;}}
  if(!best)continue;let sx=0,sy=0,sw=0;for(const i of best){const p=G.provinces[i];const w=p.area+1;sx+=p.clon*w;sy+=p.clat*w;sw+=w;}const cx=sx/sw,cy=sy/sw;
  let xx=0,yy=0,xy=0;for(const i of best){const p=G.provinces[i];const w=p.area+1;const dx=(p.clon-cx)*Math.cos(cy*Math.PI/180),dy=p.clat-cy;xx+=dx*dx*w;yy+=dy*dy*w;xy+=dx*dy*w;}
  xx/=sw;yy/=sw;xy/=sw;let ang=0.5*Math.atan2(2*xy,xx-yy);if(Math.abs(ang)>0.75)ang=Math.sign(ang)*0.75;
  const ext=Math.sqrt(Math.max(xx,yy)+0.01)*2.3+Math.sqrt(ba)/600;
  let lx=cx,ly=cy;let pid=G.provRaster[Math.floor(latToY(cy))*MAP.W+Math.floor(lonToX(cx))];if(!set.has(pid)){let bp=null,bd=1e9;for(const i of best){const p=G.provinces[i];const d=(p.clon-cx)**2+(p.clat-cy)**2;if(d<bd){bd=d;bp=p;}}lx=bp.clon;ly=bp.clat;}
  L.push({tag:t,name:(c.shortName||c.name).toUpperCase(),lon:lx,lat:ly,ang,ext:Math.max(0.6,ext),area:ba});}
 R.labels=L;R.labelsDirty=false;
};
R.drawLabels=function(){
 const ctx=R.lctx;ctx.clearRect(0,0,R.W,R.H);if(!R.showLabels)return;if(R.labelsDirty)R.computeLabels();
 const h=R.cam.h;
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(const l of R.labels||[]){const a=R.project(l.lon-Math.cos(l.ang)*l.ext,l.lat-Math.sin(l.ang)*l.ext,0.3),b=R.project(l.lon+Math.cos(l.ang)*l.ext,l.lat+Math.sin(l.ang)*l.ext,0.3);if(!a.vis||!b.vis)continue;
  const len=Math.hypot(b.x-a.x,b.y-a.y);let fs=len/Math.max(4,l.name.length*0.72);fs=Math.min(fs,110);if(fs<8.5)continue;if(h<6&&fs>60)continue;
  const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;if(mx<-200||mx>R.W+200||my<-100||my>R.H+100)continue;
  let ang=Math.atan2(b.y-a.y,b.x-a.x);if(ang>Math.PI/2)ang-=Math.PI;if(ang<-Math.PI/2)ang+=Math.PI;
  ctx.save();ctx.translate(mx,my);ctx.rotate(ang);ctx.font=`600 ${fs.toFixed(1)}px "Cinzel","Trajan Pro","Georgia",serif`;
  const sp=Math.min(fs*0.25,14);if('letterSpacing' in ctx)ctx.letterSpacing=sp+'px';
  ctx.lineWidth=Math.max(2,fs*0.09);ctx.strokeStyle='rgba(240,232,210,0.55)';ctx.strokeText(l.name,0,0);ctx.fillStyle=l.tag===G.player?'rgba(40,24,0,0.88)':'rgba(15,15,20,0.78)';ctx.fillText(l.name,0,0);ctx.restore();}
 if('letterSpacing' in ctx)ctx.letterSpacing='0px';
 // province & city names when close
 if(h<9){ctx.font='600 11px "Segoe UI",sans-serif';for(const p of G.provinces){if(!p)continue;const dx=p.lon-R.cam.x,dz=-p.lat-R.cam.z;if(dx*dx+dz*dz>h*h*4)continue;const s=R.project(p.lon,p.lat,R.heightAt(p.lon,p.lat)+0.02);if(!s.vis)continue;
   if(p.cities.length){for(const ci of p.cities.slice(0,3)){const q=R.project(ci.lon,ci.lat,R.heightAt(ci.lon,ci.lat)+0.02);if(!q.vis)continue;ctx.fillStyle=p.isCapital&&ci===p.cities[0]?'#ffd54a':'#fff';ctx.beginPath();ctx.arc(q.x,q.y,p.isCapital&&ci===p.cities[0]?4:2.5,0,7);ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.8)';ctx.lineWidth=3;ctx.strokeText(ci.name,q.x,q.y-11);ctx.fillText(ci.name,q.x,q.y-11);}}
   else if(h<5){ctx.fillStyle='rgba(255,255,255,.75)';ctx.strokeStyle='rgba(0,0,0,.6)';ctx.lineWidth=3;ctx.strokeText(p.name,s.x,s.y);ctx.fillText(p.name,s.x,s.y);}}}
 // movement arrows for selected units
 if(UI.sel&&UI.sel.units){ctx.lineWidth=3;for(const u of UI.sel.units){if(!u.path.length)continue;ctx.strokeStyle=u.owner===G.player?'rgba(90,220,110,0.9)':'rgba(230,60,60,0.9)';ctx.beginPath();let p=G.provinces[u.prov];let s=R.project(p.lon,p.lat);ctx.moveTo(s.x,s.y);for(const id of u.path){const q=G.provinces[id];const t=R.project(q.lon,q.lat);ctx.lineTo(t.x,t.y);}ctx.stroke();const last=G.provinces[u.path[u.path.length-1]];const t=R.project(last.lon,last.lat);ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.arc(t.x,t.y,5,0,7);ctx.fill();}}
};

// ---------------- minimap ----------------
R.drawMinimap=function(cv){
 const ctx=cv.getContext('2d');const w=cv.width,h=cv.height;
 if(R.minimapDirty||!R.mmImg){R.minimapDirty=false;const img=ctx.createImageData(w,h);const P=G.provRaster;for(let y=0;y<h;y++){const sy=Math.floor(y/h*MAP.H);for(let x=0;x<w;x++){const sx=Math.floor(x/w*MAP.W);const id=P[sy*MAP.W+sx];const o=(y*w+x)*4;if(!id){img.data[o]=14;img.data[o+1]=36;img.data[o+2]=62;img.data[o+3]=255;continue;}const lo=id*4;img.data[o]=R.colData[lo]*0.85+30;img.data[o+1]=R.colData[lo+1]*0.85+30;img.data[o+2]=R.colData[lo+2]*0.85+30;img.data[o+3]=255;}}R.mmImg=img;}
 ctx.putImageData(R.mmImg,0,0);const c=R.cam;const vw=c.h*1.6,vh=c.h*0.9;ctx.strokeStyle='#ffd54a';ctx.lineWidth=1.5;ctx.strokeRect((c.x-vw/2+180)/360*w,(c.z-vh/2+90)/180*h,vw/360*w,vh/180*h);
};

// ---------------- frame ----------------
R.frame=function(){
 const dt=Math.min(0.1,R.clock.getDelta());const t=R.clock.elapsedTime;
 R.updateCamera(dt);
 const u=R.mapMat.uniforms;u.time.value=t;
 const hour=G.date.h+(G.date.d%365)*0;const sunLon=((12-hour)/24)*Math.PI*2+Math.PI*1.5;u.sunLon.value=sunLon;u.dayNight.value=R.dayNight?1:0;
 u.provBorders.value=R.cam.h<45?1:0;u.camH.value=R.cam.h;
 // night amount at camera center
 const lat=-R.cam.z*Math.PI/180,lon=R.cam.x*Math.PI/180;const P=[Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)];const S=[Math.cos(sunLon),0.08,Math.sin(sunLon)];const d=(P[0]*S[0]+P[1]*S[1]+P[2]*S[2]);const night=R.dayNight?U.clamp((0.12-d)/0.3,0,1):0;
 if(G.dirtyMap){G.dirtyMap=false;R.updateLookup();R.labelsDirty=true;}
 R.updateUnits(t);R.updateCities(t,night);R.updateBattleFx(dt);R.updateParticles(dt);R.updateFx(dt);
 R.renderer.render(R.scene,R.camera);
 R.drawLabels();R.updateBanners();
};
