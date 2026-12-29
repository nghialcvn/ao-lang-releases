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
  {h:5.4, amb:[.36,.40,.50],  sun:[.42,.24,.14],  hz:[.60,.56,.56],zen:[.26,.36,.56],hor:[.98,.70,.52],cl:[.74,.58,.56],haze:0.0048,exp:1.35,night:0,glow:.35,disc:1},
  {h:6.8, amb:[.62,.66,.74],  sun:[.90,.66,.40],  hz:[.80,.78,.74],zen:[.32,.48,.76],hor:[.98,.87,.74],cl:[.98,.92,.86],haze:0.0015,exp:1.52,night:0,glow:0,disc:2},
  {h:9,   amb:[.80,.86,.96],  sun:[1.0,.88,.66],  hz:[.78,.83,.88],zen:[.24,.44,.80],hor:[.80,.88,.94],cl:[1.05,1.04,1.02],haze:0.0010,exp:1.42,night:0,glow:0,disc:3},
  {h:13,  amb:[.86,.92,1.0],  sun:[1.08,.98,.80], hz:[.80,.86,.92],zen:[.20,.42,.82],hor:[.80,.89,.96],cl:[1.1,1.1,1.1],haze:0.0009,exp:1.36,night:0,glow:0,disc:3},
  {h:16.2,amb:[.72,.74,.78],  sun:[1.12,.82,.48], hz:[.84,.77,.66],zen:[.26,.42,.70],hor:[.96,.84,.66],cl:[1.08,.98,.86],haze:0.0011,exp:1.42,night:0,glow:0,disc:2.5},
  {h:17.7,amb:[.40,.39,.46],  sun:[1.02,.50,.20], hz:[.84,.56,.38],zen:[.24,.28,.48],hor:[1.08,.60,.30],cl:[1.0,.52,.36],haze:0.0016,exp:1.4,night:0,glow:.6,disc:2},
  {h:18.7,amb:[.14,.15,.24],  sun:[.18,.09,.08],  hz:[.20,.17,.24],zen:[.07,.09,.21],hor:[.40,.22,.22],cl:[.24,.15,.19],haze:0.0018,exp:1.65,night:.35,glow:1,disc:.3},
  {h:20,  amb:[.050,.070,.125],sun:[.050,.068,.115],hz:[.030,.042,.075],zen:[.010,.018,.050],hor:[.035,.050,.095],cl:[.045,.055,.085],haze:0.0018,exp:1.75,night:1,glow:1,disc:.5},
  {h:24,  amb:[.050,.070,.125],sun:[.050,.068,.115],hz:[.030,.042,.075],zen:[.010,.018,.050],hor:[.035,.050,.095],cl:[.045,.055,.085],haze:0.0018,exp:1.75,night:1,glow:1,disc:.5},
];
// Vị trí trên ảnh chụp sẵn: w = bề ngang ảnh (m), mx,my = miệng cá, L = dài thân (m)
export const TAY = {"ro_dong":{"w":0.4,"mx":0.2877,"my":0.3863,"L":0.155},"diec":{"w":0.4,"mx":0.2258,"my":0.3872,"L":0.2},"ro_phi":{"w":0.4,"mx":0.157,"my":0.3883,"L":0.25},"that_lat":{"w":0.4,"mx":0.102,"my":0.3892,"L":0.29},"tre":{"w":0.468,"mx":0.0773,"my":0.4065,"L":0.36},"me":{"w":0.52,"mx":0.0771,"my":0.4165,"L":0.4},"chep":{"w":0.559,"mx":0.077,"my":0.4228,"L":0.43},"chim_trang":{"w":0.429,"mx":0.0775,"my":0.3975,"L":0.33},"loc":{"w":0.559,"mx":0.077,"my":0.4228,"L":0.43},"tram_co":{"w":0.715,"mx":0.0765,"my":0.4411,"L":0.55}};
// Xô cá đặt bên trái chỗ ngồi
export const XO = {"yaw":-1.3734,"pitch":-0.65073,"fov":24,"rim":[[0.06564,0.02341],[0.10771,0.03024],[0.14764,0.04028],[0.18467,0.0533],[0.21811,0.06903],[0.24736,0.08711],[0.27193,0.10717],[0.29144,0.1288],[0.30562,0.15158],[0.31433,0.17508],[0.31753,0.19885],[0.31527,0.2225],[0.3077,0.24562],[0.29506,0.26783],[0.27765,0.2888],[0.25583,0.30822],[0.23004,0.3258],[0.20072,0.34131],[0.16838,0.35454],[0.13352,0.36532],[0.0967,0.37351],[0.05846,0.37902],[0.01937,0.38179],[-0.02,0.38176],[-0.05908,0.37896],[-0.0973,0.3734],[-0.1341,0.36516],[-0.16892,0.35434],[-0.20122,0.34108],[-0.23048,0.32553],[-0.25621,0.30792],[-0.27796,0.28848],[-0.2953,0.26749],[-0.30786,0.24526],[-0.31535,0.22213],[-0.31752,0.19847],[-0.31424,0.1747],[-0.30544,0.15121],[-0.29116,0.12845],[-0.27157,0.10683],[-0.24692,0.0868],[-0.21761,0.06876],[-0.18411,0.05307],[-0.14702,0.0401],[-0.10705,0.0301],[-0.06495,0.02332],[-0.02156,0.01991],[0.02226,0.01994]],"mieng":[[0.06773,0.08992],[0.11113,0.09683],[0.15231,0.107],[0.19049,0.12018],[0.22495,0.13609],[0.25508,0.15438],[0.28036,0.17466],[0.30042,0.19653],[0.31498,0.21955],[0.32389,0.24328],[0.32712,0.26728],[0.32472,0.29115],[0.31686,0.31446],[0.30378,0.33686],[0.2858,0.358],[0.2633,0.37756],[0.23672,0.39527],[0.20652,0.41088],[0.17322,0.4242],[0.13735,0.43505],[0.09946,0.4433],[0.06013,0.44885],[0.01992,0.45162],[-0.02057,0.4516],[-0.06077,0.44878],[-0.10008,0.44319],[-0.13794,0.4349],[-0.17377,0.42401],[-0.20703,0.41065],[-0.23717,0.395],[-0.26369,0.37726],[-0.28612,0.35767],[-0.30402,0.33652],[-0.31702,0.3141],[-0.3248,0.29077],[-0.32711,0.2669],[-0.3238,0.24289],[-0.31479,0.21917],[-0.30014,0.19617],[-0.28,0.17433],[-0.25463,0.15407],[-0.22444,0.13581],[-0.18991,0.11995],[-0.15168,0.10681],[-0.11045,0.0967],[-0.06702,0.08983],[-0.02225,0.08638],[0.02297,0.0864]]};
