/* =====================================================================================
   SAYIGO · DÜZELTİCİ 4 KATMANI · tarama_zb15.js (25 Aralık 2026)
   Ocak (2027-01) oyunlarından Denetçi 1'in ağır kusurla döndürdüğü beşi, OYUN_CERCEVESI.md (20 madde) için baştan kuruldu:
     1. sınıf: dboy (21 Ocak, Yosun Boyu), dterazi (22 Ocak, Deniz Terazisi)
     2. sınıf: dsaat (17 Ocak, Dalış Saati), dalgic (23 Ocak, Dalgıç Derinliği), dsandik (29 Ocak, Hazine Sandığı)
   Eski sürümleri tarama_zb3.js (dterazi, dsandik) ve tarama_zb6.js'te (dboy, dalgic, dsaat) durur; bu katman onların ÜSTÜNE biner.
   Kurallar: tek IIFE, tek global (window.zb15Oyun). zb15Oyun.kapali[id] doluysa ya da hata olursa oyun eski hâliyle açılır.
   Sayfaya tarama_zb1..zb13'ten SONRA, tarama_zb14'ten ÖNCE yüklenir. Başka oyuna dokunmaz. 5. tura (final) dokunulmaz.
   Yöntem (tarama_zb7.js ile aynı): yeni turlar YALNIZ oyun açılırken (startPlay → dailyFacts2) verilir. gameForDate ve setFor
   çalışırken katman saydamdır; gün sırası bu katmandan etkilenmez.
   Sınama için: zb15Oyun.turlar(1, "2027-01-21", "dboy") turları, zb15Oyun.hepAcik=true doğrudan dailyFacts2 çağrılarını açar.
   Bu dosya duzelt4/z15/parca/*.js dosyalarından duzelt4/z15/yap.py ile birleştirilir.
   ===================================================================================== */
;(function(){
"use strict";
if(window.zb15Oyun)return; /* dikkat: window.zb15 adı kullanılmaz (<script id="zb15"> etiketiyle çakışır) */
const Z=window.zb15Oyun={surum:"25.12-1",hata:[],kapali:{},hepAcik:false};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("zb15 "+yer,e)}catch(_){}};
try{
if(typeof ENGINES==="undefined"||typeof sbEngine!=="function"||typeof dailyFacts!=="function"||typeof dailyFacts2!=="function"||typeof startPlay!=="function")throw new Error("çekirdek bulunamadı");

// =====================================================================================
// 0) ORTAK YARDIMCILAR
// =====================================================================================
const PI2=Math.PI*2;
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const sec=(r,a)=>a[Math.floor(r()*a.length)];
const karis=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const yum=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
const hit=(p,b,pay)=>{pay=pay||0;return p.x>=b.x-pay&&p.x<=b.x+b.w+pay&&p.y>=b.y-pay&&p.y<=b.y+b.h+pay};
const azHareket=()=>{try{return typeof reduced!=="undefined"&&!!reduced}catch(e){return false}};
const ses=k=>{try{sfx[k]()}catch(e){}};
const soyle=(S,m)=>{S.msg={m,t:S.t}};
const kilitli=()=>{try{return !!(game&&game.kilit)}catch(e){return false}};
// yanlıştan sonra sahne ne zaman düzeltme hâline döner: kilit açılınca (sahneye dokununca); kilit hiç kurulmadıysa (5. yanlış) kısa süre sonra.
// Böylece yanlışın sonucu çocuk bakarken durur, ama kilit açıldıktan sonra cevap ya da ipucu sahnede kalmaz. an.bitT: kararın verildiği an.
const kilitGecti=(an,S,bekle)=>{if(kilitli()){an.kg=1;return false}return !!an.kg||S.t-(an.bitT||0)>(bekle||170)};
// ---- Türkçe sayı ekleri (3'ten, 6'ya, 40'a, 9'u ...)
const TRW=n=>{n=Math.abs(Math.round(n));const U=["","bir","iki","üç","dört","beş","altı","yedi","sekiz","dokuz"],O=["","on","yirmi","otuz","kırk","elli","altmış","yetmiş","seksen","doksan"];if(n===0)return"sıfır";if(n%10)return U[n%10];if(n%100)return O[(n%100)/10];if(n%1000)return"yüz";if(n%1000000)return"bin";return"milyon"};
function ek(n,k){const w=TRW(n),v=[...w].filter(c=>"aeıioöuü".includes(c)).pop(),back="aıou".includes(v),son=w.slice(-1),sesli="aeıioöuü".includes(son),sert="çfhkpsşt".includes(son);
  const a=back?"a":"e",i=back?("ou".includes(v)?"u":"ı"):("öü".includes(v)?"ü":"i");let e="";
  if(k==="e")e=(sesli?"y":"")+a;else if(k==="i")e=(sesli?"y":"")+i;else if(k==="de")e=(sert?"t":"d")+a;else if(k==="den")e=(sert?"t":"d")+a+"n";
  else if(k==="er")e=(sesli?"ş":"")+a+"r";else if(k==="in")e=(sesli?"n":"")+i+"n";else if(k==="li")e="l"+i;else if(k==="lik")e="l"+i+"k";else if(k==="le")e=(sesli?"y":"")+"l"+a;
  return n+"'"+e}
Z.ek=ek;
const bin=n=>n>=10000?String(n).replace(/\B(?=(\d{3})+$)/g,"\u00A0"):String(n);
// ---- 3D görseller (Fluent, sayfaya gömülü SPR.IM). Balık, yengeç, deniz anası "canli-yeni" katmanında
//      rengine göre desenli yeni resme çevrilir; boy ve yer yeni resmin GÖRÜNEN kutusuna göre hesaplanır.
const IM=k=>{const im=window.SPR&&SPR.IM&&SPR.IM[k];return im&&im.complete&&im.naturalWidth?im:null};
const CANLI={fish:"f",hr_fish:"f",tropical_fish:"t",hr_tropical_fish:"t",crab:"c",hr_crab:"c",jellyfish:"j",hr_jellyfish:"j"};
const YENI_AD={kirmizi:"kirmizi",turuncu:"palyaco",sari:"sari",yesil:"yesil",turkuaz:"turkuaz",mavi:"mavi",mor:"morT",pembe:"pembe"};
function yeniRes(k,renk){try{const zb=window.ZBALIK;if(!zb||zb.kapali||!zb.IM)return null;const t=CANLI[k];if(!t||renk==="gri")return null;const ad=renk?YENI_AD[renk]:({f:"mavi",t:"mor",c:"kirmizi",j:"mavi"})[t];const im=zb.IM[(t==="t"?"f":t)+"_"+ad];return im&&im.complete&&im.naturalWidth?im:null}catch(e){return null}}
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0;const l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}return[h,s,l]}
function hsl2rgb(h,s,l){if(s===0){const v=Math.round(l*255);return[v,v,v]}const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;const f=t=>{if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p};return[Math.round(f(h+1/3)*255),Math.round(f(h)*255),Math.round(f(h-1/3)*255)]}
// renk adı → boya (tek ana renk). Pembe ile kırmızı aynı oyunda yan yana kullanılmaz.
const BOYA={kirmizi:{h:2},turuncu:{h:26},sari:{h:50,lm:.74,la:.2},yesil:{h:128},turkuaz:{h:181},mavi:{h:216},mor:{h:272},pembe:{h:318,lm:.72,la:.25},gri:{h:0,gri:1}};
const BC={};
function boyali(k,ad){const key=k+"|"+ad;if(BC[key])return BC[key];const im=IM(k),T=BOYA[ad];if(!im||!T)return null;
  try{const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0);const D=x.getImageData(0,0,c.width,c.height),d=D.data;
    for(let i=0;i<d.length;i+=4){if(d[i+3]<6)continue;const q=rgb2hsl(d[i],d[i+1],d[i+2]);let v;
      if(T.gri)v=hsl2rgb(0,0,clamp(q[2]*.5+.42,0,1));else v=hsl2rgb(T.h/360,q[1]*(1-Math.abs(2*q[2]-1))>.12?clamp(q[1]*1.15+.1,0,1):q[1]*.5,clamp(q[2]*(T.lm||.92)+(T.la||.03),0,1));
      d[i]=v[0];d[i+1]=v[1];d[i+2]=v[2]}
    x.putImageData(D,0,0);return BC[key]=c}catch(e){zbErr("boya "+key,e);return null}}
const VB={};
function olcKutu(im){try{const n=64,c=document.createElement("canvas");c.width=c.height=n;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0,n,n);const d=x.getImageData(0,0,n,n).data;let x0=n,y0=n,x1=-1,y1=-1;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(d[(j*n+i)*4+3]>40){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}
    if(x1<0)return{x:0,y:0,w:1,h:1};return{x:x0/n,y:y0/n,w:(x1-x0+1)/n,h:(y1-y0+1)/n}}catch(e){return{x:0,y:0,w:1,h:1}}}
// görünen kutu: canlılarda yeni resimden, öbürlerinde kütüphane resminden ölçülür
function vbb(k,renk){const key=k+"|"+(renk||"");if(VB[key])return VB[key];const y=yeniRes(k,renk);if(y)return VB[key]=olcKutu(y);
  const im=IM(k);if(!im)return null;const bekle=!!(window.ZBALIK&&ZBALIK.IM&&!ZBALIK.kapali&&CANLI[k]&&renk!=="gri"),e2=key+"|eski"; // yeni resim henüz yüklenmediyse geçici ölçü
  if(!VB[e2])VB[e2]=olcKutu(im);if(!bekle)VB[key]=VB[e2];return VB[e2]}
// çizilecek kaynak ve ölçek: s = görünen çizimin en uzun kenarı (yon:"w" genişlik, "h" yükseklik)
function sprOlc(k,s,o){o=o||{};const src=o.renk?boyali(k,o.renk):IM(k);if(!src)return null;const b=vbb(k,o.renk)||{x:0,y:0,w:1,h:1},iw=src.naturalWidth||src.width,ih=src.naturalHeight||src.height,vw=b.w*iw,vh=b.h*ih,sc=(o.yon==="w"?s/vw:o.yon==="h"?s/vh:s/Math.max(vw,vh));return{src,b,iw,ih,sc,w:vw*sc,h:vh*sc}}
// görünen kısmı (cx,cy) ortalı çizer. o: {renk,flip,al,rot,sx,sy,yon}
function spr(x,k,cx,cy,s,o){o=o||{};const q=sprOlc(k,s,o);if(!q)return false;const dw=q.iw*q.sc,dh=q.ih*q.sc,ox=(q.b.x+q.b.w/2)*dw,oy=(q.b.y+q.b.h/2)*dh;
  try{if(window._OR&&!window._ORx)window._OR.push([k,Math.round(Math.max(q.w,q.h))])}catch(e){}
  x.save();x.translate(cx,cy);if(o.rot)x.rotate(o.rot);if(o.flip)x.scale(-1,1);if(o.sx||o.sy)x.scale(o.sx||1,o.sy||1);if(o.al!=null)x.globalAlpha*=o.al;x.drawImage(q.src,-ox,-oy,dw,dh);x.restore();return true}
// tabanı gy çizgisine oturur (her nesne bir yüzeyde durur)
function sprG(x,k,cx,gy,s,o){const q=sprOlc(k,s,o);if(!q)return false;return spr(x,k,cx,gy-q.h/2,s,o)}
const sprBoy=(k,s,o)=>{const q=sprOlc(k,s,o);return q?{w:q.w,h:q.h}:{w:s,h:s}};
// ---- yazı, hap, kutu, Okti, balon, kum
const yaz=(x,t,cx,cy,fs,col,w8,al)=>{x.save();x.font=(w8||"800")+" "+fs+"px Nunito, sans-serif";x.textAlign=al||"center";x.textBaseline="middle";x.fillStyle=col||"#22314d";x.fillText(String(t),cx,cy);x.restore()};
const yazW=(x,t,fs,w8)=>{x.save();x.font=(w8||"800")+" "+fs+"px Nunito, sans-serif";const w=x.measureText(String(t)).width;x.restore();return w};
function hap(x,t,cx,cy,fs,bg,fg){x.save();x.font="800 "+(fs||13)+"px Nunito, sans-serif";const w=x.measureText(t).width+18,h=Math.max(fs||13,17)+8;x.fillStyle=bg||"rgba(10,40,80,.55)";x.beginPath();x.roundRect(cx-w/2,cy-h/2,w,h,h/2);x.fill();x.fillStyle=fg||"#fff";x.textAlign="center";x.textBaseline="middle";x.fillText(t,cx,cy+1);x.restore();return w}
const kutuCiz=(x,b,t,fs,o)=>{o=o||{};x.save();if(o.al!=null)x.globalAlpha*=o.al;x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,11);x.fill();x.fillStyle=o.bg||"#fff7e0";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,11);x.fill();x.strokeStyle=o.line||"#7c5cff";x.lineWidth=o.lw||2;x.stroke();x.restore();if(t!=null&&t!=="")yaz(x,t,b.x+b.w/2,b.y+b.h/2+1,fs||14,o.col||"#5b3fd6","900")};
const kart=(x,b,t,fs,o)=>{o=o||{};x.save();x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,9);x.fill();x.fillStyle=o.bg||"#fff";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();x.strokeStyle=o.line||"#b9a8f5";x.lineWidth=o.lw||2;if(o.dash)x.setLineDash(o.dash);x.stroke();x.restore();if(t!=null&&t!=="")yaz(x,t,b.x+b.w/2,b.y+b.h/2+1,fs||18,o.col||"#22314d","900")};
const halka=(x,b,col)=>{x.save();x.strokeStyle=col||"#ffd43b";x.lineWidth=4;x.beginPath();x.roundRect(b.x-3,b.y-3,b.w+6,b.h+6,12);x.stroke();x.restore()};
function oktiCiz(x,cx,gy,w,o){o=o||{};const hop=o.hop?-Math.abs(Math.sin(o.hop/7))*7:0;x.save();x.fillStyle="rgba(60,50,30,.22)";x.beginPath();x.ellipse(cx,gy,w*.36,4,0,0,PI2);x.fill();x.restore();
  try{if(window._OR&&!window._ORx)window._OR.push(["okti",Math.round(w)])}catch(e){}
  try{if(window.oktiCanvas)oktiCanvas(x,cx,gy-w*.45+hop,w,o.mood||"happy",!!o.flip,[])}catch(e){}}
function satirlar(x,t,maxW){const ws=String(t).split(" ");const L=[];let a="";for(const w of ws){const s=(a?a+" ":"")+w;if(a&&x.measureText(s).width>maxW){L.push(a);a=w}else a=s}if(a)L.push(a);return L}
// balon: (bx: sol kenar, cy: orta yükseklik) Okti'nin sağında durur; kuyruk sola bakar
function balon(x,bx,cy,t,maxW,yon,fs){if(!t)return;fs=fs||13;x.save();x.font="800 "+fs+"px Nunito, sans-serif";const L=satirlar(x,t,maxW-22).slice(0,3);const bw=Math.min(maxW,Math.max.apply(null,L.map(s=>x.measureText(s).width))+22),lh=Math.max(fs,17)+1,bh=L.length*lh+10;const X=yon==="sag"?bx-bw:bx,y0=cy-bh/2;
  x.fillStyle="#fff";x.strokeStyle="#d8cff5";x.lineWidth=1.5;x.beginPath();x.roundRect(X,y0,bw,bh,12);x.fill();x.stroke();
  x.beginPath();if(yon==="sag"){x.moveTo(X+bw-1,cy-6);x.lineTo(X+bw+9,cy+3);x.lineTo(X+bw-1,cy+5)}else{x.moveTo(X+1,cy-6);x.lineTo(X-9,cy+3);x.lineTo(X+1,cy+5)}x.closePath();x.fillStyle="#fff";x.fill();
  x.fillStyle="#2b2a33";x.textAlign="center";x.textBaseline="middle";L.forEach((s,i)=>x.fillText(s,X+bw/2,y0+5+lh/2+i*lh+1));x.restore()}
function kum(x,W,y,h){x.save();const g=x.createLinearGradient(0,y,0,y+h);g.addColorStop(0,"#f1dca8");g.addColorStop(1,"#d9b97a");x.fillStyle=g;x.fillRect(0,y,W,h);
  x.fillStyle="#f6e6bd";x.beginPath();x.moveTo(0,y+6);for(let px=0;px<=W;px+=48)x.quadraticCurveTo(px+24,y-2,px+48,y+6);x.lineTo(W,y);x.lineTo(0,y);x.closePath();x.fill();
  x.fillStyle="rgba(150,110,60,.28)";[[.62,.74,4],[.7,.84,3],[.86,.6,3.5],[.34,.88,3],[.93,.88,2.5]].forEach(q=>{x.beginPath();x.ellipse(q[0]*W,y+q[1]*h,q[2]*1.6,q[2],0,0,PI2);x.fill()});x.restore()}
const denizBg=(x,W,H,t)=>{try{seaBg(x,W,H,t,false)}catch(e){x.fillStyle="#3a8fc4";x.fillRect(0,0,W,H)}};
// alt şerit: kum + Okti + balon. o: {h, soz, mood, hop, ow, ox}
function serit(x,W,H,o){const h=o.h||54,y=H-h;kum(x,W,y,h);const w=o.ow||54,cx=o.ox||38,gy=H-9;oktiCiz(x,cx,gy,w,{mood:o.mood,hop:o.hop});if(o.soz&&!(window._ipSus&&_ipSus()))balon(x,cx+w*.5+12,y+h*.52,o.soz,W-(cx+w*.5+12)-10)}
// Okti'nin sözü: başarıda okSoz; yanlıştan sonra (kilit açılana kadar ve biraz sonrası) uyarı; yoksa yönerge
const sozSec=(S,ok,okSoz,vars)=>ok?okSoz:window._ipSus&&_ipSus()?"":(S.msg&&S.t-S.msg.t<(kilitli()?99999:190))?S.msg.m:vars;
// kabarcık (kısa ömürlü parçacık): başarıda sahne hareketlenir
function kabarcik(S,cx,cy,n){S.kb=S.kb||[];for(let i=0;i<(n||6);i++)S.kb.push({x:cx+(Math.random()-.5)*30,y:cy+(Math.random()-.5)*12,r:2+Math.random()*4,v:.6+Math.random()*1.1,t:S.t})}
function kabarcikCiz(x,S){if(!S.kb||!S.kb.length)return;x.save();x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=1.2;S.kb=S.kb.filter(b=>S.t-b.t<90);S.kb.forEach(b=>{const e=S.t-b.t;x.globalAlpha=clamp(1-e/90,0,1);x.beginPath();x.arc(b.x+Math.sin(e/9+b.r)*3,b.y-e*b.v,b.r,0,PI2);x.stroke()});x.restore()}
// kumu sahnenin kendisi çizdiyse: yalnız Okti + balon. o: {h, soz, mood, hop, ow, ox, sag: sağda boş kalacak pay}
function serit0(x,W,H,o){const h=o.h||54,y=H-h,w=o.ow||54,cx=o.ox||38,gy=H-9;oktiCiz(x,cx,gy,w,{mood:o.mood,hop:o.hop});if(o.soz&&!(window._ipSus&&_ipSus()))balon(x,cx+w*.5+12,y+h*.52,o.soz,W-(cx+w*.5+12)-10-(o.sag||0))}
// ilk hamlede "önce hamleni yap" uyarısı kalkar; yanlış cevaptan sonraki ipucu durur
const mesajSil=()=>{try{if(game&&!game.tries&&!game.kilit)setMsg("","")}catch(e){}};
// ---- oyun kaydı
const OYUN={}; // id -> {sinif, uret(r,ds)->5 tur, spec(F)->sbEngine tanımı}
const GOREV={}; // id -> ana ekrandaki tek satırlık görev yazısı
const ocakMi=ds=>String(ds||"").slice(5,7)==="01";
const benim=(g,ds,id)=>{const o=OYUN[id];return !!(o&&!Z.kapali[id]&&ocakMi(ds)&&+g===o.sinif)};
const kopya=v=>JSON.parse(JSON.stringify(v));
const ONB={};
function turlar(g,ds,id){const key=g+"|"+ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|zb15"));for(let i=0;i<5;i++)r();const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length!==5)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._zb15=id;f.keepOrder=1;f.lvl=["E","E","N","N","F"][i];if(f.celebMs==null)f.celebMs=2800});ONB[key]=JSON.stringify(F)}
  const F=JSON.parse(ONB[key]);F[4].fin=true;const alt=kopya(F[3]);alt.lvl="N";alt._zbAlt=1;F[4].alt=alt;return F}
Z.turlar=turlar;
// sbEngine tanımını güvenli sar: çizim/dokunma hatası oyunu dondurmasın
function guvenli(sp,id){const o=Object.assign({},sp);["init","down","move","up","draw"].forEach(k=>{if(typeof sp[k]!=="function")return;o[k]=function(){try{return sp[k].apply(o,arguments)}catch(e){if(!o._hataSay){o._hataSay=1;zbErr(id+"."+k,e)}}}});
  // saat: motor S.t'yi her karede 1 artırır; yavaş ya da 120 Hz ekranda hareketler hep saniyede 60 adım sürsün diye gerçek süreye göre düzeltilir
  const ciz=o.draw;let son=0,art=0;if(ciz)o.draw=function(x,S,A){const n=performance.now(),dt=son?Math.min(130,n-son):16.7;son=n;art+=dt*.06;const k=Math.floor(art+.02);art=Math.max(0,art-k);S.t+=k-1;return ciz.call(o,x,S,A)};
  return o}


/*[dboy*/
// =====================================================================================
// 1) YOSUN BOYU (dboy, 1. sınıf, 21 Ocak): standart olmayan birimle ölçme (MAT.1.1.8).
//    Yengeç yosunun tepesine çıkacak: çocuk küplerle merdiven kurar, sonra KAÇ KÜP olduğunu üstteki sayılardan söyler.
//    - küp dizerken sayaç, çizgi, işaret yok; hüküm Tamam'da: yengeç küp küp tırmanır. Merdiven kısaysa tepeye yetişemez,
//      uzunsa yosunu geçer, sayı tutmazsa yengeç şaşırır. Sonra sahne turun başına döner (kilitte sayılacak iz kalmaz)
//    - turlar bağlı: aynı yosun uzar (eski küpler durur) → yanda yeni yosun → iki merdivenin farkı
//    - hiç küp konmadan ya da sayı seçilmeden Tamam sayılmaz
// =====================================================================================
function dyYosun(x,cx,G,h,t,k){if(h<2)return;x.save();x.lineCap="round";x.lineJoin="round";const n=Math.max(5,Math.round(h/12)),P=[];for(let i=0;i<=n;i++){const u=i/n;P.push([cx+Math.sin(t/34+u*4.4+k)*7*Math.sin(u*Math.PI),G-h*u])}
  for(let i=1;i<=n;i++){const u=i/n,a=P[i-1],b=P[i];if(i%2===0&&i<n){const yon=(i/2)%2?1:-1;x.fillStyle=yon>0?"#3fae5a":"#2f9a4c";x.beginPath();x.ellipse(b[0]+yon*9,b[1]+3,9,4.2,yon*-.5,0,PI2);x.fill()}
    x.strokeStyle=i%2?"#2e9c4d":"#37ab57";x.lineWidth=11-u*4.5;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
  x.strokeStyle="rgba(190,255,200,.5)";x.lineWidth=2;x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0]-1.5,p[1]):x.moveTo(p[0]-1.5,p[1]));x.stroke();
  x.fillStyle="#7fe08f";x.beginPath();x.arc(cx,G-h+3.2,3.2,0,PI2);x.fill();x.restore()}
function dyKup(x,cx,y,u,o){o=o||{};x.save();if(o.al!=null)x.globalAlpha*=o.al;const b={x:cx-u/2+1,y:y+1,w:u-2,h:u-2},g=x.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,o.yesil?"#8fe3b4":o.kotu?"#ffc089":"#ffd27a");g.addColorStop(1,o.yesil?"#35b47a":o.kotu?"#ff7a1a":"#f29f2c");x.fillStyle=g;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,5);x.fill();x.strokeStyle=o.yesil?"#1f7a55":o.kotu?"#c2410c":"#a8641a";x.lineWidth=2;x.stroke();x.fillStyle="rgba(255,255,255,.45)";x.beginPath();x.roundRect(b.x+3.5,b.y+3.5,b.w-7,4.5,2);x.fill();x.restore()}
const DY={W:380,H:372,bg:denizBg,G:300,u:31,kx:[126,294],yx:[80,248],MAXC:8,
  dugme(i){return{x:11+i*40,y:6,w:36,h:36}},
  basaDon(S){S.c=S.f.bas.slice();S.sec=0;S.an=null;S.dok=false},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.c=f.bas.slice();S.sec=0;S.dusT=-99;S.dok=false;S.gel=S.t;
    A.btn("↩ Geri al",()=>{if(S.locked||S.an)return;if(f.fark){S.sec=0;S.msg=null;return}if(S.c[f.s]>f.bas[f.s]){S.c[f.s]--;S.msg=null;ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;
      if(!f.fark&&S.c[f.s]===f.bas[f.s]){soyle(S,"Önce merdivene küp koy.");return}
      if(!S.sec){soyle(S,f.fark?"Kaç küp uzun? Yukarıdan sayısını seç.":"Kaç küp oldu? Yukarıdan sayısını seç.");return}
      S.msg=null;S.an={t0:S.t,c:S.c[f.s],sec:S.sec,bitti:false}},"")},
  down(p,S,A){const f=S.f;if(S.locked||S.an)return;
    for(let i=0;i<9;i++)if(hit(p,this.dugme(i),2)){S.sec=S.sec===i+1?0:i+1;S.msg=null;mesajSil();ses("pop");return}
    if(f.fark){soyle(S,"Küpler hazır. Farkı say, sayısını seç.");return}
    if(Math.abs(p.x-this.kx[f.s])<36&&p.y>46&&p.y<this.G+12){if(S.c[f.s]>=this.MAXC){soyle(S,"Merdiven su yüzüne vardı.");return}S.c[f.s]++;S.dusT=S.t;S.dok=true;S.msg=null;mesajSil();ses("pop");return}
    soyle(S,"Küp koymak için merdivene dokun.")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,G=this.G,u=this.u,an=S.an,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,AD=13;
    // hüküm: yengeç tırmanır (fark turunda fazla küpler sayılır), sonra karar
    const sure=an?(f.fark?46:an.c*AD+22):0,es=an?S.t-an.t0:0;
    if(an&&!an.bitti&&es>sure){an.bitti=true;an.bitT=S.t;an.iyi=f.fark?an.sec===f.hed:(an.c===f.hed&&an.sec===f.hed);if(an.iyi){S.okT=S.t;S.lastOk=S.t;kabarcik(S,this.kx[f.fark?1:f.s],G-f.boy[f.fark?1:f.s]*u-10,10);A.done()}}
    if(an&&an.bitti&&!an.iyi&&!ok&&S.t-an.bitT>85){soyle(S,f.fark?"Kısa merdivenin bittiği yerden yukarı kaç küp var?":an.c<f.hed?"Yosunun tepesine kadar kaç küp daha gerekir?":an.c>f.hed?"Kaç küp yosunun tepesini geçti?":"Merdiven tamam. Küpleri aşağıdan yukarı say: kaç tane?");this.basaDon(S);A.fail()}
    const kotu=!!(S.an&&S.an.bitti&&!S.an.iyi&&!ok),yan=.55+.45*Math.sin(S.t/7);
    // arkada yüzen balık ve yengecin kabarcıkları: beklerken sahne durmaz
    {const fx=((S.t*.55*a+40)%(W+90))-45;spr(x,"hr_tropical_fish",fx,112+Math.sin(S.t/21)*9*a,30,{renk:"sari",flip:true,al:.9});const gx=W+45-((S.t*.4*a+200)%(W+90));spr(x,"hr_fish",gx,196+Math.sin(S.t/17+2)*7*a,24,{renk:"turkuaz",al:.85});if(!azHareket()&&S.t%46===0)kabarcik(S,this.kx[f.fark?1:f.s]+38,G-20,2)}
    kum(x,W,G,H-G);
    // yosunlar: 2. turda aynı yosun uzar
    [0,1].forEach(s=>{if(!f.boy[s])return;let h=f.boy[s]*u;if(f.uzar&&s===0)h=(f.uzar+(f.boy[0]-f.uzar)*yum((S.t-S.gel-10)/70))*u;if(f.yeni&&s===1)h*=yum((S.t-S.gel-6)/60);dyYosun(x,this.yx[s],G,h,S.t,s*2.1)});
    // küpler
    [0,1].forEach(s=>{const n=an&&!f.fark&&s===f.s?an.c:S.c[s];for(let i=0;i<n;i++){let y=G-(i+1)*u;if(!an&&s===f.s&&i===n-1&&S.t-S.dusT<10)y-=(1-yum((S.t-S.dusT)/10))*34;
        let o=null,no=0;
        if(f.fark){const fazla=s===1&&i>=f.boy[0];if(fazla&&an){const k=i-f.boy[0];if(ok||an.iyi){o={yesil:1};no=k+1}else if(an.bitti)o={kotu:1};else if(es>k*8)o={yesil:0}}}
        else if(s===f.s&&an){const cikti=es>=(i+1)*AD;if((ok||an.iyi)||(!an.bitti&&an.c===f.hed&&an.sec===f.hed&&cikti)){o={yesil:1};no=i+1}else if(an.bitti&&!an.iyi&&an.c>f.hed&&i>=f.hed)o={kotu:1}}
        dyKup(x,this.kx[s],y,u,o);if(no)yaz(x,no,this.kx[s],y+u/2+1,17,"#0f5c3c","900")}
      // sıradaki küpün yeri
      if(!an&&!ok&&!f.fark&&s===f.s&&n<this.MAXC){const y=G-(n+1)*u,p=.5+.5*Math.sin(S.t/11);x.save();x.setLineDash([5,4]);x.strokeStyle="rgba(255,255,255,"+(.55+.4*p)+")";x.lineWidth=2;x.beginPath();x.roundRect(this.kx[s]-u/2+1,y+1,u-2,u-2,5);x.stroke();x.fillStyle="rgba(255,255,255,"+(.10+.16*p)+")";x.fill();x.restore()}});
    // yanlışta: kısa merdivenle tepe arası turuncu
    if(kotu&&!f.fark&&S.an.c<f.hed){const y0=G-f.hed*u,y1=G-S.an.c*u;x.save();x.strokeStyle="rgba(255,122,26,"+yan+")";x.lineWidth=3;x.setLineDash([5,4]);x.beginPath();x.roundRect(this.kx[f.s]-u/2+1,y0+1,u-2,y1-y0-2,5);x.stroke();x.restore()}
    // fark turunda kısa merdivenin hizası
    if(f.fark&&an){const y=G-f.boy[0]*u;x.save();x.strokeStyle=kotu?"rgba(255,122,26,"+yan+")":"rgba(255,255,255,.9)";x.lineWidth=2.5;x.setLineDash([6,5]);x.beginPath();x.moveTo(this.kx[0]-u/2,y);x.lineTo(this.kx[1]+u/2+6,y);x.stroke();x.restore()}
    // yengeç
    {let cx,gy,rot=0,hop=0;const s=f.fark?1:f.s,dip=this.kx[s]+38;
      if(an&&!f.fark){const k=clamp(Math.floor(es/AD),0,an.c),v=clamp((es-k*AD)/AD,0,1);if(k<an.c&&!an.bitti){const x0=k?this.kx[s]:dip,y0=G-k*u,y1=G-(k+1)*u;cx=x0+(this.kx[s]-x0)*yum(v);gy=y0+(y1-y0)*yum(v)-Math.sin(v*Math.PI)*9}else{cx=this.kx[s];gy=G-an.c*u;if(ok)hop=Math.abs(Math.sin(z/8))*6*a;else if(an.bitti)rot=Math.sin(S.t/4)*.12}}
      else{cx=(f.fark?(this.kx[0]+this.kx[1])/2-20:dip)+Math.sin(S.t/33)*4*a;gy=G+1;hop=Math.abs(Math.sin(S.t/15))*2.2*a;if(ok)hop=Math.abs(Math.sin(z/8))*6*a}
      sprG(x,"hr_crab",cx,gy-hop,32,{renk:"kirmizi",yon:"w",rot})}
    // sayı düğmeleri: kaç küp?
    for(let i=0;i<9;i++){const b=this.dugme(i),se=(an?an.sec:S.sec)===i+1,iyi=se&&(ok||(an&&an.iyi)),kt=se&&kotu;kutuCiz(x,b,i+1,20,{bg:iyi?"#dff7ea":kt?"#ffe3cc":se?"#ffe066":"#fff7e0",line:iyi?"#1f7a55":kt?"rgba(232,89,12,"+yan+")":se?"#c78a00":"#7c5cff",lw:se?3.5:2,col:iyi?"#1f7a55":kt?"#c2410c":se?"#5b3a00":"#5b3fd6"})}
    if(ok)hap(x,f.ozet,W/2,62,19,"#1f7a55","#fff");
    kabarcikCiz(x,S);
    serit0(x,W,H,{ow:52,soz:sozSec(S,ok,f.fark?"Evet, tam o kadar küp uzun!":"Yengeç tepeye çıktı!",an&&!an.bitti?(f.fark?"Fazla küplere bakıyorum…":"Yengeç tırmanıyor…"):kotu?(f.fark?"Sayı tutmadı.":"Yengeç şaşırdı, olmadı."):f.fark?(S.sec?"Hazırsan Tamam'a bas.":"Uzun merdivende kaç küp fazla?"):!S.dok&&S.c[f.s]===f.bas[f.s]?"Merdivene dokun, küp koy.":!S.sec?"Kaç küp oldu? Sayısını seç.":"Hazırsan Tamam'a bas."),mood:ok?"wow":"happy",hop:z})}};
function dyTur(o){return Object.assign({uzar:0,yeni:0,fark:0,s:0,a:"boy-"+o.boy.join("_")+"-"+o.hed+(o.fark?"f":""),ansTxt:o.fark?"yeni yosun "+o.hed+" küp uzun":"yosun "+o.hed+" küp boyunda",ozet:o.fark?o.hed+" küp uzun":o.hed+" küp boyunda",t:o.fark?"Küple ölçme, fark":"Küple ölçme",celebMs:3000},o)}
OYUN.dboy={sinif:1,spec:F=>Object.assign({},DY),denet(f,i,F){return f.hed<1||f.hed>7||f.boy.some(v=>v>7)?"boy "+f.boy+" "+f.hed:!f.fark&&f.bas[f.s]>=f.hed?"küp hazır":i>0&&i<4&&F[i-1].hed===f.hed?"aynı cevap art arda":null},uret(r){
  const a1=ri(r,3,4),a2=a1+ri(r,1,2),b=Math.min(7,a2+ri(r,2,3)),d=b-a2;
  return[
    dyTur({boy:[a1,0],bas:[0,0],hed:a1,q:"Yengeç yosunun tepesine çıkacak. Küplerle merdiven yap. Kaç küp oldu?",hint:"Küpleri aşağıdan yukarı tek tek say."}),
    dyTur({boy:[a2,0],bas:[a1,0],hed:a2,uzar:a1,q:"Yosun uzadı. Merdiveni tepeye kadar tamamla. Şimdi kaç küp?",hint:"Eski küplerden sonra saymaya devam et."}),
    dyTur({boy:[a2,b],bas:[a2,0],hed:b,s:1,yeni:1,q:"Yanda yeni bir yosun büyüdü. Ona da merdiven yap, küplerini say.",hint:"Yeni merdivenin küplerini birer birer say."}),
    dyTur({boy:[a2,b],bas:[a2,b],hed:d,s:1,fark:1,q:"İki merdivene bak. Yeni yosun eskisinden kaç küp uzun?",hint:"Kısa merdivenin bittiği yerden yukarı say."}),
    dyTur({boy:[4,0],bas:[0,0],hed:4,q:"Yosun kaç küp boyunda? Merdiven yap ve say.",hint:"Küpleri tek tek say."})]}};
GOREV.dboy="Küplerle merdiven kur, yosunun boyunu say";
/*dboy]*/

/*[dterazi*/
// =====================================================================================
// 2) DENİZ TERAZİSİ (dterazi, 1. sınıf, 22 Ocak): 20'ye kadar eksik toplanan (MAT.1.2.3).
//    İki yengeç kardeş eşit kabuk istiyor. Terazi MANDALLI: çocuk sağ kefeye kabuk koyarken kol kıpırdamaz, söz değişmez.
//    - sol kefe beşerli, sağ kefe dörderli sıra; sayı yazmaz. Konan kabuklar ağzı bağlı KESEYE girer: kaç tane girdiği görünmez,
//      çocuk eksik sayıyı baştan bulur. Tamam'da kese açılır, kabuklar kefeye dizilir, sonra mandal açılır
//    - Tamam'da mandal açılır, kol salınır: eşitse düzleşir; değilse sağ kefe havada kalır ya da çöker, sonra konan kabuklar sepete döner
//    - turlar bağlı: her turda iki kefeye de yeni kabuk gelir (sola daha çok), birikerek 20'ye yaklaşır; eksik sayı tur tur değişir
// =====================================================================================
const DT={W:380,H:372,bg:denizBg,G:300,PX:190,PY:44,LB:118,IP:116,T0:.11,cx:[72,308],
  sepet:{x:318,y:232,w:60,h:70},
  ac(an){return an.ek*7+16},
  aci(S){const f=S.f,an=S.an;if(!an)return this.T0;const es=S.t-an.t0-this.ac(an);if(es<0)return this.T0;const d=f.L-f.R-an.ek,hed=d?Math.sign(d)*Math.min(.2,.09+.03*Math.abs(d)):0,u=clamp(es/46,0,1);return this.T0+(hed-this.T0)*yum(u)+Math.sin(es/5)*.03*(1-u)},
  kefe(S,s,th){const d=Math.sin(th)*this.LB*(s?-1:1);return{x:this.cx[s]+Math.sin(S.t/37+s*2)*1.6*(azHareket()?.3:1),y:this.PY+d+this.IP}},
  // sol kefe beşerli, sağ kefe dörderli sıra: iki kefe aynı kalıpta dizilmez (resim eşleyerek bulunmaz)
  yer(k,i,s){return s?{x:k.x-52+(i%4)*20.5,y:k.y-12-Math.floor(i/4)*21.5}:{x:k.x-44+(i%5)*22,y:k.y-12-Math.floor(i/5)*23.5}},
  kese(k){return{x:k.x+44,y:k.y-17}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.ek=0;S.uc=[];S.gel=S.t;
    A.btn("↩ Geri al",()=>{if(S.locked||S.an)return;if(S.ek>0){S.ek--;S.msg=null;ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(!S.ek){soyle(S,"Önce sağ kefeye kabuk koy.");return}S.msg=null;S.an={t0:S.t,ek:S.ek,bitti:false};ses("pop")},"")},
  down(p,S,A){const f=S.f;if(S.locked||S.an)return;
    if(hit(p,this.sepet,6)){if(S.ek>=9){soyle(S,"Kese doldu. Daha fazla kabuk sığmaz.");return}const k=this.kefe(S,1,this.T0),h=this.kese(k);S.uc.push({x0:this.sepet.x+30,y0:this.sepet.y+14,x1:h.x,y1:h.y-12,t:S.t});S.keT=S.t+10;S.ek++;S.msg=null;mesajSil();ses("pop");return}
    soyle(S,"Kabuk koymak için sepete dokun.")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,G=this.G,an=S.an,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,es=an?S.t-an.t0:0;
    if(an&&!an.bitti&&es>this.ac(an)+62){an.bitti=true;an.bitT=S.t;an.iyi=f.R+an.ek===f.L;if(an.iyi){S.okT=S.t;S.lastOk=S.t;kabarcik(S,this.PX,this.PY+20,12);A.done()}}
    if(an&&an.bitti&&!an.iyi&&!ok&&S.t-an.bitT>85){soyle(S,f.R+an.ek<f.L?"Sağ kefe havada kaldı. Solda kaç, sağda kaç kabuk var?":"Sağ kefe aşağı indi. Solda kaç, sağda kaç kabuk var?");S.ek=0;S.an=null;S.uc=[];A.fail()}
    const kotu=!!(S.an&&S.an.bitti&&!S.an.iyi&&!ok),th=this.aci(S),ek=S.an?S.an.ek:S.ek;
    // arkada balıklar
    {const fx=((S.t*.5*a+120)%(W+90))-45;spr(x,"hr_tropical_fish",fx,236+Math.sin(S.t/19)*6*a,26,{renk:"mor",flip:true,al:.85});const gx=W+45-((S.t*.36*a+60)%(W+90));spr(x,"hr_fish",gx,26+Math.sin(S.t/23)*5*a,22,{renk:"turkuaz",al:.8})}
    kum(x,W,G,H-G);
    // direk ve taban
    x.save();x.fillStyle="rgba(60,40,20,.22)";x.beginPath();x.ellipse(this.PX,G+2,44,6,0,0,PI2);x.fill();const g=x.createLinearGradient(this.PX-6,0,this.PX+6,0);g.addColorStop(0,"#a9713a");g.addColorStop(1,"#7a4a1e");x.fillStyle=g;x.fillRect(this.PX-5,this.PY,10,G-this.PY-6);x.beginPath();x.roundRect(this.PX-40,G-10,80,12,5);x.fill();x.restore();
    // kol
    const ex=Math.cos(th)*this.LB,ey=Math.sin(th)*this.LB,U=[{x:this.PX-ex,y:this.PY+ey},{x:this.PX+ex,y:this.PY-ey}];
    x.save();x.strokeStyle="#8a5a2b";x.lineWidth=7;x.lineCap="round";x.beginPath();x.moveTo(U[0].x,U[0].y);x.lineTo(U[1].x,U[1].y);x.stroke();x.strokeStyle="#c98d50";x.lineWidth=2.5;x.beginPath();x.moveTo(U[0].x,U[0].y-1.5);x.lineTo(U[1].x,U[1].y-1.5);x.stroke();
    x.fillStyle=ok?"#2fbf83":"#f0b93a";x.strokeStyle="#7a4a1e";x.lineWidth=2;x.beginPath();x.arc(this.PX,this.PY,8,0,PI2);x.fill();x.stroke();x.restore();
    // mandal: Tamam'a kadar kolu tutar
    if(!an||es<this.ac(an)){x.save();x.strokeStyle="#5b3a1a";x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(this.PX+16,this.PY+20);x.lineTo(this.PX+16,this.PY-4-Math.sin(th)*16);x.stroke();x.fillStyle="#e0b23a";x.strokeStyle="#7a4a1e";x.lineWidth=1.5;x.beginPath();x.roundRect(this.PX+10,this.PY+16,12,11,3);x.fill();x.stroke();x.restore()}
    // kefeler ve kabuklar
    const cikan=an?clamp(Math.floor((es-8)/7),0,an.ek):0;
    [0,1].forEach(s=>{const k=this.kefe(S,s,th),n=s?f.R+cikan:f.L,gir=clamp((S.t-S.gel)/26,0,1);
      x.save();x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=1.6;x.beginPath();x.moveTo(U[s].x,U[s].y);x.lineTo(k.x-58,k.y);x.moveTo(U[s].x,U[s].y);x.lineTo(k.x+58,k.y);x.stroke();
      x.fillStyle="rgba(20,30,50,.25)";x.beginPath();x.roundRect(k.x-61,k.y+2,124,9,4);x.fill();const gp=x.createLinearGradient(0,k.y,0,k.y+8);gp.addColorStop(0,"#f6e3b6");gp.addColorStop(1,"#c99a52");x.fillStyle=gp;x.strokeStyle=kotu&&s?"rgba(255,122,26,"+(.6+.4*Math.sin(S.t/6))+")":ok?"#1f7a55":"#8a5a2b";x.lineWidth=kotu&&s?4:2;x.beginPath();x.roundRect(k.x-62,k.y,124,8,4);x.fill();x.stroke();x.restore();
      for(let i=0;i<n;i++){const p=this.yer(k,i,s),yeni=f.yeni&&i>=(s?f.R-f.yeni[1]:f.L-f.yeni[0])&&(!s||i<f.R);spr(x,"hr_spiral_shell",p.x,p.y-(ok?Math.abs(Math.sin(z/8+i*.6))*2*a:0),20,{al:yeni?gir:1,yon:"h"})}});
    // kese: konan kabuklar ağzı bağlı kesede durur, kaç tane olduğu görünmez. Tamam'da açılır, kabuklar kefeye dizilir
    if(!ok){const k=this.kefe(S,1,th),q=this.kese(k),zip=an?0:Math.max(0,1-(S.t-(S.keT||-99))/10)*3,acik=!!an;x.save();x.translate(q.x,q.y-zip);
      x.fillStyle="rgba(20,30,50,.22)";x.beginPath();x.ellipse(1,17,15,4,0,0,PI2);x.fill();const gk=x.createLinearGradient(-15,0,15,0);gk.addColorStop(0,"#c9925a");gk.addColorStop(1,"#8f5f2e");x.fillStyle=gk;x.strokeStyle="#5b3a1a";x.lineWidth=1.8;
      x.beginPath();x.moveTo(-6,-13);x.quadraticCurveTo(-20,2,-13,15);x.quadraticCurveTo(0,20,13,15);x.quadraticCurveTo(20,2,6,-13);x.closePath();x.fill();x.stroke();
      if(acik){x.fillStyle="#5b3a1a";x.beginPath();x.ellipse(0,-13,8,3.2,0,0,PI2);x.fill()}else{x.beginPath();x.moveTo(-6,-13);x.lineTo(-10,-21);x.lineTo(0,-17);x.lineTo(10,-21);x.lineTo(6,-13);x.closePath();x.fill();x.stroke();x.strokeStyle="#f0b93a";x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(-7,-13);x.lineTo(7,-13);x.stroke()}
      x.restore();
      if(!an&&S.ek>0){x.save();x.fillStyle="#fff";x.strokeStyle="#8a5a2b";x.lineWidth=2;x.beginPath();x.arc(q.x+9,q.y-27-zip,11.5,0,PI2);x.fill();x.stroke();x.restore();yaz(x,S.ek,q.x+9,q.y-26-zip,16,"#5b3a1a","900")} /* kesedeki kabuk sayısı: çocuk kaç koyduğunu görür (gereken sayı yazmaz) */
      if(an&&cikan<an.ek&&es>8){const u=((es-8)%7)/7,h=this.yer(k,f.R+cikan,1);spr(x,"hr_spiral_shell",q.x+(h.x-q.x)*u,q.y-13+(h.y-q.y+13)*u-Math.sin(u*Math.PI)*16,20,{yon:"h"})}}
    S.uc=S.uc.filter(q=>S.t-q.t<12);S.uc.forEach(q=>{const u=yum((S.t-q.t)/12);spr(x,"hr_spiral_shell",q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u-Math.sin(u*Math.PI)*30,20,{yon:"h"})});
    // yengeç kardeşler ve kabuk sepeti
    [0,1].forEach(s=>{const cx=s?262:72,hop=ok?Math.abs(Math.sin(z/8+s))*6*a:Math.abs(Math.sin(S.t/16+s*1.7))*2.2*a;sprG(x,"hr_crab",cx,G+1-hop,s?30:34,{renk:s?"turuncu":"kirmizi",yon:"w",rot:kotu?Math.sin(S.t/5+s)*.08:0})});
    {const b=this.sepet,p=!an&&!ok&&!S.ek?.5+.5*Math.sin(S.t/11):0;if(p){x.save();x.strokeStyle="rgba(255,212,59,"+(.35+.5*p)+")";x.lineWidth=3;x.beginPath();x.roundRect(b.x-2,b.y+4,b.w+4,b.h-2,12);x.stroke();x.restore()}
      [[-13,0],[0,-5],[13,0]].forEach(q=>spr(x,"hr_spiral_shell",b.x+30+q[0],b.y+24+q[1],19));sprG(x,"hr_basket",b.x+30,G+1,50,{yon:"w"})}
    if(ok)hap(x,f.ozet,W/2,232,16,"#1f7a55","#fff");
    kabarcikCiz(x,S);
    serit0(x,W,H,{ow:52,soz:sozSec(S,ok,"Terazi dengede, kardeşler mutlu!",an&&!an.bitti?(es<this.ac(an)?"Kese açıldı, kabuklar diziliyor…":"Mandal açıldı, terazi salınıyor…"):kotu?"Terazi dengede durmadı.":!S.ek?"Sepete dokun, sağ tarafa kabuk koy.":"İki taraf eşit mi? Hazırsan Tamam'a bas."),mood:ok?"wow":"happy",hop:z})}};
function dtTur(L,R,o){const e=L-R;return Object.assign({L,R,e,a:"terazi-"+L+"-"+R,ansTxt:R+" kabuğa "+e+" kabuk daha: "+L+" kabuk",ozet:R+" kabuk, "+e+" kabuk daha: "+L+" kabuk",t:L>10?"Eksik toplanan, 20'ye kadar":"Eksik toplanan",celebMs:2600},o)}
OYUN.dterazi={sinif:1,spec:F=>Object.assign({},DT),denet(f,i,F){return f.L>20||f.R<1||f.e<2||f.e>5?"sayı "+f.L+" "+f.R:i>0&&i<4&&F[i-1].e===f.e?"aynı eksik art arda":i===3&&new Set(F.slice(0,4).map(q=>q.e)).size<4?"eksikler çeşitsiz":i>0&&i<4&&(!f.yeni||f.yeni[1]<1||f.yeni[0]-f.yeni[1]!==f.e)?"yeni kabuklar":null},uret(r){
  for(let g=0;g<200;g++){const E=sec(r,[[2,3,4,5],[3,2,4,5],[2,4,3,5],[3,2,5,4],[2,3,5,4]]),R0=ri(r,2,3),M=[0,1,1,1];let T=R0;const P=[];for(let i=0;i<4;i++){const R=T+M[i],L=R+E[i];P.push([L,R,M[i]]);T=L}
    if(T>20||T<17)continue;
    const Q=["İki yengeç eşit kabuk istiyor. Sepete dokun, sağ tarafa kabuk koy. İki taraf eşit olsun.","Dalga iki tarafa da kabuk getirdi. Sağ tarafa kabuk koy, yine eşit olsun.","Soldaki yengeç yine daha çok kabuk buldu. Sağa kaç kabuk gerek?","Son kabuklar da geldi. Teraziyi son kez dengele."],
      Hn=["Sağdaki kabukları say, soldaki kadar olana dek ileri say.","Önce soldakileri say. Sağda kaç kabuk eksik?","Soldakiler beşer beşer dizili. İki tarafı da say, farkını bul.","Sağdaki kabuk sayısından başla, soldaki kadar olana dek say."];
    const F=P.map((p,i)=>dtTur(p[0],p[1],{q:Q[i],hint:Hn[i],yeni:i?[p[2]+E[i],p[2]]:null}));
    F.push(dtTur(9,6,{q:"Sağ kefeye kabuk koy, terazi dengede dursun.",hint:"Sağdakileri say, soldaki kadar olana dek ileri say."}));return F}
  throw new Error("dterazi üretilemedi")}};
GOREV.dterazi="Sağ kefeye eksik kabukları koy, teraziyi dengele";
/*dterazi]*/

/*[dsaat*/
// =====================================================================================
// 3) DALIŞ SAATİ (dsaat, 2. sınıf, 17 Ocak): tam ve yarım saati kurma (MAT.2.1.9).
//    Soru yalnız saati SÖYLER ("İlk dalış saat 3'te"); akrep ile yelkovanın nerede duracağını çocuk bilir. Yerleri yalnız ipucunda yazar.
//    - akrep ve yelkovan parmakla çevrilir; tutma topları rakam halkasının İÇİNDE durur, rakamı örtmez
//    - Tamam'da zil yoklanır: saat doğruysa çalar, dalgıç dalar; değilse çalmaz, saat turun başındaki hâline döner
//    - turlar zincir: her tur saat bir önceki dalışın saatinden başlar; her turda iki kolun da yeri değişir
//    - saat hiç çevrilmeden Tamam sayılmaz
// =====================================================================================
const DSA={W:380,H:372,bg:denizBg,CX:190,CY:152,R:98,G:300,
  aci(S,k){return(k?S.mp*30:S.hp*15)*Math.PI/180},
  top(S,k){const a=this.aci(S,k),r=this.R*(k?.53:.36);return{x:this.CX+Math.sin(a)*r,y:this.CY-Math.cos(a)*r}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.hp=f.bas[0];S.mp=f.bas[1];S.cek=null;S.dok=false;
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(S.hp===f.bas[0]&&S.mp===f.bas[1]){soyle(S,"Önce saati kur.");return}S.msg=null;S.an={t0:S.t,hp:S.hp,mp:S.mp,bitti:false};ses("pop")},"")},
  cevir(p,S){const k=S.cek.k,a=(Math.atan2(p.x-this.CX,-(p.y-this.CY))*180/Math.PI+360)%360,v=k?Math.round(a/30)%12:Math.round(a/15)%24;if(k?v!==S.mp:v!==S.hp){if(k)S.mp=v;else S.hp=v;S.dok=true;S.msg=null;mesajSil();ses("pop")}},
  down(p,S,A){if(S.locked||S.an)return;const d=Math.hypot(p.x-this.CX,p.y-this.CY);if(d>this.R+20){soyle(S,"Akrebi ya da yelkovanı tut, çevir.");return}
    const t0=this.top(S,0),t1=this.top(S,1),d0=Math.hypot(p.x-t0.x,p.y-t0.y),d1=Math.hypot(p.x-t1.x,p.y-t1.y);S.cek={k:Math.abs(d0-d1)<6?(d>this.R*.46?1:0):d1<d0?1:0};if(Math.min(d0,d1)>30)this.cevir(p,S)},
  move(p,S,A){if(!S.cek||S.locked||S.an)return;if(Math.hypot(p.x-this.CX,p.y-this.CY)>10)this.cevir(p,S)},
  up(p,S){S.cek=null},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,G=this.G,CX=this.CX,CY=this.CY,R=this.R,an=S.an,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,es=an?S.t-an.t0:0;
    if(an&&!an.bitti&&es>40){an.bitti=true;an.bitT=S.t;an.iyi=an.hp===f.hp&&an.mp===f.mp;if(an.iyi){S.okT=S.t;S.lastOk=S.t;ses("ok");kabarcik(S,318,f.cik?G-60:70,12);A.done()}}
    if(an&&an.bitti&&!an.iyi&&!ok&&S.t-an.bitT>70){const yarim=f.mp===6;soyle(S,yarim&&an.mp===6&&an.hp%2===0?"Buçukta akrep sayının üstünde mi durur, iki sayının arasında mı?":an.mp!==f.mp?(yarim?"Buçukta yelkovan hangi sayıyı gösterir?":"Tam saatte yelkovan hangi sayıyı gösterir?"):"Akrep hangi sayıda duruyor? Dalış saat kaçta?");S.hp=f.bas[0];S.mp=f.bas[1];S.dok=false;S.an=null;A.fail()}
    const kotu=!!(S.an&&S.an.bitti&&!S.an.iyi&&!ok),yan=.55+.45*Math.sin(S.t/6);
    // arkada balıklar, dipte yosunlar
    {const fx=((S.t*.5*a+90)%(W+90))-45;spr(x,"hr_tropical_fish",fx,270+Math.sin(S.t/19)*6*a,26,{renk:"sari",flip:true,al:.9});const gx=W+45-((S.t*.36*a+160)%(W+90));spr(x,"hr_fish",gx,34+Math.sin(S.t/23)*6*a,22,{renk:"turkuaz",al:.8})}
    kum(x,W,G,H-G);dyYosun(x,26,G+2,74,S.t,.4);dyYosun(x,52,G+2,46,S.t,2.2);dyYosun(x,356,G+2,58,S.t,1.3);
    // direk
    x.save();const gd=x.createLinearGradient(CX-7,0,CX+7,0);gd.addColorStop(0,"#b98a4e");gd.addColorStop(1,"#7a5a2e");x.fillStyle=gd;x.fillRect(CX-6,CY+R-4,12,G-CY-R+6);x.fillStyle="rgba(60,40,20,.25)";x.beginPath();x.ellipse(CX,G+2,30,5,0,0,PI2);x.fill();x.restore();
    // zil: Tamam'da yoklanır, doğruysa çalar
    {const sal=an&&!an.bitti?Math.sin(es/3)*.12:ok?Math.sin(z/3)*.45*Math.max(0,1-z/120):0;spr(x,"hr_bell",CX,CY-R-17,34,{rot:sal})}
    // kadran
    x.save();x.fillStyle="rgba(10,30,60,.25)";x.beginPath();x.arc(CX+2,CY+4,R+7,0,PI2);x.fill();x.fillStyle=ok?"#2fbf83":kotu?(yan>.75?"#ff7a1a":"#ffa35c"):"#e0b23a";x.beginPath();x.arc(CX,CY,R+7,0,PI2);x.fill();x.fillStyle="#fffdf4";x.beginPath();x.arc(CX,CY,R,0,PI2);x.fill();
    x.strokeStyle="#8b93a3";for(let i=0;i<60;i++){const q=i*6*Math.PI/180,b=i%5===0;x.lineWidth=b?2.4:1;x.beginPath();x.moveTo(CX+Math.sin(q)*R*(b?.9:.94),CY-Math.cos(q)*R*(b?.9:.94));x.lineTo(CX+Math.sin(q)*R*.985,CY-Math.cos(q)*R*.985);x.stroke()}x.restore();
    for(let i=1;i<=12;i++){const q=i*30*Math.PI/180;yaz(x,i,CX+Math.sin(q)*R*.775,CY-Math.cos(q)*R*.775+1,18,"#22314d","900")}
    // kollar ve tutma topları (rakam halkasının içinde)
    const ciz=(k)=>{const q=this.aci(S,k),L=R*(k?.68:.47),col=k?"#6c4cf0":"#f08a24",kn=k?"#4a31c4":"#b85a0c",t=this.top(S,k),p=!S.dok&&!an&&!ok?1+Math.sin(S.t/10+k*2)*.1:1;
      x.save();x.strokeStyle=col;x.lineWidth=k?5.5:8;x.lineCap="round";x.beginPath();x.moveTo(CX-Math.sin(q)*8,CY+Math.cos(q)*8);x.lineTo(CX+Math.sin(q)*L,CY-Math.cos(q)*L);x.stroke();
      x.fillStyle=col;x.strokeStyle="#fff";x.lineWidth=2.5;x.beginPath();x.arc(t.x,t.y,10.5*p,0,PI2);x.fill();x.stroke();x.fillStyle="#fff";x.beginPath();x.arc(t.x,t.y,3.6,0,PI2);x.fill();x.restore();void kn};
    ciz(1);ciz(0);
    x.save();x.fillStyle="#22314d";x.beginPath();x.arc(CX,CY,6,0,PI2);x.fill();x.restore();
    // kolların adı (renkleriyle)
    [["akrep","#f08a24",8,84],["yelkovan","#6c4cf0",266,108]].forEach(q=>{x.save();x.fillStyle="rgba(255,255,255,.92)";x.beginPath();x.roundRect(q[2],8,q[3],24,12);x.fill();x.fillStyle=q[1];x.beginPath();x.arc(q[2]+13,20,6,0,PI2);x.fill();x.restore();yaz(x,q[0],q[2]+25,21,14,"#22314d","900","left")});
    // dalgıç: zil çalınca dalar
    {const u=ok?yum((z-20)/90):0,y0=f.cik?G-66:66,y1=f.cik?66:G-66,dy=y0+(y1-y0)*u+(ok?0:Math.sin(S.t/17)*2.5*a);x.save();x.translate(300,dy);x.scale(.82,.82);dgDalgic(x,0,0,S.t,false);x.restore();if(ok&&z<110&&S.t%9===0)kabarcik(S,322,dy-4,2)} /* dalışta aşağı iner, çıkışta (2. tur) yukarı çıkar */
    if(ok)hap(x,f.ozet,CX,G-18,19,"#1f7a55","#fff");
    kabarcikCiz(x,S);
    serit0(x,W,H,{ow:52,soz:sozSec(S,ok,f.cik?"Zil çaldı, çıkış zamanı!":"Zil çaldı, dalış zamanı!",an&&!an.bitti?"Zil saate bakıyor…":kotu?"Zil çalmadı…":!S.dok?"Akrebi ve yelkovanı parmağınla çevir.":"Saat doğru mu? Hazırsan Tamam'a bas."),mood:ok?"wow":"happy",hop:z})}};
function dsaTur(h,yarim,bas,o){const hp=(h%12)*2+(yarim?1:0),mp=yarim?6:0;return Object.assign({h,hp,mp,bas,a:"saat-"+hp+"-"+mp,ansTxt:"saat "+h+(yarim?" buçuk":""),ozet:"Saat "+h+(yarim?" buçuk":""),t:yarim?"Yarım saat":"Tam saat",celebMs:3200},o)}
OYUN.dsaat={sinif:2,spec:F=>Object.assign({},DSA),denet(f,i,F){return f.h<1||f.h>12?"saat "+f.h:f.bas[0]===f.hp||f.bas[1]===f.mp?"bir kol zaten yerinde":i>0&&i<4&&(F[i-1].hp!==f.bas[0]||F[i-1].mp!==f.bas[1])?"zincir kopuk":i>0&&i<4&&F[i-1].a===f.a?"aynı saat":null},uret(r){
  const h1=ri(r,2,4),h3=h1+ri(r,2,3),h4=h3+ri(r,1,2),b0=[((h1+ri(r,4,6))%12)*2+1,6],T=[dsaTur(h1,0,b0,{}),null,null,null];
  T[1]=dsaTur(h1,1,[T[0].hp,T[0].mp],{cik:1});T[2]=dsaTur(h3,0,[T[1].hp,T[1].mp],{});T[3]=dsaTur(h4,1,[T[2].hp,T[2].mp],{});
  const Q=["İlk dalış saat "+ek(h1,"de")+" başlıyor. Saati kur.","Dalgıçlar "+h1+" buçukta sudan çıkacak. Saat kaçı göstermeli?","Sonraki dalış tam "+ek(h3,"de")+". Akrep ve yelkovan nerede durmalı?","Günün son dalışı "+h4+" buçukta. Saati ayarla."],
    Hn=["Tam saatte yelkovan 12'de, akrep saatin sayısında durur.","Buçukta yelkovan 6'da, akrep iki sayının ortasında durur.","Önce yelkovanı 12'ye getir, sonra akrebi çevir.","Buçukta akrep iki sayının arasında durur. Hangi iki sayı?"];
  T.forEach((t,i)=>{t.q=Q[i];t.hint=Hn[i]});T.push(dsaTur(5,0,[13,6],{q:"Dalış saat 5'te. Saati kur.",hint:"Tam saatte yelkovan 12'de durur."}));return T}};
GOREV.dsaat="Dalış saatini kur, zil çalsın";
/*dsaat]*/

/*[dalgic*/
// =====================================================================================
// 4) DALGIÇ DERİNLİĞİ (dalgic, 2. sınıf, 23 Ocak): onluklarla sayı doğrusunda ileri ve geri sayma, 100'e kadar (MAT.2.1.3).
//    İnci kayalığın içinde saklı, yeri görünmez. Soru yalnız "kaç metre daha derinde / yukarıda" der; varılacak derinlik hesapla bulunur.
//    - dalgıç halat boyunca kaydırılır ya da üstüne, altına dokunularak çizgi çizgi oynatılır (1–3. tur onar, 4. tur beşer metre)
//    - Tamam'da dalgıç fenerini kayalığa tutar: doğru derinlikse inci parlar ve üstteki yuvaya uçar; değilse kaya boştur, dalgıç başladığı yere döner
//    - turlar zincir: her tur bir önceki incinin derinliğinden başlar. Dalgıç hiç oynatılmadan Tamam sayılmaz
// =====================================================================================
// dalgıç: sol eli (0,0) halatı tutar; sağ elinde fener. t: salınım, isik: fener yanıyor mu
function dgDalgic(x,hx,hy,t,isik){x.save();x.translate(hx,hy+Math.sin(t/13)*1.6);x.lineCap="round";x.lineJoin="round";
  // tüp
  x.fillStyle="#f2c230";x.strokeStyle="#9a7410";x.lineWidth=1.5;x.beginPath();x.roundRect(17,12,10,30,5);x.fill();x.stroke();
  // bacaklar ve paletler
  const b=Math.sin(t/9)*4;x.strokeStyle="#1b5c9e";x.lineWidth=8;x.beginPath();x.moveTo(32,42);x.lineTo(29+b,58);x.moveTo(40,42);x.lineTo(43-b,58);x.stroke();
  x.fillStyle="#ff7a3d";[[29+b,58,-.25],[43-b,58,.25]].forEach(q=>{x.save();x.translate(q[0],q[1]);x.rotate(q[2]);x.beginPath();x.moveTo(-4,0);x.lineTo(4,0);x.lineTo(8,13);x.lineTo(-8,13);x.closePath();x.fill();x.restore()});
  // gövde
  const g=x.createLinearGradient(24,0,48,0);g.addColorStop(0,"#3a9be0");g.addColorStop(1,"#1b5c9e");x.fillStyle=g;x.beginPath();x.roundRect(25,14,22,32,10);x.fill();x.fillStyle="#ffd43b";x.fillRect(25,28,22,4);
  // halatı tutan kol
  x.strokeStyle="#2f86cf";x.lineWidth=7;x.beginPath();x.moveTo(28,20);x.lineTo(12,10);x.lineTo(2,1);x.stroke();x.fillStyle="#f6c9a0";x.beginPath();x.arc(1,0,4.6,0,PI2);x.fill();
  // fener tutan kol
  x.strokeStyle="#2f86cf";x.beginPath();x.moveTo(44,22);x.lineTo(56,26);x.stroke();x.fillStyle="#f6c9a0";x.beginPath();x.arc(57,26,4.2,0,PI2);x.fill();
  x.fillStyle="#4a5568";x.beginPath();x.roundRect(56,21,13,10,3);x.fill();x.fillStyle=isik?"#fff3a0":"#cbd5e1";x.beginPath();x.moveTo(69,20);x.lineTo(74,17);x.lineTo(74,35);x.lineTo(69,32);x.closePath();x.fill();
  // baş, maske, şnorkel
  x.fillStyle="#f6c9a0";x.beginPath();x.arc(36,5,11.5,0,PI2);x.fill();x.fillStyle="#22314d";x.beginPath();x.arc(36,2,11.5,Math.PI*1.05,Math.PI*1.95);x.fill();
  x.fillStyle="#9be7ff";x.strokeStyle="#1b3a57";x.lineWidth=2;x.beginPath();x.roundRect(28,0,19,10,4);x.fill();x.stroke();x.fillStyle="#22314d";x.beginPath();x.arc(35,5,1.5,0,PI2);x.arc(42,5,1.5,0,PI2);x.fill();
  x.strokeStyle="#ff7a3d";x.lineWidth=3;x.beginPath();x.moveTo(26,8);x.lineTo(23,-10);x.stroke();
  // kabarcıklar
  for(let n=0;n<3;n++){const ph=((t/50)+n/3)%1;x.strokeStyle="rgba(255,255,255,"+(.85*(1-ph))+")";x.lineWidth=1.5;x.beginPath();x.arc(23+Math.sin(ph*6+n)*4,-14-ph*40,2+ph*3.5,0,PI2);x.stroke()}
  x.restore()}
const DG={W:380,H:372,Y0:38,K:2.2,RX:70,
  bg(x,W,H,t){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#bfe9fb");g.addColorStop(.1,"#3fa6d8");g.addColorStop(.55,"#17639f");g.addColorStop(1,"#0a2f5e");x.fillStyle=g;x.fillRect(0,0,W,H)},
  y(v){return this.Y0+v*this.K},
  yuva(i){return{x:268+i*29,y:18}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.v=f.start;S.gv=f.start;S.dok=false;S.cek=null;
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(S.v===f.start){soyle(S,"Önce dalgıcı kaydır.");return}S.msg=null;S.an={t0:S.t,v:S.v,bitti:false};ses("pop")},"")},
  koy(S,v){const f=S.f;v=clamp(Math.round(v/f.adim)*f.adim,0,100);if(v!==S.v){S.v=v;S.dok=true;S.msg=null;mesajSil();ses("pop")}},
  down(p,S,A){if(S.locked||S.an)return;if(p.y<24||p.y>318){soyle(S,"Dalgıcı halat boyunca kaydır.");return}S.cek={y0:p.y,v0:S.v,oynadi:false}},
  move(p,S,A){if(!S.cek||S.locked||S.an)return;if(Math.abs(p.y-S.cek.y0)>5)S.cek.oynadi=true;if(S.cek.oynadi)this.koy(S,S.cek.v0+(p.y-S.cek.y0)/this.K)},
  up(p,S,A){const c=S.cek;S.cek=null;if(!c||c.oynadi||S.locked||S.an)return;const yy=this.y(S.v);if(p.y<yy-7)this.koy(S,S.v-S.f.adim);else if(p.y>yy+7)this.koy(S,S.v+S.f.adim)},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,an=S.an,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,es=an?S.t-an.t0:0,RX=this.RX;
    if(an&&!an.bitti&&es>44){an.bitti=true;an.bitT=S.t;an.iyi=an.v===f.hed;if(an.iyi){S.okT=S.t;S.lastOk=S.t;kabarcik(S,300,this.y(an.v),12);A.done()}}
    if(an&&an.bitti&&!an.iyi&&!ok&&S.t-an.bitT>75){soyle(S,"Dalgıç kaç metreden başladı? Oradan kaç metre "+(f.hed>f.start?"aşağı":"yukarı")+" gidecek?");S.v=f.start;S.an=null;S.dok=false;A.fail()}
    const kotu=!!(S.an&&S.an.bitti&&!S.an.iyi&&!ok);S.gv+=(S.v-S.gv)*.3;const dy=this.y(S.gv);
    // su yüzü, dipte kum
    x.save();x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=2;x.beginPath();for(let q=0;q<=W;q+=10){const yy=this.Y0-6+Math.sin(S.t/22+q*.07)*1.6*a;q?x.lineTo(q,yy):x.moveTo(q,yy)}x.stroke();x.restore();
    kum(x,W,318,H-318);
    // balıklar
    {const fx=((S.t*.5*a+150)%(W+90))-45;spr(x,"hr_tropical_fish",fx,286+Math.sin(S.t/19)*5*a,24,{renk:"sari",flip:true,al:.85});const gx=W+45-((S.t*.34*a+20)%(W+90));spr(x,"hr_fish",gx,150+Math.sin(S.t/23)*8*a,22,{renk:"turkuaz",al:.6})}
    // kayalık (inci içinde saklı; yeri görünmez)
    x.save();const g=x.createLinearGradient(292,0,W,0);g.addColorStop(0,"#5f6b7c");g.addColorStop(1,"#39424f");x.fillStyle=g;x.beginPath();x.moveTo(W,this.Y0+4);for(let v=0;v<=28;v++){const yy=this.Y0+4+v*10.2;x.lineTo(300+Math.sin(v*1.7)*7+Math.cos(v*.9)*4,yy)}x.lineTo(W,322);x.closePath();x.fill();
    x.strokeStyle="rgba(20,26,36,.5)";x.lineWidth=1.5;for(let v=0;v<13;v++){const yy=this.Y0+22+v*21.4,xx=318+((v*37)%44);x.beginPath();x.moveTo(xx,yy);x.lineTo(xx+12,yy+5);x.lineTo(xx+22,yy+1);x.stroke()}
    x.fillStyle="rgba(255,255,255,.1)";for(let v=0;v<9;v++){x.beginPath();x.ellipse(326+((v*53)%40),this.Y0+30+v*29,9,5,.4,0,PI2);x.fill()}x.restore();
    // derinlik halatı: onluklar yazılı, beşlikler kısa çizgi
    x.save();x.strokeStyle="#f3e2b0";x.lineWidth=4;x.lineCap="round";x.beginPath();x.moveTo(RX,this.Y0-10);x.lineTo(RX,this.y(100)+6);x.stroke();x.strokeStyle="#fff";for(let v=0;v<=100;v+=5){const yy=this.y(v),b=v%10===0;x.lineWidth=b?2.4:1.4;x.beginPath();x.moveTo(RX-(b?13:7),yy);x.lineTo(RX,yy);x.stroke()}x.restore();
    spr(x,"e_2693",RX,this.y(100)+16,22);
    for(let v=0;v<=100;v+=10)yaz(x,v,RX-17,this.y(v)+1,14,"#fff","900","right");
    yaz(x,"metre",RX-30,this.Y0-22,13,"#0b3a66","900");
    // fener ışığı (Tamam'da)
    if(an){const u=clamp(es/26,0,1),yy=this.y(an.v),x1=164+(300-164)*yum(u);x.save();const gl=x.createLinearGradient(164,0,300,0);gl.addColorStop(0,"rgba(255,240,150,.85)");gl.addColorStop(1,kotu?"rgba(255,160,90,.35)":"rgba(255,240,150,.35)");x.fillStyle=gl;x.beginPath();x.moveTo(162,yy+22);x.lineTo(x1,yy+26-26*u-17*u);x.lineTo(x1,yy+26-26*u+17*u);x.lineTo(162,yy+30);x.closePath();x.fill();
      if(u>=1&&!an.iyi&&!ok){x.strokeStyle="rgba(255,122,26,"+(.55+.45*Math.sin(S.t/6))+")";x.lineWidth=3;x.setLineDash([5,4]);x.beginPath();x.arc(312,yy,17,0,PI2);x.stroke()}x.restore()}
    // inci: doğruda kayadan çıkar, yuvasına uçar
    for(let i=0;i<4;i++){const q=this.yuva(i);x.save();x.fillStyle="rgba(255,255,255,.22)";x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=1.5;x.setLineDash([3,3]);x.beginPath();x.arc(q.x,q.y,11.5,0,PI2);x.fill();x.stroke();x.restore();if(i<f.no)spr(x,"e_26aa",q.x,q.y,19)}
    if(ok){const q=this.yuva(f.no),u=yum((z-34)/40),px=312+(q.x-312)*u,py=this.y(f.hed)+(q.y-this.y(f.hed))*u-Math.sin(u*Math.PI)*20;x.save();const gr=x.createRadialGradient(px,py,2,px,py,26);gr.addColorStop(0,"rgba(255,250,200,.95)");gr.addColorStop(1,"rgba(255,250,200,0)");x.fillStyle=gr;x.beginPath();x.arc(px,py,26,0,PI2);x.fill();x.restore();spr(x,"e_26aa",px,py,u<1?24:19)}
    // dalgıç: eli halatta, elin hizası derinliği gösterir
    dgDalgic(x,RX+17,dy+(ok?-Math.abs(Math.sin(z/9))*3*a:0),S.t,!!an);
    x.save();x.fillStyle="#ffd43b";x.strokeStyle="#8a5a00";x.lineWidth=1.5;x.beginPath();x.moveTo(RX+2,dy);x.lineTo(RX+15,dy-7);x.lineTo(RX+15,dy+7);x.closePath();x.fill();x.stroke();x.restore();
    // kaydırma oku: hiç oynatılmadıysa
    if(!S.dok&&!an&&!ok){const p=.5+.5*Math.sin(S.t/10);x.save();x.strokeStyle="rgba(255,236,150,"+(.5+.5*p)+")";x.lineWidth=3;x.lineCap="round";x.lineJoin="round";[-1,1].forEach(s=>{const yy=dy+s*(44+p*5);x.beginPath();x.moveTo(RX+150,yy-s*10);x.lineTo(RX+150,yy);x.moveTo(RX+143,yy-s*7);x.lineTo(RX+150,yy);x.lineTo(RX+157,yy-s*7);x.stroke()});x.restore()}
    if(ok)hap(x,f.ozet,160,16,18,"#1f7a55","#fff");
    kabarcikCiz(x,S);
    serit0(x,W,H,{h:54,ow:52,soz:sozSec(S,ok,"İnci bulundu!",an&&!an.bitti?"Dalgıç fenerini kayaya tutuyor…":kotu?"Kaya boş…":!S.dok?"Dalgıcı parmağınla kaydır.":"İnci bu derinlikte mi? Hazırsan Tamam'a bas."),mood:ok?"wow":"happy",hop:z})}};
function dgTur(start,deg,adim,no,o){const hed=start+deg;return Object.assign({start,hed,deg,adim,no,a:"dalgic-"+start+"-"+hed,ansTxt:"inci "+hed+" metrede",ozet:start+(deg>0?" + ":" − ")+Math.abs(deg)+" = "+hed,t:deg>0?"Onluklarla ileri sayma":"Onluklarla geri sayma",celebMs:3200},o)}
OYUN.dalgic={sinif:2,spec:F=>Object.assign({},DG),denet(f,i,F){return f.hed<5||f.hed>100||f.start<0||f.start>100||f.hed===f.start?"derinlik "+f.start+" "+f.hed:f.hed%f.adim||f.start%f.adim?"adım":i>0&&i<4&&F[i-1].hed!==f.start?"zincir kopuk":i<4&&F.slice(0,i).some(q=>q.hed===f.hed)?"aynı derinlik":i>0&&i<4&&Math.abs(F[i-1].deg)===Math.abs(f.deg)?"aynı adım art arda":null},uret(r){
  for(let g=0;g<300;g++){const s=sec(r,[20,30,40]),a=sec(r,[20,30,40]),b=sec(r,[20,30]),c=sec(r,[30,40,50]),e=sec(r,[15,25,35])*sec(r,[1,-1]),d1=s+a,d2=d1-b,d3=d2+c,d4=d3+e;
    if(a===b||b===c||d1>80||d2<10||d3>100||d4<5||d4>95||new Set([s,d1,d2,d3,d4]).size<5)continue;const E=Math.abs(e);
    return[
      dgTur(s,a,10,0,{q:"Dalgıç "+s+" metrede. İnci "+a+" metre daha derinde. Dalgıcı oraya indir.",hint:ek(s,"den")+" başla, onar onar "+a/10+" çizgi in."}),
      dgTur(d1,-b,10,1,{q:"İkinci inci "+b+" metre yukarıda. Dalgıcı oraya çıkar.",hint:"Yukarı çıkınca derinlik azalır. Onar onar geri say."}),
      dgTur(d2,c,10,2,{q:"Üçüncü inci "+c+" metre daha derinde. Dalgıç kaç metreye inmeli?",hint:"Onar onar "+c/10+" çizgi aşağı say."}),
      dgTur(d3,e,5,3,{q:"Son inci "+E+" metre "+(e>0?"aşağıda":"yukarıda")+". Küçük çizgiler beşer metre.",hint:"Önce "+(E-5)/10+" onluk say, sonra bir küçük çizgi daha."}),
      dgTur(40,30,10,0,{q:"Dalgıç 40 metrede. İnci 30 metre daha derinde.",hint:"Onar onar say."})]}
  throw new Error("dalgic üretilemedi")}};
GOREV.dalgic="Derinliği hesapla, dalgıcı incinin yanına indir";
/*dalgic]*/

/*[dsandik*/
// =====================================================================================
// 5) HAZİNE SANDIĞI (dsandik, 2. sınıf, 29 Ocak): basamak ve karşılaştırma ipuçlarıyla sayı bulma (MAT.2.1.2, MAT.2.1.3).
//    İpuçlarının HEPSİNE uyan tek anahtar sandığı açar. Çocuk uymayan anahtarlara dokunup ayırır; tek anahtar kalınca Tamam.
//    - anahtarların üstünde sayı, onluk çubukları (5 birim) ve birlik noktaları (7 birim) var
//    - hüküm Tamam'da: kalan anahtar kilide girer, döner. Uymazsa sandık sarsılır; hangi ipucunun tutmadığı söylenmez, etiket yazılmaz,
//      bütün anahtarlar ipe geri döner (kilitte okunacak iz kalmaz)
//    - tek ve çift sayı ipucu YOK (3. sınıf konusu). İpuçları: onluğu, birliği, büyük, küçük, arasında, birliği onluğundan büyük
//    - turlar bağlı: her sandığın içinden yenisi çıkar, ipuçları zorlaşır, son sandıkta üç ipucu olur (her turda beş anahtar: rastgele deneme tutmaz); çıkan elmaslar sağda birikir
// =====================================================================================
function dsnUy(c,n){const o=Math.floor(n/10),b=n%10;return c.tip==="on"?o===c.d:c.tip==="bir"?b===c.d:c.tip==="onB"?o>c.d:c.tip==="onK"?o<c.d:c.tip==="birB"?b>c.d:c.tip==="birK"?b<c.d:c.tip==="ara"?n>c.d[0]&&n<c.d[1]:c.tip==="buy"?b>o:c.tip==="kuc"?b<o:false}
function dsnSoz(c){return c.tip==="on"?"Onluğu "+c.d:c.tip==="bir"?"Birliği "+c.d:c.tip==="onB"?"Onluğu "+ek(c.d,"den")+" büyük":c.tip==="onK"?"Onluğu "+ek(c.d,"den")+" küçük":c.tip==="birB"?"Birliği "+ek(c.d,"den")+" büyük":c.tip==="birK"?"Birliği "+ek(c.d,"den")+" küçük":c.tip==="ara"?c.d[0]+" ile "+c.d[1]+" arasında":c.tip==="buy"?"Birliği onluğundan büyük":"Birliği onluğundan küçük"}
function dsnSandik(x,cx,by,k,ac,sal){x.save();x.translate(cx+(sal||0),by);x.scale(k,k);ac=ac||0;
  x.fillStyle="rgba(60,40,20,.25)";x.beginPath();x.ellipse(0,2,52,6,0,0,PI2);x.fill();
  x.fillStyle="#8a4f1d";x.beginPath();x.roundRect(-44,-36,88,36,4);x.fill();x.strokeStyle="#5a3210";x.lineWidth=1.5;[-24,-12].forEach(yy=>{x.beginPath();x.moveTo(-44,yy);x.lineTo(44,yy);x.stroke()});
  x.fillStyle="#e0b23a";[[-44,-36],[32,-36],[-44,-12],[32,-12]].forEach(q=>x.fillRect(q[0],q[1],12,12));x.fillRect(-4,-36,8,36);
  x.fillStyle="#f6d05a";x.beginPath();x.roundRect(-9,-30,18,18,4);x.fill();x.fillStyle="#3b2409";x.beginPath();x.arc(0,-23,3.2,0,PI2);x.fill();x.fillRect(-1.4,-22,2.8,7);
  x.translate(-44,-36);x.rotate(-ac*.95);x.fillStyle="#a8662a";x.beginPath();x.moveTo(0,0);x.lineTo(0,-10);x.quadraticCurveTo(44,-34,88,-10);x.lineTo(88,0);x.closePath();x.fill();x.strokeStyle="#5a3210";x.lineWidth=1.5;x.stroke();
  x.fillStyle="#e0b23a";x.fillRect(0,-4,88,4);[6,40,74].forEach(q=>{x.beginPath();x.moveTo(q,0);x.lineTo(q,-12-(q===40?10:0));x.lineTo(q+8,-12-(q===40?10:1));x.lineTo(q+8,0);x.fill()});x.restore()}
const DSN={W:380,H:372,bg:denizBg,G:300,KY:104,KW:70,KH:92,SX:190,
  kutu(f,i){const n=f.say.length,x0=(380-(n*this.KW+(n-1)*3))/2;return{x:x0+i*(this.KW+3),y:this.KY,w:this.KW,h:this.KH}},
  ipucu(f,j){return{x:8,y:5+j*29,w:364,h:26}},
  yuva(i){return{x:290+i*24,y:282}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.ay=f.say.map(()=>0);
    A.btn("↩ Baştan",()=>{if(S.locked||S.an)return;S.ay=f.say.map(()=>0);S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;const K=f.say.map((v,i)=>i).filter(i=>!S.ay[i]);
      if(K.length===f.say.length){soyle(S,"Önce ipuçlarına uymayan anahtarları ayır.");return}
      if(K.length!==1){soyle(S,K.length?"Tek anahtar kalana dek ayır.":"Bir anahtar kalmalı. Birini geri al.");return}
      S.msg=null;S.an={t0:S.t,k:K[0],bitti:false};ses("pop")},"")},
  down(p,S,A){const f=S.f;if(S.locked||S.an)return;for(let i=0;i<f.say.length;i++)if(hit(p,this.kutu(f,i),1)){S.ay[i]=S.ay[i]?0:1;S.msg=null;mesajSil();ses("pop");return}
    soyle(S,"Uymayan anahtara dokun, ayrılır.")},
  kart(x,b,n,o){o=o||{};x.save();if(o.al!=null)x.globalAlpha*=o.al;x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,10);x.fill();x.fillStyle=o.bg||"#fffaf0";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,10);x.fill();x.strokeStyle=o.line||"#c9a24a";x.lineWidth=o.lw||2.2;x.stroke();
    if(!o.anahtarsiz)spr(x,"e_1f511",b.x+b.w/2-17,b.y+19,24);yaz(x,n,b.x+b.w/2+(o.anahtarsiz?0:12),b.y+20,21,"#22314d","900");
    const T=Math.floor(n/10),B=n%10,tw=T*7-2,x0=b.x+(b.w-tw)/2;x.fillStyle="#7c5cff";for(let i=0;i<T;i++){x.beginPath();x.roundRect(x0+i*7,b.y+37,5,30,2);x.fill()}
    x.fillStyle="#f08a24";const S1=B>5?5:B,S2=B-S1;[[S1,B>5?75.5:79],[S2,84]].forEach(q=>{const bw=q[0]*8.5-1.5,x1=b.x+(b.w-bw)/2;for(let i=0;i<q[0];i++){x.beginPath();x.arc(x1+3.5+i*8.5,b.y+q[1],3.5,0,PI2);x.fill()}});x.restore()} /* 6 ve üstü birlik iki sıra: beş üstte, kalanı altta */,
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,G=this.G,an=S.an,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,es=an?S.t-an.t0:0,n=f.say.length,SX=this.SX,KL={x:SX,y:G-6-27*1.1};
    if(an&&!an.bitti&&es>62){an.bitti=true;an.bitT=S.t;an.iyi=f.say[an.k]===f.hed;if(an.iyi){S.okT=S.t;S.lastOk=S.t;kabarcik(S,SX,G-60,14);A.done()}else ses("bad")}
    if(an&&an.bitti&&!an.iyi&&!ok&&S.t-an.bitT>70){soyle(S,ek(f.say[an.k],"in")+" onluğu kaç, birliği kaç? İpuçlarına sırayla bak.");S.ay=f.say.map(()=>0);S.an=null;A.fail()}
    const kotu=!!(S.an&&S.an.bitti&&!S.an.iyi&&!ok);
    // balıklar, kum
    {const fx=((S.t*.5*a+70)%(W+90))-45;spr(x,"hr_tropical_fish",fx,236+Math.sin(S.t/19)*6*a,24,{renk:"sari",flip:true,al:.85});const gx=W+45-((S.t*.36*a+190)%(W+90));spr(x,"hr_fish",gx,214+Math.sin(S.t/23)*5*a,20,{renk:"turkuaz",al:.7})}
    kum(x,W,G,H-G);
    // ipuçları: hepsi birden görünür
    f.ip.forEach((c,j)=>{const b=this.ipucu(f,j);kart(x,b,"",15,{bg:ok?"#e6fff3":"#fff6dc",line:ok?"#1f7a55":"#c78a00",lw:2});x.save();x.fillStyle=ok?"#1f7a55":"#c78a00";x.beginPath();x.arc(b.x+17,b.y+13,9.5,0,PI2);x.fill();x.restore();yaz(x,j+1,b.x+17,b.y+14,14,"#fff","900");yaz(x,dsnSoz(c),b.x+36,b.y+14,16,"#3b2a08","900","left")});
    // anahtar ipi ve anahtarlar
    x.save();x.strokeStyle="rgba(255,255,255,.65)";x.lineWidth=2;x.beginPath();x.moveTo(4,this.KY-6);x.lineTo(W-4,this.KY-6);x.stroke();x.restore();
    for(let i=0;i<n;i++){const b=this.kutu(f,i),ay=S.ay[i],giden=an&&an.k===i,sal=Math.sin(S.t/21+i*1.3)*1.6*a,bb={x:b.x+sal,y:b.y+(ay?5:0),w:b.w,h:b.h};
      x.save();x.strokeStyle="rgba(255,255,255,.65)";x.lineWidth=1.6;if(!ay){x.beginPath();x.moveTo(b.x+b.w/2,this.KY-6);x.lineTo(bb.x+b.w/2,bb.y);x.stroke()}x.restore();
      this.kart(x,bb,f.say[i],{al:ay?.3:1,anahtarsiz:giden&&es>4,line:giden&&(ok||an.iyi)?"#1f7a55":giden&&kotu?"#e8590c":"#c9a24a",lw:giden?3.5:2.2,bg:giden&&(ok||an.iyi)?"#eafff5":"#fffaf0"})}
    // sandık
    const ac=ok?yum((z-4)/40):0,sars=kotu?Math.sin(S.t*1.4)*3*Math.max(0,1-(S.t-S.an.bitT)/60):0;
    if(ok){const u=yum((z-30)/50),q=this.yuva(f.no),px=SX+(q.x-SX)*u,py=G-58-yum(z/30)*14+(q.y-(G-72))*u-Math.sin(u*Math.PI)*24;x.save();const gr=x.createRadialGradient(SX,G-50,4,SX,G-50,70);gr.addColorStop(0,"rgba(255,236,150,"+(.8*(1-u))+")");gr.addColorStop(1,"rgba(255,236,150,0)");x.fillStyle=gr;x.beginPath();x.arc(SX,G-50,70,0,PI2);x.fill();x.restore();dsnSandik(x,SX,G-4,1.1,ac*.62,0);spr(x,"e_1f48e",px,py,u<1?28:19)}
    else dsnSandik(x,SX,G-4,1.1,0,sars);
    // kilide giden anahtar
    if(an&&!ok){const b=this.kutu(f,an.k),u=yum(es/36),px=b.x+b.w/2-17+(KL.x-(b.x+b.w/2-17))*u,py=b.y+19+(KL.y-b.y-19)*u-Math.sin(u*Math.PI)*16,don=es>36?(kotu?Math.sin(S.t/3)*.25:clamp((es-36)/22,0,1)*1.2):0;if(es>4)spr(x,"e_1f511",px,py,26,{rot:don})}
    // elmas yuvaları
    for(let i=0;i<4;i++){const q=this.yuva(i);x.save();x.strokeStyle="rgba(255,255,255,.85)";x.fillStyle="rgba(255,255,255,.2)";x.lineWidth=1.5;x.setLineDash([3,3]);x.beginPath();x.arc(q.x,q.y,10.5,0,PI2);x.fill();x.stroke();x.restore();if(i<f.no)spr(x,"e_1f48e",q.x,q.y,19)}
    if(ok&&z>30)hap(x,"Anahtar "+f.hed,78,G-70,17,"#1f7a55","#fff");
    kabarcikCiz(x,S);
    const kalan=S.ay.filter(v=>!v).length;
    serit0(x,W,H,{ow:52,soz:sozSec(S,ok,"Sandık açıldı!",an&&!an.bitti?"Anahtar kilitte dönüyor…":kotu?"Kilit açılmadı…":kalan===n?"İpuçlarını oku. Uymayan anahtara dokun.":kalan>1?"Kalanlar bütün ipuçlarına uyuyor mu?":"Bu anahtar hepsine uyuyorsa Tamam'a bas."),mood:ok?"wow":"happy",hop:z})}};
// tur üreteci: hedef bütün ipuçlarına uyar; her ipucu için YALNIZ o ipucuna uymayan bir anahtar vardır (hiçbir ipucu boşa değil)
function dsnTur(r,adet,ipSec,no,o){for(let g=0;g<400;g++){const ip=ipSec(r),aday=[];for(let v=12;v<=98;v++)if(v%10&&v%11)aday.push(v);
    const uyan=aday.filter(v=>ip.every(c=>dsnUy(c,v)));if(uyan.length<1||uyan.length>14)continue;const hed=sec(r,uyan),say=[hed];let olur=true;
    ip.forEach((c,j)=>{const L=aday.filter(v=>!dsnUy(c,v)&&ip.every((q,k)=>k===j||dsnUy(q,v))&&!say.includes(v));if(!L.length){olur=false;return}say.push(sec(r,L))});if(!olur)continue;
    const kotuler=aday.filter(v=>!ip.every(c=>dsnUy(c,v))&&!say.includes(v));while(say.length<adet&&kotuler.length){const v=kotuler.splice(Math.floor(r()*kotuler.length),1)[0];say.push(v)}
    if(say.length!==adet)continue;const K=karis(r,say);
    return Object.assign({say:K,hed,ip,no,a:"sandik-"+K.join("_")+"-"+hed,ansTxt:"doğru anahtar "+hed,ozet:"Doğru anahtar: "+hed,t:"Basamak ipuçlarıyla sayı bulma",celebMs:2800},o)}
  throw new Error("dsandik turu üretilemedi")}
OYUN.dsandik={sinif:2,spec:F=>Object.assign({},DSN),denet(f,i,F){const U=f.say.filter(v=>f.ip.every(c=>dsnUy(c,v)));return U.length!==1||U[0]!==f.hed?"tek anahtar değil "+U:new Set(f.say).size!==f.say.length?"aynı anahtar":f.say.some(v=>v<10||v>99)?"sayı":f.ip.some((c,j)=>!f.say.some(v=>!dsnUy(c,v)&&f.ip.every((q,k)=>k===j||dsnUy(q,v))))?"boşa ipucu":f.ip.some(c=>/tek|çift/i.test(dsnSoz(c)))?"tek çift":i>0&&i<4&&f.say.indexOf(f.hed)===F[i-1].say.indexOf(F[i-1].hed)?"doğru anahtar aynı yerde":i===3&&new Set(F.slice(0,4).map(q=>q.say.indexOf(q.hed))).size<3?"doğru anahtarın yeri çeşitsiz":null},uret(r){
  for(let g=0;g<400;g++){const d1=ri(r,3,8),d2=ri(r,3,6),a3=ri(r,2,6)*10,a4=ri(r,2,6)*10,bk=()=>sec(r,[{tip:"birB",d:ri(r,4,6)},{tip:"birK",d:ri(r,3,5)}]);
    const F=[
      dsnTur(r,5,()=>[{tip:"on",d:d1},bk()],0,{q:"İki ipucuna da uyan anahtar sandığı açar. Uymayanlara dokun, ayır.",hint:"Onluk soldaki rakamdır, birlik sağdaki."}),
      dsnTur(r,5,()=>[sec(r,[{tip:"onB",d:d2},{tip:"onK",d:d2}]),bk()],1,{q:"Sıradaki sandığın ipuçları değişti. Uymayan anahtarları ayır.",hint:"Her anahtarı iki ipucuyla tek tek dene."}),
      dsnTur(r,5,()=>[{tip:"ara",d:[a3,a3+30]},bk()],2,{q:"Bu sandık daha zor. Sayı iki ipucuna da uymalı.",hint:"Önce aralığa bak, sonra birliğe bak."}),
      dsnTur(r,5,()=>[{tip:"ara",d:[a4,a4+30]},bk(),sec(r,[{tip:"onB",d:a4/10},{tip:"onK",d:a4/10+2}])],3,{q:"Son sandıkta üç ipucu var. Hepsine uyan tek anahtarı bırak.",hint:"Bir ipucuna uymayan anahtar hemen ayrılır."}),
      dsnTur(r,3,()=>[{tip:"on",d:6},{tip:"birB",d:5}],0,{q:"İki ipucuna da uyan anahtarı bırak.",hint:"Onluk soldaki rakamdır."})];
    const Y=F.slice(0,4).map(q=>q.say.indexOf(q.hed));if([1,2,3].some(i=>Y[i]===Y[i-1])||new Set(Y).size<3)continue;return F}
  throw new Error("dsandik üretilemedi")}};
GOREV.dsandik="İpuçlarına uymayan anahtarları ayır, sandığı aç";
/*dsandik]*/

// =====================================================================================
// KAYIT: tur verisi ve motorlar. Yeni turlar yalnız oyun açılırken verilir (gün sırası hesabı katmanı hiç görmez).
// =====================================================================================
let SAYDAM=0,ACILIS=0,HEDEF=null; // SAYDAM>0: gün sırası hesaplanıyor; ACILIS>0: startPlay sürüyor; HEDEF: istenen gün ve oyun
if(typeof setFor==="function"){const _sf=setFor;setFor=function(m,g){SAYDAM++;let L;try{L=_sf.apply(this,arguments)}finally{SAYDAM--}
  try{if(+m===1&&Array.isArray(L))L.forEach(x=>{const o=x&&OYUN[x.id];if(o&&o.sinif===+g&&GOREV[x.id]&&!Z.kapali[x.id])x.task=GOREV[x.id]})}catch(e){}return L}}
if(typeof gameForDate==="function"){const _gf=gameForDate;gameForDate=function(){SAYDAM++;try{return _gf.apply(this,arguments)}finally{SAYDAM--}}}
{const _df=dailyFacts;dailyFacts=function(grade,dateStr,gameId){
  const h=HEDEF;if(h&&!SAYDAM&&h.id===gameId&&h.g===+grade){
    // öbür günlerin yoklaması boş döner: turlar zincirdir, başka günün turu araya giremez; üreteç de bir kez çalışır
    if(String(dateStr)!==h.ds){try{CURDATE=dateStr}catch(_){}return[]}
    try{const F=turlar(h.g,h.ds,gameId);try{CURDATE=dateStr}catch(_){}return F}catch(e){zbErr("tur "+gameId,e);Z.kapali[gameId]=1}}
  return _df.apply(this,arguments)}}
{const _d2=dailyFacts2;dailyFacts2=function(g,ds,id){
  if(SAYDAM||HEDEF||!(ACILIS||Z.hepAcik)||!benim(g,ds,id))return _d2.apply(this,arguments);
  HEDEF={g:+g,ds:String(ds),id};try{return _d2.apply(this,arguments)}finally{HEDEF=null}}}
{const _sp=startPlay;startPlay=function(){ACILIS++;try{return _sp.apply(this,arguments)}finally{ACILIS--}}}
Object.keys(OYUN).forEach(id=>{const eski=ENGINES[id];if(typeof eski!=="function")return;
  ENGINES[id]=function(area){
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._zb15===id)}catch(e){}
    if(bizim){try{const sp=guvenli(OYUN[id].spec(game.facts.filter(f=>f&&f._zb15===id)),id);return sbEngine(sp)(area)}
      catch(e){zbErr("motor "+id,e);Z.kapali[id]=1;try{area.innerHTML="";game.facts=dailyFacts2(store.grade,game.date,id)}catch(_){}}}
    return eski.call(this,area)}});
Z.OYUN=OYUN;Z.GOREV=GOREV;
}catch(e){zbErr("katman",e)}
})();
