// Âm thanh: bản thu thật (CC0) cho mưa, sấm, chim, dế, ếch, gà, nước; tiếng gió rít và dây do game tự tạo
let A=null,M,NEN,DA,on=true,yawNow=0; const B={}, L={};
const R=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)], cl=(v,a,b)=>v<a?a:v>b?b:v;
const LOOP=['mua_nho','mua_vua','mua_to','gio','chim','de1','de2','ech1','ech2','day_rit','la12','mai12','ao12','ve12'];
const LE=['sam0','sam1','sam2','sam3','sam4','hot0','hot1','hot2','hot3','hot4','ga0','ga1','cho','gamai','tom0','tom1','giot0','giot1','quay0','quay1','quay2','quay3','lao','roi_nuoc','nho_giot','vo_xo','giay_xo0','giay_xo1','giay_xo2','vung0','vung1','lay_da','giat','giat1','dut','can_ket0','can_ket1','moc','go','giay0','giay1','giay2'];
export function start(){
  if(A){ A.resume?.(); return; }
  const C=window.AudioContext||window.webkitAudioContext; if(!C) return; A=new C(); A.resume?.();
  M=A.createGain(); M.gain.value=on?1:0; const cp=A.createDynamicsCompressor(); cp.threshold.value=-14; cp.ratio.value=4; M.connect(cp); cp.connect(A.destination);
  NEN=A.createGain(); NEN.gain.value=.9; NEN.connect(M); DA=A.createGain(); DA.connect(M);
  // vang nhẹ ngoài trời cho tiếng lẻ
  const ir=A.createBuffer(2,A.sampleRate*.55,A.sampleRate); for(let c=0;c<2;c++){ const d=ir.getChannelData(c); for(let i=0;i<d.length;i++){ const t=i/A.sampleRate; d[i]=(Math.random()*2-1)*Math.exp(-t*10)*(t<.03?0:1)*.35; } } const cv=A.createConvolver(); cv.buffer=ir; const wet=A.createGain(); wet.gain.value=.16; DA.connect(cv); cv.connect(wet); wet.connect(M);
  const busy=new Set();const nap=n=>busy.has(n)?null:(busy.add(n),fetch(`am/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>A.decodeAudioData(b,ok,no))).then(b=>{ B[n]=b; if(LOOP.includes(n)) vong(n,b); }).catch(()=>busy.delete(n)));
  ['vung0','vung1','tom0','tom1','moc','giat','giat1','gio','chim','de1','mua_vua'].forEach(nap); setTimeout(()=>[...LOOP,...LE].filter(n=>!B[n]).forEach(nap),900); setInterval(nhip,500);
}
export function mute(v){ on=!v; if(M) M.gain.setTargetAtTime(on?1:0,A.currentTime,.06); }
/** tạm ngưng tiếng khi rời app, quay lại thì phát tiếp */
export function nghi(b){ try{ b?A?.suspend():A?.resume(); }catch{} }
function vong(n,b){ const s=A.createBufferSource(); s.buffer=b; s.loop=true; const pad=n.endsWith('12')?0:.12; s.loopStart=pad?pad+.03:0; s.loopEnd=b.duration-pad+.0; const g=A.createGain(); g.gain.value=0; const f=A.createBiquadFilter(); f.type='lowpass'; f.frequency.value=18000; let p=A.createStereoPanner?A.createStereoPanner():A.createGain(); s.connect(f); f.connect(g); g.connect(p); p.connect(NEN); s.start(0,R(pad+.03,b.duration-pad)); L[n]={s,g:g.gain,f:f.frequency,p:p.pan}; dat(); }
let env={dem:0,mua:0,gio:.4,h:9,sam:0};
const to=(n,v,tc=1.2)=>L[n]&&L[n].g.setTargetAtTime(v,A.currentTime,tc);
export function ambience(e){ env=e; if(A) dat(); }
const banks={ech1:[.55,.72],ech2:[-1.2,.64],chim:[2.3,.46],de1:[-2.2,.45],de2:[1.5,.48],gio:[-.9,.18],ve12:[1.03,.56],mai12:[-.294,.82],la12:[-1.12,.58],ao12:[.32,.32]};
let lastYaw=99,lastAt=-1,lastRit=-1,lastWood=-1,lastT=0;
function dat(){
 const {dem,mua,gio,h}=env, sat=x=>cl(x,0,1), m=sat(mua),dry=1-sat(m*1.65),day=1-sat(dem*1.65);
 const dusk=Math.max(sat((h-16.9)/1.7),sat((6.1-h)/1.6)),noon=sat((h-8)/3)*sat((17-h)/3);
 to('mua_nho',sat(m*3)*sat(1.5-m*1.7)*.39);
 to('mua_vua',sat((m-.28)*2.4)*sat(1.9-m*1.2)*.39);
 to('mua_to',sat((m-.55)*2.4)*.46);
 to('la12',sat(m*2.7)*(.13+.10*gio));
 to('mai12',sat((m-.07)*1.45)*.235);
 to('ao12',Math.sqrt(m)*.28);
 to('gio',.05+.30*gio*gio+m*.06);
 to('chim',day*dry*(.51-.29*noon));
 to('ve12',day*dry*noon*.215);
 to('de1',dusk*dry*.46);to('de2',dusk*(1-m*.76)*.39);
 to('ech1',dusk*(.28+.31*sat(m*2))+.09*m*(1-m)*4);
 to('ech2',dusk*.25+.13*sat(1-Math.abs(h-5.3)));
 lastYaw=99;huong(yawNow);
}
export function huong(yaw){
 yawNow=yaw;if(!A)return;
 const t=A.currentTime;
 if(lastYaw!==99&&(t-lastAt<.05||Math.abs(yaw-lastYaw)<.012))return;
 lastAt=t;lastYaw=yaw;
 for(const n in banks){
  const l=L[n];if(!l)continue;
  const [a,w]=banks[n],d=a-yaw,back=Math.max(0,-Math.cos(d));
  l.p?.setTargetAtTime(Math.sin(d)*w,t,.085);
  l.f.setTargetAtTime((n==='mai12'?6900:15500)*(1-.76*back),t,.14);
 }
}
let voices=0;
const mass=k=>cl(Math.log2(1+k)/2.6,0,1);
function p(n,v=1,o={}){ if(!A||!on||voices>=16||A.state==="suspended") return; const b=B[Array.isArray(n)?pick(n):n]; if(!b) return; const t=A.currentTime+(o.sau||0),s=A.createBufferSource(); s.buffer=b; s.playbackRate.value=(o.r||1)*(1+R(-.05,.05)); const g=A.createGain(),x=o.xa||1; g.gain.value=v*cl(2.6/(x+1.6),.08,1); let z=s; const back=o.goc==null?0:Math.max(0,-Math.cos(o.goc-yawNow));if(x>3||o.loc||back>.1){ const f=A.createBiquadFilter(); f.type='lowpass'; f.frequency.value=(o.loc||cl(31000/x,1200,16000))*(1-.66*back); s.connect(f); z=f; } z.connect(g); let q=g; if(A.createStereoPanner){ q=A.createStereoPanner(); q.pan.value=o.goc==null?(o.pan||0):Math.sin(o.goc-yawNow)*.8; g.connect(q); } q.connect(DA); voices++;s.onended=()=>{voices--;q.disconnect()};s.start(t); return s; }
function nhip(){ if(!on||A.state!=='running') return; const {dem,mua,h}=env,r=Math.random();
  if(mua<.35&&dem<.4){ if(r<(h<9?.17:.085)) p(['hot0','hot1','hot2','hot3','hot4'],R(.12,.34),{goc:R(-3,3),r:R(.92,1.1),loc:R(5000,12000)}); if(h>4.4&&h<7.2&&Math.random()<.05) p(['ga0','ga1'],R(.10,.20),{goc:-.35,loc:2600}); if(Math.random()<.010) p('gamai',.13,{goc:-.3,loc:3000}); }
  if(dem>.3&&Math.random()<.008) p('cho',.12,{goc:R(-.6,.2),loc:1700}); if(Math.random()<.03) p(['tom0','giot0'],R(.05,.12),{goc:R(-1,1),loc:5000}); }
export const sfx={
  windup(){ p('lay_da',.35); }, cast(){ p(['vung0','vung1'],.75,{r:R(.95,1.08)}); }, plop(x=5,goc){ p(['tom0','tom1'],.8,{xa:x,goc}); }, thud(){ p('giay1',.35,{loc:900}); },
  nib(x=4,goc){ p(['giot0','giot1'],.26,{xa:x,goc,r:R(1,1.3)}); }, dip(x=4,goc){ p('tom1',.7,{xa:x,goc,r:.85}); }, splash(v=1,x=4,goc,kg=1){const w=mass(kg); p(v>.8?['quay0','quay1','quay2','quay3']:v>.4?['quay1','quay3','lao']:['tom0','tom1'],cl(v*(.81+.43*w),.12,1.16),{xa:x,goc,r:1.14-.38*w}); }, lao(x,goc){ p('lao',.9,{xa:x,goc}); p(['quay0','quay2'],.45,{xa:x,goc,sau:.1}); },
  strike(){ p(['giat','giat1'],.8); }, snap(){ p('dut',1); p('vung1',.4,{r:1.3}); }, creak(v){if(!A||A.currentTime-lastWood<.78)return;lastWood=A.currentTime;p(['can_ket0','can_ket1'],.42*v,{pan:.2,r:R(.77,1.03)});}, drop(){ p('giot1',.6); p('tom0',.3); },
  rit(T,kg=1,a=0,pull=0){
 const l=L.day_rit;if(!l)return;
 const t=A.currentTime;if(T>0&&t-lastRit<.045)return;
 lastRit=t;
 const w=mass(kg),load=cl(T,0,1.2);
 if(load>.35&&load>lastT+.018&&t-lastWood>1.5)sfx.creak(.27+.37*w+.26*load);
 lastT=load;
 l.g.setTargetAtTime(cl((load-.28)*(.47+.21*w+.11*cl(pull,0,1)),0,.48),t,.065);
 l.s.playbackRate.setTargetAtTime(.65+load*.84-.09*w,t,.07);
 l.p?.setTargetAtTime(.13+.3*Math.sin(a-yawNow),t,.09);
 },
 moc(){ p('moc',.75); }, go(){ p('go',.85); }, giay(v=.6,kg=1){ p(['giay0','giay1','giay2'],v,{r:1.12-.31*mass(kg)}); }, nhogiot(){ p('nho_giot',.55); }, voxo(v=1){ p('vo_xo',v); }, giayxo(v=.6){ p(['giay_xo0','giay_xo1','giay_xo2'],v); }, thanuoc(){ p('roi_nuoc',.8); },
  sam(tre,v){ p(['sam0','sam1','sam2','sam3','sam4'],v,{sau:tre,r:R(.8,1),loc:tre>1.6?1500:6000,pan:R(-.6,.6)}); },
  coin(){ tone(1450,.12,.05); tone(1960,.25,.05,.07); }, tap(){ p('giot0',.25,{r:1.6}); }, no(){ tone(210,.14,.06); }, win(big){ (big?[392,440,523,587,698,784]:[392,523,587]).forEach((f,i)=>dan(f,i*.12,.16)); }, lose(){ [523,440,349].forEach((f,i)=>dan(f,i*.18,.10)); },
};
function tone(f,d,v,at=0){ if(!A||!on) return; const t=A.currentTime+at,o=A.createOscillator(),g=A.createGain(); o.type='triangle'; o.frequency.value=f; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g); g.connect(M); o.start(t); o.stop(t+d); }
const DN={}; function dan(f,at,v){ if(!A||!on) return; let b=DN[f]; if(!b){ const sr=A.sampleRate,n=Math.floor(sr*1.8); b=DN[f]=A.createBuffer(1,n,sr); const d=b.getChannelData(0),N=Math.round(sr/f),K=new Float32Array(N); let q=0; for(let i=0;i<N;i++){ q=q*.5+(Math.random()*2-1)*.5; K[i]=q; } let j=0; for(let i=0;i<n;i++){ const k=(j+1)%N; d[i]=K[j]*(1-i/n); K[j]=(K[j]+K[k])*.4982; j=k; } } const s=A.createBufferSource(),g=A.createGain(); s.buffer=b; g.gain.value=v; s.connect(g); g.connect(DA); s.start(A.currentTime+at); }
