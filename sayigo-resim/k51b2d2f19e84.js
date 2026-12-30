/* =====================================================================================
   SAYIGO · AJAN 6 KATMANI · tarama_zb6.js (25 Aralık 2026)
   Ocak, 1. ve 2. sınıf, kalan KÜÇÜK DÜZELTMELER (ilk 4 tur; 5. tur finaline dokunulmaz).
   Sayfaya tarama_zb1 … zb5'ten SONRA yüklenir; onları değiştirmez, gerekirse üstüne sarar.
   Her oyunda: hata sahnede kendini gösterir (madde 4), başarı sahnede görülür (madde 11),
   sahne canlıdır (madde 8), küçük ekranda sığar (madde 15), nesneler tanınır (madde 19).
   Kurallar: tek IIFE, tek global ad window.zb6Oyun, hata olursa eski oyun aynen çalışır.
   Yöntem (Ajan 4 ile aynı): oyunun motoru çalışınca tanımı (window._kSpec) bir kez yerinde sarılır;
   her sarmalayıcı yalnız Ocak + ilgili sınıf + ilgili oyun + ilk 4 turda devreye girer.
   Gün sırası: katman yüklenmeden önceki gün → oyun eşlemesi sabitlenir (setFor, gameForDate).
   ===================================================================================== */
;(function(){
"use strict";
if(window.zb6Oyun)return;
const Z=window.zb6Oyun={surum:"25.12-1",hata:[],kapali:{},ham:0};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("zb6 "+yer,e)}catch(_){}};
try{
if(typeof ENGINES==="undefined"||typeof sbEngine!=="function")throw new Error("çekirdek bulunamadı");

// =====================================================================================
// ORTAK YARDIMCILAR
// =====================================================================================
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const yum=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
const ses=k=>{try{sfx[k]()}catch(e){}};
const simdi=()=>performance.now();
const IM=k=>{const im=window.SPR&&SPR.IM&&SPR.IM[k];return im&&im.complete&&im.naturalWidth?im:null};
const olcYaz=(k,w)=>{try{if(window._OR&&!window._ORx)window._OR.push([k,Math.round(w)])}catch(e){}};
// resim: (cx, taban gy) üstüne w genişliğinde; o.flip yatay çevirir, o.al saydamlık, o.rot döndürme (taban ortası çevresinde)
function img(x,k,cx,gy,w,o){const im=IM(k);if(!im)return false;o=o||{};olcYaz(k,w);
  const h=w*im.naturalHeight/im.naturalWidth;x.save();x.translate(cx,gy);if(o.rot)x.rotate(o.rot);if(o.flip)x.scale(-1,1);if(o.al!=null)x.globalAlpha*=o.al;x.drawImage(im,-w/2,-h,w,h);x.restore();return true}
function golge(x,cx,gy,w,al){x.save();x.fillStyle="rgba(30,40,60,"+(al||.2)+")";x.beginPath();x.ellipse(cx,gy,w*.38,Math.max(2.5,w*.07),0,0,TAU);x.fill();x.restore()}
function yazi(x,t,px,py,size,col,ag){x.font=(ag||800)+" "+size+"px Nunito, sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillStyle=col||"#2b2a33";x.fillText(t,px,py)}
function satirla(x,t,maxW){const ws=String(t).split(" "),L=[""];ws.forEach(w=>{const s=L[L.length-1];if(s&&x.measureText(s+" "+w).width>maxW)L.push(w);else L[L.length-1]=s?s+" "+w:w});return L}
// konuşma balonu: konuşanın tepe noktası (px,py); balon üstte durur, kuyruğu konuşana bakar. o.alt: balon altta
function balon(x,W,px,py,t,o){if(window._ipSus&&_ipSus())return;o=o||{};x.save();x.font="800 13px Nunito, sans-serif";const maxW=Math.min(o.maxW||W-12,W-12),L=satirla(x,t,maxW-22);
  const bw=Math.max.apply(null,L.map(s=>x.measureText(s).width))+22,bh=L.length*17+10;const bx=clamp(px-bw/2,6,W-6-bw),y0=o.alt?py+9:py-bh-9;
  x.fillStyle="#fff";x.strokeStyle="#d8cff5";x.lineWidth=1.5;x.beginPath();x.roundRect(bx,y0,bw,bh,11);x.fill();x.stroke();
  const ax=clamp(px,bx+12,bx+bw-12);x.beginPath();if(o.alt){x.moveTo(ax-6,y0+1);x.lineTo(ax,y0-8);x.lineTo(ax+6,y0+1)}else{x.moveTo(ax-6,y0+bh-1);x.lineTo(ax,y0+bh+8);x.lineTo(ax+6,y0+bh-1)}x.closePath();x.fillStyle="#fff";x.fill();
  x.fillStyle="#2b2a33";x.textAlign="center";x.textBaseline="middle";L.forEach((s,i)=>x.fillText(s,bx+bw/2,y0+14+i*17));x.restore()}
// yandan kuyruklu balon (Okti şeridi): sol kenarı bx0, dikey ortası cy
function balonYan(x,W,bx0,cy,t,maxW){if(window._ipSus&&_ipSus())return;x.save();x.font="800 13px Nunito, sans-serif";const L=satirla(x,t,maxW-24).slice(0,3),bw=Math.min(maxW,Math.max.apply(null,L.map(s=>x.measureText(s).width))+24),bh=L.length*17+11,bx=Math.min(W-8-bw,bx0),y0=cy-bh/2;
  x.fillStyle="#fff";x.strokeStyle="#d8cff5";x.lineWidth=1.5;x.beginPath();x.roundRect(bx,y0,bw,bh,12);x.fill();x.stroke();x.beginPath();x.moveTo(bx+1,cy-6);x.lineTo(bx-9,cy+4);x.lineTo(bx+1,cy+5);x.closePath();x.fillStyle="#fff";x.fill();
  x.fillStyle="#2b2a33";x.textAlign="center";x.textBaseline="middle";L.forEach((s,i)=>x.fillText(s,bx+bw/2,y0+14+i*17));x.restore()}
// Okti: ayak tabanı (cx,gy), genişlik w
function oktiCiz(x,cx,gy,w,mood,flip,rot){olcYaz("okti",w);
  if(!window.oktiCanvas)return;if(rot){x.save();x.translate(cx,gy);x.rotate(rot);oktiCanvas(x,0,-w*.5,w,mood||"happy",!!flip,[]);x.restore()}else oktiCanvas(x,cx,gy-w*.5,w,mood||"happy",!!flip,[])}
// kumlu deniz tabanı şeridi (2. sınıftaki şeritle aynı görünüş): y'den başlar, h yüksekliğinde
function kumSerit(x,W,y,h){x.save();const g=x.createLinearGradient(0,y,0,y+h);g.addColorStop(0,"#f1dca8");g.addColorStop(1,"#d9b97a");x.fillStyle=g;x.fillRect(0,y,W,h);
  x.fillStyle="#f6e6bd";x.beginPath();x.moveTo(0,y+6);for(let px=0;px<=W;px+=48)x.quadraticCurveTo(px+24,y-1,px+48,y+6);x.lineTo(W,y);x.lineTo(0,y);x.closePath();x.fill();
  x.fillStyle="rgba(150,110,60,.28)";[[.62,.74,4],[.66,.8,3],[.86,.6,3.5],[.3,.86,3],[.93,.88,2.5]].forEach(([u,v,r])=>{x.beginPath();x.ellipse(u*W,y+v*h,r*1.6,r,0,0,TAU);x.fill()});x.restore()}
// kum şeridi + Okti + sözü (1. sınıf oyunlarında; üst katmandaki küçük Okti gizlenir)
function oktiSerit(x,W,y,h,soz,o){o=o||{};kumSerit(x,W,y,h);const w=o.w||76,cx=o.cx||50,gy=y+h-8,hop=o.hop?-Math.abs(Math.sin(o.hop/115))*7:0;
  golge(x,cx,gy,w,.2);oktiCiz(x,cx,gy+hop,w,o.mood||"happy");if(soz)balonYan(x,W,cx+w*.5+12,y+h*.5,soz,W-cx-w*.5-24)}
// boyalı kopya: resmin doygun pikselleri verilen tona çevrilir (yeni canlı katmanı bunu rengine göre desenli balığa çevirir)
const BOYA={};
function boyali(k,ton){const key=k+"|"+ton;if(BOYA[key])return BOYA[key];const im=IM(k);if(!im)return null;
  try{const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext("2d");x.drawImage(im,0,0);const D=x.getImageData(0,0,c.width,c.height),d=D.data,h=ton/360;
    const f=(p,q,t)=>{if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};
    for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;if(mx===mn)continue;const dd=mx-mn,sa=l>.5?dd/(2-mx-mn):dd/(mx+mn);if(sa<.12)continue;
      const q=l<.5?l*(1+sa):l+sa-l*sa,pp=2*l-q;d[i]=Math.round(f(pp,q,h+1/3)*255);d[i+1]=Math.round(f(pp,q,h)*255);d[i+2]=Math.round(f(pp,q,h-1/3)*255)}
    x.putImageData(D,0,0);return BOYA[key]=c}catch(e){return null}}
// renk tonları: yeni canlı katmanının sınıflarına oturur (kırmızı, turuncu, sarı, yeşil, turkuaz, mavi, mor, pembe)
const TON={kirmizi:0,turuncu:28,sari:56,yesil:120,turkuaz:180,mavi:220,mor:275,pembe:315};
// balık: merkez (cx,cy), kutu genişliği w (balığın görünen boyu ≈ 0,9w × 0,55w); o.sag sağa bakar, o.al saydamlık, o.rot döndürme
function balikCiz(x,ton,cx,cy,w,o){o=o||{};const c=boyali("hr_fish",ton)||IM("hr_fish");if(!c)return false;olcYaz("hr_fish",w);
  x.save();x.translate(cx,cy);if(o.rot)x.rotate(o.rot);if(o.sag)x.scale(-1,1);if(o.al!=null)x.globalAlpha*=o.al;x.drawImage(c,-w/2,-w/2,w,w);x.restore();return true}
// orta balon: (cx,cy) merkezli kutu, kuyruğu konuşanın (px,py) noktasına uzanır
function balonOrta(x,cx,cy,t,px,py,maxW){if(window._ipSus&&_ipSus())return;x.save();x.font="800 13px Nunito, sans-serif";const L=satirla(x,t,(maxW||200)-22),bw=Math.max.apply(null,L.map(s=>x.measureText(s).width))+22,bh=L.length*17+10,bx=cx-bw/2,y0=cy-bh/2;
  const dx=px-cx,dy=py-cy,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,kx=clamp(cx+dx*.3,bx+10,bx+bw-10),ky=clamp(cy+dy*.3,y0+6,y0+bh-6);
  x.fillStyle="#fff";x.strokeStyle="#d8cff5";x.lineWidth=1.5;x.beginPath();x.moveTo(kx+nx*7,ky+ny*7);x.lineTo(px,py);x.lineTo(kx-nx*7,ky-ny*7);x.closePath();x.fill();x.stroke();
  x.beginPath();x.roundRect(bx,y0,bw,bh,11);x.fill();x.stroke();x.beginPath();x.moveTo(kx+nx*6,ky+ny*6);x.lineTo(cx+dx*.6,cy+dy*.6);x.lineTo(kx-nx*6,ky-ny*6);x.closePath();x.fill();
  x.fillStyle="#2b2a33";x.textAlign="center";x.textBaseline="middle";L.forEach((s,i)=>x.fillText(s,bx+bw/2,y0+14+i*17));x.restore()}
function secHalka(x,b,col){x.save();x.strokeStyle=col||"#ffd85c";x.lineWidth=3.5;x.beginPath();x.roundRect(b.x-3,b.y-3,b.w+6,b.h+6,10);x.stroke();x.restore()}
function kabarcik(x,cx,cy,r,al){x.save();x.globalAlpha*=al==null?1:al;x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=1.5;x.fillStyle="rgba(255,255,255,.25)";x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();x.stroke();x.restore()}
const vur=(p,b,pay)=>{pay=pay||0;return p.x>=b.x-pay&&p.x<=b.x+b.w+pay&&p.y>=b.y-pay&&p.y<=b.y+b.h+pay};

// =====================================================================================
// GÜN SIRASI: takvim dizilişi bu katmanın etkisi olmadan hesaplanır ve sabitlenir (Ajan 3'teki yöntem).
// Z.ham > 0 iken (setFor'un ilk çağrısı ve her gameForDate çağrısı) bu katman tur verisine ve önbelleğe karışmaz.
// =====================================================================================
const SIRA={};
if(typeof setFor==="function"){const _sf=setFor;setFor=function(m,g){const key=m+"|"+g;let L;
  if(!SIRA[key]){Z.ham++;try{L=_sf.apply(this,arguments)}finally{Z.ham--}try{SIRA[key]=L.map(z=>z.id)}catch(e){}return L}
  L=_sf.apply(this,arguments);try{const S0=SIRA[key];if(Array.isArray(L)&&L.length===S0.length&&L.some((z,i)=>z.id!==S0[i])){const mp={};L.forEach(z=>{mp[z.id]=z});if(S0.every(id=>mp[id]))L=S0.map(id=>mp[id])}}catch(e){}return L}}
if(typeof gameForDate==="function"){const _gf=gameForDate;gameForDate=function(){Z.ham++;try{return _gf.apply(this,arguments)}finally{Z.ham--}}}
Z.SIRA=SIRA;

// =====================================================================================
// HIZ · oyunun açılış süresi (ana oturumun bulgusu, 25 Aralık)
// startPlay tek bir dailyFacts2 çağrısı yapar; ama sade-final (12 başka gün) ve cümle çeşitleme (ayın öbür günleri)
// sarmalayıcıları aynı günün turlarını 11–13 kez yeniden üretir (halat2: 338 dailyFacts, 15.548 üreteç çağrısı, ≈2 sn).
// Çözüm: en dıştaki dailyFacts2 çağrısı sürerken dailyFacts(sınıf, gün, oyun) sonucu bir kez üretilir; sonraki isteklere
// derin kopyası verilir. Rastgele sayı üreteci de aynı durumda kopyalanır (tohum + çekiliş sayısı; ilk kullanımda ilerletilir),
// bu yüzden sonuç önbelleksiz hâliyle birebir aynıdır. Yalnız Ocak, 1. ve 2. sınıf. Z.hizKapali=true ile kapanır.
// =====================================================================================
Z.hiz={uret:0,vur:0};
if(typeof rng==="function"&&typeof dailyFacts==="function"&&typeof dailyFacts2==="function"){
  let HB=null;                       // etkin önbellek (yalnız en dıştaki dailyFacts2 çağrısı boyunca)
  const _rng=rng;
  rng=function(seed){const r0=_rng.apply(this,arguments);if(!HB)return r0;let n=0;const r=function(){n++;return r0()};r._zb6r={seed,n:()=>n};return r};
  const rKopya=r=>{const m=r._zb6r,seed=m.seed,n0=m.n();let g=null,ek=0;const k=function(){if(!g){g=_rng(seed);for(let i=0;i<n0;i++)g()}ek++;return g()};k._zb6r={seed,n:()=>n0+ek};return k};
  const kopya=(v,gor)=>{if(typeof v==="function"){if(!v._zb6r)return v;if(gor.has(v))return gor.get(v);const k=rKopya(v);gor.set(v,k);return k}
    if(v===null||typeof v!=="object")return v;if(gor.has(v))return gor.get(v);
    if(Array.isArray(v)){const a=new Array(v.length);gor.set(v,a);for(let i=0;i<v.length;i++)a[i]=kopya(v[i],gor);return a}
    if(v instanceof Set){const s=new Set();gor.set(v,s);v.forEach(z=>s.add(kopya(z,gor)));return s}
    if(v instanceof Map){const m=new Map();gor.set(v,m);v.forEach((z,k)=>m.set(k,kopya(z,gor)));return m}
    const pr=Object.getPrototypeOf(v);if(pr!==Object.prototype&&pr!==null)return v;
    const o={};gor.set(v,o);for(const k in v)if(Object.prototype.hasOwnProperty.call(v,k))o[k]=kopya(v[k],gor);return o};
  // HIZ 2 · tek cümleli pahalı oyunlar: temel üreteç, bir turun soru cümlesi öncekilerle aynıysa o turu 8 kez yeniden üretip atıyor
  // (cümle hep aynı olduğu için her gün 5 yerine ≈46 üretim). Üretim sırasında soru cümlesinin başına görünmez bir iz konur
  // (içeriğin özeti): aynı cümle artık yalnız birebir aynı turda çakışır, boşuna üretim kalkar. İz, veri dışarı çıkmadan silinir.
  // Bu oyunların turları aynı üreteçten gelir ama eskisinden farklı örneklerdir. Gün sırası hesabında (Z.ham) devreye girmez.
  const HIZ_TEK=["halat2","halat1","aile2","aile1","scub2"],IZ0="\u200b",IZ1="\u200c",IZRE=/[\u200b\u200c]/g;
  const izli=q=>q.indexOf(IZ0)>=0||q.indexOf(IZ1)>=0;
  const izYap=f=>{let s;try{s=JSON.stringify(f,(k,v)=>typeof v==="function"||k==="q"?undefined:v)}catch(e){s=JSON.stringify(f.a)+"|"+(f.ansTxt||"")}let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;let z="";for(let b=0;b<28;b++)z+=(h>>>b)&1?IZ1:IZ0;return z};
  const izSil=f=>{if(f&&typeof f.q==="string"&&izli(f.q))f.q=f.q.replace(IZRE,"")};
  const izSar=A=>A.map(fn=>typeof fn!=="function"?fn:function(){const f=fn.apply(this,arguments);try{if(HB&&!Z.ham&&f&&typeof f.q==="string"&&!izli(f.q))f.q=izYap(f)+f.q}catch(e){}return f});
  HIZ_TEK.forEach(id=>{try{if(Array.isArray(GFACT[id]))GFACT[id]=izSar(GFACT[id])}catch(e){zbErr("iz "+id,e)}
    try{if(typeof GFACT_E!=="undefined"&&GFACT_E&&Array.isArray(GFACT_E[id]))GFACT_E[id]=izSar(GFACT_E[id])}catch(e){}
    try{if(typeof GFACT_G1!=="undefined"&&GFACT_G1&&Array.isArray(GFACT_G1[id]))GFACT_G1[id]=izSar(GFACT_G1[id])}catch(e){}});
  const _df=dailyFacts;
  dailyFacts=function(g,ds,id){if(!HB||Z.ham)return _df.apply(this,arguments);
    const key=(typeof g)+g+"|"+ds+"|"+id+(window.zb3Oyun&&window.zb3Oyun.ham?"|h3":""),e=HB.get(key);
    if(e){Z.hiz.vur++;try{if(e.cur!==undefined)CURDATE=e.cur}catch(_){}return kopya(e.F,new Map())}
    const F=_df.apply(this,arguments);Z.hiz.uret++;
    try{if(HIZ_TEK.includes(id)&&Array.isArray(F))F.forEach(f=>{izSil(f);if(f&&f.alt)izSil(f.alt)})}catch(er){zbErr("iz sil",er)}
    try{let cur;try{cur=CURDATE}catch(_){}HB.set(key,{F:kopya(F,new Map()),cur})}catch(er){zbErr("hız kopya",er)}
    return F};
  const _d2=dailyFacts2;
  dailyFacts2=function(g,ds,id){if(HB||Z.hizKapali||Z.ham||String(ds).slice(5,7)!=="01"||!(+g===1||+g===2))return _d2.apply(this,arguments);
    HB=new Map();try{return _d2.apply(this,arguments)}finally{HB=null}};
}

// =====================================================================================
// YAMA ALTYAPISI
// =====================================================================================
const YAMA={};                       // id → {s:[sınıflar], kur(sp,id), H: tuval yüksekliği, ovg: 1. sınıf üst katman Okti'si gizlenir}
const ocakMi=()=>{try{return typeof game!=="undefined"&&!!game&&String(game.date).slice(5,7)==="01"}catch(e){return false}};
const benimMi=id=>{try{const y=YAMA[id];return !!y&&!Z.kapali[id]&&ocakMi()&&y.s.includes(+store.grade)&&!!game.g&&game.g.id===id}catch(e){return false}};
// etkin: benim oyunum + ilk 4 tur + sözel/resimli final değil
function acik(id){try{if(!benimMi(id)||game.i>3)return false;const f=game.facts[game.i];return !!f&&!f._sozel&&!f._zb2fin&&!f.fin}catch(e){return false}}
Z.acik=acik;
// sp[ad] işlevini sarar: etkin değilken ya da hata olursa eskisi çalışır. yeni(eski, ...argümanlar), this = spec
function sar(sp,id,ad,yeni){const eski=sp[ad];sp[ad]=function(){if(!acik(id))return eski?eski.apply(this,arguments):undefined;
  try{return yeni.apply(this,[eski].concat(Array.prototype.slice.call(arguments)))}catch(e){if(!Z.kapali[id]){Z.kapali[id]=1;zbErr(ad+" "+id,e)}return eski?eski.apply(this,arguments):undefined}}}

const VERI={};
// yanlış gösterisi kilit açılınca biter (kilit yoksa 6 sn sonra)
const zbBit=(B,now,ms)=>{if(ms&&now-B.t0>ms)return true;let k=false;try{k=!!game.kilit}catch(e){}if(k){B.k=1;return false}return !!B.k||now-B.t0>6000};
// güne ve oyuna bağlı rastgele sayı (birbirine bağlı turlar için), karıştırma, ek
function zbRas(id){let h=2166136261;for(const c of String(game.date)+id)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return()=>{h=(h+0x6D2B79F5)|0;let q=Math.imul(h^h>>>15,1|h);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296}}
const zbRi=(r,a,b)=>a+Math.floor(r()*(b-a+1)),zbKar=(r,L)=>{L=L.slice();for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
const zbDen=n=>n+"'"+(n===10||n===30?"dan":n===20||n===50?"den":n===40||n===60||n===90?"tan":({1:"den",2:"den",3:"ten",4:"ten",5:"ten",6:"dan",7:"den",8:"den",9:"dan"})[n%10]||"den");
const zbTur=(F,L)=>{for(let i=0;i<4;i++)if(!F[i]||F[i]._sozel||F[i].fin||F[i]._zb2fin)return;L.forEach((o,i)=>{F[i]=Object.assign({},F[i],o)})};

// =====================================================================================
// 1) BÜYÜK BALIK KÜÇÜĞÜ YER (bbal2, bbal1)
//    10: balık, üstündeki sayı kadar büyür (sayı büyüdükçe balık büyür; yakın sayılarda boy da yakın kalır, sayıya bakmak gerekir).
//    13/11: doğruda oklar boyunca büyük balık küçüğü yer (en küçükten başlayarak); en büyük balık kalır.
//    4: yanlışta kırmızı ok ve yazı yerine küçük balık okun gösterdiği büyük balığa saldırır, yiyemez, geri döner ve nedenini söyler.
//    15: oyun alanı 344 birim + 92 birimlik Okti şeridi; tam genişlikte çizilir, Tamam ilk ekranda.
//    19: 1. sınıfta elle çizilmiş oval balıklar yerine kütüphane balığı; Okti büyük ve kumda.
// =====================================================================================
const BB_TON=[TON.turuncu,TON.mavi,TON.mor,TON.turkuaz,TON.kirmizi],BB_PH=344,BB_NOTR=62,BB_YE=720,BB_PH2=318;
function bbYer(n,i,g2){if(g2)return n===3?[[190,74],[290,188],[90,188]][i]:n===4?[[280,74],[280,188],[100,188],[100,74]][i]:[[66,74],[190,74],[314,74],[128,188],[252,188]][i];if(n===3)return [[190,68],[290,196],[90,196]][i];if(n===4)return [[280,68],[280,196],[100,196],[100,68]][i];const a=-Math.PI/2+i*TAU/n;return [190+Math.cos(a)*130,132+Math.sin(a)*72]}
function bbOk(x,A,B,col,kal){const dx=B.cx-A.cx,dy=B.cy-A.cy,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,kes=P=>1/Math.sqrt(ux*ux/(P.rx*P.rx)+uy*uy/(P.ry*P.ry));
  const s={x:A.cx+ux*(kes(A)+3),y:A.cy+uy*(kes(A)+3)},e={x:B.cx-ux*(kes(B)+5),y:B.cy-uy*(kes(B)+5)},hl=15,hw=9.5,bx=e.x-ux*hl,by=e.y-uy*hl,px=-uy,py=ux;kal=kal||5.5;
  x.save();x.lineCap="round";x.beginPath();x.moveTo(s.x,s.y);x.lineTo(bx,by);x.strokeStyle="rgba(10,25,50,.75)";x.lineWidth=kal+4.5;x.stroke();x.beginPath();x.moveTo(s.x,s.y);x.lineTo(bx,by);x.strokeStyle=col;x.lineWidth=kal;x.stroke();
  const uc=()=>{x.beginPath();x.moveTo(e.x,e.y);x.lineTo(bx+px*hw,by+py*hw);x.lineTo(bx-px*hw,by-py*hw);x.closePath()};uc();x.strokeStyle="rgba(10,25,50,.75)";x.lineWidth=4;x.lineJoin="round";x.stroke();uc();x.fillStyle=col;x.fill();x.restore()}
function bbKur(sp,id){
  const g1=id==="bbal1",PH=g1?BB_PH:BB_PH2,LO=g1?1:10,HI=g1?20:99;
  sar(sp,id,"node",function(eski,f,A,i){const P=bbYer(f.n,i,!g1);return{x:P[0]-52,y:P[1]-44,w:104,h:90,cx:P[0],cy:P[1],rx:50,ry:42}});
  sar(sp,id,"tray",function(eski,f,A,i){const n=f.n,w=Math.min(84,(A.W-16-(n-1)*8)/n),gx=(A.W-n*w-(n-1)*8)/2;return{x:gx+i*(w+8),y:PH-(g1?60:55),w,h:g1?52:49}});
  sar(sp,id,"init",function(eski,f,S,A){const r=eski.call(this,f,S,A);S.zbBad=null;S.zbOk=0;S.zbW=null;S.zbHap=null;S.zbIs={};S.badE=null;try{f.celebMs=Math.max(f.celebMs||0,(f.n-1)*BB_YE+1400)}catch(e){}return r});
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f,W=A.W,now=simdi(),n=f.n,N=[];for(let k=0;k<n;k++)N.push(this.node(f,A,k));
    const val=k=>S.at[k]!=null?f.cards[S.at[k]].v:null,duz=f.cards.every(c=>String(c.v)===String(c.t)),imza=JSON.stringify(S.at)+"#"+S.sel;
    if(S.badE!=null){const e=f.edges[S.badE];S.zbBad=e?{a:e[0],b:e[1],imza,t0:now}:null;S.badE=null;S.msg=null}
    if(S.zbBad&&(imza!==S.zbBad.imza||(!g1&&zbBit(S.zbBad,now,3600))))S.zbBad=null;   // işaret kısa sürede silinir
    if(S.locked&&!S.zbOk)S.zbOk=now;
    if(!S.zbW)S.zbW=N.map(()=>BB_NOTR);
    for(let k=0;k<n;k++){const v=val(k),hedef=v==null||(!duz&&!S.locked)||(!g1&&!S.locked&&!S.zbBad)?BB_NOTR:46+46*clamp((v-LO)/(HI-LO),0,1);S.zbW[k]+=(hedef-S.zbW[k])*.16}
    // her balığın o anki yeri, boyu, yönü
    const D=N.map((b,k)=>({x:b.cx,y:b.cy-12+Math.sin(now/520+k*1.7)*2.2,w:S.zbW[k],sag:b.cx<W/2-4||(Math.abs(b.cx-W/2)<=4),var:true,ek:1,sal:0}));
    D.forEach((d,k)=>{d.x+=Math.sin(now/900+k*2.3)*2});
    let bitti=false,ozet="";
    if(S.locked){const R=[...Array(n).keys()].sort((a,b)=>val(b)-val(a)),t=now-S.zbOk;
      for(let j=0;j<n-1;j++){const yiyen=R[n-2-j],av=R[n-1-j],u=(t-j*BB_YE)/BB_YE;if(u<0)break;
        if(u>=.45){D[av].var=false;D[yiyen].ek+=j===n-2?.14:.08;if(!S.zbIs[j]){S.zbIs[j]=1;S.zbHap={x:N[av].cx,y:N[av].cy-12,t0:now};ses("pop")}}
        if(u<1){const p=u<.45?yum(u/.45):1-yum((u-.45)/.55),vx=N[av].cx-N[yiyen].cx,vy=N[av].cy-N[yiyen].cy;D[yiyen].x=N[yiyen].cx+vx*.8*p;D[yiyen].y=N[yiyen].cy-12+vy*.8*p;if(Math.abs(vx)>4)D[yiyen].sag=vx>0;if(u<.45)D[av].sal=Math.sin(now/38)*2.5}}
      bitti=t>(n-1)*BB_YE;if(bitti){const k=R[0];D[k].y-=Math.abs(Math.sin((t-(n-1)*BB_YE)/170))*7}
      ozet=duz?"Büyükten küçüğe: "+R.map(k=>f.cards[S.at[k]].t).join(", "):(f.ansTxt||"")}
    let soz=null;
    if(S.zbBad){const B=S.zbBad,d=now-B.t0,a=B.a,b=B.b,vx=N[b].cx-N[a].cx,vy=N[b].cy-N[a].cy,p=d<420?yum(d/420):d<760?1:d<1150?1-yum((d-760)/390):0;
      D[a].x=N[a].cx+vx*.42*p;D[a].y=N[a].cy-12+vy*.42*p;if(Math.abs(vx)>4)D[a].sag=vx>0;if(d>=420&&d<760)D[a].sal=Math.sin(now/32)*3;
      if(d>300&&d<900)D[b].ek=1+.16*Math.sin((d-300)/600*Math.PI);if(!B.s1&&d>420){B.s1=1;ses("pop")}
      if(d>420&&d<4400)soz={k:a,m:"Bu balık benden büyük!"}}
    // oklar
    f.edges.forEach(([a,b])=>{if(!D[a].var||!D[b].var)return;const kotu=S.zbBad&&S.zbBad.a===a&&S.zbBad.b===b,p=.5+.5*Math.sin(now/150);
      bbOk(x,N[a],N[b],kotu?"rgba(255,"+Math.round(150+60*p)+",40,1)":S.locked?"#5ee0a4":"#ffe27a",kotu?5.5+2*p:5.5)});
    // balıklar
    for(let k=0;k<n;k++){const d=D[k];if(!d.var)continue;balikCiz(x,BB_TON[k%5],d.x+d.sal,d.y,d.w*d.ek,{sag:d.sag,al:val(k)==null?.82:1})}
    if(S.zbHap){const h=now-S.zbHap.t0;if(h>640)S.zbHap=null;else{const u=h/640;for(let q=0;q<5;q++){const an=q*TAU/5+.4;kabarcik(x,S.zbHap.x+Math.cos(an)*(10+26*u),S.zbHap.y+Math.sin(an)*(8+20*u)-10*u,3+2*(q%2),1-u)}
        x.save();x.globalAlpha=1-u*u*u;x.font="900 18px Nunito, sans-serif";x.textAlign="center";x.textBaseline="middle";x.lineWidth=4;x.lineJoin="round";x.strokeStyle="rgba(15,45,90,.85)";x.strokeText("Hap!",S.zbHap.x,S.zbHap.y-6-12*u);x.fillStyle="#fff";x.fillText("Hap!",S.zbHap.x,S.zbHap.y-6-12*u);x.restore()}}
    // sayı yuvaları
    for(let k=0;k<n;k++){if(!D[k].var)continue;const b=N[k],ci=S.at[k],bw=58,bh=26,bx=D[k].x+D[k].sal-bw/2,by=D[k].y+12+13-bh/2+13;
      x.save();x.fillStyle="rgba(0,0,0,.18)";x.beginPath();x.roundRect(bx+1,by+2,bw,bh,9);x.fill();x.fillStyle=ci!=null?"#fff":"rgba(255,255,255,.9)";x.beginPath();x.roundRect(bx,by,bw,bh,9);x.fill();x.strokeStyle="#7c6cf0";
      if(ci!=null){x.lineWidth=2.5;x.stroke();x.restore();const t=String(f.cards[ci].t);yazi(x,t,bx+bw/2,by+bh/2+1,t.length>6?12:t.length>4?15:19,"#22314d",900)}
      else{x.lineWidth=2;x.setLineDash([5,4]);x.stroke();x.restore();yazi(x,"?",bx+bw/2,by+bh/2+1,18,"#7c6cf0",900)}}
    // alttaki kartlar
    f.cards.forEach((c,i)=>{if(Object.values(S.at).includes(i))return;const b=this.tray(f,A,i),t=String(c.t);kCard(x,b,t,{size:t.length>6?13:t.length>4?16:22});if(S.sel===i)secHalka(x,b)});
    if(soz&&!g1){const d=D[soz.k],ust=N[soz.k].cy<120; // balon balığın üstünden ya da altından açılır, oklara değmez
      balon(x,W,d.x,ust?Math.max(d.y-d.w*.27-1,43):d.y+49,soz.m,ust?{}:{alt:1})}
    else if(soz){const d=D[soz.k],ust=N[soz.k].cy<132;if(n===3){const sol=d.x<W/2+4;balonOrta(x,sol?86:294,44,soz.m,ust?d.x-d.w*.42:d.x,ust?d.y-4:d.y-d.w*.3,150)}else balonOrta(x,W/2,132,soz.m,d.x+(d.x<W/2?12:-12),d.y+(ust?d.w*.24:-d.w*.24),190)}
    const uyari=!S.locked&&S.msg&&S.t-S.msg.t<150?S.msg.m:null;
    if(S.locked&&bitti&&ozet)tip(x,ozet,W/2,PH-34,W,14);
    if(g1){if(A.H>BB_PH+20)oktiSerit(x,W,BB_PH,A.H-BB_PH,S.locked?"Oklar doğru!":uyari?uyari:S.zbBad?"Bir daha bak, yeniden dene!":"Önce karta, sonra balığa dokun.",{mood:S.locked?"wow":"happy",hop:S.locked?now-S.zbOk:0})}
    else if(uyari)tip(x,uyari,W/2,16,W,13)});
  return true}
YAMA.bbal2={s:[2],kur:bbKur,H:BB_PH2};
// 9: turlar bağlı: üç balık → yeni balık gelir → iki balığın sayısı değişir (yakın sayılar) → beşinci balık
function bbTur(r,V,ek,once){const n=V.length,az=V.slice().sort((a,b)=>b-a);let nd;do nd=n===5?(([u,a])=>[u[0],a[0],u[1],a[1],u[2]])([zbKar(r,[0,1,2]),zbKar(r,[3,4])]):zbKar(r,[...Array(n).keys()]);while(once&&nd.slice(0,once.length).join()===once.join());
  const kart=zbKar(r,V),sol={},edges=[];nd.forEach((k,i)=>{sol[k]=kart.indexOf(az[i]);if(i<n-1)edges.push([k,nd[i+1]])});if(ek){const a=zbRi(r,0,n-3);edges.push([nd[a],nd[a+2]])}
  return{nd,o:{n,cards:kart.map(v=>({v,t:String(v)})),edges:zbKar(r,edges),sol,a:"bbal-"+kart.join("|"),ansTxt:"Bütün oklar büyükten küçüğe gidiyor"}}}

YAMA.bbal1={s:[1],kur:bbKur,H:BB_PH+92,ovg:1};

// =====================================================================================
// 2) AĞLARA AYIR (agla2, agla1)
//    15: oyun alanı 372 birim + 72 birimlik Okti şeridi, tam genişlikte; Tamam ilk ekranda (eskiden tuval %73'e küçülüyordu).
//    19: elle çizilmiş düz balıklar yerine kütüphane balığı (mavi, turuncu, yeşil, mor). "Çizgili" özelliği yeni balıklarda
//        gösterilemediği için (palyaço balığı zaten çizgili) BÜYÜK / küçük balık oldu; sayılar da balığın üstünde.
//    8: balıklar yüzer, seçilen durur. 4: yanlışta kırmızı çerçeve ve yazı yerine yeri yanlış balıklar çırpınır, ilki nedenini söyler.
//    11: doğruda ağların dışındaki balıklar yüzüp gider, ağdakiler zıplar.
// =====================================================================================
const AG_PH=372,AG_TY=316,AG_NY=132,AG_TON={mavi:TON.mavi,turuncu:TON.turuncu,yesil:TON.yesil,mor:TON.mor},AG_AD={"Çizgili":"Büyük"};
const AG_SOZ={"Turuncu":["Ben turuncuyum!","Ben turuncu değilim!"],"Mavi":["Ben maviyim!","Ben mavi değilim!"],"Çizgili":["Ben büyük balığım!","Ben küçük balığım!"],"Birliği 5'ten büyük":["Birliğim 5'ten büyük!","Birliğim 5'ten büyük değil!"],"Sonu 0 ya da 5":["Sonum 0 ya da 5!","Sonum 0 ya da 5 değil!"]};
function agSoz(lab,uyar){const s=AG_SOZ[lab];if(s)return s[uyar?0:1];const m=String(lab).match(/^(\d+'d[ae]n) büyük$/);if(m)return uyar?m[1]+" büyüğüm!":m[1]+" büyük değilim!";return uyar?"Ben bu ağa uyuyorum!":"Ben bu ağa uymuyorum!"}
function agBalik(x,it,cx,cy,o){o=o||{};const k=o.olc||1;
  if(it.n!=null){balikCiz(x,TON.turkuaz,cx,cy,52*k,o);const t=String(it.n);x.save();x.translate(cx,cy);if(o.rot)x.rotate(o.rot);x.fillStyle="#fff";x.strokeStyle="rgba(20,50,90,.55)";x.lineWidth=1.5;x.beginPath();x.arc(0,1,12.5*k,0,TAU);x.fill();x.stroke();yazi(x,t,0,2,(t.length>2?12:t.length>1?15:17)*k,"#22314d",900);x.restore();return}
  balikCiz(x,AG_TON[it.c]!=null?AG_TON[it.c]:TON.mavi,cx,cy,(it.s?54:35)*k,o)}
function agKur(sp,id){
  const g1=id==="agla1";
  sar(sp,id,"nets",function(eski,f,A){const W=A.W;return f.sets.length===1?[{x:W/2,y:AG_NY,rx:104,ry:90}]:[{x:W/2-50,y:AG_NY,rx:92,ry:90},{x:W/2+50,y:AG_NY,rx:92,ry:90}]});
  sar(sp,id,"tray",function(eski,f,A,i){const n=f.items.length,gap=4,w=Math.min(58,Math.floor((A.W-16-(n-1)*gap)/n)),gx=(A.W-n*w-(n-1)*gap)/2;return{x:gx+i*(w+gap),y:AG_TY+8,w,h:44}});
  sar(sp,id,"init",function(eski,f,S,A){const r=eski.call(this,f,S,A);S.zbBad=null;S.zbOk=0;S.bad=null;try{f.celebMs=Math.max(f.celebMs||0,2500)}catch(e){}return r});
  sar(sp,id,"down",function(eski,p,S,A){const f=S.f;if(S.locked)return;
    for(let i=0;i<f.items.length;i++){if(S.pos[i])continue;if(vur(p,this.tray(f,A,i),2)){S.sel=S.sel===i?null:i;ses("pop");return}}
    if(p.y<=30||p.y>=AG_TY-4)return;
    if(S.sel!=null){let q={x:clamp(p.x,26,A.W-26),y:clamp(p.y,50,AG_TY-22)};const bol=this.region(f,A,q),dolu=z=>S.pos.some(o=>o&&Math.hypot(o.x-z.x,o.y-z.y)<27);
      if(dolu(q)){for(let a=0;a<12;a++){const r=a<6?30:46,z={x:clamp(q.x+Math.cos(a*TAU/6+.5)*r,26,A.W-26),y:clamp(q.y+Math.sin(a*TAU/6+.5)*r,50,AG_TY-22)};if(this.region(f,A,z)===bol&&!dolu(z)){q=z;break}}}
      S.pos[S.sel]=q;S.sel=null;ses("pop");return}
    let en=-1,ed=1e9;f.items.forEach((it,i)=>{const q=S.pos[i];if(!q)return;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<30&&d<ed){ed=d;en=i}});if(en>=0){S.pos[en]=null;S.sel=en;ses("pop")}});
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f,W=A.W,now=simdi(),N=this.nets(f,A);
    const imza=S.pos.map(q=>q?Math.round(q.x)+","+Math.round(q.y):"-").join("|")+"#"+S.sel;
    if(S.bad!=null){const kotu=[];f.items.forEach((it,i)=>{if(S.pos[i]&&this.region(f,A,S.pos[i])!==f.reg[i])kotu.push(i)});S.zbBad={imza,t0:now,kotu,ilk:kotu.includes(S.bad)?S.bad:kotu[0]};S.bad=null;S.msg=null}
    if(S.zbBad&&imza!==S.zbBad.imza)S.zbBad=null;
    if(S.locked&&!S.zbOk)S.zbOk=now;
    const ok=S.locked,tOk=ok?now-S.zbOk:0;
    // ağlar ve tabelalar
    N.forEach((n,k)=>{const yy=ok?-Math.abs(Math.sin(tOk/260))*3:0;this.net(x,{x:n.x,y:n.y+yy,rx:n.rx,ry:n.ry},f.sets[k].col)});
    N.forEach((n,k)=>{const t=AG_AD[f.sets[k].lab]||f.sets[k].lab;x.font="900 14px Nunito,sans-serif";const tw=x.measureText(t).width+26,lx=N.length===1?n.x:k?Math.min(W-tw/2-4,n.x+40):Math.max(tw/2+4,n.x-40);this.sign(x,lx,n.y-n.ry-30,t,f.sets[k].col)});
    // yerleştirilmiş balıklar
    let soz=null;
    f.items.forEach((it,i)=>{const q=S.pos[i];if(!q)return;let px=q.x,py=q.y+Math.sin(now/520+i*1.9)*1.8,sag=i%2===0,al=1;
      if(S.zbBad&&S.zbBad.kotu.includes(i)){px+=Math.sin(now/42+i)*2.8;if(i===S.zbBad.ilk&&now-S.zbBad.t0<4400){const P=this.region(f,A,q),R=f.reg[i];for(let k=0;k<f.sets.length;k++){const b=1<<k;if((P&b)!==(R&b)){soz={x:q.x,y:q.y,m:agSoz(f.sets[k].lab,!!(R&b))};break}}}}
      if(ok){if(f.reg[i]===0){const yon=q.x<W/2?-1:1,u=clamp((tOk-250-i*90)/1100,0,1);px=q.x+yon*(W*.75)*u*u;sag=yon>0;al=1-clamp((u-.75)/.25,0,1)}else py-=Math.abs(Math.sin(tOk/170+i))*6}
      else px+=Math.sin(now/800+i*2.1)*2;
      if(al>0)agBalik(x,it,px,py,{sag,al})});
    // kum ve alttaki balıklar
    {const g=x.createLinearGradient(0,AG_TY,0,AG_PH);g.addColorStop(0,"#e9d3a0");g.addColorStop(1,"#d6b97c");x.fillStyle=g;x.beginPath();x.moveTo(0,AG_TY+8);for(let X=0;X<=W;X+=20)x.lineTo(X,AG_TY+5+Math.sin(X/30)*3);x.lineTo(W,AG_PH+2);x.lineTo(0,AG_PH+2);x.closePath();x.fill()}
    f.items.forEach((it,i)=>{if(S.pos[i])return;const b=this.tray(f,A,i),sec=S.sel===i;x.fillStyle="rgba(255,255,255,.4)";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,11);x.fill();
      agBalik(x,it,b.x+b.w/2+(sec?0:Math.sin(now/700+i*1.3)*1.5),b.y+b.h/2+(sec?0:Math.sin(now/430+i*2.2)*1.6),{sag:true,rot:sec?0:Math.sin(now/360+i)*.05});if(sec)secHalka(x,b)});
    if(soz)balon(x,W,soz.x,soz.y-20,soz.m,{maxW:200,alt:soz.y<86});
    const uyari=!ok&&S.msg&&S.t-S.msg.t<150?S.msg.m:null;
    if(ok&&tOk>500)tip(x,f.ansTxt||"Hepsi doğru yerde",W/2,AG_TY+31,W,14);
    if(g1){if(A.H>AG_PH+20)oktiSerit(x,W,AG_PH,A.H-AG_PH,ok?"Hepsi yerinde!":uyari?uyari:S.zbBad?"Bir daha bak, yeniden dene!":"Balığa, sonra yerine dokun.",{w:62,cx:44,mood:ok?"wow":"happy",hop:ok?tOk:0})}
    else if(uyari)tip(x,uyari,W/2,AG_TY-18,W,13)});
  return true}
YAMA.agla2={s:[2],kur:agKur,H:AG_PH};
YAMA.agla1={s:[1],kur:agKur,H:AG_PH+72,ovg:1};
// soru cümleleri (ilk 4 tur; tur verisine değil, soru yazılmadan hemen önce o turun cümlesine uygulanır)
const SORU={agla1:q=>q.replace(/Çizgili/g,"Büyük").replace(/çizgili/g,"büyük").replace(/çizgisiz olanları/g,"küçük olanları").replace(/çizgisizler/g,"küçükler").replace(/çizgisiz/g,"küçük")};
const soruTablo=T=>q=>Object.prototype.hasOwnProperty.call(T,q)?T[q]:q;

// =====================================================================================
// 3) KONTEYNER GEMİSİ (kgemi2, kgemi1)
//    Oynanış aynı (gemideki konteynerleri say, sayıyı kur); ama sayı artık rıhtımda YER olarak görünür ve Tamam'da denenir.
//    3/10: kurulan sayı rıhtımda onluk sıralar hâlinde boş yer olur. 4/11: Tamam'da vinç konteynerleri tek tek rıhtıma indirir;
//    sayı azsa gemide konteyner kalır, çoksa rıhtımda boş yer kalır (yanıp söner); doğruysa gemi boşalır, yerler dolar.
//    15: tuval 372 birim + Okti şeridi, tam genişlik; konteyner yüzü ≈23 px (eskiden ≈18), sayacın okları 44×44 birim (eskiden 38×37 ve %79 küçülmüş).
//    1: soru cümlesi amacı söyler ("İskelede her birine bir yer ayır").
// =====================================================================================
const KG_PH=326,KG_RY=252,KG_KAY=54,KG_CH=428,KG_UC=400;   // oyun alanı, rıhtımın üstü, gemi çiziminin yukarı kayması, gemi çizim yüksekliği, bir konteynerin uçuş süresi
function kgGeo(f,W){const R=f.R,C=f.C,Hm=f.Hm,us=-1.45,ub=C+.5,ut=C+1.95,w=.34,D=1.3,mid=R/2,top=Hm+1.6;
  const cand=[[us,-w,top],[us,R+w,-D],[ut,mid,-D],[ub,R+w,-D],[ub,-w,top],[us,-w,-D],[ut,mid,top],[us,R+w,top],[C,R,Hm],[0,0,Hm]];
  let xmin=1e9,xmax=-1e9,ymin=1e9,ymax=-1e9;cand.forEach(([u,v,z])=>{const X=(u-v)*.866,Y=(u+v)*.5-z;xmin=Math.min(xmin,X);xmax=Math.max(xmax,X);ymin=Math.min(ymin,Y);ymax=Math.max(ymax,Y)});
  const T0=58,B0=KG_CH-128,s=Math.min(42,(W-20)/(xmax-xmin),(B0-T0)/(ymax-ymin)),ox=W/2-(xmin+xmax)/2*s,oy=T0-ymin*s+((B0-T0)-(ymax-ymin)*s)/2-KG_KAY;
  return{s,P:(u,v,z)=>({x:ox+(u-v)*.866*s,y:oy+((u+v)*.5-z)*s})}}
// boşaltma sırası: en üst kattan başlar, öndeki önce (arkadakiler sırayla açığa çıkar)
function kgSira(f){const L=[];for(let z=f.Hm-1;z>=0;z--){const H=[];for(let i=0;i<f.R;i++)for(let j=0;j<f.C;j++)if(f.h[i][j]>z)H.push([i,j,z]);H.sort((a,b)=>(b[0]+b[1])-(a[0]+a[1])||b[1]-a[1]);H.forEach(c=>L.push(c))}return L}
function kgYuva(k){const r=Math.floor(k/10),c=k%10;return{x:17+c*34+(c>=5?6:0),y:KG_RY+7+r*22,w:32,h:19}}
function kgKutu(x,X,Y,w,h,col){x.save();x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(X+1,Y+2,w,h,3);x.fill();x.fillStyle=col;x.beginPath();x.roundRect(X,Y,w,h,3);x.fill();
  const g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,"rgba(255,255,255,.18)");g.addColorStop(1,"rgba(0,0,0,.22)");x.fillStyle=g;x.fill();x.strokeStyle="rgba(0,0,0,.5)";x.lineWidth=1;x.stroke();
  x.strokeStyle="rgba(0,0,0,.22)";for(let q=1;q<6;q++){x.beginPath();x.moveTo(X+w*q/6,Y+2.5);x.lineTo(X+w*q/6,Y+h-2.5);x.stroke()}x.restore()}
const KG_PEN=new Set(["#3b5b8c","#2b466e","#16325c","#0f2443"]);   // köprü üstündeki elle çizilmiş pencere ve lombozların renkleri (çizilmez)
const KG_D={x0:286,y0:8,sw:44,ok:42,sayi:36};           // sayaç: sütun genişliği, ok alanı yüksekliği, rakam kutusu yüksekliği
function kgSayac(x,v,durum,now){const D=KG_D,w=D.sw*2,h=D.ok*2+D.sayi;x.save();x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.roundRect(D.x0+2,D.y0+3,w,h,14);x.fill();x.fillStyle=durum==="ok"?"#e8fff2":"#fff";x.beginPath();x.roundRect(D.x0,D.y0,w,h,14);x.fill();
  x.strokeStyle=durum==="ok"?"#3dbb8a":durum==="bad"?"#f59e0b":"#b9a8f5";x.lineWidth=durum?3:2;x.stroke();
  for(let d=0;d<2;d++){const cx=D.x0+D.sw*d+D.sw/2,dg=d?v%10:Math.floor(v/10)%10,y1=D.y0+D.ok,y2=y1+D.sayi;
    x.fillStyle="#7c6cf0";x.beginPath();x.moveTo(cx,D.y0+10);x.lineTo(cx+15,y1-7);x.lineTo(cx-15,y1-7);x.closePath();x.fill();x.beginPath();x.moveTo(cx,y2+D.ok-10);x.lineTo(cx+15,y2+7);x.lineTo(cx-15,y2+7);x.closePath();x.fill();
    x.fillStyle="#efeaff";x.beginPath();x.roundRect(cx-17,y1,34,D.sayi,8);x.fill();yazi(x,String(dg),cx,y1+D.sayi/2+1,25,"#22314d",900)}x.restore()}
function kgSayacVur(p,v){const D=KG_D;for(let d=0;d<2;d++){const cx=D.x0+D.sw*d+D.sw/2;if(Math.abs(p.x-cx)>D.sw/2)continue;const up=p.y>=D.y0-2&&p.y<=D.y0+D.ok+2,dn=p.y>=D.y0+D.ok+D.sayi-2&&p.y<=D.y0+D.ok*2+D.sayi+2;if(!up&&!dn)continue;const p10=d?1:10,dg=Math.floor(v/p10)%10,nd=(dg+(up?1:9))%10;return v+(nd-dg)*p10}return null}
function kgKur(sp,id){
  const g1=id==="kgemi1";
  sar(sp,id,"init",function(eski,f,S,A){const r=eski.call(this,f,S,A);S.zbBad=null;S.zbOk=0;S.zbV=0;S.zbBT=0;S.badT=0;try{const M=f.h.reduce((s,q)=>s+q.reduce((a,b)=>a+b,0),0);f.celebMs=Math.max(f.celebMs||0,Math.round(clamp(2400/Math.max(1,M),90,210)*M+KG_UC+1300))}catch(e){}return r});
  sar(sp,id,"down",function(eski,p,S,A){if(S.f&&S.f.mode==="tam")return eski.call(this,p,S,A);if(S.locked)return;const nv=kgSayacVur(p,S.v);if(nv!=null){S.v=nv;S.touched=true;ses("pop")}});
  sar(sp,id,"dial",function(eski,x,S,A){if(S.f&&S.f.mode==="tam")return eski.call(this,x,S,A)});
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f,W=A.W,now=simdi();
    if(f.mode==="tam")return eski.call(this,x,S,A);
    if(S.zbV!==S.v){S.zbV=S.v;S.zbBad=null}                                  // sayı değişti: konteynerler gemiye döner
    if(S.badT&&S.badT!==S.zbBT){S.zbBT=S.badT;S.zbBad={t0:now,n:S.v};S.msg=null}
    if(S.zbBad&&zbBit(S.zbBad,now))S.zbBad=null;                            // kilit açılınca sahne başa döner
    if(S.locked&&!S.zbOk)S.zbOk=now;
    const sira=kgSira(f),M=sira.length,can=S.locked?{t0:S.zbOk,n:M}:S.zbBad,K=can?(S.locked?M:Math.min(3,can.n,M)):0,dt=can?(S.locked?clamp(2400/Math.max(1,K),90,210):260):0,tC=can?now-can.t0:0;
    let ayr=0,kon=0;const ucan=[];if(can)for(let k=0;k<K;k++){let u=(tC-k*dt)/KG_UC;if(!S.locked){const g=(tC-(K-1)*dt-KG_UC-420-k*160)/KG_UC;if(g>=1)continue;if(g>0)u=1-g}if(u<=0)break;ayr++;if(u>=1)kon++;else ucan.push([k,u])}
    const bitti=!!can&&tC>=(K-1)*dt+KG_UC,indi=new Set();if(can)for(let k=0;k<K;k++){const u0=(tC-k*dt)/KG_UC,g=S.locked?0:(tC-(K-1)*dt-KG_UC-420-k*160)/KG_UC;if(u0>=1&&g<=0)indi.add(k)}
    const gemide=new Set();if(can)for(let k=0;k<K;k++)if(!indi.has(k)&&!ucan.some(q=>q[0]===k))gemide.add(k);
    // gemi: eski çizim, kalan konteynerlerle; yukarı kaydırılır, sayaç ve üst yazı çizilmez
    const h2=f.h.map(r=>r.slice());for(let k=0;k<K;k++)if(!gemide.has(k))h2[sira[k][0]][sira[k][1]]--;
    const S2=Object.create(S);S2.f=Object.assign({},f,{h:h2,ask:""});S2.msg=null;S2.locked=true;const A2=Object.create(A);A2.H=KG_CH;
    {const hadF=Object.prototype.hasOwnProperty.call(x,"fill"),hadS=Object.prototype.hasOwnProperty.call(x,"stroke"),of=x.fill,os=x.stroke,oa=x.arc;x.arc=function(ax,ay){if(ax===W-56&&ay===44)return;return oa.apply(x,arguments)};const ft=x.fillText;x.fillText=function(q){if(q==="OKTİ")return;return ft.apply(x,arguments)};   // geminin 8 piksellik adı okunmuyordu; güneş sayacın arkasında kalıyordu
     
      if(g1){x.fill=function(){if(KG_PEN.has(String(x.fillStyle).toLowerCase()))return;return of.apply(x,arguments)};x.stroke=function(){if(String(x.strokeStyle).replace(/\s/g,"")==="rgba(170,215,255,0.6)")return;return os.apply(x,arguments)}}
      x.save();x.beginPath();x.rect(0,0,W,KG_RY+2);x.clip();x.translate(0,-KG_KAY);try{eski.call(this,x,S2,A2)}finally{delete x.arc;delete x.fillText;x.restore();if(g1){if(hadF)x.fill=of;else delete x.fill;if(hadS)x.stroke=os;else delete x.stroke}}}
    // rıhtım
    {const g=x.createLinearGradient(0,KG_RY,0,KG_PH);g.addColorStop(0,"#b9bec6");g.addColorStop(1,"#8f96a1");x.fillStyle=g;x.fillRect(0,KG_RY,W,KG_PH-KG_RY+2);x.fillStyle="#f2c230";x.fillRect(0,KG_RY,W,4);x.fillStyle="rgba(0,0,0,.18)";for(let px=0;px<W;px+=24)x.fillRect(px,KG_RY,12,4);
      x.strokeStyle="rgba(0,0,0,.08)";x.lineWidth=1;for(let px=58;px<W;px+=96){x.beginPath();x.moveTo(px,KG_RY+5);x.lineTo(px,KG_PH);x.stroke()}}
    // yerler ve inen konteynerler
    const N=can?can.n:S.v,goster=Math.min(N,30),p=.5+.5*Math.sin(now/150),col=k=>{const c=sira[k];return f.cols[c[0]][c[1]]};
    for(let k=0;k<goster;k++){const b=kgYuva(k);if(indi.has(k)&&k<M){kgKutu(x,b.x,b.y,b.w,b.h,col(k));if(S.locked&&bitti){x.save();x.strokeStyle="rgba(94,224,164,"+(.5+.5*p)+")";x.lineWidth=2;x.beginPath();x.roundRect(b.x-1,b.y-1,b.w+2,b.h+2,4);x.stroke();x.restore()}continue}
      const bos=!!S.zbBad&&bitti&&S.zbBad.n>M;x.save();x.setLineDash([4,3]);x.lineWidth=bos?2.5:1.6;x.strokeStyle=bos?"rgba(245,158,11,"+(.55+.45*p)+")":"rgba(255,255,255,.85)";x.fillStyle=bos?"rgba(245,158,11,"+(.12+.2*p)+")":"rgba(255,255,255,.14)";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,3);x.fill();x.stroke();x.restore()}
    if(N>30)yazi(x,"…",W-12,KG_PH-14,18,"#fff",900);
    // vinç: uçan konteynerler (halatıyla)
    if(ucan.length){const G=kgGeo(f,W);ucan.forEach(([k,u])=>{const c=sira[k],a=G.P(c[1]+.5,c[0]+.5,c[2]+.5),b=kgYuva(k),e=yum(u),bw=G.s*.9+(b.w-G.s*.9)*e,bh=G.s*.62+(b.h-G.s*.62)*e,cx=a.x+(b.x+b.w/2-a.x)*e,cy=a.y+(b.y+b.h/2-a.y)*e-Math.sin(u*Math.PI)*46;
        x.save();x.strokeStyle="rgba(40,50,70,.75)";x.lineWidth=1.6;x.beginPath();x.moveTo(cx,0);x.lineTo(cx,cy-bh/2);x.stroke();x.fillStyle="#3a4252";x.fillRect(cx-5,cy-bh/2-4,10,4);x.restore();kgKutu(x,cx-bw/2,cy-bh/2,bw,bh,col(k))})}
    // sayaç
    kgSayac(x,S.v,S.locked?"ok":S.zbBad?"bad":null,now);
    // söz
    let soz=null;if(S.zbBad&&bitti){if(S.zbBad.n<M)soz={x:120,y:KG_RY+6,m:"Yer az, yük sığmaz!"};else soz={x:120,y:KG_RY+6,m:"Yer fazla, boş kalır!"}}
    if(soz)balon(x,W,soz.x,soz.y,soz.m,{maxW:200,alt:soz.alt});
    const uyari=!S.locked&&S.msg&&S.t-S.msg.t<150?S.msg.m:null;
    if(g1){if(A.H>KG_PH+20)oktiSerit(x,W,KG_PH,A.H-KG_PH,S.locked?"Hepsini saydın!":uyari?uyari:S.zbBad?"Bir daha say, sayıyı düzelt.":"Konteynerleri say, sayıyı oklarla yaz.",{w:62,cx:44,mood:S.locked?"wow":"happy",hop:S.locked?now-S.zbOk:0})}
    else if(uyari)tip(x,uyari,(W-96)/2,20,W-96,13)});
  return true}
YAMA.kgemi2={s:[2],kur:kgKur,H:KG_PH};
YAMA.kgemi1={s:[1],kur:kgKur,H:KG_PH+72,ovg:1};
// 9: aynı geminin yükü turdan tura büyür. Gemi (5 sütun ya da 2 × 3) hep aynı ölçekte çizilir
const kgTop=h=>h.reduce((s,q)=>s+q.reduce((a,b)=>a+b,0),0);
const kgVer=(F,H,Q,I,r)=>{const K=["#1c7ed6","#e8590c","#2f9e44","#f59f00","#ae3ec9","#0c8599","#e03131"],s=zbRi(r,0,6);zbTur(F,H.map((h,i)=>{const n=kgTop(h);return{R:h.length,C:h[0].length,Hm:3,h,cols:h.map((q,a)=>q.map((_,b)=>K[(s+a*3+b)%7])),mode:"say",n,a:n,dig:2,t:"Konteyner sayma",q:Q[i],hint:I[i],ansTxt:"Gemide "+n+" konteyner vardı"}}))};
VERI.kgemi1=F=>{const r=zbRas("kgemi1"),h=sec3(r),H=[h.concat(0,0)];h.push(zbRi(r,2,3));H.push(h.concat(0));h.push(zbRi(r,2,3)===3&&h[3]===3?2:zbRi(r,2,3));H.push(h.slice());let k=0;H.push(h.map(v=>v<3&&k<3?(k++,v+1):v));
  kgVer(F,H.map(q=>[q]),["Gemide kaç konteyner var? Say, sayıyı oklarla yaz.","Vinç gemiye yeni bir sütun koydu. Şimdi kaç konteyner var? Sayıyı oklarla yaz.","Bir sütun daha geldi. Hepsini yeniden say, sayıyı oklarla yaz.","Vinç kısa sütunları yükseltti. Gemide şimdi kaç konteyner var? Sayıyı oklarla yaz."],
    ["Sütun sütun say. Üst üste duranların hepsini say.","Önceki sayıdan başla, yeni sütunu üstüne say.","Soldaki sütundan başla, sırayla say.","Her sütunun kaç katlı olduğuna bak, sonra birlikte say."],r)};
const sec3=r=>[[2,1,2],[1,2,1],[2,2,1],[1,2,2]][zbRi(r,0,3)].slice();
VERI.kgemi2=F=>{const r=zbRas("kgemi2"),b=[[[2,1,0],[2,1,0]],[[3,1,0],[1,1,0]],[[2,1,1],[1,1,0]],[[2,2,0],[1,1,0]]][zbRi(r,0,3)].map(q=>q.slice()),H=[b.map(q=>q.slice())];
  const ekle=k=>{for(let g=0;g<400&&k>0;g++){const i=zbRi(r,0,1),j=zbRi(r,0,2),ust=Math.min(i?b[i-1][j]:3,j?b[i][j-1]:3);if(b[i][j]<ust){b[i][j]++;k--}}H.push(b.map(q=>q.slice()))};ekle(2);ekle(2);ekle(3);
  kgVer(F,H,["Gemide kaç konteyner var? Say, sayıyı oklarla yaz.","Vinç gemiye yeni konteynerler koydu. Arkadakileri de say, sayıyı oklarla yaz.","Yük yine arttı. Arkada saklı olanları da say, sayıyı oklarla yaz.","Gemi son kez yüklendi. Kaç konteyner var? Sayıyı oklarla yaz."],
    ["Üsttekilerin altı da dolu. Onları da say.","Önceki sayıya yeni gelenleri ekle ya da sütun sütun say.","Önce arka sırayı, sonra ön sırayı say.","Önce en alt katı say, sonra ikinci ve üçüncü katı ekle."],r)};

// =====================================================================================
// 4) FENER IŞIK KODU (fkod2, fkod1)
//    Oynanış aynı (ışıkları izle, sayıyı kur); ama kurulan sayı artık TEKNENİN KAYDI olarak görünür (uzun = 10, kısa = 1)
//    ve Tamam'da tekne o kodu fenere geri yollar. 4: iki kayıt uyuşmazsa eşi olmayan işaretler turuncu yanıp söner, tekne
//    "Kod aynı değil!" der. 11: uyuşursa işaretler yeşil olur, fener yanar, ışığı döner. 3: onluk ve birlikler işaret olarak görünür.
//    15: tuval 372 birim + Okti şeridi, tam genişlik; kayıt işaretleri 26×10 ve 13 birim (eskiden ≈6 px), sayaç okları 44×42 birim.
//    9: turlar kolaydan zora dizilir (1. sınıfta son tur "10" olabiliyordu). 1: soru amacı söyler (tekne aynı sayıyı geri göndersin).
// =====================================================================================
const FK_PH=326,FK_AD=150;           // oyun alanı; teknenin bir işareti gönderme süresi (ms)
function fkIsaret(x,k,cx,cy,o){o=o||{};x.save();if(o.al!=null)x.globalAlpha*=o.al;x.fillStyle=o.col||"#f59f00";x.beginPath();if(k==="t")x.roundRect(cx-13,cy-5,26,10,5);else x.arc(cx,cy,6.5,0,TAU);x.fill();
  if(o.halka){x.globalAlpha=1;x.strokeStyle=o.halka;x.lineWidth=2;x.beginPath();if(k==="t")x.roundRect(cx-14.6,cy-6.8,29.2,13.6,6.8);else x.arc(cx,cy,7.9,0,TAU);x.stroke()}x.restore()}
const fkYer=(i,y0,n,g)=>({x:80+(i%9)*(g?29:32)+(g&&i>5?16:0),y:y0+(n>9?11.5:20)+Math.floor(i/9)*17});
function fkKur(sp,id){
  const g1=id==="fkod1";
  // önceki mesajın ışıkları kayıtta hazır durur, yalnız yeni ışıklar yanar
  sar(sp,id,"sched",function(eski,f){const L=eski.call(this,f),n=f.zbEski||0;if(!n||n>=L.length)return L;const k=L[n].t0-24;return L.map((o,i)=>i<n?Object.assign({},o,{t0:-2,t1:-1}):Object.assign({},o,{t0:o.t0-k,t1:o.t1-k}))});
  sar(sp,id,"init",function(eski,f,S,A){const r=eski.call(this,f,S,A);S.zbBad=null;S.zbOk=0;S.zbV=0;S.zbBT=0;S.badT=0;if(f.zbOnce){S.v=S.zbV=f.zbOnce}try{const K=f.seq.length;f.celebMs=Math.max(f.celebMs||0,K*FK_AD+2000)}catch(e){}return r});
  sar(sp,id,"down",function(eski,p,S,A){if(S.locked)return;const nv=kgSayacVur(p,S.v);if(nv!=null){S.v=nv;S.touched=true;ses("pop")}});
  sar(sp,id,"dial",function(){});
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f,W=A.W,now=simdi();
    if(S.zbV!==S.v){S.zbV=S.v;S.zbBad=null}
    if(S.zbBad&&zbBit(S.zbBad,now,((Math.floor(S.zbBad.n/10)+S.zbBad.n%10)*FK_AD+3400)))S.zbBad=null;   // işaretler kısa sürede silinir
    if(S.badT&&S.badT!==S.zbBT){S.zbBT=S.badT;S.zbBad={t0:now,n:S.v};S.msg=null}
    if(S.locked&&!S.zbOk)S.zbOk=now;
    const can=S.locked?{t0:S.zbOk,n:f.a}:S.zbBad,N=can?can.n:S.v,nt=Math.floor(N/10)%10,no=N%10,tekne=[];for(let i=0;i<nt;i++)tekne.push("t");for(let i=0;i<no;i++)tekne.push("o");
    const ct=f.seq.filter(k=>k==="t").length,co=f.seq.filter(k=>k==="o").length,tC=can?now-can.t0:0,gond=can?Math.min(tekne.length,Math.floor(tC/FK_AD)+1):0,bitti=!!can&&tC>=tekne.length*FK_AD+250;
    // gökyüzü, deniz, fener ve ışığı: eski çizim (gösterge, kayıt şeridi, sayaç ve üst yazı çizilmez)
    {const S2=Object.create(S);S2.f=Object.assign({},f,{keys:[],ask:""});S2.msg=null;S2.locked=true;const A2=Object.create(A);A2.H=FK_PH;
      x.save();x.beginPath();x.rect(0,0,W,236);x.clip();x.translate(0,-26);try{eski.call(this,x,S2,A2)}finally{x.restore()}
      x.fillStyle="#0c2042";x.fillRect(300,0,66,12);
      const g=x.createLinearGradient(0,232,0,FK_PH);g.addColorStop(0,"#12325a");g.addColorStop(1,"#081a30");x.fillStyle=g;x.fillRect(0,234,W,FK_PH-232)}
    const lx=74,ly=49;
    if(S.locked&&bitti){const a=now/900;x.save();for(let q=0;q<2;q++){const an=a+q*Math.PI,ca=Math.cos(an),sa=Math.sin(an)*.35;const g=x.createLinearGradient(lx,ly,lx+ca*230,ly+sa*230);g.addColorStop(0,"rgba(255,240,160,.8)");g.addColorStop(1,"rgba(255,240,160,0)");x.fillStyle=g;x.beginPath();x.moveTo(lx,ly);x.lineTo(lx+ca*230-sa*40,ly+sa*230+ca*26);x.lineTo(lx+ca*230+sa*40,ly+sa*230-ca*26);x.closePath();x.fill()}
      x.fillStyle="rgba(255,245,180,.75)";x.beginPath();x.arc(lx,ly,20+3*Math.sin(now/200),0,TAU);x.fill();x.restore()}
    // ışıkların değeri
    [["t","10"],["o","1"]].forEach(([k,v],i)=>{const y=100+i*30;x.fillStyle="rgba(12,30,62,.82)";x.beginPath();x.roundRect(144,y-13,136,26,13);x.fill();fkIsaret(x,k,166,y);yazi(x,g1?v+" demek":"= "+v,g1?227:218,y+1,15,"#fff",800)});
    // tekne (ışığıyla)
    const tx=322,ty=236+Math.sin(now/600)*1.5-(S.locked&&bitti?Math.abs(Math.sin((tC)/170))*5:0);
    if(!img(x,"hr_sailboat",tx,ty,76)){x.fillStyle="#f8f9fa";x.beginPath();x.moveTo(tx-30,ty-10);x.lineTo(tx+30,ty-10);x.lineTo(tx+20,ty);x.lineTo(tx-20,ty);x.closePath();x.fill()}
    if(can&&!bitti){const i=Math.min(tekne.length-1,Math.floor(tC/FK_AD)),u=(tC-i*FK_AD)/FK_AD,acik2=tekne[i]==="t"?u<.8:u<.4;if(acik2&&tekne.length){const px=tx-6,py=ty-70;x.save();const g=x.createLinearGradient(px,py,px-150,py-30);g.addColorStop(0,"rgba(255,240,160,.85)");g.addColorStop(1,"rgba(255,240,160,0)");x.fillStyle=g;x.beginPath();x.moveTo(px,py);x.lineTo(px-150,py-52);x.lineTo(px-150,py-8);x.closePath();x.fill();x.fillStyle="rgba(255,245,180,.9)";x.beginPath();x.arc(px,py,9,0,TAU);x.fill();x.restore()}}
    // kayıt şeritleri: fener (gelen ışıklar) ve tekne (kurulan sayı)
    const tt=S.t-S.play,sch=this.sched(f),gelen=sch.filter(o=>tt>=o.t0).length,p=.5+.5*Math.sin(now/150),yF=240,yT=283;
    [[yF,"Fener"],[yT,"Tekne"]].forEach(([y,ad])=>{x.fillStyle="rgba(255,255,255,.94)";x.beginPath();x.roundRect(8,y,W-16,40,12);x.fill();yazi(x,ad,36,y+21,13,"#3d4f6e",900)});
    let iT=0,iO=0;for(let i=0;i<gelen;i++){const k=f.seq[i],q=fkYer(i,yF,f.seq.length,g1&&f.seq.length<10),sira=k==="t"?iT++:iO++,essiz=bitti&&!!S.zbBad&&sira>=(k==="t"?nt:no);
      fkIsaret(x,k,q.x,q.y,{halka:essiz?"rgba(190,0,45,"+(.6+.4*p)+")":S.locked&&bitti?"#22b573":null})}
    if(!can)yazi(x,"?",80,yT+21,18,"#7c6cf0",900);        // teknenin kaydı Tamam'a kadar boş: fenerle canlı karşılaştırma yok
    if(can)tekne.forEach((k,i)=>{const q=fkYer(i,yT,tekne.length,g1&&tekne.length<10&&tekne[0]==="t"),sira=k==="t"?i:i-nt,essiz=bitti&&!!S.zbBad&&sira>=(k==="t"?ct:co),gitti=can&&i<gond;
      fkIsaret(x,k,q.x,q.y,{al:can?(gitti?1:.3):.6,col:can&&gitti&&!bitti&&i===gond-1?"#ffd43b":"#f59f00",halka:essiz?"rgba(190,0,45,"+(.6+.4*p)+")":S.locked&&bitti?"#22b573":null})});
    // sayaç
    kgSayac(x,S.v,S.locked?"ok":S.zbBad?"bad":null,now);
    if(S.zbBad&&bitti&&tC<tekne.length*FK_AD+4400)balonOrta(x,208,186,"Kod aynı değil!",tx-36,ty-26,150);
    const uyari=!S.locked&&S.msg&&S.t-S.msg.t<150?S.msg.m:null;
    if(g1){if(A.H>FK_PH+20)oktiSerit(x,W,FK_PH,A.H-FK_PH,S.locked?"Kod çözüldü!":uyari?uyari:S.zbBad?bitti?"İki kayda bak. Hangisinde fazla ışık var?":"Tekne kodu yolluyor…":"Sayıyı oklarla yaz.",{w:62,cx:44,mood:S.locked?"wow":"happy",hop:S.locked?now-S.zbOk:0})}
    S.zbUy=uyari});
  return true}
YAMA.fkod2={s:[2],kur:fkKur,H:FK_PH,
  ust(x,S,A){const now=simdi(),ok=S.locked;oktiSerit(x,A.W,A.H,72,ok?"Kod çözüldü!":S.zbUy?S.zbUy:S.zbBad?"Tekne kodu yolladı. Hangi kayıtta fazla ışık var?":"Işıkları izle, değerleri topla.",{w:54,cx:46,mood:ok?"wow":"happy",hop:ok?now-S.zbOk:0})}};
YAMA.fkod1={s:[1],kur:fkKur,H:FK_PH+72,ovg:1};
// 9: dört tur tek mesaj: her turda fener öncekinin üstüne ışık ekler; teknenin sayacı önceki sayıda durur
VERI.fkod1=F=>{const r=zbRas("fkod1"),A=[10+zbRi(r,1,2)];A.push(A[0]+zbRi(r,2,3));A.push(A[1]+zbRi(r,1,2));A.push(Math.min(19,A[2]+zbRi(r,2,4)));
  const Q=["Feneri izle. Uzun ışık 10, kısa ışık 1. Sayıyı oklarla yaz, tekne de göndersin.","Fener yeni kısa ışıklar yaktı. Şimdi hangi sayıyı gönderiyor? Oklarla yaz.","Işıklar yine arttı. Yeni sayıyı oklarla yaz, tekne de göndersin.","Son ışıklar da yandı. Hepsini say, son sayıyı oklarla yaz."],
    H=["Uzun ışık 10 eder. Kısa ışıkları 10'un üstüne say.","Teknedeki sayıdan başla, yeni ışıkları ileri say.","Uzun ışığa 10 de, sonra bütün kısa ışıkları say.","Kısa ışıkları say. Bir onluk ve kaç birlik oldu?"];
  zbTur(F,A.map((v,i)=>({seq:["t"].concat(Array(v-10).fill("o")),a:v,t:"Onluk ve birlik",zbEski:i?1+A[i-1]-10:0,zbOnce:i?A[i-1]:0,q:Q[i],hint:H[i],ansTxt:"1 onluk "+(v-10)+" birlik: "+v})))};
VERI.fkod2=F=>{const r=zbRas("fkod2");let T=[zbRi(r,2,3)],O=[zbRi(r,1,2)];[[1,2,2,2],[1,1,2,2],[2,2,1,2]].forEach(q=>{T.push(T[T.length-1]+zbRi(r,q[0],q[1]));O.push(O[O.length-1]+zbRi(r,q[2],q[3]))});
  const Q=["Fenerin ışıklarını izle. Sayıyı oklarla yaz, tekne aynı sayıyı geri göndersin.","Fener yeni ışıklar ekledi. Şimdi hangi sayıyı gönderiyor? Sayıyı oklarla yaz.","Yeni ışıklar karışık geldi. Bütün mesajın sayısını oklarla yaz, tekne geri yollasın.","Mesajın sonu da geldi. Bütün ışıkları topla, tekneden aynı sayıyı gönder."],
    H=["Uzun ışıklar onluk, kısa ışıklar birlik. Önce uzunları say.","Teknedeki sayıya her uzun ışık için 10, her kısa ışık için 1 ekle.","Işıklar karışık: önce bütün uzunları, sonra bütün kısaları say.","Uzunları onar onar, kısaları birer birer say. Sonra topla."];
  let seq=[];zbTur(F,T.map((n,i)=>{const e=seq.length,yt=Array(n-(i?T[i-1]:0)).fill("t"),yo=Array(O[i]-(i?O[i-1]:0)).fill("o");let y=yt.concat(yo);if(i>1){let k=0;do y=zbKar(r,y);while(k++<9&&y[0]==="t")}seq=seq.concat(y);
    return{seq:seq.slice(),a:n*10+O[i],t:i>1?"Karışık":"İki basamak",zbEski:e,zbOnce:i?T[i-1]*10+O[i-1]:0,q:Q[i],hint:H[i],ansTxt:n+" onluk "+O[i]+" birlik: "+(n*10+O[i])}}))};
SORU.fkod2=soruTablo({"Fenerin ışıklarını izle. Her ışığın değeri yanında yazıyor. Fener hangi sayıyı gönderdi?":"Fenerin ışıklarını izle. Sayıyı oklarla yaz, tekne aynı sayıyı geri göndersin.","Işıkların değerlerini topla. Fener hangi sayıyı gönderdi?":"Fener hangi sayıyı gönderdi? Oklarla yaz, tekne geri yollasın.","Her ışığın değeri yazıyor. İzle ve sayıyı bul.":"Işıkların değerlerini topla. Tekneden aynı sayıyı gönder."});
SORU.fkod1=soruTablo({"Feneri izle. Uzun ışık 10, kısa ışık 1 demek. Fener hangi sayıyı gönderdi?":"Feneri izle. Uzun ışık 10, kısa ışık 1. Sayıyı oklarla yaz, tekne de göndersin.","Uzun ışık 10, kısa ışık 1. Fenerin gönderdiği sayı kaç?":"Uzun ışık 10, kısa ışık 1. Fenerin sayısını tekneye kur.","Işıkları izle ve topla: fener hangi sayıyı gönderdi?":"Fener hangi sayıyı gönderdi? Oklarla yaz, tekne geri yollasın."});
// tur sırası (yalnız ilk 4 tur, oyun başlarken): kolaydan zora. Düzey etiketleri (lvl) yerinde kalır.
const SIRALA={};

// =====================================================================================
// 5) SAHİL ÇUBUKLARI (scub2)
//    Oynanış aynı (tek çubuğu taşı, işlemi düzelt). 3/10: işlemin iki yanı terazide miktar olarak görünür
//    (onluk çubukları ve birlikler): sol kefe soldaki işlemin sonucu, sağ kefe sağdaki sayı. 4: işlem yanlışsa terazi eğik durur
//    (yazı yerine); çubuk taşındıkça terazi canlı oynar. 11: doğruda terazi dengelenir, kefeler parlar, işlem özeti çıkar.
//    1: soru amacı söyler (teraziyi dengele). 15: tuval 372 birim + Okti şeridi, tam genişlik (eskiden %86).
// =====================================================================================
const SC_PH=326,SC_CY=93,SC_TY=180,SC_DIG=[63,6,91,79,102,109,125,7,127,111],SC_MD={};SC_DIG.forEach((m,d)=>{SC_MD[m]=d});
// işlemin iki yanının değeri: [sol, sağ]; okunamayan (çubuğu eksik) ya da eksi çıkan yan null
function scYan(tok){let A="",B="",C="",op=0,gec=0;const bozuk=[false,false,false];
  tok.forEach(t=>{if(t.k==="op"){op=t.m===3?1:t.m===1?-1:0;gec=1}else if(t.k==="eq")gec=2;else{const d=SC_MD[t.m];if(d==null)bozuk[gec]=true;else if(gec===0)A+=d;else if(gec===1)B+=d;else C+=d}});
  let sol=!bozuk[0]&&!bozuk[1]&&op&&A&&B?(+A)+op*(+B):null;if(sol!=null&&sol<0)sol=null;return[sol,!bozuk[2]&&C?+C:null]}
// kefedeki miktar: onluk çubukları (10 bölmeli) ve birlikler; (cx, by) kefenin üst ortası
function scBlok(x,cx,by,v,halka){const on=Math.min(12,Math.floor(v/10)),bir=v-on*10>9&&on===12?9:v%10,wOn=on*9,wBir=bir?Math.min(3,bir)*9+1:0,ara=on&&bir?6:0,x0=cx-(wOn+ara+wBir)/2;
  x.save();for(let i=0;i<on;i++){const X=x0+i*9;x.fillStyle="#f59f00";x.beginPath();x.roundRect(X,by-40,7,40,2);x.fill();x.strokeStyle="rgba(120,70,0,.55)";x.lineWidth=1;x.stroke();x.strokeStyle="rgba(120,70,0,.4)";for(let q=1;q<10;q++){x.beginPath();x.moveTo(X,by-q*4);x.lineTo(X+7,by-q*4);x.stroke()}}
  for(let i=0;i<bir;i++){const X=x0+wOn+ara+(i%3)*9,Y=by-8-Math.floor(i/3)*9;x.fillStyle="#f59f00";x.beginPath();x.roundRect(X,Y,8,8,2);x.fill();x.strokeStyle="rgba(120,70,0,.55)";x.lineWidth=1;x.stroke()}
  if(halka){x.strokeStyle=halka;x.lineWidth=2.5;x.beginPath();x.roundRect(x0-5,by-46,wOn+ara+wBir+10,50,8);x.stroke()}x.restore()}
function scTerazi(x,cx,ac,sol,sag,o){o=o||{};const L=98,ty=SC_TY,ca=Math.cos(ac),sa=Math.sin(ac),uc=[{x:cx-L*ca,y:ty-L*sa},{x:cx+L*ca,y:ty+L*sa}];
  x.save();
  // ayak
  x.fillStyle="#8a5a2b";x.beginPath();x.moveTo(cx-7,ty);x.lineTo(cx+7,ty);x.lineTo(cx+13,ty+88);x.lineTo(cx-13,ty+88);x.closePath();x.fill();x.fillStyle="#6e4520";x.beginPath();x.roundRect(cx-44,ty+85,88,9,5);x.fill();
  // kefeler
  uc.forEach((u,k)=>{const py=u.y+54,v=k?sag:sol;x.strokeStyle="#6e4520";x.lineWidth=1.6;x.beginPath();x.moveTo(u.x,u.y);x.lineTo(u.x-60,py);x.moveTo(u.x,u.y);x.lineTo(u.x+60,py);x.stroke();
    x.fillStyle=o.ok?"#bff0d4":"#e9d7b0";x.strokeStyle=o.ok?"#22b573":"#8a5a2b";x.lineWidth=2;x.beginPath();x.moveTo(u.x-66,py);x.lineTo(u.x+66,py);x.quadraticCurveTo(u.x+50,py+15,u.x,py+15);x.quadraticCurveTo(u.x-50,py+15,u.x-66,py);x.closePath();x.fill();x.stroke();
    if(o.ortu){x.save();x.beginPath();x.moveTo(u.x-52,py);x.quadraticCurveTo(u.x-46,py-46,u.x,py-48);x.quadraticCurveTo(u.x+46,py-46,u.x+52,py);x.closePath();x.fillStyle="#2f9bb8";x.fill();x.strokeStyle="#1c6b82";x.lineWidth=2;x.stroke();x.clip();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=5;for(let q=-2;q<3;q++){x.beginPath();x.moveTo(u.x+q*9,py-52);x.lineTo(u.x+q*22,py+2);x.stroke()}x.restore();yazi(x,"?",u.x,py-20,26,"#fff",900)}
    else if(v==null)yazi(x,"?",u.x,py-18,24,"rgba(110,69,32,.75)",900);else if(v===0)yazi(x,"0",u.x,py-14,18,"rgba(110,69,32,.75)",900);else scBlok(x,u.x,py-1,v,o.agir===k?o.halka:null)});
  // kol
  x.strokeStyle="#6e4520";x.lineWidth=7;x.lineCap="round";x.beginPath();x.moveTo(uc[0].x,uc[0].y);x.lineTo(uc[1].x,uc[1].y);x.stroke();x.strokeStyle="#b98450";x.lineWidth=3;x.beginPath();x.moveTo(uc[0].x,uc[0].y);x.lineTo(uc[1].x,uc[1].y);x.stroke();
  x.fillStyle="#f6c445";x.strokeStyle="#6e4520";x.lineWidth=2;x.beginPath();x.arc(cx,ty,7,0,TAU);x.fill();x.stroke();x.restore()}
function scKur(sp,id){
  sar(sp,id,"geo",function(eski,f,A){const G=eski.call(this,f,A);G.cy=SC_CY;return G});
  sar(sp,id,"init",function(eski,f,S,A){const r=eski.call(this,f,S,A);S.zbAc=0;S.zbOk=0;S.failT=null;S.zbYan=null;try{f.celebMs=Math.max(f.celebMs||0,2400)}catch(e){}return r});
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f,W=A.W,now=simdi(),G=this.geo(f,A);
    // kum ve dalga
    {const g=x.createLinearGradient(0,0,0,A.H);g.addColorStop(0,"#f6e7bd");g.addColorStop(1,"#e2c58a");x.fillStyle=g;x.fillRect(0,0,W,A.H);
      x.fillStyle="rgba(42,159,214,.85)";x.beginPath();x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,10);for(let X=W;X>=0;X-=10)x.lineTo(X,14+Math.sin(X/24+now/330)*4);x.closePath();x.fill();x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=2.5;x.beginPath();for(let X=0;X<=W;X+=10)x.lineTo(X,16+Math.sin(X/24+now/330)*4);x.stroke();
      x.fillStyle="rgba(150,110,60,.25)";for(let k=0;k<60;k++){x.beginPath();x.arc((k*97)%W,30+(k*53)%(SC_PH-36),1.3,0,TAU);x.fill()}}
    // işlem (çubuklar)
    x.fillStyle="rgba(255,255,255,.4)";x.beginPath();x.roundRect(8,G.cy-58*G.sc-8,W-16,116*G.sc+16,16);x.fill();
    S.tok.forEach((t,i)=>{this.segs(t,G.xs[i],G.cy,G.sc).forEach(q=>{if(t.k==="eq")this.stick(x,q.s,"fixed");else if(t.m&q.bit)this.stick(x,q.s,"on");else if(S.held){const s=q.s;x.save();x.globalAlpha=.35+.3*Math.sin(S.t/7);x.strokeStyle="#fff6b0";x.lineWidth=14;x.lineCap="round";x.beginPath();x.moveTo(s[0],s[1]);x.lineTo(s[2],s[3]);x.stroke();x.restore();this.stick(x,q.s,"slot")}})});
    // terazi: çubuk taşındıkça canlı oynar
    const imza=S.tok.map(t=>t.m||0).join(),ilk=f.toks.map(t=>t.m||0).join()===imza&&!S.held;
    if(S.failT!=null){S.failT=null;S.zbYan={t0:now,imza};S.msg=null}
    if(S.zbYan&&(S.zbYan.imza!==imza||zbBit(S.zbYan,now)))S.zbYan=null;
    const Y=scYan(S.tok),sol=Y[0],sag=Y[1],okur=S.tok.every(t=>t.k!=="d"||SC_MD[t.m]!=null)&&S.tok.every(t=>t.k!=="op"||t.m===1||t.m===3),kotu=!S.locked&&!!S.zbYan;
    // terazi çubuk taşınınca örtülür, Tamam'da açılır: çubuk denerken cevap görünmez
    const ortu=!S.locked&&!ilk&&!(kotu&&okur&&sol!=null&&sag!=null),fark=!ortu&&sol!=null&&sag!=null?sag-sol:0,hedef=fark?Math.sign(fark)*clamp(.06+Math.abs(fark)*.012,.06,.15):0;
    S.zbAc+=(hedef-S.zbAc)*.1;if(S.locked&&!S.zbOk)S.zbOk=now;
    const p=.5+.5*Math.sin(now/150),ac=S.zbAc+Math.sin(now/700)*(fark?.008:.012);
    scTerazi(x,W/2,S.locked?S.zbAc:ac,sol,sag,{ok:S.locked,ortu,agir:kotu&&fark?(fark>0?1:0):-1,halka:"rgba(245,120,11,"+(.5+.5*p)+")"});
    // elde tutulan çubuk
    if(S.held){const t=S.tok[S.held.i],q=this.segs(t,G.xs[S.held.i],G.cy,G.sc).find(z=>z.bit===S.held.bit);let ss=q.s.map((v,k)=>k%2?v-6:v);if(S.drag&&Math.hypot(S.drag.x-S.drag.x0,S.drag.y-S.drag.y0)>14){const mx=(q.s[0]+q.s[2])/2,my=(q.s[1]+q.s[3])/2;ss=q.s.map((v,k)=>k%2?v-my+S.drag.y-20:v-mx+S.drag.x)}this.stick(x,ss,"held")}
    // alt yazı: yönlendirme, uyarı ya da (en sonda) işlem özeti
    const uyari=!S.locked&&S.msg&&S.t-S.msg.t<150&&!/^İşlem hâlâ/.test(S.msg.m)?S.msg.m:null,ay=SC_PH-26;
    if(S.locked)tip(x,f.solTxt,W/2,ay,W,18);else if(uyari)tip(x,uyari,W/2,ay,W,13);else if(S.held)tip(x,"Çubuk elinde: boş yere dokun",W/2,ay,W,13);
    else if(kotu)tip(x,!okur?"Bu bir sayı olmadı, terazi tartamaz.":sol==null?"Bu çıkarma yapılamaz, terazi tartamaz.":"Terazi eğik kaldı. İki yan eşit değil.",W/2,ay,W,14);else if(S.moved)tip(x,"Terazi örtüldü. İki yan eşit oldu mu?",W/2,ay,W,14);else tip(x,"Çubuğu denemeden önce iki yanı hesapla.",W/2,ay,W,14)});
  return true}
YAMA.scub2={s:[2],kur:scKur,H:SC_PH};
// 9: bir turun sonucu sonrakinin ilk sayısıdır (topla, çıkar, topla, çıkar). Çubuk önce aynı rakamda, sonra iki rakam arasında taşınır
function scTok(a,op,b,c){const R=v=>String(v).split("").map(q=>({k:"d",m:SC_DIG[+q]}));return R(a).concat({k:"op",m:op>0?3:1},R(b),{k:"eq"},R(c))}
// çözümden bir çubuk geri taşınarak kurulan bozuk işlemler; ilk n0 parça (zincirin sayısı) bozulmaz, işaret değişmez
// tek çubukla kaç doğru işlem kurulabilir (işaretin çubuğu da taşınabilir)
function scCoz(T){let c=0;const B=t=>t.k==="d"?[1,2,4,8,16,32,64]:t.k==="op"?[1,2]:[];T.forEach((a,i)=>B(a).forEach(p=>{if(!(a.m&p))return;T.forEach((b,j)=>B(b).forEach(q=>{if((i===j&&p===q)||((i===j?a.m&~p:b.m)&q))return;const N=T.map(z=>Object.assign({},z));N[i].m&=~p;N[j].m|=q;const y=scYan(N);if(y[0]!=null&&y[0]===y[1])c++}))}));return c}
function scBoz(T,n0,ayni){const L=[],B=[1,2,4,8,16,32,64],ok=t=>SC_MD[t.m]!=null;T.forEach((a,i)=>{if(a.k!=="d"||i<n0)return;B.forEach(p=>{if(!(a.m&p))return;T.forEach((b,j)=>{if(b.k!=="d"||j<n0||(i===j)!==ayni)return;B.forEach(q=>{if(p===q||(i===j?a.m&~p:b.m)&q)return;const N=T.map(z=>Object.assign({},z));N[i].m&=~p;N[j].m|=q;if(!ok(N[i])||!ok(N[j]))return;const y=scYan(N),bas=(k)=>N[k].k==="d"&&N[k].m===63&&N[k+1]&&N[k+1].k==="d"&&(k===0||N[k-1].k!=="d");if(N.some((z,k)=>bas(k))||y[0]==null||y[0]===y[1]||scCoz(N)!==1)return;L.push(N)})})})});return L}
VERI.scub2=F=>{const r=zbRas("scub2");for(let d=0;d<4000;d++){const a=zbRi(r,5,9),b=zbRi(r,11-a>2?11-a:3,9),c1=a+b,b2=zbRi(r,c1-9>3?c1-9:3,9),c2=c1-b2,b3=zbRi(r,Math.max(3,12-c2),9),c3=c2+b3,b4=zbRi(r,3,8),c4=c3-b4;if(c1>16||c2<3||c3<13||c3>18||c4<4||b===b3||b2===b4)continue;
    const P=[[a,1,b,c1,0,true],[c1,-1,b2,c2,2,true],[c2,1,b3,c3,1,false],[c3,-1,b4,c4,2,false]],B=P.map(q=>{const T=scTok(q[0],q[1],q[2],q[3]),L=scBoz(T,q[4],q[5]);return L.length?{T,z:L[zbRi(r,0,L.length-1)]}:null});if(B.some(z=>!z))continue;
    /* 3. tur kolay: çubuk aynı rakamın içinde yer değiştirir (Sinan hoca, 30.12) */let k3=null;for(let q=9;q>2&&!k3;q--){const s=c2+q;if(q===c2||q===b||q===b2||s<11||s>18)continue;const T=scTok(c2,1,q,s),z=scBoz(T,1,true).find(z=>z.every(t=>t.k!=="d"||t.m!==63));if(z){k3=z;P[2]=[c2,1,q,s];B[2]={T,z}}}if(!k3)continue;
    const Q=["Okti kefelere eşit yük koyacak ama işlemi yanlış yazdı. Bir çubuğu taşı, teraziyi dengele.","Bir çubuğun yerini değiştirerek işlemi düzelt.","Kefede "+c2+" yük var, üstüne yenisi geldi. Bir çubuğun yerini değiştir, işlem doğru olsun.",(()=>{const N=T=>{const R=[""];T.forEach(t=>{if(t.k==="d")R[R.length-1]+=SC_MD[t.m];else R.push("")});return R},n=N(B[3].z);return zbDen(+n[0])+" "+n[1]+" çıkarılmış, yanlışlıkla "+n[2]+" bulunmuş. İşlemdeki bir çubuğun yerini değiştirerek işlemi doğru hâle getir, terazi dengeye gelsin."})()],
      I=["Çubuk aynı rakamın içinde yer değiştirecek. Önce iki yanı hesapla.","İlk sayı doğru. Çubuğu bir rakamın içinde boş yere kaydır.","İlk sayı doğru. Çubuk aynı rakamın içinde yer değiştirecek.","İlk sayı doğru. Çubuğu bir rakamdan öbürüne taşı, iki yanı hesapla."];
    zbTur(F,P.map((q,i)=>{const s=q[0]+(q[1]>0?" + ":" − ")+q[2]+" = "+q[3];return{toks:B[i].z,sol:B[i].T,solTxt:s,a:"cubuk-"+B[i].z.map(t=>t.m||0).join("."),t:q[1]>0?"Toplama (20)":"Çıkarma (20)",q:Q[i],hint:I[i],ansTxt:"Doğru işlem: "+s}}));return}
  throw new Error("scub2 turu yok")};

// =====================================================================================
// 6) DALGIÇ DERİNLİĞİ (dalgic)
//    1: dalgıcın bir amacı var: her turda bir inci arar; bulunan inciler üstte birikir (dört inci).
//    9/18: turlar birbirine bağlı ve cümleler farklı: dalgıç bir önceki turun derinliğinde başlar, sıradaki inci
//          "20 metre daha derinde" ya da "10 metre yukarıda"dır (hedef derinlikler aynı; yalnız başlangıç ve soru cümlesi değişir).
//    4: yanlış derinlikte yazı yerine dalgıç inci bulamaz ve hangi yöne gideceğini söyler. 11: doğruda inci çıkar, yerine uçar.
//    15: tuval 372 birim + Okti şeridi, tam genişlik (eskiden %84); cetvel aralığı ≈19 px (eskiden ≈17,6).
// =====================================================================================
const DG_PH=372,DG_T=66,DG_B=272,DG_X=96,DG_YUVA=k=>({x:246+k*34,y:28});
function dgKur(sp,id){
  sar(sp,id,"Y",function(eski,S,A,v){const f=S.f;return DG_T+(v-f.lo)/(f.hi-f.lo)*(DG_B-DG_T)});
  sar(sp,id,"set",function(eski,p,S,A){const f=S.f;let v=f.lo+(p.y-DG_T)/(DG_B-DG_T)*(f.hi-f.lo);const st=f.step||1;v=Math.round(v/st)*st;S.v=clamp(v,f.lo,f.hi)});
  sar(sp,id,"init",function(eski,f,S,A){const r=eski.call(this,f,S,A);S.zbTr=null;S.zbBad=null;S.zbOk=0;try{f.celebMs=Math.max(f.celebMs||0,2700)}catch(e){}return r});
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f,W=A.W,now=simdi(),py=this.Y(S,A,S.v),tr=game.tries||0;
    if(S.zbTr==null)S.zbTr=tr;if(tr>S.zbTr){S.zbTr=tr;if(!S.locked&&S.v!==f.a)S.zbBad={v:S.v,t0:now}}
    if(S.zbBad&&(S.zbBad.v!==S.v||S.locked))S.zbBad=null;
    if(S.locked&&!S.zbOk)S.zbOk=now;
    {const S2=Object.create(S);S2.locked=false;eski.call(this,x,S2,A)}                 // cetvel ve dalgıç (üst yazı ve "Derinlik" etiketi çizilmez)
    if(S.locked&&now-S.zbOk>900)tip(x,String(f.ansTxt)===String(f.a)?f.a+" metre":f.ansTxt,278,DG_PH-28,196,15);
    // dalgıcın kabarcıkları
    for(let q=0;q<3;q++){const u=(now/1500+q/3)%1;kabarcik(x,DG_X+62+Math.sin(u*9+q)*4,py-34-u*46,2+u*2.5,1-u)}
    // inci yuvaları: önceki turlarda bulunanlar dolu
    const bulunan=Math.min(4,game.i||0),tOk=S.locked?now-S.zbOk:-1;
    for(let k=0;k<4;k++){const b=DG_YUVA(k);x.save();x.fillStyle="rgba(255,255,255,.16)";x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=1.6;x.setLineDash(k<bulunan||(k===bulunan&&tOk>1300)?[]:[3,3]);x.beginPath();x.arc(b.x,b.y,15,0,TAU);x.fill();x.stroke();x.restore();
      if(k<bulunan||(k===bulunan&&tOk>1300))img(x,"e_1f9aa",b.x,b.y+13,26)}
    // doğru: inci dalgıcın yanında belirir, sonra yuvasına uçar
    if(tOk>=0&&tOk<=1300){const a={x:DG_X+146,y:py+18},b=DG_YUVA(Math.min(3,bulunan)),u=yum((tOk-550)/750),cx=a.x+(b.x-a.x)*u,cy=a.y+(b.y+13-a.y)*u-Math.sin(u*Math.PI)*24,w=(tOk<300?40*yum(tOk/300):40)-14*u;
      x.save();const g=x.createRadialGradient(cx,cy-w/2,2,cx,cy-w/2,w);g.addColorStop(0,"rgba(255,244,170,.9)");g.addColorStop(1,"rgba(255,244,170,0)");x.fillStyle=g;x.beginPath();x.arc(cx,cy-w/2,w,0,TAU);x.fill();x.restore();img(x,"e_1f9aa",cx,cy,w)}
    // yanlış: dalgıç inci bulamaz, yönü söyler
    if(S.zbBad&&now-S.zbBad.t0<5200){const by=clamp(py+4,84,300);balonOrta(x,286,by,S.v<f.a?"Burada inci yok. Daha aşağıda!":"Burada inci yok. Daha yukarıda!",DG_X+86,py+10,150)}});
  return true}
YAMA.dalgic={s:[2],kur:dgKur,H:DG_PH};
// tur verisi (oyun başlarken, game.facts üzerinde; dailyFacts'e dokunulmaz): turlar birbirine bağlanır
Object.assign(VERI,{bbal2:F=>{const r=zbRas("bbal2"),o=zbKar(r,[1,2,3,4,5,6,7,8,9]).slice(0,4),v=o.map(q=>q*10+zbRi(r,1,9)),ayni=(q,D)=>{let w;do w=Math.floor(q/10)*10+zbRi(r,1,9);while(D.includes(w));return w};
    const u=v[zbRi(r,0,1)],w=v[zbRi(r,2,3)],V3=[u,w];V3.push(ayni(u,V3));V3.push(ayni(w,V3));const V4=V3.concat(ayni(u,V3));
    const a=bbTur(r,v.slice(0,3),0),b=bbTur(r,v,0,a.nd),c=bbTur(r,V3,1,b.nd),d=bbTur(r,V4,0,c.nd),Q=["Büyük sayılı balık, küçük sayılı balığı yer. Okların yönüne dikkat ederek sayıları balıklara yerleştir.","Yeni bir balık geldi! Kartları yerleştir, her balığın oku kendinden küçüğe gitsin.","İki balığın sayısı değişti, sayılar birbirine yaklaştı. Okları izle, kartları yeniden yerleştir.","Beşinci balık da geldi! Kartları yerleştir, her ok büyük sayıdan küçüğe gitsin."],
      H=["Ok, büyük sayıdan küçük sayıya gider.","Hiç ok gelmeyen balık en büyük sayıyı alır. Oradan okları izle.","Onlukları aynıysa birliklere bak.","Önce en büyük sayının, sonra en küçük sayının yerini bul."],K=["Üç balık","Dört balık","Yakın sayılar","Beş balık"];
    zbTur(F,[a,b,c,d].map((z,i)=>Object.assign({},z.o,{q:Q[i],hint:H[i],t:K[i]})))},
  dalgic:F=>{const n=Math.min(4,F.length);for(let i=n-1;i>=1;i--){const o=F[i-1],f=F[i];if(!f||!o||f._sozel||f.fin||o._sozel||typeof f.a!=="number"||typeof o.a!=="number"||f.a===o.a||f.start)continue;
      const s=o.a,d=Math.abs(f.a-s),in_=f.a>s,q=in_?(i%2?`Dalgıç ${s} metrede. Sıradaki inci ${d} metre daha derinde. Dalgıcı götür.`:`Sıradaki inci ${d} metre daha aşağıda. Dalgıcı ${s} metreden oraya indir.`):(i%2?`Dalgıç ${s} metrede. Sıradaki inci ${d} metre yukarıda. Dalgıcı götür.`:`Sıradaki inci ${d} metre yukarıda. Dalgıcı ${s} metreden oraya çıkar.`);
      F[i]=Object.assign({},f,{start:s,q,ansTxt:in_?`${s} + ${d} = ${f.a}`:`${s} − ${d} = ${f.a}`})}
    const f0=F[0];if(f0&&!f0._sozel&&!f0.fin&&!f0.start&&typeof f0.a==="number")F[0]=Object.assign({},f0,{q:`İnci ${f0.a} metre derinlikte. Dalgıcı oraya indir.`})}});

// =====================================================================================
// 7) DENİZ CETVELİ (dcetvel) — Ajan 4'ün yarım kalan düzeltmesinin üstüne (zb4: canlı "Uzunluk: n cm" etiketi kalkmıştı)
//    1/8: yolun bir sahibi var: yengeç. Çocuk yengece istenen uzunlukta yol gerer; yengeç ilk çivide bekler.
//    4: yanlışta yengeç yolu santim santim yürür (1, 2, 3 …), sonunda yolun boyunu söyler ("Bu yol 5 cm. Kısa kaldı!").
//    11: doğruda aynı yürüyüş yeşil sayılır, yengeç zıplar. Sayı etiketleri cetvelin rakamlarına binmez (üst sırada alta yazılır).
//    7: hiç çivi seçilmeden Tamam'a basmak artık yanlış deneme sayılmaz (uyarı çıkar).
// =====================================================================================
const DC_AD=240;                      // yengecin bir santimi yürüme süresi (ms)
function dc6Kur(sp,id){
  sar(sp,id,"peg",function(eski,S,A,i){if(!S.f||S.f.mode!=="len")return eski.call(this,S,A,i);const c=i%S.cols,r=Math.floor(i/S.cols);return{x:34+c*39,y:88+r*39,c,r}});   // iki yönde de 1 cm = 39 birim
  sar(sp,id,"init",function(eski,f,S,A){const A2=Object.create(A);A2.btn=function(txt,fn,cls){return A.btn(txt,/^Tamam/.test(String(txt))?function(){if(!S.locked&&S.zbOn&&S.sel.join(",")===S.zbOn){S.msg={t:S.t,m:"Bu eski yol. Önce yolu uzat."};ses("pop");return}if(!S.locked&&S.f&&S.f.mode==="len"&&(!S.sel||S.sel.length<2)){S.msg={t:S.t,m:"Önce çivilere sırayla dokun, yolu ger"};ses("pop");return}return fn.apply(this,arguments)}:fn,cls)};
    const r=eski.call(this,f,S,A2);S.zb6Bad=null;S.zb6Ok=0;if(f.zbYol){S.sel=f.zbYol.slice();S.zbOn=S.sel.join(",")}else S.zbOn=null;try{if(f.mode==="len")f.celebMs=Math.max(f.celebMs||0,f.target*DC_AD+1500)}catch(e){}return r});
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f,now=simdi(),imza=S.sel.join(",");
    if(f.mode!=="len")return eski.call(this,x,S,A);
    const m0=S.msg&&/^Uzunluk (\d+) cm, /.exec(S.msg.m);if(m0){S.zb6Bad={imza,t0:now,len:+m0[1]};S.msg=null}
    if(S.zb6Bad&&(imza!==S.zb6Bad.imza||zbBit(S.zb6Bad,now)))S.zb6Bad=null;
    if(S.locked&&!S.zb6Ok)S.zb6Ok=now;
    {const S2=Object.create(S);S2.locked=false;S2.zbBad=null;S2.zbOk=0;const g0=window.gBlock,l0=window.label;window.gBlock=function(xx,X,Y,w,h){const a=Array.prototype.slice.call(arguments);if(X===14&&Y===48&&h===232)a[4]=214;return g0.apply(this,a)};window.label=function(xx,t,px,py,s){const a=Array.prototype.slice.call(arguments);if(py===296&&s===14)return;if(py===58&&s===11){a[3]=61;a[4]=15;a[5]="#fff";const m=/^(\d+) cm$/.exec(String(t));if(m){a[1]=m[1];a[2]=px+6;l0.call(this,xx,"cm",px+13,75,13.2,"#fff")}}return l0.apply(this,a)};try{eski.call(this,x,S2,A)}finally{window.gBlock=g0;window.label=l0}}      // tahta ve lastik (Ajan 4'ün sayım katmanı ve üst yazı kapalı)
    const P=this.measure(S,A).P,U=[];for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k],n=Math.abs(a.c-b.c)+Math.abs(a.r-b.r);if(a.c!==b.c&&a.r!==b.r)continue;for(let q=0;q<n;q++)U.push({x:a.x+(b.x-a.x)*(q+.5)/n,y:a.y+(b.y-a.y)*(q+.5)/n,x0:a.x+(b.x-a.x)*q/n,y0:a.y+(b.y-a.y)*q/n,x1:a.x+(b.x-a.x)*(q+1)/n,y1:a.y+(b.y-a.y)*(q+1)/n,yatay:a.r===b.r,r:a.r,c:a.c})}
    const t0=S.locked?S.zb6Ok:S.zb6Bad?S.zb6Bad.t0:0,col=S.locked?"#22b573":"#f59e0b",gec=t0?now-t0:0,s=t0?Math.min(U.length,gec/DC_AD):0,bitti=!!t0&&gec>=U.length*DC_AD;
    if(S.locked&&P.length>1){x.save();x.strokeStyle="#22b573";x.lineWidth=5;x.lineJoin="round";x.lineCap="round";x.beginPath();P.forEach((q,k)=>k?x.lineTo(q.x,q.y):x.moveTo(q.x,q.y));x.stroke();x.restore()}
    // sayım: yengecin geçtiği her santim numaralanır; numaralar köşede yolun dış yanında durur
    const ox=U.reduce((s,u)=>s+u.x,0)/(U.length||1),oy=U.reduce((s,u)=>s+u.y,0)/(U.length||1);
    if(t0)for(let i=0;i<Math.min(S.locked?U.length:3,Math.floor(s+.35));i++){const u=U[i],ux=u.x+(u.yatay?0:(ox>u.x+1||u.c>7?-17:17)),uy=u.y+(u.yatay?(oy>=u.y-1&&u.r>0||u.r>3?-17:17):0);x.save();x.fillStyle="#fff";x.strokeStyle=col;x.lineWidth=2;x.beginPath();x.arc(ux,uy,10,0,TAU);x.fill();x.stroke();x.restore();yazi(x,String(i+1),ux,uy+.5,13.4,"#22314d",900)}
    // yengeç
    let cx=60+Math.sin(now/1100)*26,cy=316,zip=0;
    if(P.length){cx=P[0].x;cy=P[0].y+11}
    if(t0&&U.length){const i=Math.min(U.length-1,Math.floor(s)),u=U[i],fr=clamp(s-i,0,1);cx=u.x0+(u.x1-u.x0)*fr;cy=u.y0+(u.y1-u.y0)*fr+11;if(!bitti)zip=-Math.abs(Math.sin(s*Math.PI))*3;else if(S.locked)zip=-Math.abs(Math.sin((gec-U.length*DC_AD)/160))*7}
    else cy+=Math.sin(now/500)*1.2;
    const bek=!t0;golge(x,cx,cy,34,.25);img(x,"hr_crab",cx,cy+zip-(bek?Math.abs(Math.sin(now/210))*4:0),bek?42:34,{rot:bek?Math.sin(now/210)*.17:0});   // beklerken kıskaç oynatır
    if(bitti&&U.length){const e=P[P.length-1],tt=U.length+" cm";if(S.locked){x.save();x.font="900 15px Nunito, sans-serif";const w=x.measureText(tt).width+18,bx=clamp(e.x,w/2+18,A.W-w/2-18),by=e.y+34;x.fillStyle=col;x.beginPath();x.roundRect(bx-w/2,by-12,w,24,12);x.fill();x.restore();yazi(x,tt,bx,by+.5,15,"#fff",900)}
      if(S.zb6Bad&&gec<U.length*DC_AD+4600)balonOrta(x,clamp(cx+(cx>A.W/2?-64:64),92,A.W-92),e.y+54,U.length<f.target?"Yol kısa kaldı. Araları say!":"Yol uzun oldu. Araları say!",cx,cy+3,170)}});
  return false}
YAMA.dcetvel={s:[2],kur:dc6Kur,H:326};
// 9: yol turdan tura uzar; önceki yol çivilerde gerili durur
VERI.dcetvel=F=>{const r=zbRas("dcetvel"),a=zbRi(r,4,5),b=a+2,c=b+(b===6?3:zbRi(r,2,3)),e=c+zbRi(r,2,3),P=(q,w)=>w*9+q;
  zbTur(F,[{target:a,t:"cm uzunluk",q:"Yengeç yürüyüşe çıkacak. Ona "+a+" cm uzunluğunda düz bir yol yap.",hint:"İki çivinin arası 1 cm. Çivileri değil, araları say.",ansTxt:a+" cm"},
    {target:b,t:"cm uzunluk",zbYol:[P(0,1),P(a,1)],q:"Yengecin yolunu 2 cm uzat. Yol yine düz olsun.",hint:"Eski yol "+a+" cm. Üstüne 2 ara daha ekle.",ansTxt:a+" + 2 = "+b+" cm"},
    {target:c,t:"Uzun çizgi",zbYol:[P(0,1),P(b,1)],q:"Yol toplam "+c+" cm olacak ama düz sığmıyor. Köşe yap, yolu uzat.",hint:"Eski yol "+b+" cm. Köşeden sonra kaç ara daha gerekir?",ansTxt:b+" + "+(c-b)+" = "+c+" cm"},
    {target:e,t:"Uzun çizgi",zbYol:[P(0,1),P(b,1),P(b,1+c-b)],q:"Yengeç daha uzağa gidecek. Yola yeni bir köşe ekle, toplam "+e+" cm olsun.",hint:"Eski yolun uzunluğunu say, "+e+" olana kadar ekle.",ansTxt:c+" + "+(e-c)+" = "+e+" cm"}].map(o=>Object.assign({mode:"len",a:"ok",ask:o.q},o)))};


// =====================================================================================
// 8) DALIŞ SAATİ (dsaat)
//    5/12: canlı dijital gösterge ("05:00") kalktı; çocuk saati akrep ve yelkovana bakarak kurar.
//    6/15: dört ok düğmesi kalktı (akrep ve yelkovan parmakla çevrilir; kadrana dokunmak da olur): tuval tam genişlikte,
//          saat %30 büyüdü, Tamam ilk ekranda (eskiden tuval %70'e küçülüyordu).
//    4: yanlışta "Akrep saati, yelkovan dakikayı gösterir" yazısı yerine Okti kurulan saati okur ("Saat 7. Dalış saati değil!").
//    11: doğruda saatin zili çalar (sallanır, ses dalgaları), Okti "Dalış zamanı!" der.
// =====================================================================================
const DS_I={1:"i",2:"yi",3:"ü",4:"ü",5:"i",6:"yı",7:"yi",8:"i",9:"u",10:"u",11:"i",12:"yi"},DS_E={1:"e",2:"ye",3:"e",4:"e",5:"e",6:"ya",7:"ye",8:"e",9:"a",10:"a",11:"e",12:"ye"};
function dsOku(h,m){h=((h-1)%12+12)%12+1;const s=h%12+1;return m===0?"Saat "+h+".":m===30?"Saat "+h+" buçuk.":m===15?"Saat "+h+"'"+DS_I[h]+" çeyrek geçiyor.":m===45?"Saat "+s+"'"+DS_E[s]+" çeyrek var.":"Yelkovan tam yerinde değil."}
function dsKur(sp,id){
  sar(sp,id,"init",function(eski,f,S,A){const A2=Object.create(A);A2.btn=function(txt,fn,cls){if(/Akrep|Yelkovan/.test(String(txt)))return document.createElement("button");return A.btn(txt,fn,cls)};
    const r=eski.call(this,f,S,A2);try{A.bar.classList.remove("pm2")}catch(e){}S.zbBad=null;S.zbOk=0;try{f.celebMs=Math.max(f.celebMs||0,2400)}catch(e){}return r});
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f,W=A.W,now=simdi(),cx=W/2,cy=150,R=86;
    if(S.msg&&S.msg.m===undefined){S.zbBad={h:S.h,m:S.m,t0:now};S.msg=null}
    if(S.zbBad&&(S.zbBad.h!==S.h||S.zbBad.m!==S.m))S.zbBad=null;
    if(S.locked&&!S.zbOk)S.zbOk=now;
    // eski çizim: dijital gösterge (kutu ve yazı) çizilmez
    {const L0=window.label,rr=x.roundRect;window.label=function(xx,t){if(typeof t==="string"&&/^\d\d:\d\d$/.test(t))return;return L0.apply(this,arguments)};x.roundRect=function(px,py,w,h){if(w===104&&h===34)return;return rr.apply(this,arguments)};
      try{eski.call(this,x,S,A)}finally{window.label=L0;if(Object.prototype.hasOwnProperty.call(x,"roundRect"))delete x.roundRect;if(x.roundRect!==rr)x.roundRect=rr}}
    {const pg=x.createLinearGradient(cx-6,0,cx+6,0);pg.addColorStop(0,"#6f767c");pg.addColorStop(.5,"#b9c0c6");pg.addColorStop(1,"#5b646d");x.fillStyle=pg;x.fillRect(cx-5,A.H-46,10,48)}     // direk kuma kadar iner
    // zil: saatin tepesinde; doğruda çalar
    const tOk=S.locked?now-S.zbOk:-1,sal=tOk>=0?Math.sin(tOk/60)*.35*Math.max(0,1-tOk/2200):0;
    img(x,"hr_bell",cx,cy-R+4,34,{rot:sal});
    if(tOk>=0&&tOk<2200){x.save();x.strokeStyle="rgba(255,236,150,"+(.9*(1-tOk/2200))+")";x.lineWidth=3;x.lineCap="round";for(let q=0;q<2;q++){const rr2=26+q*10+((tOk/14)%10);[-1,1].forEach(yn=>{x.beginPath();x.arc(cx,cy-R-14,rr2,yn>0?-.9:Math.PI+.2,yn>0?-.2:Math.PI+.9);x.stroke()})}x.restore()}
    // tutma topları hafifçe atar (çevrilebildiği anlaşılsın)
    if(!S.locked&&!S.grab){const ha=((S.h%12)+S.m/60)*Math.PI/6-Math.PI/2,ma=S.m*Math.PI/30-Math.PI/2,pu=.5+.5*Math.sin(now/420);x.save();x.strokeStyle="rgba(255,255,255,"+(.25+.35*pu)+")";x.lineWidth=2;[[ma,R*.8],[ha,R*.5]].forEach(([an,L])=>{x.beginPath();x.arc(cx+Math.cos(an)*L,cy+Math.sin(an)*L,14+3*pu,0,TAU);x.stroke()});x.restore()}});
  return true}
YAMA.dsaat={s:[2],kur:dsKur,H:300,
  ust(x,S,A){const f=S.f,W=A.W,now=simdi(),ok=S.locked,bad=S.zbBad&&now-S.zbBad.t0<9000?S.zbBad:null;
    oktiSerit(x,W,A.H,72,ok?"Dalış zamanı!":bad?dsOku(bad.h,bad.m)+" Dalış saati değil!":"Akrebi ve yelkovanı parmağınla çevir.",{w:54,cx:46,mood:ok?"wow":"happy",hop:ok?now-S.zbOk:0})}};

// =====================================================================================
// 9) DENİZ KABUĞU AYNA (dkatla)
//    4: yanlışta "Aynaya uzaklıkları aynı olmalı" yazısı yerine hata sahnede: yeri yanlış kabuk ve görüntüsü eksik kabuk turuncu halka alır;
//       aynaya uzaklıklar adım adım sayılır (1, 2 …), iki yandaki adım sayısının farkı görünür; kabuk nedenini söyler.
//    11: doğruda her kabuk görüntüsüyle sırayla birleşir (aynadan geçen ışık), ikisi de parlar. 18: dört turda dört ayrı ipucu.
// =====================================================================================
function yildiz(x,cx,cy,r,al){x.save();x.globalAlpha*=al==null?1:al;x.fillStyle="#fff7c2";x.beginPath();for(let q=0;q<8;q++){const an=q*Math.PI/4,rr=q%2?r*.35:r;x.lineTo(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr)}x.closePath();x.fill();x.restore()}
function dkKur(sp,id){
  sar(sp,id,"init",function(eski,f,S,A){const r=eski.call(this,f,S,A);S.zbBad=null;S.zbOk=0;try{f.celebMs=Math.max(f.celebMs||0,f.cells.length*280+1500)}catch(e){}return r});
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f,W=A.W,now=simdi(),n=f.n,mid=(n-1)/2,v=f.axis!=="h",imza=[...S.on].sort().join("|");
    if(S.msg&&S.msg.m==="Aynaya uzaklıkları aynı olmalı"){S.zbBad={imza,t0:now};S.msg=null}
    if(S.zbBad&&imza!==S.zbBad.imza)S.zbBad=null;
    if(S.locked&&!S.zbOk)S.zbOk=now;
    eski.call(this,x,S,A);
    const kutu=(r,c)=>this.cell(A,r,c),mer=(r,c)=>{const b=kutu(r,c);return{x:b.x+b.w/2,y:b.y+b.h/2}},ayna=g=>v?[g[0],n-1-g[1]]:[n-1-g[0],g[1]],anah=g=>g[0]+","+g[1],p=.5+.5*Math.sin(now/150);
    const halka=(g,col)=>{const b=kutu(g[0],g[1]);x.save();x.strokeStyle=col;x.lineWidth=3;x.beginPath();x.roundRect(b.x+1,b.y+1,b.w-2,b.h-2,9);x.stroke();x.restore()};
    // aynadan kabuğa adımlar: her kare bir adım, numaralı yaylar
    const adim=(g,col)=>{const d=Math.abs((v?g[1]:g[0])-mid),yon=Math.sign((v?g[1]:g[0])-mid);let a=mer(v?g[0]:mid,v?mid:g[1]);if(v)a.x+=yon*13;else a.y+=yon*13;
      for(let k=1;k<=d;k++){const b=mer(v?g[0]:mid+yon*k,v?mid+yon*k:g[1]),mx=(a.x+b.x)/2,my=(a.y+b.y)/2,kx=v?mx:mx-20,ky=v?my-22:my;
        x.save();x.strokeStyle=col;x.lineWidth=2.5;x.lineCap="round";x.beginPath();x.moveTo(a.x,a.y-(v?13:0));x.quadraticCurveTo(kx,ky-(v?13:0),b.x,b.y-(v?13:0));x.stroke();x.fillStyle="#fff";x.strokeStyle=col;x.lineWidth=2;x.beginPath();x.arc(kx,ky-(v?8:0),8,0,TAU);x.fill();x.stroke();x.restore();yazi(x,String(k),kx,ky-(v?7.5:-.5),11,"#22314d",900);a=b}};
    if(S.zbBad){const wantK=new Set(f.cells.map(g=>anah(ayna(g)))),fazla=[...S.on].map(k=>k.split(",").map(Number)).filter(g=>!wantK.has(anah(g))),eksik=f.cells.filter(g=>!S.on.has(anah(ayna(g)))),col="rgba(245,120,11,"+(.55+.45*p)+")";
      fazla.forEach(g=>halka(g,col));eksik.forEach(g=>halka(g,col));
      let soz=null;
      if(fazla.length){const e=fazla[0],hat=v?e[0]:e[1],es=f.cells.filter(g=>(v?g[0]:g[1])===hat);adim(e,"#f59e0b");es.forEach(g=>adim(g,"#4dabf7"));soz={g:e,m:es.length?"Aynaya uzaklığım eşiminkiyle aynı değil!":"Bu sırada eşim yok!"}}
      else if(eksik.length){const g=eksik[0];adim(g,"#4dabf7");soz={g,m:"Görüntüm eksik!"}}
      if(soz&&now-S.zbBad.t0<5200){const b=kutu(soz.g[0],soz.g[1]),ust=kutu(0,0).y,alt=kutu(n-1,n-1),yukari=soz.g[0]<n/2;balonOrta(x,W/2,yukari?ust-24:alt.y+alt.h+34,soz.m,b.x+b.w/2,yukari?b.y+4:b.y+b.h-4,300)}}
    // doğru: her kabuk görüntüsüyle birleşir
    if(S.locked){const t=now-S.zbOk,L=f.cells.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);L.forEach((g,i)=>{const u=(t-i*280)/420;if(u<=0)return;const a=mer(g[0],g[1]),b=mer(...ayna(g)),e=yum(u);
        x.save();x.strokeStyle="rgba(255,247,194,"+(u<1?.9:.45)+")";x.lineWidth=3;x.lineCap="round";x.setLineDash([2,6]);x.beginPath();x.moveTo(a.x,a.y);x.lineTo(a.x+(b.x-a.x)*e,a.y+(b.y-a.y)*e);x.stroke();x.restore();
        const pr=u<1.6?1:.6+.4*Math.sin(now/200+i);yildiz(x,a.x+13,a.y-13,7*pr,1);if(u>=1)yildiz(x,b.x+13,b.y-13,7*pr,1)})}});
  return false}
YAMA.dkatla={s:[1],kur:dkKur};
VERI.dkatla=F=>{const H=[null,"Görüntü, kabuğun tam karşısında ve aynı hizada durur.","Aynaya değen kabuğun görüntüsü de aynaya değer.","Önce aynaya yakın kabukların görüntüsünü koy, sonra uzaktakilerin."];for(let i=1;i<Math.min(4,F.length);i++){const f=F[i];if(f&&!f._sozel&&!f.fin&&Array.isArray(f.cells)&&H[i])F[i]=Object.assign({},f,{hint:H[i]})}};

// =====================================================================================
// 10) MERCAN BOYAMA (dboya)
//    1: amaç: Okti sayarak zıplayacak; basacağı taşlar boyalı olmalı (soru cümlesi + sahne).
//    13: her taşta soluk bir mercan durur; taş boyanınca mercan canlanır (adında mercan vardı, sahnede yoktu).
//    4/8/11: Tamam'a basınca Okti kurala göre taştan taşa zıplar, saydığı sayılar altta dizilir. Boyanmamış taş onu taşımaz,
//            geri seker ("8 boyanmamış!"); fazladan boyalı taşlar turuncu yanar ("13'e basmadım!"). Hüküm Okti durunca verilir.
//    Hiç taş boyanmadan Tamam'a basılırsa deneme sayılmaz. 9: turlar adım büyüyecek biçimde sıralanır (birer, ikişer, beşer).
// =====================================================================================
const DB_E=n=>n+"'"+(n===10?"a":n===20?"ye":({1:"e",2:"ye",3:"e",4:"e",5:"e",6:"ya",7:"ye",8:"e",9:"a"})[n%10]);
const SOLUK={};
function soluk(k){if(SOLUK[k])return SOLUK[k];const im=IM(k);if(!im)return null;
  try{const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext("2d");x.drawImage(im,0,0);const D=x.getImageData(0,0,c.width,c.height),d=D.data;
    for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const g=(.3*d[i]+.59*d[i+1]+.11*d[i+2])*.42+128;d[i]=g;d[i+1]=g+4;d[i+2]=g+12}
    x.putImageData(D,0,0);return SOLUK[k]=c}catch(e){return null}}
function dbKur(sp,id){
  const ev=A=>({x:40,y:A.H-9,ev:1});
  const tas=(A,n)=>{const b=sp.cell(A,n);return{x:b.x+b.w/2,y:b.y+b.h/2+19}};
  // Okti'nin yolu: hedef sayılar küçükten büyüğe; boyanmamış ilk taşta geri seker
  const basla=(S,A,f,fn)=>{const T=f.set.slice().sort((a,b)=>a-b),L=[];let t=0,p=S.zbPos||ev(A),sonuc="ok",k=0;
    for(let i=0;i<T.length;i++){const q=tas(A,T[i]),d=Math.hypot(q.x-p.x,q.y-p.y),sure=clamp(170+d*.95,260,460);
      if(!S.on.has(T[i])){L.push({a:p,b:q,t0:t,d:sure,n:T[i],yok:1});t+=sure;L.push({a:q,b:p,t0:t,d:300,geri:1});t+=300;sonuc="eksik";k=T[i];break}
      L.push({a:p,b:q,t0:t,d:sure,n:T[i]});t+=sure;p=q}
    const fazla=sonuc==="ok"?[...S.on].filter(v=>!f.set.includes(v)).sort((a,b)=>a-b):[];if(sonuc==="ok"&&fazla.length)sonuc="fazla";
    S.zbRun={t0:simdi(),L,son:t,sonuc,k,fazla,fn,ses:-1,hukum:0,hukumT:sonuc==="eksik"?t-300:t};S.zbBad=null;S.zbIz=[];S.zbBos=0;S.zbSu=null;S.zbDon=null};
  sar(sp,id,"init",function(eski,f,S,A){const A2=Object.create(A);
    A2.btn=function(txt,fn,cls){const t=String(txt);
      if(/^Tamam/.test(t))return A.btn(txt,function(){if(window._otoDry||Z.kapali[id]||!acik(id))return fn.apply(this,arguments);if(S.locked||S.zbRun)return;if(!S.on.size){S.zbBos=simdi();ses("pop");return}basla(S,A,f,fn)},cls);
      if(/^Temizle/.test(t))return A.btn(txt,function(){if(S.zbRun&&!Z.kapali[id])return;return fn.apply(this,arguments)},cls);
      return A.btn(txt,fn,cls)};
    const r=eski.call(this,f,S,A2);S.zbRun=null;S.zbBad=null;S.zbOk=0;S.zbBos=0;S.zbT0=simdi();S.zbIz=[];S.zbPos=null;S.zbDon=null;S.zbSu=null;S.zbBoya={};
    try{f.celebMs=Math.max(f.celebMs||0,2300)}catch(e){}return r});
  sar(sp,id,"down",function(eski,p,S,A){if(S.zbRun)return;const once=new Set(S.on),r=eski.call(this,p,S,A),now=simdi();
    S.on.forEach(v=>{if(!once.has(v)){S.zbBoya[v]=now;S.zbBos=0}});once.forEach(v=>{if(!S.on.has(v))delete S.zbBoya[v]});return r});
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f,W=A.W,now=simdi(),E=ev(A),T=f.set.slice().sort((a,b)=>a-b),imza=[...S.on].sort((a,b)=>a-b).join(",");
    S.msg=null;
    if(S.zbBad&&imza!==S.zbBad.imza){S.zbBad=null;S.zbIz=[];S.zbSu=null;if(S.zbPos){S.zbDon={a:S.zbPos,t0:now};S.zbPos=null}}
    if(S.locked&&!S.zbOk)S.zbOk=now;
    // Okti nerede?
    const O={x:E.x,y:E.y,w:50,mood:"happy",zip:Math.sin(now/520)*1.5};let R=S.zbRun;
    if(R){const t=now-R.t0;
      R.L.forEach((h,i)=>{if(i>R.ses&&t>=h.t0+h.d){R.ses=i;if(h.yok)S.zbSu={n:h.n,t0:now};else if(!h.geri){S.zbIz.push({n:h.n,t0:now});ses("pop")}}});
      if(!R.hukum&&t>=R.hukumT){R.hukum=1;try{R.fn.call(null)}catch(e){zbErr("dboya hüküm",e)}}
      if(t>=R.son){const dur=R.L[R.L.length-1].b;S.zbPos=dur.ev?null:dur;if(R.sonuc!=="ok")S.zbBad={tur:R.sonuc,k:R.k,fazla:R.fazla,t0:now,imza};S.zbRun=R=null}
      else{let h=R.L[0];for(const q of R.L)if(t>=q.t0)h=q;const u=clamp((t-h.t0)/h.d,0,1),d=Math.hypot(h.b.x-h.a.x,h.b.y-h.a.y),wa=h.a.ev?50:40,wb=h.b.ev?50:40;
        O.x=h.a.x+(h.b.x-h.a.x)*u;O.y=h.a.y+(h.b.y-h.a.y)*u;O.zip=-Math.sin(u*Math.PI)*(16+d*.12);O.w=wa+(wb-wa)*u;O.mood=h.geri?"sad":"happy"}}
    if(!R){
      if(S.zbDon){const u=(now-S.zbDon.t0)/380,a=S.zbDon.a;if(u>=1)S.zbDon=null;else{O.x=a.x+(E.x-a.x)*u;O.y=a.y+(E.y-a.y)*u;O.zip=-Math.sin(u*Math.PI)*42;O.w=40+10*u}}
      else if(S.zbPos){O.x=S.zbPos.x;O.y=S.zbPos.y;O.w=40}
      if(S.locked){O.mood="wow";O.zip=-Math.abs(Math.sin((now-S.zbOk)/150))*8}else if(S.zbBad){O.mood="sad";O.zip=0}}
    // taşlar
    const yaz=typeof window.label==="function"?window.label:function(xx,t,px,py,size,color){yazi(xx,t,px,py,size,color,700)};
    const iz=new Set(S.zbIz.map(z=>z.n)),p=.5+.5*Math.sin(now/150),bad=S.zbBad,fazla=bad&&bad.tur==="fazla"?new Set(bad.fazla):null,su=S.zbSu,tOk=S.locked?now-S.zbOk:-1;
    for(let n=1;n<=this.N;n++){const b=this.cell(A,n),on=S.on.has(n),mx=b.x+b.w-19,my=b.y+b.h/2;let dy=0;
      if(su&&su.n===n){const u=(now-su.t0)/420;if(u<1)dy=Math.sin(u*Math.PI)*5}                      // boyasız taş Okti'yi taşımaz: çöker
      const fz=!!(fazla&&fazla.has(n));
      x.save();x.translate(0,dy);if(fz){x.translate(b.x+b.w/2,my);x.rotate(Math.sin(now/95+n)*.03);x.translate(-b.x-b.w/2,-my)}
      x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.roundRect(b.x+2,b.y+4,b.w,b.h,10);x.fill();
      if(on){const g=x.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,"#ffa06a");g.addColorStop(1,"#ff7a3d");x.fillStyle=g}else x.fillStyle="#e9edf7";
      x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,10);x.fill();
      if(on){const tb=S.zbBoya[n],u=tb?clamp((now-tb)/260,0,1):1,i=T.indexOf(n),kut=tOk>=0&&i>=0?1+.16*Math.abs(Math.sin(tOk/190-i*.55)):1,s=(u<1?.45+.55*u+.22*Math.sin(u*Math.PI):1)*kut;
        x.fillStyle="rgba(255,255,255,.93)";x.beginPath();x.arc(mx,my,15,0,TAU);x.fill();img(x,"hr_coral",mx,my+12.5*s,25*s,{rot:Math.sin(now/620+n)*.05})}
      else{const c=soluk("hr_coral");if(c){x.globalAlpha=.9;x.drawImage(c,mx-12,my-12,24,24);x.globalAlpha=1}}
      yaz(x,String(n),b.x+21,my+1,19,on?"#fff":"#2b2a33");
      const col=(S.locked&&f.set.includes(n))||iz.has(n)?"#22b573":(su&&su.n===n&&S.zbRun)?"rgba(245,120,11,"+(.55+.45*p)+")":null;
      if(col){x.strokeStyle=col;x.lineWidth=3.5;x.beginPath();x.roundRect(b.x+1.5,b.y+1.5,b.w-3,b.h-3,9);x.stroke()}
      if(fz){x.strokeStyle="rgba(255,255,255,"+(.75+.25*p)+")";x.lineWidth=6;x.beginPath();x.roundRect(b.x+2,b.y+2,b.w-4,b.h-4,9);x.stroke();x.strokeStyle="#c2410c";x.lineWidth=2.5;x.setLineDash([7,5]);x.lineDashOffset=-now/60;x.beginPath();x.roundRect(b.x+2,b.y+2,b.w-4,b.h-4,9);x.stroke();x.setLineDash([])}
      x.restore();
      if(tOk>=0&&f.set.includes(n)){const i=T.indexOf(n);yildiz(x,b.x+b.w-5,b.y+5,5+2.5*Math.sin(now/200+i),.95)}}
    if(su){const u=(now-su.t0)/520;if(u<1){const b=this.cell(A,su.n);x.save();x.strokeStyle="rgba(255,255,255,"+(1-u)+")";x.lineWidth=3;x.beginPath();x.ellipse(b.x+b.w/2,b.y+b.h/2,12+u*36,7+u*20,0,0,TAU);x.stroke();x.restore()}}
    // sayılanlar: Okti'nin bastığı sayılar sırayla (alt şerit)
    const say=S.locked?T:S.zbIz.map(z=>z.n);
    if(say.length){x.save();let fs=16,gap=8,gen=0;const olcT=()=>{x.font="900 "+fs+"px Nunito, sans-serif";gen=T.reduce((s,v,i)=>s+x.measureText(v+(i<T.length-1?",":"")).width,0)+gap*(T.length-1)};
      olcT();while(gen>W-78-28&&fs>11){fs--;if(gap>5)gap--;olcT()}
      const x0=78,cy=A.H-23,gens=T.map((v,i)=>x.measureText(v+(i<T.length-1?",":"")).width),pw=gens.slice(0,say.length).reduce((s,w)=>s+w,0)+gap*(say.length-1)+26;
      x.fillStyle=S.locked?"#22b573":"#fff";x.strokeStyle=S.locked?"#178a57":"#d8cff5";x.lineWidth=1.5;x.beginPath();x.roundRect(x0,cy-14,pw,28,14);x.fill();x.stroke();
      let px=x0+13;x.textAlign="left";x.textBaseline="middle";T.forEach((v,i)=>{const w=gens[i];
        if(i<say.length){const z=S.zbIz[i],u=!S.locked&&z?clamp((now-z.t0)/220,0,1):1;x.save();x.translate(px+w/2,cy+1);const k=u<1?1+.5*Math.sin(u*Math.PI):1;x.scale(k,k);x.fillStyle=S.locked?"#fff":"#22314d";x.fillText(v+(i<say.length-1?",":""),-w/2,0);x.restore()}
        px+=w+gap});x.restore()}
    // Okti
    golge(x,O.x,O.y-O.w*.09,O.w*.9,.22);oktiCiz(x,O.x,O.y+O.zip,O.w,O.mood);
    // söz
    let soz=null;
    if(bad&&now-bad.t0<5200)soz=bad.tur==="eksik"?bad.k+" boyanmamış!":bad.fazla.length===1?DB_E(bad.fazla[0])+" basmadım!":bad.fazla.length+" taşa basmadım!";
    else if(!R&&!S.locked&&!bad&&S.zbBos&&now-S.zbBos<2600)soz="Önce taşları boya!";
    else if(!R&&!S.locked&&!bad&&!S.zbDon&&!S.zbPos&&!S.zbIz.length&&game.i===0&&now-S.zbT0<5200)soz="Boyalı taşlara zıplayacağım!";
    if(soz){if(!S.zbPos&&!S.zbDon)balonYan(x,W,E.x+38,A.H-40,soz,W-E.x-48);else balon(x,W,O.x,O.y-O.w-2,soz,{maxW:200})}});
  return true}
YAMA.dboya={s:[1],kur:dbKur,ovg:1};
SIRALA.dboya=f=>f.t==="Küçük sayılar"||f.t==="Büyük sayılar"?0:f.t==="İkişer sayma"?(f.set&&f.set[0]===2?1:2):f.t==="Beşer sayma"?3:2;
SORU.dboya=q=>{const s0=String(q).replace(/\u00a0/g," "),r=s0.replace(/^(\d+)['’](den|dan|ten|tan) başla, ikişer sayarken söylediğin sayıları boya\.$/,"Okti $1'$2 başlayıp ikişer zıplayacak. Basacağı taşları boya.")
  .replace(/^(\d+)['’](den|dan|ten|tan) başla, ikişer sayarak 20['’]ye kadar say\. Söylediğin sayıları boya\.$/,"Okti $1'$2 başlayıp 20'ye kadar ikişer zıplayacak. Basacağı taşları boya.")
  .replace(/^(\d+)['’](den|dan|ten|tan) başla, beşer sayarken söylediğin sayıları boya\.$/,"Okti $1'$2 başlayıp beşer zıplayacak. Basacağı taşları boya.")
  .replace(/^(\d+)['’](den|dan|ten|tan) (küçük|büyük) sayıları boya\.$/,"Okti $1'$2 $3 sayılara basacak. Basacağı taşları boya.");return r===s0?q:r};

// =====================================================================================
// 11) SAYI ÇİTİ (toca1geri)
//    1: amaç: yengeç yuvasını arıyor ("Yuvası 3 adım geride. Yuvanın direğine dokun.").
//    4: yanlış direkte yalnız yazı çıkıyordu. Artık yengeç seçilen direğe kadar sayarak zıplar (direklerin üstünde numaralı yaylar),
//       kumu eşer, yuva çıkmaz: "4 adım oldu. Yuvam burada değil!" Hüküm yengeç varınca verilir; sonra yengeç başladığı direğe döner.
//    11: doğruda sıçramalar yeşil yaylarla sayılır, varılan direkte yuva açılır, yengeç içine yerleşir.
//    18: aynı soru kalıbı dört kez geliyordu: üç ayrı cümle (A, B, C, B). 9: turlar adım sayısına göre sıralanır (2, 3, 4, 5).
//    5: ipucu cevabı sayıyordu ("5'ten başla: 5, 4, 3."); artık yalnız nereden başlanacağını söyler.
// =====================================================================================
const TG_AD=270;
function tgKur(sp,id){
  sar(sp,id,"init",function(eski,f,S,A){const A2=Object.create(A);
    A2.btn=function(txt,fn,cls){if(!/^Tamam/.test(String(txt)))return A.btn(txt,fn,cls);
      return A.btn(txt,function(){if(window._otoDry||Z.kapali[id]||!acik(id))return fn.apply(this,arguments);
        if(S.locked||S.zbRun)return;if(S.sel==null||S.sel===f.a)return fn.apply(this,arguments);
        const d=S.sel-f.s;S.zbBad=null;S.zbRun={t0:simdi(),sel:S.sel,n:Math.ceil(Math.abs(d)/(f.st||1)),yon:Math.sign(d),fn,hukum:0};ses("pop")},cls)};
    const r=eski.call(this,f,S,A2);S.zbRun=null;S.zbBad=null;try{f.celebMs=Math.max(f.celebMs||0,f.k*TG_AD+2000)}catch(e){}return r});
  sar(sp,id,"down",function(eski,p,S,A){if(S.zbRun)return;return eski.call(this,p,S,A)});
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f,W=A.W,now=simdi(),st=f.st||1,GY=262,GX=v=>38+(v-f.ilk)*38,top=GY-82;
    let R=S.zbRun;
    if(R&&!R.hukum&&now-R.t0>=R.n*TG_AD){R.hukum=1;try{R.fn.call(null)}catch(e){zbErr("toca1geri hüküm",e)}S.zbBad={sel:R.sel,n:R.n,yon:R.yon,t0:now,don:null,sil:false};S.zbRun=R=null}
    if(S.msg&&S.msg.m===f.failMsg)S.msg=null;
    let B=S.zbBad;
    if(B){if(S.locked)S.zbBad=B=null;else{if(S.sel!=null)B.sil=true;if(B.don==null&&(B.sil||now-B.t0>4300))B.don=now;if(B.sil&&B.don!=null&&now-B.don>=420)S.zbBad=B=null}}
    // yengecin yeri: doğruda temel oyunun adımlarıyla aynı (16 kare bir sıçrama)
    let cx=GX(f.s),hop=0,yuva=0,adim=0,pr=0,kazT=-1;
    if(S.locked){const dt=S.t-(S.lt==null?S.t:S.lt);adim=Math.min(f.k,Math.floor(dt/16));pr=adim<f.k?(dt%16)/16:0;const p0=f.s-adim*st,p1=adim<f.k?p0-st:p0;cx=GX(p0)+(GX(p1)-GX(p0))*pr;hop=Math.sin(pr*Math.PI)*16;if(adim>=f.k)yuva=clamp((dt-f.k*16)/22,0,1)}
    else if(R){const t=now-R.t0;adim=Math.min(R.n,Math.floor(t/TG_AD));pr=adim<R.n?(t%TG_AD)/TG_AD:0;const yer=i=>i>=R.n?R.sel:f.s+R.yon*st*i,p0=yer(adim),p1=yer(adim+1);cx=GX(p0)+(GX(p1)-GX(p0))*pr;hop=Math.sin(pr*Math.PI)*16}
    else if(B){if(B.don!=null){const u=clamp((now-B.don)/420,0,1);cx=GX(B.sel)+(GX(f.s)-GX(B.sel))*yum(u);hop=Math.sin(u*Math.PI)*20}else{cx=GX(B.sel);kazT=now-B.t0}}
    // temel çizim: yengeç ve gölgesi bu katmanda çizilir
    {const yim=IM("hr_crab"),d0=x.drawImage,e0=x.ellipse,q0=x.roundRect;
      // direkler tek tek: ince direk, arada halat
      x.roundRect=function(rx,ry,rw,rh,rr){return rw===30&&rh===82?q0.call(this,rx+7,ry,16,82,[8,8,3,3]):q0.apply(this,arguments)};
      x.drawImage=function(im){if(im===yim)return;return d0.apply(this,arguments)};x.ellipse=function(ex,ey,rx){if(ey===GY+52&&Math.abs(rx-18.4)<.01)return;return e0.apply(this,arguments)};
      const ok0=window.oktiCanvas;window.oktiCanvas=()=>{};try{eski.call(this,x,S,A)}finally{window.oktiCanvas=ok0;delete x.drawImage;delete x.ellipse;delete x.roundRect}}
    const I0=(xx,k,px,py,w)=>img(xx,k,px,py,w),G0=(xx,px,py,w)=>{xx.save();xx.fillStyle="rgba(0,0,0,.18)";xx.beginPath();xx.ellipse(px,py,w*.4,Math.max(3,w*.07),0,0,TAU);xx.fill();xx.restore()};
    // Okti küçük ve kumun dibinde: soldaki direklerin önüne gelen yengece değmez
    oktiCiz(x,32,A.H-4,46,S.locked?"wow":"happy");
    // sayma yayları: her sıçrama direklerin üstünde numaralı bir yay
    const yay=(a,b,no,col,u)=>{const xa=GX(a),xb=GX(b),y0=top-3,N=12;x.save();x.strokeStyle=col;x.lineWidth=2.5;x.lineCap="round";x.beginPath();
      for(let q=0;q<=Math.round(N*u);q++){const s=q/N,px=xa+(xb-xa)*s,py=y0-Math.sin(s*Math.PI)*24;q?x.lineTo(px,py):x.moveTo(px,py)}x.stroke();
      if(u>=1&&no){const mx=(xa+xb)/2,my=y0-24;x.fillStyle="#fff";x.lineWidth=2;x.beginPath();x.arc(mx,my,10.5,0,TAU);x.fill();x.stroke();x.restore();yazi(x,String(no),mx,my+.5,13.4,"#22314d",900)}else x.restore()};
    if(S.locked){for(let i=0;i<f.k;i++){const u=i<adim?1:i===adim?pr:0;if(u>0)yay(f.s-i*st,f.s-(i+1)*st,i+1,"#22b573",u)}}
    else{const Q=R||(B&&!B.sil?B:null);if(Q){const yer=i=>i>=Q.n?Q.sel:f.s+Q.yon*st*i;for(let i=0;i<Q.n;i++){const u=!R?1:i<adim?1:i===adim?pr:0;if(u>0)yay(yer(i),yer(i+1),0,"#f59e0b",u)}
        if(B){const px=GX(B.sel);x.save();x.strokeStyle="rgba(245,120,11,"+(.6+.4*Math.sin(now/150))+")";x.lineWidth=3.5;x.beginPath();x.roundRect(px-14,top+7,28,28,7);x.stroke();x.restore()}}}
    // yanlış direkte kazılan yer: boş çukur
    if(B&&!B.sil){const px=GX(B.sel),u=clamp((now-B.t0)/500,0,1);x.save();x.fillStyle="rgba(150,108,52,"+(.5*u)+")";x.beginPath();x.ellipse(px,GY+51,20*u,5*u,0,0,TAU);x.fill();x.restore()}
    // yuva: doğru direkte açılır, yengeç içine yerleşir
    const gy=GY+50,hx=GX(f.a);
    if(yuva>0){x.save();x.fillStyle="#5d4023";x.beginPath();x.ellipse(hx,gy-1,28*yuva,9*yuva,0,0,TAU);x.fill();x.restore()}
    if(!yuva)G0(x,cx,GY+52,46);
    const gom=14*yum(yuva),zip=yuva>=1?Math.abs(Math.sin(now/170))*3:0,sal=kazT>=0&&kazT<600?Math.sin(now/40)*2.5:0;
    x.save();if(yuva>0){x.beginPath();x.rect(cx-40,0,80,gy+4);x.clip()}I0(x,"hr_crab",cx+sal,gy-hop+gom-zip,48);x.restore();
    if(yuva>0){x.save();x.strokeStyle="#f1dba6";x.lineWidth=4;x.lineCap="round";x.beginPath();x.ellipse(hx,gy-1,28*yuva,9*yuva,0,.12,Math.PI-.12);x.stroke();x.restore();
      if(yuva>=1){[[-30,-30,0],[30,-34,1.3],[-6,-52,2.4]].forEach(([dx,dy,fz])=>yildiz(x,hx+dx,gy+dy,5+2.5*Math.sin(now/190+fz),.95))}}
    // kum taneleri: yengeç yanlış direkte kumu eşer
    if(kazT>=0&&kazT<650){x.save();x.fillStyle="#e9cf93";for(let q=0;q<7;q++){const u=((kazT/650)+q/7)%1,an=-Math.PI/2+(q-3)*.38;x.globalAlpha=1-u;x.beginPath();x.arc(cx+Math.cos(an)*u*30,gy-4+Math.sin(an)*u*26+u*u*18,2.6,0,TAU);x.fill()}x.restore()}
    // söz
    if(yuva>=1)balon(x,W,cx,gy-34,"Yuvama vardım!",{maxW:170});
    else if(B&&B.don==null&&kazT>450)balon(x,W,cx,GY+3,B.yon>0?"İleri gittim. Yuvam geride!":B.n===0?"Hiç adım atmadım. Yuvam geride!":B.n+" adım oldu. Yuvam burada değil!",{maxW:178})});
  return true}
YAMA.toca1geri={s:[1],kur:tgKur,ovg:1};
SIRALA.toca1geri=f=>(f.st===2?1000:0)+(f.k||0)*100+(f.s||0);
// 9: dört tur aynı çitte, yengeç kaldığı yuvadan sürer (2, 3, 4, 5 adım)
VERI.toca1geri=F=>{const r=zbRas("toca1geri");let s=zbRi(r,16,20);const L=[2,3,4,5].map((k,i)=>{const a=s-k,ilk=zbRi(r,Math.max(0,s-8),Math.max(0,Math.min(a-1,12))),yol=[...Array(k+1)].map((_,j)=>s-j);
    const o={t:"Geriye doğru birer ritmik sayma",s,k,st:1,ilk,a,q:["Yengeç "+s+" numaralı direğin önünde. "+zbDen(s)+" geriye "+k+" direk say. Yuvanın direğine dokun.","Bu yuva dar geldi. "+zbDen(s)+" geriye "+k+" direk say. Yeni yuvanın direğine dokun.","Dalga yuvayı bozdu. "+zbDen(s)+" geriye "+k+" direk say. Yeni yuvanın direğine dokun.","Son yuva en güzeli! "+zbDen(s)+" geriye "+k+" direk say. O direğe dokun."][i],
      hint:"Bulunduğun direği sayma. "+zbDen(s-1)+" başla, geriye doğru say.",ansTxt:"Geriye doğru: "+yol.join(", ")};s=a;return o});zbTur(F,L)};
SORU.toca1geri=(q,i)=>{const m=/^Yengeç (\d+) numaralı direğin önünde\. Geriye doğru (\d+) adım sayarsa hangi direğe varır\?(?: O direğe dokun\.)?$/.exec(String(q).replace(/\u00a0/g," "));if(!m)return q;const s=m[1],k=m[2];
  return ["Yengeç "+s+" numaralı direğin önünde. Yuvası "+k+" adım geride. Yuvanın direğine dokun.","Yengeç "+s+" numaralı direkten geriye "+k+" adım sayacak. Yuvası orada. O direğe dokun.","Yengecin yuvası "+k+" adım geride. "+s+" numaralı direkten geriye say, yuvanın direğine dokun."][[0,1,2,1][(i||0)%4]]};

// =====================================================================================
// 12) SAHİL ÇUBUKLARI (toca1cubuk)
//    1/2/3/10: oyun yalnız rakamın biçimiyle oynanıyordu, miktar yoktu. Artık kumda Okti'nin kabukları durur (onluk sıra + kalan);
//       kumdaki sayı kabukların sayısı kadar olmalı. Hedef sayı soruda yazmaz: çocuk kabukları sayar.
//    4: yanlışta kabuklar tek tek numaralanır, kumdaki sayı turuncu yanar: "Kabuklar 3 tane. Kumda 9 yazıyor!"
//    11: doğruda kabuklar sayılır ve zıplar, sayı yeşil parlar. 18: üç ayrı soru cümlesi (A, B, C, B).
// =====================================================================================
function tcKur(sp,id){
  const yer=(n,i)=>{const sat=n>10?(i<10?0:1):0,k=i%10;return{x:(n>=10?24+k*28:26+k*29)+(k>4?12:0),y:n>=10?(sat?353:312):334}};
  const deger=on=>{try{const DG={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg"},n=on.length/7;let v=0;
    for(let i=0;i<n;i++){const m=on.slice(i*7,i*7+7);let d=null;for(let q=0;q<10;q++)if("abcdefg".split("").every((c,j)=>DG[q].includes(c)===!!m[j])){d=q;break}if(d==null||(n>1&&i===0&&d===0))return null;v=v*10+d}return v}catch(e){return null}};
  sar(sp,id,"init",function(eski,f,S,A){const r=eski.call(this,f,S,A);S.zbSay=null;S.zbOk=0;try{f.celebMs=Math.max(f.celebMs||0,f.n1*110+2600)}catch(e){}return r});
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f,W=A.W,now=simdi(),n=f.n1,var_=n>=1&&n<=20;
    if(!var_)return eski.call(this,x,S,A);
    const imza=S.on.map(v=>v?1:0).join("")+"|"+(S.hand==null?"":S.hand);
    if(S.msg&&S.msg.m===f.failMsg){const v=S.hand==null?deger(S.on):null;S.msg={t:S.msg.t,m:v==null?"Bu bir sayı olmadı. Baştan başla'ya bas!":"Kumda "+v+" yazıyor. Kabuklar o kadar değil!"};S.zbSay={t0:now,imza,v}}
    if(S.zbSay&&!S.locked&&(imza!==S.zbSay.imza||zbBit(S.zbSay,now)))S.zbSay=null;
    if(S.locked&&!S.zbOk){S.zbOk=now;S.zbSay=null}
    eski.call(this,x,S,A);
    const t0=S.locked?S.zbOk:S.zbSay?S.zbSay.t0:0,gec=t0?now-t0:-1,col=S.locked?"#22b573":"#f59e0b";
    // kumdaki sayının çerçevesi: yanlışta turuncu, doğruda yeşil
    if(t0){const G=this.geo(f),tot=G.n*G.dw+(G.n-1)*G.gap;x.save();x.strokeStyle=S.locked?"#22b573":"rgba(245,120,11,"+(.55+.45*Math.sin(now/150))+")";x.lineWidth=3.5;x.beginPath();x.roundRect(G.x0-22,G.y0-22,tot+44,G.dh+44,16);x.stroke();x.restore()}
    // kabuklar: onluk sıra + kalan; hükümde tek tek numaralanır. Açık mavi örtü: kabuk kumda kaybolmasın
    [[0,Math.min(n,10)],[10,n]].forEach(q=>{if(q[1]<=q[0])return;const s=yer(n,q[0]),e=yer(n,q[1]-1),bh=n>=10?30:36;x.save();x.fillStyle="#c4e9fb";x.strokeStyle="#5fb2dc";x.lineWidth=1.6;x.beginPath();x.roundRect(s.x-18,s.y-bh+2,e.x-s.x+36,bh+3,9);x.fill();x.stroke();x.restore()});
    for(let i=0;i<n;i++){const p=yer(n,i),say=gec>=0&&gec>=i*110,u=say?clamp((gec-i*110)/260,0,1):0,zip=say&&u<1?Math.sin(u*Math.PI)*7:S.locked&&gec>n*110?Math.abs(Math.sin(now/170+i*.5))*3:!t0?Math.max(0,Math.sin(now/900-i*.7))*1.2:0;
      const bw=n>=10?27:32,ny=n>=10?p.y-30-zip:p.y-bw-9-zip,nx=p.x;golge(x,p.x,p.y,bw,.22);img(x,"hr_spiral_shell",p.x,p.y-zip,bw);
      if(say&&S.locked){x.save();x.fillStyle="#fff";x.strokeStyle=col;x.lineWidth=1.5;x.beginPath();x.arc(nx,ny,n>=10?8.5:10.5,0,TAU);x.fill();x.stroke();x.restore();yazi(x,String(i+1),nx,ny+.5,13.4,"#22314d",900)}}
  });
  return true}
YAMA.toca1cubuk={s:[1],kur:tcKur};
// 9: kumdaki sayı turdan tura kalır, dalga kabukları değiştirir. 5/16: ipucu hedef sayıyı söylemez
VERI.toca1cubuk=F=>{const r=zbRas("toca1cubuk"),y1=zbRi(r,0,1)?5:2,s2=zbRi(r,0,1)?6:9,y2=15-s2,s3=10+y2,on=zbRi(r,0,1),y3=on?10:10+s2,y4=on?10+s2:10,C=[[3,y1],[s2,y2],[s3,y3],[y3,y4]], // her başlangıçtan tek çubukla en az iki sayı çıkar: kabukları saymak gerekir
    Q=["Okti kabuklarını saydı ama kuma yanlış yazdı. Bir çubuğu taşı, doğru sayıyı yap.","Dalga yeni kabuklar getirdi, Okti yine yanlış yazdı. Say, bir çubukla düzelt.","Dalga çok kabuk getirdi, Okti başa 1 koydu. Bir çubuğu taşı, sayıyı düzelt.","Dalga yine geldi. Kabukları say, bir çubuğu taşıyarak sayıyı düzelt."],
    H=["Önce kabukları say. Hangi çubuk fazla, nerede boş yer var?","Kabukları birer birer say. O rakamda hangi çubuk yer değiştirmeli?","Üst sırada 10 kabuk var. Altta kabuk var mı, kaç tane?","Baştaki 1 doğru. Alt sıradaki kabuklar ikinci rakamı söyler."];
  zbTur(F,C.map(([a,b],i)=>({t:i>1?"Sayıları tanıma":"Rakamları tanıma",n0:a,n1:b,a:"cubuk-"+b,q:Q[i],hint:H[i],failMsg:"Kumda "+b+" yazmıyor. Baştan başla'ya bas, yeniden dene.",ansTxt:"Kabuklar "+b+" tane, kumda da "+b+" yazıyor"})))};
SORU.toca1cubuk=(q,i)=>{const m=/^Kumda çubuklarla (\d+) yazıyor\. Yalnız bir çubuğu taşıyarak (\d+) sayısını yap\.$/.exec(String(q).replace(/\u00a0/g," "));if(!m||+m[2]<1||+m[2]>20)return q;
  return ["Okti kabuklarını saydı ama kuma yanlış yazdı. Bir çubuğu taşı, doğru sayıyı yap.","Kumdaki sayı kabukların sayısı kadar olmalı. Yalnız bir çubuğu taşı.","Kabukları say. Bir çubuğu taşıyarak kumdaki sayıyı düzelt."][[0,1,2,1][(i||0)%4]]};

// =====================================================================================
// 13) DENİZ SUDOKU (dsudoku)
//    13: "deniz canlısı" deniyordu ama dördüncü simge deniz kabuğuydu: artık deniz anası.
//    4: yanlışta hangi ikisinin çakıştığı gösterilmiyordu: aynı satır ya da sütundaki eş canlılar turuncu halka alır,
//       aralarına turuncu çizgi çekilir, ikisi sallanır; kutu değişince silinir.
// =====================================================================================
function suKur(sp,id){
  sar(sp,id,"sym",function(eski,x,v,cx,cy,w){if(v===3&&IM("hr_jellyfish")){img(x,"hr_jellyfish",cx,cy+w/2,w);return}return eski.call(this,x,v,cx,cy,w)});
  sar(sp,id,"init",function(eski,f,S,A){const r=eski.call(this,f,S,A);S.zbBad=null;return r});
  sar(sp,id,"draw",function(eski,x,S,A){const now=simdi(),imza=S.g.map(r=>r.map(v=>v==null?"-":v).join("")).join("|");
    if(S.msg&&/iki kez var$/.test(S.msg.m||"")&&(!S.zbBad||S.zbBad.imza!==imza)){const C=[];
      for(let i=0;i<4;i++)for(let a=0;a<4;a++)for(let b=a+1;b<4;b++){if(S.g[i][a]!=null&&S.g[i][a]===S.g[i][b])C.push([[i,a],[i,b]]);if(S.g[a][i]!=null&&S.g[a][i]===S.g[b][i])C.push([[a,i],[b,i]])}
      S.zbBad={imza,C,t0:now}}
    if(S.zbBad&&(S.zbBad.imza!==imza||S.locked))S.zbBad=null;
    eski.call(this,x,S,A);
    if(S.zbBad){const p=.5+.5*Math.sin(now/150),col="rgba(245,120,11,"+(.6+.4*p)+")";x.save();x.strokeStyle=col;x.lineCap="round";
      S.zbBad.C.forEach(([a,b])=>{const A1=this.cell(A,a[0],a[1]),B1=this.cell(A,b[0],b[1]),ax=A1.x+A1.w/2,ay=A1.y+A1.h/2,bx=B1.x+B1.w/2,by=B1.y+B1.h/2,yatay=a[0]===b[0];
        x.lineWidth=3;x.setLineDash([6,6]);x.beginPath();x.moveTo(ax+(yatay?A1.w/2-4:0),ay+(yatay?0:A1.h/2-4));x.lineTo(bx-(yatay?B1.w/2-4:0),by-(yatay?0:B1.h/2-4));x.stroke();x.setLineDash([]);
        x.lineWidth=4;[A1,B1].forEach(q=>{x.beginPath();x.roundRect(q.x+3,q.y+3,q.w-6,q.h-6,10);x.stroke()})});x.restore()}});
  return false}
YAMA.dsudoku={s:[1],kur:suKur};

// =====================================================================================
// 14) BALIK DİZİSİ (balikboy)
//    15: dört balıklı turlarda balığın altındaki kabuklar ≈5 px kalıyor, sayılamıyordu. Dört balıklı turda balıklar ve yuvalar
//        ikişerli iki sıra dizilir: kutu iki kat genişler, kabuk ≈13–16 px olur. Üç balıklı turlar aynı. Tuval 360 → 400.
// =====================================================================================
const BK_W=156,BK_H=70,BK_CM=14.6;   // yuva eni, boyu; bir kabukluk uzunluk (en uzun balık 10 kabuk = 146, iki yanda 5 birim boşluk)
function bkKur(sp,id){
  const kutu=(n,q,y0)=>({x:n%2&&q===n-1?112:28+(q%2)*180,y:y0+Math.floor(q/2)*74,w:BK_W,h:BK_H});
  sar(sp,id,"pbox",function(eski,S,A,k){return kutu(S.f.vals.length,Math.max(0,S.pool.indexOf(k)),44)});
  sar(sp,id,"sbox",function(eski,S,A,j){return kutu(S.f.vals.length,j,204)});
  sar(sp,id,"init",function(eski,f,S,A){const r=eski.call(this,f,S,A);S.zbOk=0;S.zbBad=null;try{f.celebMs=Math.max(f.celebMs||0,f.vals.length*650+2300)}catch(e){}return r});
  // Balık burnundan kuyruk ucuna v × BK_CM birim; kabuklar burundan kuyruğa uç uca dizilir, aralık her balıkta aynı.
  // Desenli balığı sonradan yüklenen zb9 çizer (kutunun eni ve mx'ten boy hesaplar): kutu ve mx ona göre verilir, geçitte kutu balıkla yürür.
  let mxk=null;sar(sp,id,"mx",function(eski,f){return mxk!=null?mxk:eski.call(this,f)});
  sar(sp,id,"fish",function(eski,x,b,k,S,lift){if(sp._zb9)return;   // zb9 yoksa düz renkli balık
    const f=S.f,h0=f.hideShell,of=x.fill,had=Object.prototype.hasOwnProperty.call(x,"fill");f.hideShell=true;
    x.fill=function(){const c=String(x.fillStyle).replace(/\s/g,"");if(c==="rgba(255,255,255,0.14)"||c==="rgba(255,224,138,0.55)")return;return of.apply(x,arguments)};
    try{eski.call(this,x,b,k,S,lift)}finally{f.hideShell=h0;if(had)x.fill=of;else delete x.fill}});
  const balik=function(sp,ciz,x,b,k,S,lift){const f=S.f,v=f.vals[k],L=v*BK_CM,now=simdi(),cx=b.x+b.w/2,j=S.slots.indexOf(k),n=S.slots.length,B=S.zbBad,g=S.locked&&S.zbOk?Math.max(0,now-S.zbOk-n*260-350-j*380)/1000:0,dx=-g*g*420;
    if(!S.locked){x.fillStyle=lift?"rgba(255,224,138,.55)":"rgba(255,255,255,.14)";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,12);x.fill()}
    for(let q=0;q<v;q++){const bt=B&&j>=0?now-B.t0-j*500-q*110:-1,sx=cx-L/2+BK_CM*(q+.5),sy=b.y+63.5-(bt>0&&bt<300?Math.sin(bt/300*Math.PI)*5:0),w=BK_CM/2-.6;x.save();x.fillStyle="#ffc4d4";x.strokeStyle="#a14467";x.lineWidth=1;x.beginPath();x.moveTo(sx-w+.6,sy+4);x.quadraticCurveTo(sx-w,sy-5,sx,sy-5.5);x.quadraticCurveTo(sx+w,sy-5,sx+w-.6,sy+4);x.closePath();x.fill();x.stroke();x.restore()}
    if(cx+dx<-120)return;
    const w=b.w+20,kay=g?Math.sin(now/90)*3:B&&j>=0&&now-B.t0<800?Math.sin(now/35+j)*3:0;mxk=(w-14)*v/(L-12);   // gövde L−12, kuyruk ucu +12
    try{ciz.call(sp,x,{x:cx-6-w/2+dx,y:b.y-(n===4?1:4)+kay,w,h:b.h},k,S,lift)}finally{mxk=null}};
  // 4: yanlışta sırası bozuk ilk komşu çift turuncu halka alır, ikisinin kabuk sayısı yazılır (çocuk değiştirince silinir).
  // 11: doğruda her yuvanın kabuk sayısı sırayla yeşil yazılır (küçükten büyüğe basamak).
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f,now=simdi(),imza=S.slots.join(",");
    if(S.msg&&S.msg.m==="Kabukları say, boylarını karşılaştır"&&S.slots.every(k=>k!=null)&&(!S.zbBad||S.zbBad.imza!==imza)){let j=-1;for(let q=0;q+1<S.slots.length;q++){const a=f.vals[S.slots[q]],b=f.vals[S.slots[q+1]];if(f.desc?a<b:a>b){j=q;break}}S.zbBad={imza,j,t0:now};S.zbSoz=now}
    if(S.zbBad&&(S.zbBad.imza!==imza||S.locked||zbBit(S.zbBad,now))){S.zbBad=null;S.msg=null}
    if(S.locked&&!S.zbOk)S.zbOk=now;if(!S.locked)S.zbOk=0;
    // yuva numarası çerçevenin dışında; koyu zemin iki yuva sırasını sarar
    {const l0=window.label,r0=x.roundRect;window.label=function(xx,t,px,py,s,c){const m=/^(\d)\.$/.exec(String(t));if(m&&c==="#ffd85c")return l0.call(this,xx,m[1]+".",px-28,py+2,17,c);return l0.apply(this,arguments)};x.roundRect=function(rx,ry,rw,rh,rr){return rx===8&&ry===196&&rh===128?r0.call(this,4,198,A.W-8,154,rr):r0.apply(this,arguments)};
      const s0=S.msg;if(S.zbBad)S.msg={t:S.t,m:"Geçit bozuldu. Kabukları yeniden say!"};const sp0=this,f0=sp0.fish;sp0.fish=function(x,b,k,S,lift){return balik(sp0,f0,x,b,k,S,lift)};try{eski.call(this,x,S,A)}finally{sp0.fish=f0;window.label=l0;delete x.roundRect;S.msg=s0}}
    const rozet=(j,col,u)=>{const b=this.sbox(S,A,j),k=S.slots[j];if(k==null)return;const cx=b.x-12,cy=b.y+46,r=11*(u<1?.5+.5*u+.3*Math.sin(u*Math.PI):1);x.save();x.fillStyle="#fff";x.strokeStyle=col;x.lineWidth=2.5;x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();x.stroke();x.restore();yazi(x,String(f.vals[k]),cx,cy+.5,13.4,"#22314d",900)};
    if(S.locked)for(let j=0;j<S.slots.length;j++){const u=(now-S.zbOk-j*260)/260;if(u>0)rozet(j,"#22b573",clamp(u,0,1))}});
  return true}
YAMA.balikboy={s:[1],kur:bkKur,H:398,ovg:1};
// 9: aynı balıklar geçitte kalır: üç balık → biri gider yakını gelir → yeni balık katılır → iki balık değişir, dördü de yakın boyda
VERI.balikboy=F=>{const r=zbRas("balikboy"),o=zbRi(r,5,6),A=[o-2,o,o+3],B=[o-1,o,o+3-zbRi(r,1,2)],y=[4,5,6,7,8,9].filter(v=>!B.includes(v)),C=B.concat(y[zbRi(r,0,y.length-1)]),m=C.slice().sort((a,b)=>a-b),D=[m[1],m[2]],Y=[5,6,7,8,9,10].filter(v=>!m.includes(v)&&Math.abs(v-m[2])<4);while(D.length<4&&Y.length)D.push(Y.splice(zbRi(r,0,Y.length-1),1)[0]);
  const Q=["Balık geçidi başlıyor! Balıkları kısadan uzuna diz, sırayla yüzsünler.","İki balık gitti, ikisi geldi. Geçit için yine kısadan uzuna diz.","Geçide dördüncü balık katıldı. Kabukları say, balıkları kısadan uzuna diz.","İki balık değişti, boyları birbirine çok yakın. Hepsini kısadan uzuna diz."],
    H=["Az kabuk kısa balık demek. En az kabuklu balık öne.","Boyu yakın iki balığın kabuklarını ayrı ayrı say.","Önce en kısa ve en uzun balığı bul, sonra aradakileri.","Kabukları parmağınla say, sayıları küçükten büyüğe söyle."];
  zbTur(F,[A,B,C,D].map((v,i)=>{let w;do w=zbKar(r,v);while(w.every((z,k)=>!k||z>w[k-1]));return{vals:w,desc:false,a:"ok",t:"Uzunluk karşılaştırma",q:Q[i],hint:H[i],ansTxt:"Kısadan uzuna: "+v.slice().sort((a,b)=>a-b).join(", ")+" kabuk"}}))};

// =====================================================================================
// 15) YOSUN BOYU (dboy)
//    5: kutunun üstündeki "3 küp" etiketi sayıyı söylüyordu (sayma gereksiz kalıyordu): etiket kalktı.
//    19: küpler soluktu: koyu çerçeveli, dolgun mavi küp. 4: yanlışta yalnız yazı vardı: küplerin tepesiyle yosunun tepesi
//    arasındaki fark turuncu yanar (eksikse boşluk, fazlaysa taşan küpler). 11: doğruda küpler aşağıdan yukarı 1, 2, 3 diye sayılır.
// =====================================================================================
function dyKur(sp,id){
  sar(sp,id,"init",function(eski,f,S,A){const r=eski.call(this,f,S,A);S.zbBad=null;S.zbOk=0;try{f.celebMs=Math.max(f.celebMs||0,Math.max.apply(null,f.h)*200+1700)}catch(e){}return r});
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f,now=simdi(),G=A.H-34,n=f.two?2:1,imza=S.cnt.join(",");
    if(S.msg&&S.msg.m&&!S.cnt.every((c,i)=>c===f.h[i])&&(!S.zbBad||S.zbBad.imza!==imza))S.zbBad={imza,t0:now};
    if(S.zbBad&&(S.zbBad.imza!==imza||S.locked))S.zbBad=null;
    if(S.locked&&!S.zbOk)S.zbOk=now;
    const T0=window.tip,L0=window.label,gizle=t=>typeof t==="string"&&/^\d+ (küçük )?küp$/.test(t);
    window.tip=function(xx,t){if(gizle(t))return;return T0.apply(this,arguments)};window.label=function(xx,t){if(gizle(t))return;return L0.apply(this,arguments)};
    this._two=!!f.two;
    const dolu=[];for(let i=0;i<n;i++)if(S.cnt[i]>0)dolu.push(this.col(A,i).cx);
    const r0=x.roundRect;x.roundRect=function(px,py,w,h,r){if(h===22&&r===8&&dolu.some(cx=>Math.abs(px+w/2-Math.max(w/2+4,Math.min(A.W-w/2-4,cx)))<1.5))return;return r0.apply(this,arguments)};
    try{eski.call(this,x,S,A)}finally{window.tip=T0;window.label=L0;delete x.roundRect}
    for(let i=0;i<n;i++){const c=this.col(A,i),u=f.u,p=.5+.5*Math.sin(now/150);
      if(S.zbBad&&S.cnt[i]!==f.h[i]){const y1=G-S.cnt[i]*u,y2=G-f.h[i]*u,ya=Math.min(y1,y2),yb=Math.max(y1,y2);x.save();x.fillStyle="rgba(245,120,11,"+(.25+.3*p)+")";x.fillRect(c.cx-u/2-5,ya,u+10,yb-ya);x.strokeStyle="#f59e0b";x.lineWidth=3;x.setLineDash([5,4]);x.beginPath();x.moveTo(c.sx-30,y2);x.lineTo(c.cx+u/2+8,y2);x.stroke();x.restore()}
      for(let k=0;k<S.cnt[i];k++){const cy=G-k*u-u/2,fz=S.zbBad&&k>=f.h[i],s=u-3;x.save();const g=x.createLinearGradient(0,cy-s/2,0,cy+s/2);g.addColorStop(0,fz?"#fdba74":"#60a5fa");g.addColorStop(1,fz?"#f97316":"#2563eb");x.fillStyle=g;x.strokeStyle=fz?"#9a3412":"#1e3a8a";x.lineWidth=2;x.beginPath();x.roundRect(c.cx-s/2,cy-s/2,s,s,5);x.fill();x.stroke();
        x.fillStyle="rgba(255,255,255,.35)";x.beginPath();x.roundRect(c.cx-s/2+3,cy-s/2+3,s-6,s*.28,3);x.fill();x.restore();
        if(S.locked){const t=now-S.zbOk-(i*f.h[0]+k)*200;if(t>0){const q=clamp(t/200,0,1);yazi(x,String(k+1),c.cx,cy+1,Math.min(17,u*.55)*(q<1?1+.4*Math.sin(q*Math.PI):1),"#fff",900)}}}}});
  return false}
YAMA.dboy={s:[1],kur:dyKur};

// =====================================================================================
// 16) GİZLİ HAZİNE (dhazine) · YENİDEN TASARIM (hiçbir katman ele almamıştı; 2. sınıftaki dsandik'i Ajan 3 yapmıştı)
//    Eski: iki ipucu yazısı + dört şık düğmesi (miktar yok, şıkla geçilir, yanlışta yalnız yazı).
//    Yeni: dört aday sayı sahnede onluk çubuğu ve birlik küpleriyle durur. İpucu tek tek gelir; çocuk ipucuna UYMAYAN
//    sayılara dokunup ayırır, Tamam'a basar. Doğruysa ayrılanlar kuma gömülür, ikinci ipucu açılır; sona kalan sayı sandığı açar,
//    içinden o kadar altın çıkar (onluk çubuk + birlikler). Yanlışta ilk hatalı kartta ipucunun baktığı yer (birlikler, onluk
//    ya da sayı) turuncu yanar ve altında "uyuyor" ya da "uymuyor" yazar. Şıkla geçilemez: her aşamada doğru küme gerekir.
// =====================================================================================
const DH_IP=s=>{s=String(s).replace(/\u00a0/g," ");let m;
  if((m=/^(\d+)['’]\S+ büyük$/.exec(s)))return{k:"say",uy:v=>v>+m[1]};
  if((m=/^(\d+)['’]\S+ küçük$/.exec(s)))return{k:"say",uy:v=>v<+m[1]};
  if((m=/^Birliği (\d+)$/.exec(s)))return{k:"bir",uy:v=>v%10===+m[1]};
  if((m=/^Onluğu (\d+)$/.exec(s)))return{k:"on",uy:v=>Math.floor(v/10)===+m[1]};
  if((m=/^(\d+) ile (\d+) arasında$/.exec(s)))return{k:"say",uy:v=>v>+m[1]&&v<+m[2]};
  if((m=/^(\d+)['’]\S+ (\d+) eksik$/.exec(s)))return{k:"say",uy:v=>v===+m[1]-+m[2]};
  if((m=/^(\d+)['’]\S+ (\d+) fazla$/.exec(s)))return{k:"say",uy:v=>v===+m[1]+ +m[2]};
  return null};
const dhUygun=f=>{try{if(!f||!Array.isArray(f.cands)||f.cands.length!==4||!Array.isArray(f.clues)||f.clues.length<1||f.clues.length>2)return false;const P=f.clues.map(DH_IP);if(P.some(p=>!p))return false;
  if(f.cands.some(v=>!(v>=0&&v<=20)))return false;const kal=f.cands.filter(v=>P.every(p=>p.uy(v)));return kal.length===1&&kal[0]===f.a}catch(e){return false}};
function dhBlok(x,v,cx,alt,u,renk){const on=Math.floor(v/10),bir=v%10,gen=(on?on*(u+3):0)+(bir?u:0)+(on&&bir?4:0);let px=cx-gen/2;const kup=(qx,qy,c1,c2)=>{x.fillStyle=c1;x.strokeStyle=c2;x.lineWidth=1.2;x.beginPath();x.roundRect(qx,qy,u,u-1,2);x.fill();x.stroke()};
  const yer={on:null,bir:null};x.save();
  for(let o=0;o<on;o++){for(let k=0;k<10;k++)kup(px,alt-(k+1)*u,renk?"#ffd54a":"#60a5fa",renk?"#b7791f":"#1e3a8a");yer.on={x:px-3,y:alt-10*u-3,w:u+6,h:10*u+6};px+=u+3}
  if(on&&bir)px+=1;
  if(bir){for(let k=0;k<bir;k++)kup(px,alt-(k+1)*u,renk?"#ffe58a":"#fb923c",renk?"#b7791f":"#9a3412");yer.bir={x:px-3,y:alt-bir*u-3,w:u+6,h:bir*u+6}}
  x.restore();return yer}
function dhSandik(x,cx,gy,ac,yaz,icinden){const w=132,h=62,x0=cx-w/2,y0=gy-h;x.save();x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.ellipse(cx,gy+2,w*.56,7,0,0,TAU);x.fill();
  // kapak: açılınca arkaya dikilir, altınlar önünde durur; kartlara değmez
  x.save();x.translate(x0-3,y0+2-ac*30);{const hK=30+ac*28,gK=x.createLinearGradient(0,-28,0,hK-28);gK.addColorStop(0,ac>.5?"#9c602f":"#d08a4c");gK.addColorStop(1,ac>.5?"#74421b":"#9a5a28");x.fillStyle=gK;x.beginPath();x.roundRect(0,-28,w+6,hK,[18,18,4,4]);x.fill();x.strokeStyle="rgba(70,36,10,.4)";x.lineWidth=1.4;[.36,.68].forEach(q=>{x.beginPath();x.moveTo(3,-28+hK*q);x.lineTo(w+3,-28+hK*q);x.stroke()});x.strokeStyle="#6b3a14";x.lineWidth=2;x.beginPath();x.roundRect(0,-28,w+6,hK,[18,18,4,4]);x.stroke();[14,w-20].forEach(q=>{const gM=x.createLinearGradient(q,0,q+12,0);gM.addColorStop(0,"#ffdf7e");gM.addColorStop(1,"#d99a22");x.fillStyle=gM;x.fillRect(q,-28,12,hK);x.fillStyle="#9a6a10";[-21,hK-36].forEach(v=>{x.beginPath();x.arc(q+6,v,2,0,TAU);x.fill()})})}x.fillStyle="#d99a22";if(ac<.5)x.fillRect(0,-3,w+6,5);x.restore();
  if(icinden)icinden();
  {const gK=x.createLinearGradient(0,y0,0,gy);gK.addColorStop(0,"#c27d42");gK.addColorStop(1,"#8c4f22");x.fillStyle=gK;x.beginPath();x.roundRect(x0,y0,w,h,[4,4,9,9]);x.fill();x.strokeStyle="rgba(70,36,10,.38)";x.lineWidth=1.4;[.33,.66].forEach(q=>{x.beginPath();x.moveTo(x0+3,y0+h*q);x.lineTo(x0+w-3,y0+h*q);x.stroke()});x.strokeStyle="#6b3a14";x.lineWidth=2;x.beginPath();x.roundRect(x0,y0,w,h,[4,4,9,9]);x.stroke();[x0+11,x0+w-23].forEach(q=>{const gM=x.createLinearGradient(q,0,q+12,0);gM.addColorStop(0,"#ffdf7e");gM.addColorStop(1,"#d99a22");x.fillStyle=gM;x.fillRect(q,y0,12,h);x.fillStyle="#9a6a10";[y0+8,gy-9].forEach(v=>{x.beginPath();x.arc(q+6,v,2,0,TAU);x.fill()})})}
  x.fillStyle="#1f2540";x.strokeStyle="#cfd3e6";x.lineWidth=2;x.beginPath();x.roundRect(cx-25,y0+18,50,28,7);x.fill();x.stroke();
  x.restore();  yazi(x,yaz,cx,y0+32.5,yaz==="?"?18:17,yaz==="?"?"#f2c14e":"#fff",900)}
function dhKur(sp,id){
  const kart=(A,i)=>({x:13+i*90,y:60,w:84,h:136});
  sar(sp,id,"init",function(eski,f,S,A){if(!f.zb6)return eski.call(this,f,S,A);
    try{A.c.noTheme=true}catch(e){}
    const P=f.clues.map(DH_IP),Z0=S.z={P,as:0,isaret:[false,false,false,false],git:[null,null,null,null],bad:null,ok:0,bos:0,gec:0};S.msg=null;
    A.btn("Tamam",()=>{if(S.locked||simdi()-Z0.gec<450)return;const now=simdi(),p=P[Z0.as],kalan=[0,1,2,3].filter(i=>Z0.git[i]==null);
      const yan=kalan.filter(i=>Z0.isaret[i]===p.uy(f.cands[i]));                          // işaretli ama uyuyor ya da işaretsiz ama uymuyor
      if(!kalan.some(i=>Z0.isaret[i])&&yan.length){Z0.bos=now;ses("pop");return}
      if(yan.length){try{const h=dhIpucu(f.clues[Z0.as]);if(h){f.hint=h;if(game.facts[game.i])game.facts[game.i].hint=h}}catch(e){}A.fail();Z0.bad={t0:now,imza:Z0.isaret.join()};return}
      kalan.forEach(i=>{if(Z0.isaret[i]){Z0.git[i]=now;Z0.isaret[i]=false}});Z0.bad=null;Z0.gec=now;
      if(Z0.as>=P.length-1){Z0.ok=now;A.done()}else{Z0.as++;ses("pop")}},"");
    try{f.celebMs=Math.max(f.celebMs||0,2800)}catch(e){}});
  sar(sp,id,"down",function(eski,p,S,A){const f=S.f;if(!f.zb6||!S.z)return eski?eski.call(this,p,S,A):undefined;if(S.locked)return;const Z0=S.z;
    for(let i=0;i<4;i++){if(Z0.git[i]!=null)continue;if(vur(p,kart(A,i),2)){Z0.isaret[i]=!Z0.isaret[i];Z0.bos=0;ses("pop");return}}});
  sar(sp,id,"draw",function(eski,x,S,A){const f=S.f;if(!f.zb6||!S.z)return eski.call(this,x,S,A);const Z0=S.z,W=A.W,now=simdi(),P=Z0.P;
    // yanlışta hangi kartın yanlış olduğu gösterilmez; kilit açılınca bütün ayırma işaretleri silinir
    if(Z0.bad&&zbBit(Z0.bad,now)){Z0.bad=null;Z0.isaret=[false,false,false,false]}
    // ipuçları
    P.forEach((p,k)=>{const gw=P.length>1?176:230,cx=P.length>1?(k?W-10-gw/2:10+gw/2):W/2,acik_=k<=Z0.as,etkin=k===Z0.as&&!S.locked;x.save();
      x.fillStyle=acik_?"#fff":"rgba(255,255,255,.22)";const yn=etkin&&Z0.bad?.5+.5*Math.sin(now/150):0;if(yn)x.fillStyle="#ffe3b3";x.strokeStyle=etkin?"#f59e0b":acik_?"#cfd3e6":"rgba(255,255,255,.8)";x.lineWidth=etkin?3+3*yn:1.5;if(!acik_)x.setLineDash([5,4]);x.beginPath();x.roundRect(cx-gw/2,10,gw,34,12);x.fill();x.stroke();x.restore();
      yazi(x,acik_?f.clues[k]:(k+1)+". ipucu",cx,27.5,acik_?14.5:13,acik_?(etkin?"#22314d":"#7b8194"):"#fff",800)});
    // aday sayılar: onluk çubuğu + birlik küpleri
    const son=S.locked?[0,1,2,3].find(i=>Z0.git[i]==null):-1;
    for(let i=0;i<4;i++){const b=kart(A,i),v=f.cands[i],g=Z0.git[i];let dy=0,al=1;
      if(g!=null){const u=(now-g)/420;if(u>=1)continue;dy=u*u*70;al=1-u}
      const isr=Z0.isaret[i],sal=!isr&&g==null&&!S.locked?Math.sin(now/600+i*1.3)*1.6:0,uc=S.locked&&i===son?clamp((now-Z0.ok)/500,0,1):0;
      x.save();x.globalAlpha=al*(isr?.5:1);x.translate(b.x+b.w/2,b.y+b.h/2+dy+sal-uc*6);if(isr)x.rotate(-.07);x.translate(-b.x-b.w/2,-b.y-b.h/2);
      x.fillStyle="rgba(0,0,0,.18)";x.beginPath();x.roundRect(b.x+2,b.y+4,b.w,b.h,12);x.fill();
      x.fillStyle=isr?"#dfe3ee":"#fff";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,12);x.fill();
      x.strokeStyle=uc?"#22b573":isr?"#8a90a6":"#cfd3e6";x.lineWidth=uc?4:2;if(isr)x.setLineDash([6,5]);x.stroke();x.setLineDash([]);
      yazi(x,String(v),b.x+b.w/2,b.y+19,22,"#22314d",900);
      const yer=dhBlok(x,v,b.x+b.w/2,b.y+b.h-9,9.4,false);
      if(isr){x.strokeStyle="#6b7280";x.lineWidth=4;x.lineCap="round";x.beginPath();x.moveTo(b.x+14,b.y+38);x.lineTo(b.x+b.w-14,b.y+b.h-14);x.moveTo(b.x+b.w-14,b.y+38);x.lineTo(b.x+14,b.y+b.h-14);x.stroke()}
      x.restore();
    }
    // sandık: sona kalan sayı kilidi açar, içinden o kadar altın çıkar
    const tOk=S.locked?now-Z0.ok:-1,ac=tOk>500?yum((tOk-500)/500):0,gy=A.H-22;
    if(ac>=1){[[-84,-84,0],[84,-90,1.4]].forEach(([dx,dy2,fz])=>yildiz(x,W/2+dx,gy+dy2,6+3*Math.sin(now/190+fz),.95))}
    // önceki turlarda açılan sandıklar solda, sayılarıyla
    (f.eski||[]).forEach((v,k)=>{const cx=24+k*38;x.save();x.translate(cx,gy);x.scale(.27,.27);x.fillStyle="rgba(0,0,0,.2)";dhSandik(x,0,0,1,"");x.restore();x.fillStyle="#fff";x.beginPath();x.roundRect(cx-14,gy-58,28,21,8);x.fill();yazi(x,String(v),cx,gy-47,15,"#22314d",900)});
    dhSandik(x,W/2+(Z0.bad&&now-Z0.bad.t0<900?Math.sin(now/38)*5:0),gy,ac,tOk>300?String(f.a):"?",ac>0?()=>{x.save();x.globalAlpha*=ac;dhBlok(x,f.a,W/2,gy-58,7.6,true);x.restore()}:null);
    if(!S.locked&&Z0.bad)balonOrta(x,W-104,A.H-146,"Sandık açılmadı. İpucunu yeniden oku!",W-46,A.H-64,170);
    else if(!S.locked&&Z0.bos&&now-Z0.bos<2600)balonOrta(x,W-104,A.H-112,"Uymayan sayıya dokun!",W-46,A.H-64,150)});
  return true}
YAMA.dhazine={s:[1],kur:dhKur,H:372};
// ipucu o anki aşamanın ipucundan üretilir
function dhIpucu(s){let m;s=String(s).replace(/\u00a0/g," ");
  if((m=/^(\d+)['’]\S+ büyük$/.exec(s)))return+m[1]===10?"10'dan büyük sayılarda bir onluk çubuğu ve birlikler vardır.":zbDen(+m[1])+" başla, ileri say. Sonra söylediğin sayılar uyar.";
  if((m=/^(\d+)['’]\S+ küçük$/.exec(s)))return+m[1]===10?"10'dan küçük sayılarda onluk çubuğu yoktur.":zbDen(+m[1])+" geriye say. Geride söylediğin sayılar uyar.";
  if((m=/^Birliği (\d+)$/.exec(s)))return"Turuncu küpler birlikleri gösterir. "+m[1]+" tane olanı bul.";
  if((m=/^(\d+) ile (\d+) arasında$/.exec(s)))return m[1]+" ile başla, "+m[2]+" olana kadar say. Aradaki sayılar uyar.";
  if((m=/^(\d+)['’]\S+ (\d+) eksik$/.exec(s)))return zbDen(+m[1])+" geriye "+m[2]+" say.";
  if((m=/^(\d+)['’]\S+ (\d+) fazla$/.exec(s)))return zbDen(+m[1])+" ileriye "+m[2]+" say.";return null}
// 9: her sandığın sayısı bir sonrakinin ipucunda; sayılar büyür
VERI.dhazine=F=>{const r=zbRas("dhazine"),a1=zbRi(r,5,8),d2=zbRi(r,1,Math.min(4,a1-2)),a2=10+d2,a3=zbRi(r,a2+2,16),k4=zbRi(r,1,3),a4=20-k4;
  const T=[{a:a1,clues:["10'dan küçük",zbDen(a1+1)+" 1 eksik"],c:[a1,a1-zbRi(r,1,3),a1+10,10+zbRi(r,1,a1-1)]},
    {a:a2,clues:[zbDen(a1)+" büyük","Birliği "+d2],c:[a2,d2,a2+1,a1+1<10&&a1+1!==d2?a1+1:a2+3]},
    {a:a3,clues:[a2+" ile "+(a3+2)+" arasında",zbDen(a3-1)+" 1 fazla"],c:[a3,a3+1,a3-1,a3+2+zbRi(r,0,1)]},
    {a:a4,clues:[zbDen(a3)+" büyük",zbDen(20)+" "+k4+" eksik"],c:[a4].concat(zbKar(r,[17,18,19,20].filter(v=>v>a3&&v!==a4)).slice(0,2),[a3-zbRi(r,1,2)])}];
  const Q=["Birinci ipucuna uymayan sayıları ayır, Tamam'a bas. Sonra ikinci ipucu açılacak.","İkinci sandığın sayısı "+zbDen(a1)+" büyük. Uymayan sayıları ayır, Tamam'a bas.","Üçüncü sandık! İpucunu oku, uymayan sayıları ayır, Tamam'a bas.","Son sandıkta en çok altın var. Uymayan sayıları ayır, Tamam'a bas."];
  const L=T.map((q,i)=>({t:i<2?"Onluk ve birlik":"Komşu sayılar",a:q.a,cands:zbKar(r,q.c),clues:q.clues,eski:T.slice(0,i).map(z=>z.a),q:Q[i],hint:dhIpucu(q.clues[0]),ansTxt:q.a<10?q.a+": "+q.a+" birlik":q.a+": 1 onluk "+(q.a-10)+" birlik",zb6:1}));
  if(!L.every(dhUygun)){Z.hata.push("dhazine tur "+JSON.stringify(L.map(z=>[z.cands,z.clues])));return}zbTur(F,L)};

// =====================================================================================
// 17) BALON BALIĞI 1 (pbal1) · ana oturumun kararı: ilk tur tek hamleli kalır (ısınma), ikinci tur iki hamleli olur.
//     Tur verisi yalnız oyun başlarken değişir (takvim hesabına girmez; gün sırası ölçümü RAPOR'da).
//     İkinci tur: aynı başlangıç sayısı, hedef "aynısını ekle, sonra 1 daha" (2 → 4 → 5); iki düğme, en çok 2 basış.
// =====================================================================================
VERI.pbal1=F=>{const a=F[0],b=F[1],c=F[2];if(!a||!b||!c||b._sozel||b.fin||c._sozel||c.fin)return;
  if(!(Array.isArray(b.ops)&&b.ops.length===1&&b.ops[0]==="d2"&&b.k===1&&a.k===1&&Array.isArray(c.ops)&&c.ops.length===2&&c.k===2))return;
  const s=b.start,t=2*s+1,m=/^Balon balığında (\d+) yazıyor\. Düğmelere basarak sayıyı (\d+) yap\. En çok (\d+) kez basabilirsin\.$/.exec(String(c.q).replace(/\u00a0/g," "));
  if(!m||!(t<=20)||(c.start===s&&c.target===t))return;
  F[1]=Object.assign({},b,{target:t,ops:c.ops.slice(),k:2,path:["d2","p1"],a:"pb-"+s+"-"+t,t:c.t,ask:c.ask,q:"Balon balığında "+s+" yazıyor. Düğmelere basarak sayıyı "+t+" yap. En çok 2 kez basabilirsin.",hint:c.hint,ansTxt:s+" → aynısını ekle: "+2*s+" → 1 daha: "+t})};
if(!YAMA.pbal1)YAMA.pbal1={s:[1],kur:()=>false};

// =====================================================================================
// KAYIT: motorları sar (tanım ilk çalışmada yakalanır ve bir kez yamalanır)
// YAMA[id].H varsa tuval yalnız bu oyunda o yükseklikte kurulur (tanımın H değeri çağrı boyunca değişir, sonra geri alınır).
// =====================================================================================
try{const st=document.createElement("style");st.id="zb6-css";st.textContent="#area.zb6-ovg canvas.toca1ov{display:none!important}";document.head.appendChild(st)}catch(e){}
if(typeof startPlay==="function"){const _sp=startPlay;startPlay=function(){try{const a=document.getElementById("area");if(a)a.classList.remove("zb6-ovg")}catch(e){}return _sp.apply(this,arguments)}}
// Soru cümleleri oyunun ilk nextRound çağrısından hemen önce, dört tur için birden değişir. Önce cümle çeşitleme (cumleCesitle)
// uygulanır ki eşleme özgün cümleleri görsün; o katman startPlay sonunda bir kez daha çalışır ve yeni cümlelere dokunmaz.
if(typeof nextRound==="function"){const _nr=nextRound;nextRound=function(){try{const id=game&&game.g&&game.g.id;if((SORU[id]||SIRALA[id]||VERI[id])&&benimMi(id)&&!game._zb6soru&&Array.isArray(game.facts)){game._zb6soru=1;
      if(VERI[id]){try{VERI[id](game.facts)}catch(e){zbErr("veri "+id,e)}}
      if(SIRALA[id]){const F=game.facts,n=Math.min(4,F.length),uy=[];for(let i=0;i<n;i++){const f=F[i];if(!f||f._sozel||f._zb2fin||f.fin){uy.length=0;break}uy.push(f)}
        if(uy.length===n&&n>1){const lv=uy.map(f=>f.lvl),sr=uy.map((f,i)=>[SIRALA[id](f),i,f]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(z=>z[2]);sr.forEach((f,i)=>{F[i]=f;if(lv[i]!==undefined)f.lvl=lv[i]})}}
      if(SORU[id]){try{if(typeof window.cumleCesitle==="function")game.facts=window.cumleCesitle(game.facts.slice(),game.date,store.grade,id)}catch(e){}
      for(let i=0;i<Math.min(4,game.facts.length);i++){const f=game.facts[i];if(f&&typeof f.q==="string"&&!f._sozel&&!f._zb2fin&&!f.fin){const q=SORU[id](f.q,i);if(q!==f.q)game.facts[i]=Object.assign({},f,{q})}}}}}catch(e){zbErr("soru",e)}return _nr.apply(this,arguments)}}
Z.sp={};
Object.keys(YAMA).forEach(id=>{const eski=ENGINES[id];if(typeof eski!=="function")return;
  ENGINES[id]=function(area){const self=this,args=arguments,y=YAMA[id];let benim=false;try{benim=benimMi(id)}catch(e){}
    const cagir=()=>{const sp=Z.sp[id];if(benim&&sp&&y.H&&!Z.kapali[id]){const h0=sp.H;sp.H=y.H;try{return eski.apply(self,args)}finally{sp.H=h0}}return eski.apply(self,args)};
    let stop=cagir();
    try{if(benim){const A=window._kA,sp=window._kSpec;
      if(A&&A.c&&area.contains(A.c)&&sp){if(!sp._zb6)sp._zb6={};if(!sp._zb6[id]){sp._zb6[id]=1;Z.sp[id]=sp;if(y.kur(sp,id)||y.H){try{if(typeof stop==="function")stop()}catch(_){}try{area.innerHTML=""}catch(_){}stop=cagir()}}}
      try{area.classList.toggle("zb6-ovg",!!y.ovg&&!Z.kapali[id])}catch(_){}
      // üst çizim (her karede, öbür katmanların çiziminden sonra): 2. sınıfta alttaki Okti şeridini kendi sözümüzle yeniden çizmek için
      const A1=window._kA;
      if(y.ust&&A1&&A1.c&&area.contains(A1.c)){const S=window._kS,A0=A1;let can=true,raf=0;const dongu=()=>{if(!can)return;try{if(A0.c.isConnected&&S&&S.f&&acik(id))y.ust(A0.x,S,A0)}catch(e){can=false;zbErr("üst "+id,e)}if(can)raf=requestAnimationFrame(dongu)};raf=requestAnimationFrame(dongu);
        const stop0=stop;stop=function(){can=false;try{cancelAnimationFrame(raf)}catch(_){}return typeof stop0==="function"?stop0.apply(this,arguments):undefined}}}}
    catch(e){zbErr("motor "+id,e);Z.kapali[id]=1}
    return stop}});
Z.YAMA=YAMA;Z.VERI=VERI;
}catch(e){zbErr("katman",e)}
})();
