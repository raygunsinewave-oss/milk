'use strict';
// ======================= AUDIO: synthesized public-domain classical score + SFX + your own music =======================
const AUDIO={vol:0.55,sfxVol:0.6,enabled:true,mode:'classical',track:null,custom:[],customIdx:0};window.AUDIO=AUDIO;
const NOTE=n=>{if(n==='R')return 0;const m=n.match(/^([A-G])(#|b)?(-?\d)$/);if(!m)return 0;const s={C:-9,D:-7,E:-5,F:-4,G:-2,A:0,B:2}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+(+m[3]-4)*12;return 440*Math.pow(2,s/12);};
const CH={C:['C3','E3','G3'],Cm:['C3','Eb3','G3'],D:['D3','F#3','A3'],Dm:['D3','F3','A3'],E:['E3','G#3','B3'],Em:['E3','G3','B3'],F:['F3','A3','C4'],G:['G2','B2','D3'],Gm:['G2','Bb2','D3'],A:['A2','C#3','E3'],Am:['A2','C3','E3'],A7:['A2','C#3','G3'],B:['B2','D#3','F#3'],Bm:['B2','D3','F#3'],Bb:['Bb2','D3','F3'],Bbm:['Bb2','Db3','F3'],Gb:['Gb2','Bb2','Db3'],Eb:['Eb3','G3','Bb3'],Ab:['Ab2','C3','Eb3'],F7:['F2','A2','Eb3'],Db:['Db3','F3','Ab3'],'F#':['F#2','A#2','C#3'],'C#':['C#3','F3','G#3'],Fm:['F2','Ab2','C3'],E7:['E2','G#2','D3']};
// melody: "note:beats note:beats ..."  chords: [chord, beats] list
const PM=s=>s.trim().split(/\s+/).map(t=>{const [n,b]=t.split(':');return[n,+b||1];});
AUDIO.PIECES=[
 {id:'ode',title:'Ode to Joy — L. van Beethoven (Symphony No. 9, 1824)',mood:'peace',bpm:104,inst:'strings',bass:'brass',
  mel:PM('F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 F#4:1.5 E4:0.5 E4:2 F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 E4:1.5 D4:0.5 D4:2 E4 E4 F#4 D4 E4 F#4:0.5 G4:0.5 F#4 D4 E4 F#4:0.5 G4:0.5 F#4 E4 D4 E4 A3:2 F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 E4:1.5 D4:0.5 D4:2'),
  ch:[['D',4],['A',4],['D',4],['A',2],['D',2],['D',4],['A',4],['D',4],['A',2],['D',2],['A',4],['D',2],['A',2],['D',2],['A',2],['D',2],['A',2],['D',4],['A',4],['D',4],['A',2],['D',2]]},
 {id:'canon',title:'Canon in D — J. Pachelbel (c. 1680)',mood:'peace',bpm:66,inst:'strings',bass:'strings',
  mel:PM('F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5:2 C#5:2 B4:2 A4:2 G4:2 F#4:2 G4:2 E4:2 D4:0.5 F#4:0.5 A4:0.5 G4:0.5 F#4:0.5 D4:0.5 F#4:0.5 E4:0.5 D4:0.5 B3:0.5 D4:0.5 A4:0.5 G4:0.5 B4:0.5 A4:0.5 G4:0.5 F#4:0.5 D4:0.5 E4:0.5 C#5:0.5 D5:0.5 F#5:0.5 A5:0.5 A4:0.5 B4:0.5 G4:0.5 A4:0.5 F#4:0.5 D4:0.5 D5:1.5 C#5:0.5 D5:0.5 C#5:0.5 D5:0.5 D4:0.5 C#4:0.5 A4:0.5 E4:0.5 F#4:0.5 D4:0.5 D5:0.5 C#5:0.5 B4:0.5 C#5:0.5 F#5:0.5 A5:0.5 B5:0.5 G5:0.5 F#5:0.5 E5:0.5 G5:0.5 F#5:0.5 E5:0.5'),
  ch:[['D',2],['A',2],['Bm',2],['F#',2],['G',2],['D',2],['G',2],['A',2]],loopCh:true},
 {id:'nacht',title:'Eine kleine Nachtmusik — W. A. Mozart (1787)',mood:'peace',bpm:132,inst:'strings',bass:'strings',
  mel:PM('G4:1 R:0.5 D4:0.5 G4:1 R:0.5 D4:0.5 G4:0.5 D4:0.5 G4:0.5 B4:0.5 D5:2 C5:1 R:0.5 A4:0.5 C5:1 R:0.5 A4:0.5 C5:0.5 A4:0.5 F#4:0.5 A4:0.5 D4:2 G4:2 G4:1.5 B4:0.5 A4:0.5 G4:0.5 G4:0.5 F#4:0.5 F#4:2 A4:1.5 C5:0.5 F#4:0.5 A4:0.5 G4:0.5 B4:0.5 G4:2'),
  ch:[['G',4],['G',2],['G',2],['D',4],['D',2],['D',2],['G',2],['C',2],['D',4],['D',2],['D',2],['G',4]]},
 {id:'elise',title:'Für Elise — L. van Beethoven (1810)',mood:'peace',bpm:76,inst:'piano',bass:'piano',
  mel:PM('E5:0.5 D#5:0.5 E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4:1.5 C4:0.5 E4:0.5 A4:0.5 B4:1.5 E4:0.5 G#4:0.5 B4:0.5 C5:1.5 E4:0.5 E5:0.5 D#5:0.5 E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4:1.5 C4:0.5 E4:0.5 A4:0.5 B4:1.5 E4:0.5 C5:0.5 B4:0.5 A4:2'),
  ch:[['R',3],['Am',1.5],['E',1.5],['Am',1.5],['R',3],['Am',1.5],['E',1.5],['Am',2]]},
 {id:'kaiser',title:'Kaiserhymne "Gott erhalte" — J. Haydn (1797)',mood:'peace',bpm:76,inst:'brass',bass:'brass',
  mel:PM('G4:1.5 A4:0.5 B4:1 A4:1 C5:1 B4:1 A4:0.5 F#4:0.5 G4:1 E5:1.5 D5:0.5 C5:1 B4:1 A4:1 B4:0.5 G4:0.5 D5:2 G4:1.5 A4:0.5 B4:1 A4:1 C5:1 B4:1 A4:0.5 F#4:0.5 G4:1 E5:1.5 D5:0.5 C5:1 B4:1 A4:1 B4:0.5 G4:0.5 D5:2 A4:1 B4:1 A4:1 F#4:0.5 D4:0.5 C5:1 B4:1 A4:1 F#4:0.5 D4:0.5 D5:1 C5:1 B4:1.5 B4:0.5 C#5:1 C#5:0.5 D5:0.5 D5:2 G5:1.5 F#5:0.5 F#5:0.5 E5:0.5 D5:1 E5:1.5 D5:0.5 D5:0.5 C5:0.5 B4:1 A4:1.5 B4:0.5 C5:0.5 D5:0.5 E5:0.5 C5:0.5 B4:1 A4:1 G4:2'),
  ch:[['G',2],['D',2],['G',2],['D',2],['C',2],['G',2],['D',4],['G',2],['D',2],['G',2],['D',2],['C',2],['G',2],['D',4],['D',4],['D',4],['G',2],['A',2],['D',4],['G',4],['C',2],['G',2],['D',2],['C',2],['G',2],['D',2],['G',2]]},
 {id:'hall',title:'In the Hall of the Mountain King — E. Grieg (1875)',mood:'war',bpm:150,inst:'pizz',bass:'brass',accel:true,
  mel:PM('B3:0.5 C#4:0.5 D4:0.5 E4:0.5 F#4:0.5 D4:0.5 F#4:1 F4:0.5 C#4:0.5 F4:1 E4:0.5 C4:0.5 E4:1 B3:0.5 C#4:0.5 D4:0.5 E4:0.5 F#4:0.5 D4:0.5 F#4:0.5 B4:0.5 A4:0.5 F#4:0.5 D4:0.5 F#4:0.5 A4:2 B3:0.5 C#4:0.5 D4:0.5 E4:0.5 F#4:0.5 D4:0.5 F#4:1 F4:0.5 C#4:0.5 F4:1 E4:0.5 C4:0.5 E4:1 B3:0.5 C#4:0.5 D4:0.5 E4:0.5 F#4:0.5 D4:0.5 F#4:0.5 B4:0.5 A4:0.5 F#4:0.5 D4:0.5 F#4:0.5 B4:2'),
  ch:[['Bm',4],['F#',2],['F#',2],['Bm',4],['F#',4],['Bm',4],['F#',2],['F#',2],['Bm',4],['Bm',4]],drums:true},
 {id:'mars',title:'Mars, the Bringer of War — G. Holst (The Planets, 1914-17)',mood:'war',bpm:170,inst:'brass',bass:'col',meter:5,
  mel:PM('R:5 R:5 G4:5 R:5 G4:3 D5:2 Db5:5 G4:2.5 Ab4:2.5 Ab4:5 G4:5 R:5 C5:3 B4:2 Bb4:5 G4:2.5 F4:2.5 G4:5'),
  ch:[['G',5],['G',5],['G',5],['G',5],['Ab',5],['G',5],['Db',5],['G',5],['G',5],['Gm',5],['G',5],['G',5]],ostinato:'G2',drums:true},
 {id:'toccata',title:'Toccata in D minor — attrib. J. S. Bach (BWV 565)',mood:'war',bpm:70,inst:'organ',bass:'organ',
  mel:PM('A4:0.25 G4:0.25 A4:2 G4:0.25 F4:0.25 E4:0.25 D4:0.25 C#4:1 D4:2.5 R:1 A3:0.25 G3:0.25 A3:2 E3:0.5 F3:0.5 C#3:0.5 D3:2.5 R:1 A2:0.25 G2:0.25 A2:2 G2:0.25 F2:0.25 E2:0.25 D2:0.25 C#2:1 D2:3'),
  ch:[['Dm',6],['A7',4],['Dm',6],['Dm',4]]},
 {id:'funeral',title:'Funeral March — F. Chopin (Sonata No. 2, 1839)',mood:'grim',bpm:52,inst:'strings',bass:'piano',
  mel:PM('Bb3:1 Bb3:0.75 Bb3:0.25 Bb3:2 Db4:1 C4:0.75 C4:0.25 Bb3:1 Bb3:0.75 A3:0.25 Bb3:2 Bb3:1 Bb3:0.75 Bb3:0.25 Bb3:2 Db4:1 C4:0.75 C4:0.25 Bb3:1 Bb3:0.75 A3:0.25 Bb3:2'),
  ch:[['Bbm',2],['Gb',2],['Bbm',2],['Gb',2],['Bbm',4],['Bbm',2],['Gb',2],['Bbm',2],['Gb',2],['Bbm',4]]},
 {id:'ambient',title:'Situation Room (ambient, original)',mood:'peace',gen:true},
];

AUDIO.init=function(){if(AUDIO.ctx)return;const C=new (window.AudioContext||window.webkitAudioContext)();AUDIO.ctx=C;
 AUDIO.master=C.createGain();AUDIO.master.gain.value=AUDIO.vol;const comp=C.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;AUDIO.master.connect(comp);comp.connect(C.destination);
 // reverb
 const len=C.sampleRate*2.6,ir=C.createBuffer(2,len,C.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
 const rev=C.createConvolver();rev.buffer=ir;AUDIO.rev=C.createGain();AUDIO.rev.gain.value=0.32;AUDIO.rev.connect(rev);rev.connect(AUDIO.master);
 AUDIO.music=C.createGain();AUDIO.music.gain.value=0.5;AUDIO.music.connect(AUDIO.master);AUDIO.music.connect(AUDIO.rev);
 AUDIO.fx=C.createGain();AUDIO.fx.gain.value=AUDIO.sfxVol;AUDIO.fx.connect(AUDIO.master);
 AUDIO.noise=C.createBuffer(1,C.sampleRate,C.sampleRate);const nd=AUDIO.noise.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 setInterval(AUDIO.scheduler,90);
};
AUDIO.setVol=function(v){AUDIO.vol=v;if(AUDIO.master)AUDIO.master.gain.value=v;if(AUDIO.el)AUDIO.el.volume=v;};
AUDIO.setSfx=function(v){AUDIO.sfxVol=v;if(AUDIO.fx)AUDIO.fx.gain.value=v;};

function voice(inst,f,t,dur,vel,dest){const C=AUDIO.ctx;if(!f)return;dest=dest||AUDIO.music;const g=C.createGain();g.connect(dest);const v=vel||0.2;
 const env=(a,d,s,r)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.linearRampToValueAtTime(v*s,t+a+d);g.gain.setValueAtTime(v*s,t+Math.max(a+d,dur));g.gain.linearRampToValueAtTime(0,t+Math.max(a+d,dur)+r);return t+Math.max(a+d,dur)+r+0.05;};
 const osc=(type,fr,det)=>{const o=C.createOscillator();o.type=type;o.frequency.value=fr;if(det)o.detune.value=det;return o;};
 let end,nodes=[];
 if(inst==='strings'){const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;lp.connect(g);for(const d of[-7,0,7]){const o=osc('sawtooth',f,d);o.connect(lp);nodes.push(o);}g.gain.value=0;end=env(0.09,0.1,0.8,0.35);}
 else if(inst==='brass'){const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(600,t);lp.frequency.linearRampToValueAtTime(2200,t+0.06);lp.frequency.linearRampToValueAtTime(1400,t+0.3);lp.connect(g);for(const d of[-4,4]){const o=osc('sawtooth',f,d);o.connect(lp);nodes.push(o);}end=env(0.04,0.15,0.7,0.2);}
 else if(inst==='piano'){const o=osc('triangle',f);const o2=osc('sine',f*2);const g2=C.createGain();g2.gain.value=0.3;o2.connect(g2);g2.connect(g);o.connect(g);nodes.push(o,o2);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+0.005);g.gain.exponentialRampToValueAtTime(0.001,t+Math.max(0.6,dur*1.6));end=t+Math.max(0.6,dur*1.6)+0.05;}
 else if(inst==='pizz'){const o=osc('triangle',f);const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;o.connect(lp);lp.connect(g);nodes.push(o);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*1.3,t+0.004);g.gain.exponentialRampToValueAtTime(0.001,t+0.35);end=t+0.4;}
 else if(inst==='organ'){for(const [m,a] of[[1,1],[2,0.5],[4,0.25],[0.5,0.6]]){const o=osc('sine',f*m);const gg=C.createGain();gg.gain.value=a;o.connect(gg);gg.connect(g);nodes.push(o);}end=env(0.03,0.05,0.9,0.25);}
 else if(inst==='col'){const o=osc('square',f);const lp=C.createBiquadFilter();lp.type='bandpass';lp.frequency.value=f*3;lp.Q.value=2;o.connect(lp);lp.connect(g);nodes.push(o);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+0.003);g.gain.exponentialRampToValueAtTime(0.001,t+0.12);end=t+0.15;}
 else if(inst==='pad'){const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.connect(g);for(const d of[-10,0,10]){const o=osc('sawtooth',f,d);o.connect(lp);nodes.push(o);}end=env(1.5,0.5,0.8,2.5);}
 for(const o of nodes){o.start(t);o.stop(end);}
}
function drum(kind,t,vel){const C=AUDIO.ctx;const g=C.createGain();g.connect(AUDIO.music);
 if(kind==='timp'){const o=C.createOscillator();o.type='sine';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(55,t+0.4);o.connect(g);g.gain.setValueAtTime(vel||0.5,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.9);o.start(t);o.stop(t+1);}
 else{const s=C.createBufferSource();s.buffer=AUDIO.noise;const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=kind==='snare'?1800:400;s.connect(bp);bp.connect(g);g.gain.setValueAtTime(vel||0.25,t);g.gain.exponentialRampToValueAtTime(0.001,t+(kind==='snare'?0.18:0.5));s.start(t);s.stop(t+0.6);}}

// sequencer
AUDIO.play=function(piece){AUDIO.init();if(AUDIO.ctx.state==='suspended')AUDIO.ctx.resume();AUDIO.stopCustom();AUDIO.track={p:piece,t0:AUDIO.ctx.currentTime+0.2,mi:0,mt:0,ci:0,ct:0,dt:0,loops:0};if(window.UI)UI.nowPlaying(piece.title);};
AUDIO.scheduler=function(){const C=AUDIO.ctx;if(!C||!AUDIO.track||AUDIO.mode!=='classical')return;const tr=AUDIO.track;const p=tr.p;const ahead=C.currentTime+0.5;
 if(p.gen){if(!tr.next||tr.next<ahead){const t=tr.next||C.currentTime+0.1;const roots=['D3','A2','B2','G2','E3','F#2'];const r=NOTE(U.pick(roots));for(const m of[1,1.5,2,2.52])voice('pad',r*m,t,5,0.05);if(Math.random()<0.6)voice('piano',r*U.pick([4,4.5,5,6,3]),t+1+Math.random()*2,1,0.08);tr.next=t+6;tr.loops++;if(tr.loops>16)AUDIO.nextTrack();}return;}
 let spb=60/(p.bpm*(p.accel?(1+tr.loops*0.12):1));
 // melody
 while(true){const n=p.mel[tr.mi];if(!n)break;const t=tr.t0+tr.mt*spb;if(t>ahead)break;voice(p.inst,NOTE(n[0]),t,n[1]*spb*0.95,p.inst==='brass'?0.13:p.inst==='organ'?0.09:0.16);tr.mt+=n[1];tr.mi++;}
 // chords & bass
 while(true){const c=p.ch[tr.ci%p.ch.length];const t=tr.t0+tr.ct*spb;if(t>ahead)break;if(!p.loopCh&&tr.ci>=p.ch.length&&tr.mi>=p.mel.length)break;
  if(c[0]!=='R'){const notes=(CH[c[0]]||[]);notes.forEach((nn,i)=>voice(p.bass==='brass'?'strings':p.bass,NOTE(nn)*(i===0?0.5:1),t,c[1]*spb*0.95,0.06));if(p.bass==='piano'||p.inst==='piano'){for(let k=0;k<c[1]*2;k++)voice('piano',NOTE(notes[k%3]),t+k*spb/2,spb/2,0.05);}}
  if(p.drums){for(let k=0;k<c[1];k++){drum(k===0?'timp':'snare',t+k*spb,k===0?0.4:0.08);}}
  if(p.ostinato){const pat=[0,1/3,2/3,1,2,3,3.5,4];for(const o of pat)voice('col',NOTE(p.ostinato),t+o*spb,0.1,0.22);}
  tr.ct+=c[1];tr.ci++;}
 if(tr.mi>=p.mel.length&&(tr.t0+tr.mt*spb)<C.currentTime-1){tr.loops++;if(tr.loops>=(p.accel?3:2))AUDIO.nextTrack();else{tr.t0=tr.t0+Math.max(tr.mt,tr.ct)*spb;tr.mi=0;tr.mt=0;tr.ci=0;tr.ct=0;}}
};
AUDIO.mood='peace';
AUDIO.nextTrack=function(){if(AUDIO.mode==='custom'){AUDIO.playCustom(AUDIO.customIdx+1);return;}if(AUDIO.mode==='off'){AUDIO.track=null;return;}
 const pool=AUDIO.PIECES.filter(p=>p.mood===AUDIO.mood||(AUDIO.mood==='war'&&p.mood==='grim'&&Math.random()<0.3));const cur=AUDIO.track&&AUDIO.track.p;let p=U.pick(pool.length?pool:AUDIO.PIECES);if(p===cur&&pool.length>1)p=U.pick(pool.filter(x=>x!==cur));AUDIO.play(p);};
AUDIO.setMood=function(m){if(m===AUDIO.mood)return;AUDIO.mood=m;if(AUDIO.mode==='classical')AUDIO.nextTrack();};
// custom music (your own files, e.g. copyrighted tracks you own — personal use)
AUDIO.loadCustom=function(files){AUDIO.custom=[...files].filter(f=>/audio|\.mp3|\.ogg|\.wav|\.m4a|\.flac/i.test(f.type+f.name)).map(f=>({name:f.name.replace(/\.[^.]+$/,''),url:URL.createObjectURL(f)}));if(AUDIO.custom.length){AUDIO.mode='custom';AUDIO.playCustom(0);}};
AUDIO.playCustom=function(i){if(!AUDIO.custom.length)return;AUDIO.customIdx=(i+AUDIO.custom.length)%AUDIO.custom.length;AUDIO.track=null;if(!AUDIO.el){AUDIO.el=new Audio();AUDIO.el.addEventListener('ended',()=>AUDIO.playCustom(AUDIO.customIdx+1));}AUDIO.el.src=AUDIO.custom[AUDIO.customIdx].url;AUDIO.el.volume=AUDIO.vol;AUDIO.el.play().catch(()=>{});if(window.UI)UI.nowPlaying('♫ '+AUDIO.custom[AUDIO.customIdx].name);};
AUDIO.stopCustom=function(){if(AUDIO.el){AUDIO.el.pause();}};
AUDIO.setMode=function(m){AUDIO.mode=m;if(m==='off'){AUDIO.track=null;AUDIO.stopCustom();if(window.UI)UI.nowPlaying('Music off');}else if(m==='classical'){AUDIO.stopCustom();AUDIO.nextTrack();}else if(m==='custom'){if(AUDIO.custom.length)AUDIO.playCustom(AUDIO.customIdx);else document.getElementById('musicFiles').click();}};

AUDIO.sfx=function(kind){if(!AUDIO.ctx)return;const C=AUDIO.ctx,t=C.currentTime;
 if(kind==='click'){voice('pizz',880,t,0.05,0.06,AUDIO.fx);}
 else if(kind==='war'){voice('brass',NOTE('D3'),t,0.4,0.25,AUDIO.fx);voice('brass',NOTE('A3'),t+0.35,0.4,0.25,AUDIO.fx);voice('brass',NOTE('D4'),t+0.7,0.9,0.3,AUDIO.fx);}
 else if(kind==='good'){voice('piano',NOTE('C5'),t,0.2,0.12,AUDIO.fx);voice('piano',NOTE('E5'),t+0.1,0.2,0.12,AUDIO.fx);voice('piano',NOTE('G5'),t+0.2,0.4,0.12,AUDIO.fx);}
 else if(kind==='bad'){voice('piano',NOTE('E4'),t,0.3,0.12,AUDIO.fx);voice('piano',NOTE('C4'),t+0.18,0.5,0.12,AUDIO.fx);}
 else if(kind==='event'){voice('brass',NOTE('G4'),t,0.25,0.12,AUDIO.fx);voice('brass',NOTE('C5'),t+0.2,0.5,0.12,AUDIO.fx);}
 else if(kind==='nuke'){setTimeout(()=>{const t2=C.currentTime;const s=C.createBufferSource();s.buffer=AUDIO.noise;s.loop=true;const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(900,t2);lp.frequency.exponentialRampToValueAtTime(60,t2+5);const g=C.createGain();g.gain.setValueAtTime(0.9,t2);g.gain.exponentialRampToValueAtTime(0.001,t2+7);s.connect(lp);lp.connect(g);g.connect(AUDIO.fx);s.start(t2);s.stop(t2+7);const o=C.createOscillator();o.frequency.setValueAtTime(60,t2);o.frequency.exponentialRampToValueAtTime(20,t2+4);const g2=C.createGain();g2.gain.setValueAtTime(0.8,t2);g2.gain.exponentialRampToValueAtTime(0.001,t2+5);o.connect(g2);g2.connect(AUDIO.fx);o.start(t2);o.stop(t2+5);},2500);
  const o=C.createOscillator();o.type='sine';o.frequency.setValueAtTime(400,t);o.frequency.linearRampToValueAtTime(900,t+2.4);const g=C.createGain();g.gain.setValueAtTime(0.0,t);g.gain.linearRampToValueAtTime(0.06,t+0.3);g.gain.linearRampToValueAtTime(0,t+2.5);o.connect(g);g.connect(AUDIO.fx);o.start(t);o.stop(t+2.6);}
};
