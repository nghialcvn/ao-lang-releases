import * as THREE from 'three';
import {VERT,FRAG,CAN_V,CAN_F,ANH_V,ANH_F,XO_V,XO_F,CX_V,CX_F,MUA_F} from './shader.js';
import {CA,MOI,CAN,DAY,DO,NGUOI,MON,TROI,TAY,XO} from './data.js';
import {KHUNG} from './khung.js';
import {sfx,start as amBat,mute,ambience,huong,nghi as amNghi} from './sound.js';

const $=id=>document.getElementById(id), rand=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, EYE=1.95;
const ez=(dt,k)=>1-Math.exp(-dt*k), em=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); }, tienStr=n=>(Math.round(n)*1000).toLocaleString('vi-VN')+' đ', kgStr=k=>(k<10?k.toFixed(2):k.toFixed(1)).replace('.',',')+' kg';
const APP=window.AoLang; // có khi chạy trong app Android
const rung=p=>{ try{ if(!APP){ navigator.vibrate?.(p); return; } let t=0; (Array.isArray(p)?p:[p]).forEach((ms,i)=>{ if(i%2===0) setTimeout(()=>APP.rung(ms,ms>50?230:ms>25?170:100),t); t+=ms; }); }catch{} }, itChop=matchMedia('(prefers-reduced-motion:reduce)').matches;
const K_DAI={ro_dong:20,diec:18,ro_phi:20,that_lat:10,tre:8,me:13,chep:14,chim_trang:25,loc:8.5,tram_co:11}, dai=(l,kg)=>Math.cbrt(kg/K_DAI[l]);

// ---------- lưu ----------
const KHOA='ao-lang-1', MOIDAU=()=>({tien:0,gio:[],so:{},can:'tre',coCan:['tre'],day:0,moi:{tep:4,de:4,nhai:2},thinh:1,den:false,h:7,phuoc:0,don:null,tieng:true,chon:'trun',biet:{},huong:'doc',troi:'tu',nmoc:0});
const G=Object.assign(MOIDAU(),(()=>{ try{ return window.claude?.hot?.data?.G||JSON.parse(localStorage.getItem(KHOA)||'{}'); }catch{ return {}; } })());
const luu=()=>{ try{ localStorage.setItem(KHOA,JSON.stringify(G)); }catch{} }; try{ window.claude?.hot?.snapshot?.(()=>({G})); }catch{}

// ---------- màn dọc / màn ngang ----------
G.huong=innerWidth>innerHeight?'ngang':'doc'; // màn mở đầu đứng theo máy, vào chơi mới theo lựa chọn
const san=$('san'); let W=1,H=1,xoay=false,ox=0,oy=0;
/** điểm chạm trên máy -> toạ độ trong khung chơi */
const pt=e=>xoay?[e.clientY,innerWidth-e.clientX]:[e.clientX-ox,e.clientY-oy];
function xepSan(){ const vw=innerWidth,vh=innerHeight,ng=G.huong==='ngang',rong=Math.min(vw,vh)>620&&matchMedia('(pointer:fine)').matches; xoay=false; ox=oy=0; W=vw; H=vh;
  if(rong){ if(!ng&&vw>vh*.75){ W=Math.round(vh*.56); ox=Math.round((vw-W)/2); } else if(ng&&vh>vw){ H=Math.round(vw*.56); oy=Math.round((vh-H)/2); } }
  else if(!APP&&(ng?vh>vw:vw>vh)){ xoay=true; W=vh; H=vw; }
  san.style.width=W+'px'; san.style.height=H+'px'; san.style.transform=xoay?`translateX(${vw}px) rotate(90deg)`:`translate(${ox}px,${oy}px)`; san.classList.toggle('doc',!ng); san.classList.toggle('ngang',ng); }
// ---------- đồ hoạ ----------
const cv=$('cv'); let rd;
try{ rd=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'}); }catch(e){ $('tai').textContent='Máy này không bật được đồ hoạ WebGL2 nên chưa chơi được.'; throw e; }
rd.autoClear=false; rd.localClippingEnabled=true; rd.outputColorSpace=THREE.SRGBColorSpace;
const cam=new THREE.PerspectiveCamera(56,1,.05,200); cam.rotation.order='YXZ'; cam.position.set(0,EYE,0);
const V3=(x,y,z,o=new THREE.Vector3())=>o.set(x,z,-y); // hệ ao (x phải, y trước, z lên) -> three
const nen=new THREE.Scene(), nenCam=new THREE.Camera(), vat=new THREE.Scene(), xoS=new THREE.Scene(), tayS=new THREE.Scene(), tayC=new THREE.OrthographicCamera(0,1,1,0,-10,10);
const blank=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1); blank.needsUpdate=true;
const U={}; for(const k of['tNet','tNetM','tG0','tG1','tG2','tMain','tMask','tAux','tRef','tRaux','tNoise','tWave','tDepth']) U[k]={value:blank};
for(const k of['uF','uR','uU','uAmb','uSun','uHz','uZen','uHor','uCl','uLamp']) U[k]={value:new THREE.Vector3()};
U.uSunDir={value:new THREE.Vector3(-.72,.44,.72).normalize()}; U.uBait={value:new THREE.Vector4()};
for(const k of['uNet','uLodN','uGr','uT','uLod','uWind','uRain','uHaze','uGlow','uExp','uCloud','uNight','uDisc','uWave','uAsp','uDen']) U[k]={value:0};
U.uRip={value:Array.from({length:14},()=>new THREE.Vector4())}; U.uFish={value:Array.from({length:4},()=>new THREE.Vector4())};
nen.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VERT,fragmentShader:FRAG,uniforms:U,depthTest:false,depthWrite:false}))); nen.children[0].frustumCulled=false;
const muaS=new THREE.Scene(); { const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VERT,fragmentShader:MUA_F,uniforms:{uHz:U.uHz,uT:U.uT,uRain:U.uRain,uExp:U.uExp,uAsp:U.uAsp},transparent:true,depthTest:false,depthWrite:false})); m.frustumCulled=false; muaS.add(m); }
const hemi=new THREE.HemisphereLight(0xffffff,0x555540,2), nang=new THREE.DirectionalLight(0xffffff,2); nang.position.set(-.72,.72,-.44); vat.add(hemi,nang);
// ---------- cần câu ----------
const NS=72, T_=s=>(s/NS)**1.5, KDAY={tre:1,truc:.9,bong:.98,than:.8}; let canLoai=CAN[0];
const SANG={uAmb:U.uAmb,uSun:U.uSun,uExp:U.uExp,uDen:U.uDen}, mat=(v,f,u,o={})=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:v,fragmentShader:f,uniforms:{...SANG,...u},transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,...o});
const dai2=n=>{ const g=new THREE.BufferGeometry(),tv=[],ix=[]; for(let i=0;i<=n;i++){ tv.push(0,1-i/n,1,1-i/n); if(i<n){ const a=i*2; ix.push(a,a+1,a+2,a+2,a+1,a+3); } } g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*6),3)); g.setAttribute('tv',new THREE.Float32BufferAttribute(tv,2)); g.setIndex(ix); return g; };
// thân cần là ống tròn thật: phình ở đốt, gồ theo dây quấn, hơi gãy khúc ở đốt; da lấy từ ảnh quét tre
const NC=20, canM=mat(CAN_V,CAN_F,{tC:{value:blank},tX:{value:blank},uNang:{value:new THREE.Vector3()}},{side:THREE.FrontSide}), can=new THREE.Mesh(new THREE.BufferGeometry(),canM); let canK=null;
function dungCan(id){ if(canK&&canK.id===id) return; const k=KHUNG[id],n=k.v.length,g=new THREE.BufferGeometry(),tv=[],ix=[],m=NC+1; for(let i=0;i<n;i++) for(let j=0;j<=NC;j++) tv.push(j/NC,k.v[i]); for(let i=n-2;i>=0;i--) for(let j=0;j<NC;j++){ const a=i*m+j; ix.push(a,a+1,a+m,a+m,a+1,a+m+1); }
  for(const t of['position','nor','tan']) g.setAttribute(t,new THREE.BufferAttribute(new Float32Array(n*m*3),3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('tv',new THREE.Float32BufferAttribute(tv,2)); g.setIndex(ix); can.geometry.dispose(); can.geometry=g; canK={id,n,s:k.v.map(v=>v**1.5),k:k.k,x:k.x.map(a=>a/1e3),y:k.y.map(a=>a/1e3),r:new Float32Array(n)}; } can.frustumCulled=false; can.renderOrder=2; vat.add(can);
const ldr=new THREE.TextureLoader(), KHOANH={};
/** nạp ảnh; nhom để khi đổi loài thì bỏ ảnh loài cũ cho nhẹ máy */
function anhT(u,o={}){ if(KHOANH[u]) return KHOANH[u]; const t=ldr.load(u,()=>{ t.xong=true; },undefined,()=>{ delete KHOANH[u]; }); t.colorSpace=THREE.NoColorSpace; t.premultiplyAlpha=!o.dac; t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; t.anisotropy=o.ani||2; if(o.lat) t.flipY=false; return KHOANH[u]=t; }
function mauCan(){ canLoai=CAN.find(c=>c.id===G.can); dungCan(G.can); canM.uniforms.tC.value=anhT(`a/can_${G.can}.jpg`,{dac:1,lat:1,ani:8}); canM.uniforms.tX.value=anhT(`a/canx_${G.can}.jpg`,{dac:1,lat:1,ani:8}); }
const beCan=s=>((.0168*Math.pow(1-s,1.05)+.0026)*KDAY[canLoai.id])*1.66+.0011;

// ---------- ảnh tay, cá (chụp sẵn) ----------
const phang=new THREE.PlaneGeometry(1,1,40,1);
function anhM(cha,thu=0){ const u={t:{value:blank},uA:{value:1},uO:{value:new THREE.Vector4(0,0,1,1)},uBe:{value:new THREE.Vector4()},uBx:{value:.5}}; const m=new THREE.Mesh(phang,mat(ANH_V,ANH_F,u)); m.frustumCulled=false; m.visible=false; m.renderOrder=thu; m.u=u; cha.add(m); return m; }
const caS=anhM(vat,3), cam1=anhM(tayS,2), tayT=anhM(tayS,1), moiS=anhM(tayS,3), tayP=anhM(tayS,4), caR=anhM(tayS,5);
/** đặt ảnh trong khung chơi: (x,y) là tâm, tính bằng px từ góc trên trái */
function dat(m,t,x,y,w,h,g=0,a=1){ m.visible=a>.004&&t.xong; m.u.t.value=t; m.position.set(x,H-y,0); m.scale.set(w,h,1); m.rotation.z=g; m.u.uA.value=a; }
const giauTay=()=>{ for(const m of[cam1,tayT,moiS,tayP,caR]) m.visible=false; };
let loaiNap=''; function napCa(l){ if(loaiNap===l) return; for(const k of['g','n','t']){ const u=`ca/${k}_${loaiNap}.webp`; if(KHOANH[u]){ KHOANH[u].dispose(); delete KHOANH[u]; } } loaiNap=l; for(const k of['g','n','t','s','b']) anhT(`ca/${k}_${l}.webp`); }

// ---------- xô cá bên bờ ----------
const xoG=dai2(1), xoM=mat(XO_V,XO_F,{t:{value:blank},tx:{value:blank},uT:U.uT,uRain:U.uRain,uHaze:U.uHaze,uHz:U.uHz,uGon:{value:.25},uE:{value:new THREE.Vector4()},uC:{value:new THREE.Vector4()}}), xoQ=new THREE.Mesh(xoG,xoM); xoQ.frustumCulled=false; xoS.add(xoQ);
{ const f=new THREE.Vector3(Math.sin(XO.yaw)*Math.cos(XO.pitch),Math.cos(XO.yaw)*Math.cos(XO.pitch),Math.sin(XO.pitch)), r=new THREE.Vector3(Math.cos(XO.yaw),-Math.sin(XO.yaw),0), u=new THREE.Vector3().crossVectors(r,f), k=Math.tan(XO.fov*Math.PI/360)*2, P=xoG.attributes.position; XO.f=f;XO.r=r;XO.u=u;XO.k=k;
  XO.diem=(a,b,o=new THREE.Vector3())=>{ const x=f.x*2+r.x*a*k+u.x*b*k,y=f.y*2+r.y*a*k+u.y*b*k,z=f.z*2+u.z*b*k; return o.set(x,EYE+z,-y); }; [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b],i)=>{ const v=XO.diem(a,b); P.setXYZ(i,v.x,v.y,v.z); }); xoG.setAttribute('tv',new THREE.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));
  const R=XO.rim,n=R.length; let cx=0,cy=0; R.forEach(p=>{ cx+=p[0]/n; cy+=p[1]/n; }); const ex=[R[0][0]-cx,R[0][1]-cy],ey=[R[n/4][0]-cx,R[n/4][1]-cy]; Object.assign(XO,{cx,cy,ex,ey}); const D=(ex[0]*ey[1]-ex[1]*ey[0])/2; // đổi v(0..1, gốc trên) -> hệ mặt nước xô
  xoM.uniforms.uC.value.set(.5+cx/2,.5-cy/2,0,0); xoM.uniforms.uE.value.set(ey[1]/D*1,ey[0]/D*1,-ex[1]/D,-ex[0]/D); }
const elip=R=>{ const n=R.length; let x=0,y=0; R.forEach(p=>{ x+=p[0]/n; y+=p[1]/n; }); const a=[R[0][0]-x,R[0][1]-y],b=[R[n/4][0]-x,R[n/4][1]-y],D=a[0]*b[1]-a[1]*b[0]; return [new THREE.Vector4(b[1]/D,-b[0]/D,-a[1]/D,a[0]/D),new THREE.Vector2(x,y)]; }, ELM=elip(XO.mieng), ELN=elip(XO.rim);
XO.mg=XO.diem(ELM[1].x,ELM[1].y,new THREE.Vector3()); const DAT=new THREE.Vector3(.12,0,-1.9);
const caX=[0,1,2,3,4].map((_,i)=>{ const g=dai2(14),m=mat(CX_V,CX_F,{t:{value:blank},uM:{value:ELM[0]},uMc:{value:ELM[1]},uN:{value:ELN[0]},uNc:{value:ELN[1]}}),q=new THREE.Mesh(g,m); q.frustumCulled=false; q.visible=false; xoS.add(q); return {q,g,l:null,a:2.6+i*2.3+rand(-.3,.3),v:rand(.25,.5),r:rand(.35,.6),L:.5,p:rand(0,9)}; }); let xoGon=0;
function veXo(dt){ const N=G.gio.slice(-5); xoGon=Math.max(0,xoGon-dt*.8); xoM.uniforms.uGon.value=.10+U.uRain.value*.6+xoGon*1.1; caX.forEach((c,i)=>{ const it=N[i]; if(!it){ c.q.visible=false; c.l=null; return; } if(c.l!==it.l){ c.l=it.l; c.q.material.uniforms.t.value=anhT(`ca/b_${it.l}.webp`); } c.q.visible=!!c.q.material.uniforms.t.value.xong; c.L=clamp(dai(it.l,it.kg)*1.36/.1462,.45,1.7); const nh=1+xoGon*5; c.a+=dt*c.v*nh*(.5+.5*Math.sin(now*.35+c.p)+.2); const Rr=clamp(.62-.10*c.L*.5-.06*i,.26,.56), P=c.g.attributes.position,Q=c.g.attributes.pc; const h=c.L*.44*2.5; for(let j=0;j<=14;j++){ const s=j/14, d=(s-.5)*c.L, a=c.a-d/Rr, wv=Math.sin(now*(5+nh)+s*5+c.p)*.045*c.L*s*s; for(let q=0;q<2;q++){ const rr=Rr+(q?-.5:.5)*h+wv, X=Math.cos(a)*rr, Y=Math.sin(a)*rr; const pa=XO.cx+XO.ex[0]*X+XO.ey[0]*Y,pb=XO.cy+XO.ex[1]*X+XO.ey[1]*Y; XO.diem(pa,pb,_v); P.setXYZ(j*2+q,_v.x,_v.y,_v.z); Q.setXY(j*2+q,pa,pb); } } P.needsUpdate=Q.needsUpdate=true; }); }
const _v=new THREE.Vector3(); for(const c of caX){ const tv=[]; for(let j=0;j<=14;j++) tv.push(j/14,0,j/14,1); c.g.setAttribute('tv',new THREE.Float32BufferAttribute(tv,2)); c.g.setAttribute('pc',new THREE.BufferAttribute(new Float32Array(60),2)); }

// dây, phao, bọt nước
const NL=26, dayG=new THREE.BufferGeometry(); dayG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NL*3),3)); const dayM=new THREE.LineBasicMaterial({color:0xdfe3dc,transparent:true,opacity:.62}); const day=new THREE.Line(dayG,dayM); day.frustumCulled=false; vat.add(day);
const phao=new THREE.Group(); { const P=(p,c,e=0)=>{ const m=new THREE.Mesh(new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(a[0],a[1])),14),new THREE.MeshStandardMaterial({color:c,roughness:.42,emissive:c,emissiveIntensity:e,side:THREE.DoubleSide})); phao.add(m); return m; };
  P([[.0001,-.085],[.0022,-.08],[.0026,-.045],[.008,-.030],[.0118,-.008],[.0105,.012]],0x8f6a38); P([[.0105,.012],[.0085,.024],[.0050,.036]],0xd9cfb4); phao.dau=P([[.0050,.036],[.0040,.050],[.0036,.088],[.0030,.094],[.0001,.096]],0xb92a1c,.12); }
const phaoG=phao.clone(true); phaoG.traverse(o=>{ if(o.material){ o.material=o.material.clone(); o.material.transparent=true; o.material.opacity=.38; } }); vat.add(phaoG,phao);
const catTren=new THREE.Plane(new THREE.Vector3(0,1,0),0), catDuoi=new THREE.Plane(new THREE.Vector3(0,-1,0),0); phao.traverse(o=>{ if(o.material) o.material.clippingPlanes=[catTren]; }); phaoG.traverse(o=>{ if(o.material) o.material.clippingPlanes=[catDuoi]; });
const vongN=new THREE.Mesh(new THREE.RingGeometry(.80,1,48),new THREE.MeshBasicMaterial({color:0xf7eed8,transparent:true,opacity:.75,depthTest:false})); vongN.rotation.x=-Math.PI/2; vongN.visible=false; vat.add(vongN);
const tron=(()=>{ const c=document.createElement('canvas'); c.width=c.height=32; const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16); g.addColorStop(0,'#fff'); g.addColorStop(.5,'rgba(255,255,255,.8)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,32,32); return new THREE.CanvasTexture(c); })(); const NB=130, botG=new THREE.BufferGeometry(), botP=new Float32Array(NB*3), botV=Array.from({length:NB},()=>({x:0,y:0,z:-9,vx:0,vy:0,vz:0,t:0})); botG.setAttribute('position',new THREE.BufferAttribute(botP,3)); const botM=new THREE.PointsMaterial({map:tron,color:0xe9efef,size:.024,transparent:true,opacity:.75,depthWrite:false}); const bot=new THREE.Points(botG,botM); bot.frustumCulled=false; vat.add(bot); let botI=0;
const NF=16, domG=new THREE.BufferGeometry(), domP=new Float32Array(NF*3), domC=new Float32Array(NF*3); domG.setAttribute('position',new THREE.BufferAttribute(domP,3)); domG.setAttribute('color',new THREE.BufferAttribute(domC,3)); const dom=new THREE.Points(domG,new THREE.PointsMaterial({map:tron,size:.085,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})); dom.frustumCulled=false; vat.add(dom); const domS=Array.from({length:NF},()=>({a:rand(-1.4,1.4),r:rand(3.5,15),z:rand(.5,1.7),p:rand(0,9)}));
function toe(x,y,v=1){ const n=Math.round(10+26*v); for(let i=0;i<n;i++){ const b=botV[botI++%NB],a=rand(0,6.28),s=rand(.2,1)*v; b.x=x;b.y=y;b.z=.02;b.vx=Math.cos(a)*s*.9;b.vy=Math.sin(a)*s*.9;b.vz=rand(.9,2.6)*Math.sqrt(v);b.t=1.2; } }
let ripI=0; const RIP=Array.from({length:14},()=>({x:0,y:0,t:-99,w:0})); function gon(x,y,w=.12){ Object.assign(RIP[ripI++%14],{x,y,t:now,w}); }
// ---------- bản đồ ao ----------
let LD=null; function o(x,y){ const i=Math.floor((x-LD.x0)/LD.s),j=Math.floor((y-LD.y0)/LD.s); if(i<0||j<0||i>=LD.w||j>=LD.h) return 0; return LD.d[j*LD.w+i]; }
const nuoc=(x,y)=>(o(x,y)&63)>0, bui=(x,y)=>(o(x,y)&64)>0, coc=(x,y)=>(o(x,y)&128)>0, sau=(x,y)=>(o(x,y)&63)/63;
function ganBui(x,y){ for(let r=.2;r<=1.8;r+=.2) for(let a=0;a<6.28;a+=.5) if(bui(x+Math.cos(a)*r,y+Math.sin(a)*r)) return r; return 3; }
// ---------- biến chạy ----------
let now=0, yaw=.02,pitch=-.10,vyaw=0,vpit=0,yawT=null,pitT=null,fov=56,fovT=56,lagY=0,lagP=0, tl=1,dangChoi=false,mo=false;
const S={st:'nghi',t:0,pow:0,vung:0,vungT:0,cat:0,moiTren:null,E:{x:0,y:3,z:1,vx:0,vy:0,vz:0},cong:new THREE.Vector3(),fz:0,fzT:0,ng:0,ngT:0};
const troi={kieu:'nang',mua:0,muaT:0,may:.3,mayT:.3,het:rand(120,240),chop:0,sam:0}; const thinh={x:0,y:0,t:0}; const bong=[0,1,2].map(i=>({x:rand(-6,6),y:rand(6,18),a:rand(0,6),w:rand(.25,.9),t:rand(0,30),s:0})); const mong={x:0,y:0,t:-99,ke:rand(8,16)};
const TREO=['nghi','ngam'], TREN_NUOC=['cho','ria','an','hetmoi'], CANH=['moc','go','tay','xo','ao'];
const doi=(st)=>{ if(!CANH.includes(st)) giauTay(); S.st=st; S.t=0; S.b=0; san.classList.toggle('canh',CANH.includes(st)); capNut(); };

// ---------- giao diện ----------
let nhacT=0; function nhac(s,loai='',tg=2.6){ const e=$('nhac'); e.textContent=s; e.className='hud the hien '+loai; nhacT=tg; }
function mot(k,s,tg=5){ if(G.biet[k]) return false; G.biet[k]=1; nhac(s,'',tg); luu(); return true; }
const act=$('act'); function nut(t,c=''){ if(act.textContent!==t) act.textContent=t; act.className=c+(giu?' an':''); }
/** lúc dìu cá, chính cái nút nói phải làm gì: Kéo hay Nhả */
/** cục phao đỏ nói phải làm gì: Kéo hay Nhả */
function nutDau(){ const F=S.F; S.nha=F&&(S.nha?F.T>.62:F.T>.80||(F.vot>0&&F.T>.66)); const n=!!S.nha, h=n?(giu?'Nhả!<small>buông tay</small>':'Nhả<small>chờ dây dịu</small>'):giu?`Kéo<small>${Math.abs(J.a-F.h*GCA)<.36?'trúng hướng':'xoay theo cá'}</small>`:'Kéo<small>giữ vô đây</small>'; if($('nutk').innerHTML!==h) $('nutk').innerHTML=h; const g=$('gat').classList; g.toggle('gap',n&&giu); g.toggle('cho',n&&!giu); g.toggle('giu',giu); }
const NUT={nghi:['Giữ để quăng'],ngam:['Thả tay!'],cho:['Nhấc cần','cho'],ria:['Nhấc cần','cho'],an:['Giật!','gap'],hetmoi:['Nhấc cần']}, LOI={ngam:'Vòng tới đâu, rơi tới đó',cho:'Canh cái phao',ria:'Nó rỉa, khoan giật',an:'Phao chìm rồi!',hetmoi:'Hết mồi rồi'};
function capNut(){ const s=S.st,d=s==='dau',n=s==='nghi'; nut(...(NUT[s]||['…','cho'])); $('thanhd').classList.toggle('kin',!NUT[s]); $('gat').classList.toggle('kin',!d); san.classList.toggle('danh',d); $('nuts').classList.toggle('kin',d||s==='len'); $('khay').classList.toggle('tat',!n); $('cho_').classList.toggle('tat',n); $('ttp').textContent=LOI[s]||'';
  $('bthinh').hidden=!(s==='cho'&&G.thinh>0&&thinh.t<=0); $('bthinh').textContent=`Rắc thính (${G.thinh})`; if(s!=='ngam') act.style.setProperty('--p',0); if(d) veGat(); }
const soMoi=k=>MOI[k].goi?G.moi[k]||0:Infinity;
function veHud(){ $('so').textContent=G.gio.length; $('kg').textContent=kgStr(G.gio.reduce((a,c)=>a+c.kg,0)); ic($('btieng'),G.tieng?'loa':'tat'); $('btieng').setAttribute('aria-label',G.tieng?'Tắt tiếng':'Bật tiếng'); if(!soMoi(G.chon)) G.chon='trun';

  $('khay').innerHTML=Object.entries(MOI).map(([k,m])=>`<button data-m="${k}" role="radio" aria-checked="${k===G.chon}" class="${k===G.chon?'on':''} ${soMoi(k)?'':'het'}">${m.ten.split(" ")[0]}<span class="dai">&nbsp;${m.ten.split(" ")[1]}</span>${m.goi?`<small>${soMoi(k)}</small>`:''}</button>`).join(''); }

$('khay').addEventListener('click',e=>{ const b=e.target.closest('[data-m]'); if(!b||S.st!=='nghi') return; const k=b.dataset.m; if(!soMoi(k)){ nhac(`Hết ${MOI[k].ten.toLowerCase()} rồi. Ra chợ mua thêm.`); sfx.no(); return; } G.chon=k; sfx.tap(); veHud(); luu(); if(S.st==='nghi'&&S.moiTren!==k) batMoc(); });
$('bgio').onclick=()=>bang('gio'); $('bcho').onclick=()=>bang('cho'); $('btieng').onclick=()=>{ G.tieng=!G.tieng; mute(!G.tieng); veHud(); luu(); }; $('bnghi').onclick=()=>bang('nghi'); $('bxoay').onclick=()=>{ if(!['nghi','cho','hetmoi','ngam'].includes(S.st)) return; doiHuong(G.huong==='doc'?'ngang':'doc'); sfx.tap(); luu(); };
$('bthinh').onclick=()=>{ if(S.st!=='cho'||!G.thinh) return; G.thinh--; thinh.x=S.px; thinh.y=S.py; thinh.t=90; for(let i=0;i<5;i++) setTimeout(()=>{ gon(S.px+rand(-.5,.5),S.py+rand(-.5,.5),.05); },i*90); sfx.drop(); nhac('Rắc rồi, chờ cá kéo tới.'); S.an=Math.min(S.an,S.t+rand(4,9)); capNut(); luu(); };
function donMoi(){ const ks=Object.keys(CA).filter(k=>k!=='tram_co'||G.so.tram_co), l=ks[Math.floor(Math.random()*ks.length)],c=CA[l],n=c.kg[1]>1?1:Math.floor(rand(2,4)); G.don={l,n,nguoi:NGUOI[Math.floor(Math.random()*NGUOI.length)],thuong:Math.round((c.gia*c.kg[1]*n*1.5+35+240/c.hiem)/5)*5}; }
if(!G.don) G.don={l:'diec',n:2,nguoi:'Bà Tư',thuong:80};
const anh=l=>`ca/s_${l}.webp`, giaCa=c=>Math.max(1,CA[c.l].gia*c.kg*(c.kg>CA[c.l].kg[1]*2?1.25:1));
let tabNow='gio'; function bang(t){ if(!['nghi','cho','hetmoi'].includes(S.st)) return; mo=true; tabNow=t; $('pbang').hidden=false; veBang(); $('nd').scrollTop=0; sfx.tap(); }
function dong(){ mo=false; $('pbang').hidden=true; veHud(); capNut(); luu(); }
$('pbang').addEventListener('pointerdown',e=>{ if(e.target.id==='pbang') dong(); });
$('tab').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; if(b.dataset.x) return dong(); tabNow=b.dataset.t; sfx.tap(); veBang(); $('nd').scrollTop=0; });
function veBang(){
  $('tab').innerHTML=[['gio','Xô cá'],['cho','Chợ'],['so','Sổ cá'],['nghi','Cài đặt']].map(([k,n])=>`<button data-t="${k}" class="${k===tabNow?'on':''}">${n}</button>`).join('')+'<button class="x" data-x="1" aria-label="Đóng"><svg class="i"><use href="#i-x"/></svg></button>';
  const N=$('nd');
  if(tabNow==='gio'){ const d=G.don,co=G.gio.filter(c=>c.l===d.l).length, tong=G.gio.reduce((a,c)=>a+giaCa(c),0);
    N.innerHTML=`<div class="don"><div><b>${d.nguoi} cần ${d.n} con ${CA[d.l].ten.toLowerCase()} để ${MON[d.l]}</b><br><span>Trả ${tienStr(d.thuong)}. Trong xô có ${Math.min(co,d.n)}/${d.n} con.</span></div><button class="nut" data-a="giao" ${co>=d.n?'':'disabled'}>Giao</button></div>
    <h3>Trong xô</h3>`+(G.gio.length?`<div class="dong" style="margin:0 0 6px"><button class="nut phu" data-a="nhinxo">Nhìn vô xô</button><button class="nut" data-a="banhet">Bán hết, ${tienStr(tong)}</button></div>`+G.gio.map((c,i)=>({c,i})).sort((a,b)=>giaCa(b.c)-giaCa(a.c)).map(({c,i})=>`<div class="hang"><img src="${anh(c.l)}" alt=""><div><b>${CA[c.l].ten}</b><span>${kgStr(c.kg)}</span></div><button class="nut phu" data-a="ban" data-i="${i}">${tienStr(giaCa(c))}</button></div>`).join(''):'<p>Xô mới có nước không. Câu được con nào thì nó bơi trong đây.</p>'); }
  if(tabNow==='cho'){ const m=(t,ta,g,a,ex='',im='')=>`<div class="hang">${im}<div><b>${t}</b><span>${ta}</span></div>${ex||`<button class="nut" data-a="${a}" ${G.tien>=g?'':'disabled'}>${tienStr(g)}</button>`}</div>`;
    N.innerHTML=`<p>Đang có ${tienStr(G.tien)}.</p><h3>Mồi</h3>`+Object.entries(MOI).filter(([,v])=>v.goi).map(([k,v])=>m(`${v.ten}, ${v.goi} con`,`Còn ${G.moi[k]||0}`,v.gia,'moi:'+k,'',`<img class="m" src="tay/i_${k}.webp" alt="">`)).join('')+m(DO.thinh.ten,`${DO.thinh.ta} Còn ${G.thinh}.`,DO.thinh.gia,'thinh')
    +'<h3>Cần</h3>'+CAN.map(c=>m(c.ten,c.ta,c.gia,'can:'+c.id,G.can===c.id?'<b>Đang cầm</b>':G.coCan.includes(c.id)?`<button class="nut phu" data-a="cam:${c.id}">Cầm</button>`:'',`<span class="can2"><img src="a/can_${c.id}.jpg" alt=""></span>`)).join('')
    +'<h3>Dây và phao</h3>'+DAY.slice(1).map(d=>m(d.ten,d.ta,d.gia,'day:'+d.id,G.day>=d.id?'<b>Đã có</b>':'')).join('')+m(DO.den.ten,DO.den.ta,DO.den.gia,'den',G.den?'<b>Đã có</b>':''); }
  if(tabNow==='so'){ const n=Object.keys(G.so).length; N.innerHTML=`<p>Đã gặp ${n} trong ${Object.keys(CA).length} loài ở ao này.</p><div id="socaa">`+Object.entries(CA).map(([k,c])=>{ const s=G.so[k]; return `<div class="${s?'':'kin2'}"><img src="${anh(k)}" alt="${s?c.ten:'Chưa gặp'}"><b>${s?c.ten:'Chưa gặp'}</b>${s?`${s.n} con, lớn nhất ${kgStr(s.max)}. `:''}${c.goiy}</div>`; }).join('')+'</div>'; }
  if(tabNow==='nghi'){ const chon=(a,x,c,t,i='')=>`<button class="nut phu ${c?'on':''}" data-a="${a}:${x}">${i?`<svg class="i"><use href="#i-${i}"/></svg>`:''}${t}</button>`; N.innerHTML=`<h3>Màn hình</h3><div class="gio4">${chon('huong','doc',G.huong==='doc','Màn dọc','doc')}${chon('huong','ngang',G.huong==='ngang','Màn ngang','ngang')}</div>
    <h3>Trời</h3><div class="gio4">${[['tu','Tự nhiên','nang'],['nang','Nắng','nang'],['may','Nhiều mây','may'],['mua','Mưa nhỏ','mua'],['giong','Mưa giông','set']].map(([k,t,i])=>chon('troi',k,G.troi===k,t,i)).join('')}</div>
    <h3>Độ nét</h3><div class="gio4">${chon('net','tu',!G.net||G.net==='tu','Tự động')}${chon('net','net',G.net==='net','Nét nhất')}${chon('net','nhe',G.net==='nhe','Nhẹ máy')}</div><p style="font-size:14px;margin-top:8px">Đang vẽ ${Math.round(Math.max(W,H)*tl)} × ${Math.round(Math.min(W,H)*tl)} điểm ảnh, khoảng ${Math.min(120,Math.round(1000/DN.tb))} hình mỗi giây.</p>
    <h3>Ngồi nghỉ tới lúc khác</h3><div class="gio4">${[['Sáng sớm',5.5],['Trưa',11.5],['Chiều',16.6],['Hoàng hôn',17.6],['Đêm',20.2]].map(([t,h])=>`<button class="nut phu" data-a="gio:${h}">${t}</button>`).join('')}</div>
    <h3>Cách chơi</h3><p>Vuốt màn hình để nhìn quanh. Giữ nút quăng, vòng tròn chạy ra xa, thả tay lúc nó tới chỗ muốn thả. Đang giữ mà rê ngang là đổi hướng.</p><p>Phao rung nhẹ là cá đang rỉa, chưa giật. Phao chìm hẳn, nằm ngang hoặc chạy đi thì giật liền.</p><p>Dìu cá: giữ nút đỏ là kéo, buông tay là nhả dây. Nút hiện chữ Nhả thì buông liền. Con cá nhỏ chạy quanh vành gỗ cho biết nó đang lao hướng nào, xoay nút cho cái vạch trùng với nó thì vạch hoá xanh: dây dịu bớt, cá mau đuối, ít chui bụi. Xoay bằng cách vuốt ngang ngay trên nút, hoặc nắm vành gỗ mà xoay.</p><p>Vòng cung màu là độ căng dây, tới vạch đỏ là sắp đứt. Vòng dưới là sức cá. Buông lâu quá dây chùng, cá sút lưỡi.</p>
    <div class="dong"><button class="nut phu" data-a="tieng">${G.tieng?'Tắt tiếng':'Bật tiếng'}</button>${APP?'<button class="nut" data-a="capnhat">Kiểm tra bản mới</button>':'<button class="nut phu" data-a="toan">Toàn màn hình</button>'}<button class="nut phu" data-a="xoa">Chơi lại từ đầu</button></div><p style="font-size:13px;margin-top:16px">Tiếng mưa, sấm, chim, dế, ếch và nước là bản thu thật phát hành CC0 trên Freesound. Danh sách người thu nằm trong tệp ghi-cong.txt.${APP?` Ao Làng bản ${window.__ver||''}.`:''}</p>`; }
}
let xoaChac=0; $('nd').addEventListener('click',e=>{ const b=e.target.closest('[data-a]'); if(!b||b.disabled) return; const [a,x]=b.dataset.a.split(':'); const tra=g=>{ if(G.tien<g) return false; G.tien-=g; sfx.coin(); return true; };
  if(a==='net'){ G.net=x; datNet(); co(); }
  if(a==='ban'){ const i=+b.dataset.i; G.tien+=Math.round(giaCa(G.gio[i])); G.gio.splice(i,1); sfx.coin(); }
  if(a==='banhet'){ G.tien+=Math.round(G.gio.reduce((s,c)=>s+giaCa(c),0)); G.gio=[]; sfx.coin(); }
  if(a==='giao'){ let n=G.don.n; G.gio=G.gio.map((c,i)=>({c,i})).sort((p,q)=>p.c.kg-q.c.kg).filter(({c})=>!(c.l===G.don.l&&n-->0)).sort((p,q)=>p.i-q.i).map(p=>p.c); G.tien+=G.don.thuong; sfx.win(false); donMoi(); }
  if(a==='moi'&&tra(MOI[x].gia)) G.moi[x]=(G.moi[x]||0)+MOI[x].goi;
  if(a==='thinh'&&tra(DO.thinh.gia)) G.thinh++; if(a==='den'&&tra(DO.den.gia)) G.den=true;
  if(a==='can'&&tra(CAN.find(c=>c.id===x).gia)){ G.coCan.push(x); G.can=x; mauCan(); } if(a==='cam'){ G.can=x; mauCan(); sfx.tap(); } if(a==='day'&&tra(DAY[+x].gia)) G.day=+x;
  if(a==='gio'){ G.h=+x; dong(); return; } if(a==='huong'){ doiHuong(x); luu(); veBang(); return; } if(a==='troi'){ G.troi=x; doiTroi(x==='tu'?null:x); luu(); veBang(); return; } if(a==='tieng'){ G.tieng=!G.tieng; mute(!G.tieng); } if(a==='nhinxo'){ dong(); S.nhinXo=5; return; } if(a==='toan'){ toan(); return; } if(a==='capnhat'){ luu(); location.href='/__check'; return; }
  if(a==='xoa'){ if(now-xoaChac>4){ xoaChac=now; b.textContent='Bấm lần nữa để xoá hết'; return; } try{ localStorage.removeItem(KHOA); }catch{} const hg=G.huong; for(const k in G) delete G[k]; Object.assign(G,MOIDAU(),{huong:hg,don:{l:'diec',n:2,nguoi:'Bà Tư',thuong:80}}); S.moiTren=null; mauCan(); dong(); return; }
  veBang(); veHud(); luu(); });
const ic=(e,n)=>e.querySelector('use').setAttribute('href','#i-'+n);
function khoaHuong(){ try{ screen.orientation?.lock?.(G.huong==='ngang'?'landscape':'portrait').catch(()=>{}); }catch{} }
function toan(){ const d=document.documentElement; try{ if(document.fullscreenElement) document.exitFullscreen(); else d.requestFullscreen?.({navigationUI:'hide'}).then(khoaHuong).catch(()=>{}); }catch{} }
function doiHuong(h){ G.huong=h; ic($('bxoay'),h==='doc'?'ngang':'doc'); $('bxoay').setAttribute('aria-label',h==='doc'?'Chuyển sang màn ngang':'Chuyển sang màn dọc'); giu=false; if(APP) try{ APP.huong(h); }catch{} if(document.fullscreenElement) khoaHuong(); co(); capNut(); }
// ---------- điều khiển ----------
let giu=false,gx=0,keo=null; const phim={};
/** nút dìu cá: nằm cố định, nắm vành gỗ mà xoay (J.a là góc xoay). Đè lên cục phao đỏ hay chạm chỗ khác thì vuốt ngang cũng xoay. Giữ là kéo cá, buông là nhả dây. */
const J={id:null,a:0,cx:0,cy:0,goc:0,lx:0,vanh:false}, GMAX=2.1, GCA=1.25; // GCA: cá lao hết cỡ thì nằm lệch chừng này so với đỉnh
const gocTay=(x,y)=>Math.atan2(x-J.cx,J.cy-y);
function gatCho(){ const g=G.huong==='ngang'; J.cx=g?W-126:W/2; J.cy=g?H-130:H-172; J.a=0; }
function gatDat(e,nut){ const [x,y]=pt(e),k=G.huong==='ngang'?1:1.14,d=Math.hypot(x-J.cx,y-J.cy); J.id=e.pointerId; J.vanh=!nut&&d>42*k&&d<92*k; J.goc=gocTay(x,y); J.lx=x; }
function gatDi(e){ const [x,y]=pt(e); if(J.vanh){ const g=gocTay(x,y); if(Math.hypot(x-J.cx,y-J.cy)>12) J.a+=Math.atan2(Math.sin(g-J.goc),Math.cos(g-J.goc)); J.goc=g; } else { J.a+=(x-J.lx)*.020; J.lx=x; } J.a=clamp(J.a,-GMAX,GMAX); veGat(); }
function veGat(){ $('gat').style.transform=`translate(${J.cx}px,${J.cy}px)`; $('lang').setAttribute('transform',`rotate(${(J.a*57.2958).toFixed(1)})`); }
act.addEventListener('pointerdown',e=>{ e.preventDefault(); try{ act.setPointerCapture(e.pointerId); }catch{} gx=pt(e)[0]; S.ax=0; bam(); if(S.st==='dau') gatDat(e,1); });
act.addEventListener('pointermove',e=>{ if(!giu) return; if(S.st==='dau'){ if(J.id===e.pointerId) gatDi(e); return; } const dx=pt(e)[0]-gx; if(S.st==='ngam'){ yaw+=(dx-S.ax)*.0032; S.ax=dx; } });
const tha=()=>{ J.id=null; if(giu) thaNut(); }, thaGat=e=>{ if(J.id===null||J.id===e.pointerId) tha(); }; act.addEventListener('pointerup',thaGat); act.addEventListener('pointercancel',thaGat); san.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{ if(!dangChoi) return; if(CANH.includes(S.st)){ boQua(); return; } try{ cv.setPointerCapture(e.pointerId); }catch{} if(S.st==='dau'){ if(J.id===null){ bam(); gatDat(e); } return; } const [x,y]=pt(e); keo={id:e.pointerId,x,y,x0:x}; vyaw=vpit=0; S.nhinXo=0; });
cv.addEventListener('pointermove',e=>{ if(J.id===e.pointerId&&S.st==='dau'){ gatDi(e); return; } if(!keo||keo.id!==e.pointerId) return; const [x,y]=pt(e),dx=x-keo.x,dy=y-keo.y; keo.x=x; keo.y=y; if(S.st==='dau') return; const k=fov*Math.PI/180/H*1.15; yaw-=dx*k; pitch+=dy*k; vyaw=-dx*k*60; vpit=dy*k*60; yawT=pitT=null; });
const thaCv=e=>{ if(J.id===e.pointerId) tha(); if(keo&&keo.id===e.pointerId){ keo=null; } }; cv.addEventListener('pointerup',thaCv); cv.addEventListener('pointercancel',thaCv);
addEventListener('keydown',e=>{ if(!dangChoi||e.repeat) return; phim[e.code]=1; if(e.code==='Space'&&!mo){ e.preventDefault(); CANH.includes(S.st)?boQua():bam(); } if(e.code==='Escape'){ mo?dong():bang('nghi'); } }); addEventListener('keyup',e=>{ phim[e.code]=0; if(e.code==='Space') tha(); });
addEventListener('blur',tha); document.addEventListener('visibilitychange',()=>{ if(document.hidden) luu(); });

function bam(){ if(!dangChoi||mo) return; const s=S.st; if(CANH.includes(s)){ boQua(); return; } giu=true;
  if(s==='nghi'){ S.nhinXo=0; if(Math.abs(yaw)>1.2){ yaw=clamp(yaw,-1.2,1.2); } if(S.moiTren!==G.chon){ giu=false; batMoc(); return; } S.pow=0; S.vungT=-.75; sfx.windup(); doi('ngam'); }
  else if(s==='cho'){ nhacCan('Nhấc cần lên.'); }
  else if(s==='ria'){ matMoi(true); nhacCan(S.ca.kieu==='nang'?'Giật non! Loại này nâng phao lên hẳn mới giật.':'Giật non! Cá mới rỉa thôi.','xau'); sfx.strike(); }
  else if(s==='an') giat(); else if(s==='hetmoi'){ nhacCan(''); }
  capNut(); }
function thaNut(){ giu=false; if(S.st==='ngam') quang(); capNut(); }
function matMoi(ch){ const k=S.moiTren||G.chon; if(ch&&Math.random()<.5) return; S.moiTren=null; if(MOI[k].goi){ G.moi[k]=Math.max(0,(G.moi[k]||0)-1); if(!G.moi[k]) setTimeout(()=>nhac(`Hết ${MOI[k].ten.toLowerCase()} rồi, xài tạm trùn.`),2600); } veHud(); }
function nhacCan(s,l){ if(s) nhac(s,l); S.vung=.2; S.vungT=.42; setTimeout(()=>{ if(S.st==='nghi') S.vungT=0; },380); const e=S.E; e.vx=(0-e.x)*.8; e.vy=(2.6-e.y)*.8; e.vz=2.6; if(TREN_NUOC.includes(S.st)){ gon(e.x,e.y,.10); sfx.drop(); } S.ca=null; doi('nghi'); }

function dich(){ const c=canLoai,d=2.3+(c.xa-2.3)*S.pow; return [Math.sin(yaw)*d,Math.cos(yaw)*d]; }
function quang(){ const [x,y]=dich(); S.px=x+rand(-.10,.10); S.py=y+rand(-.10,.10); S.vungT=.42; S.vung=-.7; S.bz=null; sfx.cast(); doi('bay'); }
function dap(){ const x=S.px,y=S.py; const e=S.E; e.vx=e.vy=e.vz=0;
  if(!nuoc(x,y)){ sfx.thud(); nhacCan(Math.abs(yaw)>1.45?'Quay mặt ra ao rồi hẵng quăng.':'Rớt lên bờ rồi.','xau'); return; }
  if(bui(x,y)){ sfx.thud(); if(Math.random()<.35){ matMoi(); nhacCan('Vướng bụi, mất cục mồi.','xau'); } else nhacCan('Mắc trên bụi. Thả sát mép thôi.','xau'); return; }
  if(coc(x,y)){ sfx.thud(); nhacCan('Trúng cọc rồi.','xau'); return; }
  e.x=x;e.y=y;e.z=0; gon(x,y,.17); toe(x,y,.18); sfx.plop(Math.hypot(x,y)); S.fz=-.06; S.fzT=0; S.ng=1.1; S.ngT=0; S.tx=x; S.ty=y; yawT=Math.atan2(x,y); chonCa(); doi('cho');
  mot('cho','Canh cái phao. Rung nhẹ thì kệ, chìm hẳn mới giật.',5.5); }
const buoi=h=>h>=4.6&&h<9.5?0:h>=9.5&&h<15?1:h>=15&&h<18.8?2:3;
function chonCa(){ const x=S.px,y=S.py,d=sau(x,y),b=ganBui(x,y),bu=buoi(G.h),th=thinh.t>0&&Math.hypot(x-thinh.x,y-thinh.y)<2.2, mg=now-mong.t<24&&Math.hypot(x-mong.x,y-mong.y)<1.5; let W_=[],T=0;
  for(const [k,c] of Object.entries(CA)){ let w=c.hiem*c.moi[S.moiTren||G.chon]*c.gio[bu]*Math.exp(-(((d-c.sau)/.30)**2))*lerp(1,2.6*Math.exp(-b/.55)+.06,c.bui)*(1+troi.mua*.35)*(troi.kieu==='giong'?(k==='loc'||k==='tre'?1.6:.85):1)*(troi.kieu==='may'?1.12:1); if(th&&c.moi.com>1) w*=1.7; if(mg&&k===mong.l) w=w*2+25; W_.push([k,w]); T+=w; }
  let r=Math.random()*T,k='diec'; for(const [q,w] of W_){ r-=w; if(r<=0){ k=q; break; } }
  const c=CA[k]; let q=Math.pow(Math.random(),1.25-.45*Math.min(1,G.phuoc)-(mg?.3:0)-(d>.75?.15:0)); const kg=q<.6?lerp(c.kg[0],c.kg[1],q/.6):c.kg[1]+(c.kg[2]-c.kg[1])*Math.pow((q-.6)/.4,2.7); G.phuoc=Math.max(0,G.phuoc-.12);
  S.ca={...c,l:k,kg}; S.an=2.2+(-Math.log(1-Math.random()*.94))*(620/(T+45))*(th?.45:1)*(mg?.4:1)+(T<6?14:0); S.an=clamp(S.an,2.2,30); if(!G.so||!Object.keys(G.so).length) S.an=Math.min(S.an,7); S.kho=T; }
function xepRia(){ const k=S.ca.kieu,L=[]; let t=.05; const n=k==='ria'?Math.floor(rand(3,8)):k==='nang'?Math.floor(rand(1,4)):k==='loi'?Math.floor(rand(1,4)):Math.floor(rand(0,2.4)); for(let i=0;i<n;i++){ L.push({t,k:k==='nang'?'len':'nhun',a:rand(.5,1)}); t+=k==='ria'?rand(.16,.62):k==='nang'?rand(.8,1.7):rand(.5,1.6); if(Math.random()<.22) t+=rand(.8,2.4); } S.ev=L; S.chot=t+rand(.05,.5); S.gia=n>0&&Math.random()<.20; }
function giat(){ const p=S.t*1000/S.ca.cua, tot=p>.12&&p<.72; sfx.strike(); rung(40); S.vung=.1; S.vungT=.30;
  const hut=p>.85?.22:S.ca.l==='tre'?0:.03; if(Math.random()<hut){ matMoi(); nhacCan('Lưỡi không dính. Giật sớm hơn chút.','xau'); return; }
  const c=S.ca; S.F={khop:0,r:Math.hypot(S.E.x,S.E.y),a:Math.atan2(S.E.x,S.E.y),T:.4,suc:1,h:0,hT:Math.random()<.5?-1:1,doi:rand(.7,1.5),vot:0,votK:rand(1.4,2.6),cang:0,chung:0,keo:0,dinh:tot?1.25:1,xa:0,toi:0,nhay:null,luc:(.34+.32*Math.sqrt(c.kg))*c.f/canLoai.luc,nang:0};
  napCa(c.l); toe(S.E.x,S.E.y,.6); gon(S.E.x,S.E.y,.25); sfx.splash(.9,3); gatCho(); keo=null; doi('dau'); $('dten').textContent=tot?'Dính ngon lành':'Dính rồi';
  mot('nutk','Giữ nút để kéo, xoay cho vạch trùng con cá. Nút hiện Nhả thì buông tay.',7); }
function sut(s,mat=true){ sfx.lose(); rung([60,40,90]); if(mat) matMoi(); sfx.rit(0); caS.visible=false; nhacCan(s,'xau'); S.E.vz=3.4; }
function danhCa(dt){ const F=S.F,c=S.ca,px=(phim.ArrowRight?1:0)-(phim.ArrowLeft?1:0); if(px) J.a=clamp(J.a+px*dt*4,-GMAX,GMAX); else if(!giu) J.a*=1-ez(dt,1.6); if(px||!giu) veGat();
  const lech=Math.abs(J.a-F.h*GCA), khop=giu?clamp((.95-lech)/.6,-1,1):0; F.khop=lerp(F.khop,khop,ez(dt,8)); F.lai=lerp(F.lai||0,clamp(J.a/GCA,-1,1),ez(dt,7)); // xoay trúng hướng cá: dây dịu, cá mau đuối, bớt chạy ngang
  F.keo=lerp(F.keo,giu?1:0,ez(dt,9));
  F.doi-=dt; if(F.doi<=0){ F.doi=rand(.9,2.4); F.hT=Math.random()<.72?-Math.sign(F.hT||1)*rand(.55,1):rand(-.3,.3); } F.h=lerp(F.h,F.hT,ez(dt,4.5));
  F.votK-=dt; if(F.vot>0){ F.vot-=dt; if(F.vot<=0) F.votK=rand(1.5,3.6)*(1.3-.3*F.suc); } else if(F.votK<=0&&F.suc>.12){ F.vot=rand(.55,1.15)*(.6+.4*F.suc); sfx.lao(F.r,F.a); if(c.kg>.6) sfx.splash(.5+.2*Math.min(2,c.kg),F.r,F.a); toe(S.E.x,S.E.y,.4+.2*Math.min(3,c.kg)); gon(S.E.x,S.E.y,.28); rung(30); if(c.f>1.1&&Math.random()<.34&&F.r>2.8) F.nhay=0; }
  const luc=F.luc*(.34+.66*F.suc)*(F.vot>0?1.62+.03*Math.min(9,c.kg):1)*(1-(F.khop>0?.34:.20)*F.khop), ben=DAY[G.day].ben, maxR=canLoai.xa+1.2;
  let T=F.keo*(.42+.61*luc)+Math.max(0,1-F.keo)*(.06+.40*luc); T+=Math.max(0,F.r-maxR)*.9; T/=ben; F.T=lerp(F.T,T,ez(dt,3.4));
  F.suc=Math.max(0,F.suc-dt*(.030+.115*F.T*(.3+.7*F.keo)+.050*Math.max(0,F.khop))/(c.tough*(.62+.33*Math.sqrt(c.kg))*1.15));
  F.r+=dt*(F.keo*-(1.22-luc*.98)+Math.max(0,1-F.keo)*luc*.95); if(F.r<2.3&&F.suc>.30){ F.r=2.3; if(F.vot<=0&&F.votK>.2) F.votK=.2; }
  F.a+=dt*F.h*luc*(.30-.20*Math.max(0,F.khop))*3.2/Math.max(2.4,F.r);
  let x=Math.sin(F.a)*F.r,y=Math.cos(F.a)*F.r; if(!nuoc(x,y)&&F.r>2.2){ const ax=Math.abs(F.a)>.75; if(ax){ F.a-=Math.sign(F.a)*dt*.8; F.hT=-Math.sign(F.a)*.8; F.h=F.hT; } else F.r-=dt*1.4; }
  if(bui(x,y)||coc(x,y)){ F.quan=Math.max(0,(F.quan||0)+dt*(F.keo>.5?-.4:1)); if(!F.bao){ F.bao=1; nhac(bui(x,y)?'Nó chui bụi! Giữ kéo nó ra!':'Nó quấn cọc! Giữ kéo nó ra!','xau',1.8); } if(F.quan>1.5&&Math.random()<dt*.9) return sut(bui(x,y)?'Quấn vô bụi rồi, đứt dây.':'Quấn vô cọc rồi, đứt dây.'); } else { F.quan=Math.max(0,(F.quan||0)-dt*.6); if(!F.quan) F.bao=0; }
  if(F.T>.97){ F.cang+=dt*(1+2.5*clamp(F.T-1.05,0,.6)); if(F.cang>.3*F.dinh&&!F.bd){ F.bd=1; nhac('Dây sắp đứt, buông tay!','xau',1.1); rung(160); } if(Math.random()<dt*14) sfx.creak(1); if(F.cang>.95*F.dinh){ sfx.snap(); return sut(`Đứt dây! Con đó cỡ ${kgStr(c.kg*rand(.8,1.25)).replace(/,\d+/,m=>m.slice(0,2))}${F.luc/DAY[G.day].ben>1?', quá sức cần dây này':''}.`); } } else { F.cang=Math.max(0,F.cang-dt*1.1); if(!F.cang) F.bd=0; }
  if(F.T<.13){ F.chung+=dt; if(F.chung>1.7*F.dinh) return sut('Dây chùng quá, cá sút lưỡi.'); } else F.chung=Math.max(0,F.chung-dt*1.5);
  if(F.T>.8&&Math.random()<dt*5) sfx.creak(.6);
  S.E.x=lerp(S.E.x,x,ez(dt,8)); S.E.y=lerp(S.E.y,y,ez(dt,8)); S.E.z=0; if(Math.random()<dt*(1.5+luc*3)) gon(S.E.x,S.E.y,.05+.07*luc); yawT=F.a*.88;
  if(F.nhay!=null){ F.nhay+=dt/.75; if(F.nhay>=1){ F.nhay=null; caS.visible=false; toe(S.E.x,S.E.y,1); gon(S.E.x,S.E.y,.35); sfx.splash(1,F.r,F.a); } }
  if(Math.random()<dt*(.5+luc*.9)) sfx.splash(.25+.3*luc,F.r+1,F.a); sfx.rit(F.T);
$('kim').setAttribute('transform',`rotate(${(clamp(F.T/1.1,0,1)*180-90).toFixed(1)})`); $('cs').setAttribute('stroke-dasharray',`${(F.suc*100).toFixed(1)} 200`); $('huongca').setAttribute('transform',`rotate(${(F.h*GCA*57.2958).toFixed(1)})`); if(Math.abs(F.h)>.12) $('caI').setAttribute('transform',`scale(${F.h>0?1:-1} 1)`); $('gat').classList.toggle('khop',giu&&lech<.36); const vt=F.cang>.05?'Buông tay ra!':S.nha?'Căng quá, buông chút':F.vot>0?'Cá lao!':F.T<.15?'Chùng dây, giữ lại':giu&&F.khop<-.2?'Xoay theo con cá':F.suc<.3?'Cá đuối rồi, kéo vô':'Đang dìu'; if($('dten').textContent!==vt&&S.t>1) $('dten').textContent=vt;
  const hd=`cách bờ ${Math.max(.5,F.r-1.2).toFixed(1).replace('.',',')} m`; if($('mui').textContent!==hd) $('mui').textContent=hd; nutDau();
  if(F.r<=2.34&&F.suc<=.30){ S.tu=[S.E.x,S.E.y]; toe(S.E.x,S.E.y,1); gon(S.E.x,S.E.y,.35); sfx.splash(1.1,2); sfx.rit(0); rung([30,30,60]); napCa(c.l); doi('len'); } }

// ---------- cảnh góc nhìn thứ nhất ----------
function batMoc(){ if(S.st!=='nghi') return; G.nmoc++; ['L0','H0','R0','R_'+G.chon,'H_'+G.chon].forEach(k=>anhT(`tay/${k}.webp`)); giu=false; doi('moc'); }
const GY=.187; // tâm ảnh tay gỡ cá thấp hơn đầu ngón (m)
const tocMoc=()=>G.nmoc>6?1.7:1.15;
/** nhảy qua cảnh đang diễn */
function boQua(){ const s=S.st; if(s==='moc'){ S.moiTren=G.chon; giauTay(); xongCanh(); } else if(s==='go'&&S.t>.5){ S.t=Math.max(S.t,2.9); } else if((s==='xo'||s==='ao')&&S.t>1.2){ giauTay(); xongCanh(); } }
function xongCanh(){ giauTay(); caS.visible=false; S.ca=null; S.vungT=0; const e=S.E; e.x=TIP.x; e.y=-TIP.z; e.z=TIP.y-1; e.vx=e.vy=e.vz=0; pitT=-.10; yawT=S.st==='moc'?null:.02; $('pcard').classList.add('an'); doi('nghi'); veHud(); luu(); }
/** khung cầm cá trong tay: vị trí, cỡ ảnh */
function khungCa(){ const l=S.ca.l,q=TAY[l],w=G.huong==='doc'?Math.min(W*1.04,H*.62):Math.min(W*.60,H*1.18),h=w*.86; return {q,w,h,x:G.huong==='doc'?W*.52:W*.33,y:H-h*.5+10-(G.huong==='doc'?Math.max(160,H*.21)*(S.st==='go'?em(2.05,2.4,S.t):1):0)}; }
function canhMoc(dt){ const t=S.t*tocMoc(), w=Math.max(W*1.25,H*(G.huong==='doc'?1.05:1.9)), h=w*.56, x=W*.5,y=G.huong==='doc'?H*.60:H*.52; const vao=em(0,.42,t),ra=em(1.72,2.1,t), ry=(1-vao)*h*.55+ra*h*.9, tho=Math.sin(now*2.1)*1.6;
  const T=k=>anhT(`tay/${k}.webp`), k=G.chon, dam=em(.78,.98,t)*(1-em(.98,1.08,t))+em(1.08,1.24,t)*(1-em(1.24,1.32,t))*.6, xongM=t>1.30;
  dat(moiS,T(xongM?'H_'+k:'H0'),x+tho*.4,y+ry*.9+tho+dam*3,w,h,dam*.012,vao*(1-em(1.95,2.12,t))); dat(tayT,T('L0'),x-(1-vao)*W*.25-ra*W*.2+tho*.4,y+ry+tho+dam*3,w,h,dam*.012,1);
  const px=lerp(W*.55,W*.07,em(.10,.72,t))-W*.07*em(.72,.92,t)+ (xongM?em(1.34,1.8,t)*W*.6:0), py=lerp(H*.34,h*.10,em(.10,.72,t))*(1-em(.72,.92,t))+h*.055*(1-em(1.30,1.34,t)*.3)+(xongM?em(1.34,1.8,t)*H*.34:0); dat(tayP,T(xongM?'R0':'R_'+k),x+px-dam*w*.012,y+py+tho*.8-dam*w*.006,w,h,-.05*em(.72,.98,t)+dam*.05,1);
  if(!S.b&&t>.80){ S.b=1; sfx.moc(); rung(15); } if(S.b===1&&t>1.32){ S.b=2; S.moiTren=k; sfx.drop(); } if(t>2.14) xongCanh(); }
function canhGo(dt){ const c=S.ca,K=khungCa(),{q,w,h,x,y}=K,t=S.t; const vao=S.st==='tay'?1:em(0,.5,t), giay=S.st==='go'?Math.max(0,1-Math.abs(((t*.9)%1.5)-.4)*2.2)*(t<2.2?1:.35):Math.max(0,Math.sin(now*1.1)-.86)*4; const g=Math.sin(now*24)*giay;
  if(giay>.5&&!S.gi){ S.gi=1; sfx.giay(.35+.25*Math.min(1.4,c.kg)); rung(20); } if(giay<.1) S.gi=0;
  const X=x+g*2.2,Y=y+(1-vao)*h*.9+Math.sin(now*1.7)*2+giay*3; cam1.u.uBx.value=.60; cam1.u.uBe.value.set(g*.05,g*.20,1,0); const roi=t>1.72||S.st==='tay'; dat(cam1,anhT(`ca/${roi?'n':'g'}_${c.l}.webp`),X,Y,w,h,g*.006,1);
  if(S.st==='go'){ const pw=w*1.05/q.w,ph=pw*.56,mx=X+(q.mx-.5)*w,my=Y+(q.my-.5)*h; const toi=em(.75,1.2,t),keoR=em(1.72,2.2,t),van=Math.sin(t*26)*em(1.2,1.3,t)*(1-em(1.65,1.72,t)); const rx=mx+lerp(W*.5,w*.004,toi)+keoR*W*.12+(keoR>.5?(keoR-.5)*W*.9:0),ry_=my+lerp(H*.5,0,toi)-em(1.72,1.95,t)*h*.13+em(1.95,2.35,t)*H*.6; dat(tayP,anhT(`tay/${roi?'Gh':'G0'}.webp`),rx+van*2.4,ry_+van*1.2+w*GY/q.w,pw,ph,van*.05-.05*(1-keoR),t>.7?1:0);
    if(!S.b&&t>1.25){ S.b=1; sfx.go(); rung([12,40,12]); } if(S.b===1&&t>1.72){ S.b=2; sfx.drop(); } if(S.b===2&&t>2.05){ S.b=3; tamGiay(); } if(t>2.4){ tayP.visible=false; doi('tay'); } } }
function tamGiay(){ const c=S.ca,s=G.so[c.l],moi=!s,ky=s&&c.kg>s.max,khungL=c.kg>CA[c.l].kg[1]*2.2; G.so[c.l]={n:(s?.n||0)+1,max:Math.max(s?.max||0,c.kg)}; matMoi(); const it=S.it={l:c.l,kg:+c.kg.toFixed(3)}; luu();
  $('pcard').innerHTML=`${moi?'<span class="dm">Lần đầu gặp</span>':ky?'<span class="dm">Kỷ lục mới</span>':khungL?'<span class="dm">Hàng khủng</span>':''}<h2>${c.ten}</h2><div class="so"><div><b>${kgStr(c.kg)}</b><span>nặng</span></div><div><b>${Math.round(dai(c.l,c.kg)*118)} cm</b><span>dài</span></div><div><b>${tienStr(giaCa(it))}</b><span>giá chợ</span></div></div><p>${c.kg<CA[c.l].kg[0]*2?'Còn nhỏ xíu. Thả về ao, lần sau dễ gặp con lớn.':'Thả về ao thì lần sau dễ gặp con lớn hơn.'}</p><div class="h2n"><button class="nut" id="c1">Thả vô xô</button><button class="nut phu" id="c2">Thả về ao</button></div>`;
  $('pcard').classList.remove('an'); sfx.win(moi||ky||khungL); $('c1').onclick=()=>{ if(S.st==='xo'||S.st==='ao') return; $('pcard').classList.add('an'); doi('xo'); }; $('c2').onclick=()=>{ if(S.st==='xo'||S.st==='ao') return; $('pcard').classList.add('an'); doi('ao'); }; }
/** thả cá: xuống xô hoặc xuống mép nước */
function canhTha(dt){ const doc=G.huong==='doc',dl=doc?.30:.05; const c=S.ca,xo=S.st==='xo',t=S.t,K=khungCa(),{w,h,x,y}=K; if(!S.b){ S.b=1; yawT=xo?XO.yaw:.0; pitT=xo?XO.pitch+dl:-.62+dl; }
  const di=em(.15,.85,t); const tx=W*.5, sc=lerp(1,doc?.92:.84,di), ex=lerp(x,tx+w*.03,di), ey=lerp(y,H-h*sc*.5+8,di); const nha=t>1.0;
  cam1.u.uBe.value.set(Math.sin(now*22)*.06,0,1,0); if(!nha) dat(cam1,anhT(`ca/n_${c.l}.webp`),ex,ey,w*sc,h*sc,-.10*di,1); else cam1.visible=false;
  if(nha){ const f=clamp((t-1.0)/.34,0,1), L=w*sc*TAY[c.l].L*1.36/TAY[c.l].w, co_=lerp(1,xo?(doc?.42:.36):.45,f), dg=_v.copy(xo?XO.mg:DAT).project(cam), cy=lerp(ey-h*sc*.10,(1-dg.y)/2*H,f*f); const cx=lerp(ex,(1+dg.x)/2*W,f); caR.u.uBx.value=.5; caR.u.uBe.value.set(Math.sin(now*30)*.22,Math.sin(now*30)*.12,1,0); dat(caR,anhT(`ca/s_${c.l}.webp`),cx,cy,-L*co_,L*co_*.56,lerp(-.1,xo?-.75:-.55,f),f<1?1-em(.86,1,f)*.8:0);
    if(f>=1&&S.b===1){ S.b=2; caR.visible=false; if(xo){ sfx.voxo(.75+.25*Math.min(1,c.kg)); xoGon=1; G.gio.push(S.it); veHud(); rung(35); botXo(); } else { sfx.thanuoc(); const px=.12,py=1.9; gon(px,py,.34); toe(px,py,.9); setTimeout(()=>gon(px+.1,py+.4,.16),320); G.phuoc=Math.min(1,G.phuoc+.22+.12*Math.sqrt(c.kg)); S.boi=0; rung(25); nhac('Nó quẫy một cái rồi lặn mất.','tot'); } } }
  if(!xo&&S.boi!=null&&S.b>=2){ S.boi+=dt; U.uFish.value[0].set(.12+S.boi*.35,1.9+S.boi*1.5,1.2,clamp(dai(c.l,c.kg)*1.5,.25,2)*(1-em(.9,1.5,S.boi))); }
  if(xo&&S.b===2&&t>1.75){ S.b=3; sfx.giayxo(.6); xoGon=.8; } if(t>(xo?3.0:2.7)){ S.boi=null; if(xo&&G.gio.length===3) setTimeout(()=>mot('cho3','Xô có cá rồi. Bấm túi chợ ở góc phải để bán.'),900); xongCanh(); } }
function botXo(){ for(let i=0;i<34;i++){ const b=botV[botI++%NB],a=rand(0,6.28),s=rand(.1,.7),v=XO.diem(XO.cx+rand(-.05,.05),XO.cy+.03,_v); const k=.93; b.x=v.x*k;b.y=-v.z*k;b.z=EYE+(v.y-EYE)*k; b.vx=Math.cos(a)*s;b.vy=Math.sin(a)*s;b.vz=rand(.8,2.1);b.t=.6; b.san=b.z-.1; } }

// ---------- vòng lặp ----------
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3(),_d=new THREE.Vector3(),TIP=new THREE.Vector3(),BASE=new THREE.Vector3(),LOAD=new THREE.Vector3(); const pts=Array.from({length:NS+1},()=>new THREE.Vector3());
const COS=Array.from({length:NC+1},(_,j)=>Math.cos(j/NC*Math.PI*2)),SIN=Array.from({length:NC+1},(_,j)=>Math.sin(j/NC*Math.PI*2));
function veCan(dt){ const ty=Math.tan(fov*Math.PI/360),tx=ty*cam.aspect,doc=cam.aspect<1; { const cat=CANH.includes(S.st)||S.nhinXo>0; S.cat=lerp(S.cat,cat?1:0,ez(dt,cat?9:5)); } BASE.set(doc?tx*.80:Math.min(tx*.62,ty*1.15),-ty*(1.16+S.cat*2.2),-1).multiplyScalar(.92);
  _b.set((doc?-.05:.05)*tx,Math.min(ty*.50,.30)-S.cat*1.3,-1).multiplyScalar(4.3); _b.sub(BASE); const L=_b.length(); _b.normalize(); S.vung=lerp(S.vung,S.vungT,ez(dt,S.st==='ngam'?6:13)); if(S.st==='bay'&&S.t>.32) S.vungT=lerp(S.vungT,.05,ez(dt,5)); if(TREN_NUOC.includes(S.st)) S.vungT=.06;
  if(S.st==='dau') S.vungT=-.10-.16*S.F.keo; if(S.st==='len') S.vungT=-.30;
  const f=S.vung+lagP*.5+Math.sin(now*.9)*.004, g=lagY*.55+Math.sin(now*.63)*.004+(S.st==='dau'?(S.F.lai||0)*-.26:0); _b.applyAxisAngle(_c.set(1,0,0),-f).applyAxisAngle(_c.set(0,1,0),g);
  cam.updateMatrixWorld(); BASE.applyMatrix4(cam.matrixWorld); _b.transformDirection(cam.matrixWorld);
  LOAD.set(0,-.10,0); const e=S.E; if(S.st==='dau'){ V3(e.x,e.y,-.1,_d); _d.sub(_a.copy(BASE).addScaledVector(_b,L)).normalize(); LOAD.copy(_d).multiplyScalar(.12+1.25*Math.min(1.15,S.F.T)); } else if(S.st==='len'){ LOAD.set(0,-.35-.5*Math.min(1.3,Math.sqrt(S.ca.kg)*.5),0); } else if(S.st==='ngam'||S.st==='bay') LOAD.addScaledVector(cam.up,clamp((S.vungT-S.vung)*-.7,-.5,.5));
  S.cong.lerp(LOAD,ez(dt,9)); const bd=S.cong.length();
  for(let i=0;i<=NS;i++){ const s=T_(i),p=pts[i]; p.copy(BASE).addScaledVector(_b,L*(s-.10*bd/L*s*s*s)).addScaledVector(S.cong,Math.pow(s,2.5)); }
  TIP.copy(pts[NS]); can.visible=S.cat<.98; if(!can.visible) return;
  // vỏ cần: từng vòng tròn dọc theo đường cong
  const A=can.geometry.attributes,P=A.position.array,Q=A.nor.array,R=A.tan.array,K=canK,rr=K.r, px=ty*2/(H*tl),cx=cam.position.x,cy=cam.position.y,cz=cam.position.z; _d.setFromMatrixColumn(cam.matrixWorld,0); let q=0;
  for(let i=0;i<K.n;i++){ const s=K.s[i],w=Math.pow(s,2.5),l=L*(s-.10*bd/L*s*s*s); const x=BASE.x+_b.x*l+S.cong.x*w,y=BASE.y+_b.y*l+S.cong.y*w,z=BASE.z+_b.z*l+S.cong.z*w; const r=rr[i]=Math.max(beCan(s)*K.k[i],px*Math.hypot(x-cx,y-cy,z-cz)*1.35);
    _a.copy(_b).multiplyScalar(L*(1-.30*bd/L*s*s)).addScaledVector(S.cong,2.5*Math.pow(s,1.5)).normalize(); _c.copy(_d).addScaledVector(_a,-_d.dot(_a)).normalize(); const ex=_a.y*_c.z-_a.z*_c.y,ey=_a.z*_c.x-_a.x*_c.z,ez_=_a.x*_c.y-_a.y*_c.x;
    const i0=Math.max(0,i-1),dr=i?clamp((r-rr[i0])/(L*(s-K.s[i0])+1e-5),-1.2,1.2):0, ox=K.x[i],oy=K.y[i];
    for(let j=0;j<=NC;j++){ const c=COS[j],n=SIN[j],nx=_c.x*c+ex*n,ny=_c.y*c+ey*n,nz=_c.z*c+ez_*n; P[q]=x+nx*r+_c.x*ox+ex*oy; P[q+1]=y+ny*r+_c.y*ox+ey*oy; P[q+2]=z+nz*r+_c.z*ox+ez_*oy; Q[q]=nx-_a.x*dr; Q[q+1]=ny-_a.y*dr; Q[q+2]=nz-_a.z*dr; R[q]=_a.x; R[q+1]=_a.y; R[q+2]=_a.z; q+=3; } }
  A.position.needsUpdate=A.nor.needsUpdate=A.tan.needsUpdate=true; const n=U.uSunDir.value; canM.uniforms.uNang.value.set(n.x,n.z,-n.y); }
function vePhao(dt){ const e=S.E,st=S.st, tx=TIP.x,ty=-TIP.z,tz=TIP.y;
  if(TREO.includes(st)){ const L=1.25; const n=3,h=dt/n; for(let i=0;i<n;i++){ e.vz-=6.5*h; const k=1-1.6*h; e.vx*=k;e.vy*=k;e.vz*=k; e.vx+=Math.sin(now*1.1)*U.uWind.value*.10*h; e.x+=e.vx*h;e.y+=e.vy*h;e.z+=e.vz*h; const dx=e.x-tx,dy=e.y-ty,dz=e.z-tz,d=Math.hypot(dx,dy,dz)||1; if(d>L){ const m=(L-d)/d*Math.min(1,h*26+.05*(d>L*2?0:1)); e.x+=dx*m;e.y+=dy*m;e.z+=dz*m; const vr=(e.vx*dx+e.vy*dy+e.vz*dz)/d; if(vr>0){ e.vx-=vr*dx/d; e.vy-=vr*dy/d; e.vz-=vr*dz/d; } } } S.ng=lerp(S.ng,0,ez(dt,6)); }
  else if(st==='bay'){ if(!S.bz) S.bz=[e.x,e.y,e.z]; const t=clamp((S.t-.10)/.72,0,1); e.x=lerp(S.bz[0],S.px,t); e.y=lerp(S.bz[1],S.py,t); e.z=lerp(S.bz[2],0,t)+Math.sin(t*3.1416)*1.15; S.ng=t*2; if(t>=1) dap(); }
  let z=0; const on=TREN_NUOC.includes(st); if(on){ S.fz=lerp(S.fz,S.fzT,ez(dt,st==='an'?11:16)); S.ng=lerp(S.ng,S.ngT,ez(dt,7)); e.x=lerp(e.x,S.tx,ez(dt,3)); e.y=lerp(e.y,S.ty,ez(dt,3)); z=S.fz+Math.sin(now*1.9)*.0035*(1+troi.mua); e.z=0; }
  const dau=st==='dau', d=Math.hypot(e.x,e.y,EYE-e.z), k=on||st==='bay'?clamp(d*.50,1.4,5)*(fov/46):1.1; phao.visible=st!=='len'&&!dau&&!CANH.includes(st)&&!(S.nhinXo>0); day.visible=!CANH.includes(st)&&!(S.nhinXo>0); phaoG.visible=on;
  V3(e.x,e.y,e.z+z*1.0+(on?.012*k:0),phao.position); phao.scale.setScalar(k); phao.rotation.set(0,0,S.ng+(on?Math.sin(now*1.3)*.05:0)); phaoG.position.copy(phao.position); phaoG.position.y*=-1; phaoG.scale.set(k,-k,k); phaoG.rotation.set(0,0,-phao.rotation.z);
  catTren.constant=on?0:9; const den=G.den&&U.uNight.value>.2; phao.dau.material.emissive.setHex(den?0x4dff6a:0xe23322); phao.dau.material.emissiveIntensity=den?2.4:.12+.10*(1-U.uNight.value); U.uLamp.value.set(e.x,e.y,den&&on&&S.fz>-.07?U.uNight.value*.5:0);
  // dây
  const A=dayG.attributes.position.array; let ex=e.x,ey=e.y,ez2=on?.02:e.z+.10; if(st==='len'){ ex=caS.position.x; ey=-caS.position.z; ez2=(S.mieng||1)-.03; } if(dau) ez2=-.03; const sag=dau?.04:st==='bay'?.5:on?.13:.0; for(let i=0;i<NL;i++){ const t=i/(NL-1); A[i*3]=lerp(tx,ex,t); A[i*3+2]=-lerp(ty,ey,t); A[i*3+1]=Math.max(on?.004:-9,lerp(tz,ez2,t)-sag*4*t*(1-t)*(on?(1-.3*t):1)); } dayG.attributes.position.needsUpdate=true; }
function veCaLen(){ const c=S.ca; caS.u.uBe.value.set(0,0,0,0);
  if(S.st==='len'){ const t=clamp(S.t/.9,0,1),k=t*t*(3-2*t),L=dai(c.l,c.kg), R=Math.max(1.55,L*2.5), yw=yaw-.05; const x=lerp(S.tu[0],Math.sin(yw)*R,k),y=lerp(S.tu[1],Math.cos(yw)*R,k),zt=lerp(.05,EYE-.05+L*.42,k); S.mieng=zt+.05*L; const T=anhT(`ca/t_${c.l}.webp`); caS.visible=!!T.xong; caS.u.t.value=T; const f=Math.floor(now*lerp(20,11,clamp(S.t/1.7,0,1)))%16; caS.u.uO.value.set((f%4)/4+.001,1-(Math.floor(f/4)+1)/4+.001,.248,.248); V3(x,y,zt-.60*L,caS.position); caS.scale.set(1.36*L*.5625,1.36*L,1); caS.rotation.set(0,-yaw,Math.sin(now*2.1)*.05*k,'YXZ'); if(Math.random()<.5){ const b=botV[botI++%NB]; Object.assign(b,{x:x+rand(-.05,.05),y,z:zt-L*rand(.3,1.1),vx:0,vy:0,vz:0,t:.7,san:0}); } S.dx=x; if(S.b!==1&&S.t>.35){ S.b=1; sfx.nhogiot(); sfx.giay(.4); } }
  else if(S.st==='dau'&&S.F.nhay!=null){ const t=S.F.nhay,L=dai(c.l,c.kg),T=anhT(`ca/s_${c.l}.webp`); caS.visible=!!T.xong; caS.u.t.value=T; caS.u.uO.value.set(0,0,1,1); caS.u.uBx.value=.4; caS.u.uBe.value.set(Math.sin(now*26)*.35,Math.sin(now*26)*.12,1,0); V3(S.E.x+(t-.5)*.7*Math.sign(S.F.h||1),S.E.y,Math.sin(t*3.1416)*(.35+L*.5)-.08,caS.position); caS.scale.set((S.F.h>0?-1:1)*1.36*L,1.36*L*.56,1); caS.rotation.set(0,-yaw,(S.F.h>0?1:-1)*(1-t*2)*.9,'YXZ'); }
  else caS.visible=false; }

const KIEU={nang:{ten:'nắng',may:[.18,.45],mua:0,ic:'nang'},may:{ten:'nhiều mây',may:[.95,1],mua:0,ic:'may'},mua:{ten:'mưa nhỏ',may:[1,1],mua:[.22,.42],ic:'mua'},giong:{ten:'mưa giông',may:[1,1],mua:[.82,1],ic:'set'}};
function doiTroi(k){ if(!k){ const r=Math.random(); k=troi.kieu==='nang'?(r<.55?'may':r<.80?'mua':'nang'):troi.kieu==='may'?(r<.35?'nang':r<.70?'mua':'giong'):troi.kieu==='mua'?(r<.4?'giong':r<.75?'may':'nang'):(r<.6?'mua':'may'); } const q=KIEU[k]; if(k!==troi.kieu&&dangChoi) nhac({nang:U.uNight.value>.3?'Mây tan rồi, trời đầy sao.':'Trời hửng nắng.',may:'Mây kéo tới, trời dịu xuống.',mua:'Lắc rắc mưa rồi. Cá siêng ăn hơn đó.',giong:'Mưa giông! Cá lóc, cá trê ra kiếm ăn.'}[k]); troi.kieu=k; troi.mayT=rand(...q.may); troi.muaT=q.mua?rand(...q.mua):0; troi.het=k==='giong'?rand(70,130):rand(120,260); }
function troiDat(dt){ if(!mo) G.h=(G.h+dt*(G.h>19.5||G.h<4.2?.034:.021))%24; if(!mo&&G.troi==='tu'&&(troi.het-=dt)<=0) doiTroi(); troi.mua=lerp(troi.mua,troi.muaT,ez(dt,.28)); troi.may=lerp(troi.may,troi.mayT,ez(dt,.22));
  // sấm chớp: chớp dịu, cách nhau xa
  if(troi.kieu==='giong'&&troi.mua>.6&&(troi.sam-=dt)<=0){ troi.sam=rand(9,22); const xa=rand(.3,3.2); if(!itChop) troi.chop=1.05-xa*.22; sfx.sam(xa,clamp(1.15-xa*.24,.3,1)); if(xa<1) rung([0,300,120]); } troi.chop=Math.max(0,troi.chop-dt*2.4);
  let i=0; while(TROI[i+1].h<=G.h) i++; const a=TROI[i],b=TROI[i+1],t=(G.h-a.h)/(b.h-a.h),m=troi.mua, u=clamp((troi.may-.35)/.6,0,1), ch=troi.chop*(.55+.45*Math.sin(troi.chop*24)); const v=(k,n,f=1,g=null)=>{ const o=U[n].value; o.set(...a[k].map((q,j)=>lerp(q,b[k][j],t)*f)); if(g){ const l=(o.x+o.y+o.z)/3; o.lerp(_a.set(l*g[0],l*g[1],l*g[2]),Math.max(m,u*.8)*.85); } };
  const bm=.72+.28*Math.sin(now*.045+Math.sin(now*.021)*2), sn=(1-m)**2*(1-u*.90)*(u<.7&&troi.may>.25?bm:1); v('amb','uAmb',(1-.34*m)*(1-.12*u),[.97,1,1.03]); v('sun','uSun',sn); v('hz','uHz',1-.3*m,[.96,1,1.04]); v('zen','uZen',1+.15*m,[.96,1,1.05]); v('hor','uHor',(1-.35*m)*(1-.16*u),[.97,1,1.03]); v('cl','uCl',(1-.42*m)*(1-.27*u),[.97,1,1.03]); const s=(k)=>lerp(a[k],b[k],t);
  U.uHaze.value=s("haze")+m*.0032; U.uExp.value=s('exp')*(1.05+.12*m+.17*u); U.uNight.value=s('night'); U.uGlow.value=s('glow'); U.uDisc.value=s('disc')*(1-m)*(1-u); U.uDen.value=clamp((U.uNight.value-.25)/.5,0,1)*.85; U.uCloud.value=clamp(troi.may+.06*Math.sin(now*.03),0,1); if(ch>0){ for(const [k,f] of[['uAmb',.55],['uHor',.32],['uCl',.6],['uHz',.25]]) U[k].value.addScalar(ch*f*(1-.45*U.uNight.value)); } U.uRain.value=m; const gio=.5+.32*Math.sin(now*.11)+.18*Math.sin(now*.37)+m*.8+u*.15; U.uWind.value=gio; U.uWave.value=.0038+.0088*gio;
  const e=U.uExp.value,A=U.uAmb.value,N=U.uSun.value; hemi.color.setRGB(A.x*e,A.y*e,A.z*e); hemi.groundColor.setRGB(A.x*e*.42,A.y*e*.42,A.z*e*.30); hemi.intensity=2.7; nang.color.setRGB(N.x*e,N.y*e,N.z*e); nang.intensity=1.5; const l=clamp((A.x+A.y+A.z)/3*e*1.05+.05,0,1); botM.color.setRGB(l,l,l*1.02); dayM.color.setRGB(l*.95,l*.97,l*.94); dayM.opacity=.35+.3*l;
  const hh=Math.floor(G.h),mm=Math.floor((G.h-hh)*6)*10,tx=`${hh}:${String(mm).padStart(2,'0')}`; if($('dh').textContent!==tx||troiDat.q!==troi.kieu){ troiDat.q=troi.kieu; $('dh').textContent=tx; const dem=U.uNight.value>.3,k=KIEU[troi.kieu]; $('troi').innerHTML=`<use href="#i-${troi.kieu==='nang'&&dem?'trang':k.ic}"/>`; $('tl').textContent=troi.kieu==='nang'?(dem?'trời quang':G.h<6.2?'rạng đông':G.h>17.2?'hoàng hôn':'nắng'):k.ten; }
  huong(yaw); if((troiDat.k=(troiDat.k||0)+dt)>.5){ troiDat.k=0; ambience({dem:U.uNight.value,mua:m,gio:clamp(gio,0,1.4),h:G.h}); } }
function nuocDong(dt){ for(let i=0;i<14;i++){ const r=RIP[i],a=now-r.t; U.uRip.value[i].set(r.x,r.y,a,a<6?r.w:0); }
  // bóng cá lượn
  bong.forEach((b,i)=>{ b.t+=dt; const v=.10+.05*b.w; b.a+=Math.sin(b.t*.4+i*2)*dt*.35; const x=b.x+Math.cos(b.a)*v*dt,y=b.y+Math.sin(b.a)*v*dt; if(!nuoc(x+Math.cos(b.a)*.8,y+Math.sin(b.a)*.8)) b.a+=dt*1.6; else{ b.x=x;b.y=y; } const hien=Math.sin(b.t*.21+i*2.1)>.15?1:0; b.s=lerp(b.s,hien*b.w,ez(dt,.8)); if(!nuoc(b.x,b.y)){ b.x=rand(-5,5); b.y=rand(6,17); } U.uFish.value[i+1].set(b.x,b.y,b.a,b.s>.03?b.s:0); });
  if(S.st==='dau'){ const F=S.F; U.uFish.value[0].set(S.E.x,S.E.y,F.h>0?-F.a*.6:Math.PI-F.a*.6,clamp(dai(S.ca.l,S.ca.kg)*1.7,.3,2.2)); } else if(S.st==='an'||S.st==='ria') U.uFish.value[0].set(S.tx+.1,S.ty+.06,Math.sin(S.t)*.8,clamp(dai(S.ca.l,S.ca.kg)*.8,.12,1)); else if(S.boi==null) U.uFish.value[0].w=0;
  mong.ke-=dt; if(mong.ke<=0){ mong.ke=rand(16,38); for(let q=0;q<20;q++){ const a=rand(-.75,.75),r=rand(3,canLoai.xa); const x=Math.sin(a)*r,y=Math.cos(a)*r; if(nuoc(x,y)&&!bui(x,y)&&!coc(x,y)){ const d=sau(x,y),L=Object.entries(CA).filter(([,c])=>Math.abs(c.sau-d)<.32&&c.gio[buoi(G.h)]>.5); if(!L.length) break; mong.l=L[Math.floor(Math.random()*L.length)][0]; Object.assign(mong,{x,y,t:now}); gon(x,y,.16); setTimeout(()=>gon(x+.12,y,.10),260); sfx.splash(.3,r+2,a); if(S.st==='nghi') mot('mong','Có con vừa ăn móng kìa. Quăng tới chỗ nước gợn đó thử.',5); break; } } }
  thinh.t=Math.max(0,thinh.t-dt); U.uBait.value.set(thinh.x,thinh.y,1.5,clamp(thinh.t/20,0,1));
  for(let i=0;i<NB;i++){ const b=botV[i]; if(b.t>0){ b.t-=dt; b.vz-=7.5*dt; b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt; if(b.z<(b.san||0)&&b.vz<0){ b.t=0; if(!b.san&&Math.random()<.10) gon(b.x,b.y,.03); b.san=0; } } const h=b.t>0?b.z:-99; botP[i*3]=b.x;botP[i*3+1]=h;botP[i*3+2]=-b.y; } botG.attributes.position.needsUpdate=true;
  const nn=U.uNight.value*(1-U.uRain.value); dom.visible=nn>.05; if(dom.visible){ for(let i=0;i<NF;i++){ const f=domS[i],a=f.a+Math.sin(now*.13+f.p)*.16,r=f.r+Math.sin(now*.21+f.p*2)*.8; domP[i*3]=Math.sin(a)*r;domP[i*3+2]=-Math.cos(a)*r;domP[i*3+1]=f.z+Math.sin(now*.5+f.p*3)*.35; const l=Math.max(0,Math.sin(now*1.4+f.p*5))**3*nn; domC[i*3]=.75*l;domC[i*3+1]=1.*l;domC[i*3+2]=.25*l; } domG.attributes.position.needsUpdate=true; domG.attributes.color.needsUpdate=true; } }
function luat(dt){ if(mo) return; S.t+=dt; const s=S.st;
  if(s==='nghi'){ if(S.nhinXo>0){ S.nhinXo-=dt; yawT=XO.yaw; pitT=XO.pitch+.02; if(S.nhinXo<=0){ yawT=.02; pitT=-.1; } } else if(S.t>.55&&S.moiTren!==G.chon&&!keo&&Math.abs(yaw)<1.3) batMoc(); }
  if(s==='moc') canhMoc(dt); else if(s==='go'||s==='tay') canhGo(dt); else if(s==='xo'||s==='ao') canhTha(dt);
  if(s==='ngam'){ const c=(S.t*.62)%2; S.pow=c<1?c:2-c; const [x,y]=dich(),ok=nuoc(x,y)&&!bui(x,y)&&!coc(x,y); vongN.visible=true; V3(x,y,.01,vongN.position); const k=.10+.022*Math.hypot(x,y); vongN.scale.set(k,k,k); vongN.material.color.setHex(ok?0xf7eed8:0xff4a30); act.style.setProperty('--p',S.pow.toFixed(3)); pitch=lerp(pitch,-.17,ez(dt,2)); } else vongN.visible=false;
  if(s==='cho'){ if(S.t>S.an){ xepRia(); doi('ria'); S.evi=0; } else if(S.t>17&&!S.nhacl){ S.nhacl=1; if(S.kho<30) nhac('Chỗ này coi bộ vắng. Đổi mồi hoặc quăng chỗ khác thử.'); } } else if(s!=='ria') S.nhacl=0;
  if(s==='ria'){ const v=S.ev[S.evi]; if(v&&S.t>=v.t){ S.evi++; if(v.k==='nhun'){ S.fzT=-.030*v.a-.012; setTimeout(()=>{ if(S.st==='ria') S.fzT=0; },90+70*v.a); S.ngT=rand(-.16,.16); sfx.nib(Math.hypot(S.tx,S.ty)); gon(S.tx,S.ty,.035+.035*v.a); } else { S.fzT=.030*v.a; S.ngT=rand(-.3,.3); setTimeout(()=>{ if(S.st==='ria'){ S.fzT=0; S.ngT=0; } },430); gon(S.tx,S.ty,.04); sfx.nib(Math.hypot(S.tx,S.ty)); } rung(12); }
    if(S.t>S.chot){ if(S.gia){ S.fzT=0;S.ngT=0; if(Math.random()<.42){ matMoi(); doi('hetmoi'); S.ngT=.5; nhac('Phao im re, chắc nó rỉa hết mồi rồi.'); } else { S.an=rand(2.5,8); doi('cho'); } } else { const k=S.ca.kieu; doi('an'); rung([25,20,25]); S.huong=rand(0,6.28); if(k==='nang'){ S.fzT=.055; S.ngT=1.35; gon(S.tx,S.ty,.08); } else { S.fzT=k==='phut'?-.42:-.22; sfx.dip(Math.hypot(S.tx,S.ty)); gon(S.tx,S.ty,k==='phut'?.24:.13); if(k==='phut') toe(S.tx,S.ty,.22); } } } }
  if(s==='an'){ const c=S.ca,p=S.t*1000/c.cua; if(c.kieu==='nang'&&p>.55&&S.fzT>0){ S.fzT=-.25; S.ngT=.5; sfx.dip(Math.hypot(S.tx,S.ty)); gon(S.tx,S.ty,.13); } if(c.kieu==='loi'){ S.tx+=Math.cos(S.huong)*dt*.75; S.ty+=Math.sin(S.huong)*dt*.55; S.fzT=-.07-.16*p; S.ngT=Math.cos(S.huong)*-.7; } if(p>1){ S.fzT=0;S.ngT=0; if(Math.random()<.72){ matMoi(); doi('hetmoi'); S.ngT=.45; nhac('Trễ rồi, nó nuốt mồi chạy mất.','xau'); } else { S.an=rand(3,9); doi('cho'); nhac('Nó nhả ra rồi. Còn mồi, chờ tiếp.'); } } }
  if(s==='dau') danhCa(dt); if(s==='len'&&S.t>1.75) doi('go'); }
function nhin(dt){ if(!keo){ yaw+=vyaw*dt; pitch+=vpit*dt; vyaw*=Math.exp(-dt*5); vpit*=Math.exp(-dt*5); } if(phim.ArrowLeft&&S.st!=='dau') yaw-=dt*.9; if(phim.ArrowRight&&S.st!=='dau') yaw+=dt*.9; if(phim.ArrowUp&&S.st!=='dau') pitch+=dt*.6; if(phim.ArrowDown&&S.st!=='dau') pitch-=dt*.6;
  const doc=cam.aspect<1, xa=TREN_NUOC.includes(S.st); const goc=doc?72:54, nx=S.st==='xo'||(S.st==='nghi'&&S.nhinXo>0); const d=Math.hypot(S.E.x,S.E.y); fovT=xa?lerp(goc*.80,goc*.50,clamp((d-2.5)/9,0,1)):S.st==='dau'?goc*.92:nx?(doc?(S.st==='xo'?46:34):(S.st==='xo'?25:17)):S.st==='ao'?goc*.9:goc; fov=lerp(fov,fovT,ez(dt,nx?4:2.2));
  if(yawT!=null&&!keo){ let e=yawT-yaw; e=Math.atan2(Math.sin(e),Math.cos(e)); yaw+=e*ez(dt,S.st==='dau'?2.4:2.6); const pt=S.st==='dau'?-.15:-Math.atan2(EYE,d)*(doc?.8:.72); if(xa||S.st==='dau') pitch+=(pt-pitch)*ez(dt,2); if(Math.abs(e)<.004&&S.st!=='dau'&&Math.abs(pt-pitch)<.01) yawT=null; }
  if(pitT!=null&&!keo){ pitch+=(pitT-pitch)*ez(dt,nx||S.st==='ao'?5:3); if(yawT!=null&&!xa&&S.st!=='dau') yaw+=(yawT-yaw)*ez(dt,5); if(Math.abs(pitT-pitch)<.006&&(yawT==null||Math.abs(yawT-yaw)<.006)&&!nx&&S.st!=='ao'){ pitT=null; if(!xa&&S.st!=='dau') yawT=null; } }
  if(xa||S.st==='dau') pitT=null; if(S.st==='len'){ yawT=null; pitch=lerp(pitch,-.05,ez(dt,2.5)); } if(S.st==='go'||S.st==='tay') pitch=lerp(pitch,-.12,ez(dt,2)); if(S.st==='nghi'&&pitT==null) yawT=null;
  const v2=fov*Math.PI/360; pitch=clamp(pitch,-1.06+v2,.82-v2); lagY=lerp(lagY,clamp((nhin.y-yaw)/Math.max(dt,.004)*.05,-.3,.3),ez(dt,6)); lagP=lerp(lagP,clamp((nhin.p-pitch)/Math.max(dt,.004)*.05,-.25,.25),ez(dt,6)); nhin.y=yaw; nhin.p=pitch;
  if(!mo&&!keo) { cam.dx=Math.sin(now*.7)*.0016; cam.dy=Math.sin(now*1.13)*.0013; } cam.fov=fov; cam.updateProjectionMatrix(); cam.rotation.set(pitch,-yaw,0); const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),ty=Math.tan(v2),tx=ty*cam.aspect; U.uF.value.set(sy*cp,cy*cp,sp); U.uR.value.set(cy*tx,-sy*tx,0); U.uU.value.set(-sy*sp*ty,-cy*sp*ty,cp*ty); U.uAsp.value=cam.aspect; const pp=(H*tl/2)/ty; U.uLod.value=Math.max(0,Math.log2(anhW/6.28318/pp)-.45); U.uLodN.value=Math.max(0,Math.log2(8192/3.14159/pp)-.45); if(coNet) U.uNet.value=Math.min(1,U.uNet.value+dt*.8); }
nhin.y=yaw; nhin.p=pitch; let anhW=8192, coNet=false;

// độ nét: vẽ đúng số điểm ảnh thật của máy. Tự động thì chỉ giảm khi máy yếu thật; máy bị khoá 30 hình/giây thì giảm cũng vô ích nên trả lại
const dprMax=Math.min(devicePixelRatio||1,3), DN={tb:16,n:0,khoa:false,cu:null}; tl=dprMax;
function datNet(){ DN.n=0; DN.cu=null; DN.khoa=false; tl=G.net==='nhe'?Math.min(1.5,dprMax):dprMax; }
function doNet(ms){ if(ms>=200||mo||document.hidden) return; DN.tb+=(ms-DN.tb)*.04; DN.n++; if(G.net==='net'||G.net==='nhe') return;
  if(DN.cu&&DN.n===150){ if(DN.tb>DN.cu.tb*.9){ tl=DN.cu.tl; DN.khoa=true; co(); } DN.cu=null; DN.n=0; return; }
  const san=Math.min(1.6,dprMax); if(!DN.cu&&!DN.khoa&&DN.n>240&&DN.tb>25&&tl>san+.01){ DN.cu={tl,tb:DN.tb}; tl=Math.max(san,tl*.8); DN.n=0; co(); } }
function co(){ xepSan(); rd.setPixelRatio(tl); rd.setSize(W,H,false); cam.aspect=W/H; tayC.right=W; tayC.top=H; tayC.updateProjectionMatrix(); U.uGr.value=Math.max(1,tl*.75); } addEventListener('resize',co);
let truoc=0; function khung(t){ requestAnimationFrame(khung); const ms=t-truoc; truoc=t; const dt=clamp(ms/1000,.001,.05); buoc(dt);
  doNet(ms); }
function buoc(dt){ now+=dt; U.uT.value=now%3600; if(nhacT>0&&(nhacT-=dt)<=0) $('nhac').classList.remove('hien'); luat(dt); nhin(dt); troiDat(dt); nuocDong(dt); veCan(dt); vePhao(dt); veCaLen(); veXo(dt); if(buoc.im) return; rd.clear(); rd.render(nen,nenCam); if(dangChoi){ rd.clearDepth(); rd.render(xoS,cam); rd.render(vat,cam); if(U.uRain.value>.01) rd.render(muaS,nenCam); rd.render(tayS,tayC); } }
// ---------- tải ----------
let napNet=null; const FILES={net:['a/net.jpg',0],netm:['a/netm.jpg',0],main:['a/main.jpg',0],mask:['a/mask.jpg',0],aux:['a/aux.jpg',0],ref:['a/ref.jpg',0],raux:['a/raux.jpg',0],noise:['a/noise.png',0],wave:['a/wave.png',0],xo:['a/xo.jpg',0],xox:['a/xox.jpg',0],gio0:['a/gio0.webp',0],gio1:['a/gio1.webp',0],gio2:['a/gio2.webp',0]};
async function tai(){ LD=await (await fetch('a/ao.json')).json(); LD.d=Uint8Array.from(atob(LD.d),c=>c.charCodeAt(0)); const tong=Object.values(LD.size).reduce((a,b)=>a+b,0); let co_=0; const bar=$('thanh').firstElementChild; const cong=n=>{ co_+=n; bar.style.width=Math.min(100,co_/tong*100)+'%'; $('tai').textContent=`Đang mở cảnh ao, ${(co_/1048576).toFixed(1).replace('.',',')} trên ${(tong/1048576).toFixed(1).replace('.',',')} MB`; };
  const layBlob=async u=>{ const r=await fetch(u); if(!r.ok) throw Error(u+' '+r.status); if(!r.body?.getReader){ const b=await r.blob(); cong(b.size); return b; } const rs=r.body.getReader(),L=[]; for(;;){ const {done,value}=await rs.read(); if(done) break; L.push(value); cong(value.length); } return new Blob(L,{type:u.endsWith('png')?'image/png':u.endsWith('webp')?'image/webp':'image/jpeg'}); };
  const nho=rd.capabilities.maxTextureSize<8192||(navigator.deviceMemory&&navigator.deviceMemory<4); if(nho) anhW=4096;
  const nap=async(k,opt={})=>{ const b=await layBlob(FILES[k][0]); const o_={premultiplyAlpha:'none',colorSpaceConversion:'none'}; if(nho&&opt.to) Object.assign(o_,{resizeWidth:4096,resizeHeight:opt.to,resizeQuality:'high'}); let im; try{ im=await createImageBitmap(b,o_); }catch{ im=await createImageBitmap(b); } const t=new THREE.Texture(im); t.flipY=false; t.wrapS=THREE.RepeatWrapping; t.wrapT=opt.lap?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping; t.generateMipmaps=!opt.tron; t.minFilter=opt.tron?THREE.LinearFilter:THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter; if(opt.do) t.format=THREE.RedFormat; if(opt.ani) t.anisotropy=opt.ani; t.colorSpace=opt.mau?THREE.SRGBColorSpace:THREE.NoColorSpace; t.unpackAlignment=1; t.needsUpdate=true; rd.initTexture(t); im.close?.(); return t; };
  const [m,k,a,r,ra,n,w,x1,x2,q0,q1,q2]=await Promise.all([nap('main',{to:1252}),nap('mask',{to:1252,do:1}),nap('aux'),nap('ref'),nap('raux'),nap('noise',{lap:1}),nap('wave',{lap:1,ani:4}),nap('xo'),nap('xox'),nap('gio0',{tron:1}),nap('gio1',{tron:1}),nap('gio2',{tron:1})]); U.tG0.value=q0; U.tG1.value=q1; U.tG2.value=q2;
  if(!nho) napNet=async()=>{ const [a_,b_]=await Promise.all([nap('net'),nap('netm',{do:1})]); U.tNet.value=a_; U.tNetM.value=b_; coNet=true; };
  U.tMain.value=m;U.tMask.value=k;U.tAux.value=a;U.tRef.value=r;U.tRaux.value=ra;U.tNoise.value=n;U.tWave.value=w; xoM.uniforms.t.value=x1; xoM.uniforms.tx.value=x2; const D=new Uint8Array(LD.w*LD.h); for(let i=0;i<D.length;i++) D[i]=Math.min(255,(LD.d[i]&63)*4); const dt=new THREE.DataTexture(D,LD.w,LD.h,THREE.RedFormat); dt.minFilter=dt.magFilter=THREE.LinearFilter; dt.unpackAlignment=1; dt.needsUpdate=true; U.tDepth.value=dt; }
tai().then(()=>{ datNet(); mauCan(); co(); veHud(); capNut(); mute(!G.tieng); ['L0','H0','R0','G0','Gh','R_'+G.chon,'H_'+G.chon].forEach(k=>anhT(`tay/${k}.webp`)); if(G.troi!=='tu') doiTroi(G.troi); $('taibox').hidden=true; window.__ok=()=>1; $('mo').classList.remove('dang'); $('vao').hidden=false; requestAnimationFrame(khung); napNet?.().catch(e=>console.warn('net',e)); }).catch(e=>{ console.error(e); $('tai').textContent='Chưa mở được cảnh ao. Kiểm tra mạng rồi tải lại trang nha.'; });
$('vao').addEventListener('click',e=>{ const b=e.target.closest('[data-h]'); if(!b||dangChoi) return; doiHuong(b.dataset.h); amBat(); mute(!G.tieng); if(/Android|iPhone|iPad/.test(navigator.userAgent)&&!APP&&!document.fullscreenElement) toan(); $('mo').classList.add('di'); setTimeout(()=>$('mo').hidden=true,800); san.classList.add('choi'); dangChoi=true; S.t=-.6; veHud(); capNut(); luu(); if(!G.biet.quang) setTimeout(()=>mot('quang','Giữ nút quăng, vòng tròn tới đâu thả tay tới đó.',7),2600); else if(G.don) setTimeout(()=>nhac(`${G.don.nguoi} đang cần ${G.don.n} con ${CA[G.don.l].ten.toLowerCase()}.`,'',4),1200); });
// phần Java của app gọi mấy hàm này: nút Back và lúc app bị ẩn
window.__back=()=>{ if(mo){ dong(); return 1; } if(dangChoi&&CANH.includes(S.st)&&S.st!=='tay'){ boQua(); return 1; } return 0; };
window.__pause=a=>{ tha(); luu(); amNghi(!!a); };
document.addEventListener('visibilitychange',()=>amNghi(document.hidden));
if(location.hash==='#thu') window.__t={G,S,U,troi,buoc,luat,bam,thaNut,boQua,J,mauCan,doiTroi,doiHuong,napCa,set yaw(v){yaw=v;},set pitch(v){pitch=v;},get yaw(){return yaw;},get pitch(){return pitch;},get giu(){return giu;},CA,chonCa,nuoc,bui,coc,bang,dong,doi,danhCa,KHOANH,anhT,caX,XO};
