// Thú quanh chỗ câu: vịt bơi, cò đứng rình cá và cò bay, chuồn chuồn đậu đầu cần, cá phóng lên khỏi mặt nước
// Ảnh nằm chung một tấm a/thu.webp (2080 x 1416), mỗi con là một tấm bìa đứng quay về phía người chơi
const AW=2080, AH=1416, O=(x,y,w,h)=>[x/AW,1-(y+h)/AH,w/AW,h/AH];
const COD=Array.from({length:4},(_,i)=>O(i*300,416,300,400)), CC=[O(1200,416,300,240),O(1500,416,300,240),O(1200,656,300,240),O(1500,656,300,240)], COB=Array.from({length:8},(_,i)=>O((i%5)*360,i<5?896:1156,360,i<5?260:260));
const R=(a,b)=>a+Math.random()*(b-a), cl=(v,a,b)=>v<a?a:v>b?b:v;
import {taoVit} from './vit3d.js';
export function taoThu(g){ const {vat,anhM,anhT,ban,gon,toe,sfx}=g; const T=()=>anhT('a/thu.webp');
  const tam=(thu=-3)=>{ const m=anhM(vat,thu); m.u.uChe.value=1; return m; };
  const dat=(m,o,x,y,z,w,h,lat=1,a=1,goc=0)=>{ const t=T(); m.visible=!!t.xong&&a>.01; if(!m.visible) return; m.u.t.value=t; m.u.uO.value.set(lat<0?o[0]+o[2]:o[0],o[1],lat<0?-o[2]:o[2],o[3]); m.position.set(x,z,-y); m.scale.set(w,h,1); m.rotation.set(0,-Math.atan2(x,y),goc,'YXZ'); m.u.uA.value=a; };
  const xa=(x,y)=>Math.hypot(x,y), thoang=(x,y,r=.9)=>{ for(const [a,b] of[[0,0],[r,0],[-r,0],[0,r],[0,-r]]) if(!ban.nuoc(x+a,y+b)||ban.bui(x+a,y+b)||ban.coc(x+a,y+b)) return false; return true; };
  const timNuoc=(r0,r1,g=.9,r=.9)=>{ for(let i=0;i<60;i++){ const a=R(-g,g),d=R(r0,r1),x=Math.sin(a)*d,y=Math.cos(a)*d; if(thoang(x,y,r)) return [x,y]; } return null; };
  const thong=(x,y,u,v)=>{ const n=Math.ceil(xa(u-x,v-y)/.45); for(let i=1;i<=n;i++) if(!thoang(x+(u-x)*i/n,y+(v-y)*i/n,.55)) return false; return true; };
  const timDich=(x,y)=>{ for(let i=0;i<14;i++){ const p=timNuoc(5.5,13,.85,.8); if(p&&xa(p[0]-x,p[1]-y)>1.5&&thong(x,y,p[0],p[1])) return p; } return null; };
  // ---- vịt: con đầu đàn chọn chỗ bơi, mấy con sau lẽo đẽo theo
  const MAUV=[0,1,2,0,1,0,1,0,2,1], vitMoi=k=>({v3:taoVit(vat,g.mat,g.U,k),x:0,y:0,h:0,v:0,p:R(0,9),g:0,q:0}), VT=MAUV.slice(0,5).map(vitMoi), dan={dich:null,cho:0,hien:0};
  function vit(dt,now,dem,mua){ const muon=dem<.35&&mua<.6?1:0; dan.hien=cl(dan.hien+(muon?dt:-dt)*.5,0,1);
    if(!dan.dich){ const p=timNuoc(6,12,.6,1.9)||timNuoc(6,14,.9,1.2); if(!p){ VT.forEach(c=>c.v3.an()); return; } dan.dich=timDich(p[0],p[1])||p; VT.forEach((c,i)=>{ c.x=p[0]-i*.55; c.y=p[1]+i*.25; c.h=R(-3,3); }); }
    const L=VT[0]; dan.cho-=dt; if(xa(L.x-dan.dich[0],L.y-dan.dich[1])<.8||dan.cho<0){ dan.dich=timDich(L.x,L.y)||[L.x,L.y]; dan.cho=R(14,34); dan.nghi=R(7,18); } dan.nghi=Math.max(0,(dan.nghi||0)-dt);
    VT.forEach((c,i)=>{ const lan=['gup','chong','ria','nuot'].includes(c.v3.hv); if((c.ot=(c.ot||0)-dt)<0){ c.ot=R(5,13); c.ox=-R(.45,.95)-.38*i; c.oy=R(-.95,.95); } // mỗi con một chỗ trong đàn, lâu lâu đổi
      const L0=VT[0], ch=Math.cos(L0.h),sh=Math.sin(L0.h), tx=i?L0.x+ch*c.ox-sh*c.oy:dan.dich[0], ty=i?L0.y+sh*c.ox+ch*c.oy:dan.dich[1]; const d=xa(tx-c.x,ty-c.y); let muc=lan?0:i?cl((d-.35)*.42,0,.42):dan.nghi>0?0:.24; let w=Math.atan2(ty-c.y,tx-c.x);
      const panic=(c.escape||0)>0;
      if(panic){
        c.escape=Math.max(0,c.escape-dt);
        w=c.run;
        muc=(.88+.31*Math.min(1,c.escape))*cl(c.escape/.72,0,1);
      }
      const ro=(g,l)=>thoang(c.x+Math.cos(g)*l,c.y+Math.sin(g)*l,.3); if(panic&&!ro(w,.83)){for(const turn of [.52,-.52,1,-1,1.55,-1.55,2,-2,3.14])if(ro(w+turn,.83)){w+=turn;c.run=w;break;}}else if(!panic&&muc>.03&&!ro(c.h,.8)){ for(const g of[.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]) if(ro(w+g,.8)){ w+=g; break; } muc=Math.min(muc,.14); } const e=Math.atan2(Math.sin(w-c.h),Math.cos(w-c.h)); for(const k of VT) if(k!==c){ const s=xa(k.x-c.x,k.y-c.y); if(s<.62&&s>.001){ const z=(.62-s)*dt*.55; const ax=c.x+(c.x-k.x)/s*z,ay=c.y+(c.y-k.y)/s*z; if(thoang(ax,ay,.25)){ c.x=ax; c.y=ay; } } } if(muc>.03) c.h+=cl(e,-1,1)*dt*(panic?5.7:1.15); else c.h+=Math.sin(now*.3+c.p)*dt*.10; if(panic)muc*=cl(1.28-Math.abs(e)*.62,.08,1);c.v+=(muc-c.v)*(1-Math.exp(-dt*(panic?5.2:1.6))); { const px=c.x+Math.cos(c.h)*c.v*dt,py=c.y+Math.sin(c.h)*c.v*dt; if(thoang(px,py,.25)||!thoang(c.x,c.y,.25)){ c.x=px; c.y=py; } else c.v*=.8; }
      c.g-=dt*(c.v*2.2+.10); if(c.g<0&&dan.hien>.5){ c.g=1; gon(c.x-Math.cos(c.h)*.12,c.y-Math.sin(c.h)*.12,.035+.06*c.v); }
      const V=c.v3, dl=Math.atan2(Math.sin(c.h-c.q),Math.cos(c.h-c.q))/Math.max(dt,.001); c.q=c.h; c.ql=(c.ql||0)+(dl-(c.ql||0))*(1-Math.exp(-dt*4)); if(dan.hien>.02) V.buoc(dt,c.v,c.ql,dan.nghi>0||c.v<.09,k=>{ const hx=c.x+Math.cos(c.h)*.27,hy=c.y+Math.sin(c.h)*.27; if(k==='xuong'){ gon(hx,hy,.11); toe(hx,hy,.10); } if(k==='sui') gon(hx+R(-.06,.06),hy+R(-.06,.06),.045); if(k==='len'){ gon(hx,hy,.07); toe(hx,hy,.07); } });
      V.dat(anhT('a/vit.webp'),c.x,c.y,c.h,Math.sin(now*2.1+c.p)*.004,dan.hien); }); }
  // ---- cò: đứng rình ở mép nước xa, lâu lâu vỗ cánh bay đi rồi bay về
  const co={m:tam(-5),b:tam(-6),st:'cho',t:R(1,3),x:0,y:0,z:0,lat:1,dang:0}, bay=Array.from({length:3},()=>({m:tam(-7),on:0}));
  let bo=null; function timBo(){ bo=[]; const {LD}=ban; for(let j=2;j<LD.h-2;j++) for(let i=2;i<LD.w-2;i++){ const x=LD.x0+(i+.5)*LD.s,y=LD.y0+(j+.5)*LD.s,r=xa(x,y); if(r<9||r>21||Math.abs(Math.atan2(x,y))>1.15) continue; const d=ban.sau(x,y); if(ban.nuoc(x,y)&&d<.24&&!ban.bui(x,y)&&!ban.coc(x,y)) bo.push([x,y]); } }
  function bayLen(c,x,y,z,goc,v,tr){ Object.assign(c,{on:1,x,y,z,goc,v,t:tr||0,pha:R(0,1)}); }
  function veBay(c,dt,now){ if(!c.on){ c.m.visible=false; return; } c.t+=dt; if(c.t<0){ c.m.visible=false; return; } const luot=Math.sin(now*.5+c.pha*7)>.55&&c.z>4; c.f=(c.f||0)+dt*(luot?.0:2.15); if(luot) c.f=Math.floor(c.f)+.02; c.x+=Math.cos(c.goc)*c.v*dt; c.y+=Math.sin(c.goc)*c.v*dt; c.z+=((c.dich??7)-c.z)*dt*.35+Math.sin(c.f*6.28-1.2)*(luot?0:.10)*dt*3; const a=Math.atan2(c.x,c.y), r=xa(c.x,c.y); const ngang=Math.cos(c.goc+a); dat(c.m,COB[Math.floor(((c.f%1)+1)%1*8)%8],c.x,c.y,c.z,1.45,1.047,ngang>=0?1:-1,cl((46-r)/10,0,1)*cl((1.9-Math.abs(a))/.3,0,1)); if(r>46||Math.abs(a)>1.9&&c.t>3) c.on=0; }
  let keBay=R(9,20);
  function coT(dt,now,dem,mua,st){ const nghi=dem>.4||mua>.55; co.t-=dt; if(!bo) timBo();
    if(co.st==='cho'){ co.m.visible=co.b.visible=false; if(co.t<0&&!nghi&&bo.length){ const p=bo[Math.floor(Math.random()*bo.length)]; Object.assign(co,{st:'dung',x:p[0],y:p[1],t:R(40,95),lat:Math.random()<.5?1:-1,a:0,dang:0,doi:R(3,8)}); } }
    if(co.st==='dung'){ co.a=Math.min(1,(co.a||0)+dt*.8); co.doi-=dt; if(co.doi<0){ co.doi=R(3,10); const q=Math.random(); if(q<.5) co.dang=co.dang?0:1; else if(q<.7) co.lat*=-1; else if(q<.85){ gon(co.x+co.lat*.35,co.y,.06); } } dat(co.m,COD[co.dang],co.x,co.y,.42,1.12,1.493,co.lat,co.a); dat(co.b,COD[co.dang],co.x,co.y,-.50,1.12,-1.45,co.lat,co.a*.22); co.b.u.uMau.value.set(.7,.76,.66);
      const giat=st==='dau'&&co.t>4&&Math.random()<dt*.25; if(co.t<0||nghi||giat){ co.st='cho'; co.t=R(18,45); const c=bay[0]; if(!c.on){ bayLen(c,co.x,co.y,.8,co.lat>0?R(-.25,.35):Math.PI+R(-.35,.25),3.4); c.dich=R(5,8); } co.m.visible=co.b.visible=false; toe(co.x,co.y,.12); gon(co.x,co.y,.12); } }
    keBay-=dt; if(keBay<0){ keBay=R(26,60); if(!nghi){ const s=Math.random()<.5?1:-1,y=R(17,26),z=R(6,10.5),n=1+Math.floor(R(0,2.4)); for(let i=0;i<n;i++){ const c=bay[1+i]||null; if(c&&!c.on){ bayLen(c,-s*R(24,27)-s*i*1.7,y+i*1.3,z+i*.5,s>0?R(-.06,.06):Math.PI+R(-.06,.06),R(4.4,5)); c.dich=z+i*.5; } } } } for(const c of bay) veBay(c,dt,now); }
  // ---- chuồn chuồn ớt: thấy cần nằm im thì đáp xuống ngọn, động cần là bay
  const cc={m:tam(6),st:'xa',t:R(5,10),x:0,y:0,z:0,k:0,v:[0,0,0]};
  function chuon(dt,now,dem,mua,st,tip){ const im=(st==='cho'||st==='nghi'||st==='ria')&&dem<.3&&mua<.12; cc.t-=dt; const ngay=1.5, W=.105*ngay,H=.084*ngay;
    if(cc.st==='xa'){ cc.m.visible=false; if(cc.t<0&&im){ cc.st='toi'; cc.k=0; cc.p0=[tip.x+R(1.6,2.6)*(Math.random()<.5?-1:1),tip.y+R(-.4,.8),tip.z+R(.3,1.1)]; cc.pha=R(0,9); } return; }
    if(cc.st==='toi'){ cc.k+=dt/2.6; const k=cl(cc.k,0,1),e=k*k*(3-2*k),l=(1-e); const x=cc.p0[0]+(tip.x-cc.p0[0])*e+Math.sin(now*3.1+cc.pha)*.22*l,y=cc.p0[1]+(tip.y-cc.p0[1])*e,z=cc.p0[2]+(tip.z+.022-cc.p0[2])*e+Math.sin(now*4.3+cc.pha)*.13*l; cc.lat=cc.p0[0]>tip.x?1:-1; dat(cc.m,CC[2+(Math.floor(now*34)%2)],x,y,z,W,H,cc.lat,cl(cc.k*5,0,1)); if(!im){ cc.st='di'; cc.k=0; cc.p=[x,y,z]; } else if(cc.k>=1){ cc.st='dau'; cc.t=R(14,40); } return; }
    if(cc.st==='dau'){ const run=Math.sin(now*9)*Math.max(0,Math.sin(now*.7))*.03; dat(cc.m,CC[0],tip.x+.010*cc.lat,tip.y,tip.z+.020,W,H,cc.lat,1,.10*cc.lat+run); if(!im||cc.t<0){ cc.st='di'; cc.k=0; cc.p=[tip.x,tip.y,tip.z+.02]; cc.lat*=-1; } return; }
    cc.k+=dt; const k=cc.k; dat(cc.m,CC[2+(Math.floor(now*34)%2)],cc.p[0]-cc.lat*k*k*1.5,cc.p[1]+k*.4,cc.p[2]+k*.55+Math.sin(k*7)*.08,W,H,cc.lat,cl(1.9-k,0,1)); if(k>2){ cc.st='xa'; cc.t=R(10,28); } }
  // ---- cá phóng
  const ca={m:tam(-2),k:-1}; let keCa=R(10,20);
  function phong(dt,l){ keCa-=dt; if(ca.k<0&&keCa<0){ keCa=R(16,42); const p=timNuoc(6,14,1,.5); if(p){ Object.assign(ca,{k:0,x:p[0],y:p[1],l:l(),s:R(.22,.42),d:Math.random()<.5?1:-1}); anhT(`ca/s_${ca.l}.webp`); gon(p[0],p[1],.10); toe(p[0],p[1],.35); sfx.splash(.45,xa(p[0],p[1]),Math.atan2(p[0],p[1])); } }
    if(ca.k<0){ ca.m.visible=false; return; } ca.k+=dt/.72; const k=ca.k,t=anhT(`ca/s_${ca.l}.webp`); if(k>=1){ ca.k=-1; ca.m.visible=false; const x=ca.x+ca.d*.75; toe(x,ca.y,.6); gon(x,ca.y,.22); sfx.splash(.6,xa(x,ca.y),Math.atan2(x,ca.y)); return; }
    const m=ca.m; m.visible=!!t.xong; m.u.t.value=t; m.u.uO.value.set(ca.d>0?1:0,0,ca.d>0?-1:1,1); const x=ca.x+ca.d*.75*k,z=1.9*k*(1-k)*1.15-.05; m.position.set(x,z,-ca.y); m.scale.set(1.36*ca.s,1.36*ca.s*.56,1); m.rotation.set(0,-Math.atan2(x,ca.y),ca.d*(.95-1.9*k),'YXZ'); m.u.uA.value=1; m.u.uBx.value=.5; m.u.uBe.value.set(Math.sin(k*22)*.25,Math.sin(k*22)*.12,1,0); }
  const hover11=tam(1);
  return {scatter(x,y){
    if(dan.hien<.05)return;
    for(let i=0;i<VT.length;i++){
      const c=VT[i],dist=xa(c.x-x,c.y-y);if(dist>2.65)continue;
      const out=dist<.05?c.h:Math.atan2(c.y-y,c.x-x);
      c.escape=2.35+.55*Math.cos(i*2.2)+.48*(1-dist/2.65);
      c.run=out+.36*Math.sin(c.p+2*i);
      c.v3.hv='boi';c.v3.k=0;c.v3.t=c.escape+.6;c.v3.moi=0;
    }
  },perch11(t,day){
    const u=t%18,flight=cl((u-6.5)/3,0,1),rise=Math.sin(flight*3.14159);
    const fade=cl((day-.52)*3,0,1)*cl((9.5-u)*2,0,1)*cl(u*2,0,1);
    const x=-1.31+rise*.36+flight*.60,y=4.36+flight*.65,z=.049+.005*Math.sin(t*2)+rise*.38+flight*.22;
    dat(hover11,u<6.5?CC[0]:CC[2+Math.floor(t*34)%2],x,y,z,.23,.184,-1,fade,.07+.05*Math.sin(t*2));
  }, soVit(n){ n=Math.min(MAUV.length,n); while(VT.length>n){ const c=VT.pop(); c.v3.an(); } while(VT.length<n){ const L=VT[0],c=vitMoi(MAUV[VT.length]); c.x=L.x-.4*VT.length*.5; c.y=L.y+.3; c.h=L.h; VT.push(c); } }, ve(dt,now,o){ vit(dt,now,o.dem,o.mua); coT(dt,now,o.dem,o.mua,o.st); chuon(dt,now,o.dem,o.mua,o.st,o.tip); phong(dt,o.loai); }, doiCho(){ bo=null; dan.dich=null; co.st='cho'; co.t=R(2,5); bay.forEach(c=>c.on=0); cc.st='xa'; cc.t=R(5,10); keCa=R(8,16); keBay=R(8,18); }, co,dan,VT,cc,ca,bay, ep(k){ if(k==='bay') keBay=0; if(k==='ca') keCa=0; if(k==='cc') cc.t=0; if(k==='co') co.t=0; } }; }
