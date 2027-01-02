const side08={chep:[149,322,17,1],chim_trang:[149,297,20,.55],diec:[149,315,19,.94],loc:[136,330,11,.48],me:[149,347,14,.38],ro_dong:[149,312,21,.88],ro_phi:[149,303,20,1],that_lat:[149,340,16,.29],tram_co:[149,325,14,1],tre:[136,330,9,0]};
const held08={chep:[1130,464,19],chim_trang:[1128,407,21],diec:[956,418,16],loc:[1144,476,14],me:[1124,484,16],ro_dong:[887,418,13],ro_phi:[1036,407,20],that_lat:[1095,442,17],tram_co:[1132,487,18],tre:[1144,456,10]};
const grand08={chep:[1149,521,19],chim_trang:[1140,480,22],loc:[1161,529,15],that_lat:[1130,523,18],tram_co:[1150,529,17],tre:[1159,522,10]};
// Con cá 3D uốn thân thật: khung thân từng loài + ảnh chụp ngang con cá, xương sống cong theo mô phỏng quẫy
import * as THREE from 'three';
// [lưng, bụng, nửa bề ngang] dọc thân, từ mõm (0) tới gốc đuôi (1)
const HINH={"ro_dong":[[-0.0029,0.0126,0.0218,0.032,0.0419,0.0509,0.0584,0.0644,0.0691,0.0715,0.0815,0.0912,0.1009,0.1102,0.1261,0.1409,0.1518,0.1607,0.1665,0.1698,0.1711,0.1711,0.1704,0.1691,0.1665,0.1626,0.1576,0.1516,0.1448,0.1374,0.1294,0.1198,0.1085,0.0968,0.086,0.0774,0.072,0.0691,0.0666,0.0587],[-0.0029,-0.0167,-0.026,-0.0372,-0.0478,-0.0569,-0.0641,-0.0692,-0.0725,-0.0734,-0.0815,-0.0891,-0.0971,-0.1054,-0.1195,-0.1322,-0.142,-0.1505,-0.1567,-0.161,-0.1637,-0.1649,-0.1651,-0.1643,-0.1619,-0.1581,-0.153,-0.1469,-0.14,-0.1324,-0.1244,-0.1148,-0.1035,-0.0918,-0.081,-0.0724,-0.067,-0.0641,-0.0616,-0.0538],[0.0,0.0103,0.0203,0.0261,0.0309,0.0357,0.0395,0.041,0.0408,0.043,0.0459,0.0479,0.0479,0.0499,0.0531,0.0571,0.0586,0.0627,0.0581,0.0578,0.0573,0.0561,0.0543,0.0521,0.0495,0.0468,0.0439,0.0411,0.0382,0.035,0.0316,0.0282,0.0248,0.0215,0.0185,0.0159,0.0135,0.0112,0.0052,0.0014]],"diec":[[-0.0074,0.0058,0.0163,0.0264,0.0362,0.0453,0.053,0.0591,0.064,0.0665,0.0766,0.0865,0.0966,0.1062,0.123,0.139,0.1513,0.1621,0.1707,0.1773,0.1819,0.1845,0.1849,0.1822,0.1768,0.1692,0.1601,0.1499,0.1394,0.129,0.1194,0.1087,0.0965,0.0843,0.0738,0.0666,0.0639,0.065,0.0672,0.0635],[-0.0074,-0.0129,-0.0317,-0.0384,-0.0474,-0.0553,-0.0613,-0.0654,-0.068,-0.0686,-0.0762,-0.0838,-0.092,-0.1009,-0.1165,-0.1308,-0.1419,-0.1506,-0.1569,-0.1612,-0.1637,-0.1648,-0.1648,-0.1629,-0.1593,-0.1541,-0.1477,-0.1403,-0.1321,-0.1233,-0.1144,-0.1033,-0.0901,-0.0767,-0.0649,-0.0567,-0.0537,-0.0548,-0.0571,-0.0535],[0.0,0.0131,0.0196,0.0251,0.0297,0.0318,0.0347,0.0376,0.0389,0.0413,0.044,0.0461,0.046,0.0486,0.0517,0.0559,0.0529,0.0554,0.0556,0.0553,0.0548,0.0537,0.052,0.0498,0.0474,0.0447,0.042,0.0394,0.0366,0.0335,0.0303,0.0269,0.0237,0.0206,0.0177,0.0152,0.0129,0.0107,0.0049,0.0013]],"ro_phi":[[-0.0008,0.0153,0.0285,0.0412,0.0533,0.0644,0.0738,0.0813,0.0872,0.0904,0.1036,0.1163,0.1288,0.1406,0.1602,0.1786,0.1928,0.2029,0.2096,0.2134,0.215,0.2152,0.2143,0.2109,0.2051,0.1974,0.1882,0.1779,0.1668,0.1555,0.1442,0.1312,0.116,0.1007,0.0872,0.0773,0.0728,0.0725,0.0734,0.068],[-0.0008,-0.0067,-0.0285,-0.0415,-0.0538,-0.0645,-0.0728,-0.0787,-0.0823,-0.0831,-0.092,-0.1007,-0.1098,-0.1194,-0.1358,-0.1504,-0.1617,-0.1709,-0.1775,-0.1818,-0.1841,-0.185,-0.1845,-0.1817,-0.1768,-0.1702,-0.1622,-0.1533,-0.1438,-0.134,-0.1243,-0.1132,-0.1002,-0.0871,-0.0755,-0.067,-0.0631,-0.0628,-0.0636,-0.058],[0.0,0.0125,0.0185,0.0234,0.0278,0.0317,0.0331,0.0344,0.0356,0.0374,0.0401,0.042,0.0419,0.0445,0.0471,0.0511,0.0481,0.0503,0.0505,0.0503,0.0498,0.0488,0.0473,0.0453,0.0431,0.0407,0.0382,0.0358,0.0332,0.0305,0.0275,0.0245,0.0215,0.0187,0.0161,0.0138,0.0118,0.0097,0.0045,0.0012]],"chep":[[-0.0217,-0.0088,0.0016,0.012,0.0225,0.0325,0.0414,0.049,0.0557,0.0603,0.0643,0.0738,0.0835,0.0928,0.1086,0.1235,0.1348,0.1438,0.1502,0.1545,0.157,0.1579,0.1575,0.1546,0.1495,0.1426,0.1345,0.1256,0.1165,0.1076,0.0995,0.0906,0.0805,0.0706,0.062,0.0562,0.0542,0.0553,0.0574,0.0542],[-0.0217,-0.0313,-0.042,-0.0528,-0.0591,-0.0632,-0.0682,-0.0715,-0.0738,-0.0747,-0.0757,-0.0807,-0.0861,-0.0923,-0.1027,-0.1125,-0.1199,-0.1259,-0.1304,-0.1334,-0.1352,-0.1358,-0.1354,-0.1339,-0.131,-0.1267,-0.1214,-0.1153,-0.1086,-0.1016,-0.0945,-0.086,-0.0761,-0.066,-0.0572,-0.0512,-0.0492,-0.0503,-0.0524,-0.0492],[0.0,0.0107,0.018,0.0237,0.0292,0.0341,0.0382,0.0417,0.0437,0.046,0.0477,0.0495,0.0501,0.0527,0.0563,0.0607,0.0578,0.0604,0.0606,0.0603,0.0598,0.0586,0.0567,0.0544,0.0517,0.0488,0.0458,0.0429,0.0399,0.0365,0.033,0.0294,0.0258,0.0224,0.0193,0.0166,0.0141,0.0117,0.0054,0.0014]],"tram_co":[[-0.0105,0.0011,0.0087,0.0166,0.0243,0.0315,0.0374,0.0422,0.0461,0.048,0.0539,0.0591,0.0643,0.069,0.0768,0.0848,0.0903,0.0954,0.0994,0.1023,0.1041,0.1051,0.1052,0.1043,0.1022,0.0989,0.0947,0.09,0.0849,0.0797,0.0747,0.0689,0.0621,0.0553,0.0496,0.0457,0.0447,0.0459,0.0477,0.0452],[-0.0105,-0.0112,-0.0303,-0.0353,-0.0424,-0.0487,-0.0535,-0.0567,-0.0588,-0.0595,-0.0646,-0.0688,-0.073,-0.0773,-0.0824,-0.0873,-0.0907,-0.0946,-0.0977,-0.1,-0.1015,-0.1022,-0.1022,-0.1014,-0.0996,-0.0968,-0.0934,-0.0893,-0.0847,-0.0798,-0.0746,-0.0682,-0.0604,-0.0524,-0.0455,-0.0409,-0.0395,-0.0407,-0.0426,-0.0402],[0.0,0.0117,0.0187,0.0233,0.0279,0.0313,0.0321,0.0344,0.0356,0.0372,0.0402,0.0412,0.0419,0.0444,0.0471,0.0511,0.0481,0.0503,0.0505,0.0503,0.0498,0.0488,0.0473,0.0453,0.0431,0.0407,0.0382,0.0358,0.0332,0.0305,0.0275,0.0245,0.0215,0.0187,0.0161,0.0138,0.0118,0.0097,0.0045,0.0012]],"me":[[-0.0034,0.0131,0.017,0.0292,0.0379,0.0457,0.0519,0.0564,0.0594,0.0628,0.0696,0.076,0.0826,0.0889,0.0999,0.1107,0.118,0.1238,0.1282,0.1309,0.132,0.1318,0.1306,0.1285,0.1247,0.1194,0.1132,0.1062,0.0989,0.0915,0.0845,0.0765,0.0673,0.0582,0.0506,0.0458,0.045,0.0475,0.051,0.0498],[-0.0034,-0.0144,-0.0258,-0.0369,-0.0473,-0.0564,-0.0635,-0.0685,-0.0718,-0.0759,-0.0848,-0.0927,-0.1004,-0.108,-0.1197,-0.1292,-0.1355,-0.1408,-0.1452,-0.1475,-0.1482,-0.1475,-0.1458,-0.1432,-0.1389,-0.1333,-0.1266,-0.119,-0.1109,-0.1027,-0.0944,-0.0848,-0.0737,-0.0626,-0.053,-0.0464,-0.0441,-0.0452,-0.0474,-0.0448],[0.0,0.0084,0.0166,0.0214,0.0251,0.029,0.0306,0.0314,0.0315,0.0344,0.0365,0.0384,0.0378,0.0404,0.0426,0.0464,0.0433,0.0453,0.0455,0.0452,0.0448,0.0439,0.0425,0.0408,0.0388,0.0366,0.0344,0.0322,0.0299,0.0274,0.0248,0.022,0.0194,0.0168,0.0145,0.0124,0.0106,0.0088,0.004,0.0011]],"tre":[[-0.005,0.0071,0.0133,0.0189,0.0239,0.0283,0.0315,0.0336,0.0356,0.0414,0.0451,0.0476,0.0502,0.0524,0.058,0.0643,0.0674,0.0693,0.0706,0.0716,0.0726,0.073,0.0728,0.072,0.0709,0.0693,0.0674,0.0652,0.0629,0.0604,0.0578,0.0549,0.0516,0.048,0.0445,0.041,0.0379,0.0352,0.0323,0.0271],[-0.005,-0.0084,-0.025,-0.0291,-0.0345,-0.0391,-0.042,-0.0434,-0.0441,-0.0477,-0.0506,-0.053,-0.0554,-0.0568,-0.0606,-0.0654,-0.0685,-0.0711,-0.0732,-0.0746,-0.0754,-0.0752,-0.0742,-0.0724,-0.0701,-0.0673,-0.0642,-0.061,-0.0578,-0.0547,-0.0518,-0.0489,-0.0458,-0.0426,-0.0394,-0.0365,-0.0339,-0.0318,-0.0297,-0.0251],[0.0,0.0197,0.0305,0.0377,0.0439,0.0488,0.0508,0.052,0.0526,0.0554,0.0551,0.0553,0.0575,0.0562,0.0574,0.0533,0.0477,0.0451,0.0429,0.0427,0.0423,0.0415,0.0402,0.0385,0.0366,0.0346,0.0325,0.0304,0.0283,0.0259,0.0234,0.0208,0.0183,0.0159,0.0137,0.0117,0.01,0.0083,0.0038,0.001]],"loc":[[-0.0073,0.0041,0.008,0.0139,0.0197,0.0251,0.0294,0.0327,0.0354,0.0382,0.042,0.0449,0.048,0.0509,0.0573,0.0643,0.0681,0.0707,0.0727,0.0744,0.076,0.0769,0.0773,0.0771,0.0764,0.0753,0.0738,0.0721,0.0701,0.068,0.0658,0.0633,0.0602,0.0569,0.0536,0.0506,0.0479,0.0458,0.0436,0.0379],[-0.0073,-0.0073,-0.0246,-0.0287,-0.035,-0.0408,-0.0451,-0.0479,-0.0496,-0.0512,-0.0542,-0.0563,-0.0586,-0.0609,-0.0648,-0.0694,-0.0722,-0.0745,-0.0762,-0.0776,-0.0787,-0.0792,-0.0792,-0.0787,-0.0777,-0.0764,-0.0747,-0.0728,-0.0706,-0.0683,-0.0658,-0.0629,-0.0595,-0.0558,-0.0521,-0.0487,-0.0459,-0.0438,-0.0415,-0.0359],[0.0,0.0119,0.0224,0.0293,0.035,0.0406,0.0452,0.0486,0.0499,0.0502,0.0506,0.0499,0.0492,0.0481,0.0473,0.0443,0.0447,0.0501,0.0429,0.0427,0.0423,0.0415,0.0402,0.0385,0.0366,0.0346,0.0325,0.0304,0.0283,0.0259,0.0234,0.0208,0.0183,0.0159,0.0137,0.0117,0.01,0.0083,0.0038,0.001]],"chim_trang":[[0.0003,0.0172,0.0312,0.0446,0.0574,0.069,0.0788,0.0867,0.0928,0.096,0.1113,0.1269,0.1429,0.1588,0.1861,0.2113,0.2305,0.2445,0.2542,0.2604,0.2637,0.2649,0.2644,0.2607,0.254,0.2446,0.233,0.2198,0.2052,0.1897,0.1739,0.155,0.1329,0.1103,0.0897,0.0741,0.0654,0.0622,0.061,0.0542],[0.0003,-0.009,-0.0288,-0.0428,-0.0558,-0.0671,-0.076,-0.0823,-0.0863,-0.0873,-0.0987,-0.1106,-0.1236,-0.1378,-0.1632,-0.1866,-0.205,-0.2189,-0.2286,-0.235,-0.2386,-0.2399,-0.2394,-0.2358,-0.2292,-0.2202,-0.2092,-0.1966,-0.1829,-0.1686,-0.154,-0.1367,-0.1165,-0.0958,-0.0773,-0.0634,-0.0564,-0.0546,-0.0546,-0.0492],[0.0,0.0113,0.0164,0.0206,0.0244,0.0268,0.0273,0.0296,0.0305,0.0316,0.0342,0.0358,0.0357,0.0384,0.0403,0.044,0.0408,0.0428,0.0429,0.0427,0.0423,0.0415,0.0402,0.0385,0.0366,0.0346,0.0325,0.0304,0.0283,0.0259,0.0234,0.0208,0.0183,0.0159,0.0137,0.0117,0.01,0.0083,0.0038,0.001]],"that_lat":[[-0.0316,-0.0215,-0.0143,-0.0074,-0.0007,0.0056,0.0109,0.0151,0.0188,0.0234,0.0321,0.0419,0.0534,0.0655,0.0879,0.1078,0.1217,0.1324,0.1404,0.146,0.1494,0.1503,0.1474,0.1413,0.133,0.1233,0.1129,0.1026,0.0934,0.0855,0.0776,0.0697,0.0616,0.0536,0.0456,0.0378,0.0303,0.0228,0.0153,0.0072],[-0.0316,-0.04,-0.0495,-0.0493,-0.0512,-0.0628,-0.0701,-0.0701,-0.072,-0.0746,-0.0794,-0.0837,-0.0884,-0.0935,-0.1014,-0.1087,-0.1136,-0.1174,-0.1195,-0.1201,-0.1194,-0.1179,-0.1159,-0.1133,-0.1097,-0.1051,-0.0998,-0.0939,-0.0876,-0.0811,-0.0745,-0.0677,-0.0604,-0.0528,-0.045,-0.0373,-0.0298,-0.0225,-0.0151,-0.0072],[0.0,0.0064,0.0105,0.0134,0.0164,0.019,0.021,0.0228,0.0232,0.0256,0.0275,0.0282,0.0279,0.0302,0.0312,0.0352,0.0312,0.0327,0.0328,0.0327,0.0324,0.0317,0.0307,0.0295,0.028,0.0264,0.0248,0.0233,0.0216,0.0198,0.0179,0.0159,0.014,0.0122,0.0105,0.009,0.0076,0.0063,0.0029,0.0008]]};
const NR=40, NK=20, NS=34, SM=1.3, XS=[...Array.from({length:14},(_,i)=>(i/13)**1.7*.14),...Array.from({length:26},(_,i)=>.14+.86*(i+1)/26)];
const jaw={ro_dong:[.012,.10],diec:[.016,.13],ro_phi:[.015,.10],that_lat:[.010,-.07],tre:[.009,.02],me:[.013,-.15],chep:[.017,.17],chim_trang:[.012,.03],loc:[.009,-.11],tram_co:[.014,.09]};
const V=`out vec2 vJaw; out vec2 vT; out vec3 vN,vW; uniform vec4 uSp[${NS}]; uniform float uTam; attribute vec3 nor; uniform vec2 uJaw;
void main(){ vec3 p=position; vJaw=vec2(p.x,p.z-uTam); float s=clamp(p.x/${SM.toFixed(1)}*${(NS-1).toFixed(1)},0.,${(NS-1.001).toFixed(3)}); int i=int(s); vec4 q=mix(uSp[i],uSp[i+1],s-float(i));
  vT=vec2((p.x+.08)/1.36,.5+(p.z*.99326-abs(p.y)*.1159)/.7616);
  float cr=cos(q.w),sr=sin(q.w), y=p.y,z=p.z-uTam; vec2 yz=vec2(y*cr-z*sr,y*sr+z*cr); vec3 n=vec3(nor.x,nor.y*cr-nor.z*sr,nor.y*sr+nor.z*cr); float c=cos(q.z),d=sin(q.z); vec2 o=q.xy+min(p.x,0.)*vec2(c,d);
  float head=1.-smoothstep(.0,.093,p.x);
  float jawZ=p.z-uTam;
  float retreat=(uJaw.x+uJaw.y*jawZ)*head;
  o+=vec2(c,sin(q.z))*retreat;
  yz.x*=1.-.19*head;
  yz.y*=1.-.09*head;
  vec3 P=vec3(o.x-yz.x*d,o.y+yz.x*c,yz.y); vN=mat3(modelMatrix)*vec3(n.x*c-n.y*d,n.x*d+n.y*c,n.z); vec4 w=modelMatrix*vec4(P,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const F=`precision highp float; in vec2 vJaw; in vec2 vT; uniform vec2 uJaw; in vec3 vN,vW; out vec4 o; uniform sampler2D t; uniform vec3 uAmb,uSun,uMau; uniform float uExp,uDen,uA,uVay,uPh;
uniform vec4 eye08;
vec3 wet08(vec3 base,vec3 rgb,vec3 light,vec3 n,vec3 e,vec3 h,float up){
 vec2 size=vec2(textureSize(t,0));
 vec2 pixel=vec2(vT.x,1.-vT.y)*size;
 float lum=dot(rgb,vec3(.27,.63,.10));
 float lod=max(length(dFdx(pixel)),length(dFdy(pixel)));
 float near8=1.-smoothstep(3.,10.,lod);
 if(uVay>.5){
   float edge=smoothstep(.1,.8,lum);
   return base*vec3(1.045,1.015,.98)+light*edge*vec3(.033,.024,.013);
 }
 vec2 slope=vec2(dFdx(lum),dFdy(lum));
 float body=smoothstep(.15,.33,vJaw.x)*(1.-smoothstep(.88,1.04,vJaw.x));
 vec4 soft=texture(t,vT,1.35);
 float relief=clamp(lum-dot(soft.rgb,vec3(.27,.63,.10))/max(.005,soft.a),-.15,.15)*near8;
 float sc=body*eye08.w;
 float view=clamp(dot(n,e),0.,1.);
 float fres=.025+.975*pow(1.-view,5.);
 float variance=clamp(length(slope)*2.4+.50*(1.-near8),0.,1.);
 float gloss=clamp(dot(n,h)+dot(slope,vec2(.093,.21))*sc*near8,0.,1.);
 float glint=pow(gloss,mix(112.,29.,variance))*(1.-variance*.68);
 float broad=pow(gloss,11.);
 float bright=clamp(.42+lum*.85+relief*3.5,.1,1.5);
 float back=smoothstep(-.57,.75,up);
 vec3 env=mix(vec3(.19,.25,.17),vec3(.66,.84,1.),back);
 vec3 tint=mix(vec3(.91,1.012,1.105),vec3(1.07,1.01,.96),view);
 vec3 c8=base*(.96+relief*(.99+1.4*sc))*mix(vec3(1.),tint,body);
 c8+=light*env*(.25*fres+.042*broad+.18*glint)*bright*smoothstep(.01,.083,vJaw.x);
 c8+=light*vec3(.91,.98,1.)*max(0.,relief)*sc*(.38+.70*back);
 vec2 q=(pixel-eye08.xy)/eye08.z;
 float rad=length(q);
 float disk=1.-smoothstep(.76,1.05,rad);
 float shine=1.-smoothstep(.055,.235,length(q-vec2(-.27,-.34)-n.xy*.10));
 float iris=smoothstep(.40,.63,rad)*(1.-smoothstep(.78,1.,rad));
 c8=mix(c8,base*(.54+.62*iris)+light*(vec3(.096,.072,.033)*iris+vec3(.85,.94,1.)*(shine*.92+.06*smoothstep(.08,.84,-q.y))),disk*near8);
 return max(vec3(0.),c8);
}
void main(){ vec4 x=texture(t,vT); float a=x.a; if(a<(uVay>.5?.02:.35)) discard; x.rgb/=max(a,.004);
 float crease=vJaw.y+.002+vJaw.x*(uJaw.y+.12)-vJaw.x*vJaw.x*2.;
 float line=(1.-smoothstep(.001,.0045,abs(crease)))*(1.-smoothstep(.024,.073,vJaw.x))*smoothstep(-.008,.005,vJaw.x);
 x.rgb*=1.-line*.65; if(uVay<.5) a=1.;
  vec3 E=uPh>.5?normalize(cameraPosition-vW):vec3(0.,0.,1.), N=normalize(vN); if(dot(N,E)<0.) N=-N; float lu=dot(x.rgb,vec3(.3,.6,.1));
  vec3 dx=dFdx(vW),dy=dFdy(vW); vec3 g=(cross(dy,N)*dFdx(lu)+cross(N,dx)*dFdy(lu))/max(abs(dot(cross(dx,dy),N)),1e-9)*length(dx)*.9; vec3 M=normalize(N-g);
  vec3 m=pow(x.rgb,vec3(2.2))*uMau; vec3 l=(uAmb+uSun*.42)*uExp/1.68+vec3(1.,.88,.68)*uDen*.62;
  float nv=max(dot(N,E),0.), tr=N.y*.5+.5, k=uVay>.5?.92:mix(.56,1.,smoothstep(0.,.75,nv))*(.80+.34*tr); vec3 H=normalize(E+normalize(vec3(-.35,.85,.45)));
  float bo=pow(max(dot(M,H),0.),46.)*.145+pow(max(dot(M,H),0.),9.)*.044+pow(1.-nv,4.)*.16*tr; vec3 c=m*l*k+l*bo*mix(.22,1.,smoothstep(.06,.11,vT.x))*(uVay>.5?.25:1.)*(.35+lu); c=wet08(c,x.rgb,l,N,E,H,N.y); c=c/(1.+max(l-1.,0.)*.35*c); if(uPh>1.5){
  if(vW.y<-.087)discard;
  float under=1.-smoothstep(-.05,.0,vW.y);
  c=mix(c,vec3(.018,.036,.018),.57*under);a*=smoothstep(-.087,.008,vW.y);
 }o=vec4(pow(c,vec3(1./2.2)),a*uA); }`;
const khung={}, mo=ten=>{ if(khung[ten]) return khung[ten]; const [hi,lo,wi]=HINH[ten], P=[],N=[],I=[];
    for(let i=0;i<NR;i++){ const z0=(hi[i]+lo[i])/2,h=(hi[i]-lo[i])/2*.985,w=Math.max(wi[i],.0015),a=Math.max(0,i-1),b=Math.min(NR-1,i+1),sl=-((hi[b]-lo[b])/2-(hi[a]-lo[a])/2+wi[b]-wi[a])/2/(XS[b]-XS[a]); for(let k=0;k<NK;k++){ const g=k/NK*6.2831853,ca=Math.cos(g),sa=Math.sin(g); P.push(XS[i],w*Math.sign(sa)*Math.abs(sa)**.9*(1-.16*Math.max(ca,0)**6-.1*Math.max(-ca,0)**4),z0+h*ca); let nx=Math.max(-3,Math.min(3,sl)),ny=sa*h,nz=ca*w; const l1=Math.hypot(ny,nz)||1; ny/=l1;nz/=l1; const l2=Math.hypot(nx,1); N.push(nx/l2,ny/l2,nz/l2); } }
    for(let i=0;i<NR-1;i++) for(let k=0;k<NK;k++){ const a=i*NK+k,b=i*NK+(k+1)%NK; I.push(a,b,a+NK,b,b+NK,a+NK); }
    const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); G.setAttribute('nor',new THREE.Float32BufferAttribute(N,3)); G.setIndex(I); return khung[ten]={G,tam:(hi[1]+lo[1])/2}; };
const vay=(()=>{ const P=[],N=[],I=[],A=48,B=10; for(let i=0;i<=A;i++) for(let k=0;k<=B;k++){ P.push(-.075+1.35*i/A,0,-.37+.74*k/B); N.push(0,1,0); } for(let i=0;i<A;i++) for(let k=0;k<B;k++){ const a=i*(B+1)+k; I.push(a,a+1,a+B+1,a+1,a+B+2,a+B+1); } const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); G.setAttribute('nor',new THREE.Float32BufferAttribute(N,3)); G.setIndex(I); return G; })();
// Cá nằm trên tay: dùng đúng máy ảnh lúc chụp bàn tay, nằm yên thì trùng khít tấm ảnh, quẫy thì uốn theo xương sống
const VT_=`out vec2 vJaw; out vec2 vT; out vec3 vN,vR,vE; uniform vec4 uSp[${NS}],uK; uniform vec3 uCE,uCF,uCR,uCU; uniform float uTam,uXg; attribute vec3 nor; uniform vec2 uJaw; // uK: L, C, k, -
vec2 chieu(vec3 p,out float d){ vec3 q=vec3(uK.y-p.x*uK.x,-p.y*uK.x,p.z*uK.x)-uCE; d=dot(q,uCF); return vec2(.5+dot(q,uCR)/d/uK.z*.5,1.-(.5-dot(q,uCU)/d/uK.z*.5/.86)*.86/1.9); }
void main(){ vec3 p=position; vJaw=vec2(p.x,p.z-uTam); float s=clamp(p.x/${SM.toFixed(1)}*${(NS-1).toFixed(1)},0.,${(NS-1.001).toFixed(3)}); int i=int(s); vec4 q=mix(uSp[i],uSp[i+1],s-float(i));
  float a=max(p.x-uXg,0.),b=clamp(uXg-p.x,0.,1.); vec3 vong=vec3(0.,-.030*sin(p.x*2.4-.6),-.10*a*a-.035*b*b); float d; vec2 g0=chieu(p+vong,d); vT=vec2(g0.x,(g0.y-.62)/.38);
  float cr=cos(q.w),sr=sin(q.w), y=p.y,z=p.z-uTam; vec2 yz=vec2(y*cr-z*sr,y*sr+z*cr); vec3 n=vec3(nor.x,nor.y*cr-nor.z*sr,nor.y*sr+nor.z*cr); float c=cos(q.z),e=sin(q.z); vec2 o=q.xy+min(p.x,0.)*vec2(c,e);
  float head=1.-smoothstep(.0,.093,p.x);
  float jawZ=p.z-uTam;
  float retreat=(uJaw.x+uJaw.y*jawZ)*head;
  o+=vec2(c,sin(q.z))*retreat;
  yz.x*=1.-.19*head;
  yz.y*=1.-.09*head;
  vec3 P=vec3(o.x-yz.x*e,o.y+yz.x*c,yz.y+uTam)+vong; vec3 N=vec3(n.x*c-n.y*e,n.x*e+n.y*c,n.z); vN=vec3(-N.x,-N.y,N.z); vR=vec3(-nor.x,-nor.y,nor.z); vec2 g=chieu(P,d); vE=uCE-vec3(uK.y-P.x*uK.x,-P.y*uK.x,P.z*uK.x); gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(g-.5,(.95-d)*1500.,1.); }`;
const FT_=`precision highp float; in vec2 vJaw; in vec2 vT; uniform vec2 uJaw; in vec3 vN,vR,vE; out vec4 o; uniform sampler2D t; uniform vec3 uAmb,uSun; uniform float uExp,uDen,uA,uVay,uDong;
float sang(vec3 n,vec3 e){ return mix(.60,1.,smoothstep(0.,.7,dot(n,e)))*(.74+.36*n.z); }
uniform vec4 eye08;
vec3 wet08(vec3 base,vec3 rgb,vec3 light,vec3 n,vec3 e,vec3 h,float up){
 vec2 size=vec2(textureSize(t,0));
 vec2 pixel=vec2(vT.x,1.-vT.y)*size;
 float lum=dot(rgb,vec3(.27,.63,.10));
 float lod=max(length(dFdx(pixel)),length(dFdy(pixel)));
 float near8=1.-smoothstep(3.,10.,lod);
 if(uVay>.5){
   float edge=smoothstep(.1,.8,lum);
   return base*vec3(1.045,1.015,.98)+light*edge*vec3(.033,.024,.013);
 }
 vec2 slope=vec2(dFdx(lum),dFdy(lum));
 float body=smoothstep(.15,.33,vJaw.x)*(1.-smoothstep(.88,1.04,vJaw.x));
 vec4 soft=texture(t,vT,1.35);
 float relief=clamp(lum-dot(soft.rgb,vec3(.27,.63,.10))/max(.005,soft.a),-.15,.15)*near8;
 float sc=body*eye08.w;
 float view=clamp(dot(n,e),0.,1.);
 float fres=.025+.975*pow(1.-view,5.);
 float variance=clamp(length(slope)*2.4+.50*(1.-near8),0.,1.);
 float gloss=clamp(dot(n,h)+dot(slope,vec2(.093,.21))*sc*near8,0.,1.);
 float glint=pow(gloss,mix(112.,29.,variance))*(1.-variance*.68);
 float broad=pow(gloss,11.);
 float bright=clamp(.42+lum*.85+relief*3.5,.1,1.5);
 float back=smoothstep(-.57,.75,up);
 vec3 env=mix(vec3(.19,.25,.17),vec3(.66,.84,1.),back);
 vec3 tint=mix(vec3(.91,1.012,1.105),vec3(1.07,1.01,.96),view);
 vec3 c8=base*(.96+relief*(.99+1.4*sc))*mix(vec3(1.),tint,body);
 c8+=light*env*(.25*fres+.042*broad+.18*glint)*bright*smoothstep(.01,.083,vJaw.x);
 c8+=light*vec3(.91,.98,1.)*max(0.,relief)*sc*(.38+.70*back);
 vec2 q=(pixel-eye08.xy)/eye08.z;
 float rad=length(q);
 float disk=1.-smoothstep(.76,1.05,rad);
 float shine=1.-smoothstep(.055,.235,length(q-vec2(-.27,-.34)-n.xy*.10));
 float iris=smoothstep(.40,.63,rad)*(1.-smoothstep(.78,1.,rad));
 c8=mix(c8,base*(.54+.62*iris)+light*(vec3(.096,.072,.033)*iris+vec3(.85,.94,1.)*(shine*.92+.06*smoothstep(.08,.84,-q.y))),disk*near8);
 return max(vec3(0.),c8);
}
void main(){ if(vT.y<0.||vT.y>1.||vT.x<0.||vT.x>1.) discard; vec4 x=texture(t,vT); float a=x.a; if(a<(uVay>.5?.02:.5)) discard; x.rgb/=max(a,.004);
 float crease=vJaw.y+.002+vJaw.x*(uJaw.y+.12)-vJaw.x*vJaw.x*2.;
 float line=(1.-smoothstep(.001,.0045,abs(crease)))*(1.-smoothstep(.024,.073,vJaw.x))*smoothstep(-.008,.005,vJaw.x);
 x.rgb*=1.-line*.65; if(uVay<.5) a=1.; vec3 E=normalize(vE),N=normalize(vN),R0=normalize(vR); if(dot(N,E)<0.) N=-N; if(dot(R0,E)<0.) R0=-R0;
  vec3 m=pow(x.rgb,vec3(2.2)); vec3 l=(uAmb+uSun*.42)*uExp/1.68+vec3(1.,.88,.68)*uDen*.62; float k=uVay>.5?1.-uDong*.12:clamp(sang(N,E)/sang(R0,E),.5,1.35); vec3 H=normalize(E+vec3(-.25,-.25,.9)); float bo=(pow(max(dot(N,H),0.),30.)*.20-pow(max(dot(R0,H),0.),30.)*.12)*uDong*(1.-uVay); vec3 c=m*l*k+l*max(bo,-.02)*(.3+m); c=wet08(c,x.rgb,l,N,E,H,N.z); c=c/(1.+max(l-1.,0.)*.35*c); o=vec4(pow(max(c,0.),vec3(1./2.2)),a*uA); }`;
export function taoCaTay(cha,mat,thu){
  const V3=()=>new THREE.Vector3(), u={eye08:{value:new THREE.Vector4()},uJaw:{value:new THREE.Vector2()},t:{value:null},uA:{value:1},uDong:{value:0},uSp:{value:Array.from({length:NS},()=>new THREE.Vector4())},uTam:{value:0},uXg:{value:.4},uK:{value:new THREE.Vector4()},uCE:{value:V3()},uCF:{value:V3()},uCR:{value:V3()},uCU:{value:V3()}};
  const than=new THREE.Mesh(new THREE.BufferGeometry(),mat(VT_,FT_,{...u,uVay:{value:0}},{depthTest:true,depthWrite:true})), la=new THREE.Mesh(vay,mat(VT_,FT_,{...u,uVay:{value:1}},{depthTest:true})); than.renderOrder=thu; la.renderOrder=thu+.1; for(const m of[than,la]){ m.frustumCulled=false; m.visible=false; cha.add(m); }
  return {u, an(){ than.visible=la.visible=false; },
    /** L: dài thân (m) lúc chụp, xg: chỗ tay đỡ, hai: hai tay đỡ; x,y,w,h,g: khung ảnh trên màn */
    dat(ten,anh,L,xg,hai,x,y,w,h,g,q,a=1){ const k=mo(ten);u.uJaw.value.set(...jaw[ten]);u.eye08.value.set(...((hai&&grand08[ten])||held08[ten]),side08[ten][3]); if(!anh.xong){ this.an(); return; } than.geometry=k.G; than.visible=la.visible=true; u.t.value=anh; u.uA.value=a; u.uTam.value=k.tam; u.uXg.value=xg; u.uDong.value=Math.min(1,(q.A+Math.abs(q.C))*1.6);
      const W=Math.max(L*1.3,.4),cx=L*.56; u.uK.value.set(L,2*cx,W/2/.99,0); u.uCE.value.set(cx+.02,-.95,.30); u.uCF.value.set(cx,0,-.045).sub(u.uCE.value).normalize(); u.uCR.value.crossVectors(u.uCF.value,V3().set(0,0,1)).normalize(); u.uCU.value.crossVectors(u.uCR.value,u.uCF.value); q.xuong(u.uSp.value,hai?[.22,.71]:[xg-Math.min(.25,.080/L),xg+Math.min(.25,.066/L)]);
      for(const m of[than,la]){ m.position.set(x,y,0); m.scale.set(w,h,1); m.rotation.z=g; } } }; }
export function taoCa(cha,mat,thu,ph){
  const u={eye08:{value:new THREE.Vector4()},uJaw:{value:new THREE.Vector2()},t:{value:null},uA:{value:1},uMau:{value:new THREE.Vector3(1,1,1)},uSp:{value:Array.from({length:NS},()=>new THREE.Vector4())},uTam:{value:0},uPh:{value:ph?1:0}};
  const than=new THREE.Mesh(new THREE.BufferGeometry(),mat(V,F,{...u,uVay:{value:0}},{depthTest:true,depthWrite:true})), la=new THREE.Mesh(vay,mat(V,F,{...u,uVay:{value:1}},{depthTest:true}));
  than.renderOrder=thu; la.renderOrder=thu+.1; for(const m of[than,la]){ m.frustumCulled=false; m.visible=false; m.matrixAutoUpdate=false; cha.add(m); }
  const X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3();
  return {u, get hien(){ return than.visible; }, an(){ than.visible=la.visible=false; },
    /** p: chỗ mõm cá; T: hướng về đuôi; S: hướng hông quay về mình; L: dài thân; q: bộ quẫy */
    dat(ten,anh,p,T,S,L,q,a=1){ const k=mo(ten);u.uJaw.value.set(...jaw[ten]);u.eye08.value.set(...side08[ten]); if(!anh.xong){ this.an(); return; } if(than.geometry!==k.G) than.geometry=k.G; than.visible=la.visible=a>.01; u.t.value=anh; u.uA.value=a; u.uTam.value=k.tam; X.copy(T).normalize(); Z.crossVectors(X,S).normalize(); Y.crossVectors(Z,X); for(const m of[than,la]){ m.matrix.makeBasis(X,Y,Z).scale(Y.set(1,1,1).multiplyScalar(L)).setPosition(p); Y.crossVectors(Z,X); m.matrixWorldNeedsUpdate=true; } if(q){q.xuong(u.uSp.value);
 const first=u.uSp.value[0],a0=first.z;
 for(const pt of u.uSp.value){pt.x-=jaw[ten][0]*Math.cos(a0);pt.y-=jaw[ten][0]*Math.sin(a0)}
 } }, spot09(s,o){
 let i=0;while(i<NR-1&&XS[i]<s)i++;
 const p=than.geometry.attributes.position;
 const a=Math.round((s>1?s:XS[i])/SM*(NS-1)),b=u.uSp.value[a],c=Math.cos(b.z),sn=Math.sin(b.z);
 const shift=s>1?0:XS[i]-a*SM/(NS-1),j=i*NK+(s<.4?3:s<.6?15:s<.8?7:13);
 const z=s>1?(s>1.1?-.032:.008):p.getZ(j)-u.uTam.value,y=s>1?0:p.getY(j);
 const side=y*Math.cos(b.w)-z*Math.sin(b.w);
 return o.set(b.x+c*shift-side*sn,b.y+sn*shift+side*c,z*Math.cos(b.w)+y*Math.sin(b.w)).applyMatrix4(than.matrix);
 },duoi(o){ const s=u.uSp.value[Math.round(1.1/SM*(NS-1))]; return o.set(s.x,s.y,0).applyMatrix4(than.matrix); } }; }

// ---- quẫy: từng hồi vài nhịp, đầu hồi mạnh rồi đuối dần, giữa hai hồi nằm lơi ra thở; cá càng dài nhịp càng chậm
const R=(a,b)=>a+Math.random()*(b-a), cl=(v,a,b)=>v<a?a:v>b?b:v;
export class Quay{
  constructor(){ this.lai(.3); }
  lai(L,cho=.15,suc=1){ Object.assign(this,{L,suc,f0:1.02/Math.sqrt(cl(L,.1,1.4)),ph:0,lag9:0,vl9:0,A:0,C:0,ben:Math.random()<.5?-1:1,hoi:null,cho,t:0,psi:0,vpsi:0,phi:R(.55,.85)*(Math.random()<.5?-1:1),vphi:0,phi0:0,bob:0,vbob:0,nhip:0}); this.phi0=this.phi; return this; }
  /** gọi mỗi khung; bao(k,manh): k='hoi' đầu hồi, k='nhip' mỗi lần quật đuôi */
  buoc(dt,bao){ this.t+=dt; dt=Math.min(dt,.05); const h=this.hoi; let muc=0,mucC=0,f=this.f0;
    if(h){ h.t+=dt; const k=h.t/h.T; if(k>=1){ this.hoi=null; this.suc*=.86; this.cho=R(.55,1.5)/Math.max(.35,this.suc)*(1+this.L*.6); } else { const co=.26/this.f0; mucC=h.t<co?this.ben*h.m*Math.sin(h.t/co*3.1416)**.8:0; muc=h.m*Math.pow(1-k,.74)*cl((h.t-co*.32)/(co*.5),0,1)*(.85+.15*Math.sin(this.ph*1.54+.7));
 f=this.f0*(1.34-.66*k)*(.98+.12*Math.sin(this.ph+.5*this.ben)); const n=Math.floor((this.ph+1.2)/3.14159); if(muc>.12&&n!==this.nhip){ this.nhip=n; const d=n%2?1:-1; this.vphi+=R(.5,1.45)*muc*(Math.random()<.68?-Math.sign(this.phi-this.phi0||1):1); this.vbob-=muc*R(.5,1.1); this.vpsi+=d*muc*.9; bao?.('nhip',muc); } } }
    else if((this.cho-=dt)<=0){ const m=cl(R(.62,1.05)*(.45+.55*this.suc),.25,1.05); this.hoi={t:0,T:Math.round(R(2,4.6)*(.6+.4*this.suc)+.4)/this.f0,m}; this.ben=-this.ben; this.ph=this.ben>0?0:3.14159; this.nhip=Math.floor((this.ph+1.2)/3.14159); this.phi0=Math.sign(this.phi||1)*R(.62,1.12); bao?.('hoi',m); }
    this.ph+=6.28318*f*dt*(h?1:.0); const ez=r=>1-Math.exp(-dt*r); this.A+=(muc-this.A)*ez(muc>this.A?16:7); this.C+=(mucC-this.C)*ez(18);
    const target9=this.A*Math.sin(this.ph-3.9)+this.C*.58;
 const freq9=12+3.4*this.f0;
 for(let j=0;j<3;j++){const d=dt/3;this.vl9+=d*(freq9*freq9*(target9-this.lag9)-1.17*freq9*this.vl9);this.lag9+=d*this.vl9;}
 const w2=9.8/(this.L*.62+.22); this.vpsi+=(-w2*this.psi-1.5*this.vpsi)*dt; this.psi+=this.vpsi*dt; this.vphi+=(-2.6*(this.phi-this.phi0)-1.58*this.vphi)*dt; this.phi+=this.vphi*dt; this.vbob+=(-88*this.bob-3.4*this.vbob)*dt; this.bob+=this.vbob*dt; }
  /** cong của thân thành 34 đốt; đầu lắc ngược chiều đuôi vì không có chỗ tựa */
  xuong(o,tua){ const n=o.length,ds=SM/(n-1),lac=.07*Math.sin(this.t*1.25)+.035*Math.sin(this.t*2.9+1), th=[]; let g=0,m=0,mw=0;
    for(let i=0;i<n;i++){ const s=i*ds, e=cl((s-.10)/.55,0,1), cung=tua?cl(Math.max(tua[0]-s,s-tua[1])/.10,0,1):1, k=cung*(tua?1.15:1)*(this.A*4.55*(.10+.90*e*e*(3-2*e))*Math.sin(this.ph-3.25*s-1.10*s*s)*(s<1?1:1.18)+this.lag9*3.7*cl((s-.68)/.45,0,1)+this.C*4.4*Math.exp(-(((s-(.46+.16*this.A))/.30)**2))+lac*.94*Math.exp(-(((s-.6)/.35)**2))); g+=k*ds; th.push(g); const w=s<1?Math.sin(3.1416*Math.pow(cl(s,0,1),.75)):0; m+=g*w; mw+=w; }
    const g0=-m/mw*.92; let x=0,y=0; for(let i=0;i<n;i++){ const s=i*ds,q=th[i]+g0; if(i){ const q0=th[i-1]+g0; x+=Math.cos((q+q0)/2)*ds; y+=Math.sin((q+q0)/2)*ds; } o[i].set(x,y,q,this.A*(tua?.30*cl((s-tua[1])*2,0,1):.42*s)*Math.sin(this.ph-3.25*s-1.10*s*s-1.0)); }
    if(tua){ const p=(tua[0]+tua[1])/2,i=Math.round(p/ds),a=-o[i].z,c=Math.cos(a),d=Math.sin(a),X=o[i].x,Y=o[i].y,s=i*ds; for(const v of o){ const x=v.x-X,y=v.y-Y; v.x=x*c-y*d+s; v.y=x*d+y*c; v.z+=a; } } }
  /** độ quặt đuôi (rad) cho ảnh cầm tay */
  duoi(){ return this.A*1.45*Math.sin(this.ph-3.2)+this.C*1.1+.05*Math.sin(this.t*1.3); }
}
