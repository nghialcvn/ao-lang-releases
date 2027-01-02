// Cảnh ao: ảnh 360 độ tự dựng + mặt nước, trời, nắng, mưa tính trực tiếp trên GPU
export const VERT = `
out vec2 vN; void main(){ vN=position.xy; gl_Position=vec4(position.xy,1.,1.); }`;

export const TONE = `
vec3 tone(vec3 c){ c=min(max(c,vec3(0.)),vec3(4.5)); c=c*(1.+c*.12)/(1.+c*.42); c=pow(max(c,0.),vec3(1./2.2)); float L=dot(c,vec3(.3,.6,.1)); c=mix(vec3(L),c,1.02); c=mix(c,c*c*(3.-2.*c),.44); return c*vec3(1.,.998,.985)+vec3(.006,.008,.012); }`;
export const GIO=`
uniform sampler2D tG0,tG1,tG2; const float TAM=.0076699,PI2=6.2831853,LAT=1.9198622;
float con(float lon,float lat){ // cơn gió đi ngang cảnh: lặng, rồi tới, rồi qua
  float a=textureLod(tNoise,vec2(lon*.30-uT*.034,lat*.16+uT*.003),3.).r, b=textureLod(tNoise,vec2(lon*.95-uT*.082,lat*.7+.3),2.).g; float wave=sin(lon*5.-uT*1.38+lat*.64+1.6*a);
 float pulse=smoothstep(-.55,.93,wave+.46*sin(lon*3.-uT*.66));
 return (.10+uWind+.32*air16.x)*(.25+.60*pulse+.74*smoothstep(.33,.69,a)*(.45+.78*smoothstep(.30,.70,b))); }
vec3 gioNen(vec2 uv,float lon,float lat){ // cả cây nghiêng theo gió: thân theo chiều cao, tàu lá nhún quanh đọt; vật cứng bằng 0
  vec3 g0=(textureLod(tG0,uv,0.).rgb*255.-128.)/127.,g1=(textureLod(tG1,uv,0.).rgb*255.-128.)/127.,g2=textureLod(tG2,uv,0.).rgb; float g2x=(g2.x*255.-128.)/127.; float c=min(con(lon,lat),1.5);
  float t=uT-.62*lon-.23*lat+.095*sin(uT*.89-lon*3.); vec2 s1=vec2(sin(t*1.25),cos(t*1.25)),s2=vec2(sin(t*2.1),cos(t*2.1)),s3=vec2(sin(t*2.6),cos(t*2.6)),s4=vec2(sin(t*4.3),cos(t*4.3));
  float lx=g0.z*(.96*c-.05)+c*(.20*dot(g0.xy,s1)+.12*dot(g0.yx,s2)+.44*dot(g1.xy,s3)+.24*dot(g1.yx,s4)), ly=c*(.44*dot(vec2(g1.z,g2x),s3)+.24*dot(vec2(g2x,g1.z),s4));
  vec2 fn=textureLod(tNoise,uv*vec2(2.,.61),1.).rg*13.; float f=g2.y*c; vec2 r=vec2(sin(t*6.1+fn.x),sin(t*7.7+fn.y))*f;
  vec2 d=vec2(lx,ly)*TAM+r*.00069; return vec3(-d.x/PI2,d.y/LAT,r.x*r.y+.5*r.x); }`;
export const FRAG = `
precision highp float; precision highp sampler2D;
in vec2 vN; out vec4 o;
uniform sampler2D tNet,tNetM; uniform float uNet,uLodN; uniform sampler2D tMain,tMask,tAux,tRef,tRaux,tNoise,tWave,tDepth;
uniform vec3 uF,uR,uU,uAmb,uSun,uHz,uZen,uHor,uSunDir,uCl;
uniform vec4 air16;uniform float uPond;uniform vec4 uFloat; uniform float uFine; uniform vec3 uBucketDir; uniform vec4 uWake; uniform float uPlus; uniform float uGr,uT,uLod,uWind,uRain,uHaze,uGlow,uExp,uCloud,uNight,uDisc,uWave,uAsp,uDen,uNha;
uniform int count17;uniform vec4 uRip[14],uFish[4]; uniform vec3 uLamp; uniform vec4 uBait;
const float PI=3.14159265,EYE=1.95,LA0=-1.0821041,LA1=.8377580,LR=1.0821041;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
const vec3 moon10=vec3(-.107,.934,.341);
vec3 sky(vec3 d){
  float h=max(d.z,0.); vec3 c=mix(uHor,uZen,pow(h,.5));
  vec2 p=d.xy/(h+.16);
  float n=textureLod(tNoise,p*.045+air16.y*vec2(-.0033,.0011),1.).r*.62+textureLod(tNoise,p*.13-air16.y*vec2(.0078,-.0013),1.).g*.38;
  float k=smoothstep(.60-.32*uCloud,.86-.22*uCloud,n)*smoothstep(-.02,.16,h);
  float s=max(dot(d,uSunDir),0.);
  if(uNight>.02){ vec2 q=vec2(atan(d.x,d.y)*38.,d.z*52.); vec2 id=floor(q); float r=h1(id); vec2 f=fract(q)-.5-(vec2(h1(id+7.),h1(id+3.))-.5)*.7; c+=uNight*(1.-uRain)*smoothstep(.93,1.,r)*exp(-dot(f,f)*170.)*(.55+.45*sin(uT*2.+r*90.))*vec3(.8,.85,1.)*smoothstep(.02,.3,h)*(1.-k)*.7; }
  c+=uSun*(pow(s,7.)*.055+pow(s,48.)*.10);
  vec3 layered16=uCl*(1.-.18*uCloud*smoothstep(.49,.73,n)) + uSun*pow(s,5.)*.16;
  c=mix(c,layered16,k*.85);
  c+=uSun*smoothstep(.99955,.99985,s)*uDisc*(1.-k*.8);
  if(uNight>.01){
    vec2 a=vec2(d.x-moon10.x,d.z-moon10.z);
    float r=length(a);
    float fair=uNight*(1.-smoothstep(.12,.82,uRain))*(1.-k*.91)*smoothstep(.75,.91,d.y);
    float disc=1.-smoothstep(.013,.0155,r);
    float phase=smoothstep(.012,.014,length(a+vec2(.010,.004)));
    vec3 luna=vec3(.68,.81,1.);
    c+=fair*luna*(.105/(1.+380.*r*r)+.27/(1.+4500.*r*r)+disc*(.25+1.2*phase));
  }
  return c;
}
float win(vec3 d,vec3 c,vec2 s){ // ô cửa sổ sáng đèn
  float lon=atan(d.x,d.y)-c.x, la=d.z/length(d.xy)-c.y; vec2 q=abs(vec2(lon,la))/s; float k=(1.-.72*smoothstep(.13,.05,q.x))*(1.-.6*smoothstep(.12,.05,abs(q.y-.45)))*(.50+.5*exp(-dot(vec2(lon/s.x+.3,la/s.y+.25),vec2(lon/s.x+.3,la/s.y+.25))*1.1)); return .8*k*smoothstep(1.12,.86,q.x)*smoothstep(1.12,.86,q.y); }
float lamps(vec3 d,float z){ float r=0.; // z: độ cao mắt (gương thì âm)
  r+=win(d,vec3(-.3710,(1.9-z)/28.5,0.),vec2(.0165,.0165)); r+=win(d,vec3(-.2164,(1.9-z)/27.9,0.),vec2(.0165,.0165)); return r*uNha; }
vec3 water(vec3 d,out float dist){
  float t=EYE/max(-d.z,.003); vec2 P=d.xy*t; dist=t;
  vec2 a0=texture(tWave,P*.17+uT*vec2(.010,.016)).xy-.5;
  vec2 a1=texture(tWave,P*.47-uT*vec2(.021,.012)).xy-.5;
  vec2 a2=texture(tWave,P*1.6+uT*vec2(.03,-.045)).xy-.5;
  float gust=texture(tNoise,P*.018+uT*vec2(.006,.003)).r;
  float dep=texture(tDepth,(P-vec2(-16.,.4))/vec2(32.,25.6)).r;
  float mu=texture(tNoise,P*.05+vec2(uT*.002,0.)).g;
  float breeze=smoothstep(.33,.72,.68*gust+.32*mu);
  float deep=smoothstep(.025,.55,dep);
  float chop=clamp(.12+.67*breeze+.49*uRain,0.,1.);
  vec2 n=(a0+a1*.55+a2*.16)*uWave*(.35+1.5*smoothstep(.35,.75,gust));
  if(uPond>.5){
    float farFade=1.-smoothstep(6.,22.,t);
    float smallWaves=(.18+.82*farFade)*(.35+.65*uFine);
    vec2 slope=a0*.85+a1*(.23+.29*smallWaves)+a2*.18*smallWaves;
    n=slope*vec2(.69,1.)*uWave*(.22+1.06*chop)*(.7+.3*deep);
    if(uFloat.z>.0){
      vec2 delta=P-uFloat.xy;float ds=length(delta),edge=ds-uFloat.w;
      if(ds<.56){
       float lip13=1.-smoothstep(.0,.021,abs(edge));
       float annulus=.020*(1.-smoothstep(0.,.044,abs(edge)))+.078*lip13*lip13;
       float ring=fract(uT*.65)*.48;
       float x=ds-ring;
       float pulse=sin(84.*x)*(.005+.004*uWind)*(1.-smoothstep(0.,.11,abs(x)))*(1.-smoothstep(.07,.45,ds))*smoothstep(.0,.06,ring);
       n+=delta/(ds+.001)*(annulus+pulse);
      }
    }
  }
  for(int i=0;i<count17;i++){ vec2 q=P-uRip[i].xy; float a=uRip[i].z;float radius=a*.62;
  if(dot(q,q)>(radius+1.85)*(radius+1.85))continue;
  float r=length(q),x=r-radius; float e=exp(-x*x*(16./(1.+a*1.5)))*uRip[i].w*exp(-a*.75)/(1.+r*.8); float profile=sin(x*30.);
  if(uPond>.5){profile=.68*sin(x*(34.-min(7.,a*3.)))/(1.+abs(x)*3.);e*=1.0-.45*smoothstep(7.,20.,t);}
  n+=q/(r+.02)*profile*e; }
  if(uRain>.01){ float fd=1./(1.+t*.06); for(int L=0;L<2;L++){ float sc=2.65+float(L)*1.45; vec2 g=P*sc+float(L)*17.3; vec2 id=floor(g); float tt=uT*1.35+h1(id+float(L)*3.1)*9.; float cy=floor(tt),a=fract(tt); vec2 c=vec2(h1(id+cy*1.7),h1(id-cy*2.3))*.6+.2; vec2 q=fract(g)-c; float r=length(q),x=r-a*.42; n+=q/(r+.03)*sin(x*50.)*exp(-x*x*290.)*(1.-a)*uRain*.084*fd*(1.-smoothstep(9.,24.,t)); } }
  float foam=0.;
  if(uWake.w>0.01){
   vec2 v=vec2(cos(uWake.z),sin(uWake.z)),a=P-uWake.xy;
   float back=-dot(a,v),side=dot(a,vec2(-v.y,v.x));
   float edge=abs(side)-.32*back-.04;
   float fade=smoothstep(-.09,.09,back)*(1.-smoothstep(.15,1.45,back))*uWake.w;
   float crest=exp(-edge*edge*132.)*fade;
   n+=vec2(-v.y,v.x)*sign(side)*crest*.18*sin(edge*35.-back*6.);
   foam=crest*.29*(.4+.6*texture(tNoise,P*1.3-uT*.07).r);
  }
  if(uNight>.01){
    vec2 flow10=a1+.58*a2;
    n+=flow10*vec2(.006,.020)*uNight*(.46+.62*chop)*smoothstep(1.3,5.,t);
  }
  vec3 N=normalize(vec3(n,1.)); vec3 r=reflect(d,N); r.z=abs(r.z)+.0015; r=normalize(r);
  vec2 uv=vec2(atan(r.x,r.y)/(2.*PI)+.5,1.-asin(r.z)/LR); float ld=max(uLod-1.,0.)+.55+uWave*22.-.27*uPlus;
  if(uPond>.5){
   float rough=clamp(.08+.56*chop+.32*uRain+min(.62,dot(n,n)*540.),0.,1.);
   ld=max(0.,uLod-1.)+rough*.64+.10*(1.-uFine);
   uv.y=clamp(uv.y,.001,.999);
  }
  vec3 m=textureLod(tRef,uv,ld).rgb; vec3 ax=textureLod(tRaux,uv,ld).rgb; vec3 lit=m*m*(uAmb+uSun*ax.r*ax.r*6.); float z=ax.b*ax.b*120.;
  lit=mix(uHz,lit,exp(-max(0.,z+t-uPlus*(t+6.))*uHaze)); if(uGlow>.01) lit+=vec3(1.,.52,.16)*uGlow*lamps(r,-EYE)*.89;
  vec3 ref=mix(sky(r),lit,smoothstep(.15,.85,ax.g));
  float ct=clamp(-dot(d,N),0.,1.),F=.045+.955*pow(1.-ct,3.7);
  if(uPond>.5){
   float grazing=1.-ct, g2=grazing*grazing;
   float fres=.0204+.9796*g2*g2*grazing;
   float mirror=smoothstep(.07,.66,grazing);
   F=clamp(fres+(.18-.06*chop)*mirror*(1.-fres),.0204,.995);
   ref*=mix(vec3(.94,.985,.98),vec3(1.),grazing);
  }
  vec3 mud=mix(vec3(.225,.180,.105),vec3(.088,.098,.050),smoothstep(.02,.55,dep))*(.86+.3*mu);
  if(uPond>.5){
    float turbidity=clamp(deep*.91+.18*mu+.12*uRain,0.,1.);
    vec3 silt=mix(vec3(.186,.147,.077),vec3(.069,.094,.047),smoothstep(.06,.44,dep));
    vec3 scatter=mix(vec3(.047,.081,.054),vec3(.031,.065,.051),deep);
    mud=mix(silt,scatter,turbidity)*(.87+.26*mu);
    float sheen=(1.-smoothstep(.07,.33,dep))*min(1.,uDisc)*uFine;
    float trace=abs(a0.x+a1.y*.58+.06*a2.x);
    float net13=abs(a1.x-a0.y*.61+a2.y*.13);
    float arc13=min(trace,net13);
    float web13=1.-smoothstep(.002,.036,arc13);
    mud+=silt*sheen*(.056+.31*web13*web13)*(1.-uRain)*(1.-smoothstep(4.,13.,t));
  }
  for(int i=0;i<4;i++){ if(uFish[i].w<=0.) continue; vec2 q=P-uFish[i].xy;float bound17=.15+.51*uFish[i].w;if(dot(q,q)>bound17*bound17)continue; float c=cos(uFish[i].z),s=sin(uFish[i].z); q=vec2(q.x*c+q.y*s,-q.x*s+q.y*c); float L=.10+.34*uFish[i].w; q.y+=sin(uT*7.+q.x/L*2.4+float(i))*L*.10*(.5-q.x/L*.5); float e=smoothstep(1.25,.5,length(q/vec2(L,L*.26))); mud*=1.-.62*e; }
  if(uBait.w>0.){ float e=smoothstep(uBait.z,0.,length(P-uBait.xy)); mud=mix(mud,vec3(.33,.27,.15),e*uBait.w*(.35+.5*mu)); }
  vec3 body=mud*(uAmb*.95+uSun*.34);
  vec3 c=mix(body,ref,F);
  float cloud11=textureLod(tNoise,P*vec2(.022,.016)-air16.y*vec2(.012,-.0025),3.).r;
  float veil13=.63*cloud11+.25*gust+.12*mu;
  float cover11=smoothstep(.36,.64,veil13)*(.19+.23*uCloud)*(1.-uNight)*(1.-uRain);
  c*=1.-cover11;
  if(uPond>.5){
    float glint=max(0.,dot(r,uSunDir));
    float ridge=clamp((glint-.955)*22.22,0.,1.);
    ridge*=ridge;ridge*=ridge;
    float sparkle13=smoothstep(.985,.9998,glint)*smoothstep(.025,.135,abs(a2.x-a1.y));
    c+=uSun*uDisc*sparkle13*.135*(1.-cover11)*uFine*(1.-smoothstep(6.,17.,t));
    c+=uSun*uDisc*ridge*.035*(.25+.75*chop)*smoothstep(.000015,.00018,dot(n,n));
  }
  if(uPlus>.5 && uFloat.z>0.){
   vec2 offset=P-uFloat.xy;
   vec2 axis=-uSunDir.xy*uFloat.z/max(.26,uSunDir.z);
   float s=clamp(dot(offset,axis)/max(dot(axis,axis),.00001),0.,1.);
   vec2 dr=offset-axis*s;
   float radius=uFloat.w*(1.+.65*s);
   float contact=1.-smoothstep(.15,4.,dot(offset,offset)/(uFloat.w*uFloat.w));
   float shadowAmt=(1.-smoothstep(.02,1.6,dot(dr,dr)/(radius*radius)))*(1.-.56*s);
   float rim13=1.-smoothstep(.0,.009,abs(length(offset)-uFloat.w-.005));
   c+=rim13*(uAmb+.35*uSun)*(.045+.082*max(0.,dot(offset/(length(offset)+.001),uSunDir.xy)));
   c*=1.-.28*contact-.30*shadowAmt*min(1.,uDisc)*(1.-uNight);
  }
  c*=1.-.11*uPlus*(1.-smoothstep(.01,.16,dep));
  c+=foam*(uAmb+uSun*.45);
  c+=uPlus*uDisc*uSun*pow(max(dot(r,uSunDir),0.),310.)*smoothstep(.035,.145,length(n))*.72;
  float g=max(dot(r,uSunDir),0.); c+=uSun*(pow(g,1400.)*7.+pow(g,90.)*.10)*uDisc*F*2.2;
  if(uNight>.01){
    float rough10=clamp(.18+length(n)*14.+chop*.33,.1,1.);
    float lobe=dot(r,moon10);
    float path=smoothstep(.978,1.,lobe);
    float moonshine=(.026*path+.21*pow(max(0.,lobe),1350.))*rough10*(1.-uRain)*(1.-.76*uCloud);
    c+=uNight*vec3(.48,.70,1.)*moonshine*(1.-.76*ax.g);
    float slope10=r.z/max(.1,length(r.xy));
    float lon10=atan(r.x,r.y);
    float dx=min(abs(lon10+.371),abs(lon10+.2164));
    float w=.017+.032*rough10;
    float reflection=exp(-dx*dx/(w*w))*exp(-abs(slope10-.135)*15.);
    c+=vec3(1.,.44,.115)*uGlow*uNha*reflection*(.014+.14*rough10)*smoothstep(4.,10.,t);
    float beam10=1.-max(0.,dot(d,normalize(uF)));
    c+=vec3(.043,.039,.028)*uDen*exp(-beam10*18.)/(1.+.21*t*t)*(.52+rough10);
  }
  if(uLamp.z>0.){ vec2 q=P-uLamp.xy;
  if(uPond>.5){vec2 dir=normalize(uLamp.xy+vec2(.0001));float span=dot(q,dir);
   q-=dir*span*.5; q+=n*2.8;
  }
  c+=vec3(.25,1.,.35)*uLamp.z*(exp(-dot(q,q)*26.)*.55); }
  return mix(uHz,c,exp(-max(0.,t-uPlus*4.)*uHaze));
}
${TONE}
${GIO}
void main(){
  vec3 d=normalize(uF+vN.x*uR+vN.y*uU); float lat=asin(d.z),lon=atan(d.x,d.y);
  vec2 uv=vec2(lon/(2.*PI)+.5,1.-(lat-LA0)/(LA1-LA0));
  vec3 rung=gioNen(uv,lon,lat); vec2 u2=uv+rung.xy;
  vec3 ax=textureLod(tAux,u2,max(uLod-1.,0.)+1.).rgb; float z=ax.b*ax.b*120.+.4;
  float am_=textureLod(tMask,u2,uLod).r; vec3 m=textureLod(tMain,u2,uLod).rgb;
  // lớp ảnh nét gấp đôi cho nửa phía trước (-90..90 độ, cao -38..24 độ)
  vec2 un=vec2((u2.x-.5)*2.+.5,1.-(LA0+(1.-u2.y)*(LA1-LA0)+.66322512)/1.08210414); vec2 vm=min(un,1.-un);
  float kn=uNet*smoothstep(0.,.025,vm.x)*smoothstep(0.,.06,vm.y);
  if(kn>.001){ m=mix(m,textureLod(tNet,un,uLodN).rgb,kn); am_=mix(am_,textureLod(tNetM,un,uLodN).r,kn); }
  float a=smoothstep(.06,.94,am_); float rr=ax.r*ax.r*6.*(1.+.20*rung.z);  // lá xa lật qua lại nên nắng lấp lánh
  float clear=uPlus*(1.-uNight)*(1.-.65*uRain);
  if(kn>.1 && uFine>.02 && clear>.02){
    vec3 blur=textureLod(tNet,un,uLodN+1.38).rgb;
    vec3 delta=m-blur;
    float strength=1.-smoothstep(.06,.24,max(max(abs(delta.r),abs(delta.g)),abs(delta.b)));
    m=clamp(m+clamp(delta,-.07,.07)*(.35*clear*kn*strength*uFine),0.,1.);
  }
  float shade=1.-smoothstep(.025,.6,rr);
  float small=1.-smoothstep(.09,.46,dot(m,vec3(.25,.65,.10)));
  vec3 lit=m*m*(uAmb*(1.-.16*clear*shade*(.35+.65*small))+uSun*rr*(1.-.11*small*clear));
  if(uRain>.01){
   float wet=smoothstep(.035,.35,uRain)*(.38+.62*shade);
   lit*=1.-.15*wet;
   lit+=vec3(.64,.78,.92)*uAmb*wet*rr*.04;
  }
  if(uNight>.01)lit+=m*m*vec3(.012,.025,.045)*uNight*(.32+rr)*(1.-.68*uRain);
  lit*=1.-.16*uRain; if(uDen>.01){
 float angle2=max(0.,2.-2.*dot(d,uBucketDir));
 float beam=.62*exp(-angle2*13.3)+1.02*exp(-angle2*49.8);
 float focus=smoothstep(.79,.975,dot(normalize(uF),uBucketDir));
 float theta=max(0.,1.-dot(d,normalize(uF)));
 float regular=(1.14*exp(-theta*21.)+.49*exp(-theta*5.))/(1.+.075*z+.006*z*z);
 lit+=m*m*vec3(1.,.86,.62)*uDen*mix(regular,beam,focus);
 }
  if(uGlow>.01){ float g=lamps(d,EYE); lit+=vec3(1.,.55,.18)*uGlow*(g*.75+exp(-pow(length(vec2(lon+.294,d.z/length(d.xy)-.004)/vec2(.13,.05)),2.))*.045*(.3+m.r*3.)*uNha); }
  if(uGlow>.01){
  vec2 b=vec2(min(abs(lon+.371),abs(lon+.2164)),d.z/max(length(d.xy),.1)+.0018);
  float fall=dot(b,b);
  lit+=vec3(1.,.42,.11)*uGlow*uNha*(.091/(1.+fall*1150.)+.021/(1.+fall*140.))*smoothstep(10.,24.,z);
  }
  lit=mix(uHz,lit,exp(-max(0.,z-6.*uPlus)*uHaze));
  vec3 bg; float t; if(d.z>0.) bg=sky(d); else bg=a<.995?water(d,t):vec3(0.);
  vec3 c=mix(bg,lit,a)*uExp;
  c*=1.-.20*pow(length(vN*vec2(.72,.80)),2.6);
  c=tone(c);
  float lightness=dot(c,vec3(.24,.66,.10));
  c=mix(c,mix(vec3(lightness),c,1.065),uPlus*(1.-uNight));
  c-=uPlus*(1.-uNight)*.013*(1.-smoothstep(.08,.55,lightness));
  { float L=dot(c,vec3(.3,.6,.1)); vec2 g=floor(gl_FragCoord.xy/max(1.,uGr)); c+=(h1(g+floor(uT*12.)*.37)+h1(g*1.7+floor(uT*12.)*.61)-1.)*(.011-.006*L)*(1.-.65*uPlus); }  // hạt ảnh nhẹ như máy ảnh
  o=vec4(c,1.);
}`;

export const LA_V = `in vec2 gs; in vec2 iB; in vec4 iD; in vec2 iW; in vec4 iC; out vec2 vU,vN; out float vZ,vS; uniform vec3 uF,uR,uU; uniform sampler2D tNoise; uniform vec4 air16;uniform float uT,uWind; ${GIO}
void main(){ // mỗi chiếc lá: iB gốc, iD giữa + ngọn (lệch so với gốc), iW nửa bề ngang; iC = độ xa, nhánh, loại, ngẫu nhiên
  float lon=iB.x*PI2-3.14159265,lat=iB.y*2.4-1.2, q=iC.w,nh=iC.y*PI2,loai=floor(iC.z*255.+.5); vec2 M=iD.xy*.7,T=iD.zw*.7,W=iW*.0875; float r=iC.x*iC.x*120.;
  float t=gs.y,s=1.-t; vec2 K=2.*M-.5*T; float w=sin(3.14159*pow(t*.93+.05,.85)); vec2 nghi=2.*t*s*K+t*t*T+W*gs.x*w; // dáng lúc lặng gió, dùng để lấy đúng màu trong ảnh
  vec2 uv0=vec2(iB.x,1.-(lat+1.0821041)/LAT); vec2 mu=uv0+vec2(M.x/PI2,-M.y/LAT); vec3 g=gioNen(mu,lon+M.x,lat+M.y); vec2 cay=vec2(-g.x*PI2,g.y*LAT);
  float c=con(lon+M.x,lat+M.y), tt=uT-.47*lon-.13*t-.085*iC.y, xo=textureLod(tNoise,vec2(lon*2.6-tt*.16,lat*2.2+nh*.05),1.).b; c*=.45+1.1*smoothstep(.30,.72,xo); c=min(c,1.7); // xoáy gió nhỏ trong tán
  float L=length(T); vec2 nhanh=vec2(0.); float quay=0.,lat_=0.,n1=sin(tt*(1.5+iC.y*1.1)+nh),n2=sin(tt*(2.9+iC.y*1.7)+nh*3.);
  float f1=4.6+q*4.2,f2=9.+q*5.; float run=sin(tt*f1+q*40.)*.62+sin(tt*f2+q*91.+nh)*.38; float nhay=smoothstep(.10,.85,c)*(.30+1.4*q*q);
  if(loai<.5||loai>5.5){ nhanh=vec2(.55*c+.45*n1*c,-.22*c+.30*n2*c)*min(.030/r,.0060); quay=(.12*n1+.50*run*nhay)*c*.95; lat_=run*nhay*c; }
  else if(loai<1.5){ quay=(.05*n1+.12*run*nhay)*c; lat_=.5*run*nhay*c; }
  else if(loai<2.5){ float p=(lon*r*1.4-tt*2.3)+q*1.3; float uon=c*(.13+.13*sin(p)+.05*sin(p*2.3+q*9.)); vec2 D=vec2(uon,-abs(uon)*.28)*L; nghi+=0.; nhanh=D*t*t; quay=.02*run*c; }
  else if(loai<3.5){ nhanh=vec2(.6*c+.5*n1*c,.35*n2*c)*min(.05/r,.0040); quay=(.14*n1+.36*run*nhay)*c*.6; lat_=run*nhay*c; }
  else if(loai<4.5){ quay=.025*n1*c; } else { quay=(.03*n1+.07*run*nhay)*c; lat_=.4*run*nhay*c; }
  float cl=cos(lat); float cq=cos(quay),sq=sin(quay); float day=(loai<.5||loai>5.5)?1.:smoothstep(0.,.25,t); vec2 K2=2.*M-.5*T; vec2 gi=2.*t*s*K2+t*t*T, ng=W*gs.x*w*(1.-.34*abs(lat_)*step(.01,abs(lat_))); vec2 p=gi+ng; p.x*=cl; p=mix(p,vec2(p.x*cq-p.y*sq,p.x*sq+p.y*cq),day); p.x/=cl;
  float flex9=t*t*(.5+.5*t);
 nhanh+=vec2(.056*c,-.020*c)*flex9*min(.052,L)*(.7+.3*n1);
 vec2 A=vec2(lon,lat)+p+nhanh+cay; vec3 d=vec3(sin(A.x)*cos(A.y),cos(A.x)*cos(A.y),sin(A.y));
  gl_Position=vec4(dot(d,uR)/dot(uR,uR),dot(d,uU)/dot(uU,uU),0.,dot(d,uF)); vN=gl_Position.xy/max(gl_Position.w,.01); vU=uv0+vec2(nghi.x/PI2,-nghi.y/LAT); vZ=r; vS=1.+clamp(lat_*.30,-.22,.34); }`;
export const LA_F = `precision highp float; precision highp sampler2D; in vec2 vU,vN; in float vZ,vS; out vec4 o; uniform sampler2D tNet,tMain,tAux; uniform float uPlus,uNet,uLodN,uLod,uHaze,uExp,uDen,uAsp,uRain; uniform vec3 uAmb,uSun,uHz; const float PI=3.14159265; ${TONE}
void main(){ vec2 u2=vU; vec3 m=textureLod(tMain,u2,uLod).rgb; vec2 un=vec2((u2.x-.5)*2.+.5,1.-(-1.0821041+(1.-u2.y)*1.9198621+.66322512)/1.08210414); vec2 vm=min(un,1.-un); float kn=uNet*smoothstep(0.,.025,vm.x)*smoothstep(0.,.06,vm.y); if(kn>.001) m=mix(m,textureLod(tNet,un,uLodN).rgb,kn);
  float ax=textureLod(tAux,u2,max(uLod-1.,0.)+1.).r; vec3 lit=m*m*(uAmb*(1.+(vS-1.)*.45)*(1.-.09*uPlus*(1.-smoothstep(.04,.36,ax)))+uSun*ax*ax*6.*vS); lit*=1.-.16*uRain; if(uDen>.01) lit+=m*m*vec3(1.,.86,.62)*uDen*(1.14*exp(-dot(vN*vec2(uAsp,1.),vN*vec2(uAsp,1.))*2.9)+.49*exp(-dot(vN*vec2(uAsp,1.),vN*vec2(uAsp,1.))*.7))/(1.+.075*vZ+.006*vZ*vZ);
  lit=mix(uHz,lit,exp(-max(0.,vZ-6.*uPlus)*uHaze)); vec3 c=lit*uExp; c*=1.-.20*pow(length(vN*vec2(.72,.80)),2.6); o=vec4(tone(c),1.); }`;

// cần câu: ống tròn, da quét từ tre thật, có mặt nổi và lớp bóng
export const CAN_V = `in vec2 tv; in vec3 nor,tan; out vec2 v; out vec3 vN,vT,vP; void main(){ v=tv; vN=nor; vT=tan; vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
export const CAN_F = `precision highp float; in vec2 v; in vec3 vN,vT,vP; out vec4 o; uniform sampler2D tC,tX; uniform float drops13; uniform vec3 uGrip;uniform vec3 uAmb,uSun,uNang; uniform float uExp,uDen; ${TONE}
void main(){ vec3 m=texture(tC,v).rgb; m*=m; vec3 x=texture(tX,v).rgb; vec3 T=normalize(vT),n0=normalize(vN),B=normalize(cross(T,n0)); vec2 g=(.5-x.xy)/.30; vec3 N=normalize(n0-B*g.x-T*g.y); float bo=x.z;
  vec3 V=normalize(cameraPosition-vP); float nv=clamp(dot(N,V),0.,1.),up=N.y*.5+.5,nl=max(dot(N,uNang),0.);
  vec3 troi=uAmb*mix(vec3(.30,.31,.24),vec3(1.22,1.24,1.30),up*up*(3.-2.*up)); vec3 c=m*(troi+uSun*nl*1.0+vec3(1.,.86,.62)*uDen*.85*nv*nv);
  vec3 R=reflect(-V,N),Hh=normalize(V+uNang); float F=.035+.55*pow(1.-nv,5.),s=mix(6.,90.,bo*bo),dv=pow(nv,mix(8.,70.,bo));
  c+=bo*(uAmb*vec3(.95,1.,1.08)*smoothstep(-.25+.2*bo,.75,R.y)*F*2.2+uSun*pow(max(dot(N,Hh),0.),s)*(.04+.10*bo)*step(.0,nl)*min(1.,nl*6.)+vec3(1.,.86,.62)*uDen*dv*.07);
  float dist13=distance(vP,uGrip);
 float coat13=clamp(.24+bo*.75,0.,1.);
 vec3 sky13=reflect(-V,n0);
 float band13=1.-smoothstep(.0,.22,abs(sky13.y-.52));
 c+=coat13*(uAmb*(.038+.088*drops13)*band13+uSun*.24*pow(max(dot(n0,Hh),0.),122.)*nl);
 if(drops13>.025 && dist13<1.15){
   vec2 uv13=vec2(v.x*15.,v.y*sqrt(max(0.,v.y))*202.);
   uv13.y+=fract(floor(uv13.x)*.618034)*3.8;
   uv13.x+=fract(floor(uv13.y)*.419)*.61;
   vec2 id13=floor(uv13);
   vec3 hash13=fract(vec3(id13.xyx)*vec3(.1031,.1030,.0973));
   hash13+=dot(hash13,hash13.yzx+33.33);
   vec2 rand13=fract((hash13.xx+hash13.yz)*hash13.zy);
   vec2 p13=(fract(uv13)-.31-.38*rand13)*vec2(5.2,2.95)*(.91+.72*fract(rand13.x*25.));
   float r13=dot(p13,p13);
   float bead13=(1.-smoothstep(.52,1.,r13))*smoothstep(.0,.16,drops13*.44-fract(31.*rand13.y+11.*rand13.x))*(1.-smoothstep(.57,1.15,dist13));
   vec2 light13=p13-vec2(-.24,.32);
   c=mix(c,c*(.66+.46*r13)+(uAmb+uSun*.44+uDen*.28)*(.056+.59*(1.-smoothstep(0.,.16,dot(light13,light13)))),bead13);
 }
 c*=.41+.59*smoothstep(.079,.164,dist13); o=vec4(tone(c*uExp),1.); }`;
// ảnh tay, cá, xô: chụp dưới trời sáng, đổi sáng theo giờ
export const ANH_V = `out vec2 v; out vec3 vW; out float vS; uniform vec4 uBe; uniform float uBx; void main(){ v=uv; vec3 p=position; vS=1.; // uBe: x = độ quặt đuôi về phía mình hay ra xa (rad), y = mép dưới con cá, z = mép trên cánh tay, w = tâm thân cá
  float q=uBx-uv.x; if(abs(uBe.x)>.0005&&q>0.){ float w=smoothstep(uBe.z,uBe.y,uv.y), x=0.,d=0.,g=0.; for(int i=0;i<8;i++){ float s=q*(float(i)+.5)/8.; g=uBe.x*pow(clamp(s/.42,0.,1.3),1.35); x+=cos(g)*q/8.; d+=sin(g)*q/8.; }
    p.x=mix(p.x,uBx-.5-x*(1.+d*.30),w); p.y=mix(p.y,uBe.w-.5+(uv.y-uBe.w)*(1.+d*.55),w); vS=1.-w*.42*sin(g)*(g>0.?.55:-.9); }
  vW=(modelMatrix*vec4(p,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
export const ANH_F = `precision highp float; in vec2 v; in vec3 vW; in float vS; out vec4 o; uniform sampler2D t,tMask,tAux; uniform float uChe; uniform vec3 uAmb,uSun; uniform float uExp,uDen,uA; uniform vec4 uO; uniform vec3 uMau; ${TONE}
void main(){ vec4 x=texture(t,uO.xy+v*uO.zw); if(x.a*uA<.004) discard;
  if(uChe>.5){ // thú ở xa hơn cọc, bụi, xuồng thì bị che khuất
    vec3 D=vec3(vW.x,-vW.z,vW.y-1.95); float l=length(D); vec2 q=vec2(atan(D.x,D.y)/6.2831853+.5,1.-(asin(D.z/l)+1.0821041)/1.9198622); float b=textureLod(tAux,q,1.).b; x*=1.-smoothstep(.2,.8,textureLod(tMask,q,0.).r)*step(b*b*120.+.75,l); if(x.a<.004) discard; } x.rgb/=max(x.a,.004); vec3 m=pow(x.rgb,vec3(2.2))*uMau*vS; vec3 l=(uAmb+uSun*.42)*uExp/1.68+vec3(1.,.88,.68)*uDen*.62; vec3 c=m*l; c=c/(1.+max(l-1.,0.)*.35*c); o=vec4(pow(c,vec3(1./2.2)),x.a*uA); }`;
export const XO_V = `in vec2 tv; out vec2 v; void main(){ v=tv; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
export const XO_F = `precision highp float; in vec2 v; out vec4 o; uniform sampler2D t,tx; uniform vec3 uAmb,uSun; uniform float uExp,uDen,uT,uGon,uRain,uHaze; uniform vec3 uHz; uniform vec4 uE,uInner; uniform vec2 uWater; uniform vec4 uC; ${TONE}
void main(){ vec2 u=v; vec2 q=v-uC.xy; float r=length(vec2(q.x*uE.x+q.y*uE.y,q.x*uE.z+q.y*uE.w)); vec2 b=vec2(v.x*2.-1.,1.-v.y*2.)-uWater;
 float inner=length(vec2(dot(uInner.xy,b),dot(uInner.zw,b)));
 float n=(1.-smoothstep(.65,.85,r))*(1.-smoothstep(.74,.925,inner)); if(n>0.) u+=n*(vec2(sin(r*26.-uT*9.),cos(r*22.-uT*8.))*.0016*uGon+vec2(sin(uT*1.3+v.y*60.),cos(uT*1.1+v.x*50.))*.0012);
 vec3 m=texture(t,u).rgb; float x=texture(tx,u).r; vec3 c=m*m*(uAmb+uSun*x*x*6.)*(1.-.16*uRain)+m*m*vec3(1.,.86,.62)*uDen*(.62*exp(-dot(q,q)*2.4)+1.02*exp(-dot(q,q)*9.)); vec2 foot=(v-vec2(.485,.672))/vec2(.162,.076);
 float base=1.-smoothstep(.60,1.42,length(foot));
 float rimShade=(1.-smoothstep(.87,1.0,inner))*smoothstep(.42,.94,r);
 c*=1.-.25*base-.19*rimShade;
 c=mix(uHz,c,exp(-2.9*uHaze)); vec2 e=smoothstep(vec2(0.),vec2(.10),v)*smoothstep(vec2(1.),vec2(.90),v); o=vec4(tone(c*uExp),(1.-smoothstep(.315,.49,length(v-.5)))); }`;
// cá trong xô: chỉ hiện phần nằm trong miệng xô và mặt nước
export const CX_V = `in vec2 tv,pc; out vec2 v,k; void main(){ v=tv; k=pc; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
export const CX_F = `precision highp float; in vec2 v,k; out vec4 o; uniform sampler2D t; uniform vec3 uAmb,uSun; uniform float uExp,uDen; uniform vec4 uM,uN; uniform vec2 uMc,uNc;
float tr(vec2 q,vec4 m){ return length(vec2(q.x*m.x+q.y*m.y,q.x*m.z+q.y*m.w)); }
void main(){ vec4 x=texture(t,v); if(x.a<.02) discard; x.rgb/=x.a; float g=smoothstep(1.,.965,tr(k-uMc,uM))*smoothstep(1.,.95,tr(k-uNc,uN)); vec3 m=pow(x.rgb,vec3(2.2)); m=mix(m*1.7+.012,vec3(.12,.115,.07),.20); vec3 l=(uAmb+uSun*.34)*uExp/1.68+vec3(1.,.88,.68)*uDen*.45; o=vec4(pow(m*l,vec3(1./2.2)),x.a*.90*g); }`;

// vệt mưa: vẽ riêng để rơi trước cả cần và xô
export const MUA_F = `precision highp float; in vec2 vN; out vec4 o; uniform vec3 uHz; uniform float uT,uRain,uExp,uAsp; float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } ${TONE}
void main(){ float rn=0.; for(int L=0;L<3;L++){ float s=1.+float(L)*.8; vec2 q=vec2(vN.x*uAsp+vN.y*.06,vN.y)*s; vec2 g=vec2(q.x*26.,q.y*1.5+uT*(4.6-float(L)*.6)); vec2 id=floor(g); g.y+=h1(vec2(id.x,float(L)))*7.; id=floor(g); vec2 f=fract(g); float r=h1(id+float(L)*11.); rn+=step(.62,r)*smoothstep(.10,.0,abs(f.x-.2-r*.5))*smoothstep(0.,.3,f.y)*smoothstep(1.,.35,f.y)*(.34-float(L)*.08); }  o=vec4(tone(uHz*1.35*uExp),clamp(rn*uRain*.42,0.,1.)); }`;
