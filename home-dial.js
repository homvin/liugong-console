/* =========================================================
   六宫观象台 — 独立实现
   模块：工具 / 主舞台 Canvas / 起课逻辑 / 面板 / 交互
   ========================================================= */
const TAU=Math.PI*2, rnd=Math.random;
const rr=(a,b)=>a+rnd()*(b-a);
const pick=a=>a[(rnd()*a.length)|0];
const gauss=()=>(rnd()+rnd()+rnd()-1.5)/1.5;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const normA=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
const easeIO=t=>t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const easeOut=t=>1-Math.pow(1-t,3);
const easeO=t=>1-Math.pow(1-t,3);
const hash=x=>{const s=Math.sin(x*12.9898)*43758.5453;return s-Math.floor(s)};
let DPR=Math.min(window.devicePixelRatio||1,2);
const FONT=uiFont();
function uiFont(){return 'ui-monospace,"SF Mono",Consolas,monospace'}

/* 冻结全部动画（供 PAUSE 按钮 / P 键使用） */
(function(){const raf=window.requestAnimationFrame.bind(window);let held=[],frozen=false;
  window.requestAnimationFrame=function(cb){return raf(t=>{if(frozen){if(held.indexOf(cb)<0)held.push(cb)}else cb(t)})};
  window.__freeze=function(v){frozen=v;document.documentElement.classList.toggle('still',v);if(!v){const h=held;held=[];h.forEach(cb=>raf(cb))}};
})();

function fitCanvas(c){const r=c.getBoundingClientRect();c.width=Math.max(1,Math.round(r.width*DPR));c.height=Math.max(1,Math.round(r.height*DPR));
  const x=c.getContext('2d');x.setTransform(DPR,0,0,DPR,0,0);c.w=r.width;c.h=r.height;c.x=x;return c}
function off(w,h,d){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*d));c.height=Math.max(1,Math.ceil(h*d));
  c.x=c.getContext('2d');c.x.setTransform(d,0,0,d,0,0);return c}
/* ---------- 农历换算：1900–2100 历表数据，换算逻辑独立实现 ----------
   本机当前时刻 → 中国标准时间(UTC+8) → 农历月日 + 时辰；不依赖任何外部资源 */
const LUNAR_ROWS=`1900|8|0100101101101
1901|0|010010101110
1902|0|101001010111
1903|5|0101001001101
1904|0|110100100110
1905|0|110110010101
1906|4|0110101010101
1907|0|010101101010
1908|0|100110101101
1909|2|0100101011101
1910|0|010010101110
1911|6|1010010011011
1912|0|101001001101
1913|0|110100100101
1914|5|1101010100101
1915|0|101101010100
1916|0|110101101010
1917|2|1001011011010
1918|0|100101011011
1919|7|0100100110111
1920|0|010010010111
1921|0|101001001011
1922|5|1011001001011
1923|0|011010100101
1924|0|011011010100
1925|4|1010110110101
1926|0|001010110110
1927|0|100101010111
1928|2|0100100101111
1929|0|010010010111
1930|6|0110010010110
1931|0|110101001010
1932|0|111010100101
1933|5|0110110101001
1934|0|010110101101
1935|0|001010110110
1936|3|1001001101110
1937|0|100100101110
1938|7|1100100101101
1939|0|110010010101
1940|0|110101001010
1941|6|1101101001010
1942|0|101101010101
1943|0|010101101010
1944|4|1010101011011
1945|0|001001011101
1946|0|100100101101
1947|2|1100100101011
1948|0|101010010101
1949|7|1011010010101
1950|0|011011001010
1951|0|101101010101
1952|5|0101010110101
1953|0|010011011010
1954|0|101001011011
1955|3|0101001010111
1956|0|010100101011
1957|8|1010100101010
1958|0|111010010101
1959|0|011010101010
1960|6|1010110101010
1961|0|101010110101
1962|0|010010110110
1963|4|1010010101110
1964|0|101001010111
1965|0|010100100110
1966|3|1110100100110
1967|0|110110010101
1968|7|0101101010101
1969|0|010101101010
1970|0|100101101101
1971|5|0100101011101
1972|0|010010101101
1973|0|101001001101
1974|4|1101001001101
1975|0|110100100101
1976|8|1101010100101
1977|0|101101010100
1978|0|101101101010
1979|6|1001011011010
1980|0|100101011011
1981|0|010010011011
1982|4|1010010010111
1983|0|101001001011
1984|10|1011001001011
1985|0|011010100101
1986|0|011011010100
1987|6|1010110110100
1988|0|101010110110
1989|0|100101010111
1990|5|0100100101111
1991|0|010010010111
1992|0|011001001011
1993|3|0110101001010
1994|0|111010100101
1995|8|0110101100101
1996|0|010110101100
1997|0|101010110110
1998|5|1001001101101
1999|0|100100101110
2000|0|110010010110
2001|4|1101010010101
2002|0|110101001010
2003|0|110110100101
2004|2|0101101010101
2005|0|010101101010
2006|7|1010101011011
2007|0|001001011101
2008|0|100100101101
2009|5|1100100101011
2010|0|101010010101
2011|0|101101001010
2012|4|1011010101010
2013|0|101011010101
2014|9|0101010110101
2015|0|010010111010
2016|0|101001011011
2017|6|0101001010111
2018|0|010100101011
2019|0|101010010011
2020|4|0111010010101
2021|0|011010101010
2022|0|101011010101
2023|2|0100110110101
2024|0|010010110110
2025|6|1010010101110
2026|0|101001001110
2027|0|110100100110
2028|5|1110100100110
2029|0|110101010011
2030|0|010110101010
2031|3|0110101101010
2032|0|100101101101
2033|11|0100101011101
2034|0|010010101101
2035|0|101001001101
2036|6|1101001001011
2037|0|110100100101
2038|0|110101010010
2039|5|1101101010100
2040|0|101101011010
2041|0|010101101101
2042|2|0100101011011
2043|0|010010011011
2044|7|1010010010111
2045|0|101001001011
2046|0|101010100101
2047|5|1011010100101
2048|0|011011010010
2049|0|101011011010
2050|3|0101010110110
2051|0|100100110111
2052|8|0100100101111
2053|0|010010010111
2054|0|011001001011
2055|6|0110101001010
2056|0|111010100101
2057|0|011010110010
2058|4|1010101101100
2059|0|101010101110
2060|0|100100101110
2061|3|1100100101110
2062|0|110010010110
2063|7|1101010010101
2064|0|110101001010
2065|0|110110100101
2066|5|0101101010101
2067|0|010101101010
2068|0|101001101101
2069|4|0101001011101
2070|0|010100101101
2071|8|1010100101011
2072|0|101010010101
2073|0|101101001010
2074|6|1011010101010
2075|0|101011010101
2076|0|010101011010
2077|4|1010010111010
2078|0|101001011011
2079|0|010100101011
2080|3|1010100100111
2081|0|011010010011
2082|7|0111001010011
2083|0|011010101010
2084|0|101011010101
2085|5|0100110110101
2086|0|010010110110
2087|0|101001010111
2088|4|0101001001110
2089|0|110100010110
2090|8|1110100100110
2091|0|110101010010
2092|0|110110101010
2093|6|0110101101010
2094|0|010101101101
2095|0|010010101110
2096|4|1010010011101
2097|0|101000101101
2098|0|110100010101
2099|2|1101100100101
2100|0|110101010010`.split('\n');
const LY=LUNAR_ROWS.map(r=>{const p=r.split('|');return{y:+p[0],leap:+p[1],bits:p[2]}});
const LY_START=(()=>{const a=[];let j=2415051;for(const r of LY){a.push(j);j+=r.bits.length*29+r.bits.split('').filter(c=>c==='1').length}return a})();
function jdn(y,m,d){const a=Math.floor((14-m)/12),y2=y+4800-a,m2=m+12*a-3;return d+Math.floor((153*m2+2)/5)+365*y2+Math.floor(y2/4)-Math.floor(y2/100)+Math.floor(y2/400)-32045}
function lunarOf(y,m,d){
  const j=jdn(y,m,d);let lo=0,hi=LY.length-1,k=0;
  while(lo<=hi){const mid=(lo+hi)>>1;if(LY_START[mid]<=j){k=mid;lo=mid+1}else hi=mid-1}
  if(k>=LY.length)k=LY.length-1;
  const r=LY[k];let rem=j-LY_START[k];
  for(let i=0;i<r.bits.length;i++){
    const len=r.bits[i]==='1'?30:29;
    if(rem<len){
      let mo=i+1,leap=false;
      if(r.leap>0){if(i===r.leap){mo=r.leap;leap=true}else if(i>r.leap)mo=i}
      return{year:r.y,month:mo,day:rem+1,leap};
    }
    rem-=len;
  }
  return{year:r.y,month:12,day:29,leap:false};
}
function chinaLunarNow(nowMs){
  const t=new Date((nowMs==null?Date.now():nowMs)+8*3600000);
  const y=t.getUTCFullYear(),m=t.getUTCMonth()+1,d=t.getUTCDate(),h=t.getUTCHours();
  const l=lunarOf(y,m,d);
  return{month:l.month,day:l.day,leap:l.leap,hour:Math.floor(((h+1)%24)/2)+1,china:[y,m,d,h]};
}



/* =========================================================
   六宫观象台 v2 — 原创画布引擎
   绘制管线严格对齐参照：清屏 → 内网 → 完整相机 → 环阴影 → 彗星
   → 环外 → 最后画环 → glow 合成 → 前景 → 暗角
   ========================================================= */
const stage=document.getElementById('stage'), S=stage.getContext('2d');
const VIEW={w:0,h:0,cx:0,cy:0,R:0,RO:0,MAX:0,thV:0.7,thS:0.62};
const COL={
  bg:'#06131e', mask:'#030c14',
  near:[15,47,61], mid:[47,122,142], bright:[72,200,216], ice:[113,209,220], white:[216,246,251],
  web:[228,231,238], pink:[240,166,198], violet:[176,166,235]
};
const rgba=(c,a)=>'rgba('+c[0]+','+c[1]+','+c[2]+','+clamp(a,0,1)+')';

/* ---------- 参数表（64 项 / 5 组） ---------- */
const PARAMS=[
  ['tempo','整体节拍速度',0.4,6,0.05,'全局'],
  ['camera','自动运镜 (0关 1开)',0,1,1,'全局'],
  ['camZoom','运镜推近幅度',0,2,0.05,'全局'],
  ['glow','柔光层强度',0,1.5,0.05,'全局'],
  ['scan','扫描线 (0关 1开)',0,1,1,'全局'],
  ['camHold','机位停留时长',0.4,2,0.05,'全局'],
  ['camMove','运镜转场时长',0.8,6,0.1,'全局'],
  ['camFloat','机位浮动幅度',0,20,1,'全局'],
  ['ringSpeed','圆环转动幅度/速度',0,3,0.05,'圆环'],
  ['ringPause','圆环停顿时长',0,3,0.05,'圆环'],
  ['ringWidth','环带厚度',0.6,1.6,0.02,'圆环','resize'],
  ['rimBright','内外缘细线亮度',0,2,0.05,'圆环'],
  ['rimWidth','内外缘细线带宽度',0.3,2.5,0.05,'圆环','slots'],
  ['dataFlicker','数据块刷新/闪烁',0,4,0.1,'圆环'],
  ['rimDensity','内外缘细线 密度',0.3,3,0.05,'圆环'],
  ['ringDrift','静置漂移',0,0.08,0.002,'圆环'],
  ['webBright','底层网线亮度',0.1,3,0.05,'圈内','web'],
  ['webPulseBase','网线闪烁层基础亮度',0,1,0.02,'圈内'],
  ['webPulseAmp','网线闪烁层节拍亮度',0,1,0.02,'圈内'],
  ['webSpin','网线整体转速',0,5,0.1,'圈内'],
  ['runnerCount','单独亮线 数量',0,900,1,'圈内'],
  ['runnerBright','单独亮线 亮度',0,2,0.05,'圈内'],
  ['runnerWidth','单独亮线 粗细',0.3,3,0.05,'圈内'],
  ['runnerSpeed','单独亮线 速度',0.1,4,0.05,'圈内'],
  ['runnerVariety','单独亮线 速度差异',0,1,0.05,'圈内'],
  ['runnerTail','亮线拖尾余量',0.01,0.2,0.005,'圈内'],
  ['cometPerBeat','成组光束 每拍数量',0,6,0.1,'圈内'],
  ['cometBurst','成组光束 重拍爆发数',0,12,0.5,'圈内'],
  ['cometTrickle','成组光束 拍间零星(每秒)',0,6,0.1,'圈内'],
  ['cometLines','成组光束 每组线数',0.3,3,0.05,'圈内'],
  ['cometWidth','成组光束 宽度',0.3,3,0.05,'圈内'],
  ['cometBright','成组光束 亮度',0.1,2.5,0.05,'圈内'],
  ['cometGlow','成组光束 柔光',0,3,0.05,'圈内'],
  ['cometSpeed','成组光束 速度',0.3,3,0.05,'圈内'],
  ['cometFollow','成组光束 跟随圆环 (0/1)',0,1,1,'圈内'],
  ['beamBright','伸缩光束 亮度',0,2.5,0.05,'环外'],
  ['beamLen','伸缩光束 长度',0.2,1.8,0.05,'环外'],
  ['beamWidth','伸缩光束 线粗细',0.3,3,0.05,'环外'],
  ['beamBounce','回弹波浪层 强度',0,2,0.05,'环外'],
  ['beamGlow','伸缩光束 柔光',0,6,0.1,'环外'],
  ['dashBright','流动短线 亮度',0,2,0.05,'环外'],
  ['hazeCount','宽光带 数量',0,30,1,'环外'],
  ['hazeBright','宽光带 亮度',0,3,0.05,'环外'],
  ['flyerCount','飞出流线(单独) 数量',0,3,0.05,'环外'],
  ['flyerBright','飞出流线(单独) 亮度',0,3,0.05,'环外'],
  ['flyerWidth','飞出流线 粗细',0.3,3,0.05,'环外'],
  ['flyerSpeed','飞出流线 速度',0.2,3,0.05,'环外'],
  ['burstRate','飞出流线(成组) 频率',0,5,0.1,'环外'],
  ['burstSize','飞出流线(成组) 每组数量',0.2,3,0.05,'环外'],
  ['burstBright','飞出流线(成组) 亮度',0,2.5,0.05,'环外'],
  ['flareRate','根部闪光 频率',0,5,0.1,'环外'],
  ['flareBright','根部闪光 亮度',0,2,0.05,'环外'],
  ['outerWaves','密集波束 (0关 1开)',0,1,1,'环外'],
  ['rayReach','射线延展倍率',0.5,4,0.05,'环外'],
  ['depthBlur','远景虚化 (环外远层)',0,5,0.1,'空间层次'],
  ['depthDim','远景亮度',0,1.5,0.05,'空间层次'],
  ['webBlur','圈内底层虚化',0,4,0.1,'空间层次','web'],
  ['parallax','视差 (运镜时远近错位)',0,1.5,0.05,'空间层次'],
  ['bokeh','前景光斑 数量',0,80,1,'空间层次'],
  ['bokehBright','前景光斑 亮度',0,3,0.05,'空间层次'],
  ['atmos','空间雾气',0,3,0.05,'空间层次'],
  ['ringShadow','圆环遮挡阴影',0,2,0.05,'空间层次'],
  ['vignette','暗角',0,1.5,0.05,'空间层次']
];
const BASE={
  tempo:1,camera:1,camZoom:1,glow:1,scan:1,camHold:1,camMove:2.2,camFloat:6,
  ringSpeed:1,ringPause:1,ringWidth:1,rimBright:1,rimWidth:1,dataFlicker:1,rimDensity:1,ringDrift:0.02,
  webBright:1,webPulseBase:0.15,webPulseAmp:0.85,webSpin:1,runnerCount:336,runnerBright:1,runnerWidth:1,
  runnerSpeed:1,runnerVariety:1,runnerTail:0.05,
  cometPerBeat:1.1,cometBurst:4,cometTrickle:0,cometLines:1,cometWidth:1,cometBright:1,cometGlow:1.1,
  cometSpeed:1,cometFollow:0,
  beamBright:1,beamLen:1,beamWidth:1,beamBounce:1,beamGlow:1,dashBright:1,hazeCount:8,hazeBright:1,
  flyerCount:1,flyerBright:1,flyerWidth:1,flyerSpeed:1,burstRate:1,burstSize:1,burstBright:1,
  flareRate:1,flareBright:1,outerWaves:0,rayReach:3.2,
  depthBlur:1.4,depthDim:0.9,webBlur:0.7,parallax:0.6,bokeh:16,bokehBright:1,atmos:1,ringShadow:1,vignette:0.7
};
/* 定稿默认：密集波束关闭，空间层次归零 —— 与参照一致 */
const MINE=Object.assign({},BASE,{
  tempo:2.5,camera:1,camZoom:1,glow:1.1,scan:1,
  ringSpeed:3,ringPause:1.2,ringWidth:1.3,rimBright:1.8,rimWidth:1.3,dataFlicker:1,rimDensity:1.2,ringDrift:0.02,
  webBright:0.9,webPulseBase:0.1,webPulseAmp:0.8,webSpin:1,runnerCount:788,runnerBright:0.5,runnerWidth:1,
  runnerSpeed:0.6,runnerVariety:0.4,
  cometPerBeat:2.3,cometBurst:9,cometTrickle:1.5,cometLines:1,cometWidth:1,cometBright:1,cometGlow:1.1,
  cometSpeed:0.8,cometFollow:1,
  beamBright:1.8,beamLen:1.8,beamWidth:0.7,beamBounce:2,beamGlow:3.5,dashBright:1.9,hazeCount:22,hazeBright:1.5,
  flyerCount:3,flyerBright:3,flyerWidth:1.4,flyerSpeed:2.2,burstRate:3.5,burstSize:3,burstBright:2.5,
  flareRate:3.5,flareBright:2,outerWaves:0,rayReach:3.2,
  depthBlur:0,depthDim:0.1,webBlur:0,parallax:0,bokeh:0,bokehBright:0,atmos:0,ringShadow:0,vignette:0
});
const V=Object.assign({},MINE);
const PRESETS={
  MINE:Object.assign({},MINE),
  A:Object.assign({},BASE,{webBright:1.25,webPulseBase:0.3,webPulseAmp:0.4,runnerCount:45,runnerVariety:0,
    cometPerBeat:2.5,cometBurst:5,cometTrickle:1.6,cometFollow:1,cometGlow:0.85,outerWaves:0}),
  B:Object.assign({},BASE,{outerWaves:0})
};
const PATTERN=[0.5,0.25,0.25,0.5,0.5,0.75,0.25,0.25,0.25,1.0];
const BAGUA=[
  {deg:-90,name:'乾',glyph:'☰',yao:[1,1,1]},{deg:-45,name:'巽',glyph:'☴',yao:[0,1,1]},
  {deg:0,  name:'坎',glyph:'☵',yao:[0,1,0]},{deg:45, name:'艮',glyph:'☶',yao:[0,0,1]},
  {deg:90, name:'坤',glyph:'☷',yao:[0,0,0]},{deg:135,name:'震',glyph:'☳',yao:[1,0,0]},
  {deg:180,name:'离',glyph:'☲',yao:[1,0,1]},{deg:225,name:'兑',glyph:'☱',yao:[0,1,1]}
];

/* ---------- 运行时状态 ---------- */
let webBase,webPulse,webLayers=[],trailC,glowC,laneC;
let curves=[],runners=[],comets=[],flares=[],pulses=[],slots=[];
let ringRot=0,webRot=0,T=0,env=0,beatT=0.4,beatI=0,beatN=0,sinceBeat=9;
let formLockUntil=0,liveEnv=0,triFlash=[0,0,0,0,0,0,0,0];
let liveRays=[],layerEnv=[0,0,0],strandLayers=[],wing={};
const FS=0.5,GS=3,RING_SC=2.4,OSTEP=0.0038;

/* ---------- buffer 工厂 ---------- */
function mkd(w,h,d){const c=document.createElement('canvas');
  c.width=Math.max(1,Math.ceil(w*d));c.height=Math.max(1,Math.ceil(h*d));
  c.x=c.getContext('2d');c.x.setTransform(d,0,0,d,0,0);return c}

/* =========================================================
   v2 / B —— 几何、相机、节拍、内网、彗星、环带
   ========================================================= */
let W=0,H=0,cx=0,cy=0,R=0,RO=0,RMAX=0,thV=0.7,thS=0.6;
const cam={x:0,y:0,z:1};
let shots=[],shotI=0,shotT=0,shotPhase='hold',shotFrom=null;
const rotation={from:0,to:0,t:1,dur:1,hold:0,ease:easeIO};

const zf=z=>1+(z-1)*V.camZoom;
function camT(x,d){
  x.setTransform(d*cam.z,0,0,d*cam.z,d*(W/2-cam.x*cam.z),d*(H/2-cam.y*cam.z));
}
function camTk(x,d,k){
  const z=1+(cam.z-1)*k, px=W/2+(cam.x-W/2)*k, py=H/2+(cam.y-H/2)*k;
  x.setTransform(d*z,0,0,d*z,d*(W/2-px*z),d*(H/2-py*z));
}
const toScreen=(x,y)=>({x:(x-cam.x)*cam.z+W/2,y:(y-cam.y)*cam.z+H/2});

function buildShots(){
  const at=(a,r)=>({x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r});
  const mid=(R+RO)/2;
  const hold=V.camHold;
  shots=[
    {x:W/2,y:H/2,z:1,hold:4.5*hold},
    Object.assign(at(-thS*0.45,mid),{z:2.3,hold:3.4*hold}),
    Object.assign(at(0.04,RO+(RMAX-RO)*0.3),{z:1.6,hold:3.2*hold}),
    {x:W/2,y:H/2,z:1,hold:3*hold},
    Object.assign(at(0.22,R*0.8),{z:1.9,hold:3.4*hold}),
    Object.assign(at(thS*0.5,mid+10),{z:2.8,hold:3*hold}),
    Object.assign(at(-0.12,RO+40),{z:1.35,hold:3.2*hold})
  ];
  shotI=0;shotT=0;shotPhase='hold';Object.assign(cam,shots[0]);
}
function clampCam(){
  const hw=W/(2*cam.z),hh=H/(2*cam.z);
  cam.x=Math.max(hw,Math.min(W-hw,cam.x));
  cam.y=Math.max(hh,Math.min(H-hh,cam.y));
}
function updateCam(dt){
  if(!V.camera){cam.x=W/2;cam.y=H/2;cam.z=1;return}
  shotT+=dt;
  const cur=shots[shotI],nxt=shots[(shotI+1)%shots.length];
  if(shotPhase==='hold'){
    const k=shotT/Math.max(0.01,cur.hold);
    cam.x=cur.x;
    cam.y=cur.y+(cur.z>1?Math.sin(k*Math.PI)*V.camFloat:0);
    cam.z=zf(cur.z)*(1+0.05*k*V.camZoom);
    if(shotT>=cur.hold){shotPhase='move';shotT=0;shotFrom=Object.assign({},cam)}
  }else{
    const dur=V.camMove,e=easeIO(Math.min(1,shotT/Math.max(0.01,dur)));
    const lz=Math.log(shotFrom.z)+(Math.log(zf(nxt.z))-Math.log(shotFrom.z))*e;
    let z=Math.exp(lz);
    if(shotFrom.z>1.2&&zf(nxt.z)>1.2)z*=1-0.4*Math.sin(Math.PI*e);
    cam.z=Math.max(1,z);
    cam.x=shotFrom.x+(nxt.x-shotFrom.x)*e;
    cam.y=shotFrom.y+(nxt.y-shotFrom.y)*e;
    if(shotT>=dur){shotI=(shotI+1)%shots.length;shotPhase='hold';shotT=0}
  }
  clampCam();
}

/* ---------- 不规则节拍：环转动、彗星、环外脉冲都由它门控 ---------- */
function updateBeat(dt){
  beatT-=dt;sinceBeat+=dt;
  if(beatT<=0){
    beatT+=PATTERN[beatI++%PATTERN.length]*0.92/V.tempo;
    sinceBeat=0;beatN++;onBeat();
  }
  env=Math.exp(-sinceBeat*4.5);
}
function onBeat(){
  if(rotation.t>=rotation.dur&&rotation.hold<=0)ringMove();
  const n=Math.round((beatN%4===0?V.cometBurst:V.cometPerBeat)*rr(0.6,1.4));
  for(let i=0;i<n;i++)setTimeout(makeComet,i*rr(30,90));
  layerEnv[(rnd()*3)|0]=1;
  if(beatN%4===0)for(let k=0;k<3;k++)layerEnv[k]=rr(0.6,1);
  const dir=rnd()<0.5?1:-1,big=beatN%8===0;
  /* 2026-11-20 主人明令：不要暗沉沉咚咚声，大节拍低频脉冲已下线 */
  const p={
    c:dir>0?-thS-0.15:thS+0.15,
    v:dir*rr(0.7,1.6)*(big?0.7:1),
    w:big?rr(0.25,0.4):rr(0.05,0.16),
    amp:big?1:rr(0.45,0.9),
    life:rr(1.2,2)
  };
  p.L=p.life;pulses.push(p);
  onBeatOuter();
  if(slots.length){
    for(let i=0;i<Math.round(6*V.dataFlicker);i++)pick(slots).c=null;
    for(let i=0;i<Math.round(2*V.dataFlicker);i++)pick(slots).flash=rr(0.35,0.7);
  }
}
function ringMove(){
  const r=rnd();let d,dur,ease;
  if(r<0.22){d=rr(1.1,2.1);dur=rr(0.7,1.05);ease=easeIO}
  else if(r<0.64){d=rr(0.14,0.48);dur=rr(0.18,0.38);ease=t=>t>=1?1:1-Math.pow(2,-10*t)}
  else{d=rr(0.05,0.18);dur=rr(0.3,0.6);ease=easeIO}
  if(rnd()<0.08)d=-d*0.5;
  d*=V.ringSpeed;
  Object.assign(rotation,{
    from:ringRot,to:ringRot+d,t:0,dur,ease,
    hold:rr(0.04,0.4)*V.ringPause
  });
}
function updateRing(dt){
  if(rotation.t<rotation.dur){
    rotation.t+=dt;
    ringRot=rotation.from+(rotation.to-rotation.from)*rotation.ease(Math.min(1,rotation.t/rotation.dur));
  }else{
    rotation.hold-=dt;
    ringRot+=V.ringDrift*dt;
  }
}

/* ---------- resize ---------- */
function resizeStage(){
  const r=stage.getBoundingClientRect();
  W=Math.max(1,r.width);H=Math.max(1,r.height);
  stage.width=Math.round(W*DPR);stage.height=Math.round(H*DPR);
  S.setTransform(DPR,0,0,DPR,0,0);
  cx=W*0.13;cy=H*0.5;
  R=Math.min(H*0.5,W*0.28);
  RO=R+Math.max(90,Math.min(240,H*0.3,W*0.13))*V.ringWidth;
  RMAX=Math.hypot(W-cx,H/2)+60;
  thV=Math.asin(Math.min(1,(H/2+60)/R));
  thS=Math.asin(Math.min(1,(H/2+40)/RO));
  Object.assign(VIEW,{w:W,h:H,cx,cy,R,RO,MAX:RMAX,thV,thS});

  buildWeb();buildLanes();buildCells();buildOuter();
  const ws=2*R+4,wd=Math.min(DPR,1.5);
  trailC=mkd(ws,ws,wd);
  farC=document.createElement('canvas');
  farC.width=Math.max(1,Math.ceil(W*FS));farC.height=Math.max(1,Math.ceil(H*FS));
  farC.x=farC.getContext('2d');
  glowC=document.createElement('canvas');
  glowC.width=Math.max(1,Math.ceil(W/GS));glowC.height=Math.max(1,Math.ceil(H/GS));
  glowC.x=glowC.getContext('2d');
  runners=[];
  for(let i=0;i<Math.round(V.runnerCount);i++)runners.push(newRunner(true));
  comets=[];pulses=[];liveRays=[];
  buildShots();
  return true;
}

/* ---------- 内网：太极 + 二次曲线织网 ---------- */
function paintTaiji(x,radius){
  const r=radius*0.70;
  x.save();
  x.beginPath();x.arc(0,0,r+5,0,TAU);
  x.strokeStyle='rgba(232,235,242,.10)';x.lineWidth=10;x.stroke();
  x.beginPath();x.arc(0,0,r,0,TAU);x.fillStyle='#09090c';x.fill();
  x.beginPath();x.arc(0,0,r,Math.PI/2,Math.PI*1.5);x.closePath();
  x.fillStyle='#f3f4f7';x.fill();
  x.beginPath();x.arc(0,-r/2,r/2,0,TAU);x.fillStyle='#09090c';x.fill();
  x.beginPath();x.arc(0,r/2,r/2,0,TAU);x.fillStyle='#f3f4f7';x.fill();
  x.beginPath();x.arc(0,-r/2,r/7,0,TAU);x.fillStyle='#f3f4f7';x.fill();
  x.beginPath();x.arc(0,r/2,r/7,0,TAU);x.fillStyle='#09090c';x.fill();
  x.beginPath();x.arc(0,0,r,0,TAU);
  x.strokeStyle='rgba(232,235,242,.62)';x.lineWidth=1.5;x.stroke();
  for(let i=0;i<8;i++){
    const a=i*TAU/8-Math.PI/2;
    x.beginPath();
    x.moveTo(Math.cos(a)*(r+6),Math.sin(a)*(r+6));
    x.lineTo(Math.cos(a)*(r+13),Math.sin(a)*(r+13));
    x.strokeStyle='rgba(232,235,242,.35)';x.lineWidth=1;x.stroke();
  }
  x.restore();
}
function buildWeb(){
  if(!R)return;
  const d=Math.min(DPR,1.5),size=2*R+4;
  webBase=mkd(size,size,d);
  webLayers=[mkd(size,size,d),mkd(size,size,d),mkd(size,size,d)];
  const all=[webBase].concat(webLayers);
  all.forEach(c=>c.x.translate(R+2,R+2));
  const b=webBase.x;
  b.beginPath();b.arc(0,0,R,0,TAU);
  const g=b.createRadialGradient(0,0,R*0.2,0,0,R);
  g.addColorStop(0,'#101216');g.addColorStop(1,'#0b0d10');
  b.fillStyle=g;b.fill();
  paintTaiji(b,R);
  all.forEach(c=>{c.x.save();c.x.beginPath();c.x.arc(0,0,R,0,TAU);c.x.clip()});
  curves=[];
  const N=Math.min(2400,Math.round(900+W*H/900));
  for(let i=0;i<N;i++){
    const a1=rnd()*TAU,a2=a1+rr(0.6,Math.PI*1.4);
    const p0={x:Math.cos(a1)*R,y:Math.sin(a1)*R};
    const p1={x:Math.cos(a2)*R,y:Math.sin(a2)*R};
    const cr=Math.sqrt(rnd())*R*0.9,ca=rnd()*TAU;
    const c={x:Math.cos(ca)*cr,y:Math.sin(ca)*cr};
    curves.push({p0,c,p1});
    const layer=rnd()<0.7?-1:(rnd()*3)|0;
    const x=layer<0?b:webLayers[layer].x;
    const al=Math.min(1,(layer<0?0.03+Math.pow(rnd(),3)*0.28:0.08+Math.pow(rnd(),2)*0.35)*V.webBright*0.42);
    const k=rnd();
    x.strokeStyle=k<0.05?'rgba(240,166,198,'+al+')':k<0.1?'rgba(176,166,235,'+al+')':'rgba(228,231,238,'+al+')';
    x.lineWidth=rr(0.4,1.1);
    x.beginPath();x.moveTo(p0.x,p0.y);x.quadraticCurveTo(c.x,c.y,p1.x,p1.y);x.stroke();
  }
  b.font='6px '+FONT;b.textBaseline='middle';
  for(let i=0;i<70;i++){
    const rad=Math.sqrt(rnd())*R*0.92,a=rnd()*TAU;
    const px=Math.cos(a)*rad,py=Math.sin(a)*rad,s=rr(2,4.5);
    b.strokeStyle='rgba(235,238,244,'+rr(0.12,0.32)+')';b.lineWidth=0.8;
    b.beginPath();b.arc(px,py,s,0,TAU);b.stroke();
    if(rnd()<0.4){b.beginPath();b.arc(px+s*2.2,py,s*0.8,0,TAU);b.stroke()}
    if(rnd()<0.35){b.fillStyle='rgba(200,204,212,.5)';b.fillText('n'+((rnd()*99)|0),px+7,py)}
  }
  for(let k=0;k<3;k++){
    const rad=R*rr(0.45,0.85),a0=rnd()*TAU,cnt=22+(rnd()*14|0);
    b.strokeStyle='rgba(235,238,244,.22)';b.lineWidth=0.8;
    for(let i=0;i<cnt;i++){
      const a=a0+i*0.022;
      b.beginPath();b.arc(Math.cos(a)*rad,Math.sin(a)*rad,2.2,0,TAU);b.stroke();
    }
  }
  all.forEach(c=>c.x.restore());
  if('filter' in b&&V.webBlur>0){
    all.forEach((c,i)=>{
      const snap=document.createElement('canvas');snap.width=c.width;snap.height=c.height;
      snap.getContext('2d').drawImage(c,0,0);
      const x=c.x;x.save();x.setTransform(1,0,0,1,0,0);
      x.clearRect(0,0,c.width,c.height);
      x.filter='blur('+((i?0.5:1)*V.webBlur*d)+'px)';x.drawImage(snap,0,0);x.filter='none';
      x.globalAlpha=Math.max(0.15,1-V.webBlur*0.3);x.drawImage(snap,0,0);x.restore();
    });
  }
}
const qpt=(cv,t)=>{
  const u=1-t;
  return{
    x:u*u*cv.p0.x+2*u*t*cv.c.x+t*t*cv.p1.x,
    y:u*u*cv.p0.y+2*u*t*cv.c.y+t*t*cv.p1.y
  };
};
function newRunner(init){
  if(!curves.length)return null;
  const cv=pick(curves),t=init?rnd():0,p=qpt(cv,t);
  const k=rnd();let mode,sp;
  if(rnd()>V.runnerVariety){mode=1;sp=rr(0.12,0.38)}
  else if(k<0.3){mode=0;sp=rr(0.15,0.28)}
  else if(k<0.65){mode=1;sp=rr(0.1,0.3)}
  else if(k<0.8){mode=0;sp=rr(0.04,0.08)}
  else if(k<0.92){mode=0;sp=rr(0.5,0.85)}
  else{mode=2;sp=rr(0.06,0.12)}
  return{cv,t,sp,mode,px:p.x,py:p.y,b:rnd()<0.1};
}

/* ---------- 成组彗星：贴环弧束 / 汇聚束 ---------- */
function makeComet(){
  if(!curves.length||!R)return;
  const lines=[],n=Math.max(2,Math.round((8+(rnd()*12|0))*V.cometLines));
  if(rnd()<0.6){
    const rad=R*rr(0.55,0.9),a0=rr(-thV,thV)*0.85;
    const span=rr(0.35,0.9)*(rnd()<0.5?-1:1),gap=rr(2.6,4.4)*V.cometWidth;
    for(let k=0;k<n;k++)lines.push({
      arc:true,r:rad-k*gap+gauss()*0.6,a0:a0+gauss()*0.01,span
    });
  }else{
    const ang=rr(-thV,thV)*0.8,oa=ang+rr(-1.3,1.3),orad=R*rr(0.25,0.75);
    const o={x:Math.cos(oa)*orad,y:Math.sin(oa)*orad};
    const spread=rr(0.08,0.25)*V.cometWidth,bend=rr(0.2,0.5)*(rnd()<0.5?-1:1);
    for(let i=0;i<n;i++){
      const ta=ang+(i/n-0.5)*spread;
      const p1={x:Math.cos(ta)*(R-2),y:Math.sin(ta)*(R-2)};
      const p0={x:o.x+gauss()*10,y:o.y+gauss()*10};
      const mx=(p0.x+p1.x)/2,my=(p0.y+p1.y)/2,dx=p1.x-p0.x,dy=p1.y-p0.y;
      lines.push({p0,c:{x:mx-dy*bend+gauss()*8,y:my+dx*bend+gauss()*8},p1});
    }
  }
  comets.push({
    lines,life:0,hit:false,rot0:ringRot,
    dur:rr(0.4,0.85)/Math.max(0.05,V.cometSpeed),
    win:rr(0.22,0.4),glow:rnd()<0.4,tint:rnd()<0.15
  });
}
const cpt=(l,t)=>{
  if(!l.arc)return qpt(l,t);
  const r=l.r+(R-2-l.r)*t*t,a=l.a0+l.span*t;
  return{x:Math.cos(a)*r,y:Math.sin(a)*r};
};
function paintComet(x,c,t0,t1,steps){
  x.beginPath();
  for(const l of c.lines)for(let s=0;s<=steps;s++){
    const p=cpt(l,t0+(t1-t0)*(s/steps));
    s?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y);
  }
  x.stroke();
}

/* ---------- 环带数据块 ---------- */
function buildCells(){
  slots=[];
  if(!R||RO<=R)return;
  const band=RO-R,mid=R+band*0.42;
  let a=0;
  while(a<TAU-0.03){
    const hpx=rr(16,62),da=hpx/mid,gap=rr(3,9)/mid;
    slots.push({a:a+da/2,da,hpx,c:null,flash:0});
    a+=da+gap;
  }
  Object.assign(rotation,{from:0,to:0,t:1,dur:1,hold:0});
}
const CELL_TINT=[[232,234,240],[232,234,240],[232,234,240],[232,234,240],[232,234,240],[232,234,240],[196,184,246],[196,184,246],[168,222,214],[206,212,150]];
const CELL_HEAD=['SOLVER/02','EXTRACT','REF.SCENE','METHOD M04','CHECK','RESIDUAL','PAPER 37','AGENT 09','BUFFER A','DIFF FIELD','STEP 1284','MESH 64','PROJECT','ADVECT','BC / WALL','LBM D2Q9','QUEUE','TRACE','EQ.(4)','FIG.3','VALIDATE','SCENE 12'];
const CELL_KEY=['dt','CFL','nu','Re','tol','iter','L2','mass','div','u_max','rho','err','grid','seed'];
const CELL_WORD=['load()','step(u)','proj(p)','bc.apply','solve()','grad p','div u','assert','f_eq','stream','collide','ok','PASS','ref#12','diff','L2<tol','u*','->','==','dt/2','emit','push','read','fig3','eq4'];
const cellRGBA=(t,a)=>'rgba('+t[0]+','+t[1]+','+t[2]+','+clamp(a,0,1)+')';
const cellNum=()=>{
  const k=rnd();
  return k<0.3?rr(0,1).toFixed(3):k<0.55?(rr(1,9).toFixed(1)+'e-'+(2+(rnd()*5|0))):k<0.8?String((rnd()*9999)|0):rr(0,100).toFixed(1);
};
function cellHeader(c,x0,x1,y,t){
  c.font='700 4.3px '+FONT;c.fillStyle=cellRGBA(t,0.95);c.fillText(pick(CELL_HEAD),x0,y);
  c.fillStyle=cellRGBA(t,0.55);c.fillText(String((rnd()*99)|0).padStart(2,'0'),x1-6,y);
  c.fillStyle=cellRGBA(t,0.3);c.fillRect(x0,y+5.6,x1-x0,0.45);
  return y+7.5;
}
function stripText(c,x0,x1,y0,y1,pitch,opt){
  for(let lx=x0;lx<x1-1;lx+=pitch){
    if(opt.gap&&rnd()<0.18){lx+=pitch*0.8;continue}
    const len=(y1-y0)*(opt.ragged?rr(0.35,1):rr(0.85,1));
    const start=opt.ragged&&rnd()<0.3?y0+rr(0,(y1-y0)*0.3):y0;
    let y=start;const lb=rr(0.55,1);
    while(y<Math.min(y1,start+len)){
      const cl=opt.solid?rr(2,6):rr(0.9,2.2);
      if(rnd()<0.9){c.fillStyle=cellRGBA(opt.tint,lb*rr(0.6,1));c.fillRect(lx,y,opt.th,Math.min(cl,y1-y))}
      y+=cl+(rnd()<0.12?rr(1.5,3):rr(0.5,0.9));
    }
  }
}
const CELL_BLOCK={
  code(c,x0,x1,y0,y1,t){
    let y=cellHeader(c,x0,x1,y0,t);c.font='500 3.5px '+FONT;let n=1+(rnd()*40|0);
    while(y<y1-3.5){
      c.fillStyle=cellRGBA(t,0.3);c.fillText(String(n++).padStart(3,'0'),x0,y);
      let xx=x0+9;const words=1+(rnd()*4|0);
      for(let i=0;i<words&&xx<x1-4;i++){
        const w=pick(CELL_WORD);c.fillStyle=cellRGBA(t,rnd()<0.25?1:rr(0.5,0.8));
        c.fillText(w,xx,y);xx+=w.length*2.15+2;
      }
      y+=4.6;
    }
  },
  kv(c,x0,x1,y0,y1,t){
    let y=y1-y0>18?cellHeader(c,x0,x1,y0,t):y0+1;
    c.font='500 3.6px '+FONT;
    while(y<y1-4){
      c.fillStyle=cellRGBA(t,0.5);c.fillText(pick(CELL_KEY),x0,y);
      const v=cellNum();c.fillStyle=cellRGBA(t,0.95);c.textAlign='right';c.fillText(v,x1,y);c.textAlign='left';
      const bx=x0+14,bw=Math.max(0,x1-x0-14-v.length*2.2-4);
      c.fillStyle=cellRGBA(t,0.15);c.fillRect(bx,y+1.2,bw,1.2);
      c.fillStyle=cellRGBA(t,0.7);c.fillRect(bx,y+1.2,bw*rnd(),1.2);
      y+=5.2;
    }
  },
  spark(c,x0,x1,y0,y1,t){
    const y=cellHeader(c,x0,x1,y0,t),top=y+1,bot=y1-2,n=40;
    c.fillStyle=cellRGBA(t,0.18);c.fillRect(x0,bot,x1-x0,0.4);c.fillRect(x0,(top+bot)/2,x1-x0,0.25);
    c.strokeStyle=cellRGBA(t,0.95);c.lineWidth=0.55;c.beginPath();
    let v=rnd(),lx=0,ly=0;
    for(let i=0;i<=n;i++){
      v=clamp(v+gauss()*0.22,0,1);
      lx=x0+(x1-x0)*i/n;ly=bot-v*(bot-top);
      i?c.lineTo(lx,ly):c.moveTo(lx,ly);
    }
    c.stroke();c.fillStyle='#fff';c.fillRect(lx-0.9,ly-0.9,1.8,1.8);
  },
  bars(c,x0,x1,y0,y1,t){
    const y=cellHeader(c,x0,x1,y0,t),n=6+(rnd()*10|0),bh=(y1-y-1)/n;
    c.font='500 3px '+FONT;
    for(let i=0;i<n;i++){
      const v=rr(0.1,1),yy=y+i*bh;
      c.fillStyle=cellRGBA(t,0.35);c.fillText(String(i).padStart(2,'0'),x0,yy);
      c.fillStyle=cellRGBA(t,v>0.85?1:0.65);c.fillRect(x0+7,yy+0.4,(x1-x0-7)*v,Math.max(0.8,bh-1.2));
    }
  },
  prog(c,x0,x1,y0,y1,t){
    let y=y1-y0>18?cellHeader(c,x0,x1,y0,t):y0+1;
    c.font='500 3.4px '+FONT;
    while(y<y1-5){
      const p=rnd();
      c.fillStyle=cellRGBA(t,0.55);c.fillText(pick(['read','build','review','qa','sync','diff']),x0,y);
      c.fillStyle=cellRGBA(t,0.9);c.textAlign='right';c.fillText((p*100|0)+'%',x1,y);c.textAlign='left';
      const bx=x0+15,bw=x1-x0-26,segs=12;
      for(let i=0;i<segs;i++){
        c.fillStyle=cellRGBA(t,i/segs<p?0.85:0.14);c.fillRect(bx+i*bw/segs,y+0.6,bw/segs-0.6,2);
      }
      y+=5.4;
    }
  },
  wave(c,x0,x1,y0,y1,t){
    const y=cellHeader(c,x0,x1,y0,t),mid=(y+y1)/2,amp=(y1-y)*0.38,f1=rr(0.15,0.4),f2=rr(0.5,1.2),ph=rnd()*6;
    [[0.95,1],[0.4,-0.6]].forEach(pair=>{
      c.strokeStyle=cellRGBA(t,pair[0]);c.lineWidth=0.5;c.beginPath();
      for(let xx=x0;xx<=x1;xx+=0.8){
        const yy=mid+amp*pair[1]*(Math.sin(xx*f1+ph)*0.7+Math.sin(xx*f2)*0.3);
        xx===x0?c.moveTo(xx,yy):c.lineTo(xx,yy);
      }
      c.stroke();
    });
  },
  para(c,x0,x1,y0,y1,t){stripText(c,x0,x1,y0,y1,rr(2.6,3.4),{tint:t,ragged:true,th:1.3},c)},
  cols(c,x0,x1,y0,y1,t){stripText(c,x0,x1,y0,y1,rr(3.6,4.6),{tint:t,gap:true,th:1.5},c)},
  barcode(c,x0,x1,y0,y1,t){stripText(c,x0,x1,y0,y1,rr(3.2,4.2),{tint:t,solid:true,th:1.8},c)},
  matrix(c,x0,x1,y0,y1,t){
    const p=rr(2.6,3.4),dens=rr(0.25,0.5);
    for(let yy=y0;yy<y1-1;yy+=p)for(let xx=x0;xx<x1;xx+=p){
      if(rnd()<dens){c.fillStyle=cellRGBA(t,rr(0.35,0.75));c.fillRect(xx,yy,1.2,1.2)}
    }
  }
};
const CELL_W=[['code',16],['kv',11],['spark',9],['bars',8],['prog',7],['wave',4],
  ['para',12],['cols',7],['barcode',6],['matrix',6]];
const CELL_MIN_H={code:18,spark:18,bars:20,wave:18};
function pickCell(h){
  for(let k=0;k<8;k++){
    let r=rnd()*100,name='para';
    for(const w of CELL_W){r-=w[1];if(r<=0){name=w[0];break}}
    if(!CELL_MIN_H[name]||h>=CELL_MIN_H[name])return name;
  }
  return pick(['para','kv','matrix','barcode']);
}
function renderCell(s){
  const band=RO-R,h=s.hpx;
  if(band<20)return;
  const c=document.createElement('canvas');
  c.width=Math.max(1,Math.ceil(band*RING_SC));
  c.height=Math.max(1,Math.ceil((h+2)*RING_SC));
  const x=c.getContext('2d');x.scale(RING_SC,RING_SC);x.textBaseline='top';
  const rb=rimW(),d0=rb+6,d1=band*0.72,o0=band*0.78,o1=band-rb-5;
  const parts=[];
  if(rnd()<0.45&&d1-d0>60){
    const m=d0+(d1-d0)*rr(0.42,0.6);
    parts.push([d0,m],[m+rr(4,8),d1]);
  }else parts.push([d0,d1-rr(0,18)]);
  for(const part of parts){
    const t=pick(CELL_TINT),y0=1+rr(0,2),y1=h+1-rr(0,2);
    if(part[1]<=part[0]||y1<=y0)continue;
    x.save();x.beginPath();x.rect(part[0],y0-0.5,part[1]-part[0],y1-y0+1);x.clip();
    CELL_BLOCK[pickCell(y1-y0)](x,part[0],part[1],y0,y1,t);
    x.restore();
  }
  const pitch=rr(8,12);x.font='600 3.1px '+FONT;
  for(let yy=rr(1,pitch);yy<h-2;yy+=pitch){
    if(rnd()<0.15)continue;
    let xx=o0+rr(0,3);
    if(rnd()<0.45){x.fillStyle='rgba(225,228,236,'+rr(0.55,0.95)+')';x.fillText(String((rnd()*999)|0).padStart(3,'0'),xx,yy-1);xx+=9}
    const n=1+(rnd()*3|0);
    for(let i=0;i<n&&xx<o1;i++){
      x.fillStyle='rgba(225,228,236,'+rr(0.5,0.95)+')';
      x.fillRect(xx,yy,rr(1.2,2.4),1.2);xx+=rr(2.4,3.6);
    }
  }
  s.c=c;
}
function rimW(){return Math.max(3,(RO-R)*0.065*V.rimWidth)}
function flashCell(ang){
  let best=null,bd=9;
  for(const s of slots){
    const d=Math.abs(normA(s.a+ringRot-ang));
    if(d<bd){bd=d;best=s}
  }
  if(best&&bd<0.08)best.flash=Math.max(best.flash,0.8);
}
function paintRing(dt){
  if(!R||RO<=R)return;
  const band=RO-R;
  S.globalCompositeOperation='source-over';S.globalAlpha=1;
  S.save();S.translate(cx,cy);
  S.beginPath();S.arc(0,0,RO,0,TAU);S.arc(0,0,R,0,TAU,true);
  S.fillStyle=COL.mask;S.fill('evenodd');
  let regen=1;
  for(const s of slots){
    const A=s.a+ringRot;
    if(s.flash>0)s.flash=Math.max(0,s.flash-dt*2.2);
    const mid=R+band*0.42;
    const sp=toScreen(cx+Math.cos(A)*mid,cy+Math.sin(A)*mid);
    if(sp.x<-140||sp.x>W+140||sp.y<-140||sp.y>H+140)continue;
    if(!s.c||(regen>0&&rnd()<0.02)){renderCell(s);regen--}
    S.save();S.rotate(A);
    const hh=s.hpx+2;
    S.globalAlpha=0.30;S.drawImage(s.c,R,-hh/2,band,hh);S.globalAlpha=1;
    if(s.flash>0.02){
      S.globalCompositeOperation='lighter';S.globalAlpha=s.flash;
      S.drawImage(s.c,R,-hh/2,band,hh);
      S.globalAlpha=1;S.globalCompositeOperation='source-over';
    }
    S.restore();
  }
  const tick=(step,fn)=>{
    const n0=Math.floor((-thV-0.05-ringRot)/step),n1=Math.ceil((thV+0.05-ringRot)/step);
    for(let n=n0;n<=n1;n++){
      const a=n*step+ringRot;
      fn(Math.cos(a),Math.sin(a),n);
    }
  };
  const RB=rimW();
  S.beginPath();
  tick(0.14/Math.max(0.01,V.rimDensity)*Math.PI/180,(ca,sa,n)=>{
    const m=((n%6)+6)%6;
    const li=m===0?RB:RB*(0.5+0.35*hash(n));
    const lo=m===0?RB:RB*(0.5+0.35*hash(n+77));
    S.moveTo(ca*(R+1.5),sa*(R+1.5));S.lineTo(ca*(R+1.5+li),sa*(R+1.5+li));
    S.moveTo(ca*(RO-1.5),sa*(RO-1.5));S.lineTo(ca*(RO-1.5-lo),sa*(RO-1.5-lo));
  });
  S.globalCompositeOperation='lighter';
  S.strokeStyle='rgba(232,235,242,'+Math.min(1,0.035*V.rimBright*V.rimBright)+')';
  S.lineWidth=1.2+2.4*V.rimBright;S.stroke();
  S.strokeStyle='rgba(232,235,242,'+Math.min(1,0.08*V.rimBright)+')';S.lineWidth=1.4;S.stroke();
  S.globalCompositeOperation='source-over';
  S.strokeStyle='rgba(240,242,248,'+Math.min(1,0.88*V.rimBright)+')';S.lineWidth=0.55;S.stroke();
  const arc=(r,lw,a)=>{
    S.strokeStyle='rgba(232,235,242,'+a+')';S.lineWidth=lw;
    S.beginPath();S.arc(0,0,r,0,TAU);S.stroke();
  };
  arc(R,1.5,1);arc(R+RB+3,0.6,0.6);arc(RO-RB-3,0.6,0.55);
  S.globalCompositeOperation='lighter';arc(RO,3.5,0.1);S.globalCompositeOperation='source-over';
  arc(RO,1.3,0.95);
  S.beginPath();
  tick(1*Math.PI/180,(ca,sa)=>{
    S.moveTo(ca*(R-2),sa*(R-2));S.lineTo(ca*(R-5),sa*(R-5));
  });
  tick(0.25*Math.PI/180,(ca,sa,n)=>{
    const m=((n%20)+20)%20,L=m===0?9:m%5===0?5:2.5;
    S.moveTo(ca*(RO+2),sa*(RO+2));S.lineTo(ca*(RO+2+L),sa*(RO+2+L));
  });
  S.strokeStyle='rgba(230,233,240,.5)';S.lineWidth=0.6;S.stroke();
  paintBagua(band);
  S.restore();
}
function paintBagua(band){
  const half=band*0.30,lw=Math.max(2.2,band*0.052);
  for(let i=0;i<8;i++){
    const g=BAGUA[i],A=g.deg*Math.PI/180+ringRot,fl=triFlash[i];
    S.save();S.rotate(A);S.lineCap='butt';
    S.save();S.rotate(Math.PI/8);
    S.beginPath();S.moveTo(R+2,0);S.lineTo(RO-2,0);
    S.strokeStyle='rgba(232,235,242,.30)';S.lineWidth=0.9;S.stroke();
    S.restore();
    if(fl>0.02){
      S.save();S.globalCompositeOperation='lighter';S.globalAlpha=fl*0.30;
      S.fillStyle='#f0a6c6';S.fillRect(R+2,-half*1.2,band-4,half*2.4);
      S.restore();
    }
    for(let j=0;j<3;j++){
      const rad=R+band*(0.30+j*0.17);
      S.strokeStyle=fl>0.05?'rgba(240,166,198,'+Math.min(1,0.6+fl*0.4)+')':'rgba(240,242,248,.92)';
      S.lineWidth=lw+fl*1.4;
      S.beginPath();
      if(g.yao[j]){S.moveTo(rad,-half);S.lineTo(rad,half)}
      else{
        S.moveTo(rad,-half);S.lineTo(rad,-half*0.2);
        S.moveTo(rad,half*0.2);S.lineTo(rad,half);
      }
      S.stroke();
    }
    S.restore();
  }
}

/* =========================================================
   v2 / C —— 环外（默认静默）、事件射线、合成管线
   ========================================================= */
let farC,hazes=[],flyers=[],flyBands=[],bokehs=[],bokehSpr=null;
let waveGrad={};

/* ---------- 环外静态细线：終点随机，不形成整齐圆弧 ---------- */
function buildLanes(){
  laneC=mkd(W,H,DPR);
  const x=laneC.x;
  for(let i=0;i<700;i++){
    const a=rr(-thS,thS);
    x.strokeStyle='rgba(196,214,222,'+rr(0.008,0.03)+')';
    x.lineWidth=rr(0.5,1);
    const r0=RO+4,r1=rr(RO+60,RMAX*0.8);
    x.beginPath();
    x.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);
    x.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);
    x.stroke();
  }
}

/* ---------- 0/1 断续脉冲：按 bit 切段，相位随时间滚动 ---------- */
function radialLines(a0,a1,step,r0,L,seed,lo){
  if(!(L>0)||!(step>0)||a1<=a0)return;
  S.beginPath();
  let k=0;
  const roll=(T*5.5)|0;
  const reach=Math.max(0.5,V.rayReach);
  for(let a=a0;a<a1;a+=step,k++){
    const l=L*reach*(lo+(1-lo)*hash(k+seed));
    const ca=Math.cos(a),sa=Math.sin(a);
    const segN=10+((hash(k*1.7+seed+5)*9)|0),dl=l/segN;
    for(let j=0;j<segN;j++){
      if(hash(k*13.13+(j+roll)*2.71+seed)<0.48)continue;
      const s0=r0+j*dl,s1=s0+dl*0.68;
      S.moveTo(cx+ca*s0,cy+sa*s0);S.lineTo(cx+ca*s1,cy+sa*s1);
    }
  }
}

/* ---------- 环外可选层：默认关闭，参数台 outerWaves 打开 ---------- */
function makeProfile(n){
  const p=[];let v=rr(0.45,1),run=0;
  for(let k=0;k<n;k++){
    if(run--<=0){v=clamp(v+gauss()*0.4,0.22,1);run=2+(rnd()*5|0)}
    p.push(clamp(v+gauss()*0.07,0.18,1));
  }
  return p;
}
function makeWaveLayer(stepDeg,rotK,lumK,lw,lenK,solidK,cover,nMin,nMax,brightP,dyn){
  const step=stepDeg*Math.PI/180,nb=Math.max(1,Math.floor(TAU/step));
  const count=Math.max(1,Math.round(nb*cover/((nMin+nMax)/2)));
  const ws=[];
  for(let j=0;j<count;j++){
    const n=nMin+(rnd()*(nMax-nMin)|0),bright=rnd()<brightP;
    ws.push({
      i0:(rnd()*nb)|0,n,base:rr(0.35,1),len:rr(0.1,0.5),kick:0,
      ph:rnd()*TAU,ph2:rnd()*TAU,f1:rr(0.22,0.6),f2:rr(0.8,1.7),
      lum:bright?rr(0.75,1):rr(0.16,0.55),tint:rnd()<0.5?1:0,
      lwK:rnd()<0.2?rr(1.35,2.1):rr(0.6,1.15),lenS:rr(0.6,1.25),
      prof:makeProfile(n),pf:Array.from({length:n},()=>rr(1,4)),
      pp:Array.from({length:n},()=>rnd()*TAU),
      ds:Array.from({length:n},()=>rnd()),dsp:rr(0.7,1.8),flow:0,vis:false
    });
  }
  return{step,rotK,lumK,lw,lenK,solidK,ws,off:rnd()*TAU,dyn:dyn||'soft'};
}
function buildOuter(){
  strandLayers=[
    makeWaveLayer(0.22,0.45,0.30,0.55,1.15,0.9,1.1,20,90,0.2),
    makeWaveLayer(0.16,0.75,0.58,0.8,1.05,0.7,0.9,14,70,0.28),
    makeWaveLayer(0.12,1.0,1.0,1.0,1.0,0.5,0.75,12,60,0.32),
    makeWaveLayer(0.45,1.0,0.5,1.8,0.8,0.6,0.35,4,16,0.3),
    makeWaveLayer(0.12,1.0,0.85,1.0,1.0,0.5,0.55,14,70,0.32,'bounce')
  ];
  const mk=(stops)=>{
    const g=S.createRadialGradient(cx,cy,RO,cx,cy,Math.max(RO+10,RMAX*0.95));
    stops.forEach(s=>g.addColorStop(s[0],s[1]));return g;
  };
  waveGrad={
    s0:mk([[0,'rgba(216,246,251,1)'],[0.35,'rgba(113,209,220,.82)'],[1,'rgba(47,122,142,.30)']]),
    s1:mk([[0,'rgba(150,224,238,1)'],[0.3,'rgba(72,164,190,.82)'],[1,'rgba(30,92,118,.30)']]),
    s2:mk([[0,'rgba(190,240,246,1)'],[0.3,'rgba(95,190,208,.80)'],[1,'rgba(47,122,142,.30)']]),
    h0:mk([[0,'rgba(113,209,220,.95)'],[0.25,'rgba(72,164,190,.70)'],[0.7,'rgba(47,122,142,.25)'],[1,'rgba(15,47,61,0)']]),
    h1:mk([[0,'rgba(216,246,251,1)'],[0.2,'rgba(150,224,238,.65)'],[0.65,'rgba(72,164,190,.20)'],[1,'rgba(15,47,61,0)']]),
    h2:mk([[0,'rgba(95,200,216,.90)'],[0.25,'rgba(60,150,175,.60)'],[0.7,'rgba(30,92,118,.20)'],[1,'rgba(10,28,40,0)']])
  };
  hazes=[];flares=[];
  for(let i=0;i<14;i++)spawnHaze(true);
  initFlyers();
}
function spawnHaze(init){
  if(!hazes)return;
  const k=rnd();
  hazes.push({
    a:rr(-thS,thS)-ringRot,
    w:rnd()<0.7?rr(0.015,0.07):rr(0.08,0.18),
    len:rr(0.35,1),cur:init?rr(0.2,0.8):0,
    age:init?rr(0,0.5):0,life:rr(0.35,1.6),
    alpha:rr(0.12,0.42),tint:k<0.55?0:k<0.85?1:2,
    drift:rr(-0.04,0.04)
  });
  if(hazes.length>40)hazes.shift();
}
function spawnFlare(a){
  flares.push({
    a:a==null?rr(-thS,thS)*0.95-ringRot:a,
    w:rr(0.006,0.04),len:rr(18,110),age:0,
    life:rr(0.2,0.55)*(1+0.30*(V.rayReach-1)),
    alpha:rr(0.6,1),seed:rnd()*1000
  });
  if(flares.length>60)flares.shift();
}
function hazeEnv(h){
  if(!V.outerWaves)return 0;
  const a=Math.min(1,h.age/0.12);
  const o=h.age>h.life?Math.max(0,1-(h.age-h.life)/0.6):1;
  return a*o*(0.85+0.15*Math.sin(h.age*30));
}
function newFlyBand(){return{a:rr(-thS,thS),w:rr(0.01,0.05),life:rr(2,6)}}
function newFlyer(init){
  let a;
  if(rnd()<0.5&&flyBands.length){const b=pick(flyBands);a=b.a+gauss()*b.w}
  else a=rr(-thS,thS);
  return{
    a:a-ringRot,
    len:(20+Math.pow(rnd(),2)*320)*(1+(V.rayReach-1)*0.35),
    r:init?rr(RO,RMAX):RO+rr(0,25),
    sp:rr(260,900),lw:rnd()<0.08?rr(1.2,1.7):rr(0.5,1),
    lv:rnd()<0.12?1:0,tint:rnd()<0.22?1:0,burst:false
  };
}
function initFlyers(){
  flyBands=Array.from({length:7},newFlyBand);
  const n=Math.round(Math.min(750,320+W*0.25)*V.flyerCount);
  flyers=Array.from({length:n},()=>newFlyer(true));
}
function buildFlyers(){initFlyers()}
function updateFlyers(dt){
  if(!V.outerWaves)return;
  for(const b of flyBands){b.life-=dt;if(b.life<=0)Object.assign(b,newFlyBand())}
  const k=(0.7+0.9*env)*V.flyerSpeed;
  for(let i=flyers.length-1;i>=0;i--){
    const f=flyers[i];f.r+=f.sp*dt*k;
    if(f.r-f.len>RMAX){if(f.burst)flyers.splice(i,1);else flyers[i]=newFlyer(false)}
  }
}
function onBeatFlyers(){
  if(!V.outerWaves)return;
  const n=Math.round((beatN%4===0?3+(rnd()*2|0):1+(rnd()*2|0))*V.burstRate);
  for(let i=0;i<n;i++)setTimeout(()=>{
    if(!flyBands.length)return;
    const b=pick(flyBands);
    const a=b.a+gauss()*b.w-ringRot;
    flyers.push({
      a,len:(60+rnd()*260)*(1+(V.rayReach-1)*0.35),r:RO+rr(0,20),
      sp:rr(420,1050)*rr(0.92,1.08),
      lw:rnd()<0.2?1.3:rr(0.6,1),
      lv:rnd()<0.12?1:0,tint:rnd()<0.22?1:0,burst:true
    });
    if(flyers.length>900)flyers.shift();
  },i*rr(20,120));
}
function spawnFlyBurst(){}

function updateOuter(dt){
  for(let i=pulses.length-1;i>=0;i--){
    const p=pulses[i];p.c+=p.v*dt;p.life-=dt;
    if(p.life<=0||Math.abs(p.c)>thS+1.2)pulses.splice(i,1);
  }
  if(V.outerWaves){
    for(const L of strandLayers){
      const rot=ringRot*L.rotK+L.off;
      for(const w of L.ws){
        const am=normA((w.i0+w.n/2)*L.step+rot);
        w.vis=Math.abs(am)<thS+0.2;
        w.flow+=dt*w.dsp*(0.45+2.2*env);
        if(!w.vis){w.len*=0.98;continue}
        let p=0;
        for(const pl of pulses){
          const f=Math.min(1,pl.life/0.5)*Math.min(1,(pl.L-pl.life)/0.15+0.3);
          p+=pl.amp*f*Math.exp(-Math.pow((am-pl.c)/pl.w,2));
        }
        if(L.dyn==='bounce'){
          const idle=w.base*(0.36+0.14*Math.sin(T*0.9+w.ph));
          const tgt=Math.min(1,idle+p*0.75+w.kick*0.6);
          w.kick*=Math.exp(-dt*2.4);
          w.len+=(tgt-w.len)*Math.min(1,(tgt>w.len?15:2.2)*dt);
        }else{
          const n1=0.5+0.5*Math.sin(T*w.f1+w.ph);
          const n2=0.5+0.5*Math.sin(T*w.f2+w.ph2);
          const idle=w.base*(0.4+0.34*n1+0.14*n2);
          const tgt=Math.min(1.05,(idle+p*0.7+w.kick*0.55)*w.lenS);
          w.kick*=Math.exp(-dt*1.8);
          w.len+=(tgt-w.len)*Math.min(1,(tgt>w.len?5:1.3)*dt);
        }
      }
    }
    for(let i=hazes.length-1;i>=0;i--){
      const h=hazes[i];h.age+=dt;
      h.cur+=(h.len-h.cur)*Math.min(1,9*dt);
      if(h.age>h.life+0.6)hazes.splice(i,1);
    }
    if(hazes.length<V.hazeCount&&rnd()<0.25)spawnHaze(false);
  }
  for(let i=flares.length-1;i>=0;i--){
    flares[i].age+=dt;
    if(flares[i].age>flares[i].life)flares.splice(i,1);
  }
  if(rnd()<0.06*V.flareRate)spawnFlare();
  updateFlyers(dt);
}
function onBeatOuter(){
  onBeatFlyers();
  if(V.outerWaves){
    const all=strandLayers.reduce((a,L)=>a.concat(L.ws),[]);
    for(let i=0;i<2+(rnd()*5|0)&&all.length;i++){
      const w=pick(all);w.kick=rr(0.4,1);
      if(rnd()<0.5)w.prof=makeProfile(w.n);
    }
    for(let i=0;i<2&&all.length;i++){
      const w=pick(all);w.lum=rnd()<0.4?rr(0.8,1):rr(0.25,0.6);
    }
    const nh=beatN%4===0?5+(rnd()*4|0):1+(rnd()*3|0);
    for(let i=0;i<Math.round(nh*V.hazeCount/8);i++)spawnHaze(false);
  }
  const nf=Math.round((1+(rnd()*4|0))*V.flareRate);
  for(let i=0;i<nf;i++){
    spawnFlare(V.outerWaves&&hazes.length&&rnd()<0.6?pick(hazes).a:null);
  }
}
const EDGE_A=[0.28,0.62,1];
function paintWaveLayer(x,L,collect){
  if(!V.outerWaves)return;
  const span=RMAX-RO-20,r0=RO+3,rot=ringRot*L.rotK+L.off;
  const paths=[new Path2D(),new Path2D(),new Path2D()];
  for(const w of L.ws){
    if(!w.vis)continue;
    const len=w.len*span*L.lenK*V.beamLen*(1+(V.rayReach-1)*0.35);
    if(len<3)continue;
    const a0=normA(w.i0*L.step+rot),a1=a0+w.n*L.step;
    if(a1<-thS-0.03||a0>thS+0.03)continue;
    const alpha=Math.min(1,w.lum*L.lumK*(0.3+0.7*Math.min(1,w.len*1.8))*V.beamBright*(L.dyn==='bounce'?V.beamBounce:1));
    if(alpha<0.005)continue;
    const lw=L.lw*w.lwK*V.beamWidth;
    for(let k=0;k<w.n;k++){
      const a=a0+(k+0.5)*L.step,ca=Math.cos(a),sa=Math.sin(a);
      const edge=Math.sin(Math.PI*(k+0.5)/w.n);
      const b=edge<0.38?0:edge<0.72?1:2;
      const pr=w.prof[k];
      const l=len*pr*(0.5+0.5*Math.sqrt(edge))*(0.92+0.08*Math.sin(T*w.pf[k]+w.pp[k]));
      const solid=l*(L.solidK+0.3*pr*(1-L.solidK));
      paths[b].moveTo(cx+ca*r0,cy+sa*r0);
      paths[b].lineTo(cx+ca*(r0+solid),cy+sa*(r0+solid));
      if(!collect)continue;
      const tail=l-solid,da=alpha*EDGE_A[b];
      if(tail>6)for(let d=0;d<2;d++){
        const ph=(w.flow+w.ds[k]+d*0.5)%1;
        const s0=solid+tail*ph,s1=Math.min(l,s0+3+tail*0.22*(1-ph*0.5));
        if(s1>s0)collect.dash.push(ca,sa,s0,s1,da);
      }
      if((k+(T*12|0))%4===0)collect.tip.push(ca,sa,l,da);
    }
    x.strokeStyle=waveGrad['s'+w.tint];x.lineWidth=lw;
    x.setLineDash([2.4,4.4]);x.lineDashOffset=-(T*34)%6.8;
    for(let b=0;b<3;b++){
      x.globalAlpha=alpha*EDGE_A[b];x.stroke(paths[b]);
    }
    if(w.lum>0.85&&V.beamGlow>0){
      x.globalAlpha=Math.min(1,alpha*0.06*V.beamGlow);
      x.lineWidth=lw*2.5;x.stroke(paths[2]);
    }
    x.setLineDash([]);
  }
}
function paintFlyers(x,bursts){
  if(!V.outerWaves)return;
  const buckets={};
  for(const f of flyers){
    if(f.burst!==bursts)continue;
    const a=normA(f.a+ringRot);
    if(a<-thS-0.05||a>thS+0.05)continue;
    const key=f.tint*10+f.lv+(f.lw>1.15?100:0)+(f.burst?1000:0);
    (buckets[key]||(buckets[key]=[])).push(f,a);
  }
  for(const key in buckets){
    const arr=buckets[key],f0=arr[0];
    x.strokeStyle=f0.tint?waveGrad.s1:waveGrad.s0;
    x.globalAlpha=Math.min(1,[0.16,0.36,0.7][f0.lv]*(f0.burst?V.burstBright:V.flyerBright));
    x.lineWidth=((key%1000)>=100?1.5:0.8)*V.flyerWidth;
    x.setLineDash([2.6,5.2]);x.lineDashOffset=-(T*38)%7.8;
    x.beginPath();
    for(let i=0;i<arr.length;i+=2){
      const f=arr[i],a=arr[i+1],r0=Math.max(RO+3,f.r-f.len),r1=f.r;
      if(r1<=r0)continue;
      const ca=Math.cos(a),sa=Math.sin(a);
      x.moveTo(cx+ca*r0,cy+sa*r0);x.lineTo(cx+ca*r1,cy+sa*r1);
    }
    x.stroke();x.setLineDash([]);
  }
  x.globalAlpha=1;
}
function paintOuterFar(x){
  const r0=RO+3;
  for(const h of hazes){
    const e=hazeEnv(h);
    if(e<=0.01)continue;
    const L=h.cur*(RMAX-RO-20);
    radialLines(h.a+ringRot-h.w/2,h.a+ringRot+h.w/2,OSTEP*0.55,r0,L,h.seed,0.45);
    x.strokeStyle=waveGrad['s'+(h.tint===1?0:h.tint===2?2:1)];
    x.globalAlpha=Math.min(1,h.alpha*e*0.05*V.hazeBright);x.lineWidth=2.2;x.stroke();
    x.globalAlpha=Math.min(1,h.alpha*e*0.6*V.hazeBright);x.lineWidth=0.55;x.stroke();
  }
  if(V.outerWaves){
    paintWaveLayer(x,strandLayers[0],null);
    paintWaveLayer(x,strandLayers[1],null);
    paintFlyers(x,false);
  }
  x.globalAlpha=1;
}
function paintOuterNear(){
  const r0=RO+3,col={dash:[],tip:[]};
  if(V.outerWaves){
    paintWaveLayer(S,strandLayers[2],col);
    paintWaveLayer(S,strandLayers[4],col);
    paintWaveLayer(S,strandLayers[3],null);
    S.strokeStyle=COL.white;S.lineWidth=1.05;
    for(const lv of [0.35,0.65,1]){
      S.globalAlpha=Math.min(1,lv*V.dashBright);S.beginPath();
      const dp=col.dash;
      for(let i=0;i<dp.length;i+=5){
        const a=dp[i+4];if(a>lv||a<=lv-0.35)continue;
        S.moveTo(cx+dp[i]*(r0+dp[i+2]),cy+dp[i+1]*(r0+dp[i+2]));
        S.lineTo(cx+dp[i]*(r0+dp[i+3]),cy+dp[i+1]*(r0+dp[i+3]));
      }
      S.stroke();
    }
    S.fillStyle=COL.white;
    for(let i=0;i<col.tip.length;i+=4){
      S.globalAlpha=Math.min(1,col.tip[i+3]*1.2);
      const r=r0+col.tip[i+2];
      S.fillRect(cx+col.tip[i]*r-0.8,cy+col.tip[i+1]*r-0.8,1.6,1.6);
    }
    paintFlyers(S,true);
  }
  S.strokeStyle=waveGrad.s0;
  for(const f of flares){
    const t=f.age/Math.max(0.01,f.life);
    const e=(t<0.15?t/0.15:Math.pow(1-(t-0.15)/0.85,2))*f.alpha;
    const L=f.len*(0.6+0.4*easeO(Math.min(1,t*3)));
    radialLines(f.a+ringRot-f.w/2,f.a+ringRot+f.w/2,OSTEP*0.45,r0,L,f.seed,0.4);
    S.globalAlpha=Math.min(1,e*0.06*V.flareBright);S.lineWidth=2.6;S.stroke();
    S.globalAlpha=Math.min(1,e*V.flareBright);S.lineWidth=0.8;S.stroke();
  }
  S.globalAlpha=1;
}

/* ---------- 事件射线：八卦八种脉冲形态 ---------- */
const RAYS=[
  {mode:'solid',seg:15,duty:0.92,width:2.4,speed:1.15},
  {mode:'weave',seg:9,duty:0.55,width:1.0,speed:0.85},
  {mode:'dash',seg:11,duty:0.55,width:1.7,speed:1.35},
  {mode:'block',seg:8,duty:0.42,width:3.2,speed:0.7},
  {mode:'dots',seg:10,duty:0.20,width:1.2,speed:0.6},
  {mode:'burst',seg:19,duty:0.95,width:2.0,speed:1.55},
  {mode:'fork',seg:12,duty:0.60,width:1.5,speed:1.0},
  {mode:'pair',seg:10,duty:0.30,width:1.4,speed:0.9}
];
function strBits(txt){
  const out=[],str=String(txt||'观象');
  for(let i=0;i<str.length&&out.length<40;i++){
    const c=str.charCodeAt(i);
    for(let b=7;b>=0&&out.length<40;b--)out.push((c>>b)&1);
  }
  while(out.length<16)out.push(hash(out.length*3.7+str.length)>0.5?1:0);
  return out;
}
function spawnLiveRay(bits,idx,tint){
  if(!R)return;
  const i=clamp(idx|0,0,7),f=RAYS[i];
  liveRays.push({
    a:BAGUA[i].deg*Math.PI/180+rr(-0.045,0.045),
    bits,tint:tint?1:0,r:RO+4,
    sp:rr(360,600)*f.speed*(1+0.25*(V.rayReach-1)),
    form:f,age:0,life:rr(1.6,2.6)*(1+0.35*(V.rayReach-1))
  });
  if(liveRays.length>26)liveRays.shift();
}
function stageEmit(kind,idx){
  const i=idx==null?0:idx;
  triFlash[i]=1;
  liveEnv=Math.min(1.5,liveEnv+0.6);
  spawnLiveRay(strBits(String(kind||'')+String(i)),i,kind!=='tool_call');
}
function paintLiveRays(dt){
  S.save();S.globalCompositeOperation='lighter';S.lineCap='butt';
  for(let i=liveRays.length-1;i>=0;i--){
    const q=liveRays[i],f=q.form||RAYS[0];
    q.age+=dt;q.r+=q.sp*dt;
    if(q.age>q.life||q.r>RMAX*(1+0.30*(V.rayReach-1))){
      liveRays.splice(i,1);continue;
    }
    const fade=Math.min(1,(q.life-q.age)/0.55);
    const a=q.a+ringRot,ca=Math.cos(a),sa=Math.sin(a),seg=f.seg;
    S.strokeStyle=q.tint?COL.ice:COL.bright;
    S.lineWidth=f.width;
    const px=d=>cx+ca*(q.r+d),py=d=>cy+sa*(q.r+d);
    for(let j=0;j<q.bits.length;j++){
      if(!q.bits[j])continue;
      if(f.mode==='dash'&&hash(j*3.3+q.age*7+q.a)<0.35)continue;
      const d0=j*seg;
      let d1=d0+seg*f.duty;
      if(f.mode==='dots')d1=d0+1.5;
      else if(f.mode==='block')d1=d0+seg*0.42;
      else if(f.mode==='burst')d1=d0+seg*0.95;
      else if(f.mode==='weave')d1=d0+seg*0.35;
      else if(f.mode==='pair')d1=d0+seg*0.28;
      S.globalAlpha=fade*(0.30+0.55*(1-j/q.bits.length));
      S.beginPath();
      if(f.mode==='weave'){
        const off=j%2?2.2:-2.2;
        S.moveTo(px(d0)-sa*off,py(d0)+ca*off);
        S.lineTo(px(d1)-sa*off,py(d1)+ca*off);
      }else if(f.mode==='fork'){
        S.moveTo(px(d0)-sa*2.5,py(d0)+ca*2.5);
        S.lineTo(px(d1)-sa*2.5,py(d1)+ca*2.5);
        S.moveTo(px(d0)+sa*2.5,py(d0)-ca*2.5);
        S.lineTo(px(d1)+sa*2.5,py(d1)-ca*2.5);
      }else{
        S.moveTo(px(d0),py(d0));S.lineTo(px(d1),py(d1));
      }
      S.stroke();
    }
  }
  S.globalAlpha=1;S.restore();
}

/* ---------- 前景光斑 ---------- */
function makeBokehSprite(){
  const c=document.createElement('canvas');c.width=c.height=128;
  const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,.9)');
  g.addColorStop(0.5,'rgba(216,246,251,.5)');
  g.addColorStop(0.82,'rgba(150,224,238,.22)');
  g.addColorStop(0.93,'rgba(113,209,220,.32)');
  g.addColorStop(1,'rgba(113,209,220,0)');
  x.fillStyle=g;x.fillRect(0,0,128,128);return c;
}
function newBokeh(){
  const big=rnd()<0.3;
  return{
    x:rr(-0.1,1.1)*W,y:rr(-0.1,1.1)*H,
    r:big?rr(24,64):rr(5,22),a:big?rr(0.025,0.07):rr(0.05,0.16),
    vx:rr(-10,10),vy:rr(-6,6),st:rnd()<0.3?rr(2,5):1,ph:rnd()*TAU
  };
}
function buildBokeh(){bokehs=Array.from({length:Math.round(V.bokeh)},newBokeh)}
function paintBokeh(dt){
  const n=Math.round(V.bokeh);
  while(bokehs.length<n)bokehs.push(newBokeh());
  if(bokehs.length>n)bokehs.length=n;
  if(!n)return;
  if(!bokehSpr)bokehSpr=makeBokehSprite();
  const k=1+0.6*V.parallax,z=1+(cam.z-1)*k;
  const ox=(cam.x-W/2)*k,oy=(cam.y-H/2)*k;
  S.setTransform(DPR,0,0,DPR,0,0);S.globalCompositeOperation='lighter';
  for(const b of bokehs){
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.x<-0.15*W)b.x+=1.3*W;if(b.x>1.15*W)b.x-=1.3*W;
    if(b.y<-0.15*H)b.y+=1.3*H;if(b.y>1.15*H)b.y-=1.3*H;
    const sx=(b.x-W/2-ox)*z+W/2,sy=(b.y-H/2-oy)*z+H/2,r=b.r*z;
    S.globalAlpha=Math.min(1,b.a*V.bokehBright*(0.75+0.25*Math.sin(T*0.8+b.ph))*(1+env*0.3));
    S.drawImage(bokehSpr,sx-r*b.st,sy-r,2*r*b.st,2*r);
  }
  S.globalAlpha=1;S.globalCompositeOperation='source-over';
}

/* ---------- 读数框引线 ---------- */
const CHK_TEXT=[['STABILITY CHECK','ΣρdV = const'],['MASS CONSERVATION','CFL = |u| Δt / Δx'],
  ['RESIDUAL NORM','r = ‖b − A·u‖₂'],['BOUNDARY','u · n = 0'],['PROJECTION','∇²p = ∇ · u* / Δt']];
let chkI=0;
function paintCallout(){
  const el=document.getElementById('chk');if(!el)return;
  const a=-thS*0.32;
  const anchor=toScreen(cx+Math.cos(a)*(RO+30),cy+Math.sin(a)*(RO+30));
  const box=toScreen(cx+Math.cos(a)*(RO+30)+120,cy+Math.sin(a)*(RO+30)-40);
  const bx=Math.min(W-190,Math.max(8,box.x)),by=Math.min(H-60,Math.max(40,box.y));
  el.style.transform='translate('+bx+'px,'+by+'px)';
  S.setTransform(DPR,0,0,DPR,0,0);
  S.strokeStyle='rgba(230,233,238,.55)';S.lineWidth=0.8;
  S.beginPath();S.moveTo(anchor.x,anchor.y);S.lineTo(bx,by+12);S.stroke();
  S.fillStyle='#fff';S.fillRect(anchor.x-1.5,anchor.y-1.5,3,3);
}
setInterval(()=>{
  const el=document.getElementById('chk');if(!el)return;
  el.style.opacity=0;
  setTimeout(()=>{
    chkI=(chkI+1)%CHK_TEXT.length;
    const k=document.getElementById('chkK'),v=document.getElementById('chkV');
    if(k)k.textContent=CHK_TEXT[chkI][0];
    if(v)v.textContent=CHK_TEXT[chkI][1];
    el.style.opacity=1;
  },400);
},3600);

/* ---------- 主绘制管线：环外先画，环最后画 ---------- */
function drawStage(dt){
  if(!W||!R)return;
  updateBeat(dt);updateCam(dt);updateOuter(dt);
  env=Math.min(1.8,env+liveEnv);liveEnv*=Math.exp(-dt*1.6);
  for(let q=0;q<8;q++)triFlash[q]*=Math.exp(-dt*2.4);
  if(rnd()<dt*V.cometTrickle)makeComet();
  webRot+=dt*(0.03+env*0.12)*V.webSpin;
  updateRing(dt);
  for(let k=0;k<3;k++)layerEnv[k]*=Math.exp(-dt*2.2);

  S.setTransform(DPR,0,0,DPR,0,0);
  S.globalCompositeOperation='source-over';S.globalAlpha=1;
  S.fillStyle=COL.bg;S.fillRect(0,0,W,H);

  const G=glowC.x;
  G.setTransform(1,0,0,1,0,0);G.clearRect(0,0,glowC.width,glowC.height);
  camT(G,1/GS);G.globalCompositeOperation='lighter';

  camTk(S,DPR,1-0.1*V.parallax);
  S.save();S.translate(cx,cy);S.rotate(webRot);
  const ws=2*R+4;
  S.drawImage(webBase,-R-2,-R-2,ws,ws);
  S.globalCompositeOperation='lighter';
  webLayers.forEach((c,k)=>{
    S.globalAlpha=Math.min(1,V.webPulseBase+V.webPulseAmp*layerEnv[k]);
    S.drawImage(c,-R-2,-R-2,ws,ws);
  });
  S.globalAlpha=1;

  const tx=trailC.x,surge=0.5+2.5*env;
  while(runners.length<V.runnerCount){const r=newRunner(true);if(!r)break;runners.push(r)}
  if(runners.length>V.runnerCount)runners.length=Math.max(0,Math.round(V.runnerCount));
  tx.globalCompositeOperation='destination-out';
  tx.fillStyle='rgba(0,0,0,'+(0.05+env*0.05)+')';tx.fillRect(0,0,ws,ws);
  tx.globalCompositeOperation='source-over';
  tx.save();tx.translate(R+2,R+2);tx.lineCap='round';
  for(let i=0;i<runners.length;i++){
    const r=runners[i];if(!r)continue;
    r.t+=dt*V.runnerSpeed*(r.mode===1?r.sp*surge:r.mode===2?r.sp+1.3*r.t*r.t:r.sp);
    if(r.t>=1){runners[i]=newRunner(false);continue}
    const p=qpt(r.cv,r.t);
    tx.strokeStyle=r.b?'rgba(240,166,198,'+Math.min(1,0.9*V.runnerBright)+')':'rgba(250,251,255,'+Math.min(1,0.75*V.runnerBright)+')';
    tx.lineWidth=(r.b?1.3:0.9)*V.runnerWidth;
    tx.beginPath();tx.moveTo(r.px,r.py);tx.lineTo(p.x,p.y);tx.stroke();
    r.px=p.x;r.py=p.y;
  }
  tx.restore();
  S.drawImage(trailC,-R-2,-R-2,ws,ws);
  S.restore();

  camT(S,DPR);
  if(V.ringShadow>0){
    const sg=S.createRadialGradient(cx,cy,Math.max(1,R-110),cx,cy,R);
    sg.addColorStop(0,'rgba(4,5,6,0)');
    sg.addColorStop(1,'rgba(4,5,6,'+Math.min(1,0.8*V.ringShadow)+')');
    S.globalCompositeOperation='source-over';S.globalAlpha=1;S.fillStyle=sg;
    S.beginPath();S.arc(cx,cy,R,0,TAU);S.arc(cx,cy,Math.max(1,R-110),0,TAU,true);S.fill('evenodd');
  }

  S.save();S.translate(cx,cy);S.globalCompositeOperation='lighter';S.lineCap='round';
  G.save();G.translate(cx,cy);
  for(let i=comets.length-1;i>=0;i--){
    const c=comets[i];c.life+=dt;
    const p=easeIO(Math.min(1,c.life/c.dur));
    const head=Math.min(1,p*(1+c.win)),tail=Math.max(0,p*(1+c.win)-c.win);
    const fade=c.life>c.dur?Math.max(0,1-(c.life-c.dur)/0.25):1;
    if(fade<=0){comets.splice(i,1);continue}
    const cr=V.cometFollow?ringRot-c.rot0:0;
    if(head>=1&&!c.hit){
      c.hit=true;
      const pe=cpt(c.lines[c.lines.length>>1],1);
      flashCell(Math.atan2(pe.y,pe.x)+cr);
    }
    S.save();S.rotate(cr);G.save();G.rotate(cr);
    const col=c.tint?'200,190,250':'255,255,255';
    S.strokeStyle='rgba('+col+','+Math.min(1,0.5*fade*V.cometBright)+')';S.lineWidth=1;
    paintComet(S,c,tail,head,18);
    const hs=head-(head-tail)*0.35;
    S.strokeStyle='rgba('+col+','+Math.min(1,fade*V.cometBright)+')';S.lineWidth=1.7;
    paintComet(S,c,hs,head,8);
    if(c.glow&&V.cometGlow>0){
      G.strokeStyle='rgba('+col+','+Math.min(1,0.5*fade*V.cometGlow)+')';
      G.lineWidth=2.8;paintComet(G,c,hs,head,6);
    }
    G.restore();S.restore();
  }
  G.restore();S.restore();

  S.globalCompositeOperation='lighter';
  S.drawImage(laneC,0,0,W,H);
  const F=farC.x;
  F.setTransform(1,0,0,1,0,0);F.globalAlpha=1;
  F.globalCompositeOperation='source-over';F.clearRect(0,0,farC.width,farC.height);
  camT(F,FS);F.globalCompositeOperation='lighter';
  paintOuterFar(F);
  S.save();S.setTransform(DPR,0,0,DPR,0,0);S.globalCompositeOperation='lighter';
  if('filter' in S&&V.depthBlur>0)S.filter='blur('+V.depthBlur+'px)';
  S.globalAlpha=Math.min(1,V.depthDim);S.drawImage(farC,0,0,W,H);
  S.restore();

  if(V.atmos>0){
    const ag=S.createRadialGradient(cx,cy,RO,cx,cy,RO+(RMAX-RO)*0.7);
    ag.addColorStop(0,'rgba(95,200,216,'+Math.min(1,0.085*V.atmos)+')');
    ag.addColorStop(0.4,'rgba(47,122,142,'+Math.min(1,0.034*V.atmos)+')');
    ag.addColorStop(1,'rgba(0,0,0,0)');
    S.globalAlpha=1;S.fillStyle=ag;
    S.beginPath();S.arc(cx,cy,RMAX,0,TAU);S.arc(cx,cy,RO,0,TAU,true);S.fill('evenodd');
  }
  paintOuterNear();
  paintLiveRays(dt);
  paintRing(dt);

  S.setTransform(DPR,0,0,DPR,0,0);
  S.globalCompositeOperation='lighter';
  if('filter' in S)S.filter='blur(6px)';
  S.globalAlpha=Math.min(1,0.9*V.glow);
  S.drawImage(glowC,0,0,glowC.width*GS,glowC.height*GS);
  if('filter' in S)S.filter='none';
  S.globalAlpha=1;S.globalCompositeOperation='source-over';

  paintBokeh(dt);
  if(V.vignette>0){
    S.setTransform(DPR,0,0,DPR,0,0);
    const vg=S.createRadialGradient(W*0.45,H*0.5,Math.min(W,H)*0.35,W*0.45,H*0.5,Math.hypot(W,H)*0.62);
    vg.addColorStop(0,'rgba(0,0,0,0)');
    vg.addColorStop(1,'rgba(0,0,0,'+Math.min(1,0.75*V.vignette)+')');
    S.fillStyle=vg;S.fillRect(0,0,W,H);
  }
  paintCallout();
}

/* =========================================================
   v2 / i18n —— 双语层
   默认英文（欧美站），六宫名在世界两种语言下均保留中文。
   译文复用 D 盘既有项目 liuren-en.js 的同一口径；无外链。
   ========================================================= */
