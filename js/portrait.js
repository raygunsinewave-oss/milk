'use strict';
// ======================= PROCEDURAL LEADER PORTRAITS (SVG) =======================
window.PORTRAIT_OPTS={
 skin:{n:'Skin tone',v:['#fbe3d0','#f4d0b5','#ecc19c','#e0ac82','#c98e62','#b07547','#8d5a34','#6e4426','#55331d','#3d2414']},
 face:{n:'Face shape',v:['Oval','Round','Square','Long','Heart','Diamond']},
 hair:{n:'Hair style',v:['Bald','Buzz cut','Short','Side part','Slicked back','Curly','Afro','Long straight','Bun','Ponytail','Braids','Mohawk','Wavy medium','Combover','Receding','Bob cut','Dreadlocks','Top knot']},
 hairColor:{n:'Hair colour',v:['#1a1410','#2e1f16','#4a3020','#6b4423','#8a5a2b','#b5822f','#d9b25f','#e8d39a','#a4372a','#c0c0c0','#e6e6e6','#3a4fa0','#9a3a8a']},
 facial:{n:'Facial hair',v:['None','Stubble','Moustache','Goatee','Full beard','Long beard','Chinstrap','Handlebar','Short boxed beard']},
 eyes:{n:'Eye colour',v:['#3b2414','#5a3a1e','#2f5f9a','#3c7a4a','#7a6a3a','#6a7a8a','#1a1a1a']},
 eyeShape:{n:'Eye shape',v:['Round','Almond','Narrow','Hooded','Wide']},
 brows:{n:'Eyebrows',v:['Thin','Medium','Thick','Arched','Bushy','Furrowed']},
 nose:{n:'Nose',v:['Small','Medium','Large','Aquiline','Broad','Button']},
 mouth:{n:'Expression',v:['Neutral','Smile','Stern','Smirk','Grin','Determined']},
 glasses:{n:'Eyewear',v:['None','Round glasses','Square glasses','Aviator sunglasses','Rimless','Monocle','Eyepatch']},
 head:{n:'Headwear',v:['None','Military peaked cap','Beret','Crown','Turban','Keffiyeh','Hijab','Kippah','Baseball cap','Combat helmet','Fez','Laurel wreath','Tiara','Ushanka','Cowboy hat','Pharaoh nemes','Medieval helm']},
 outfit:{n:'Outfit',v:['Business suit','Military dress uniform','Combat fatigues','Royal robes','Thobe','Kurta','Casual shirt','Toga','Plate armor','Mao suit','Turtleneck','Revolutionary jacket','Tuxedo','Sherwani']},
 outfitColor:{n:'Outfit colour',v:['#1c2433','#2a2a2a','#3a3f2a','#4a5a3a','#5a4a2a','#7a1a1a','#e8e8e8','#1a3a6a','#6a6a6a','#8a6a2a','#2a4a3a','#4a2a5a']},
 tie:{n:'Tie / accent',v:['#a01818','#1a3a8a','#c8a83a','#2a6a3a','#6a1a6a','#e8e8e8','#111111','#e07a2c']},
 medals:{n:'Medals',v:['None','Few','Many','Chest full']},
 sash:{n:'Sash',v:['None','Red','Blue','Green','Gold','Purple']},
 extra:{n:'Detail',v:['None','Scar','Freckles','Beauty mark','Earrings','Flag pin','Necklace','Wrinkles']},
 bg:{n:'Background',v:['Flag colours','Oval Office','Parliament','War room','Palace','Desert','Night city','Plain dark']},
};
function randomPortrait(seed,iso,female,age,gov,era){
 const r=U.seeded(seed||U.hash(String(Math.random())));const pick=a=>Math.floor(r()*a.length);
 const reg=REGION_OF(iso||'');
 const skinBy={en:[0,1,2,3,6,7],fr:[0,1,2,3],de:[0,1,2],ru:[0,1,2],zh:[1,2,3],ar:[2,3,4,5],es:[2,3,4,5],hi:[4,5,6],ja:[1,2,3],af:[6,7,8,9],tr:[2,3,4],fa:[2,3,4],ko:[1,2,3],pt:[2,3,4,5,6],sl:[0,1,2]}[reg]||[2,3,4];
 const skin=skinBy[Math.floor(r()*skinBy.length)];
 const darkHair=['zh','ja','ko','ar','hi','af','fa','tr','es'].includes(reg);
 let hairColor=darkHair?pick([0,1,2])%3:pick([0,1,2,3,4,5,6,7,8]);
 if(age>55&&r()<0.55)hairColor=9;if(age>70&&r()<0.6)hairColor=10;
 let hair=female?[7,8,9,12,15,10][pick([0,1,2,3,4,5])]:[1,2,3,4,13,14,0,5][pick([0,1,2,3,4,5,6,7])];
 if(reg==='af'&&!female&&r()<0.5)hair=[1,6,0][pick([0,1,2])];
 let facial=female?0:(['ar','fa'].includes(reg)?[4,5,8,2][pick([0,1,2,3])]:r()<0.55?0:pick([0,1,2,3,4,5,6,7,8]));
 let head=0,outfit=0;
 if(['JUNT'].includes(gov)){outfit=1;head=r()<0.6?1:0;}
 else if(['AMON'].includes(gov)&&era<9){outfit=3;head=r()<0.5?3:0;}
 else if(gov==='NSA'){outfit=2;head=['ar','fa'].includes(reg)?[4,5,0][pick([0,1,2])]:[0,2,9][pick([0,1,2])];}
 else if(gov==='THEO'){outfit=4;head=4;facial=5;}
 else if(['ar'].includes(reg)&&gov==='AMON'){outfit=4;head=5;}
 if(era!==undefined){if(era<=1){outfit=era===0?3:7;head=era===0&&r()<0.5?15:(r()<0.5?11:0);}else if(era<=3){outfit=r()<0.5?8:3;head=r()<0.4?3:(r()<0.3?16:0);}else if(era<=5&&outfit===0){outfit=r()<0.4?1:0;facial=female?0:(r()<0.7?pick([2,4,7,8]):facial);} }
 if(female&&head===0&&['ar','fa'].includes(reg)&&r()<0.4)head=6;
 return{skin,face:pick(PORTRAIT_OPTS.face.v),hair,hairColor,facial,eyes:darkHair?pick([0,1,6]):pick(PORTRAIT_OPTS.eyes.v),eyeShape:['zh','ja','ko'].includes(reg)?2:pick([0,1,3,4]),brows:pick(PORTRAIT_OPTS.brows.v),nose:pick(PORTRAIT_OPTS.nose.v),mouth:pick([0,1,2,3,5]),glasses:r()<0.2?pick([1,2,4]):0,head,outfit,outfitColor:outfit===1?pick([2,3,7,0]):pick([0,1,7,8]),tie:pick(PORTRAIT_OPTS.tie.v),medals:outfit===1?1+pick([0,1,2]):0,sash:outfit===3||outfit===1&&r()<0.3?1+pick([0,1,2,3,4]):0,extra:age>65?7:pick([0,0,0,2,3,5]),bg:outfit===1?3:pick([0,0,2,4,7]),female:!!female,age:age||50};
}
window.randomPortrait=randomPortrait;

function shade(hex,f){const [r,g,b]=U.hexToRgb(hex);return U.rgbToHex(r*f,g*f,b*f);}
function renderPortrait(p,flagColors,size){
 if(!p)return'';const O=PORTRAIT_OPTS;const sk=O.skin.v[p.skin]||O.skin.v[3];const skD=shade(sk,0.82),skL=shade(sk,1.06);const hc=O.hairColor.v[p.hairColor]||'#222';const hcD=shade(hc,0.7);
 const oc=O.outfitColor.v[p.outfitColor]||'#1c2433';const tie=O.tie.v[p.tie]||'#a01818';
 const fc=flagColors||['#2a3a5a','#4a5a7a','#1a2a4a'];
 const bgs=[`<defs><linearGradient id="bgf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${fc[0]}"/><stop offset="0.5" stop-color="${fc[1]||fc[0]}"/><stop offset="1" stop-color="${fc[2]||fc[0]}"/></linearGradient></defs><rect width="120" height="140" fill="url(#bgf)" opacity="0.85"/><rect width="120" height="140" fill="#000" opacity="0.25"/>`,
  `<rect width="120" height="140" fill="#e9dfc8"/><rect x="0" y="0" width="120" height="70" fill="#d8c9a6"/><rect x="10" y="10" width="30" height="55" fill="#bfa77a"/><rect x="80" y="10" width="30" height="55" fill="#bfa77a"/><rect x="45" y="20" width="30" height="40" fill="#6a8ab0" opacity=".5"/>`,
  `<rect width="120" height="140" fill="#3a2a22"/><g fill="#5a4030">${[10,30,50,70,90,110].map(x=>`<rect x="${x-4}" y="0" width="8" height="140"/>`).join('')}</g><rect y="100" width="120" height="40" fill="#2a1a12"/>`,
  `<rect width="120" height="140" fill="#1a2420"/><g stroke="#2a4a3a" stroke-width="1">${[20,40,60,80,100].map(v=>`<line x1="${v}" y1="0" x2="${v}" y2="140"/><line x1="0" y1="${v}" x2="120" y2="${v}"/>`).join('')}</g><circle cx="90" cy="30" r="14" fill="none" stroke="#3a8a5a"/>`,
  `<rect width="120" height="140" fill="#4a1a1a"/><rect x="5" y="5" width="110" height="130" fill="none" stroke="#c8a83a" stroke-width="3"/><path d="M0 0 L120 0 L120 30 Q60 50 0 30Z" fill="#6a2a2a"/>`,
  `<rect width="120" height="140" fill="#e8c890"/><rect y="90" width="120" height="50" fill="#d8a860"/><circle cx="95" cy="25" r="10" fill="#fff4c0"/>`,
  `<rect width="120" height="140" fill="#0a1228"/>${Array.from({length:14},(_,i)=>`<rect x="${i*9}" y="${60+((i*37)%40)}" width="7" height="80" fill="#1a2440"/><rect x="${i*9+2}" y="${70+((i*37)%40)}" width="2" height="2" fill="#ffd27a"/>`).join('')}`,
  `<rect width="120" height="140" fill="#1e232c"/>`][p.bg]||'';
 const faceW={Oval:26,Round:29,Square:28,Long:24,Heart:27,Diamond:25}[p.face]||26;const faceH={Oval:33,Round:30,Square:31,Long:37,Heart:32,Diamond:34}[p.face]||33;
 const cx=60,cy=60;
 // body / outfit
 let body='';const sh=`M10 140 Q14 104 40 98 L80 98 Q106 104 110 140Z`;
 switch(p.outfit){
  case 0:case 12:body=`<path d="${sh}" fill="${p.outfit===12?'#111':oc}"/><path d="M50 98 L60 122 L70 98Z" fill="#f4f4f4"/><path d="M57 102 L60 132 L63 102 L60 99Z" fill="${p.outfit===12?'#111':tie}"/><path d="M40 98 L58 128 L48 140 L30 140Z" fill="${shade(p.outfit===12?'#111':oc,1.25)}" opacity=".5"/><path d="M80 98 L62 128 L72 140 L90 140Z" fill="${shade(p.outfit===12?'#111':oc,1.25)}" opacity=".5"/>`;break;
  case 1:body=`<path d="${sh}" fill="${oc}"/><path d="M48 98 L60 112 L72 98Z" fill="${shade(oc,0.7)}"/><rect x="57" y="104" width="6" height="36" fill="${shade(oc,0.8)}"/><circle cx="60" cy="116" r="1.6" fill="#d8b84a"/><circle cx="60" cy="126" r="1.6" fill="#d8b84a"/><path d="M22 104 L38 100 L36 106Z" fill="#d8b84a"/><path d="M98 104 L82 100 L84 106Z" fill="#d8b84a"/>`;break;
  case 2:body=`<path d="${sh}" fill="#4a5a3a"/>${Array.from({length:18},(_,i)=>`<circle cx="${15+(i*23)%92}" cy="${104+(i*13)%34}" r="${3+(i%3)}" fill="${['#3a4a2a','#6a6a4a','#2a3a22'][i%3]}"/>`).join('')}<path d="M48 98 L60 110 L72 98Z" fill="#3a4a2a"/>`;break;
  case 3:body=`<path d="${sh}" fill="#6a1a2a"/><path d="M10 140 Q14 104 40 98 L44 140Z" fill="#f0f0f0"/><path d="M110 140 Q106 104 80 98 L76 140Z" fill="#f0f0f0"/>${Array.from({length:8},(_,i)=>`<circle cx="${14+i*3.5}" cy="${108+i*4}" r="1" fill="#222"/>`).join('')}<path d="M44 98 L60 106 L76 98" stroke="#d8b84a" stroke-width="3" fill="none"/>`;break;
  case 4:body=`<path d="${sh}" fill="#f2f2ee"/><path d="M56 98 L60 118 L64 98" stroke="#ddd" fill="none"/><path d="M10 140 Q16 110 36 100 L40 140Z" fill="#2a2a2a" opacity=".85"/><path d="M110 140 Q104 110 84 100 L80 140Z" fill="#2a2a2a" opacity=".85"/>`;break;
  case 5:case 13:body=`<path d="${sh}" fill="${p.outfit===13?'#c8a86a':oc}"/><path d="M52 98 L60 108 L68 98" fill="none" stroke="${shade(oc,1.5)}" stroke-width="2"/>${[110,118,126,134].map(y=>`<circle cx="60" cy="${y}" r="1.4" fill="#d8b84a"/>`).join('')}`;break;
  case 6:body=`<path d="${sh}" fill="${oc}"/><path d="M50 98 L60 112 L70 98Z" fill="${sk}"/><path d="M48 98 L60 114 L72 98" stroke="${shade(oc,1.4)}" fill="none" stroke-width="2"/>`;break;
  case 7:body=`<path d="${sh}" fill="#f2efe6"/><path d="M10 140 Q20 106 46 100 Q70 120 110 112 L110 140Z" fill="#e2dcc8"/><path d="M20 120 Q60 100 104 104" stroke="#7a1a2a" stroke-width="5" fill="none"/>`;break;
  case 8:body=`<path d="${sh}" fill="#8a8e96"/><path d="M30 104 Q60 92 90 104 L88 140 L32 140Z" fill="#a6aab2"/><path d="M60 100 L60 140" stroke="#6a6e76" stroke-width="2"/><circle cx="25" cy="110" r="10" fill="#7a7e86"/><circle cx="95" cy="110" r="10" fill="#7a7e86"/>`;break;
  case 9:body=`<path d="${sh}" fill="${p.outfitColor===6?'#c8c8b8':'#4a5040'}"/><path d="M48 98 L60 106 L72 98 L72 104 L60 112 L48 104Z" fill="${shade('#4a5040',0.8)}"/>${[112,120,128,136].map(y=>`<circle cx="60" cy="${y}" r="1.3" fill="#222"/>`).join('')}`;break;
  case 10:body=`<path d="${sh}" fill="#1a1a1a"/><path d="M46 92 Q60 102 74 92 L74 100 Q60 108 46 100Z" fill="#2a2a2a"/>`;break;
  case 11:body=`<path d="${sh}" fill="#3a3a2a"/><path d="M48 98 L60 108 L72 98" fill="#2a2a1a"/><rect x="22" y="112" width="14" height="10" fill="#2a2a1a"/><rect x="84" y="112" width="14" height="10" fill="#2a2a1a"/>`;break;
 }
 const medalRows=[0,1,2,4][p.medals]||0;let medals='';for(let rr=0;rr<medalRows;rr++)for(let i=0;i<5;i++)medals+=`<rect x="${70+i*5}" y="${108+rr*5}" width="4" height="3.4" fill="${['#c8302c','#2a5ab0','#d8b84a','#2a8a4a','#e8e8e8'][(i+rr)%5]}"/>`;
 const sashC=['','#b01818','#1a4ab0','#1a7a3a','#c8a83a','#6a2a8a'][p.sash]||'';const sash=sashC?`<path d="M34 100 L92 140 L80 140 L28 106Z" fill="${sashC}" opacity=".92"/>`:'';
 // neck
 const neck=`<path d="M50 84 L50 100 Q60 106 70 100 L70 84Z" fill="${skD}"/>`;
 // face
 let jaw;if(p.face==='Square')jaw=`M${cx-faceW} ${cy-6} Q${cx-faceW} ${cy+faceH-4} ${cx-10} ${cy+faceH} L${cx+10} ${cy+faceH} Q${cx+faceW} ${cy+faceH-4} ${cx+faceW} ${cy-6} Q${cx+faceW} ${cy-faceH} ${cx} ${cy-faceH} Q${cx-faceW} ${cy-faceH} ${cx-faceW} ${cy-6}Z`;
 else if(p.face==='Heart'||p.face==='Diamond')jaw=`M${cx-faceW} ${cy-8} Q${cx-faceW+2} ${cy+faceH-12} ${cx} ${cy+faceH} Q${cx+faceW-2} ${cy+faceH-12} ${cx+faceW} ${cy-8} Q${cx+faceW} ${cy-faceH} ${cx} ${cy-faceH} Q${cx-faceW} ${cy-faceH} ${cx-faceW} ${cy-8}Z`;
 else jaw=`M${cx-faceW} ${cy-4} Q${cx-faceW} ${cy+faceH-6} ${cx} ${cy+faceH} Q${cx+faceW} ${cy+faceH-6} ${cx+faceW} ${cy-4} Q${cx+faceW} ${cy-faceH} ${cx} ${cy-faceH} Q${cx-faceW} ${cy-faceH} ${cx-faceW} ${cy-4}Z`;
 const ears=`<ellipse cx="${cx-faceW-1}" cy="${cy+2}" rx="4" ry="7" fill="${skD}"/><ellipse cx="${cx+faceW+1}" cy="${cy+2}" rx="4" ry="7" fill="${skD}"/>`;
 const face=`${ears}<path d="${jaw}" fill="${sk}"/><path d="${jaw}" fill="url(#fshade)" />`;
 // eyes
 const ew={Round:4.2,Almond:4.6,Narrow:4.8,Hooded:4.4,Wide:5}[O.eyeShape.v[p.eyeShape]]||4.4,eh={Round:3.2,Almond:2.4,Narrow:1.5,Hooded:2,Wide:3}[O.eyeShape.v[p.eyeShape]]||2.4;
 const ec=typeof p.eyes==='number'?O.eyes.v[p.eyes]:p.eyes;
 const eye=(x)=>`<ellipse cx="${x}" cy="${cy-2}" rx="${ew}" ry="${eh}" fill="#fafafa"/><circle cx="${x}" cy="${cy-2}" r="${Math.min(eh,2.2)}" fill="${ec}"/><circle cx="${x}" cy="${cy-2}" r="${Math.min(eh,1)}" fill="#111"/>${O.eyeShape.v[p.eyeShape]==='Hooded'?`<path d="M${x-ew} ${cy-3} Q${x} ${cy-6} ${x+ew} ${cy-3}" stroke="${skD}" stroke-width="2" fill="none"/>`:''}`;
 const eyes=eye(cx-10)+eye(cx+10);
 const bw={Thin:1,Medium:1.8,Thick:2.8,Arched:1.8,Bushy:3.4,Furrowed:2.4}[p.brows]||1.8;const bc=p.hairColor>=9?shade(hc,0.85):hcD;
 const brow=(x,s)=>p.brows==='Arched'?`<path d="M${x-6} ${cy-7} Q${x} ${cy-12} ${x+6} ${cy-8}" stroke="${bc}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`:p.brows==='Furrowed'?`<path d="M${x-6*s} ${cy-9} L${x+6*s} ${cy-6}" stroke="${bc}" stroke-width="${bw}" stroke-linecap="round"/>`:`<path d="M${x-6} ${cy-8} Q${x} ${cy-10} ${x+6} ${cy-8}" stroke="${bc}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`;
 const brows=brow(cx-10,-1)+brow(cx+10,1);
 const nl={Small:5,Medium:7,Large:10,Aquiline:9,Broad:7,Button:4}[p.nose]||7;const nwid={Broad:5,Button:3}[p.nose]||3.5;
 const nose=p.nose==='Aquiline'?`<path d="M${cx} ${cy-2} Q${cx+3} ${cy+nl-3} ${cx+1} ${cy+nl} Q${cx-2} ${cy+nl+1} ${cx-3} ${cy+nl-1}" stroke="${skD}" stroke-width="1.6" fill="none"/>`:`<path d="M${cx-1} ${cy} L${cx-nwid} ${cy+nl} Q${cx} ${cy+nl+2} ${cx+nwid} ${cy+nl}" stroke="${skD}" stroke-width="1.5" fill="none"/>`;
 const my=cy+17;const mouth={Neutral:`<path d="M${cx-7} ${my} L${cx+7} ${my}" stroke="#8a4a3a" stroke-width="2" stroke-linecap="round"/>`,Smile:`<path d="M${cx-8} ${my-1} Q${cx} ${my+6} ${cx+8} ${my-1}" stroke="#8a4a3a" stroke-width="2" fill="none" stroke-linecap="round"/>`,Stern:`<path d="M${cx-7} ${my+1} Q${cx} ${my-2} ${cx+7} ${my+1}" stroke="#7a3a2a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,Smirk:`<path d="M${cx-7} ${my} Q${cx+2} ${my+2} ${cx+8} ${my-3}" stroke="#8a4a3a" stroke-width="2" fill="none" stroke-linecap="round"/>`,Grin:`<path d="M${cx-9} ${my-2} Q${cx} ${my+8} ${cx+9} ${my-2}Z" fill="#fff" stroke="#8a4a3a" stroke-width="1.5"/>`,Determined:`<path d="M${cx-7} ${my} L${cx+7} ${my}" stroke="#6a2a1a" stroke-width="2.6" stroke-linecap="round"/>`}[O.mouth.v[p.mouth]]||'';
 // wrinkles / extra
 let extra='';const ex=O.extra.v[p.extra];
 if(ex==='Wrinkles'||p.age>65)extra+=`<path d="M${cx-18} ${cy+4} Q${cx-16} ${cy+10} ${cx-12} ${cy+12}" stroke="${skD}" fill="none"/><path d="M${cx+18} ${cy+4} Q${cx+16} ${cy+10} ${cx+12} ${cy+12}" stroke="${skD}" fill="none"/><path d="M${cx-8} ${cy-16} L${cx+8} ${cy-16}" stroke="${skD}" opacity=".6"/>`;
 if(ex==='Scar')extra+=`<path d="M${cx+14} ${cy-12} L${cx+20} ${cy+6}" stroke="#a05a4a" stroke-width="1.5"/>`;
 if(ex==='Freckles')extra+=Array.from({length:10},(_,i)=>`<circle cx="${cx-14+(i*7)%28}" cy="${cy+4+(i*3)%6}" r=".8" fill="#a06a4a"/>`).join('');
 if(ex==='Beauty mark')extra+=`<circle cx="${cx+9}" cy="${cy+13}" r="1.1" fill="#3a2a1a"/>`;
 if(ex==='Earrings')extra+=`<circle cx="${cx-faceW-1}" cy="${cy+10}" r="2" fill="#d8b84a"/><circle cx="${cx+faceW+1}" cy="${cy+10}" r="2" fill="#d8b84a"/>`;
 if(ex==='Flag pin')extra+=`<rect x="38" y="110" width="7" height="5" fill="${fc[0]}" stroke="#d8b84a" stroke-width=".6"/>`;
 if(ex==='Necklace')extra+=`<path d="M48 98 Q60 112 72 98" stroke="#d8b84a" stroke-width="1.5" fill="none"/>`;
 if(p.female)extra+=`<path d="M${cx-6} ${my-1} Q${cx} ${my+2} ${cx+6} ${my-1}" stroke="#b0505a" stroke-width="2.2" fill="none" opacity=".7"/>`;
 // facial hair
 const fhc=p.hairColor>=9?hc:hcD;let fh='';
 switch(O.facial.v[p.facial]){
  case'Stubble':fh=`<path d="M${cx-faceW+3} ${cy+6} Q${cx} ${cy+faceH+4} ${cx+faceW-3} ${cy+6} Q${cx} ${cy+faceH-6} ${cx-faceW+3} ${cy+6}Z" fill="${fhc}" opacity=".25"/>`;break;
  case'Moustache':fh=`<path d="M${cx-9} ${my-3} Q${cx} ${my-8} ${cx+9} ${my-3} Q${cx} ${my-4} ${cx-9} ${my-3}Z" fill="${fhc}"/>`;break;
  case'Handlebar':fh=`<path d="M${cx-14} ${my-6} Q${cx-10} ${my} ${cx} ${my-5} Q${cx+10} ${my} ${cx+14} ${my-6} Q${cx+10} ${my-2} ${cx} ${my-7} Q${cx-10} ${my-2} ${cx-14} ${my-6}Z" fill="${fhc}"/>`;break;
  case'Goatee':fh=`<path d="M${cx-8} ${my-3} Q${cx} ${my-7} ${cx+8} ${my-3}" stroke="${fhc}" stroke-width="2.5" fill="none"/><path d="M${cx-5} ${my+3} Q${cx} ${my+12} ${cx+5} ${my+3}Z" fill="${fhc}"/>`;break;
  case'Full beard':fh=`<path d="M${cx-faceW+1} ${cy} Q${cx-faceW+2} ${cy+faceH+6} ${cx} ${cy+faceH+8} Q${cx+faceW-2} ${cy+faceH+6} ${cx+faceW-1} ${cy} Q${cx+faceW-8} ${cy+16} ${cx} ${my+2} Q${cx-faceW+8} ${cy+16} ${cx-faceW+1} ${cy}Z" fill="${fhc}"/><path d="M${cx-9} ${my-3} Q${cx} ${my-8} ${cx+9} ${my-3}" stroke="${fhc}" stroke-width="3" fill="none"/>`;break;
  case'Long beard':fh=`<path d="M${cx-faceW+1} ${cy} Q${cx-faceW} ${cy+faceH+22} ${cx} ${cy+faceH+30} Q${cx+faceW} ${cy+faceH+22} ${cx+faceW-1} ${cy} Q${cx+faceW-8} ${cy+16} ${cx} ${my+2} Q${cx-faceW+8} ${cy+16} ${cx-faceW+1} ${cy}Z" fill="${fhc}"/><path d="M${cx-9} ${my-3} Q${cx} ${my-8} ${cx+9} ${my-3}" stroke="${fhc}" stroke-width="3" fill="none"/>`;break;
  case'Chinstrap':fh=`<path d="M${cx-faceW+1} ${cy} Q${cx-faceW+2} ${cy+faceH+2} ${cx} ${cy+faceH+3} Q${cx+faceW-2} ${cy+faceH+2} ${cx+faceW-1} ${cy}" stroke="${fhc}" stroke-width="3.5" fill="none"/>`;break;
  case'Short boxed beard':fh=`<path d="M${cx-faceW+2} ${cy+2} Q${cx-faceW+3} ${cy+faceH+2} ${cx} ${cy+faceH+3} Q${cx+faceW-3} ${cy+faceH+2} ${cx+faceW-2} ${cy+2} Q${cx+faceW-8} ${cy+15} ${cx} ${my+1} Q${cx-faceW+8} ${cy+15} ${cx-faceW+2} ${cy+2}Z" fill="${fhc}" opacity=".85"/><path d="M${cx-9} ${my-3} Q${cx} ${my-7} ${cx+9} ${my-3}" stroke="${fhc}" stroke-width="2.5" fill="none"/>`;break;
 }
 // hair
 const top=cy-faceH;let hairB='',hairF='';const H=O.hair.v[p.hair];
 const cap=(ext=4)=>`M${cx-faceW-2} ${cy-2} Q${cx-faceW-4} ${top-ext} ${cx} ${top-ext-2} Q${cx+faceW+4} ${top-ext} ${cx+faceW+2} ${cy-2} Q${cx+faceW-2} ${top+8} ${cx} ${top+6} Q${cx-faceW+2} ${top+8} ${cx-faceW-2} ${cy-2}Z`;
 switch(H){
  case'Buzz cut':hairF=`<path d="${cap(1)}" fill="${hc}" opacity=".7"/>`;break;
  case'Short':hairF=`<path d="${cap(4)}" fill="${hc}"/>`;break;
  case'Side part':hairF=`<path d="${cap(5)}" fill="${hc}"/><path d="M${cx-8} ${top-5} Q${cx+10} ${top-2} ${cx+faceW} ${top+12}" stroke="${hcD}" stroke-width="2" fill="none"/>`;break;
  case'Slicked back':hairF=`<path d="${cap(6)}" fill="${hc}"/><path d="M${cx-14} ${top} Q${cx} ${top-10} ${cx+14} ${top}" stroke="${shade(hc,1.4)}" stroke-width="1.2" fill="none"/>`;break;
  case'Curly':hairF=Array.from({length:16},(_,i)=>`<circle cx="${cx-faceW+i*(faceW*2/15)}" cy="${top+2-Math.sin(i/15*Math.PI)*8}" r="6" fill="${hc}"/>`).join('');break;
  case'Afro':hairB=`<ellipse cx="${cx}" cy="${top+10}" rx="${faceW+14}" ry="${faceH-2}" fill="${hc}"/>`;break;
  case'Long straight':hairB=`<path d="M${cx-faceW-6} ${cy-10} Q${cx-faceW-8} ${cy+40} ${cx-faceW-4} ${cy+46} L${cx+faceW+4} ${cy+46} Q${cx+faceW+8} ${cy+40} ${cx+faceW+6} ${cy-10}Z" fill="${hc}"/>`;hairF=`<path d="${cap(6)}" fill="${hc}"/>`;break;
  case'Bun':hairB=`<circle cx="${cx}" cy="${top-6}" r="9" fill="${hc}"/>`;hairF=`<path d="${cap(4)}" fill="${hc}"/>`;break;
  case'Ponytail':hairB=`<path d="M${cx+faceW-4} ${top+6} Q${cx+faceW+14} ${cy+10} ${cx+faceW+6} ${cy+30}" stroke="${hc}" stroke-width="8" fill="none" stroke-linecap="round"/>`;hairF=`<path d="${cap(5)}" fill="${hc}"/>`;break;
  case'Braids':hairB=`<path d="M${cx-faceW-4} ${cy-6} L${cx-faceW-6} ${cy+40}" stroke="${hc}" stroke-width="7" stroke-dasharray="4 2"/><path d="M${cx+faceW+4} ${cy-6} L${cx+faceW+6} ${cy+40}" stroke="${hc}" stroke-width="7" stroke-dasharray="4 2"/>`;hairF=`<path d="${cap(4)}" fill="${hc}"/>`;break;
  case'Mohawk':hairF=`<path d="M${cx-4} ${top+4} L${cx-5} ${top-14} L${cx+5} ${top-14} L${cx+4} ${top+4}Z" fill="${hc}"/>`;break;
  case'Wavy medium':hairB=`<path d="M${cx-faceW-6} ${cy-8} Q${cx-faceW-10} ${cy+16} ${cx-faceW} ${cy+20} L${cx+faceW} ${cy+20} Q${cx+faceW+10} ${cy+16} ${cx+faceW+6} ${cy-8}Z" fill="${hc}"/>`;hairF=`<path d="${cap(7)}" fill="${hc}"/>`;break;
  case'Combover':hairF=`<path d="M${cx-faceW-2} ${cy-6} Q${cx-faceW} ${top-6} ${cx+4} ${top-8} Q${cx+faceW+8} ${top-4} ${cx+faceW+3} ${cy-8} Q${cx+faceW-6} ${top+4} ${cx-faceW-2} ${cy-6}Z" fill="${hc}"/>`;break;
  case'Receding':hairF=`<path d="M${cx-faceW-2} ${cy-2} Q${cx-faceW-3} ${top+4} ${cx-faceW+8} ${top+2} L${cx-faceW+6} ${cy-14}Z" fill="${hc}"/><path d="M${cx+faceW+2} ${cy-2} Q${cx+faceW+3} ${top+4} ${cx+faceW-8} ${top+2} L${cx+faceW-6} ${cy-14}Z" fill="${hc}"/>`;break;
  case'Bob cut':hairB=`<path d="M${cx-faceW-6} ${cy-10} L${cx-faceW-5} ${cy+16} L${cx+faceW+5} ${cy+16} L${cx+faceW+6} ${cy-10}Z" fill="${hc}"/>`;hairF=`<path d="${cap(6)}" fill="${hc}"/><path d="M${cx-faceW} ${top+12} L${cx+faceW} ${top+12} L${cx+faceW} ${top+4} L${cx-faceW} ${top+4}Z" fill="${hc}"/>`;break;
  case'Dreadlocks':hairB=Array.from({length:9},(_,i)=>`<path d="M${cx-faceW-4+i*((faceW*2+8)/8)} ${top+4} L${cx-faceW-6+i*((faceW*2+8)/8)} ${cy+36}" stroke="${hc}" stroke-width="5" stroke-linecap="round"/>`).join('');hairF=`<path d="${cap(5)}" fill="${hc}"/>`;break;
  case'Top knot':hairB=`<circle cx="${cx}" cy="${top-8}" r="6" fill="${hc}"/>`;hairF=`<path d="${cap(3)}" fill="${hc}"/>`;break;
 }
 // headwear
 let hw='';const HD=O.head.v[p.head];
 switch(HD){
  case'Military peaked cap':hw=`<path d="M${cx-faceW-6} ${top+8} Q${cx} ${top-22} ${cx+faceW+6} ${top+8}Z" fill="${oc}"/><rect x="${cx-faceW-4}" y="${top+4}" width="${faceW*2+8}" height="6" fill="${shade(oc,0.6)}"/><path d="M${cx-faceW-2} ${top+10} Q${cx} ${top+18} ${cx+faceW+2} ${top+10}Z" fill="#111"/><circle cx="${cx}" cy="${top-2}" r="4" fill="#d8b84a"/>`;break;
  case'Beret':hw=`<ellipse cx="${cx-4}" cy="${top}" rx="${faceW+6}" ry="9" fill="${['#7a1a1a','#2a4a2a','#1a1a3a'][p.skin%3]}"/>`;break;
  case'Crown':hw=`<path d="M${cx-faceW+2} ${top+4} L${cx-faceW+2} ${top-14} L${cx-faceW/2} ${top-4} L${cx} ${top-18} L${cx+faceW/2} ${top-4} L${cx+faceW-2} ${top-14} L${cx+faceW-2} ${top+4}Z" fill="#d8b84a" stroke="#8a6a1a"/><circle cx="${cx}" cy="${top-2}" r="2.5" fill="#c8302c"/><circle cx="${cx-12}" cy="${top}" r="2" fill="#2a5ab0"/><circle cx="${cx+12}" cy="${top}" r="2" fill="#2a8a4a"/>`;break;
  case'Turban':hw=`<ellipse cx="${cx}" cy="${top}" rx="${faceW+6}" ry="14" fill="${p.outfit===4?'#1a1a1a':'#f0f0ea'}"/><path d="M${cx-faceW} ${top+4} Q${cx} ${top-10} ${cx+faceW} ${top+2}" stroke="${p.outfit===4?'#333':'#ddd'}" stroke-width="2" fill="none"/>`;break;
  case'Keffiyeh':hw=`<path d="M${cx-faceW-8} ${cy+30} Q${cx-faceW-10} ${top-14} ${cx} ${top-12} Q${cx+faceW+10} ${top-14} ${cx+faceW+8} ${cy+30} L${cx+faceW+2} ${cy+30} Q${cx+faceW+4} ${top} ${cx} ${top-2} Q${cx-faceW-4} ${top} ${cx-faceW-2} ${cy+30}Z" fill="#f4f4f4"/><ellipse cx="${cx}" cy="${top-6}" rx="${faceW+4}" ry="4" fill="#111"/>`;break;
  case'Hijab':hw=`<path d="M${cx-faceW-6} ${cy+40} Q${cx-faceW-10} ${top-12} ${cx} ${top-10} Q${cx+faceW+10} ${top-12} ${cx+faceW+6} ${cy+40} L${cx+faceW-1} ${cy+20} Q${cx+faceW+2} ${top+2} ${cx} ${top} Q${cx-faceW-2} ${top+2} ${cx-faceW+1} ${cy+20}Z" fill="${['#2a3a5a','#5a2a3a','#2a2a2a','#3a5a4a'][p.tie%4]}"/>`;break;
  case'Kippah':hw=`<ellipse cx="${cx+4}" cy="${top-1}" rx="9" ry="4" fill="#1a2a5a"/>`;break;
  case'Baseball cap':hw=`<path d="M${cx-faceW-3} ${top+6} Q${cx} ${top-18} ${cx+faceW+3} ${top+6}Z" fill="#b01818"/><path d="M${cx-faceW} ${top+6} Q${cx-faceW-16} ${top+10} ${cx-faceW-18} ${top+12} L${cx} ${top+8}Z" fill="#901010"/>`;break;
  case'Combat helmet':hw=`<path d="M${cx-faceW-6} ${top+10} Q${cx} ${top-24} ${cx+faceW+6} ${top+10}Z" fill="#4a5a3a"/>`;break;
  case'Fez':hw=`<path d="M${cx-12} ${top+4} L${cx-9} ${top-14} L${cx+9} ${top-14} L${cx+12} ${top+4}Z" fill="#a01818"/><path d="M${cx+8} ${top-13} Q${cx+16} ${top-4} ${cx+14} ${top+4}" stroke="#111" fill="none"/>`;break;
  case'Laurel wreath':hw=Array.from({length:10},(_,i)=>`<ellipse cx="${cx-faceW+i*(faceW*2/9)}" cy="${top+2-Math.sin(i/9*Math.PI)*6}" rx="4" ry="2" fill="#5a8a3a" transform="rotate(${-40+i*9} ${cx-faceW+i*(faceW*2/9)} ${top})"/>`).join('');break;
  case'Tiara':hw=`<path d="M${cx-16} ${top+2} Q${cx} ${top-12} ${cx+16} ${top+2}" stroke="#e8e8f0" stroke-width="3" fill="none"/><circle cx="${cx}" cy="${top-6}" r="2.5" fill="#6ab0ff"/>`;break;
  case'Ushanka':hw=`<path d="M${cx-faceW-6} ${cy+4} Q${cx-faceW-8} ${top-16} ${cx} ${top-16} Q${cx+faceW+8} ${top-16} ${cx+faceW+6} ${cy+4} L${cx+faceW} ${cy+4} L${cx+faceW} ${top+6} L${cx-faceW} ${top+6} L${cx-faceW} ${cy+4}Z" fill="#5a4a3a"/><circle cx="${cx}" cy="${top-4}" r="3" fill="#c8302c"/>`;break;
  case'Cowboy hat':hw=`<ellipse cx="${cx}" cy="${top+6}" rx="${faceW+18}" ry="5" fill="#7a5a3a"/><path d="M${cx-faceW+2} ${top+6} Q${cx-faceW} ${top-16} ${cx} ${top-14} Q${cx+faceW} ${top-16} ${cx+faceW-2} ${top+6}Z" fill="#8a6a4a"/>`;break;
  case'Pharaoh nemes':hw=`<path d="M${cx-faceW-8} ${cy+36} L${cx-faceW-4} ${top-6} Q${cx} ${top-16} ${cx+faceW+4} ${top-6} L${cx+faceW+8} ${cy+36} L${cx+faceW} ${cy+20} L${cx+faceW} ${top+6} L${cx-faceW} ${top+6} L${cx-faceW} ${cy+20}Z" fill="#d8b84a"/>${[0,1,2,3,4,5].map(i=>`<path d="M${cx-faceW-6+i} ${top+i*8} L${cx-faceW+2} ${top+i*8}" stroke="#1a3a8a" stroke-width="3"/><path d="M${cx+faceW+6-i} ${top+i*8} L${cx+faceW-2} ${top+i*8}" stroke="#1a3a8a" stroke-width="3"/>`).join('')}<path d="M${cx-3} ${top-4} Q${cx} ${top-12} ${cx+3} ${top-4}" fill="#c8302c"/>`;break;
  case'Medieval helm':hw=`<path d="M${cx-faceW-4} ${cy-6} Q${cx-faceW-4} ${top-18} ${cx} ${top-20} Q${cx+faceW+4} ${top-18} ${cx+faceW+4} ${cy-6} L${cx+faceW} ${cy-4} L${cx-faceW} ${cy-4}Z" fill="#9a9ea6"/><rect x="${cx-2}" y="${top-8}" width="4" height="${faceH+4}" fill="#8a8e96"/>`;break;
 }
 // glasses
 let gl='';const GL=O.glasses.v[p.glasses];
 if(GL==='Round glasses')gl=`<circle cx="${cx-10}" cy="${cy-2}" r="6.5" fill="none" stroke="#222" stroke-width="1.5"/><circle cx="${cx+10}" cy="${cy-2}" r="6.5" fill="none" stroke="#222" stroke-width="1.5"/><path d="M${cx-3.5} ${cy-2} L${cx+3.5} ${cy-2}" stroke="#222" stroke-width="1.5"/>`;
 if(GL==='Square glasses')gl=`<rect x="${cx-17}" y="${cy-7}" width="13" height="10" rx="2" fill="none" stroke="#222" stroke-width="1.6"/><rect x="${cx+4}" y="${cy-7}" width="13" height="10" rx="2" fill="none" stroke="#222" stroke-width="1.6"/><path d="M${cx-4} ${cy-3} L${cx+4} ${cy-3}" stroke="#222" stroke-width="1.5"/>`;
 if(GL==='Aviator sunglasses')gl=`<path d="M${cx-18} ${cy-7} L${cx-3} ${cy-7} Q${cx-3} ${cy+6} ${cx-11} ${cy+5} Q${cx-18} ${cy+3} ${cx-18} ${cy-7}Z" fill="#1a1a1a" opacity=".92"/><path d="M${cx+18} ${cy-7} L${cx+3} ${cy-7} Q${cx+3} ${cy+6} ${cx+11} ${cy+5} Q${cx+18} ${cy+3} ${cx+18} ${cy-7}Z" fill="#1a1a1a" opacity=".92"/><path d="M${cx-3} ${cy-6} L${cx+3} ${cy-6}" stroke="#c8a83a" stroke-width="1.4"/>`;
 if(GL==='Rimless')gl=`<rect x="${cx-16}" y="${cy-6}" width="12" height="8" rx="3" fill="#cfe4ff" opacity=".25" stroke="#aaa" stroke-width=".6"/><rect x="${cx+4}" y="${cy-6}" width="12" height="8" rx="3" fill="#cfe4ff" opacity=".25" stroke="#aaa" stroke-width=".6"/>`;
 if(GL==='Monocle')gl=`<circle cx="${cx+10}" cy="${cy-2}" r="6.5" fill="#cfe4ff" opacity=".2" stroke="#c8a83a" stroke-width="1.4"/><path d="M${cx+16} ${cy+2} Q${cx+22} ${cy+20} ${cx+18} ${cy+34}" stroke="#c8a83a" fill="none" stroke-width=".8"/>`;
 if(GL==='Eyepatch')gl=`<ellipse cx="${cx-10}" cy="${cy-2}" rx="7" ry="6" fill="#111"/><path d="M${cx-faceW} ${cy-12} L${cx+faceW} ${cy-14}" stroke="#111" stroke-width="1.5"/>`;
 const sz=size||120;const uid='pq'+(renderPortrait.n=(renderPortrait.n||0)+1);
 return `<svg viewBox="0 0 120 140" width="${sz}" height="${sz*140/120}" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="fshade" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#fff" stop-opacity="0.12"/><stop offset="1" stop-color="#000" stop-opacity="0.22"/></radialGradient></defs>${bgs}${hairB}${body}${sash}${medals}${neck}${face}${extra}${eyes}${brows}${nose}${fh}${mouth}${hairF}${gl}${hw}</svg>`.replace(/bgf/g,uid+'b').replace(/fshade/g,uid+'f');
}
window.renderPortrait=renderPortrait;
