/* =====================================================================================
   SAYIGO · AJAN 7 KATMANI · tarama_zb7.js (25 Aralık 2026)
   Ocak (2027-01) 3. sınıf oyunlarından ele alınmamış dokuzu, OYUN_CERCEVESI.md (20 madde) için:
     dizi (1 Ocak), akvaryum (17), dcboya (19), blok (21), labirent (22), denizalti (26), mercanes (29), veral (30), sonar (31).
     Hangi oyunun bittiği ajan7/RAPOR.md'de satır satır yazılıdır.
   Kurallar: tek IIFE, tek global (window.zb7Oyun), hata olursa eski oyun aynen çalışır.
   Sayfaya tarama_zb1..zb6'dan SONRA yüklenir; tek başına da yüklenebilir. Başka oyuna dokunmaz.
   Yöntem: yeni turlar YALNIZ oyun açılırken (startPlay → dailyFacts2) verilir. gameForDate ve setFor çalışırken katman
   tamamen saydamdır; bu yüzden gün sırası bu katmandan etkilenmez ve sabitlemek için ayrıca hesap yapılmaz (sayfa açılışı uzamaz).
   Turlarda `_zb7: kimlik` işareti varsa ENGINES[kimlik] yeni sahneyi kurar, yoksa eski motor çalışır.
   Sınama için: zb7Oyun.turlar(3, "2027-01-01", "dizi") turları, zb7Oyun.hepAcik=true doğrudan dailyFacts2 çağrılarını açar.
   ===================================================================================== */
;(function(){
"use strict";
if(window.zb7Oyun)return; /* dikkat: window.zb7 adı kullanılmaz (<script id="zb7"> etiketiyle çakışır) */
const Z=window.zb7Oyun={surum:"25.12-2 düzeltici4",hata:[],kapali:{},hepAcik:false};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("zb7 "+yer,e)}catch(_){}};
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
function turlar(g,ds,id){const key=g+"|"+ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|zb7"));for(let i=0;i<5;i++)r();const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length!==5)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._zb7=id;f.keepOrder=1;f.lvl=["E","E","N","N","F"][i];if(f.celebMs==null)f.celebMs=2800});ONB[key]=JSON.stringify(F)}
  const F=JSON.parse(ONB[key]);F[4].fin=true;const alt=kopya(F[3]);alt.lvl="N";alt._zbAlt=1;F[4].alt=alt;return F}
Z.turlar=turlar;
// sbEngine tanımını güvenli sar: çizim/dokunma hatası oyunu dondurmasın
function guvenli(sp,id){const o=Object.assign({},sp);["init","down","move","up","draw"].forEach(k=>{if(typeof sp[k]!=="function")return;o[k]=function(){try{return sp[k].apply(o,arguments)}catch(e){if(!o._hataSay){o._hataSay=1;zbErr(id+"."+k,e)}}}});
  // saat: motor S.t'yi her karede 1 artırır; yavaş ya da 120 Hz ekranda hareketler hep saniyede 60 adım sürsün diye gerçek süreye göre düzeltilir
  const ciz=o.draw;let son=0,art=0;if(ciz)o.draw=function(x,S,A){const n=performance.now(),dt=son?Math.min(130,n-son):16.7;son=n;art+=dt*.06;const k=Math.floor(art+.02);art=Math.max(0,art-k);S.t+=k-1;return ciz.call(o,x,S,A)};
  return o}


/*[dizi*/
// =====================================================================================
// 1) AHTAPOT DİZİSİ (dizi, 1 Ocak): Ahtapot korosu. Konu aynı (çarpma, dizi modeli); sıra boyama ve işlem kalktı.
//    - ahtapotlar kumda onarlı sıralarla bekler; çocuk koro sahnesini sarı toptan ÇEKEREK büyütür (sağa: her sıradaki yer, yukarı: sıra)
//    - Tamam'da koro sahneye çıkar. Sahne tam yetiyorsa sıra sıra dolar, her sıranın yanında o ana kadarki sayı yazar (5, 10, 15 …)
//    - yer azsa ahtapotlar kumda kalır; çoksa koro aralıklı durur, boş yerler turuncu yanar (dolan sıra sayısı okunamaz, yan sayı yazmaz)
//    - yanlışta fark sayısı söylenmez; kilit açılınca koro kuma iner, sahne turun başındaki boya döner (Denetçi 2 ve COZUM_LISTESI 1–2)
//    - turlar bağlı: koro → en az iki sıralık yeni (yeşil) ahtapot geldi → aynı koro başka genişlikte sahnede → büyük koro
// =====================================================================================
const DZ_YENI="yesil"; // koroya sonradan katılan ahtapotların rengi (2. turun sözünde "yeşil" geçer; sonraki turlarda aynı koro aynı renklerle sürer)
const DZ={W:380,H:372,bg:denizBg,X0:24,Y0:212,cw:34,rh:27,maxC:9,maxR:7,
  yer(c,i){return{x:this.X0+((i%c)+.5)*this.cw,y:this.Y0-8-Math.floor(i/c)*this.rh}},
  bek(i){return{x:30+(i%10)*28,y:241+Math.floor(i/10)*22}},
  kul(R,C){return{x:this.X0+C*this.cw+4,y:this.Y0-9-(R-1)*this.rh-17}},
  hiz(f){return{sira:Math.min(20,Math.round(110/Math.max(1,Math.ceil(f.n/3)))+10),kol:2,sur:22}},
  // koro yerleşimi: i. ahtapotun sahnedeki yeri. Yer tam yetiyorsa (ya da azsa) sıra sıra; yer fazlaysa aralıklı
  kon(n,yn){return[...Array(Math.min(n,yn))].map((_,i)=>yn>n?Math.floor((i+.5)*yn/n):i)},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.R=f.bas[0];S.C=f.bas[1];S.dok=false;S.cek=null;S.an=null;S.don=null;S.okT=null;S.gel=S.t;
    A.btn("↩ Sıfırla",()=>{if(S.locked||(S.an&&!S.an.bitti))return;this.topla(S);S.R=f.bas[0];S.C=f.bas[1];S.dok=false});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(!S.dok){soyle(S,"Önce sarı topu çek, sahneyi büyüt.");return}S.don=null;S.an={t0:S.t,R:S.R,C:S.C,bitti:false,K:this.kon(f.n,S.R*S.C),tam:S.C===f.p&&S.R*S.C===f.n}},"")},
  topla(S){if(S.an){S.don={t0:S.t,C:S.an.C,K:S.an.K||[]};S.an=null}},
  boyut(S,R,C){R=clamp(R,1,this.maxR);C=clamp(C,1,this.maxC);if(R===S.R&&C===S.C)return;this.topla(S);S.R=R;S.C=C;S.dok=true;S.msg=null;ses("pop");mesajSil()},
  down(p,S,A){if(S.locked||(S.an&&!S.an.bitti))return;const k=this.kul(S.R,S.C);
    if(Math.hypot(p.x-k.x,p.y-k.y)<34){S.cek={dx:p.x-k.x,dy:p.y-k.y};return}
    if(p.y<this.Y0+4&&p.x<this.X0+this.maxC*this.cw+14){S.cek={dx:0,dy:0};this.boyut(S,Math.floor((this.Y0-8-p.y)/this.rh)+1,Math.floor((p.x-this.X0)/this.cw)+1);S.cek=null}
    else soyle(S,"Sarı topu tut ve çek.")},
  move(p,S,A){if(!S.cek||S.locked)return;const hx=p.x-S.cek.dx,hy=p.y-S.cek.dy;this.boyut(S,Math.round((this.Y0-9-17-hy)/this.rh)+1,Math.round((hx-4-this.X0)/this.cw))},
  up(p,S){S.cek=null},
  basamak(x,R,C,f,S){const X=this.X0-4,w=C*this.cw+8;x.save();x.fillStyle="rgba(20,40,60,.25)";x.beginPath();x.ellipse(X+w/2,this.Y0+4,w/2+6,6,0,0,PI2);x.fill();
    for(let i=R-1;i>=0;i--){const y=this.Y0-8-i*this.rh,h=i?this.rh+4:12;const g=x.createLinearGradient(0,y,0,y+h);g.addColorStop(0,i%2?"#c98a4e":"#b87842");g.addColorStop(1,i%2?"#a96d38":"#96602f");x.fillStyle=g;x.beginPath();x.roundRect(X,y-3,w,h,3);x.fill();
      x.fillStyle=i%2?"#f1c78d":"#e8b877";x.beginPath();x.roundRect(X,y-4,w,8,4);x.fill();
      for(let j=0;j<C;j++){x.fillStyle="#fff7dc";x.strokeStyle="rgba(120,75,30,.75)";x.lineWidth=1.2;x.beginPath();x.ellipse(this.X0+(j+.5)*this.cw,y,11,3.4,0,0,PI2);x.fill();x.stroke()}}
    x.restore()},
  tabela(x,f,S){const sal=S.an&&S.an.bitti&&!S.locked&&S.an.C!==f.p?Math.sin(S.t/4)*2.5:0,b={x:295+sal,y:234,w:74,h:60};x.save();x.fillStyle="rgba(60,50,30,.22)";x.beginPath();x.ellipse(332,314,16,4,0,0,PI2);x.fill();x.fillStyle="#8a5a2b";x.fillRect(328,290,8,24);x.restore();kart(x,b,"",12,{bg:"#fff6dc",line:sal?"#ff7a1a":"#8a5a2b",lw:3});
    yaz(x,"her sırada",b.x+b.w/2,b.y+14,12.6,"#6b4420","800");yaz(x,f.p,b.x+b.w/2-13,b.y+39,26,"#22314d","900");spr(x,"hr_octopus",b.x+b.w/2+15,b.y+39,24)},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.35:1,q=this.hiz(f);
    // yanlıştan sonra kilit açılınca sahne turun başına döner: koro kuma iner, sahne ilk boyuna gelir (sayılacak hiçbir şey kalmaz)
    if(S.an&&S.an.bitti&&!ok&&kilitGecti(S.an,S)){this.topla(S);S.R=f.bas[0];S.C=f.bas[1];S.dok=false;S.cek=null}
    const an=S.an;
    kum(x,W,212,H-212);
    const R=an?an.R:S.R,C=an?an.C:S.C,yn=R*C,cik=Math.min(f.n,yn),K=an?an.K:null;
    // Tamam: koro yerleşir, sonra denetlenir
    if(an&&!an.bitti){const son=(cik?Math.floor(K[cik-1]/C)+1:0)*q.sira+C*q.kol+q.sur+10;if(S.t-an.t0>son){an.bitti=true;an.bitT=S.t;an.eksik=Math.max(0,f.n-yn);an.bos=Math.max(0,yn-f.n);
        if(an.tam){S.okT=S.t;S.nota=S.t;S.lastOk=S.t;A.done()}
        else{soyle(S,C!==f.p?"Tabelada bir sıra için kaç ahtapot yazıyor?":an.eksik?"Yer bulamayan ahtapotlar kaç sıra daha doldurur?":"Kaç sıra boş kaldı?");A.fail() /* fark sayısı söylenmez */}}}
    this.basamak(x,R,C,f,S);this.tabela(x,f,S);
    // boş kalan ya da fazla olan yerler turuncu
    if(an&&an.bitti&&!ok){const yan=.55+.45*Math.sin(S.t/8);x.save();x.lineWidth=2.6;const dolu=new Set(K);for(let i=0;i<yn;i++){const kol=i%C,fazla=C>f.p&&kol>=f.p;if(!dolu.has(i)||fazla){const p=this.yer(C,i);x.strokeStyle="rgba(255,122,26,"+yan+")";x.fillStyle="rgba(255,150,50,.55)";x.beginPath();x.ellipse(p.x,p.y,11.5,5,0,0,PI2);x.fill();x.stroke()}}
      if(C>f.p){x.strokeStyle="rgba(255,122,26,"+yan+")";x.fillStyle="rgba(255,150,50,.22)";x.lineWidth=3;x.beginPath();x.roundRect(this.X0+f.p*this.cw+1,this.Y0-8-(R-1)*this.rh-28,(C-f.p)*this.cw,(R-1)*this.rh+36,8);x.fill();x.stroke()}
      if(C<f.p){x.setLineDash([5,4]);x.strokeStyle="rgba(255,122,26,"+yan+")";for(let i=0;i<R;i++)x.strokeRect(this.X0+C*this.cw+7,this.Y0-8-i*this.rh-22,(f.p-C)*this.cw-4,23)}x.restore()}
    // ahtapotlar (arkadaki sıra önce çizilir)
    const sirali=[...Array(f.n).keys()].sort((u,v)=>{const pu=an&&u<cik?Math.floor(K[u]/C):-1,pv=an&&v<cik?Math.floor(K[v]/C):-1;return pv-pu||u-v});
    let gorunen=0;
    sirali.forEach(i=>{const b=this.bek(i);let px=b.x,py=b.y,s=26,rot=0;
      if(i>=f.once){const u=yum((S.t-S.gel-(i-f.once)*2)/40);px+=(1-u)*260}
      py-=Math.max(0,Math.sin(S.t/14+i*1.9))*2.4*a;
      if(an&&i<cik){const kp=K[i],u=clamp((S.t-an.t0-Math.floor(kp/C)*q.sira-(kp%C)*q.kol)/q.sur,0,1),k=yum(u),y=this.yer(C,kp);px=b.x+(y.x-b.x)*k;py=b.y+(y.y+2-b.y)*k-Math.sin(k*Math.PI)*28;if(u>=1){gorunen++;if(ok){const z=S.t-S.okT;py-=Math.abs(Math.sin(z/9+(i%C)*.35))*4.5*a;rot=Math.sin(z/9+Math.floor(i/C))*.1*a}}}
      else if(an&&an.bitti&&!ok){py-=Math.abs(Math.sin(S.t/6+i))*6;x.save();x.strokeStyle="#ff7a1a";x.lineWidth=2.4;x.beginPath();x.arc(px,b.y-11,14.5,0,PI2);x.stroke();x.restore()}
      else if(S.don){const k=1-yum((S.t-S.don.t0)/18);if(k>0&&i<S.don.K.length){const y=this.yer(S.don.C,S.don.K[i]);px=b.x+(y.x-b.x)*k;py=b.y+(y.y-b.y)*k}}
      sprG(x,"hr_octopus",px,py,s,{rot,renk:i>=f.yesil?DZ_YENI:undefined})});
    // notalar: koronun üstünde ve sayı sütununun solunda yükselir; sayılar sonra çizilir, üstte kalır
    if(ok){const z=S.t-S.okT,nn=Math.min(5,Math.max(2,C)),sw=C*this.cw,y0=this.Y0-8-(R-1)*this.rh-24,yuk=clamp(y0-16,6,50);for(let i=0;i<nn;i++){const u=((z+i*24)%120)/120;spr(x,i%2?"e_1f3b6":"e_1f3b5",clamp(this.X0+(i+.5)*sw/nn+Math.sin(z/18+i)*6,this.X0+12,this.X0+sw-10),Math.max(15,y0-u*yuk),24,{al:1-u})}}
    // sahne tam yettiyse: her sıra dolunca o ana kadarki sayı (yanlışta yazmaz)
    if(an&&an.tam)for(let i=0;i<Math.ceil(cik/C);i++){const dolan=Math.min(cik,(i+1)*C);if(S.t-an.t0<i*q.sira+C*q.kol+q.sur)continue;const y=this.Y0-8-i*this.rh-10;hap(x,String(dolan),this.X0+C*this.cw+22,y,14,ok?"#1f7a55":"rgba(10,40,80,.72)","#fff")}
    // çekme topu
    if(!an){const k=this.kul(S.R,S.C),n=S.cek?1.12:1+Math.sin(S.t/12)*.06*a;x.save();x.strokeStyle="rgba(255,212,59,.55)";x.lineWidth=3;x.beginPath();x.arc(k.x,k.y,18+(S.dok?0:4+Math.sin(S.t/12)*4),0,PI2);x.stroke();
      const g=x.createRadialGradient(k.x-5,k.y-6,2,k.x,k.y,17*n);g.addColorStop(0,"#fff6c9");g.addColorStop(.5,"#ffd43b");g.addColorStop(1,"#e0a100");x.fillStyle=g;x.beginPath();x.arc(k.x,k.y,16*n,0,PI2);x.fill();x.strokeStyle="#8a5a00";x.lineWidth=1.5;x.stroke();
      x.strokeStyle="#5b3a00";x.lineWidth=3.2;x.lineCap="round";x.lineJoin="round";x.beginPath();x.moveTo(k.x-7,k.y+7);x.lineTo(k.x+7,k.y-7);x.moveTo(k.x,k.y-7.5);x.lineTo(k.x+7.5,k.y-7.5);x.lineTo(k.x+7.5,k.y);x.stroke();x.restore()}
    if(ok){const z=S.t-S.okT;hap(x,f.ozet,W/2,264,24,"#1f7a55","#fff")}
    kabarcikCiz(x,S);
    serit0(x,W,H,{ow:54,soz:sozSec(S,ok,"Koro tamam, herkes yerinde!",an&&!an.bitti?"Koro sahneye çıkıyor…":!S.dok?"Sarı topu tut ve çek.":"Her sırada "+S.C+" yer oldu."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function dzTur(R,C,o){const n=R*C;return Object.assign({n,p:C,once:n,yesil:n,bas:[1,2],a:"dizi-"+n+"-"+C,ansTxt:"sahne "+R+" sıra, her sırada "+C+": "+n+" ahtapot",ozet:R+" × "+C+" = "+n,t:"Çarpma, dizi",celebMs:3400},o)}
OYUN.dizi={sinif:3,spec:F=>Object.assign({},DZ),denet(f,i,F){const R=f.n/f.p;return R%1||R<2||R>7||f.p>9||f.n>40?"boy "+f.n+"/"+f.p:i&&i<4&&f.p===F[i-1].p&&f.n===F[i-1].n?"aynı":f.once>f.n?"önce":i<4&&f.bas[0]===R?"sıra sayısı hazır":i===1&&f.n-f.once<2*f.p?"tek çentik":i===1&&(f.bas[1]!==f.p||f.bas[0]*f.p!==f.once)?"2. tur başı":null},uret(r){
  // [a1,b1,d]: ilk koro a1 sıra × b1; 2. turda d sıralık (d ≥ 2) yeni ahtapot katılır: topu tek çentik çekmek yetmez
  const [a1,b1,d]=sec(r,[[2,5,2],[2,6,2],[2,6,3],[2,7,2],[2,7,3],[3,5,3],[3,6,2],[3,7,2]]),r2=a1+d,n2=r2*b1;
  const c3=sec(r,[4,5,6,7,8,9].filter(c=>c!==b1&&n2%c===0&&n2/c<=7&&n2/c>=2)),r3=n2/c3;
  const [a4,c4]=sec(r,[[4,6],[3,8],[3,9],[4,7],[5,6],[6,5],[4,8],[5,7],[7,5],[4,9],[6,6],[5,8]].filter(q=>q[0]*q[1]>n2+3&&q[0]*q[1]<=Math.min(40,n2+14)&&q[1]!==b1&&q[1]!==c3&&q[0]!==r3)); // q[0]!==r3: yalnız genişliği tabelaya uydurmak yetmesin
  return[
    dzTur(a1,b1,{q:"Koroda her sırada "+b1+" ahtapot duracak. Sarı topu çek: herkese yer olsun, boş yer kalmasın.",hint:"Ahtapotları "+ek(b1,"er")+" say. Kaç sıra gerekir?"}),
    dzTur(r2,b1,{once:a1*b1,yesil:a1*b1,bas:[a1,b1],q:"Koroya yeşil ahtapotlar katıldı. Her sırada yine "+b1+" ahtapot olsun. Sahneyi büyüt.",hint:"Yeşil ahtapotları "+ek(b1,"er")+" say: kaç sıra daha dolar?"}),
    dzTur(r3,c3,{yesil:a1*b1,bas:[r2,b1],q:"Aynı koro "+(c3<b1?"dar":"geniş")+" bir sahneye geçti: her sırada "+c3+" ahtapot. Sahneyi yeniden kur.",hint:"Sıra "+(c3<b1?"kısaldı":"uzadı")+". Aynı ahtapotlar için sıra sayısı artar mı, azalır mı?"}),
    dzTur(a4,c4,{once:n2,yesil:a1*b1,bas:[r3,c3],q:"Koro iyice büyüdü. Her sırada "+c4+" ahtapot dursun. Herkese tam bir yer hazırla.",hint:"Onarlı sıralardan toplamı bul. Sonra "+ek(c4,"er")+" say."}),
    dzTur(4,6,{q:"Son koro: her sırada 6 ahtapot. Sahneyi çek, herkese yer olsun.",hint:"Altışar say."})]}};
GOREV.dizi="Koro sahnesini çekerek büyüt, her ahtapota bir yer hazırla";
/*dizi]*/

/*[akvaryum*/
// =====================================================================================
// 2) AKVARYUM PAYLAŞTIR (akvaryum, 17 Ocak): konu aynı (eşit paylaştırma, bölme). Düzeltici 4 (Denetçi 2, madde 5):
//    - akvaryum dükkânı: balıkların hepsi üst raftaki kapta onarlı sıralarla yüzer; akvaryumlar boş, suları aynı yükseklikte
//    - çocuk balık taşımaz, PAYI kurar: sarı çizgiyi parmağıyla çeker (cetvelde her çentik 1 balık). Tamam'a kadar su da balık da oynamaz
//    - Tamam'da balıklar kaptan sırayla akvaryumlara atlar, her balıkta su bir çentik yükselir, her akvaryum çizgiye kadar dolar:
//      çizgi alçaksa kapta balık kalır, yüksekse son akvaryumlar çizgiye ulaşmaz; tam ise hepsi çizgide, kap boş, özet 12 ÷ 3 = 4
//    - yanlışta fark sayısı söylenmez; kilit açılınca balıklar kaba, çizgi sıfıra döner (sahne turun başına gelir)
//    - turlar bağlı: balıkları paylaştır → boş bir akvaryum daha geldi → sarı balıklar da geldi → bir akvaryum temizliğe gitti
// =====================================================================================
const AK_AD=["","bir","iki","üç","dört","beş"];
function dukkan(x,W,H,t){const g=x.createLinearGradient(0,0,0,300);g.addColorStop(0,"#d9f3fa");g.addColorStop(1,"#a8ddec");x.fillStyle=g;x.fillRect(0,0,W,H-1);x.save();x.strokeStyle="rgba(255,255,255,.5)";x.lineWidth=3;
  for(let j=0;j<6;j++)for(let i=-1;i<8;i++){const X=i*56+(j%2)*28,Y=20+j*48;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+10,Y-9,X+20,Y);x.quadraticCurveTo(X+30,Y+9,X+40,Y);x.stroke()}
  // tezgâh ve zemin
  let q=x.createLinearGradient(0,296,0,320);q.addColorStop(0,"#e0a869");q.addColorStop(1,"#a96d38");x.fillStyle=q;x.fillRect(0,296,W,24);x.fillStyle="#f3cc95";x.fillRect(0,294,W,6);
  q=x.createLinearGradient(0,320,0,H);q.addColorStop(0,"#e9d3a6");q.addColorStop(1,"#d2b079");x.fillStyle=q;x.fillRect(0,320,W,H-320);x.fillStyle="rgba(60,40,20,.18)";x.fillRect(0,320,W,4);x.strokeStyle="rgba(140,100,50,.28)";x.lineWidth=1;for(let i=0;i<=W;i+=62){x.beginPath();x.moveTo(i,324);x.lineTo(i-14,H);x.stroke()}x.restore()}
const AKV={W:380,H:372,bg:dukkan,TY:114,TH:180,TABAN:16,ADIM:17.5,MAXP:9,
  kap:{x:20,y:4,w:340,h:84},
  tank(k,i){const w=[0,160,150,104,77][k],g=8,X=40+(334-k*w-(k-1)*g)/2;return{x:X+i*(w+g),y:this.TY,w,h:this.TH}},
  // tur başında yeni akvaryum sağdan gelir, giden sağa çıkar; ötekiler yeni yerlerine kayar
  kutu(f,S,i){const u=yum((S.t-S.gel)/34),b=this.tank(f.k,i);if(u>=1||(f.yeni<0&&!f.giden))return b;if(f.yeni===i)return{x:b.x+(1-u)*260,y:b.y,w:b.w,h:b.h};
    const e=this.tank(f.k+(f.giden?1:-1),i);return{x:e.x+(b.x-e.x)*u,y:b.y,w:e.w+(b.w-e.w)*u,h:b.h}},
  kol(k){return k>=4?2:k===2?4:3},
  yCiz(n){return this.TY+this.TH-this.TABAN-n*this.ADIM},
  deger(p){return clamp(Math.round((this.TY+this.TH-this.TABAN-p.y)/this.ADIM),0,this.MAXP)},
  yerT(b,k,j){const c=this.kol(k),bw=(b.w-8)/c,sat=Math.floor(j/c);return{x:b.x+4+bw*((j%c)+.5),y:b.y+b.h-20-sat*24,gen:Math.max(1.5,(bw-28)/2),faz:b.x*.05+sat*2.3}},
  // kapta onarlı sıra (bölmeyi ele vermeyen diziliş); kalan balıklar yerinde durur
  yerK(j,n){const b=this.kap,ust=Math.ceil(n/10);return{x:b.x+5+33*((j%10)+.5),y:b.y+b.h/2-(ust-1)*12+Math.floor(j/10)*24,gen:1.8,faz:Math.floor(j/10)*2.4+j*.7}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.cek=null;S.iz=[];S.N=0;S.gel=S.t;S.K=[...Array(f.top).keys()];S.T=[...Array(f.k)].map(()=>[]);S.P={};S.ilk=true;S.sv=[];S.var_=Array(f.k).fill(0);S.cy=null;
    A.btn("↩ Geri al",()=>{if(S.locked||S.an)return;const z=S.iz.pop();if(z==null)return;S.N=z;S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(!S.N){soyle(S,"Önce sarı çizgiyi yukarı çek.");return}S.msg=null;S.cek=null;S.an={t0:S.t,bitti:false,N:S.N,M:Math.min(S.N*f.k,f.top),i:0}},"")},
  ayar(S,n){if(n===S.N)return;S.N=n;S.msg=null;ses("pop")},
  down(p,S,A){if(S.locked||S.an)return;if(p.y<this.TY-14){soyle(S,"Balıklar Tamam'da dağılır. Sen sarı çizgiyi çek.");return}if(p.y>this.TY+this.TH+12)return;S.cek={n0:S.N};this.ayar(S,this.deger(p))},
  move(p,S,A){if(!S.cek||S.locked||S.an)return;this.ayar(S,this.deger(p))},
  up(p,S,A){const c=S.cek;S.cek=null;if(c&&c.n0!==S.N){S.iz.push(c.n0);if(S.iz.length>30)S.iz.shift();mesajSil()}},
  cam(x,b,su,o){const gy=b.y+b.h;x.save();x.fillStyle="rgba(40,60,80,.22)";x.beginPath();x.ellipse(b.x+b.w/2,gy+2,b.w/2,4,0,0,PI2);x.fill();x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,8);x.fillStyle="rgba(255,255,255,.34)";x.fill();x.save();x.clip();
    const y=gy-su,g=x.createLinearGradient(0,y,0,gy);g.addColorStop(0,"#5cc6ea");g.addColorStop(1,"#1f7fb8");x.fillStyle=g;x.globalAlpha=.88;x.beginPath();x.moveTo(b.x,gy);x.lineTo(b.x,y);for(let i=0;i<=8;i++)x.lineTo(b.x+b.w*i/8,y+Math.sin(o.t/13+i*1.1+b.x)*1.6*(o.dalga||1));x.lineTo(b.x+b.w,gy);x.closePath();x.fill();x.globalAlpha=1;
    x.fillStyle="#ecd49a";x.fillRect(b.x,gy-9,b.w,9);x.fillStyle="rgba(150,110,60,.4)";for(let i=0;i<b.w;i+=13){x.beginPath();x.arc(b.x+6+i,gy-4-(i%2)*2,1.4,0,PI2);x.fill()}x.restore();
    x.strokeStyle=o.line||"#f4fbff";x.lineWidth=o.lw||3;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,8);x.stroke();x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(b.x+8,b.y+12);x.lineTo(b.x+8,b.y+34);x.stroke();x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,k=f.k,ok=S.locked&&S.okT!=null,a=azHareket()?.35:1,dip=this.TY+this.TH;
    // yanlıştan sonra kilit açılınca sahne turun başına döner: balıklar kaba, çizgi sıfıra (sayılacak hiçbir şey kalmaz)
    if(S.an&&S.an.bitti&&!ok&&kilitGecti(S.an,S)){S.K=[...Array(f.top).keys()];S.T=S.T.map(()=>[]);S.an=null;S.N=0;S.iz=[];S.cek=null}
    const an=S.an;
    // Tamam: balıklar kabın sonundan başlayarak sırayla atlar; her akvaryum çizgiye kadar (N balık) dolar, sonra sıradaki akvaryuma geçilir
    if(an&&!an.bitti){const hz=6,z=S.t-an.t0;while(an.i<an.M&&z>=12+an.i*hz){S.T[Math.floor(an.i/an.N)].push(S.K.pop());an.i++;if(an.i%3===1)ses("pop")}
      if(z>12+an.M*hz+42){an.bitti=true;an.bitT=S.t;const kalan=S.K.length,eksik=S.T.some(L=>L.length<an.N);
        if(!kalan&&!eksik){S.okT=S.t;S.lastOk=S.t;for(let i=0;i<k;i++){const b=this.tank(k,i);kabarcik(S,b.x+b.w/2,this.yCiz(an.N),4)}A.done()}
        else{an.kotu=kalan?"alcak":"yuksek";soyle(S,kalan?"Kapta balık kaldı. Her akvaryuma birer tane daha düşer mi?":"Hangi akvaryum dolmadı? Çizgi nerede olursa hepsi eşit olur?");A.fail()}}} /* fark sayısı söylenmez */
    const yan=.55+.45*Math.sin(S.t/8),kotu=an&&an.bitti&&!ok?an.kotu:null,N=an?an.N:S.N;
    // üst raf ve balık kabı
    {const b=this.kap;x.save();x.fillStyle="#b87d45";x.fillRect(4,b.y+b.h+2,W-8,8);x.fillStyle="#f0c78c";x.fillRect(4,b.y+b.h,W-8,4);x.fillStyle="#8d5a2c";[b.x+10,b.x+b.w-18].forEach(q=>{x.beginPath();x.moveTo(q,b.y+b.h+10);x.lineTo(q+8,b.y+b.h+10);x.lineTo(q+4,b.y+b.h+19);x.closePath();x.fill()});x.restore();
      this.cam(x,b,b.h-5,{t:S.t,dalga:kotu==="alcak"?2.6:1,line:kotu==="alcak"?"rgba(255,122,26,"+yan+")":null,lw:kotu==="alcak"?4.5:3})}
    // cetvel (ölçü aleti): her çentik 1 balık
    {x.save();x.fillStyle="rgba(60,40,20,.2)";x.beginPath();x.ellipse(18,dip+2,14,3,0,0,PI2);x.fill();const g=x.createLinearGradient(6,0,30,0);g.addColorStop(0,"#fff6d6");g.addColorStop(1,"#f0d58a");x.fillStyle=g;x.strokeStyle="#8a5a2b";x.lineWidth=1.6;x.beginPath();x.roundRect(6,this.TY-4,24,this.TH+4,5);x.fill();x.stroke();
      x.strokeStyle="#6b4420";x.lineWidth=1.6;for(let n=0;n<=this.MAXP;n++){const y=this.yCiz(n);x.beginPath();x.moveTo(30,y);x.lineTo(n?24:15,y);x.stroke()}x.restore();
      for(let n=1;n<=this.MAXP;n++){if(Math.abs(n-N)===1)continue; /* sarı işaretin örttüğü komşu rakam o sırada çizilmez */ yaz(x,n,15,this.yCiz(n)+1,12,"#6b4420","900")}}
    // akvaryumlar: su yalnız içine gelen balık kadar yükselir (Tamam'dan önce hepsinde aynı)
    for(let i=0;i<k;i++){const b=this.kutu(f,S,i),hed=this.TABAN+this.ADIM*(S.var_[i]||0);if(S.sv[i]==null||S.ilk)S.sv[i]=hed;S.sv[i]+=(hed-S.sv[i])*.22;
      const az=kotu==="yuksek"&&S.T[i].length<an.N;
      this.cam(x,b,S.sv[i],{t:S.t,line:ok?"#2fbf83":az?"rgba(255,122,26,"+yan+")":null,lw:ok||az?4.5:3});
      x.save();x.strokeStyle="rgba(30,70,110,.5)";x.lineWidth=1.3;for(let n=1;n<=this.MAXP;n++){const y=this.yCiz(n);x.beginPath();x.moveTo(b.x+b.w-2,y);x.lineTo(b.x+b.w-(n%5===0?13:8),y);x.stroke()}x.restore();
      if(az){const ys=dip-S.sv[i],yc=this.yCiz(an.N);x.save();x.fillStyle="rgba(255,150,50,"+(.2+.22*yan)+")";x.fillRect(b.x+3,yc,b.w-6,Math.max(0,ys-yc));x.restore()}}
    if(f.giden){const u=yum((S.t-S.gel)/34);if(u<1){const e=this.tank(k+1,k);this.cam(x,{x:e.x+u*260,y:e.y,w:e.w,h:e.h},this.TABAN,{t:S.t})}}
    // balıklar: her biri yerine yüzer, gittiği yöne bakar; yoldayken kabarcığın içindedir
    const ciz=(id,h,o)=>{let q=S.P[id];if(!q||S.ilk)q=S.P[id]={x:h.x+(o&&o.dx||0),y:h.y,sag:id%2===0};const dx=h.x-q.x,dy=h.y-q.y,uz=Math.hypot(dx,dy);q.x+=dx*.16;q.y+=dy*.16-(uz>40?Math.min(3,uz/30):0);
      let sal=0,ys=0;if(uz>9)q.sag=dx>0;else{const fz=S.t/38+(h.faz||0);sal=Math.sin(fz)*h.gen*a;ys=Math.sin(S.t/23+id)*1.6*a;q.sag=Math.cos(fz)>0}if(o&&o.tela)ys+=Math.sin(S.t/3+id*2)*1.6*a;if(ok)ys-=Math.abs(Math.sin((S.t-S.okT)/8+id))*4*a;
      if(uz>24&&!(o&&o.dx)){x.save();const g=x.createRadialGradient(q.x-6,q.y-7,2,q.x,q.y,20);g.addColorStop(0,"rgba(255,255,255,.75)");g.addColorStop(.4,"rgba(190,235,255,.3)");g.addColorStop(1,"rgba(110,190,235,.45)");x.fillStyle=g;x.beginPath();x.arc(q.x,q.y,19,0,PI2);x.fill();x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=1.5;x.stroke();x.restore()}
      spr(x,"hr_fish",q.x+sal,q.y+ys,28,{renk:id>=f.eski?"sari":"turuncu",flip:q.sag,yon:"w"});return uz};
    S.K.forEach((id,j)=>ciz(id,this.yerK(j,f.top),{dx:f.gelen&&id>=f.eski?320:0,tela:kotu==="alcak"}));
    {const v=Array(k).fill(0);S.T.forEach((L,i)=>{const b=this.kutu(f,S,i);L.forEach((id,j)=>{if(ciz(id,this.yerT(b,k,j))<24)v[i]++})});S.var_=v}
    // sarı çizgi (çocuğun kurduğu pay) ve cetveldeki tutamağı
    {const hy=this.yCiz(N);S.cy=S.cy==null||S.ilk?hy:S.cy+(hy-S.cy)*.4;const y=S.cy,nb=!ok&&!an&&!N?1+Math.sin(S.t/9)*.09*a:1,ciz2=(col,lw)=>{x.strokeStyle=col;x.lineWidth=lw;x.beginPath();x.moveTo(40,y);x.lineTo(W-5,y);x.stroke()};
      x.save();x.lineCap="round";x.setLineDash([10,7]);ciz2("rgba(60,40,0,.6)",5.5);ciz2(ok?"#5fe0a8":"#ffd43b",3.2);x.restore();
      x.save();x.translate(20,y);x.scale(nb,nb);const yol=(dx,dy)=>{x.beginPath();x.moveTo(-18+dx,-13+dy);x.lineTo(9+dx,-13+dy);x.lineTo(21+dx,dy);x.lineTo(9+dx,13+dy);x.lineTo(-18+dx,13+dy);x.closePath()};x.lineJoin="round";x.fillStyle="rgba(0,0,0,.28)";yol(1,3);x.fill();
      const g=x.createLinearGradient(0,-13,0,13);g.addColorStop(0,ok?"#7ff0c0":"#fff0a8");g.addColorStop(1,ok?"#2fbf83":"#ffc61a");x.fillStyle=g;yol(0,0);x.fill();x.strokeStyle=ok?"#0f7a50":"#8a5a00";x.lineWidth=2;x.stroke();
      if(!N){x.strokeStyle="#5b3a00";x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(-9,3);x.lineTo(-2,-5);x.lineTo(5,3);x.stroke()}x.restore();
      if(N)yaz(x,N,17,y+1,17,ok?"#0b4a30":"#5b3a00","900")}
    if(ok){for(let i=0;i<k;i++){const b=this.tank(k,i);hap(x,String(S.T[i].length),b.x+b.w/2,308,17,"#1f7a55","#fff")}hap(x,f.ozet,W/2,this.kap.y+this.kap.h/2,24,"#1f7a55","#fff")}
    S.ilk=false;kabarcikCiz(x,S);
    serit0(x,W,H,{ow:54,soz:sozSec(S,ok,"Hepsi eşit, kapta balık kalmadı!",an&&!an.bitti?"Balıklar akvaryumlara atlıyor…":S.N?"Her akvaryuma "+S.N+" balık.":"Sarı çizgiyi yukarı çek."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function akTur(k,N,o){const q=N/k;return Object.assign({k,top:N,pay:q,eski:N,yeni:-1,giden:0,gelen:0,a:"akv-"+N+"-"+k,ansTxt:"her akvaryuma "+q+" balık düştü",ozet:N+" ÷ "+k+" = "+q,t:"Bölme, paylaştırma",celebMs:3200},o)}
OYUN.akvaryum={sinif:3,spec:F=>Object.assign({},AKV),denet(f,i,F){return f.top%f.k||f.pay!==f.top/f.k||f.pay<2||f.pay>=AKV.MAXP||f.k<2||f.k>4||f.top>30?"pay "+f.top+"/"+f.k:i&&i<4&&F[i-1].pay===f.pay?"aynı pay art arda":null},uret(r){
  const BOL={2:"ikiye",3:"üçe",4:"dörde"};
  const dagit=(k,N)=>akTur(k,N,{q:"Kaptaki balıkları "+AK_AD[k]+" akvaryuma eşit paylaştır, kapta balık kalmasın. Sarı çizgiyi çek: her akvaryuma kaç balık düşer?",hint:"Kaptaki balıkları say, sonra "+BOL[k]+" böl."});
  const yeni=(k,N,e)=>akTur(k,N,{yeni:k-1,eski:e,q:"Boş bir akvaryum daha geldi, balıklar kaba toplandı. Şimdi "+AK_AD[k]+" akvaryuma eşit paylaştır.",hint:"Balık sayısı aynı, akvaryum çoğaldı. "+BOL[k][0].toUpperCase()+BOL[k].slice(1)+" böl."});
  const ekle=(k,N,e)=>akTur(k,N,{eski:e,gelen:1,q:"Sarı balıklar da geldi. Bütün balıkları "+AK_AD[k]+" akvaryuma eşit paylaştır, çizgiyi yeniden ayarla.",hint:"Turuncu ve sarı balıkları topla, "+BOL[k]+" böl."});
  const git=(k,N,e)=>akTur(k,N,{giden:1,eski:e,q:"Bir akvaryum temizliğe gitti. Bütün balıkları kalan "+AK_AD[k]+" akvaryuma eşit paylaştır.",hint:"Balıkların sayısı değişmedi. Bu kez "+BOL[k]+" böl."});
  const L=ri(r,0,1)===0?[dagit(3,12),yeni(4,12,12),ekle(4,24,12),git(3,24,12)]:[dagit(4,12),git(3,12,12),ekle(3,24,12),yeni(4,24,12)];
  L.push(akTur(2,10,{q:"Son balıkları iki akvaryuma eşit paylaştır.",hint:"Balıkları say, ikiye böl."}));return L}};
GOREV.akvaryum="Balıkları akvaryumlara eşit paylaştır";
/*akvaryum]*/

/*[dcboya*/
// =====================================================================================
// 3) MERCAN KATLARI (dcboya, 19 Ocak): konu aynı (bir sayının katları, ritmik sayma). Düzeltici 4 (Denetçi 2, madde 5 ve 13):
//    - iki mercan kulesi: her kat aynı boyda (3'lük, 4'lük, 6'lık …). Çocuk alttaki düğmeyle kat ekler; eklenen katlar Tamam'a kadar
//      KULE OLMAZ, kumda yan yana yatık bekler (her birinde kat boyu yazar). Tepe hizası, yan sayı gibi canlı gösterge yok
//    - Tamam'da katlar sırayla yükselir, köprü kurulur: boylar eşitse köprü düz, yengeç yavrusuna geçer, ritmik sayma yazılır (5, 10, 15);
//      değilse köprü eğilir, yengeç kayıp geri döner. Fark sayısı söylenmez; kilit açılınca katlar toplanır, sahne turun başına döner
//    - 1–2. turda sol kule hazırdır (katlarının yanında ritmik sayma yazar); 3–4. turda iki kulenin katlarını da çocuk hazırlar
//    - her kuleye cevaptan en az bir kat fazlası sığar (sona kadar basmak tutmaz); kat sayısı turdan tura değişir
//    KONU KARARI GEREKİR: 3–4. tur iki sayının ortak katını buldurur (Denetçi 2: MEB 3. sınıfta yok). Kazanım değiştirilmedi.
// =====================================================================================
const MK_RENK=[["#f3e6ff","#cdb0f2","#7a4fc0","mor"],["#fff0cf","#ffcb80","#b8620a","turuncu"]]; // açık, koyu, çizgi, mercan rengi
const MK={W:380,H:372,bg:denizBg,Y0:232,u:5.6,w:80,cx:[94,286],cap:33,maxN:9,
  dug(f){return[0,1].filter(s=>!f.sabit||s===1).map(s=>({s,x:this.cx[s]-56,y:268,w:112,h:38}))},
  boy(f,S,s){return S.n[s]*f.kt[s]},
  hazir(f,s){return !!f.sabit&&s===0}, // 1–2. turda sol kule hazır durur
  // kumda bekleyen kat: n taneden i.si (tek sıra, yan yana)
  karo(s,i,n){const tw=Math.min(28,Math.floor((178-(n-1)*2)/n)),X=this.cx[s]-(n*tw+(n-1)*2)/2;return{x:X+i*(tw+2),y:this.Y0+9,w:tw,h:22}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.n=f.bas.slice();S.iz=[];S.dus=[-99,-99];S.uc=[];S.ty=null;
    A.btn("↩ Geri al",()=>{if(S.locked||S.an)return;const z=S.iz.pop();S.msg=null;if(!z)return;S.n=z;S.dus=[-99,-99];ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(!S.iz.length||!S.n[0]||!S.n[1]){soyle(S,S.n[0]?"Önce sağ kule için kat ekle.":"Önce iki kule için de kat ekle.");return}S.msg=null;S.an={t0:S.t,bitti:false,T1:Math.max(this.hazir(f,0)?0:S.n[0],S.n[1])*7+16}},"")},
  down(p,S,A){const f=S.f;if(S.locked||S.an)return;
    const d=this.dug(f).find(q=>hit(p,q,4));if(d){const s=d.s;if(S.n[s]>=this.maxN||this.boy(f,S,s)+f.kt[s]>this.cap){soyle(S,"Kule su yüzüne vardı.");return}S.iz.push(S.n.slice());S.msg=null;S.n[s]++;S.dus[s]=S.t;ses("pop");mesajSil();return}
    // kumda bekleyen kata dokun: son kat geri gider
    for(const s of [0,1]){if(this.hazir(f,s)||!S.n[s]||p.y<this.Y0+2||p.y>this.Y0+36||Math.abs(p.x-this.cx[s])>94)continue;
      const q=this.karo(s,S.n[s]-1,S.n[s]);S.iz.push(S.n.slice());S.msg=null;S.uc.push({s,k:f.kt[s],x:q.x,y:q.y,w:q.w,h:q.h,t:S.t});S.n[s]--;ses("pop");return}
    if(f.sabit&&p.y<this.Y0+4&&Math.abs(p.x-this.cx[0])<this.w/2+10){soyle(S,"Bu kule hazır. Sağ kule için kat ekle.");return}
    soyle(S,"Kat eklemek için alttaki düğmeye dokun.")},
  // kulede bir kat: k birim boyunda mercan taşı; içinde iki mercan ve kat boyu. b: {x,y,w,h}
  kat(x,b,k,s,al){const R=MK_RENK[s];x.save();if(al!=null)x.globalAlpha*=al;const g=x.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,R[0]);g.addColorStop(1,R[1]);x.fillStyle=g;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,6);x.fill();
    x.strokeStyle=R[2];x.save();x.globalAlpha*=.28;x.lineWidth=1;for(let i=1;i<k;i++){const y=b.y+i*b.h/k;x.beginPath();x.moveTo(b.x+3,y);x.lineTo(b.x+b.w-3,y);x.stroke()}x.restore();
    if(b.w>62&&b.h>=22){const ms=Math.min(b.h-3,30);[-1,1].forEach(q=>spr(x,"hr_coral",b.x+b.w/2+q*27,b.y+b.h/2,ms,{renk:R[3],yon:"h",flip:q>0}))}
    x.lineWidth=2;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,6);x.stroke();const ph=Math.min(20,b.h-3),pw=Math.min(24,b.w-4);x.fillStyle="#fff";x.beginPath();x.roundRect(b.x+b.w/2-pw/2,b.y+b.h/2-ph/2,pw,ph,ph/2);x.fill();x.lineWidth=1.3;x.stroke();x.restore();
    x.save();if(al!=null)x.globalAlpha*=al;yaz(x,k,b.x+b.w/2,b.y+b.h/2+1,15,R[2],"900");x.restore()},
  // kumda yatık bekleyen kat (boyu üstünde yazar)
  karoCiz(x,b,k,s,al){const R=MK_RENK[s];x.save();if(al!=null)x.globalAlpha*=al;x.fillStyle="rgba(70,50,20,.25)";x.beginPath();x.ellipse(b.x+b.w/2,b.y+b.h+1,b.w/2+1,3,0,0,PI2);x.fill();x.fillStyle=R[2];x.beginPath();x.roundRect(b.x,b.y+4,b.w,b.h-4,5);x.fill();
    const g=x.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,R[0]);g.addColorStop(1,R[1]);x.fillStyle=g;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h-4,5);x.fill();x.strokeStyle=R[2];x.lineWidth=1.5;x.stroke();x.restore();
    x.save();if(al!=null)x.globalAlpha*=al;yaz(x,k,b.x+b.w/2,b.y+(b.h-4)/2+1,15,R[2],"900");x.restore()},
  etk(x,t,cx,cy,bg,h){h=h||18;x.save();const w=yazW(x,t,14,"900")+12;x.fillStyle=bg;x.beginPath();x.roundRect(cx-w/2,cy-h/2,w,h,h/2);x.fill();x.restore();yaz(x,t,cx,cy+1,14,"#fff","900")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.35:1,U=this.u;
    // yanlıştan sonra kilit açılınca sahne turun başına döner: kuleler iner, kumdaki katlar toplanır
    if(S.an&&S.an.bitti&&!ok&&kilitGecti(S.an,S)){S.an=null;S.n=f.bas.slice();S.iz=[];S.dus=[-99,-99];S.uc=[]}
    const an=S.an,hL=this.boy(f,S,0),hR=this.boy(f,S,1),es=an?S.t-an.t0:0,T1=an?an.T1:0;
    if(an&&!an.bitti){if(hL===hR){if(es>T1+28){an.bitti=true;an.bitT=S.t;S.okT=S.t;S.lastOk=S.t;f.ansTxt="iki kule de "+hL+" boyunda";A.done()}}
      else if(es>T1+74){an.bitti=true;an.bitT=S.t;soyle(S,"Sol kule kaç boyunda? Sağ kule kaç boyunda?");A.fail()}} /* fark sayısı söylenmez */
    kum(x,W,226,H-226);
    // kurulu kat sayısı: hazır kulede hepsi; ötekinde yalnız Tamam'dan sonra, sırayla
    const kur=[0,1].map(s=>this.hazir(f,s)?S.n[s]:an?clamp(Math.floor((es-12)/7)+1,0,S.n[s]):0),yL=this.Y0-kur[0]*f.kt[0]*U,yR=this.Y0-kur[1]*f.kt[1]*U;
    S.ty=S.ty||[yL,yR];S.ty[0]+=(yL-S.ty[0])*.25;S.ty[1]+=(yR-S.ty[1])*.25;
    for(const s of [0,1]){const cx=this.cx[s],k=f.kt[s],hz=this.hazir(f,s),n=S.n[s];x.save();x.fillStyle="rgba(70,50,20,.25)";x.beginPath();x.ellipse(cx,this.Y0+2,this.w/2+8,6,0,0,PI2);x.fill();x.restore();
      if(!hz&&!kur[s]){x.save();x.setLineDash([6,5]);x.strokeStyle="rgba(120,80,30,.6)";x.lineWidth=2;x.beginPath();x.roundRect(cx-this.w/2,this.Y0-k*U,this.w,k*U,7);x.stroke();x.restore()}
      for(let i=0;i<kur[s];i++)this.kat(x,{x:cx-this.w/2,y:this.Y0-(i+1)*k*U,w:this.w,h:k*U},k,s);
      // kumda bekleyenler ve yükselmekte olanlar
      if(!hz)for(let i=kur[s];i<n;i++){const q=this.karo(s,i,n),v=an?clamp((es-i*7)/12,0,1):0;
        if(v>0){const e=yum(v),hx=cx-this.w/2,hy=this.Y0-(i+1)*k*U;this.kat(x,{x:q.x+(hx-q.x)*e,y:q.y+(hy-q.y)*e-Math.sin(e*Math.PI)*14,w:q.w+(this.w-q.w)*e,h:q.h+(k*U-q.h)*e},k,s)}
        else{let dy=0;if(i===n-1&&!an){const u=clamp((S.t-S.dus[s])/11,0,1);dy=-(1-u*u)*42}this.karoCiz(x,{x:q.x,y:q.y+dy,w:q.w,h:q.h},k,s)}}
      // ritmik sayma: hazır kulede hep yazar; çocuğun kulesinde yalnız köprü düz kurulunca
      if(hz||ok)for(let i=0;i<n;i++)this.etk(x,String((i+1)*k),s?cx+this.w/2+17:cx-this.w/2-17,this.Y0-(i+1)*k*U+Math.min(9,k*U/2),ok&&i===n-1?"#1f7a55":"rgba(10,40,80,.72)",Math.min(18,k*U-2))}
    // geri alınan kat kumdan kalkar
    S.uc=S.uc.filter(q=>S.t-q.t<16);S.uc.forEach(q=>{const u=(S.t-q.t)/16;this.karoCiz(x,{x:q.x,y:q.y-u*34,w:q.w,h:q.h},q.k,q.s,1-u)});
    // köprü: yalnız Tamam'dan sonra, kuleler yükselince
    const xa=this.cx[0]+this.w/2-8,xb=this.cx[1]-this.w/2+8;let yen={x:this.cx[0]+Math.sin(S.t/34)*9*a,y:S.ty[0],rot:0};const egim=Math.atan2(yR-yL,xb-xa);
    if(an&&es>T1){const e2=es-T1,u=yum(e2/24),kotu=hL!==hR;x.save();x.lineCap="round";const ex=xa+(xb-xa)*u,ey=yL+(yR-yL)*u;x.strokeStyle="rgba(20,40,60,.3)";x.lineWidth=11;x.beginPath();x.moveTo(xa,yL+3);x.lineTo(ex,ey+3);x.stroke();x.strokeStyle=ok?"#2fbf83":kotu&&u>=1?"#ff8a3c":"#8d5a2c";x.lineWidth=10;x.beginPath();x.moveTo(xa,yL);x.lineTo(ex,ey);x.stroke();x.strokeStyle=ok?"#a9f0cf":"#e6b87c";x.lineWidth=5;x.beginPath();x.moveTo(xa,yL-1);x.lineTo(ex,ey-1);x.stroke();x.restore();
      if(ok){const v=yum((S.t-S.okT)/70);yen={x:this.cx[0]+(this.cx[1]-30-this.cx[0])*v,y:yL-3*Math.sin(Math.min(1,v)*Math.PI),rot:Math.sin(S.t/4)*.06*(v<1?1:0)}}
      else if(kotu&&!an.bitti&&e2>28){const v=(e2-28)/46,g=v<.55?yum(v/.55)*.36:.36*(1-yum((v-.55)/.45));yen={x:this.cx[0]+(xb-this.cx[0])*g,y:yL+(yR-yL)*Math.max(0,(this.cx[0]+(xb-this.cx[0])*g-xa)/(xb-xa)),rot:g>.1?egim:0}}}
    // anne yengeç solda, yavrusu sağda (kule yükselince yukarı çıkar)
    const zip=ok&&S.t-S.okT>66?-Math.abs(Math.sin((S.t-S.okT)/7))*7*a:0;
    sprG(x,"hr_crab",yen.x,yen.y+3+zip,46,{renk:"kirmizi",rot:yen.rot,yon:"w"});
    sprG(x,"hr_crab",this.cx[1]+(ok?16*yum((S.t-S.okT)/40):0)+Math.sin(S.t/21)*5*a,S.ty[1]+2+(ok?zip*1.3:-Math.abs(Math.sin(S.t/17))*2.5*a),29,{renk:"turuncu",yon:"w"});
    if(ok&&S.t-S.okT>62){const z=S.t-S.okT-62;[0,1].forEach(i=>{const u=((z+i*34)%68)/68;spr(x,"e_2665",this.cx[1]-8+i*16+Math.sin(z/9+i)*3,yR-44-u*26,18,{al:1-u})})}
    if(ok){const b={x:W/2-53,y:clamp(yL+13,40,171),w:106,h:58};kart(x,b,"",12,{bg:"#eafff5",line:"#1f7a55",lw:3});yaz(x,S.n[0]+" × "+f.kt[0]+" = "+hL,W/2,b.y+18,18,MK_RENK[0][2],"900");yaz(x,S.n[1]+" × "+f.kt[1]+" = "+hR,W/2,b.y+41,18,MK_RENK[1][2],"900")}
    // kat düğmeleri: üstünde eklenecek katın boyu yazar
    if(!ok)this.dug(f).forEach(d=>{const k=f.kt[d.s],R=MK_RENK[d.s],al=an?.45:1;kutuCiz(x,d,"",12,{bg:"#fff7e0",al});x.save();x.globalAlpha=al;const g=x.createLinearGradient(0,d.y+5,0,d.y+33);g.addColorStop(0,R[0]);g.addColorStop(1,R[1]);x.fillStyle=g;x.strokeStyle=R[2];x.lineWidth=1.8;x.beginPath();x.roundRect(d.x+40,d.y+5,66,28,7);x.fill();x.stroke();yaz(x,"＋",d.x+21,d.y+20,24,"#5b3fd6","900");yaz(x,ek(k,"lik"),d.x+73,d.y+20,18,R[2],"900");x.restore()});
    kabarcikCiz(x,S);
    serit0(x,W,H,{ow:52,soz:sozSec(S,ok,"Köprü düz! Yavrusuna kavuştu.",an&&!an.bitti?(es<T1?"Kuleler yükseliyor…":"Köprü kuruluyor…"):!S.iz.length?"Alttaki düğmeye dokun, kat eklensin.":"Kumdaki kata dokunursan geri gider."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
const obeb=(p,q)=>q?obeb(q,p%q):p,okek=(p,q)=>p*q/obeb(p,q);
function mkTur(kA,kB,o){const h=o.sabit?o.bas[0]*kA:okek(kA,kB);return Object.assign({kt:[kA,kB],bas:[0,0],sabit:0,boyu:h,a:"kat-"+kA+"-"+kB+"-"+h+"-"+(o.bas||[0,0]).join("."),ansTxt:"iki kule de "+h+" boyunda",ozet:h/kA+" × "+kA+" = "+h/kB+" × "+kB,celebMs:3600,t:ek(kB,"in")+" katları"},o)}
OYUN.dcboya={sinif:3,spec:F=>Object.assign({},MK),denet(f,i,F){const h=f.boyu,kL=f.kt[0],kR=f.kt[1];
    return h%kL||h%kR||h>30||h<12?"boy "+h:h+kR>MK.cap||(!f.sabit&&h+kL>MK.cap)?"cevaptan fazlası sığmıyor":h/kR>8||(!f.sabit&&h/kL>8)?"çok kat":Math.min(kL,kR)<3?"ince kat":i===1&&F[0].boyu/F[0].kt[1]===h/kR?"kat sayısı aynı":f.bas[1]&&f.bas[0]*kL===f.bas[1]*kR?"zaten eşit":null},uret(r){
  // 1–2. tur: sol kule hazır (k1'lik katlar). Sağdaki kat boyu ve gereken kat sayısı iki turda farklıdır
  const A1=[];for(const k1 of [3,4,5,6])for(let h1=12;h1<=20;h1++){if(h1%k1)continue;for(let s1=3;s1<=10;s1++){if(s1===k1||h1%s1)continue;const n1=h1/s1;if(n1<2||n1>6)continue;
    for(let h2=h1+k1;h2<=30;h2+=k1)for(let s2=3;s2<=10;s2++){if(s2===k1||s2===s1||h2%s2)continue;const n2=h2/s2;if(n2<2||n2>8||n2===n1||h2+s2>MK.cap)continue;A1.push([k1,h1,s1,h2,s2])}}}
  const [k1,h1,s1,h2,s2]=sec(r,A1);
  const [kA,kB,kC]=sec(r,[[6,4,8],[6,4,9],[3,5,8],[3,5,7],[4,6,10],[4,3,5]].filter(q=>q[2]!==s2)),h3=okek(kA,kB);
  return[
    mkTur(k1,s1,{sabit:1,bas:[h1/k1,0],q:"Yengeç yavrusuna geçecek. Sağ kule için "+ek(s1,"lik")+" katları hazırla: iki kule aynı boyda olsun.",hint:ek(s1,"er")+" say. Sol kulenin boyuna gelince dur."}),
    mkTur(k1,s2,{sabit:1,bas:[h2/k1,0],q:"Sol kule yükseldi. Sağ kule için bu kez "+ek(s2,"lik")+" katları hazırla, köprü düz dursun.",hint:"Sol kulenin en üstündeki sayıya bak. "+ek(s2,"er")+" sayarak oraya var."}),
    mkTur(kA,kB,{q:"Şimdi iki kulenin katlarını da sen hazırla. Boyları eşit olsun, yengeç düz köprüden geçsin.",hint:"Bir "+ek(kA,"er")+", bir "+ek(kB,"er")+" say. İki sayışta da geçen sayıyı bul."}),
    mkTur(kA,kC,{bas:[h3/kA,0],q:"Sağdaki katlar "+ek(kC,"lik")+" oldu. İki kuleyi yeniden aynı boya getir.",hint:ek(kA,"er")+" ve "+ek(kC,"er")+" say. İkisinde de çıkan boyda dur."}),
    mkTur(4,6,{q:"İki kule aynı boyda olsun. Kaçar kat gerekir?",hint:"4'er ve 6'şar say."})]}};
GOREV.dcboya="Katları sayarak iki mercan kulesini aynı boya getir";
/*dcboya]*/

/*[blok*/
// =====================================================================================
// 4) MERCAN BLOKLARI (blok, 21 Ocak): konu aynı (bir sayıyı farklı yüzlük, onluk, birlikle kurma). ＋10 / ＋1 düğmeleri kalktı.
//    - sahada mercan tuğlaları: 100'lük palet, 10'luk paket, tek tuğla (hepsi gerçek oranda: 100'lük = 10 paket, paket = 10 tuğla)
//    - pakete dokun: açılır (100 → on paket, 10 → on tuğla); ip düğmesi on tanesini yeniden bağlar. Sayı hiç değişmez, parçaları değişir
//    - Tamam'da eldeki parçalar yengeç ustanın listesiyle karşılaştırılır: uymayan tür sallanır, listedeki satır turuncu olur; uyarsa duvar örülür
//    - Düzeltici 4 (Denetçi 2, madde 5/13/15/19): tek kalıp dört turda tutmaz. 1. tur: iki yüzlükten BİRİ + bir onluk açılır; 2. tur: yalnız bir
//      onluk açılır, yüzlük kapalı kalır; 3. tur: iki yüzlük + bir onluk; 4. tur: iple yalnız BİR yüzlük bağlanır (ip hâlâ yanar, birlik ipi de yanar)
//    - yanlışta sayı söylenmez (yalnız tutmayan tür), sayım etiketleri yalnız doğruda çıkar; kilit açılınca paketler turun başındaki hâline döner
//    - onluk paketin dokunma payı 40 px, yüzlükle arası açık; "liste" etiketi tabelanın sol köşesinde; usta beklerken yürür, tabela ipinde sallanır
// =====================================================================================
const BL={W:380,H:372,bg:denizBg,tw:24,th:12,LIST:{x:8,y:9,w:252,h:44},YA:178,YB:314,
  ip:[{k:"B",x:266,y:6,w:52,h:44},{k:"O",x:322,y:6,w:52,h:44}],
  yerler(S){const P={},p=27,h=120;let xa=10,xb=10;S.Y.forEach((id,i)=>{if(i===0){P[id]={x:xa,y:this.YA};xa+=260}else{P[id]={x:xb,y:this.YB};xb+=260}}); // yüzlük ile onluklar arası 12 px açık
    S.O.forEach((id,i)=>{const bos=!S.Y.length&&i>=10?8:0;if(xa+bos+this.tw<=368){P[id]={x:xa+bos,y:this.YA};xa+=p}else{P[id]={x:xb,y:this.YB};xb+=p}});
    S.B.forEach((id,i)=>{P[id]={x:286+(i%3)*30,y:this.YB-Math.floor(i/3)*18}});return P},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.id=0;this.kurulum(f,S,26);
    A.btn("↩ Geri al",()=>{if(S.locked||(S.an&&!S.an.bitti))return;const z=S.iz.pop();S.an=null;S.msg=null;if(!z)return;S.Y=z.Y;S.O=z.O;S.B=z.B;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(!S.iz.length){soyle(S,"Önce bir pakete dokun.");return}S.msg=null;S.an={t0:S.t,bitti:false,dogru:[S.Y.length,S.O.length,S.B.length].join()===f.liste.join()}},"")},
  // turun başındaki paketler (yanlıştan sonra kilit açılınca da buraya dönülür)
  kurulum(f,S,dus){S.iz=[];S.P={};S.Y=[...Array(f.var_[0])].map(()=>S.id++);S.O=[...Array(f.var_[1])].map(()=>S.id++);S.B=[...Array(f.var_[2])].map(()=>S.id++);const q=this.yerler(S);for(const k in q)S.P[k]={x:q[k].x,y:q[k].y-dus};S.isik=null},
  kayit(S){S.iz.push({Y:S.Y.slice(),O:S.O.slice(),B:S.B.slice()});if(S.iz.length>40)S.iz.shift();S.an=null;S.msg=null;mesajSil()},
  ac(S,tur,id){this.kayit(S);const q=S.P[id]||{x:10,y:this.YA};if(tur==="Y"){S.Y=S.Y.filter(z=>z!==id);const yeni=[...Array(10)].map((_,i)=>{const n=S.id++;S.P[n]={x:q.x+i*this.tw,y:q.y};return n});S.O=yeni.concat(S.O)}
    else{S.O=S.O.filter(z=>z!==id);for(let i=0;i<10;i++){const n=S.id++;S.P[n]={x:q.x,y:q.y-i*this.th};S.B.push(n)}}ses("pop");kabarcik(S,q.x+(tur==="Y"?120:12),q.y-60,7)},
  bagla(S,tur){if(tur==="B"){if(S.B.length<10){soyle(S,"Bağlamak için 10 birlik gerekir.");return}this.kayit(S);const a=S.B.slice(-10);S.B=S.B.slice(0,-10);const n=S.id++;S.P[n]={x:310,y:this.YB};S.O.push(n);S.isik={id:n,t:S.t}}
    else{if(S.O.length<10){soyle(S,"Bağlamak için 10 onluk gerekir.");return}if(S.Y.length>=2)return;this.kayit(S);S.O=S.O.slice(10);const n=S.id++;S.P[n]={x:40,y:S.Y.length?this.YB:this.YA};S.Y.push(n);S.isik={id:n,t:S.t}}ses("pop")},
  down(p,S,A){if(S.locked||(S.an&&!S.an.bitti))return;const d=this.ip.find(b=>hit(p,b,2));if(d){this.bagla(S,d.k);return}
    const Y=this.yerler(S);
    // onluk paket: dokunma payı 40 px (her yanda 8), en yakın olan açılır; yüzlükle arası açık olduğu için karışmaz
    {const o=S.O.map(id=>({id,d:Math.abs(p.x-(Y[id].x+12)),ic:p.x>=Y[id].x-8&&p.x<=Y[id].x+32&&p.y>=Y[id].y-126&&p.y<=Y[id].y+6})).filter(q=>q.ic).sort((u,v)=>u.d-v.d)[0];
      if(o){if(S.B.length>9){soyle(S,"Tek bloklara yer kalmadı. Önce onunu bağla.");return}this.ac(S,"O",o.id);return}}
    for(const id of S.Y)if(hit(p,{x:Y[id].x,y:Y[id].y-120,w:246,h:122},2)){if(S.O.length>13){soyle(S,"Saha doldu. Önce on onluğu bağla.");return}this.ac(S,"Y",id);return}
    if(p.x>280&&p.y>190&&p.y<318){soyle(S,"Tek blok açılmaz.");return}soyle(S,"Açmak için bir pakete dokun.")},
  // tuğla ya da tuğla yığını: n sütun × m tuğla, sol alt köşesi (X,Y)
  tugla(x,X,Y,n,m,o){o=o||{};const w=this.tw,h=this.th,W=n*w,H=m*h,dz=5;x.save();if(o.al!=null)x.globalAlpha*=o.al;
    x.fillStyle="#b8452d";x.beginPath();x.moveTo(X+W,Y);x.lineTo(X+W+dz-1,Y-dz+1);x.lineTo(X+W+dz-1,Y-H-dz+1);x.lineTo(X+W,Y-H);x.closePath();x.fill();
    x.fillStyle="#ffc9ad";x.beginPath();x.moveTo(X,Y-H);x.lineTo(X+dz-1,Y-H-dz+1);x.lineTo(X+W+dz-1,Y-H-dz+1);x.lineTo(X+W,Y-H);x.closePath();x.fill();
    const g=x.createLinearGradient(X,0,X+W,0);g.addColorStop(0,"#ff9d7a");g.addColorStop(1,"#ee7453");x.fillStyle=g;x.fillRect(X,Y-H,W,H);
    x.strokeStyle="rgba(135,45,25,.62)";x.lineWidth=1;x.beginPath();for(let i=0;i<=m;i++){x.moveTo(X,Y-i*h);x.lineTo(X+W,Y-i*h)}for(let i=0;i<=n;i++){x.moveTo(X+i*w,Y);x.lineTo(X+i*w,Y-H)}x.stroke();
    x.strokeStyle=o.line||"#8c3018";x.lineWidth=o.line?3:1.6;x.strokeRect(X,Y-H,W,H);
    if(m===10){x.fillStyle=n===10?"#2f6fd0":"#3f8ae0";[.2,.8].forEach(q=>x.fillRect(X-1,Y-H*q-(n===10?4:2.5),W+2,n===10?8:5));const bw=n===10?60:22,bh=n===10?30:18;x.fillStyle="#fff";x.strokeStyle="#2f6fd0";x.lineWidth=1.8;x.beginPath();x.roundRect(X+W/2-bw/2,Y-H/2-bh/2,bw,bh,6);x.fill();x.stroke()}
    x.restore();if(m===10&&!o.yazisiz){x.save();if(o.al!=null)x.globalAlpha*=o.al;yaz(x,n===10?100:10,X+W/2,Y-H/2+1,n===10?22:13,"#1c4fa0","900");x.restore()}},
  simge(x,k,cx,cy){x.save();if(k===0){x.translate(cx,cy);x.scale(.15,.15);x.translate(-120,60);this.tugla(x,0,0,10,10,{line:"#5a1c0c",yazisiz:1})}else if(k===1){x.translate(cx,cy);x.scale(.27,.27);x.translate(-12,60);this.tugla(x,0,0,1,10,{line:"#5a1c0c",yazisiz:1})}else{x.translate(cx,cy);x.scale(.72,.72);x.translate(-12,6);this.tugla(x,0,0,1,1)}x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.35:1,AD=["yüzlük","onluk","birlik"];
    // yanlıştan sonra kilit açılınca paketler turun başındaki hâline döner (açılan, bağlanan hiçbir şey kalmaz)
    if(S.an&&S.an.bitti&&!ok&&kilitGecti(S.an,S)){S.an=null;this.kurulum(f,S,0)}
    const an=S.an,var_=[S.Y.length,S.O.length,S.B.length];
    if(an&&!an.bitti&&S.t-an.t0>58){an.bitti=true;an.bitT=S.t;an.kotu=[0,1,2].filter(i=>var_[i]!==f.liste[i]);if(!an.kotu.length){S.okT=S.t;S.lastOk=S.t;A.done()}
      else{soyle(S,"Listede kaç "+AD[an.kotu[0]]+" yazıyor? Sende kaç tane var?");A.fail()}} /* fark ve adet söylenmez */
    const kotu=an&&an.bitti&&!ok?an.kotu:[],yan=.55+.45*Math.sin(S.t/8),z=ok?S.t-S.okT:0;
    kum(x,W,304,H-304);
    // üst raf
    if(!ok||z<30){x.save();x.globalAlpha=ok?1-z/30:1;x.fillStyle="#b87d45";x.fillRect(4,this.YA+3,W-8,7);x.fillStyle="#f0c78c";x.fillRect(4,this.YA,W-8,4);x.restore()}
    // parçalar yerlerine kayar
    const Q=this.yerler(S),ciz=(id,n,m,k,i)=>{const h=Q[id];let q=S.P[id];if(!q)q=S.P[id]={x:h.x,y:h.y};q.x+=(h.x-q.x)*.17;q.y+=(h.y-q.y)*.17;let dx=0,dy=0;if(kotu.includes(k))dx=Math.sin(S.t/3+i)*2.2;
      if(an&&!an.bitti){const u=S.t-an.t0-k*18-i*(k===0?6:1.6);if(u>0&&u<14)dy=-Math.sin(u/14*Math.PI)*9*a}
      if(ok&&z>4){const u=clamp((z-4-i*.6)/24,0,1);if(u>=1)return;this.tugla(x,q.x+(150-q.x)*u*.4,q.y+(this.YB-q.y)*u*.5,n,m,{al:1-u});return}
      this.tugla(x,q.x+dx,q.y+dy,n,m,{line:kotu.includes(k)?"rgba(255,106,0,"+yan+")":S.isik&&S.isik.id===id&&S.t-S.isik.t<24?"#ffd43b":null})};
    S.Y.forEach((id,i)=>ciz(id,10,10,0,i));S.O.forEach((id,i)=>ciz(id,1,10,1,i));for(let i=S.B.length-1;i>=0;i--)ciz(S.B[i],1,1,2,i);
    // başarı: aynı tuğlalarla duvar örülür (tuğla sayısı = sayının kendisi)
    if(ok&&z>12){const N=f.sayi,kol=14,w=25,X0=(W-kol*w)/2-4,gor=Math.min(N,(z-12)*4.2);x.save();for(let i=0;i<gor;i++){const s=Math.floor(i/kol),c=i%kol,kay=(s%2)*8,bx=X0+c*w+kay,by=this.YB-s*12;x.fillStyle=(i*7)%3===0?"#ff9d7a":(i*7)%3===1?"#f58a68":"#ee7b58";x.fillRect(bx,by-12,w-1,11);x.strokeStyle="rgba(120,40,20,.65)";x.lineWidth=1;x.strokeRect(bx,by-12,w-1,11);x.fillStyle="rgba(255,235,220,.55)";x.fillRect(bx+1,by-11,w-3,2)}x.restore();
      const sr=Math.ceil(gor/kol),ust=this.YB-(sr-1)*12-(N%kol&&gor>=N?0:0),v=yum((z-12)/70);sprG(x,"hr_crab",40+v*120,ust-10-Math.abs(Math.sin(z/7))*4*a,46,{renk:"kirmizi",yon:"w"});spr(x,"e_1f6a9",74+v*120,ust-34-Math.abs(Math.sin(z/7))*4*a,28);
      if(gor>=N)hap(x,f.ozet,W/2,clamp(ust+46,120,250),f.ozet.length>30?17:20,"#1f7a55","#fff")}
    else{const ux=339+Math.sin(S.t/48)*17*a,uy=368-Math.abs(Math.sin(S.t/8))*2.5*a;sprG(x,"hr_crab",ux,uy,40,{renk:"kirmizi",yon:"w",rot:Math.sin(S.t/26)*.05*a});if(!an&&S.t%34===0)kabarcik(S,ux,uy-30,2)}
    // yengeç ustanın listesi (iplerle asılı tabela)
    const sal=ok?0:Math.sin(S.t/42)*2.4*a,L={x:this.LIST.x+sal,y:this.LIST.y,w:this.LIST.w,h:this.LIST.h};x.save();x.strokeStyle="#8d6a3f";x.lineWidth=2.5;[this.LIST.x+72,this.LIST.x+L.w-72].forEach(q=>{x.beginPath();x.moveTo(q,0);x.lineTo(q+sal,L.y+4);x.stroke()});x.restore();kart(x,L,"",12,{bg:ok?"#e6fff3":"#fff6dc",line:ok?"#1f7a55":"#8a5a2b",lw:3});
    [0,1,2].forEach(i=>{const bx=L.x+6+i*81,k2=kotu.includes(i);if(k2){x.save();x.fillStyle="rgba(255,150,50,"+(.25+.35*yan)+")";x.beginPath();x.roundRect(bx,L.y+4,78,33,8);x.fill();x.restore()}if(i){x.save();x.strokeStyle="rgba(138,90,43,.35)";x.lineWidth=1.5;x.beginPath();x.moveTo(bx-1,L.y+8);x.lineTo(bx-1,L.y+33);x.stroke();x.restore()}
      x.save();x.translate(bx+26,L.y+15);x.scale(.72,.72);this.simge(x,i,0,0);x.restore();yaz(x,f.liste[i],bx+55,L.y+16,20,k2?"#d9480f":ok?"#1f7a55":"#22314d","900");yaz(x,AD[i],bx+39,L.y+34.5,13,"#5b3a1a","800")});
    x.save();x.fillStyle=ok?"#1f7a55":"#8a5a2b";x.beginPath();x.roundRect(L.x+4,L.y-8,40,12.5,6);x.fill();x.restore();yaz(x,"liste",L.x+24,L.y-1.6,11,"#fff6dc","900");
    // ip düğmeleri: on tanesini bağla
    if(!ok)this.ip.forEach(b=>{const v=b.k==="B"?S.B.length:S.O.length,ac=v>=10;kutuCiz(x,b,"",12,{al:ac?1:.42,lw:ac?2.6:1.6});x.save();if(!ac)x.globalAlpha*=.45;this.simge(x,b.k==="B"?2:1,b.x+14,b.y+22);spr(x,"e_1faa2",b.x+35,b.y+22,27);x.restore()});
    // sayım (yalnız liste tuttuysa yazılır: yanlışta adet söylenmez)
    if(an&&!ok&&an.dogru)[0,1,2].forEach(i=>{if(!var_[i]||S.t-an.t0<18*(i+1))return;const ids=[S.Y,S.O,S.B][i],h=Q[ids[0]],cx=i===0?h.x+120:i===1?h.x+Math.min(ids.length,9)*13:326,cy=i===2?this.YB-Math.ceil(var_[2]/3)*18-14:h.y-108;hap(x,var_[i]+" "+AD[i],clamp(cx,50,330),Math.max(66,cy),14,"rgba(10,40,80,.82)","#fff")});
    kabarcikCiz(x,S);
    serit0(x,W,H,{ow:52,sag:ok?0:72,soz:sozSec(S,ok,"Listeye uydu, duvar örüldü!",an&&!an.bitti?"Parçaları listeyle karşılaştırıyorum…":f.soz),mood:ok?"wow":"happy",hop:z})}};
function blTur(var_,liste,o){const N=var_[0]*100+var_[1]*10+var_[2],A=["yüzlük","onluk","birlik"],parca=liste.map((v,i)=>v?v+" "+A[i]:"").filter(Boolean).join(" + ");return Object.assign({var_,liste,sayi:N,a:"blok-"+var_.join(".")+"-"+liste.join("."),ansTxt:N+" = "+parca,ozet:N+" = "+parca,t:"Farklı çözümleme",celebMs:3800,soz:"Pakete dokun, açılsın."},o)}
const ist=L=>L.map((v,i)=>v?v+" "+["yüzlük","onluk","birlik"][i]:"").filter(Boolean).join(", ");
OYUN.blok={sinif:3,spec:F=>Object.assign({},BL),denet(f,i,F){const s=f.liste[0]*100+f.liste[1]*10+f.liste[2],fark=[0,1,2].filter(k=>f.liste[k]!==f.var_[k]).length;
    return s!==f.sayi?"toplam "+s+"/"+f.sayi:!fark?"zaten uygun":f.liste[1]>23||f.liste[2]>19||f.var_[1]>23||f.var_[2]>19?"yer":f.var_[0]===2&&f.var_[1]>3?"iki yüzlüğün yanına sığmaz":f.sayi>1000?"sınır":null},uret(r){
  // tek kalıp dört turda tutmaz: (1) iki yüzlükten biri + bir onluk açılır (2) yüzlük kapalı kalır, yalnız bir onluk (3) iki yüzlük + bir onluk (4) iple yalnız bir yüzlük bağlanır
  const t1=ri(r,1,3),b1=ri(r,2,7);let t3=ri(r,1,3),b3=ri(r,2,7);if(t3===t1)t3=t3%3+1;if(b3===b1)b3=b3===7?2:b3+1;
  return[
    blTur([2,t1,b1],[1,9+t1,10+b1],{q:"Yengeç usta "+ist([1,9+t1,10+b1])+" istiyor. Paketleri aç, bu parçaları oluştur.",hint:"1 yüzlükte 10 onluk, 1 onlukta 10 birlik var."}),
    blTur([1,9+t1,b1],[1,8+t1,10+b1],{q:"Usta 10 birliği aldı. Şimdi "+ist([1,8+t1,10+b1])+" istiyor. Doğru paketi aç.",hint:"1 onluk pakette 10 birlik var."}),
    blTur([2,t3,b3],[0,19+t3,10+b3],{q:"Usta bu kez "+ist([0,19+t3,10+b3])+" istiyor, hiç yüzlük istemiyor. Hangi paketleri açmalısın?",hint:"İki yüzlük de açılırsa kaç onluk olur?"}),
    blTur([0,19+t3,10+b3],[1,9+t3,10+b3],{soz:"İpe dokun, on tanesi bağlansın.",q:"Şimdi "+ist([1,9+t3,10+b3])+" gerekiyor. Onlukları iple bağla, listedeki parçaları oluştur.",hint:"Listede kaç yüzlük yazıyor? O kadar bağla."}),
    blTur([1,2,3],[0,12,3],{q:"Paketleri aç, blokların listeye uysun.",hint:"1 yüzlük 10 onluk eder."})]}};
GOREV.blok="Blok paketlerini aç ya da bağla, ustanın listesini tuttur";
// aynı söz art arda gelmesin: tura göre ayrı yönerge ve bitiş sözü (boş olan eskisi gibi kalır)
const TUR_SOZ={"blok": {"soz": ["", "Hangi paket açılacak?", "Açılacak paketlere dokun.", ""]}};
Object.keys(TUR_SOZ).forEach(id=>{const u=OYUN[id].uret;OYUN[id].uret=function(){const F=u.apply(this,arguments);F.slice(0,4).forEach((f,i)=>{for(const k in TUR_SOZ[id])if(TUR_SOZ[id][k][i])f[k]=TUR_SOZ[id][k][i]});return F}});
/*blok]*/

/*[labirent*/
// =====================================================================================
// 5) MERCAN LABİRENTİ (labirent, 22 Ocak): konu aynı (çevre uzunluğu). Kapıdaki sayıyı seçme ve ok tuşları kalktı.
//    - mercan bahçeleri arasındaki yollar bir ızgara; her çizgi 1 adım. Çocuk kaplumbağanın ipini parmağıyla bahçenin çevresinde dolaştırır
//    - ipin boyu bellidir (üstte adım adım görünür); hangi bahçenin çevresi ipe denk, çocuk kenarları toplayarak bulur
//    - bahçe büyükse ip yetmez, iki ucu birleşmez; küçükse ip artar, ucu açıkta kalır; denkse ip yeşile döner, kenarlar yazılır: 3 + 2 + 3 + 2 = 10
//    - turlar bağlı (sarılan bahçe sarılı kalır): kısa ip → uzun ip → aynı uzunlukta ip, başka şekil → girintili bahçeler
// =====================================================================================
const LB_RENK=["turuncu","mor","sari","pembe"];
const kKey=(a_,b_)=>{const [p,q]=a_[0]<b_[0]||(a_[0]===b_[0]&&a_[1]<b_[1])?[a_,b_]:[b_,a_];return p[0]+","+p[1]+(p[1]===q[1]?"h":"v")};
function lbSinir(c){const E={};c.forEach(([i,j])=>{[[[i,j],[i+1,j]],[[i,j+1],[i+1,j+1]],[[i,j],[i,j+1]],[[i+1,j],[i+1,j+1]]].forEach(([p,q])=>{const k=kKey(p,q);E[k]=E[k]?0:[p,q]})});return Object.keys(E).filter(k=>E[k]).reduce((o,k)=>(o[k]=E[k],o),{})}
// sınırı sırayla dolaş: köşe noktaları ve kenar uzunlukları
function lbTur(c){const E=lbSinir(c),kom={};Object.values(E).forEach(([p,q])=>{(kom[p]=kom[p]||[]).push(q);(kom[q]=kom[q]||[]).push(p)});const bas=Object.keys(kom).map(k=>k.split(",").map(Number)).sort((u,v)=>u[1]-v[1]||u[0]-v[0])[0];const yol=[bas];let on=null,su=bas;for(let g=0;g<200;g++){const ad=kom[su].filter(z=>!on||String(z)!==String(on));const n=on?ad[0]:ad.find(z=>z[1]===su[1])||ad[0];on=su;su=n;yol.push(n);if(String(n)===String(bas))break}
  const ken=[];let yon=null;for(let i=1;i<yol.length;i++){const y=yol[i][0]-yol[i-1][0]?"h":"v";if(y===yon)ken[ken.length-1].n++;else ken.push({n:1,p:yol[i-1]});ken[ken.length-1].q=yol[i];yon=y}return{yol,ken}}
const LBT={W:380,H:372,cs:34,X0:20,Y0:57,NI:10,NJ:7,
  bg(x,W,H,t){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#8fd3da");g.addColorStop(1,"#a9d9c4");x.fillStyle=g;x.fillRect(0,0,W,H-1);x.save();x.strokeStyle="rgba(255,255,255,.22)";x.lineWidth=5;for(let i=0;i<9;i++){const y=(i*44+t*.12)%400-10;x.beginPath();x.moveTo(0,y);for(let k=0;k<=6;k++)x.quadraticCurveTo(k*64+32,y+(k%2?14:-14)+Math.sin(t/50+i+k)*4,k*64+64,y);x.stroke()}x.restore()},
  P(n){return{x:this.X0+n[0]*this.cs,y:this.Y0+n[1]*this.cs}},
  yakin(p,r){const i=Math.round((p.x-this.X0)/this.cs),j=Math.round((p.y-this.Y0)/this.cs);if(i<0||j<0||i>this.NI||j>this.NJ)return null;const q=this.P([i,j]);return Math.hypot(q.x-p.x,q.y-p.y)<=(r||17)?[i,j]:null},
  hazirla(f){if(f._h)return f._h;const sahip={};f.bah.forEach((b,k)=>b.c.forEach(z=>{sahip[z]=k}));const ic=new Set();f.bah.forEach(b=>{const s=new Set(b.c.map(String));b.c.forEach(([i,j])=>{if(s.has((i+1)+","+j))ic.add(kKey([i+1,j],[i+1,j+1]));if(s.has(i+","+(j+1)))ic.add(kKey([i,j+1],[i+1,j+1]))})});
    return f._h={ic,B:f.bah.map(b=>{const t=lbTur(b.c),E=Object.keys(lbSinir(b.c)).sort().join(" ");return{t,E,n:t.yol.length-1}})}},
  // kaplumbağanın bekleme yeri: bahçelerin arasındaki orta kare (4. sütun, 3. satır hiçbir turda dolu değildir)
  bek(){return{x:this.X0+4.5*this.cs,y:this.Y0+3.5*this.cs+5}},
  init(f,S,A){A.c.noTheme=true;delete f._h;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.yol=[];S.ciz=false;S.fl=1;S.mes=0;S.kp=null;
    A.btn("↩ Sil",()=>{if(S.locked||S.an)return;S.yol=[];S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(S.yol.length<2){soyle(S,"Önce bir mercanlığın köşesine dokun, çevresini çiz.");return}if(!this.kapali(S)){soyle(S,"Çizgi başa dönmedi. Çevreyi dolaş, başa dön.");return}
      const H=this.hazirla(f),E=S.yol.slice(1).map((n,i)=>kKey(S.yol[i],n)).sort().join(" "),b=H.B.findIndex(q=>q.E===E);
      if(b>=0&&f.bah[b].sarili){soyle(S,"Bu mercanlık zaten sarılı. Başka birini seç.");return}
      S.msg=null;S.ciz=false;S.an={t0:S.t,b,L:S.yol.length-1,n:Math.min(S.yol.length-1,f.ip),bitti:false}},"")},
  kapali(S){return S.yol.length>4&&String(S.yol[0])===String(S.yol[S.yol.length-1])},
  // çizgi uzar: ip sınırı YOK (ipin yetip yetmediği ancak Tamam'da, kaplumbağa ipi açınca görülür)
  uzat(n,S,f){const son=S.yol[S.yol.length-1];if(!son||String(son)===String(n))return true;const di=n[0]-son[0],dj=n[1]-son[1];if(di&&dj)return false;const ad=Math.abs(di+dj);if(ad>5)return false;
    for(let k=1;k<=ad;k++){const m=[son[0]+Math.sign(di)*k,son[1]+Math.sign(dj)*k],sn=S.yol[S.yol.length-1],on=S.yol[S.yol.length-2];
      if(on&&String(on)===String(m)){S.yol.pop();S.mes=0;continue}
      if(this.kapali(S)||S.yol.length>60)return false;if(this.hazirla(f).ic.has(kKey(sn,m))){S.mes++;if(S.mes===1)soyle(S,"Çizgi mercanların üstünden geçemez.");return false}
      const ix=S.yol.findIndex(z=>String(z)===String(m));if(ix>0)return false;S.yol.push(m);S.msg=null;ses("pop")}return true},
  down(p,S,A){if(S.locked||S.an)return;const f=S.f,n=this.yakin(p,22);if(!n){soyle(S,"Çizgilerin birleştiği noktadan başla.");return}mesajSil();S.ciz=true;
    if(S.yol.length){const ix=S.yol.findIndex(z=>String(z)===String(n));if(ix===0&&this.kapali(S)){return}if(ix>0){S.yol=S.yol.slice(0,ix+1);return}if(ix===0){if(S.yol.length>3&&this.uzat(n,S,f))return;S.yol=[n];return}if(!this.kapali(S)&&this.uzat(n,S,f))return}
    S.yol=[n];S.msg=null;ses("pop")},
  move(p,S,A){if(!S.ciz||S.locked||S.an||!S.yol.length)return;const n=this.yakin(p,17);if(n)this.uzat(n,S,S.f)},
  up(p,S){S.ciz=false},
  // halat: P piksel noktaları
  halat(x,P,col,kal,kir){if(P.length<2)return;x.save();x.lineJoin="round";x.lineCap="round";const yol=()=>{x.beginPath();P.forEach((q,i)=>i?x.lineTo(q.x,q.y):x.moveTo(q.x,q.y))};yol();x.strokeStyle="rgba(40,30,10,.55)";x.lineWidth=kal+3;x.stroke();yol();x.strokeStyle=col;x.lineWidth=kal;x.stroke();yol();x.strokeStyle=kir||"rgba(120,70,10,.55)";x.lineWidth=kal*.42;x.setLineDash([3,6]);x.lineCap="butt";x.stroke();x.restore()},
  kangal(x,cx,cy,col){x.save();x.lineWidth=3.2;[[0,0,9,5],[2,-4,8,4.4],[-1,-8,7,3.8]].forEach(q=>{x.strokeStyle="rgba(40,30,10,.55)";x.lineWidth=5;x.beginPath();x.ellipse(cx+q[0],cy+q[1],q[2],q[3],0,0,PI2);x.stroke();x.strokeStyle=col;x.lineWidth=3;x.stroke()});x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,cs=this.cs,ok=S.locked&&S.okT!=null,an=S.an,h=this.hazirla(f),a=azHareket()?.3:1,z=ok?S.t-S.okT:0,bk=this.bek();
    // yollar: her çizgi 1 adım
    x.save();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=2;x.setLineDash([2,5]);for(let j=0;j<=this.NJ;j++){x.beginPath();x.moveTo(this.X0,this.Y0+j*cs);x.lineTo(this.X0+this.NI*cs,this.Y0+j*cs);x.stroke()}for(let i=0;i<=this.NI;i++){x.beginPath();x.moveTo(this.X0+i*cs,this.Y0);x.lineTo(this.X0+i*cs,this.Y0+this.NJ*cs);x.stroke()}x.restore();
    x.fillStyle="rgba(255,255,255,.9)";for(let j=0;j<=this.NJ;j++)for(let i=0;i<=this.NI;i++){x.beginPath();x.arc(this.X0+i*cs,this.Y0+j*cs,2.6,0,PI2);x.fill()}
    // mercan bahçeleri
    f.bah.forEach((b,k)=>{const u=b.yeni?yum((S.t-S.t0)/40):1;x.save();x.globalAlpha=u;const hs=new Set(b.c.map(String)),kutu=(d,col)=>{x.fillStyle=col;b.c.forEach(([i,j])=>{const q=this.P([i,j]),sg=hs.has((i+1)+","+j),al=hs.has(i+","+(j+1)),cp=hs.has((i+1)+","+(j+1));x.fillRect(q.x+d,q.y+d,cs-2*d,cs-2*d);if(sg)x.fillRect(q.x+cs-d-.5,q.y+d,2*d+1,cs-2*d);if(al)x.fillRect(q.x+d,q.y+cs-d-.5,cs-2*d,2*d+1);if(sg&&al&&cp)x.fillRect(q.x+cs-d-.5,q.y+cs-d-.5,2*d+1,2*d+1)})};
      kutu(3,"#2d8f88");kutu(5.5,"#e9cf96");b.c.forEach(([i,j],n)=>{const q=this.P([i,j]);sprG(x,"hr_coral",q.x+cs/2,q.y+cs-5,27,{renk:LB_RENK[b.renk%4]==="turuncu"?undefined:LB_RENK[b.renk%4],rot:Math.sin(S.t/30+i*1.3+j)*(ok&&an&&an.b===k?.14:.05)*a})});x.restore();
      if(b.sarili){this.halat(x,h.B[k].t.yol.map(n=>this.P(n)),"#43c98f",6,"rgba(10,90,60,.5)");const q=this.P(h.B[k].t.yol[0]);spr(x,"e_1f6a9",q.x+7,q.y-9,20)}});
    // çocuğun çizgisi: kesikli beyaz iz (plan). İp ancak Tamam'da açılır
    const PY=S.yol.map(n=>this.P(n));
    if(PY.length){x.save();x.lineJoin="round";x.lineCap="round";const yol=()=>{x.beginPath();PY.forEach((q,i)=>i?x.lineTo(q.x,q.y):x.moveTo(q.x,q.y))};if(PY.length>1){yol();x.strokeStyle="rgba(20,50,60,.6)";x.lineWidth=7;x.stroke();yol();x.strokeStyle="#fff";x.lineWidth=4;x.setLineDash([7,6]);x.stroke()}x.setLineDash([]);x.fillStyle="#fff";x.strokeStyle="#1f5a66";x.lineWidth=2;x.beginPath();x.arc(PY[0].x,PY[0].y,6.5,0,PI2);x.fill();x.stroke();x.restore()}
    // Tamam: kaplumbağa çizginin başına yürür, ipi adım adım açar
    let hed={x:bk.x,y:bk.y},kang=!an,sars=0;
    if(an){const t=S.t-an.t0,n=an.n,T1=24+n*7,u=clamp((t-24)/7,0,n),k=Math.floor(u),fr=u-k,R=PY.slice(0,k+1);if(k<n&&fr>0&&PY[k+1])R.push({x:PY[k].x+(PY[k+1].x-PY[k].x)*fr,y:PY[k].y+(PY[k+1].y-PY[k].y)*fr});
      const tam=an.b>=0&&an.L===f.ip,neden=tam?null:an.b<0&&an.L<=f.ip?"kenar":an.L>f.ip?"yetmedi":"artti",son=t>T1;
      if(t<24){const v=yum(t/24);hed={x:bk.x+(PY[0].x-bk.x)*v,y:bk.y+(PY[0].y-bk.y)*v};if(PY[0].x!==bk.x)S.fl=PY[0].x>bk.x?1:-1}
      else{const q=R[R.length-1];hed={x:q.x,y:q.y};if(R.length>1){const o=R[R.length-2];if(q.x!==o.x)S.fl=q.x>o.x?1:-1}}
      this.halat(x,R,ok?"#43c98f":son&&neden?"#ff9a3c":"#ffd43b",8,ok?"rgba(10,90,60,.5)":null);
      if(son&&neden==="yetmedi"){sars=Math.sin(S.t*1.3)*2.5;x.save();x.setLineDash([5,6]);x.lineDashOffset=-S.t/3;x.strokeStyle="#e8590c";x.lineWidth=3.5;x.lineJoin="round";x.beginPath();PY.slice(n).forEach((q,i)=>i?x.lineTo(q.x,q.y):x.moveTo(q.x,q.y));x.stroke();x.restore()}
      if(son&&neden==="artti")this.kangal(x,hed.x+(S.fl>0?-16:16),hed.y+10+Math.sin(S.t/5)*1.5,"#ff9a3c");
      if(!an.bitti&&tam&&t>T1+8){an.bitti=true;S.okT=S.t;S.lastOk=S.t;A.done()}
      // yanlış: sonuç kısa süre görünür, sonra ip toplanır, çizgi silinir (kilit süresince sayılacak bir şey kalmaz)
      if(!an.bitti&&!tam&&t>T1+110){soyle(S,neden==="yetmedi"?"İpin uçları birleşmedi. Çevresi daha kısa olan mercanlık hangisi?":neden==="artti"?"İpin ucu arttı. Çevresi daha uzun olan mercanlık hangisi?":"Hangi köşeden başlarsan kenardan dolaşıp başa dönersin?");S.an=null;S.yol=[];A.fail()}}
    // kaplumbağa (baştan beri sahnede) ve ipi
    S.kp=S.kp||{x:hed.x,y:hed.y};if(S.an)S.kp={x:hed.x,y:hed.y};else{S.kp.x+=(hed.x-S.kp.x)*.12;S.kp.y+=(hed.y-S.kp.y)*.12}
    if(!ok||z<60){const dy=ok?-Math.abs(Math.sin(z/7))*6*a:Math.sin(S.t/14)*1.8*a;if(kang)this.kangal(x,S.kp.x-20,S.kp.y+8,"#ffd43b");spr(x,"hr_turtle",S.kp.x+sars+(S.an?0:Math.sin(S.t/37)*3*a),S.kp.y-6+dy,32,{flip:S.fl>0,yon:"w"})}
    // başarı: kenar uzunlukları ve bahçeye gelen balıklar
    if(ok&&an&&an.b>=0){const B=h.B[an.b].t,C=f.bah[an.b].c;[0,1].forEach(i=>{if(z<=20)return;const u=yum((z-20-i*10)/50),c=this.P(i?C[C.length-1]:C[0]),sg=i===0,b0=sg?-20:W+20;spr(x,"hr_fish",b0+(c.x+cs/2-b0)*u+Math.sin(z/16+i*3)*4,c.y+cs/2+Math.cos(z/14+i)*3,27,{renk:i?"mavi":"sari",flip:sg,yon:"w"})});
      B.ken.forEach((e,i)=>{if(z<8+i*7)return;const p=this.P(e.p),q=this.P(e.q),cx=(p.x+q.x)/2,cy=(p.y+q.y)/2;x.save();x.fillStyle="#1f7a55";x.beginPath();x.arc(cx,cy,10.5,0,PI2);x.fill();x.restore();yaz(x,e.n,cx,cy+1,14,"#fff","900")})}
    // üstte ipin boyu: her parça 1 adım (sabit; çizerken azalmaz)
    {const n=f.ip,w=Math.min(18.5,284/n),X=80;kart(x,{x:6,y:6,w:W-12,h:32},"",12,{bg:ok?"#e6fff3":"rgba(255,255,255,.93)",line:ok?"#1f7a55":"#d6a94a",lw:ok?3:2});if(ok)yaz(x,f.ozet,W/2,23,f.ozet.length>26?18:22,"#1f7a55","900");else{yaz(x,n+" adım",43,22,14,"#7a4a00","900");for(let i=0;i<n;i++){const cx=X+i*w;x.save();x.strokeStyle="rgba(40,30,10,.5)";x.lineWidth=9;x.lineCap="round";x.beginPath();x.moveTo(cx+4,21);x.lineTo(cx+w-5,21);x.stroke();x.strokeStyle="#ffd43b";x.lineWidth=6;x.stroke();x.restore()}}}
    kabarcikCiz(x,S);kum(x,W,322,H-322);
    serit0(x,W,H,{ow:52,h:50,soz:sozSec(S,ok,"İp tam yetti, mercanlık korundu!",S.an&&!S.an.bitti?"Kaplumbağa ipi açıyor…":!S.yol.length?"Bir köşeye dokun, çevreyi parmağınla çiz.":"Çevreyi dolaş, başa dön."),mood:ok?"wow":"happy",hop:z})}};
// ekrandaki ad: sahnede labirent yok, mercan bahçeleri var (ana oturum kararı 25.12). Kimlik ve gün sırası değişmez
if(typeof setFor==="function"){const _sfL=setFor;setFor=function(m,g){const L=_sfL.apply(this,arguments);try{if(+m===1&&+g===3&&Array.isArray(L)&&!Z.kapali.labirent)L.forEach(q=>{if(q&&q.id==="labirent")q.name="Mercanlıklar"})}catch(e){}return L}}
function lbSekil(ad){const d=(w,h,cik)=>{const L=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!(cik||[]).some(q=>q[0]===i&&q[1]===j))L.push([i,j]);return{c:L,w,h}};const m=/^(\d)x(\d)$/.exec(ad);if(m)return d(+m[1],+m[2]);
  return{L:d(4,3,[[2,0],[3,0]]),J:d(4,3,[[0,2],[1,2]]),U:d(5,2,[[2,0]]),N:d(5,2,[[2,1]]),arti:d(3,3,[[0,0],[2,0],[0,2],[2,2]])}[ad]}
const LB_YER=[[0,0,4],[5,0,5],[0,4,4],[5,4,5]]; // dört köşe: başlangıç sütunu, satırı, en
function lbBahce(ad,yer,renk,o){const s=lbSekil(ad),Y=LB_YER[yer],dx=Y[2]-s.w,dy=3-s.h,kx=o&&o.kx!=null?Math.min(dx,o.kx):0,ky=o&&o.ky!=null?Math.min(dy,o.ky):0;return Object.assign({c:s.c.map(z=>[z[0]+Y[0]+kx,z[1]+Y[1]+ky]),renk},o&&o.ek)}
function lbTurYap(bah,ip,o){const c=bah.map(b=>Object.keys(lbSinir(b.c)).length),hed=c.findIndex((n,i)=>n===ip&&!bah[i].sarili),ken=lbTur(bah[hed].c).ken.map(e=>e.n);return Object.assign({bah,ip,hed,cevre:c,a:"ip-"+ip+"-"+bah.map(b=>b.c.map(z=>z.join("")).join("")).join("/"),ansTxt:"bu mercanlığın çevresi "+ip+" adım",ozet:ken.join(" + ")+" = "+ip,t:"Çevre",celebMs:3800},o)}
OYUN.labirent={sinif:3,spec:F=>Object.assign({},LBT),denet(f){const u=f.cevre.filter((n,i)=>n===f.ip&&!f.bah[i].sarili).length;if(u!==1)return"çözüm "+u;const T={};let c=null;f.bah.forEach((b,k)=>b.c.forEach(([i,j])=>{if(i<0||j<0||i>9||j>6)c="taşma";for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){const v=T[(i+di)+","+(j+dj)];if(v!=null&&v!==k&&(di===0||dj===0))c="bahçeler bitişik"}T[i+","+j]=k}));return c||(f.bah.filter(b=>!b.sarili).length!==3?"aday sayısı":null)},uret(r){
  const sol=karis(r,[0,2]),sag=karis(r,[1,3]),kx=()=>ri(r,0,1),R=karis(r,[0,1,2,3]);
  const s1=sec(r,["3x2","4x1"]),s2="4x3",y2=sol[0],kucuk="2x2",orta=sec(r,["4x2","5x1","3x3"]);
  const bA=lbBahce(s1,sag[0],R[0],{kx:kx(),ky:kx()}),bB=lbBahce(kucuk,sol[1],R[1],{kx:ri(r,0,2),ky:kx()}),bC=lbBahce(s2,y2,R[2]),bD=lbBahce(orta,sag[1],R[3],{kx:0,ky:kx(),ek:{yeni:1}});
  const sar=b=>Object.assign({},b,{sarili:1,yeni:0});
  const bE=lbBahce("5x2",sag[0],R[0],{ky:kx()}),bF=lbBahce("5x3",sag[1],R[3]),bG=lbBahce(sec(r,["3x3","4x2"]),sol[1],R[1],{kx:0,ky:0});
  const bH=lbBahce(sec(r,["U","N"]),sag[1],R[3],{ky:kx()}),bI=lbBahce("arti",sol[1],R[1],{kx:kx()}),bJ=lbBahce(sec(r,["L","J"]),sol[0],R[2]);
  return[
    lbTurYap([bA,bB,bC],10,{q:"Kaplumbağanın 10 adımlık ipi var. İp hangi mercanlığın çevresini tam sarar? Çevresini parmağınla çiz.",hint:"Mercanlığın dört kenarını say ve topla. Hangisi 10 ediyor?"}),
    lbTurYap([sar(bA),bB,bC,bD],14,{q:"Yeni ip 14 adım. Bu ip hangi mercanlığı tam sarar? Bir köşesinden başla, çevresini çiz.",hint:"Karşılıklı kenarlar eşittir. İki komşu kenarı topla, iki kez al."}),
    lbTurYap([sar(bC),bE,bG,bF],14,{q:"Bir ip daha: yine 14 adım. Şekli farklı ama çevresi 14 olan mercanlığı bul, çevresini çiz.",hint:"Sarılı mercanlık 4 ve 3 adımlık. Toplamı yine 7 olan başka iki kenar ara."}),
    lbTurYap([bI,sar(bE),bJ,bH],16,{q:"Yeni mercanlıklar girintili. 16 adımlık ip hangisinin çevresini tam dolaşır? Adımları say.",hint:"Girintinin içindeki adımları da say."}),
    lbTurYap([lbBahce("3x3",0,0),lbBahce("5x3",1,1),lbBahce("2x2",2,2)],12,{q:"12 adımlık ip hangi mercanlığı tam sarar?",hint:"Kenarları topla."})]}};
GOREV.labirent="İpin boyuna uyan mercanlığı bul, çevresini çiz";
/*labirent]*/

/*[denizalti*/
// =====================================================================================
// 6) DENİZALTI ROTASI (denizalti, 26 Ocak): konu aynı (yüzlerle ve onlarla zihinden toplama, çıkarma).
//    - kartlar hazır (+100, +100, +10 …); çocuk SIRASINI kurar. Denizaltı her karttan sonra uçurumda durur; o derinlikte kaya varsa çarpar
//    - bu yüzden her durağın derinliği zihinden bulunur (150 + 100 = 250: kaya var; önce + 10 → 160 …)
//    - Tamam'da denizaltı kart kart iner: 100 büyük, 10 küçük adım (gerçek oran), her durakta derinlik yazar; kayaya denk gelirse sarsılıp kalır
//    - turlar bağlı, denizaltı kaldığı derinlikten sürer: anahtar → mücevher → sandık (− 10 kartı yukarı çıkarır) → sandığı çapaya çıkar (çıkarma)
// =====================================================================================
// altın hazine sandığı (kütüphanede sandık yok): kubbeli kapak, kilit, köşebent
function sandik(x,cx,gy,w,acik){const h=w*.42,hk=w*.34,L=cx-w/2,y=gy-h;x.save();x.lineJoin="round";if(acik){x.fillStyle="#6b3a14";x.strokeStyle="#4a2508";x.lineWidth=1.5;x.beginPath();x.moveTo(L,y-hk*.2);x.lineTo(L+w*.06,y-hk*1.25);x.quadraticCurveTo(cx,y-hk*1.75,L+w*.94,y-hk*1.25);x.lineTo(L+w,y-hk*.2);x.closePath();x.fill();x.stroke();const g=x.createRadialGradient(cx,y,2,cx,y,w*.7);g.addColorStop(0,"rgba(255,236,140,.95)");g.addColorStop(1,"rgba(255,220,90,0)");x.fillStyle=g;x.beginPath();x.arc(cx,y-2,w*.7,0,PI2);x.fill();x.fillStyle="#ffd43b";for(let i=0;i<5;i++){x.beginPath();x.arc(L+w*(.18+i*.16),y-2-(i%2)*3,w*.095,0,PI2);x.fill()}}
  else{const g=x.createLinearGradient(0,y-hk,0,y);g.addColorStop(0,"#a8652a");g.addColorStop(1,"#7a4316");x.fillStyle=g;x.strokeStyle="#4a2508";x.lineWidth=1.5;x.beginPath();x.moveTo(L,y);x.lineTo(L,y-hk*.35);x.quadraticCurveTo(L+w*.04,y-hk,L+w*.24,y-hk);x.lineTo(L+w*.76,y-hk);x.quadraticCurveTo(L+w*.96,y-hk,L+w,y-hk*.35);x.lineTo(L+w,y);x.closePath();x.fill();x.stroke()}
  const g2=x.createLinearGradient(0,y,0,gy);g2.addColorStop(0,"#8f5120");g2.addColorStop(1,"#6b3a14");x.fillStyle=g2;x.strokeStyle="#4a2508";x.beginPath();x.roundRect(L,y,w,h,3);x.fill();x.stroke();x.fillStyle="#f6c445";[[L,y,w*.12,h],[L+w*.88,y,w*.12,h]].forEach(q=>x.fillRect(q[0],q[1],q[2],q[3]));x.fillRect(L,y,w,h*.16);if(!acik){x.fillRect(L,y-hk*.5,w*.12,hk*.5);x.fillRect(L+w*.88,y-hk*.5,w*.12,hk*.5)}
  x.fillStyle="#ffe27a";x.beginPath();x.roundRect(cx-w*.1,y-h*.08,w*.2,h*.5,2);x.fill();x.strokeStyle="#7a5a10";x.lineWidth=1;x.stroke();x.fillStyle="#4a2508";x.beginPath();x.arc(cx,y+h*.14,w*.03,0,PI2);x.fill();x.restore()}
// sarı denizaltı (kütüphanede yok): burnu sola bakar
function denizalti(x,cx,cy,s,rot,t,yuk){x.save();x.translate(cx,cy);x.rotate(rot||0);x.scale(s/60,s/60);x.lineJoin="round";x.strokeStyle="#8a5200";x.lineWidth=2;
  x.fillStyle="#e09a12";x.beginPath();x.moveTo(24,-5);x.lineTo(34,-13);x.lineTo(34,13);x.lineTo(24,5);x.closePath();x.fill();x.stroke();x.save();x.translate(36,0);x.scale(1,Math.cos(t/3)*.9+.1);x.fillStyle="#c9d3df";x.beginPath();x.ellipse(0,0,3,12,0,0,PI2);x.fill();x.stroke();x.restore();
  x.fillStyle="#f2b21e";x.beginPath();x.roundRect(-10,-24,20,14,4);x.fill();x.stroke();x.strokeStyle="#5f6b7a";x.lineWidth=3;x.beginPath();x.moveTo(2,-24);x.lineTo(2,-33);x.lineTo(-6,-33);x.stroke();x.strokeStyle="#8a5200";x.lineWidth=2;
  const g=x.createLinearGradient(0,-15,0,15);g.addColorStop(0,"#ffe27a");g.addColorStop(.55,"#ffc72e");g.addColorStop(1,"#e79a10");x.fillStyle=g;x.beginPath();x.ellipse(0,0,29,15,0,0,PI2);x.fill();x.stroke();
  [-15,0,15].forEach(q=>{x.fillStyle="#2b6ea8";x.beginPath();x.arc(q,-1,5.2,0,PI2);x.fill();x.strokeStyle="#fff3c4";x.lineWidth=1.8;x.stroke();x.fillStyle="rgba(255,255,255,.75)";x.beginPath();x.arc(q-1.6,-2.8,1.5,0,PI2);x.fill()});x.restore();if(yuk)sandik(x,cx+2,cy-s*.2,24)}
const kartYaz=v=>(v>0?"+":"−")+Math.abs(v);
const DN={W:380,H:372,bg:denizBg,k:.8,SX:172,
  y(f,d){return(f.kart_[0]<0&&f.son<f.bas?46+(d-f.son)*this.k:46+(d-f.bas)*this.k)},
  yuva(f,i){const n=f.kart_.length,h=n>4?38:42,g=n>4?9:12,y0=34;return{x:216,y:y0+i*(h+g),w:70,h}},
  havuz(f,i){const b=this.yuva(f,i);return{x:300,y:b.y,w:70,h:b.h}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.sl=Array(f.kart_.length).fill(null);S.d=f.bas;S.dok=false;S.duraklar=[];
    A.btn("↩ Boşalt",()=>{if(S.locked||(S.an&&!S.an.bitti))return;S.sl=S.sl.map(()=>null);S.an=null;S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.sl.some(z=>z==null)){soyle(S,"Önce bütün kartları sıraya koy.");return}S.msg=null;S.an={t0:S.t,bitti:false,plan:this.plan(f,S.sl)}},"")},
  // adımlar: her kart için süre, durak derinliği, çarpma
  plan(f,sl){let d=f.bas,t=8;const L=[];for(const ci of sl){const v=f.kart_[ci],sur=Math.abs(v)>=100?44:22,n=d+v,kaya=f.kaya.includes(n);L.push({t,sur,d0:d,d1:n,v,kaya});t+=sur+18;d=n;if(kaya)break}return{L,son:t}},
  down(p,S,A){const f=S.f;if(S.locked||(S.an&&!S.an.bitti))return;const n=f.kart_.length;
    for(let i=0;i<n;i++)if(S.sl[i]!=null&&hit(p,this.yuva(f,i),4)){S.sl[i]=null;S.an=null;S.msg=null;ses("pop");return}
    for(let i=0;i<n;i++)if(!S.sl.includes(i)&&hit(p,this.havuz(f,i),4)){const k=S.sl.indexOf(null);S.sl[k]=i;S.an=null;S.msg=null;mesajSil();ses("pop");return}
    soyle(S,S.sl.some(z=>z==null)?"Sağdaki karta dokun, sıraya girsin.":"Karta dokunursan geri çıkar.")},
  kartCiz(x,b,v,o){o=o||{};const eksi=v<0,buyuk=Math.abs(v)>=100,w=buyuk?b.w:b.w-14,bx=b.x+(b.w-w)/2;x.save();if(o.al!=null)x.globalAlpha=o.al;x.fillStyle="rgba(0,0,0,.28)";x.beginPath();x.roundRect(bx+1,b.y+3,w,b.h,9);x.fill();const g=x.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,eksi?"#ffd9a8":"#cfe9ff");g.addColorStop(1,eksi?"#ffb35c":"#8fcaf7");x.fillStyle=g;x.beginPath();x.roundRect(bx,b.y,w,b.h,9);x.fill();x.strokeStyle=o.line||(eksi?"#b8620a":"#1f6fb5");x.lineWidth=o.line?4:2.2;x.stroke();
    x.fillStyle=eksi?"#8a4300":"#12487d";const ax=bx+w-11,ay=b.y+b.h/2,s=eksi?-1:1;x.beginPath();x.moveTo(ax-5.5,ay-4*s);x.lineTo(ax+5.5,ay-4*s);x.lineTo(ax,ay+5*s);x.closePath();x.fill();x.restore();x.save();if(o.al!=null)x.globalAlpha=o.al;yaz(x,kartYaz(v),bx+(w-14)/2+1,b.y+b.h/2+1,buyuk?19:17,eksi?"#8a4300":"#12487d","900");x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,an=S.an,a=azHareket()?.35:1,n=f.kart_.length,yuk=f.yuk;
    // derinlik arttıkça su koyulaşır
    {const kr=clamp((Math.max(f.bas,f.son)-150)/850,0,1);x.save();const g=x.createLinearGradient(0,0,0,318);g.addColorStop(0,"rgba(8,30,66,"+(.12+kr*.42)+")");g.addColorStop(1,"rgba(4,16,44,"+(.4+kr*.45)+")");x.fillStyle=g;x.fillRect(0,0,W,319);x.restore()}
    const D=d=>this.y(f,d);
    // uçurum ve derinlik cetveli
    x.save();const g=x.createLinearGradient(0,0,74,0);g.addColorStop(0,"#6d5a48");g.addColorStop(1,"#a08868");x.fillStyle=g;x.beginPath();x.moveTo(0,0);for(let y=0;y<=320;y+=16)x.lineTo(70+Math.sin(y*.31)*2.5+Math.sin(y*.13)*2,y);x.lineTo(0,320);x.closePath();x.fill();x.strokeStyle="rgba(50,36,24,.7)";x.lineWidth=2;x.stroke();x.strokeStyle="rgba(50,36,24,.25)";x.lineWidth=2;for(let i=0;i<7;i++){x.beginPath();x.moveTo(4+i%3*10,20+i*44);x.lineTo(26+i%3*9,30+i*44);x.stroke()}x.restore();
    x.save();x.strokeStyle="#fff6dc";const lo=Math.floor((D(0)>0?0:-D(0)/this.k)/10)*10;for(let d=lo;D(d)<316;d+=10){const y=D(d);if(y<4||d<0)continue;const yuz=d%100===0;x.globalAlpha=yuz?1:.6;x.lineWidth=yuz?3:1.4;x.beginPath();x.moveTo(70,y);x.lineTo(yuz?54:63,y);x.stroke();if(yuz)yaz(x,d,30,y,15,"#fff6dc","900")}x.restore();
    // kayalar: derinlikleri üstünde yazar
    const vur=an&&an.vur;f.kaya.forEach(d=>{const y=D(d),s=vur===d&&S.t-an.vurT<30?Math.sin(S.t*1.7)*2.5:0;x.save();x.strokeStyle="#fff6dc";x.lineWidth=2;x.beginPath();x.moveTo(63,y);x.lineTo(72,y);x.stroke();x.restore();spr(x,"hr_rock",83+s,y,24,{yon:"w"});x.save();x.fillStyle=vur===d?"#e8590c":"rgba(40,32,28,.86)";x.beginPath();x.roundRect(97+s,y-8.5,36,17,7);x.fill();x.restore();yaz(x,d,115+s,y+1,14,"#fff","900")});
    // hedef: uçurumdaki rafta
    {const y=D(f.son);if(f.hedef==="capa"){x.save();x.strokeStyle="#b9c6d6";x.lineWidth=3;x.setLineDash([6,3]);x.beginPath();x.moveTo(84,0);x.lineTo(84,y-14);x.stroke();x.restore();spr(x,"e_2693",84,y,32)}
      else{x.save();x.fillStyle="#7c6650";x.beginPath();x.moveTo(66,y+10);x.lineTo(104,y+10);x.lineTo(98,y+17);x.lineTo(66,y+22);x.closePath();x.fill();x.fillStyle="#b89f7c";x.fillRect(66,y+8,39,4);x.restore();
        if(!(ok&&S.t-S.okT>16)){if(f.hedef==="sandik")sandik(x,85,y+9,32);else sprG(x,f.hedef==="anahtar"?"e_1f511":"e_1f48e",85,y+9,28)}}
      if(!ok)hap(x,f.son+" m",124,y+(f.hedef==="capa"?0:4),14,"#ffd43b","#5b3a00")}
    // denizaltının yolu
    let px=this.SX,py=D(S.d),rot=0,dd=S.d,et=-1,gez=false;
    if(an){const t=S.t-an.t0,L=an.plan.L;let i=L.findIndex(q=>t<q.t+q.sur+18);if(i<0)i=L.length-1;const q=L[i],u=clamp((t-q.t)/q.sur,0,1);et=i;gez=!an.bitti;const e=yum(q.kaya?Math.min(u,.93):u),y0=D(q.d0),y1=D(q.d1),acil=Math.min(70,Math.abs(y1-y0)*.75+8);px=this.SX+Math.sin(e*Math.PI)*acil*.28;py=y0+(y1-y0)*e;if(q.kaya)px-=(this.SX-160)*yum(clamp((u-.55)/.4,0,1));if(u>0&&u<1)rot=clamp((q.v>0?-1:1)*Math.cos(e*Math.PI*.5)*.4,-.4,.4);dd=Math.round((q.d0+(q.d1-q.d0)*e)/10)*10;
      // geçilen yol izi
      x.save();x.setLineDash([3,6]);x.strokeStyle="rgba(255,255,255,.6)";x.lineWidth=2.5;for(let j=0;j<=i;j++){const w=L[j],v0=D(w.d0),v1=D(w.d1),ac=Math.min(70,Math.abs(v1-v0)*.75+8)*.28,m=j<i?1:e;x.beginPath();for(let s=0;s<=20*m;s++){const c=s/20;const X=this.SX+Math.sin(c*Math.PI)*ac,Y=v0+(v1-v0)*c;s?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}x.restore();
      if(q.kaya&&u>=1&&!an.vur){an.vur=q.d1;an.vurT=S.t;ses("bad")}
      if(an.vur){const s=S.t-an.vurT;px=128+Math.max(0,10-s*.25)*Math.abs(Math.sin(s/2))+14*yum(s/20);py-=6*yum(s/20);rot=.18*Math.sin(s/9)*Math.max(.25,1-s/60);if(s<16){x.save();x.strokeStyle="#ffd43b";x.lineWidth=3;x.lineCap="round";for(let j=0;j<7;j++){const w=j*.9;x.beginPath();x.moveTo(98+Math.cos(w)*8,D(an.vur)+Math.sin(w)*8);x.lineTo(98+Math.cos(w)*(12+s*.8),D(an.vur)+Math.sin(w)*(12+s*.8));x.stroke()}x.restore()}
        // çarpma bir süre görünür; sonra kartlar havuza, denizaltı başa döner (kilit süresince sayılacak, okunacak bir şey kalmaz)
        if(s>80){soyle(S,"Denizaltı hangi derinlikte kayaya çarptı? Önce hangi kart gelirse orada durmaz?");S.an=null;S.sl=S.sl.map(()=>null);A.fail()}}
      else if(!an.bitti&&t>an.plan.son-8){an.bitti=true;S.d=f.son;S.okT=S.t;A.done()}
      if(gez&&S.t%9===0)S.kb.push({x:px+34,y:py,r:2+Math.random()*2.5,v:.7,t:S.t})}
    if(!an||an.bitti&&!ok&&S.t-an.vurT>99999)S.yv=py;
    if(!an){S.gx=S.gx==null?px:S.gx+(px-S.gx)*.15;S.gy=S.gy==null?py:S.gy+(py-S.gy)*.15;px=S.gx;py=S.gy}else{S.gx=px;S.gy=py}
    if(S.sonF!==f){S.sonF=f;S.gx=this.SX;S.gy=D(f.bas);px=S.gx;py=S.gy}
    const yz=an?0:Math.sin(S.t/20)*4*a;if(!an&&!ok&&S.t%11===0)S.kb.push({x:px+30+Math.random()*4,y:py-2,r:2.5+Math.random()*3,v:.8,t:S.t});const okz=ok?-Math.abs(Math.sin((S.t-S.okT)/8))*4*a:0;denizalti(x,px,py+yz+okz,52,rot,S.t*(gez?1.6:.5),yuk);
    if(!(an&&an.vur))hap(x,dd+" m",px,py+(py<205?28:-44),15,ok?"#1f7a55":"#fff",ok?"#fff":"#12487d");
    // kart panosu: solda sıra, sağda kartlar
    x.save();x.fillStyle="rgba(255,255,255,.16)";x.beginPath();x.roundRect(208,8,166,302,12);x.fill();x.restore();yaz(x,"sıra",251,21,13,"#fff","900");yaz(x,"kartlar",335,21,13,"#fff","900");
    for(let i=0;i<n;i++){const b=this.yuva(f,i),h=this.havuz(f,i),ci=S.sl[i];if(ci==null){x.save();x.setLineDash([5,4]);x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=2;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.stroke();x.restore();yaz(x,i+1,b.x+b.w/2,b.y+b.h/2+1,18,"rgba(255,255,255,.9)","900")}
      else{const kotu=an&&an.vur&&i===an.plan.L.length-1;this.kartCiz(x,b,f.kart_[ci],{line:kotu?"#ff7a1a":ok?"#2fbf83":an&&!an.bitti&&et===i?"#ffd43b":null})}
      if(i<n-1){x.save();x.fillStyle="rgba(255,255,255,.75)";const ay=b.y+b.h+1.5;x.beginPath();x.moveTo(b.x+29,ay);x.lineTo(b.x+41,ay);x.lineTo(b.x+35,ay+7);x.closePath();x.fill();x.restore()}
      if(!S.sl.includes(i))this.kartCiz(x,h,f.kart_[i]);else{x.save();x.strokeStyle="rgba(255,255,255,.28)";x.lineWidth=1.5;x.beginPath();x.roundRect(h.x+8,h.y+4,h.w-16,h.h-8,8);x.stroke();x.restore()}}
    if(ok){const T=f.bas+S.sl.map(ci=>" "+(f.kart_[ci]>0?"+ ":"− ")+Math.abs(f.kart_[ci])).join("")+" = "+f.son;hap(x,T,208,304,T.length>32?14:T.length>26?16:18,"#1f7a55","#fff")}
    kabarcikCiz(x,S);
    // çarpmada kayanın derinlik etiketi denizaltının ÜSTÜNDE kalır: çarpmanın nedeni okunur
    if(an&&an.vur!=null){const d=an.vur,y=D(d);x.save();x.fillStyle="#e8590c";x.strokeStyle="#fff";x.lineWidth=1.5;x.beginPath();x.roundRect(97,y-8.5,36,17,7);x.fill();x.stroke();x.restore();yaz(x,d,115,y+1,14,"#fff","900")}
    serit(x,W,H,{h:54,ow:54,soz:sozSec(S,ok,f.okSoz,an&&!an.bitti?"Denizaltı yola çıktı…":S.sl.every(z=>z!=null)?"Her durakta kaya var mı? Hazırsan Tamam'a bas.":"Karta dokun, sıraya girsin."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function dnSiralar(K){const out=[],seen=new Set();const git=(kal,yol)=>{if(!kal.length){const k=yol.join();if(!seen.has(k)){seen.add(k);out.push(yol)}return}const de=new Set();kal.forEach((v,i)=>{if(de.has(v))return;de.add(v);git(kal.slice(0,i).concat(kal.slice(i+1)),yol.concat(v))})};git(K,[]);return out}
const dnDurak=(S0,y)=>{let d=S0;return y.slice(0,-1).map(v=>d+=v)};
const dnCoz=(S0,K,kaya)=>dnSiralar(K).filter(y=>!dnDurak(S0,y).some(d=>kaya.includes(d)));
// kaya yerleri: en az 1 en çok `cok` çözüm kalsın, her kaya işe yarasın; kucukIlk: çözümlerin HEPSİ küçük kartla mı başlar (true) yoksa hiçbiri mi (false).
// Böylece "küçük kartı başa al" da "büyükleri başa al" da dört turun hepsinde tutmaz (Denetçi 2, madde 5).
function dnKaya(r,S0,K,adet,cok,kucukIlk){const T=S0+K.reduce((u,v)=>u+v,0),D=[...new Set([].concat(...dnSiralar(K).map(y=>dnDurak(S0,y))))].filter(d=>Math.abs(d-S0)>=10&&Math.abs(d-T)>=40).sort((u,v)=>u-v),L=[];
  const git=(i,s)=>{if(s.length===adet){const C=dnCoz(S0,K,s);if(C.length>=1&&C.length<=cok&&s.every(q=>dnCoz(S0,K,s.filter(z=>z!==q)).length>C.length)&&C.every(y=>(Math.abs(y[0])<100)===kucukIlk))L.push(s);return}for(let k=i;k<D.length;k++){if(s.length&&D[k]-s[s.length-1]<30)continue;git(k+1,s.concat(D[k]))}};git(0,[]);return L.length?sec(r,L):null}
// kartların masadaki dizilişi: karışık, çarpan bir sıra; altBuyuk ise en alttaki kart büyük karttır
function dnDizilis(r,S0,K,kaya,altBuyuk){const L=dnSiralar(K).filter(y=>dnDurak(S0,y).some(d=>kaya.includes(d))&&(Math.abs(y[y.length-1])>=100)===altBuyuk);return L.length?sec(r,L):null}
function dnTur(r,S0,K,adet,cok,kucukIlk,altBuyuk,o){const kaya=dnKaya(r,S0,K,adet,cok,kucukIlk);if(!kaya)throw new Error("kaya yok "+K);const diz=dnDizilis(r,S0,K,kaya,altBuyuk)||dnDizilis(r,S0,K,kaya,!altBuyuk);if(!diz)throw new Error("diziliş yok "+K);
  const T=S0+K.reduce((u,v)=>u+v,0),c=dnCoz(S0,K,kaya)[0];return Object.assign({bas:S0,son:T,kart_:diz,kaya,coz:c,kucukIlk,a:"rota-"+S0+"-"+diz.join("_")+"-"+kaya.join("_"),ansTxt:"denizaltı "+T+" metreye "+(T>S0?"indi":"çıktı"),ozet:"",t:K[0]>0?"Zihinden toplama":"Zihinden çıkarma",celebMs:3400},o)}
OYUN.denizalti={sinif:3,spec:F=>Object.assign({},DN),denet(f,i,F){const C=dnCoz(f.bas,f.kart_,f.kaya),n=C.length;return n<1||n>2?"çözüm "+n:f.son<0||f.son>1000||f.bas>1000?"derinlik "+f.son:!dnDurak(f.bas,f.kart_).some(d=>f.kaya.includes(d))?"verilen sıra çarpmıyor":i<4&&!C.every(y=>(Math.abs(y[0])<100)===f.kucukIlk)?"kalıp":i>0&&i<4&&F[i-1].kucukIlk===f.kucukIlk?"aynı kalıp art arda":null},uret(r){
  const s1=ri(r,12,26)*10,k1=[100,100,10],s2=s1+210,k2=[100,100,10,10],s3=s2+220,k3=[100,100,100,-10,-10],s4=s3+280,k4=[-100,-100,-100,10,-10];
  return[
    dnTur(r,s1,k1,1,2,false,true,{hedef:"anahtar",okSoz:"Anahtarı aldık!",q:"Denizaltı her karttan sonra durur. Kartları sırala: kayaya çarpmadan anahtara insin.",hint:"İlk karttan sonra kaç metrede olur? Kaya var mı?"}),
    dnTur(r,s2,k2,2,2,true,false,{hedef:"mucevher",okSoz:"Mücevher de bizim!",q:"Anahtar tamam, şimdi mücevhere in. İki kaya var: duracağın derinlikleri hesapla.",hint:"Her duraktaki derinliği bul. Orada kaya var mı?"}),
    dnTur(r,s3,k3,2,2,false,true,{hedef:"sandik",okSoz:"Sandığı bulduk!",q:"Sandık daha derinde. −10 kartları denizaltıyı yukarı çıkarır. Bütün kartları doğru sıraya koy.",hint:"−10 kartı nereye girerse kayadan kaçarsın?"}),
    dnTur(r,s4,k4,2,2,true,false,{hedef:"capa",yuk:1,okSoz:"Sandık çapaya bağlandı!",q:"Sandığı geminin çapasına çıkar. Derinlik şimdi azalıyor. Kayalara çarpmayan sırayı bul.",hint:"Çıkarken de her durağı hesapla. Kaya var mı?"}),
    dnTur(r,300,[100,10,100],1,2,false,true,{hedef:"anahtar",okSoz:"Bulduk!",q:"Kartları sırala, denizaltı kayaya çarpmasın.",hint:"Durakları hesapla."})]}};
GOREV.denizalti="Dalış kartlarını sırala, kayalara çarpmadan in";
/*denizalti]*/

/*[mercanes*/
// =====================================================================================
// 7) MERCAN EŞLEŞTİR (mercanes, 29 Ocak): konu aynı (çarpım tablosu, bölme). İşlemi sonucuyla eşleme kalktı.
//    - karanlık mağara: iki deniz anası el ele verince sayılarının çarpımı kadar ışık yakar. Her mercan tam 24 ışık ister
//    - çocuk aynı çarpımı veren çiftleri bulur (3 ile 8, 4 ile 6, 2 ile 12); her sayının tek eşi vardır, sonuçlar yazmaz
//    - Tamam'da ışıklar sıra sıra yanar (3 sıra 8 = 24): eksik ya da fazla yanan mercan turuncu kalır, sayısı yazar; hepsi doğruysa mağara aydınlanır
//    - Düzeltici 4 (Denetçi 2, madde 5): her turda eşi OLMAYAN şaşırtıcı deniz anaları var (açıkta kalırlar); sayıları büyüklük sırasına dizip
//      eşlemek hiçbir turda tutmaz (üreteçte dört sıralama kalıbı sınanır). Yanlışta sayı söylenmez, ışık sayısı yazmaz; çiftler kendiliğinden ayrılır
//    - turlar bağlı: çarpımı 12 → iki katı 24 → bölümü 4 olan çiftler (24 ile 6 yine burada) → büyük sayılarla bölme
// =====================================================================================
const MC={W:380,H:372,bg:denizBg,
  mx(f,k){return f.cift===2?[104,276][k]:[66,190,314][k]},
  ev(f,i){const n=f.say.length;if(n>=7)return i<4?{x:[50,143,237,330][i],y:72}:{x:[96,190,283][i-4],y:127};return{x:[[50,162,274],[106,218,330]][Math.floor(i/3)][i%3],y:[72,127][Math.floor(i/3)]}},
  yer(f,S,i){const k=S.c.findIndex(c=>c&&c.includes(i));if(k<0){const e=this.ev(f,i);return S.locked&&S.okT!=null?{x:e.x<190?-70:450,y:e.y}:e} /* doğruda eşi olmayanlar yüzüp gider */const s=S.c[k][0]===i?-1:1;return{x:this.mx(f,k)+s*27,y:182}},
  hucre(f){const n=Math.max(...f.cozum.map(c=>f.bol?Math.min(f.say[c[0]],f.say[c[1]]):Math.max(f.say[c[0]],f.say[c[1]]))),m=f.bol?f.hedef:Math.max(...f.cozum.map(c=>Math.min(f.say[c[0]],f.say[c[1]])));return Math.min(12,(f.cift===2?150:112)/n,56/m)},
  // bir çiftin yaktığı ışıklar: sıra, sütun, toplam, artan
  isik(f,c){const p=f.say[c[0]],q=f.say[c[1]],kc=Math.min(p,q),by=Math.max(p,q);if(!f.bol)return{r:kc,s:by,n:p*q,ok:p*q===f.hedef,art:0};const r=Math.floor(by/kc),art=by%kc;return{r,s:kc,n:by,ok:!art&&r===f.hedef,art}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.c=Array(f.cift).fill(null);S.sec=null;S.sur=null;S.P={};S.iz=0;S.par=0;
    A.btn("↩ Ayır",()=>{if(S.locked||(S.an&&!S.an.bitti))return;S.c=S.c.map(()=>null);S.sec=null;S.an=null;S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.c.some(c=>!c)){soyle(S,"Önce her mercana bir çift ver.");return}S.sec=null;S.msg=null;S.an={t0:S.t,bitti:false}},"")},
  bul(p,S){let en=null,d=34;S.f.say.forEach((v,i)=>{const q=S.P[i];if(!q)return;const m=Math.hypot(q.x-p.x,q.y-p.y);if(m<d){d=m;en=i}});return en},
  esle(S,i,j){if(i===j)return;S.an=null;S.msg=null;S.c=S.c.map(c=>c&&(c.includes(i)||c.includes(j))?null:c);const k=S.c.indexOf(null);if(k<0){soyle(S,"Mercanların hepsinde çift var. Önce bir çifti ayır.");S.sec=null;return}S.c[k]=[i,j];S.sec=null;ses("pop");mesajSil();const x0=this.mx(S.f,k);kabarcik(S,x0,180,6)},
  down(p,S,A){if(S.locked||(S.an&&!S.an.bitti))return;const i=this.bul(p,S);if(i==null){S.sec=null;soyle(S,"Bir deniz anasına dokun, sonra eşine.");return}S.sur={i,x:p.x,y:p.y,x0:p.x,y0:p.y,cek:false}},
  move(p,S){if(!S.sur)return;S.sur.x=p.x;S.sur.y=p.y;if(Math.hypot(p.x-S.sur.x0,p.y-S.sur.y0)>12)S.sur.cek=true},
  up(p,S,A){const q=S.sur;S.sur=null;if(!q||S.locked)return;if(q.cek){const j=this.bul(p,S);if(j!=null&&j!==q.i)this.esle(S,q.i,j);return}
    const k=S.c.findIndex(c=>c&&c.includes(q.i));if(S.sec!=null&&S.sec!==q.i){this.esle(S,S.sec,q.i);return}
    if(k>=0){S.c[k]=null;S.an=null;S.msg=null;S.sec=null;ses("pop");return}S.sec=S.sec===q.i?null:q.i;S.msg=null;ses("pop")},
  bag(x,ax,ay,bx,by,t,col){x.save();x.strokeStyle=col;x.lineWidth=7;x.globalAlpha=.35;x.lineCap="round";const e=(k)=>{x.beginPath();x.moveTo(ax,ay);const n=8,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1;for(let i=1;i<n;i++){const u=i/n,w=Math.sin(i*2.1+t/3+k)*4.5;x.lineTo(ax+dx*u-dy/L*w,ay+dy*u+dx/L*w)}x.lineTo(bx,by);x.stroke()};e(0);x.globalAlpha=1;x.lineWidth=2.6;x.strokeStyle="#fffbe0";e(0);x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,an=S.an,a=azHareket()?.35:1,z=ok?S.t-S.okT:0,cs=this.hucre(f),SR=34;
    if(an&&!an.bitti&&S.t-an.t0>f.cift*SR+26){an.bitti=true;an.bitT=S.t;an.kotu=S.c.map((c,k)=>this.isik(f,c).ok?-1:k).filter(k=>k>=0);if(!an.kotu.length){S.okT=S.t;S.lastOk=S.t;A.done()}}
    // yanlış: turuncu ışıklar kısa süre görünür (sayı yazmaz), sonra bütün çiftler ayrılır; kilit süresince sayılacak bir şey kalmaz
    if(an&&an.bitti&&!ok&&an.kotu.length&&S.t-an.bitT>85){soyle(S,f.bol?"Küçük bir sayı seç: "+f.hedef+" ile çarpınca kaç eder?":"Bir sayı seç: "+f.hedef+" olması için kaçla çarparsın?");S.c=S.c.map(()=>null);S.sec=null;S.an=null;A.fail()}
    const yanan=an?S.c.filter((c,k)=>c&&this.isik(f,c).ok&&S.t-an.t0>k*SR+22).length:0;S.par+=(((ok?1.25:yanan/f.cift*.6))-S.par)*.06;
    // karanlık mağara: mercanlar yandıkça aydınlanır
    x.save();x.fillStyle="rgba(6,16,48,"+clamp(.74-S.par*.62,0,1)+")";x.fillRect(0,0,W,H);x.restore();
    x.save();x.fillStyle="#3b3350";x.globalAlpha=clamp(1-S.par*.35,.55,1);x.beginPath();x.moveTo(0,0);for(let i=0;i<=19;i++)x.lineTo(i*20,14+Math.abs(Math.sin(i*1.9))*16+(i<2||i>17?26:0));x.lineTo(W,0);x.closePath();x.fill();x.beginPath();x.moveTo(0,0);for(let i=0;i<=15;i++)x.lineTo(6+Math.abs(Math.sin(i*1.3))*11,i*20);x.lineTo(0,300);x.closePath();x.fill();x.beginPath();x.moveTo(W,0);for(let i=0;i<=15;i++)x.lineTo(W-6-Math.abs(Math.sin(i*1.7+1))*11,i*20);x.lineTo(W,300);x.closePath();x.fill();x.restore();
    kum(x,W,298,H-298);x.save();x.fillStyle="rgba(6,16,48,"+clamp(.42-S.par*.42,0,1)+")";x.fillRect(0,296,W,24);x.restore();
    // istek tabelası
    {const t=f.bol?"bölümü ":"çarpımı ",b={x:W/2-72,y:5,w:144,h:33};x.save();x.strokeStyle="#8d6a3f";x.lineWidth=2.5;[b.x+20,b.x+b.w-20].forEach(q=>{x.beginPath();x.moveTo(q,0);x.lineTo(q,b.y+3);x.stroke()});x.restore();kart(x,b,"",12,{bg:ok?"#e6fff3":"#fff6dc",line:ok?"#1f7a55":"#8a5a2b",lw:3});yaz(x,t,b.x+52,b.y+17,16,"#6b4420","900");yaz(x,f.hedef,b.x+110,b.y+17,24,ok?"#1f7a55":"#d9480f","900")}
    // mercanlar ve yaktıkları ışıklar
    for(let k=0;k<f.cift;k++){const X=this.mx(f,k),c=S.c[k],q=c&&this.isik(f,c),t=an&&c?S.t-an.t0-k*SR:-1,iyi=q&&q.ok&&t>22,kotu=an&&an.bitti&&!ok&&an.kotu.includes(k);
      if(iyi){x.save();const g=x.createRadialGradient(X,268,4,X,268,74);g.addColorStop(0,"rgba(255,226,120,.6)");g.addColorStop(1,"rgba(255,226,120,0)");x.fillStyle=g;x.beginPath();x.arc(X,268,74,0,PI2);x.fill();x.restore()}
      sprG(x,"hr_coral",X-38,309,34,{al:iyi?1:.42});sprG(x,"hr_coral",X+38,309,34,{flip:true,al:iyi?1:.42});
      x.save();x.fillStyle=iyi?"#f0a35a":kotu?"#a85a2a":"#55506e";x.beginPath();x.ellipse(X,306,30,7,0,0,PI2);x.fill();x.restore();
      if(t>0){const gor=clamp(t/22,0,1),top=q.r*q.s+q.art,w=q.s*cs,x0=X-w/2,y0=300-cs*.5;let i=0;const satir=q.r+(q.art?1:0),obek=top>40?3:0,bx=obek*Math.floor((q.s-1)/5),by2=obek*Math.floor((satir-1)/5),olc=Math.min(1,(70-by2)/(satir*cs),((f.cift===2?164:118)-bx)/(q.s*cs)),ch=cs*olc;x.save();for(let r=0;r<satir;r++){const m=r<q.r?q.s:q.art;for(let s=0;s<m;s++){if(i++>gor*top)break;const px=X-(q.s*ch+bx)/2+(s+.5)*ch+obek*Math.floor(s/5),py=y0-(r+.5)*ch+ch*.5-obek*Math.floor(r/5),fz=r>=q.r;x.fillStyle=fz?"#ff7a1a":kotu?"#ffb067":r%2?"#ffe27a":"#fff2b0";x.shadowColor=kotu?"#ff7a1a":"#ffd43b";x.shadowBlur=iyi?7:3;x.beginPath();x.arc(px,py,ch*.4,0,PI2);x.fill()}}x.restore();
        if(gor>=1&&ok){const s=f.bol?q.r+" sıra":String(q.n);hap(x,s,X,Math.max(219,y0-satir*ch-by2-11),14,"#1f7a55","#fff")}}
      else if(!c){x.save();x.setLineDash([5,5]);x.strokeStyle="rgba(255,255,255,.42)";x.lineWidth=2;x.beginPath();x.roundRect(X-52,156,104,56,16);x.stroke();x.restore()}}
    // seçili ya da çekilen bağ
    if(S.sur&&S.sur.cek){const q=S.P[S.sur.i];this.bag(x,q.x,q.y+4,S.sur.x,S.sur.y,S.t,"#ffe27a")}
    // deniz anaları
    f.say.forEach((v,i)=>{const h=this.yer(f,S,i);let q=S.P[i];if(!q)q=S.P[i]={x:h.x,y:h.y};q.x+=(h.x-q.x)*.15;q.y+=(h.y-q.y)*.15});
    S.c.forEach((c,k)=>{if(!c)return;const p=S.P[c[0]],q=S.P[c[1]],kotu=an&&an.bitti&&!ok&&an.kotu.includes(k);this.bag(x,p.x,p.y+13,q.x,q.y+13,S.t+k*9,kotu?"#ff7a1a":"#ffe27a")});
    f.say.forEach((v,i)=>{if(S.P[i].x<-48||S.P[i].x>W+48)return;const q=S.P[i],es=S.c.some(c=>c&&c.includes(i)),se=S.sec===i||(S.sur&&S.sur.i===i),k=S.c.findIndex(c=>c&&c.includes(i)),kotu=an&&an.bitti&&!ok&&an.kotu.includes(k),yz=se?0:Math.sin(S.t/19+i*1.4)*(es?2:4)*a,nab=1+Math.sin(S.t/11+i*1.4)*.04*a;
      if(se){x.save();x.strokeStyle="#ffd43b";x.lineWidth=3.5;x.beginPath();x.arc(q.x,q.y+2,33,0,PI2);x.stroke();x.restore()}
      spr(x,"hr_jellyfish",q.x+(kotu?Math.sin(S.t/3+i)*2.2:0),q.y-4+yz-(ok?Math.abs(Math.sin(z/8+i))*4*a:0),58,{renk:"pembe",yon:"h",sx:nab,sy:2-nab});
      const by=q.y+18+yz-(ok?Math.abs(Math.sin(z/8+i))*4*a:0),w=v>9?33:28;x.save();x.fillStyle=kotu?"#ffe3cc":"#fff";x.strokeStyle=kotu?"#e8590c":"#a21caf";x.lineWidth=2.4;x.beginPath();x.roundRect(q.x-w/2,by-12,w,24,11);x.fill();x.stroke();x.restore();yaz(x,v,q.x,by+1,18,"#5b1160","900")});
    if(ok){S.c.forEach((c,k)=>{const u=f.say[c[0]],v=f.say[c[1]],by=Math.max(u,v),kc=Math.min(u,v),t=f.bol?by+" ÷ "+kc+" = "+f.hedef:kc+" × "+by+" = "+f.hedef;hap(x,t,this.mx(f,k),f.cift===2?112:92+(k===1?0:0),f.cift===2?18:15,"#1f7a55","#fff")});
      [0,1,2,3].forEach(i=>{const u=((z*1.5+i*120)%520)/520,sg=i%2===0;spr(x,"hr_fish",sg?-24+u*(W+48):W+24-u*(W+48),[60,132,148,66][i]+Math.sin(z/14+i)*5,26,{renk:["sari","turuncu","mavi","yesil"][i],flip:sg,yon:"w"})})}
    kabarcikCiz(x,S);
    serit0(x,W,H,{ow:54,soz:sozSec(S,ok,"Mağara aydınlandı!",an&&!an.bitti?"Işıklar yanıyor…":S.sec!=null?"Şimdi eşine dokun.":S.c.every(c=>c)?"Her mercanın çifti var.":"Deniz anasına, sonra eşine dokun."),mood:ok?"wow":"happy",hop:z})}};
// geçerli eşlemeler: `adet` ayrık çift (şaşırtıcı sayılar açıkta kalır)
function mcEsler(say,hedef,bol,adet){const n=say.length,out=[];const uy=(p,q)=>bol?Math.max(p,q)%Math.min(p,q)===0&&Math.max(p,q)/Math.min(p,q)===hedef:p*q===hedef;const P=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(uy(say[i],say[j]))P.push([i,j]);
  const git=(k,L,dolu)=>{if(L.length===adet){out.push(L);return}for(let m=k;m<P.length;m++){const [i,j]=P[m];if(dolu.has(i)||dolu.has(j))continue;git(m+1,L.concat([P[m]]),new Set([...dolu,i,j]))}};git(0,[],new Set());return out}
// büyüklük sırasına dizip eşleme kalıpları: hiçbiri çözümü vermemeli
function mcKalip(say,cozum){const n=say.length,k=cozum.length,o=[...Array(n).keys()].sort((u,v)=>say[u]-say[v]),anah=L=>L.map(c=>c.slice().sort((u,v)=>u-v).join("-")).sort().join(" "),coz=anah(cozum);
  const K=[[...Array(k)].map((_,i)=>[o[i],o[n-1-i]]),[...Array(k)].map((_,i)=>[o[i],o[n-k+i]]),[...Array(k)].map((_,i)=>[o[i],o[k+i]]),[...Array(k)].map((_,i)=>[o[2*i],o[2*i+1]]),[...Array(k)].map((_,i)=>[o[n-1-2*i],o[n-2-2*i]])];return K.some(L=>anah(L)===coz)}
function mcTur(r,cift,sasirt,hedef,bol,o){const d=[].concat(...cift,sasirt);let say,g=0;do{say=karis(r,d)}while(g++<40&&cift.some(c=>Math.abs(say.indexOf(c[0])-say.indexOf(c[1]))===1));const c=mcEsler(say,hedef,bol,cift.length);
  return Object.assign({say,hedef,bol:bol?1:0,cift:cift.length,sasirt,cozum:c[0]||[],cs:c.length,a:"es-"+(bol?"b":"c")+hedef+"-"+say.join("_"),ansTxt:cift.map(q=>bol?Math.max(q[0],q[1])+" ÷ "+Math.min(q[0],q[1]):q[0]+" × "+q[1]).join(", ")+" hepsi "+hedef,ozet:"",t:bol?"Bölme":"Çarpım tablosu",celebMs:3600},o)}
OYUN.mercanes={sinif:3,spec:F=>Object.assign({},MC),denet(f){return f.cs!==1?"çözüm "+f.cs:new Set(f.say).size!==f.say.length?"aynı sayı":f.say.length>7||f.say.length<6?"sayı adedi":!f.sasirt.length?"şaşırtıcı yok":mcKalip(f.say,f.cozum)?"sıralama kalıbı tutuyor":Math.max(...f.say)>100?"sınır":null},uret(r){
  // şaşırtıcılar: eşi olmayan, tek çözümü bozmayan ve sıralama kalıplarını tutturmayan sayılar
  const sec2=(cift,aday,adet,hedef,bol)=>{const T=[];const git=(k,L)=>{if(L.length===adet){const say=[].concat(...cift,L);if(new Set(say).size===say.length&&mcEsler(say,hedef,bol,cift.length).length===1&&!mcKalip(say,mcEsler(say,hedef,bol,cift.length)[0]))T.push(L);return}for(let m=k;m<aday.length;m++)git(m+1,L.concat(aday[m]))};git(0,[]);return T.length?sec(r,T):null};
  const h1=12,c1=[[2,6],[3,4]],s1=sec2(c1,[5,7,8,9,10],2,h1,false);
  const h2=24,c2=[[3,8],[4,6],[2,12]],s2=sec2(c2,[1,5,7,9,10,16,18],1,h2,false);
  let q3,c3,s3,g=0;do{q3=sec(r,[3,4,6]);const k0=h2/q3,k1=sec(r,[3,5,7,8,9].filter(z=>z!==k0&&z!==q3));c3=[[h2,k0],[q3*k1,k1]];s3=sec2(c3,[5,7,9,10,11,14,15,20,25,30,35,50].filter(z=>z!==q3),2,q3,true)}while(!s3&&g++<40);
  let q4,c4,s4;g=0;do{q4=sec(r,[6,7,8]);c4=karis(r,[4,6,7,8,9].filter(z=>z!==q4)).slice(0,3).map(k=>[q4*k,k]);s4=sec2(c4,[5,10,11,13,15,20,25,30,50,60,65,75].filter(z=>z!==q4),1,q4,true)}while(!s4&&g++<60);
  if(!s1||!s2||!s3||!s4)throw new Error("şaşırtıcı bulunamadı");
  return[
    mcTur(r,c1,s1,h1,false,{q:"İki deniz anası el ele verince çarpımları kadar ışık yanar. Her mercana çarpımı "+h1+" olan bir çift ver.",hint:"Bir sayı seç. Onu kaçla çarparsan "+h1+" eder?"}),
    mcTur(r,c2,s2,h2,false,{q:"Bu mercanlar iki katı ışık istiyor: "+h2+". Çarpımı "+h2+" olan çiftleri bul. Eşi olmayan açıkta kalır.",hint:"Küçük bir sayı seç: kaçla çarparsan "+h2+" eder?"}),
    mcTur(r,c3,s3,q3,true,{q:"Şimdi sıra bölmede: büyük sayıyı eşine böl, sonuç "+q3+" olsun. Eşi olmayanlar açıkta kalır.",hint:"Bir sayıyı "+q3+" ile çarp. Sonucu sahnede var mı?"}),
    mcTur(r,c4,s4,q4,true,{q:"Son mağara çok karanlık. Bölümü "+q4+" olan çiftleri bul, bütün mercanları yak.",hint:"Küçük sayıyı "+q4+" ile çarp, eşini ara."}),
    mcTur(r,[[2,8],[1,16]],[3,20],16,false,{q:"Çarpımı 16 olan çiftleri eşle.",hint:"2 kere kaç 16 eder?"})]}};
GOREV.mercanes="Çarpımı ya da bölümü tutan çiftleri bul, mağarayı aydınlat";
/*mercanes]*/

/*[veral*/
// =====================================================================================
// 8) VER-AL KÖPRÜSÜ (veral, 30 Ocak): konu aynı (parçalayarak ve telafiyle zihinden toplama, aynı farkla çıkarma). Adım adım dört şık kalktı.
//    - iki kıyıda inciler: 10'luk kapalı kutular (10 kutu = 1 yüzlük kasa) ve bir açık kutu. Yengeç köprüden BİR kez geçer
//    - çocuk sepete inci koyar: öyle bir sayı ki karşıdaki açık kutu tam dolsun (27 ile 18 → 30 ile 15). Toplam değişmez
//    - Tamam'da yengeç karşıya geçer, inciler tek tek kutuya düşer: az gelirse gözler boş kalır, çok gelirse yeni kutu açılır; dolarsa kapak kapanır
//    - Düzeltici 4 (Denetçi 2, madde 5/8/9/10/15): tabelalar Tamam'a kadar başlangıç sayısını gösterir, sepet sayacı yok; açık kutuda GÖZ yok
//      (inciler yan yana durur, eksik sayı gözden değil tabeladaki sayıdan bulunur); gereken inci turdan tura değişir; 3. turda kapalı kutuyu açmak gerekir;
//      100'lük kasa on kutu boyunda; yengeç beklerken kıpırdar. Yanlışta sayı söylenmez, sonuç kısa süre görünür, sonra inciler yerine döner
//    - turlar bağlı: 27 ile 18 → toplam 45 solda, sağa yeni yük → yüzlük kasayı tamamla (198 → 200) → iki kıyıya aynı sayıda inci, fark değişmez
// =====================================================================================
const VA={W:380,H:372,G:256,cx:[62,318],
  bg(x,W,H,t){let g=x.createLinearGradient(0,0,0,232);g.addColorStop(0,"#c5e9fb");g.addColorStop(1,"#eefaff");x.fillStyle=g;x.fillRect(0,0,W,H-1);g=x.createLinearGradient(0,226,0,320);g.addColorStop(0,"#5cc1e6");g.addColorStop(1,"#1f7fb8");x.fillStyle=g;x.fillRect(0,226,W,100);x.save();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=2;for(let j=0;j<5;j++)for(let i=0;i<5;i++){const X=112+i*42+(j%2)*20+Math.sin(t/40+j)*6,Y=238+j*17;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+8,Y-5,X+16,Y);x.stroke()}x.restore()},
  parca(v,ac){let o=v%10;if(ac&&o===0&&v>0)o=10;const k=(v-o)/10;return{y:Math.floor(k/10),d:k%10,o}},
  // bir kıyının yığını: altta yüzlük kasalar, üstünde ikişer ikişer onluk kutular, en üstte açık kutu
  yer(v,s,ac){const p=this.parca(v,ac),X=this.cx[s];let y=this.G;const L=[];for(let i=0;i<p.y;i++){L.push({t:"y",x:X-49,y:y-99,w:98,h:98});y-=100}for(let i=0;i<p.d;i++){const sat=Math.floor(i/2);const tek=p.d%2&&i===p.d-1;L.push({t:"d",x:tek?X-24:X-49+(i%2)*50,y:y-19-sat*20,w:48,h:18})}y-=Math.ceil(p.d/2)*20;return{p,L,acik:{x:X-56,y:y-59,w:112,h:58}}},
  // açık kutuda inciler alttan başlayarak dörderli durur; göz (boş yuva) çizilmez
  goz(b,i){return{x:b.x+20+(i%4)*24,y:b.y+b.h-13-Math.floor(i/4)*17}},
  // tabeladaki sayı: Tamam'a kadar turun başındaki sayı (canlı sayaç yok)
  tabela(f,S,s){return S.locked&&S.okT!=null&&S.son?S.son[s]:f.k[s]},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.n=0;S.yan=-1;S.ac=[false,false];S.uc=[];S.par=[-99,-99];S.gel=S.t;
    A.btn("↩ Boşalt",()=>{if(S.locked||(S.an&&!S.an.bitti))return;S.n=0;S.yan=-1;S.an=null;S.msg=null;S.uc=[];S.ac=[false,false];ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(!S.n){soyle(S,f.fark?"Önce kovadan inci ver.":"Önce sepete inci koy.");return}S.msg=null;S.uc=[];S.an={t0:S.t,bitti:false}},"")},
  // kıyılardaki sayı: çocuğun sepete aldıkları çıkmış, karşıya düşenler eklenmiş hâliyle
  deger(f,S,s){let v=f.k[s];if(!f.fark&&S.yan===s)v-=S.n;const an=S.an;if(an){const var_=this.varan(S);if(f.fark||S.yan!==s)v+=var_}return v},
  varan(S){const an=S.an;return an?clamp(Math.floor((S.t-an.t0-52)/9),0,S.n):0},
  sepet(f,S,i){const an=S.an,u=an?yum((S.t-an.t0)/46):0;if(f.fark)return{x:i?232+11*u:148-11*u,y:this.G};return{x:190+(S.yan===0?53:-53)*u,y:this.G}},
  bitince(S){return false},
  basaDon(S){S.an=null;S.n=0;S.yan=-1;S.ac=[false,false];S.uc=[]},
  down(p,S,A){const f=S.f;if(S.locked||(S.an&&!S.an.bitti))return;this.bitince(S);
    if(f.fark){const c={x:164,y:this.G-62,w:52,h:66};if(hit(p,c,8)){if(S.n>=9){soyle(S,"Sepetler doldu.");return}S.n++;mesajSil();S.msg=null;ses("pop");[0,1].forEach(i=>S.uc.push({x0:190,y0:this.G-46,x1:this.sepet(f,S,i).x,y1:this.G-70,t:S.t}));return}
      for(const i of [0,1]){const q=this.sepet(f,S,i);if(S.n&&hit(p,{x:q.x-24,y:this.G-120,w:48,h:120})){S.n--;S.msg=null;ses("pop");return}}soyle(S,"Kovaya dokun: iki sepete de birer inci girer.");return}
    if(S.n&&hit(p,{x:150,y:this.G-130,w:80,h:134})){S.n--;if(!S.n)S.yan=-1;S.msg=null;ses("pop");return}
    for(const s of [0,1]){const Y=this.yer(this.deger(f,S,s),s,S.ac[s]);if(p.x<(s?256:-1)||p.x>(s?381:124)||p.y>this.G+8)continue;
      if(S.n&&S.yan!==s){soyle(S,"Sepette öbür kıyının incileri var. Önce onları geri koy.");return}
      if(Y.p.o>0){if(S.n>=9){soyle(S,"Sepet doldu, en çok 9 inci alır.");return}const g=this.goz(Y.acik,Y.p.o-1);S.yan=s;S.n++;mesajSil();S.msg=null;ses("pop");S.uc.push({x0:g.x,y0:g.y,x1:190,y1:this.G-70,t:S.t});return}
      if(!S.ac[s]&&Y.p.d+Y.p.y*10>0){S.ac[s]=true;soyle(S,"Kapalı bir kutu açıldı.");ses("pop");S.par[s]=S.t;return}}
    soyle(S,"Açık kutudaki bir inciye dokun.")},
  kasa(x,b,t,col,isik){x.save();x.fillStyle="rgba(30,30,30,.22)";x.beginPath();x.roundRect(b.x+1,b.y+2.5,b.w,b.h,4);x.fill();const g=x.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);x.fillStyle=g;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,4);x.fill();x.strokeStyle=isik?"#ffd43b":col[2];x.lineWidth=isik?3.5:1.8;x.stroke();x.fillStyle="rgba(255,255,255,.35)";x.fillRect(b.x+3,b.y+2.5,b.w-6,3);if(b.h>60){x.strokeStyle="rgba(255,255,255,.4)";x.lineWidth=1.2;x.beginPath();x.moveTo(b.x+b.w/2,b.y+4);x.lineTo(b.x+b.w/2,b.y+b.h-4);for(let i=1;i<5;i++){x.moveTo(b.x+4,b.y+i*b.h/5);x.lineTo(b.x+b.w-4,b.y+i*b.h/5)}x.stroke();x.fillStyle=col[1];x.beginPath();x.roundRect(b.x+b.w/2-26,b.y+b.h/2-14,52,28,7);x.fill()}x.restore();yaz(x,t,b.x+b.w/2,b.y+b.h/2+1.5,b.h>25?20:14,"#fff","900")},
  inci(x,cx,cy,s){if(!spr(x,"e_26aa",cx,cy,s||20)){x.save();x.fillStyle="#f5f0ff";x.beginPath();x.arc(cx,cy,8,0,PI2);x.fill();x.restore()}},
  yigin(x,S,f,s,v,o){const Y=this.yer(v,s,S.ac[s]&&!S.an),yeni=S.t-S.par[s]<26;Y.L.forEach((b,i)=>this.kasa(x,b,b.t==="y"?100:10,b.t==="y"?["#4f7fd6","#2f56a6","#1c3a78"]:["#d79a55","#a9682c","#6e3f14"],yeni&&i===Y.L.length-1));
    const a_=Y.acik;if(Y.p.o>0||o.bos){x.save();x.fillStyle="rgba(30,30,30,.2)";x.beginPath();x.roundRect(a_.x+1,a_.y+3,a_.w,a_.h,6);x.fill();x.fillStyle="#e8bd86";x.strokeStyle=o.kotu?"rgba(255,106,0,"+(.55+.45*Math.sin(S.t/8))+")":"#8a5a2b";x.lineWidth=o.kotu?4:2.2;x.beginPath();x.roundRect(a_.x,a_.y,a_.w,a_.h,6);x.fill();x.stroke();x.restore();
      x.save();x.fillStyle="rgba(110,66,24,.25)";x.beginPath();x.roundRect(a_.x+4,a_.y+4,a_.w-8,a_.h-8,4);x.fill();x.restore();
      for(let i=0;i<Y.p.o;i++){const g=this.goz(a_,i);this.inci(x,g.x,g.y+(i===Y.p.o-1&&!S.an?Math.sin(S.t/14)*1.2:0),20)}}return Y},
  tasiyici(x,S,cx,n,t,yur){const bek=!yur&&!S.an&&!S.locked,z=yur?Math.abs(Math.sin(t/4))*3:bek?Math.abs(Math.sin(t/13))*2.5:0;cx+=bek?Math.sin(t/31)*5:0;sprG(x,"hr_crab",cx,this.G+3-z,46,{renk:"kirmizi",yon:"w",rot:yur?Math.sin(t/4)*.06:bek?Math.sin(t/22)*.05:0});sprG(x,"hr_basket",cx,this.G-24-z,46,{yon:"w"});for(let i=0;i<n;i++){const r=Math.floor(i/3);this.inci(x,cx+(i%3-1)*17,this.G-62-z-r*16,18)}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,G=this.G,an=S.an,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,v=[this.deger(f,S,0),this.deger(f,S,1)],a=azHareket()?.35:1;
    if(an&&!an.bitti){const d=this.varan(S);if(d!==an.d){an.d=d;if(d){ses("pop");[0,1].forEach(s=>{if((f.fark||S.yan!==s)&&v[s]%10===0)S.par[s]=S.t})}}
      if(S.t-an.t0>52+S.n*9+22){an.bitti=true;an.bitT=S.t;const iyi=f.fark?v[1]%10===0:f.yuv===100?v[0]%100===0:v[1-S.yan]%10===0;if(iyi){S.okT=S.t;S.lastOk=S.t;S.son=v.slice();A.done()}}}
    if(an&&an.bitti&&!ok&&S.t-an.bitT>80){soyle(S,f.fark?"Sağdaki açık kutunun dolması için kaç inci gerek?":f.yuv===100?"Soldaki sayının 100 olması için kaç inci gerek?":"Karşıdaki açık kutunun dolması için kaç inci gerek?");this.basaDon(S);A.fail()}
    // köprü
    x.save();x.strokeStyle="#7a4a1e";x.lineWidth=5;[136,190,244].forEach(q=>{x.beginPath();x.moveTo(q,G+4);x.lineTo(q,312);x.stroke()});x.fillStyle="#c98d50";x.fillRect(112,G,156,9);x.fillStyle="#e9bd83";x.fillRect(112,G-1,156,4);x.strokeStyle="rgba(90,50,20,.5)";x.lineWidth=1.2;for(let i=0;i<13;i++){x.beginPath();x.moveTo(118+i*12,G);x.lineTo(118+i*12,G+9);x.stroke()}x.restore();
    // kıyılar
    [0,1].forEach(s=>{x.save();const g=x.createLinearGradient(0,G,0,320);g.addColorStop(0,"#f3dfae");g.addColorStop(1,"#d3b071");x.fillStyle=g;x.beginPath();if(s){x.moveTo(W,G);x.lineTo(262,G);x.quadraticCurveTo(252,G+20,246,322);x.lineTo(W,322)}else{x.moveTo(0,G);x.lineTo(118,G);x.quadraticCurveTo(128,G+20,134,322);x.lineTo(0,322)}x.closePath();x.fill();x.strokeStyle="rgba(140,100,50,.55)";x.lineWidth=1.5;x.stroke();x.restore()});
    kum(x,W,318,H-318);
    const kotu=s=>!!(an&&an.bitti&&!ok&&(f.fark?s===1:f.yuv===100?s===0:s!==S.yan));
    [0,1].forEach(s=>{const bos=v[s]%10===0&&!ok&&!an&&S.ac[s];this.yigin(x,S,f,s,v[s],{bos,kotu:kotu(s)&&v[s]%10!==0});
      const b={x:this.cx[s]-34,y:G+17,w:68,h:32},isk=ok&&v[s]%f.yuv===0;x.save();x.fillStyle="#8a5a2b";x.fillRect(this.cx[s]-3,G+46,6,14);x.restore();kart(x,b,this.tabela(f,S,s),22,{bg:isk?"#e6fff3":kotu(s)?"#ffe9d6":"#fff6dc",line:isk?"#1f7a55":kotu(s)?"#e8590c":"#8a5a2b",lw:3,col:isk?"#1f7a55":"#22314d"})});
    // yengeç ve sepeti; fark turunda ortada kova, iki yanda birer sepet
    const uc=S.uc=S.uc.filter(q=>S.t-q.t<16),yur=an&&S.t-an.t0<46&&!an.bitti,kalan=n=>an?n-this.varan(S):n;
    if(f.fark){sprG(x,"hr_bucket",190,G+2,40,{yon:"w"});if(!ok)[-9,0,9].forEach((q,i)=>this.inci(x,190+q,G-37-(i===1?4:0),14));[0,1].forEach(i=>this.tasiyici(x,S,this.sepet(f,S,i).x,Math.max(0,kalan(S.n)-(an?0:uc.length/2)),S.t,yur))}
    else this.tasiyici(x,S,this.sepet(f,S).x,Math.max(0,kalan(S.n)-(an?0:uc.length)),S.t,yur);
    uc.forEach(q=>{const u=yum((S.t-q.t)/16);this.inci(x,q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u-Math.sin(u*Math.PI)*26,17)});
    if(an&&!an.bitti){const g=S.t-an.t0-52,i=Math.floor(g/9),u=(g%9)/9;if(g>0&&i<S.n)[0,1].forEach(s=>{if(!f.fark&&S.yan===s)return;const q=f.fark?this.sepet(f,S,s):this.sepet(f,S),Y=this.yer(v[s],s,false).acik,h=this.goz(Y,v[s]%10);this.inci(x,q.x+(h.x-q.x)*u,G-60+(h.y-G+60)*u-Math.sin(u*Math.PI)*18,17)})}
    // başarı: önceki ve sonraki hâl; farkta eşleşen kutular solar
    if(ok){if(f.fark){const n=Math.floor(S.son[1]/10),Y=this.yer(S.son[0],0,false),D=Y.L.filter(q=>q.t==="d");if(z>20){x.save();x.strokeStyle="#1f7a55";x.lineWidth=3.5;const Z=this.yer(S.son[1],1,false).L;Z.forEach(b=>{x.beginPath();x.roundRect(b.x-1,b.y-1,b.w+2,b.h+2,5);x.stroke()});D.slice(0,n).forEach(b=>{x.beginPath();x.roundRect(b.x-1,b.y-1,b.w+2,b.h+2,5);x.stroke()});x.restore()}}
      const t1=f.k[0]+(f.fark?" − ":" + ")+f.k[1],t2=S.son[0]+(f.fark?" − ":" + ")+S.son[1],sn=f.fark?f.k[0]-f.k[1]:f.k[0]+f.k[1];const kx=f.fark?12:0,b={x:121+kx,y:16,w:138,h:78};kart(x,b,"",12,{bg:"#eafff5",line:"#1f7a55",lw:3});yaz(x,t1,190+kx,b.y+17,16,"#5b6b80","900");yaz(x,"= "+t2,190+kx,b.y+39,19,"#1f7a55","900");yaz(x,"= "+sn,190+kx,b.y+62,21,"#1f7a55","900")}
    kabarcikCiz(x,S);
    serit0(x,W,H,{ow:52,soz:sozSec(S,ok,f.fark?"İkisi de aynı arttı, fark aynı!":"Kutular doldu, toplam değişmedi!",an&&!an.bitti?(f.fark?"İnciler iki kıyıya gidiyor…":"Yengeç köprüden geçiyor…"):S.n?"Sepete dokunursan inci geri döner.":f.fark?"Kovaya dokun, ikisine de inci ver.":"Açık kutudan sepete inci koy."),mood:ok?"wow":"happy",hop:z})}};
function vaTur(k,o){const T=o.fark?k[0]-k[1]:k[0]+k[1];return Object.assign({k,yuv:10,fark:0,top:T,a:"ver-"+(o.fark?"f":"t")+k.join("_"),ansTxt:o.fark?"fark değişmedi: "+T:"toplam değişmedi: "+T,ozet:"",celebMs:3800},o)}
// bir turda geçmesi gereken en az inci: fark turunda sağın onluğa uzaklığı; yüzlük turunda solun yüze uzaklığı; ötekilerde iki yoldan kısası
const vaYol=f=>f.fark?[10-f.k[1]%10]:f.yuv===100?[100-f.k[0]]:[10-f.k[0]%10,10-f.k[1]%10];
const vaGerek=f=>f.fark?10-f.k[1]%10:f.yuv===100?100-f.k[0]:Math.min(10-f.k[0]%10,10-f.k[1]%10);
// KARAR (Sinan hoca, 30.12): "tam dolsun" anlaşılmıyordu; oyun teraziye döndü. İki kefede inci kutuları var, yengeç ağır kefeden hafif kefeye inci taşır.
// Terazi Tamam'a kadar oynamaz; inciler geçince salınır. Turlar bağlı: denge kurulan iki kefeden birine yeni inciler gelir.
const VT=Object.assign({},VA,{bg:denizBg,G:226,Z:306,cx:[64,316],PY:30,
  egim(d){return d?Math.sign(d)*Math.min(17,8+Math.abs(d)*.6):0},
  yer(v,s,ac){const g=this.G;this.G=g+(this._dy?this._dy[s]:0);try{return VA.yer.call(this,v,s,ac)}finally{this.G=g}},
  goz(b,i){return{x:b.x+14+(i%5)*21,y:b.y+b.h-15-Math.floor(i/5)*22}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.n=0;S.yan=-1;S.ac=[false,false];S.uc=[];S.par=[-99,-99];S.eg=this.egim(f.k[0]-f.k[1]);
    A.btn("↩ Boşalt",()=>{if(S.locked||S.an)return;this.basaDon(S);S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(!S.n){soyle(S,"Önce sepete inci koy.");return}S.msg=null;S.uc=[];S.an={t0:S.t,bitti:false}},"")},
  sepet(f,S){const an=S.an,u=an?yum((S.t-an.t0)/46):0;return{x:190+(S.yan===0?46:-46)*u,y:this.Z}},
  down(p,S,A){const f=S.f;if(S.locked||S.an)return;
    if(S.n&&hit(p,{x:150,y:this.Z-130,w:80,h:134})){S.n--;if(!S.n)S.yan=-1;S.msg=null;ses("pop");return}
    for(const s of [0,1]){const Y=this.yer(this.deger(f,S,s),s,S.ac[s]);if(p.x<(s?250:-1)||p.x>(s?381:130)||p.y>this.G+24)continue;
      if(S.n&&S.yan!==s){soyle(S,"Sepette öbür taraftan aldıkların var. Önce onları geri koy.");return}
      if(Y.p.o>0){if(S.n>=9){soyle(S,"Sepet doldu, en çok 9 inci alır.");return}const g=this.goz(Y.acik,Y.p.o-1);S.yan=s;S.n++;mesajSil();S.msg=null;ses("pop");S.uc.push({x0:g.x,y0:g.y,x1:190,y1:this.Z-66,t:S.t});return}
      if(!S.ac[s]&&Y.p.d+Y.p.y*10>0){S.ac[s]=true;soyle(S,"Kapalı bir kutu açıldı.");ses("pop");S.par[s]=S.t;return}}
    soyle(S,"Açık kutudaki bir inciye dokun.")},
  tasiyici(x,S,cx,n,t,yur){const g=this.G;this.G=this.Z;try{VA.tasiyici.call(this,x,S,cx,n,t,yur)}finally{this.G=g}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,G=this.G,Z=this.Z,PY=this.PY,an=S.an,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,v=[this.deger(f,S,0),this.deger(f,S,1)],a=azHareket()?.35:1;
    if(an&&!an.bitti){const d=this.varan(S);if(d!==an.d){an.d=d;if(d){ses("pop");const s=1-S.yan;if(v[s]%10===0)S.par[s]=S.t}}
      if(S.t-an.t0>52+S.n*9+60){an.bitti=true;an.bitT=S.t;S.son=v.slice();if(v[0]===v[1]){S.okT=S.t;S.lastOk=S.t;kabarcik(S,190,90,12);A.done()}else{soyle(S,"Bir tarafta "+Math.max(...v)+", öbür tarafta "+Math.min(...v)+" inci oldu. Hangi taraf ağır kaldı?");A.fail()}}}
    if(an&&an.bitti&&!ok&&S.t-an.bitT>80&&!kilitli()){this.basaDon(S)}
    // terazinin eğimi: Tamam'a kadar turun başındaki gibi durur
    const g0=an&&S.t-an.t0>52+S.n*9?1:0,hed=this.egim(g0||ok?v[0]-v[1]:f.k[0]-f.k[1]),es=an&&g0?S.t-an.t0-52-S.n*9:0;S.eg+=(hed-S.eg)*.09;const eg=S.eg+(g0&&!an.bitti?Math.sin(es/4)*4*Math.max(0,1-es/60)*a:0);this._dy=[eg,-eg];
    kum(x,W,Z-8,H-Z+8);
    // direk, kol, ipler
    x.save();x.fillStyle="rgba(60,40,20,.22)";x.beginPath();x.ellipse(190,Z+3,46,6,0,0,PI2);x.fill();let g=x.createLinearGradient(184,0,196,0);g.addColorStop(0,"#a9713a");g.addColorStop(1,"#7a4a1e");x.fillStyle=g;x.fillRect(185,PY,10,Z-PY-6);x.beginPath();x.roundRect(148,Z-9,84,12,5);x.fill();
    const U=[0,1].map(s=>({x:this.cx[s],y:PY+this._dy[s]}));x.strokeStyle="#8a5a2b";x.lineWidth=8;x.lineCap="round";x.beginPath();x.moveTo(U[0].x,U[0].y);x.lineTo(U[1].x,U[1].y);x.stroke();x.strokeStyle="#c98d50";x.lineWidth=3;x.beginPath();x.moveTo(U[0].x,U[0].y-1.5);x.lineTo(U[1].x,U[1].y-1.5);x.stroke();x.fillStyle=ok?"#2fbf83":"#f0b93a";x.strokeStyle="#7a4a1e";x.lineWidth=2;x.beginPath();x.arc(190,PY,9,0,PI2);x.fill();x.stroke();x.restore();
    const kotu=!!(an&&an.bitti&&!ok);
    [0,1].forEach(s=>{const cx=this.cx[s],y=G+this._dy[s];x.save();x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=1.8;x.beginPath();x.moveTo(U[s].x,U[s].y);x.lineTo(cx-60,y);x.moveTo(U[s].x,U[s].y);x.lineTo(cx+60,y);x.stroke();x.fillStyle="rgba(20,30,50,.25)";x.beginPath();x.roundRect(cx-61,y+3,124,9,4);x.fill();const gp=x.createLinearGradient(0,y,0,y+9);gp.addColorStop(0,"#f6e3b6");gp.addColorStop(1,"#c99a52");x.fillStyle=gp;x.strokeStyle=kotu&&v[s]>v[1-s]?"rgba(255,122,26,"+(.6+.4*Math.sin(S.t/6))+")":ok?"#1f7a55":"#8a5a2b";x.lineWidth=kotu&&v[s]>v[1-s]?4:2;x.beginPath();x.roundRect(cx-62,y,124,9,4);x.fill();x.stroke();x.restore();
      this.yigin(x,S,f,s,v[s],{bos:v[s]%10===0&&!ok&&!an&&S.ac[s],kotu:false});
      const b={x:cx-32,y:y+14,w:64,h:30};kart(x,b,an&&an.bitti?v[s]:f.k[s],21,{bg:ok?"#e6fff3":"#fff6dc",line:ok?"#1f7a55":"#8a5a2b",lw:3,col:ok?"#1f7a55":"#22314d"})});
    const uc=S.uc=S.uc.filter(q=>S.t-q.t<16),yur=an&&S.t-an.t0<46&&!an.bitti,kalan=an?S.n-this.varan(S):S.n-uc.length;
    this.tasiyici(x,S,this.sepet(f,S).x,Math.max(0,kalan),S.t,yur);
    uc.forEach(q=>{const u=yum((S.t-q.t)/16);this.inci(x,q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u-Math.sin(u*Math.PI)*26,17)});
    if(an&&!an.bitti){const e=S.t-an.t0-52,i=Math.floor(e/9),u=(e%9)/9,s=1-S.yan;if(e>0&&i<S.n){const q=this.sepet(f,S),Y=this.yer(v[s],s,false).acik,h=this.goz(Y,v[s]%10);this.inci(x,q.x+(h.x-q.x)*u,Z-60+(h.y-Z+60)*u-Math.sin(u*Math.PI)*18,17)}}
    if(ok){const s=S.yan,b={x:128,y:58,w:124,h:62};kart(x,b,"",12,{bg:"#eafff5",line:"#1f7a55",lw:3});yaz(x,f.k[s]+" − "+S.n+" = "+S.son[0],190,b.y+20,18,"#1f7a55","900");yaz(x,f.k[1-s]+" + "+S.n+" = "+S.son[0],190,b.y+43,18,"#1f7a55","900")}
    kabarcikCiz(x,S);
    serit0(x,W,H,{ow:52,soz:sozSec(S,ok,"Terazi dengede!",an&&!an.bitti?(g0?"Terazi salınıyor…":"Yengeç incileri taşıyor…"):S.n?"Sepette "+S.n+" inci var. Dokunursan geri döner.":"İnciye dokun, sepete gelsin."),mood:ok?"wow":"happy",hop:z})}});
// k: iki kefedeki inciler; m: karşıya geçmesi gereken inci (farkın yarısı)
function vtTur(k,o){const m=Math.abs(k[0]-k[1])/2,E=(k[0]+k[1])/2;return Object.assign({k,m,yuv:10,fark:0,top:k[0]+k[1],a:"terazi-"+k.join("_"),t:"Denge, eşitlik",ansTxt:m+" inci geçince iki tarafta da "+E+" inci olur",celebMs:3800},o)}
OYUN.veral={sinif:3,spec:F=>Object.assign({},VT),denet(f,i,F){const d=Math.abs(f.k[0]-f.k[1]);return !d||d%2?"fark "+d:f.m<2||f.m>9?"inci "+f.m:Math.max(...f.k)>79?"yığın sığmaz":i>0&&i<4&&Math.min(...f.k)!==(F[i-1].k[0]+F[i-1].k[1])/2?"zincir kopuk":i===3&&new Set(F.slice(0,4).map(q=>q.m)).size<4?"aynı sayı":null},uret(r){
  for(let g=0;g<400;g++){const a=ri(r,14,23),m1=3,m2=sec(r,[4,5]),m3=sec(r,[6,7]),m4=sec(r,[8,9]),e1=a+m1,e2=e1+m2,e3=e2+m3,K=[[a+2*m1,a],[e1,e1+2*m2],[e2+2*m3,e2],[e3,e3+2*m4]];
    // 1. ve 2. turda açık inci yeter; 3. turda kapalı kutu açmak gerekir
    if(K[0][0]%10<m1||K[1][1]%10<m2||K[2][0]%10>=m3||K.some(q=>q[0]%10===0||q[1]%10===0))continue;
    return[vtTur(K[0],{q:"Sol taraf ağır. Yengeç sağa kaç inci götürürse terazi dengelenir? O kadar inciyi sepete koy.",hint:"Bir inci karşıya geçince sol taraf 1 azalır, sağ taraf 1 artar. Fark kaç azalır?"}),
      vtTur(K[1],{q:"Sağ tarafa yeni inciler geldi. Sola kaç inci götürürse terazi yine dengelenir?",hint:"İki taraf arasındaki fark kaç? Kaçı karşıya geçmeli, kaçı yerinde kalmalı?"}),
      vtTur(K[2],{q:"Bu kez sol taraf ağır. Kaç inci karşıya geçmeli? Açık inci yetmezse kapalı kutuya dokun, açılır.",hint:ek(K[2][1],"den")+" "+ek(K[2][0],"e")+" kaç sayı var? İki taraf bu sayıyı nasıl paylaşır?"}),
      vtTur(K[3],{q:"Son inciler sağa geldi. İki tarafta eşit inci olsun. Kaç inci karşıya geçmeli?",hint:"İki tarafın farkını bul, sonra onu iki eşit parçaya ayır."}),
      vtTur([26,20],{q:"Kaç inci karşıya geçerse terazi dengelenir?",hint:"İki tarafın farkını bul."})]}
  throw new Error("veral üretilemedi")}};
GOREV.veral="Sepetle inci taşı, teraziyi dengele";
/*veral]*/

/*[sonar*/
// =====================================================================================
// 9) SONAR TAHMİNİ (sonar, 31 Ocak): yuvarlama ve tahmin. Adım adım dört şık kalktı.
//    27 Ocak'taki Kabarcık Tahmini toplamı yuvarlayarak tahmin ettirdiği için burada yuvarlamanın TERSİ oynanır:
//    - sonar balinanın yerini yuvarlayıp söyler (160). Çocuk geminin ışığını, 160'a yuvarlanan BÜTÜN sayılara açar (iki topu çeker)
//    - Tamam'da sonar sesi iner: dışarıda uygun sayı kaldıysa balina ışığın dışında çıkar; içeride uymayan sayı varsa ışık turuncu yanıp söner, balina görünmez.
//      İkisinde de sayı söylenmez, sonra ışık başa döner (kilit sırasında okunacak iz kalmaz)
//    - aralık tamsa balina ışığın içinde çıkar, su fışkırtır
//    - turlar bağlı, aynı balina: onluğa 160 → yüzlük sınırında 300 → derinde yüzlüğe 400 (çizgiler onar) → iki sonar birden: onluğa 350, yüzlüğe 400
// =====================================================================================
const SN={W:380,H:372,st:22.5,X0:32.5,YL:206,N:15,
  bg(x,W,H,t){let g=x.createLinearGradient(0,0,0,60);g.addColorStop(0,"#bfe6fb");g.addColorStop(1,"#eefaff");x.fillStyle=g;x.fillRect(0,0,W,H-1);g=x.createLinearGradient(0,56,0,320);g.addColorStop(0,"#3fa6d8");g.addColorStop(.45,"#17639f");g.addColorStop(1,"#0a2f5e");x.fillStyle=g;x.beginPath();x.moveTo(0,H);x.lineTo(0,60);for(let i=0;i<=19;i++)x.lineTo(i*20,60+Math.sin(t/26+i*.9)*2.4);x.lineTo(W,H);x.closePath();x.fill();x.save();x.strokeStyle="rgba(255,255,255,.4)";x.lineWidth=1.2;for(let i=0;i<11;i++){const bx=(i*37+Math.sin(t/30+i)*6+W)%W,by=316-((t*(.3+(i%3)*.13)+i*41)%240);x.beginPath();x.arc(bx,by,1.5+i%3,0,PI2);x.stroke()}x.restore()},
  X(i){return this.X0+i*this.st},no(f,i){return f.mer+(i-7)*f.adim},
  uyar(f,i){const n=this.no(f,i);return f.sonar.every(q=>Math.floor(n/q.b+.5)*q.b===q.h)},
  sinir(f){let lo=-1,hi=-1;for(let i=0;i<this.N;i++)if(this.uyar(f,i)){if(lo<0)lo=i;hi=i}return[lo,hi]},
  kol(S,k){return k?this.X(S.r_[1])+11.2+7:this.X(S.r_[0])-11.2-7},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.r_=f.bas.slice();S.dok=false;S.cek=null;S.px=null;
    A.btn("↩ Sıfırla",()=>{if(S.locked||(S.an&&!S.an.bitti))return;S.r_=f.bas.slice();S.dok=false;S.an=null;S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(!S.dok){soyle(S,"Önce ışığın iki ucunu çek.");return}S.msg=null;const [lo,hi]=this.sinir(f),[p,q]=S.r_,an={t0:S.t,bitti:false};
      if(p>lo||q<hi){an.tip="eksik";const D=[];for(let i=lo;i<=hi;i++)if(i<p||i>q)D.push(i);an.i=D[Math.floor(Math.random()*D.length)]}else if(p<lo||q>hi){an.tip="fazla";an.i=-1}else{an.tip="tam";an.i=clamp(f.balina,lo,hi)}S.an=an},"")},
  ayar(S,k,i){const f=S.f,r=S.r_.slice();if(k)r[1]=clamp(i,r[0],this.N-1);else r[0]=clamp(i,0,r[1]);if(r[0]!==S.r_[0]||r[1]!==S.r_[1]){S.r_=r;S.dok=true;S.msg=null;ses("pop");mesajSil()}},
  down(p,S,A){if(S.locked||(S.an&&!S.an.bitti))return;S.an=null;if(p.y<96){soyle(S,"Işığın uçlarındaki topları çek.");return}const d0=Math.abs(p.x-this.kol(S,0)),d1=Math.abs(p.x-this.kol(S,1));
    if(p.y>246&&Math.min(d0,d1)<46){const k=d1<d0?1:0;S.cek={k,dx:p.x-this.kol(S,k)};return}
    const i=clamp(Math.round((p.x-this.X0)/this.st),0,this.N-1),k=i<S.r_[0]?0:i>S.r_[1]?1:(i-S.r_[0]<S.r_[1]-i?0:1);this.ayar(S,k,i);S.cek={k,dx:p.x-this.kol(S,k)}},
  move(p,S,A){if(!S.cek||S.locked)return;const k=S.cek.k,hx=p.x-S.cek.dx;this.ayar(S,k,Math.round(((k?hx-18.2:hx+18.2)-this.X0)/this.st))},
  up(p,S){S.cek=null},
  kartS(x,q,X,ok){const b={x:X,y:7,w:118,h:46};kart(x,b,"",12,{bg:ok?"#e6fff3":"#fff",line:ok?"#1f7a55":"#1f6fb5",lw:2.6});spr(x,"e_1f4e1",b.x+21,b.y+23,30);yaz(x,q.b===10?"onluğa":"yüzlüğe",b.x+76,b.y+13,13,"#33506e","900");yaz(x,q.h,b.x+76,b.y+32,23,ok?"#1f7a55":"#d9480f","900")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,Y=this.YL,an=S.an,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,es=an?S.t-an.t0:0;
    if(an&&!an.bitti&&an.tip==="tam"&&es>86){an.bitti=true;S.okT=S.t;S.lastOk=S.t;A.done()}
    // yanlış: sonuç kısa süre oynar (balina ışığın dışında çıkar ya da ışık turuncu yanıp söner), sonra ışık başa döner; sayı söylenmez
    if(an&&!an.bitti&&an.tip!=="tam"&&es>150){an.bitti=true;soyle(S,(q=>an.tip==="eksik"?"Işığın dışında kalan sayılara bak: "+ek(q.h,"e")+" yuvarlanan var mı?":"Işığın iki ucuna bak: bu sayılar hangi "+(q.b===10?"onluğa":"yüzlüğe")+" yuvarlanır?")(f.sonar[0]));S.r_=f.bas.slice();S.dok=false;S.an=null;S.px=null;A.fail()}
    S.px=S.px||[this.kol(S,0),this.kol(S,1)];[0,1].forEach(k=>{S.px[k]+=(this.kol(S,k)-S.px[k])*.35});const L=S.px[0]+7,R=S.px[1]-7,fz=!!(an&&!an.bitti&&an.tip==="fazla"&&es>40);
    // sonar halkaları
    x.save();for(let i=0;i<3;i++){const u=((S.t*(an&&!an.bitti?2.6:.8)+i*60)%180)/180;x.strokeStyle="rgba(170,255,226,"+(.55*(1-u))+")";x.lineWidth=2.5;x.beginPath();x.arc(190,60,18+u*190,Math.PI*.12,Math.PI*.88);x.stroke()}x.restore();
    // geminin ışığı
    x.save();const g=x.createLinearGradient(0,66,0,Y+20);g.addColorStop(0,ok?"rgba(170,255,210,.75)":"rgba(255,240,160,.78)");g.addColorStop(1,ok?"rgba(170,255,210,.38)":"rgba(255,236,140,.2)");x.fillStyle=g;x.beginPath();x.moveTo(182,68);x.lineTo(198,68);x.lineTo(R,Y-18);x.lineTo(R,Y+100);x.lineTo(L,Y+100);x.lineTo(L,Y-18);x.closePath();x.fill();x.strokeStyle=ok?"#2fbf83":fz?"rgba(255,122,26,"+(.55+.45*Math.sin(S.t/5))+")":"rgba(255,236,150,.95)";x.lineWidth=fz?4.5:2.5;x.beginPath();[L,R].forEach(q=>{x.moveTo(q,Y-18);x.lineTo(q,Y+12);x.moveTo(q,Y+48);x.lineTo(q,Y+100)});x.stroke();x.restore();
    sprG(x,"e_1f6a2",190,66+Math.sin(S.t/26)*1.5*a,66,{yon:"w"});
    f.sonar.forEach(q=>this.kartS(x,q,q.b===10?8:254,ok));
    // sayılar: her sayıda bir kabarcık, altında sayısı
    x.save();x.strokeStyle="rgba(255,255,255,.5)";x.lineWidth=2;x.beginPath();x.moveTo(14,Y);x.lineTo(W-14,Y);x.stroke();x.restore();
    for(let i=0;i<this.N;i++){const n=this.no(f,i),ic=i>=S.r_[0]&&i<=S.r_[1],suc=false,kay=false,yuv=n%(f.adim*10)===0;let X=this.X(i),y=Y+Math.sin(S.t/22+i*.7)*1.8*a;if(kay){const u=yum((es-40)/30),yon=i>7||(f.sonar.length>1&&i>=S.r_[1])?1:-1;X+=(f.sonar.some(q=>Math.floor(n/q.b+.5)*q.b>q.h)?1:-1)*u*9;y-=Math.sin(u*Math.PI)*12}
      x.save();const r=yuv?10.5:9;const gr=x.createRadialGradient(X-3,y-4,1,X,y,r);if(suc){gr.addColorStop(0,"#ffe0c2");gr.addColorStop(1,"#ff7a1a")}else if(ic){gr.addColorStop(0,"#fffbe0");gr.addColorStop(1,ok?"#7be0ac":"#ffd43b")}else{gr.addColorStop(0,"rgba(255,255,255,.75)");gr.addColorStop(1,"rgba(120,190,230,.55)")}x.fillStyle=gr;x.beginPath();x.arc(X,y,r,0,PI2);x.fill();x.strokeStyle=yuv?"#fff":"rgba(255,255,255,.75)";x.lineWidth=yuv?2.6:1.3;x.stroke();x.restore();
      x.save();x.shadowColor="rgba(4,20,50,.9)";x.shadowBlur=4;yaz(x,n,this.X(i),Y+(i%2?40:23),yuv?13:12,suc?"#ffb27a":ic?"#fff3a8":"#ffffff","900");x.restore();if(i%2){x.save();x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=1;x.beginPath();x.moveTo(this.X(i),Y+12);x.lineTo(this.X(i),Y+31);x.stroke();x.restore()}}
    // çekme topları
    if(!(an&&!an.bitti)&&!ok)[0,1].forEach(k=>{const cx=S.px[k],cy=Y+72,p=1+Math.sin(S.t/12+k)*.05*a;x.save();x.strokeStyle="rgba(255,236,150,.95)";x.lineWidth=2.5;x.beginPath();x.moveTo(k?cx-7:cx+7,Y+60);x.lineTo(cx,cy);x.stroke();const g2=x.createRadialGradient(cx-5,cy-6,2,cx,cy,16*p);g2.addColorStop(0,"#fff6c9");g2.addColorStop(.5,"#ffd43b");g2.addColorStop(1,"#e0a100");x.fillStyle=g2;x.beginPath();x.arc(cx,cy,14.5*p,0,PI2);x.fill();x.strokeStyle="#8a5a00";x.lineWidth=1.5;x.stroke();x.strokeStyle="#5b3a00";x.lineWidth=2.8;x.lineCap="round";x.lineJoin="round";x.beginPath();x.moveTo(cx-7,cy);x.lineTo(cx+7,cy);x.moveTo(cx-3.5,cy-3.5);x.lineTo(cx-7,cy);x.lineTo(cx-3.5,cy+3.5);x.moveTo(cx+3.5,cy-3.5);x.lineTo(cx+7,cy);x.lineTo(cx+3.5,cy+3.5);x.stroke();x.restore()});
    // ışığın iki ucundaki sayı
    if(!ok){const n0=this.no(f,S.r_[0]),n1=this.no(f,S.r_[1]),yk=Y-34;let a0=L+2,a1=R-2;if(a1-a0<52){const m=(a0+a1)/2;a0=m-26;a1=m+26}a0=clamp(a0,26,W-78);a1=clamp(a1,78,W-26);[[n0,a0],[n1,a1]].forEach(q=>{const b={x:q[1]-22,y:yk-13,w:44,h:25};kart(x,b,q[0],17,{bg:"#fffbe0",line:"#c78a00",lw:2,col:"#5b3a00"})})}
    // balina
    if(an&&an.tip!=="fazla"&&es>40){const u=yum((es-40)/34),dis=an.tip==="eksik",Xi=this.X(an.i),X=clamp(Xi,30,W-30),y=Y+124-u*36+Math.sin(S.t/16)*2*a-(ok?Math.abs(Math.sin(z/9))*3*a:0);
      spr(x,"hr_spouting_whale",X,y,dis?46:52,{al:clamp(u*1.4,0,1),flip:dis&&an.i<S.r_[0]});if(ok&&S.t%14===0)kabarcik(S,X-4,y-24,2)}
    if(ok){const [lo,hi]=this.sinir(f),n0=this.no(f,lo),n1=this.no(f,hi);hap(x,ek(n0,"den")+" "+ek(n1,"e")+" kadar",W/2,Y-52,19,"#1f7a55","#fff")}
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:54,soz:sozSec(S,ok,"Balinayı bulduk!",an&&!an.bitti?"Sonar dinliyor…":!S.dok?"Işığın iki sarı topunu çek.":"Bu aralıktaki her sayı uyuyor mu?"),mood:ok?"wow":"happy",hop:z})}};
function snTur(r,mer,adim,sonar,o){const t={mer,adim,sonar},[lo,hi]=SN.sinir(t),n0=SN.no(t,lo),n1=SN.no(t,hi);return Object.assign({mer,adim,sonar,lo_:lo,hi_:hi,balina:ri(r,lo+1,hi-1),a:"sonar-"+sonar.map(q=>q.b+"_"+q.h).join("-"),ansTxt:adim>1?"çizgide "+ek(n0,"den")+" "+ek(n1,"e")+" kadar olanlar uyar":"balina "+ek(n0,"den")+" "+ek(n1,"e")+" kadar her yerde olabilir",ozet:"",t:"Yuvarlama ve tahmin",celebMs:3600},o)}
OYUN.sonar={sinif:3,spec:F=>Object.assign({},SN),denet(f,i,F){const s=SN.sinir(f),n0=SN.no(f,0),n1=SN.no(f,14);return s[0]<1||s[1]>13||s[1]-s[0]<4?"aralık "+s:n0<0||n1>1000?"sınır":f.bas[0]===s[0]&&f.bas[1]===s[1]?"zaten doğru":i>0&&i<4&&F.slice(0,i).some(g=>{const q=SN.sinir(g);return q[0]===s[0]||q[1]===s[1]})?"aralık önceki turla aynı kabarcıkta":null},uret(r){
  let m1;do{m1=ri(r,12,28)*10}while(m1%100===0);const m2=(Math.floor(m1/100)+ri(r,1,2))*100,m3=Math.min(900,m2+100*ri(r,1,2)),m4=m3-50,K=[-2,-1,0,1];for(let i=3;i>0;i--){const j=ri(r,0,i),t=K[i];K[i]=K[j];K[j]=t}
  // 4. turda uyan beş sayının iki ucu önceki turların uçlarıyla çakışmasın
  let k4;do{k4=ri(r,-2,6)}while([0,1,2].some(i=>2-K[i]===7-k4||11-K[i]===11-k4));
  return[
    snTur(r,m1+K[0],1,[{b:10,h:m1}],{bas:[6,8],q:"Sonar balinanın yerini en yakın onluğa yuvarlıyor: "+m1+". En yakın onluğu "+m1+" olan bütün sayıları aydınlat. Sarı topları çek.",hint:"Birler basamağı 5 ve üstüyse yukarı, küçükse aşağı yuvarlanır."}),
    snTur(r,m2+K[1],1,[{b:10,h:m2}],{bas:[7,9],q:"Balina kaçtı, sonar şimdi "+m2+" diyor. En yakın onluğu "+m2+" olan bütün sayıları aydınlat.",hint:ek(m2,"den")+" küçük olup yukarı yuvarlanan sayılar da var."}),
    snTur(r,m3+K[2]*10,10,[{b:100,h:m3}],{bas:[6,7],q:"Derinde sonar yüzlüğe yuvarlıyor: "+m3+". En yakın yüzlüğü "+m3+" olan bütün sayıları aydınlat.",hint:"Bu kez onlar basamağına bak: 5 ve üstüyse yukarı yuvarlanır."}),
    snTur(r,m4+k4,1,[{b:10,h:m4},{b:100,h:m3}],{bas:[6,8],q:"İki sonar birden: onluğa yuvarlayan "+m4+", yüzlüğe yuvarlayan "+m3+" diyor. İkisine de uyan sayıları aydınlat.",hint:"Önce "+ek(m4,"e")+" yuvarlananları bul. Sonra içlerinden "+ek(m3,"e")+" yakın olanları ayır."}),
    snTur(r,240,1,[{b:10,h:240}],{bas:[6,8],q:"Sonar 240 diyor. "+ek(240,"e")+" yuvarlanan bütün sayıları aydınlat.",hint:"Birler basamağına bak."})]}};
GOREV.sonar="Sonarın yuvarladığı sayıdan balinanın yerini bul";
/*sonar]*/

// @@YENI OYUNLAR BU SATIRIN ÜSTÜNE@@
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
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._zb7===id)}catch(e){}
    if(bizim){try{const sp=guvenli(OYUN[id].spec(game.facts.filter(f=>f&&f._zb7===id)),id);return sbEngine(sp)(area)}
      catch(e){zbErr("motor "+id,e);Z.kapali[id]=1;try{area.innerHTML="";game.facts=dailyFacts2(store.grade,game.date,id)}catch(_){}}}
    return eski.call(this,area)}});
Z.OYUN=OYUN;Z.GOREV=GOREV;
}catch(e){zbErr("katman",e)}
})();
