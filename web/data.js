// Luật chơi và số liệu: chỉnh độ khó, giá tiền, cá ở đây
// kg:[nhỏ nhất, hay gặp, lớn nhất]  gia: nghìn đồng/kg  f: sức kéo  tough: dai sức
// kieu: cách ăn mồi (ria = rỉa, nang = nâng phao, loi = lôi ngang, phut = táp mạnh)
// moi: độ thích từng mồi, gio: độ siêng [sáng, trưa, chiều, đêm], sau: độ sâu thích, bui: thích núp lùm
export const CA = {
  ro_dong:   {ten:'Cá rô đồng', kg:[.04,.12,.35], gia:120,f:1.25,tough:.8, hiem:15,kieu:'ria', cua:720, moi:{trun:3,com:.6,tep:1.6,de:2.6,nhai:0},   gio:[1.3,.8,1.2,.4],sau:.25,bui:.6, goiy:'Mé lục bình, chỗ nước cạn. Khoái trùn với dế.'},
  diec:      {ten:'Cá diếc',    kg:[.06,.22,.8],  gia:65, f:.95,tough:.8, hiem:17,kieu:'nang',cua:900, moi:{trun:2.6,com:2.4,tep:.4,de:.3,nhai:0},  gio:[1.5,.8,1.2,.6],sau:.5, bui:.2, goiy:'Sáng sớm, giữa ao. Trùn hay cơm đều ăn.'},
  ro_phi:    {ten:'Cá rô phi',  kg:[.12,.45,1.9], gia:40, f:1.1,tough:1,  hiem:18,kieu:'ria', cua:700, moi:{trun:2,com:3,tep:1.2,de:.8,nhai:0},     gio:[1,1.4,1.1,.3],sau:.45,bui:.25,goiy:'Trưa nắng là nó ăn mạnh. Mồi cơm nguội.'},
  that_lat:  {ten:'Cá thát lát',kg:[.1,.3,1.1],   gia:140,f:1.05,tough:.9,hiem:6, kieu:'phut',cua:640, moi:{trun:1.6,com:0,tep:3,de:1.4,nhai:.2},   gio:[.8,.3,1.1,1.8],sau:.6,bui:.35,goiy:'Chập tối tới đêm, mồi tép.'},
  tre:       {ten:'Cá trê',     kg:[.2,.7,3.2],   gia:70, f:1.1,tough:1.35,hiem:10,kieu:'loi',cua:1050,moi:{trun:3,com:.6,tep:2,de:.8,nhai:1.2},    gio:[.6,.2,.9,2.4],sau:.65,bui:.4, goiy:'Câu đêm, thả sát đáy bùn. Trùn là nhất.'},
  me:        {ten:'Cá mè',      kg:[.4,1.4,7],    gia:28, f:1.0,tough:1.1,hiem:9, kieu:'nang',cua:950, moi:{trun:.2,com:3,tep:0,de:0,nhai:0},       gio:[1.2,1.3,1,.4],sau:.9, bui:0,  goiy:'Chỗ sâu giữa ao, mồi cơm, có rắc thính càng tốt.'},
  chep:      {ten:'Cá chép',    kg:[.4,1.6,9],    gia:75, f:1.18,tough:1.5,hiem:8,kieu:'nang',cua:880, moi:{trun:2.2,com:2.6,tep:.6,de:.2,nhai:0},  gio:[1.6,.7,1.4,.8],sau:.8,bui:.15,goiy:'Sáng sớm, nước sâu. Nó nâng phao lên rồi mới kéo.'},
  chim_trang:{ten:'Cá chim trắng',kg:[.4,1.3,5.5],gia:45, f:1.4,tough:1.15,hiem:7,kieu:'phut',cua:620, moi:{trun:1,com:1.4,tep:1.5,de:2,nhai:.8},   gio:[.8,1.5,1.2,.2],sau:.7,bui:.1,goiy:'Trưa tới chiều. Táp cái rột, giật liền tay.'},
  loc:       {ten:'Cá lóc',     kg:[.25,.9,4.8],  gia:115,f:1.32,tough:1.1,hiem:8,kieu:'phut',cua:660, moi:{trun:.5,com:0,tep:1.4,de:1.2,nhai:4},   gio:[1.3,.7,1.6,.7],sau:.3,bui:1,  goiy:'Thả nhái sát mép lục bình, bụi sen.'},
  tram_co:   {ten:'Cá trắm cỏ', kg:[1,3,14],      gia:62, f:1.25,tough:1.75,hiem:4.5,kieu:'loi',cua:980,moi:{trun:.5,com:1.4,tep:0,de:2.6,nhai:0},  gio:[1,1,1.5,.4],sau:.85,bui:.2, goiy:'Trùm của ao. Dế mèn, chiều mát, cần phải khoẻ.'},
};
export const MOI = {
  trun:{ten:'Trùn đất',gia:0,goi:0},com:{ten:'Cơm nguội',gia:0,goi:0},
  tep:{ten:'Tép tươi',gia:18,goi:8},de:{ten:'Dế mèn',gia:25,goi:8},nhai:{ten:'Nhái con',gia:35,goi:6},
};
export const CAN = [
  {id:'tre',  ten:'Cần tre già',   gia:0,   xa:7.6, luc:1,   mau:[.84,.80,.76],  to:.92,   ta:'Cần nhà, cứng tay, với tới 7,6 m.'},
  {id:'truc', ten:'Cần trúc vàng', gia:220, xa:9.4, luc:1.18,mau:[1.28,1.18,.62],to:.86, ta:'Nhẹ và dẻo hơn, với tới 9,4 m.'},
  {id:'bong', ten:'Cần trúc đen',  gia:850, xa:11.4,luc:1.27,mau:[.36,.30,.27],  to:.9,  ta:'Dai, chịu cá trên 3 kg, với tới 11,4 m.'},
  {id:'than', ten:'Cần tay carbon',gia:2400,xa:14,  luc:1.45, mau:[.20,.22,.26],  to:.7,  ta:'Khoẻ nhất chợ, với tới 14 m.',tron:1},
];
export const DAY = [
  {id:0,ten:'Cước thường',gia:0,ben:1,ta:'Cá trên 2 kg là phải dìu khéo.'},
  {id:1,ten:'Cước 0,30',gia:160,ben:1.15,ta:'Bền hơn 15%.'},
  {id:2,ten:'Dây dù',gia:520,ben:1.32,ta:'Bền hơn 32%.'},
];
export const DO = {
  thinh:{ten:'Bịch thính',gia:30,ta:'Rắc quanh phao, cá kéo tới trong 90 giây.'},
  den:{ten:'Phao đèn',gia:90,ta:'Ban đêm nhìn rõ phao.'},
};
export const NGUOI = ['Bà Tư','Chú Bảy','Thím Năm','Ông Ngoại','Cô Út','Bác Ba'];
export const MON = {ro_dong:'kho tộ',diec:'nấu canh rau răm',ro_phi:'chiên sả',that_lat:'quết chả',tre:'nướng mắm gừng',me:'kho riềng',chep:'nấu cháo',chim_trang:'hấp xì dầu',loc:'nướng trui',tram_co:'nấu lẩu'};
// Trời theo giờ: amb = sáng trời, sun = nắng/trăng, hz = sương
export const TROI = [
  {h:0,   amb:[.050,.070,.125],sun:[.050,.068,.115],hz:[.030,.042,.075],zen:[.010,.018,.050],hor:[.035,.050,.095],cl:[.045,.055,.085],haze:0.0018,exp:1.75,night:1,glow:1,disc:.5},
  {h:4.3, amb:[.075,.10,.17], sun:[.03,.04,.06],  hz:[.075,.095,.14],zen:[.025,.045,.11],hor:[.10,.12,.18],cl:[.08,.09,.13],haze:0.00495,exp:1.6,night:.7,glow:1,disc:.2},
  {h:5.4, amb:[.36,.40,.50],  sun:[.42,.24,.14],  hz:[.60,.56,.56],zen:[.26,.36,.56],hor:[.98,.70,.52],cl:[.74,.58,.56],haze:0.0066,exp:1.35,night:0,glow:.35,disc:1},
  {h:6.8, amb:[.62,.66,.74],  sun:[.90,.66,.40],  hz:[.80,.78,.74],zen:[.32,.48,.76],hor:[.98,.87,.74],cl:[.98,.92,.86],haze:0.00165,exp:1.52,night:0,glow:0,disc:2},
  {h:9,   amb:[.80,.86,.96],  sun:[1.0,.88,.66],  hz:[.78,.83,.88],zen:[.24,.44,.80],hor:[.80,.88,.94],cl:[1.05,1.04,1.02],haze:0.00084,exp:1.42,night:0,glow:0,disc:3},
  {h:13,  amb:[.86,.92,1.0],  sun:[1.08,.98,.80], hz:[.80,.86,.92],zen:[.20,.42,.82],hor:[.80,.89,.96],cl:[1.1,1.1,1.1],haze:0.00066,exp:1.36,night:0,glow:0,disc:3},
  {h:16.2,amb:[.72,.74,.78],  sun:[1.12,.82,.48], hz:[.84,.77,.66],zen:[.26,.42,.70],hor:[.96,.84,.66],cl:[1.08,.98,.86],haze:0.0009,exp:1.42,night:0,glow:0,disc:2.5},
  {h:17.7,amb:[.40,.39,.46],  sun:[1.02,.50,.20], hz:[.84,.56,.38],zen:[.24,.28,.48],hor:[1.08,.60,.30],cl:[1.0,.52,.36],haze:0.0015,exp:1.4,night:0,glow:.6,disc:2},
  {h:18.7,amb:[.14,.15,.24],  sun:[.18,.09,.08],  hz:[.20,.17,.24],zen:[.07,.09,.21],hor:[.40,.22,.22],cl:[.24,.15,.19],haze:0.0018,exp:1.65,night:.35,glow:1,disc:.3},
  {h:20,  amb:[.050,.070,.125],sun:[.050,.068,.115],hz:[.030,.042,.075],zen:[.010,.018,.050],hor:[.035,.050,.095],cl:[.045,.055,.085],haze:0.0018,exp:1.75,night:1,glow:1,disc:.5},
  {h:24,  amb:[.050,.070,.125],sun:[.050,.068,.115],hz:[.030,.042,.075],zen:[.010,.018,.050],hor:[.035,.050,.095],cl:[.045,.055,.085],haze:0.0018,exp:1.75,night:1,glow:1,disc:.5},
];
// Vị trí trên ảnh chụp sẵn: w = bề ngang ảnh (m), mx,my = miệng cá, L = dài thân (m)
export const TAY = {"ro_dong":{"w":0.4,"mx":0.2877,"my":0.3863,"L":0.155},"diec":{"w":0.4,"mx":0.2258,"my":0.3872,"L":0.2},"ro_phi":{"w":0.4,"mx":0.157,"my":0.3883,"L":0.25},"that_lat":{"w":0.4,"mx":0.102,"my":0.3892,"L":0.29},"tre":{"w":0.468,"mx":0.0773,"my":0.4065,"L":0.36},"me":{"w":0.52,"mx":0.0771,"my":0.4165,"L":0.4},"chep":{"w":0.559,"mx":0.077,"my":0.4228,"L":0.43},"chim_trang":{"w":0.429,"mx":0.0775,"my":0.3975,"L":0.33},"loc":{"w":0.559,"mx":0.077,"my":0.4228,"L":0.43},"tram_co":{"w":0.715,"mx":0.0765,"my":0.4411,"L":0.55}};
// Xô cá đặt bên trái chỗ ngồi
export const XO = {"yaw":-1.3734,"pitch":-0.64828,"fov":24,"rim":[[0.0658,0.0245],[0.1079,0.0313],[0.1479,0.0414],[0.185,0.0544],[0.2185,0.0701],[0.2478,0.0881],[0.2725,0.1081],[0.292,0.1297],[0.3062,0.1525],[0.3149,0.1759],[0.3181,0.1997],[0.3158,0.2233],[0.3082,0.2463],[0.2956,0.2685],[0.2781,0.2894],[0.2563,0.3088],[0.2304,0.3263],[0.2011,0.3418],[0.1687,0.355],[0.1337,0.3658],[0.0969,0.3739],[0.0586,0.3794],[0.0194,0.3822],[-0.02,0.3822],[-0.0592,0.3794],[-0.0975,0.3738],[-0.1343,0.3656],[-0.1692,0.3548],[-0.2016,0.3416],[-0.2309,0.3261],[-0.2567,0.3085],[-0.2784,0.2891],[-0.2958,0.2681],[-0.3084,0.246],[-0.3159,0.2229],[-0.3181,0.1993],[-0.3148,0.1755],[-0.306,0.1521],[-0.2917,0.1294],[-0.2721,0.1078],[-0.2474,0.0878],[-0.218,0.0698],[-0.1845,0.0541],[-0.1473,0.0412],[-0.1073,0.0312],[-0.0651,0.0244],[-0.0216,0.021],[0.0223,0.021]],"mieng":[[0.0679,0.0913],[0.1113,0.0982],[0.1526,0.1084],[0.1909,0.1215],[0.2254,0.1374],[0.2556,0.1557],[0.2809,0.1759],[0.301,0.1977],[0.3156,0.2207],[0.3245,0.2444],[0.3277,0.2683],[0.3253,0.2921],[0.3174,0.3154],[0.3043,0.3378],[0.2863,0.3588],[0.2637,0.3784],[0.2371,0.396],[0.2069,0.4116],[0.1735,0.4249],[0.1376,0.4357],[0.0996,0.4439],[0.0602,0.4495],[0.02,0.4522],[-0.0206,0.4522],[-0.0609,0.4494],[-0.1002,0.4438],[-0.1382,0.4356],[-0.1741,0.4247],[-0.2074,0.4114],[-0.2376,0.3958],[-0.2641,0.3781],[-0.2866,0.3585],[-0.3046,0.3374],[-0.3176,0.315],[-0.3254,0.2918],[-0.3277,0.268],[-0.3244,0.244],[-0.3154,0.2203],[-0.3007,0.1974],[-0.2805,0.1756],[-0.2551,0.1553],[-0.2249,0.1371],[-0.1903,0.1213],[-0.152,0.1082],[-0.1107,0.0981],[-0.0672,0.0912],[-0.0223,0.0878],[0.023,0.0878]]};
