/* =====================================================================================
   SAYIGO · tarama_sa3.js · ŞUBAT 2027 YAZAR C (26 Aralık 2026) · tema dinozor. Plan: SUBAT_PLAN2.md. Kanıt: subatC/KANIT.md
   Tek IIFE, tek global (window.sa3Oyun; script kimliği sak3). Hata olursa ya da sa3Oyun.kapali[id]=1 ise eski oyun aynen açılır.
   Gün sırasına (gameForDate, setFor eşlemesi) dokunulmaz. Yeni turlar yalnız startPlay sürerken ilk 4 tura yazılır; 5. tur (final) alttan geldiği gibi kalır.
   Kaynak: subatC/parca/*.js, derleme subatC/yap.py
   ===================================================================================== */
;(function(){
"use strict";
if(window.sa3Oyun)return; /* dikkat: script kimliği sak3; global adla aynı olmamalı */
const Z=window.sa3Oyun={surum:"26.12-1",hata:[],kapali:{}};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("sa3 "+yer,e)}catch(_){}};
try{
if(typeof ENGINES==="undefined"||typeof sbEngine!=="function"||typeof dailyFacts2!=="function"||typeof startPlay!=="function")throw new Error("çekirdek bulunamadı");

// =====================================================================================
// 0) ORTAK YARDIMCILAR (zb5/zb8 yardımcılarının kopyası; katman bağımsız çalışsın diye)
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
const BOYA={kirmizi:{h:2},turuncu:{h:26},sari:{h:50,lm:.74,la:.2},yesil:{h:128},turkuaz:{h:181},mavi:{h:216},mor:{h:272},pembe:{h:318,lm:.72,la:.25},gri:{h:0,gri:1},tas:{h:36,sk:.42,lm:.62,la:.3},yaprak:{h:106,sk:.62,lm:.8,la:.02},tasm:{h:214,sk:.95,lm:.66,la:.26}};
const BC={};
function boyali(k,ad){const key=k+"|"+ad;if(BC[key])return BC[key];const im=IM(k),T=BOYA[ad];if(!im||!T)return null;
  try{const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0);const D=x.getImageData(0,0,c.width,c.height),d=D.data;
    for(let i=0;i<d.length;i+=4){if(d[i+3]<6)continue;const q=rgb2hsl(d[i],d[i+1],d[i+2]);let v;
      if(T.gri)v=hsl2rgb(0,0,clamp(q[2]*.5+.42,0,1));else if(T.sk!=null)v=hsl2rgb(T.h/360,clamp(q[1]*T.sk,0,1),clamp(q[2]*(T.lm||.92)+(T.la||.03),0,1));else v=hsl2rgb(T.h/360,q[1]*(1-Math.abs(2*q[2]-1))>.12?clamp(q[1]*1.15+.1,0,1):q[1]*.5,clamp(q[2]*(T.lm||.92)+(T.la||.03),0,1));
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
function balon(x,bx,cy,t,maxW,yon,fs){if(!t)return;fs=Math.max(17.3,fs||0);/* 15,5: sayfanın en küçük punto yaması (17,2) yazıyı sıkıştırmadan büyütür */x.save();x.font="800 "+fs+"px Nunito, sans-serif";const L=satirlar(x,t,maxW-22).slice(0,3);const bw=Math.min(maxW,Math.max.apply(null,L.map(s=>x.measureText(s).width))+22),lh=Math.max(fs,17)+1,bh=L.length*lh+10;const X=yon==="sag"?bx-bw:bx,y0=cy-bh/2;
  x.fillStyle="#fff";x.strokeStyle="#d8cff5";x.lineWidth=1.5;x.beginPath();x.roundRect(X,y0,bw,bh,12);x.fill();x.stroke();
  x.beginPath();if(yon==="sag"){x.moveTo(X+bw-1,cy-6);x.lineTo(X+bw+9,cy+3);x.lineTo(X+bw-1,cy+5)}else{x.moveTo(X+1,cy-6);x.lineTo(X-9,cy+3);x.lineTo(X+1,cy+5)}x.closePath();x.fillStyle="#fff";x.fill();
  x.fillStyle="#2b2a33";x.textAlign="center";x.textBaseline="middle";L.forEach((s,i)=>x.fillText(s,X+bw/2,y0+5+lh/2+i*lh+1));x.restore()}
function kum(x,W,y,h){x.save();const g=x.createLinearGradient(0,y,0,y+h);g.addColorStop(0,"#f1dca8");g.addColorStop(1,"#d9b97a");x.fillStyle=g;x.fillRect(0,y,W,h);
  x.fillStyle="#f6e6bd";x.beginPath();x.moveTo(0,y+6);for(let px=0;px<=W;px+=48)x.quadraticCurveTo(px+24,y-2,px+48,y+6);x.lineTo(W,y);x.lineTo(0,y);x.closePath();x.fill();
  x.fillStyle="rgba(150,110,60,.28)";[[.62,.74,4],[.7,.84,3],[.86,.6,3.5],[.34,.88,3],[.93,.88,2.5]].forEach(q=>{x.beginPath();x.ellipse(q[0]*W,y+q[1]*h,q[2]*1.6,q[2],0,0,PI2);x.fill()});x.restore()}
// alt şerit: kum + Okti + balon. o: {h, soz, mood, hop, ow, ox}
function serit(x,W,H,o){const h=o.h||54,y=H-h;kum(x,W,y,h);const w=o.ow||54,cx=o.ox||38,gy=H-9;oktiCiz(x,cx,gy,w,{mood:o.mood,hop:o.hop});if(o.soz)balon(x,cx+w*.5+12,y+h*.52,o.soz,W-(cx+w*.5+12)-10)}
// Okti'nin sözü: başarıda okSoz; yanlıştan sonra (kilit açılana kadar ve biraz sonrası) uyarı; yoksa yönerge
const sozSec=(S,ok,okSoz,vars)=>ok?okSoz:(S.msg&&S.t-S.msg.t<(kilitli()?99999:190))?S.msg.m:vars;
// ---- bu katmana özgü yardımcılar
// konturlu yazı (kurabiye, tekne, harita üstünde okunur)
const yazK=(x,t,cx,cy,fs,col,kon,kal)=>{x.save();x.font="900 "+fs+"px Nunito, sans-serif";x.textAlign="center";x.textBaseline="middle";x.lineJoin="round";x.strokeStyle=kon||"#fff";x.lineWidth=kal||Math.max(3,fs/4);x.strokeText(String(t),cx,cy);x.fillStyle=col||"#22314d";x.fillText(String(t),cx,cy);x.restore()};
// tahta tabela: direk zemine iner
function tabela(x,bx,by,bw,bh,gy){x.save();x.fillStyle="#7a4a22";x.fillRect(bx+bw/2-4,by+bh-4,8,gy-by-bh+4);x.fillStyle="#5d3616";x.fillRect(bx+bw/2+1,by+bh-4,3,gy-by-bh+4);x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.roundRect(bx+2,by+3,bw,bh,9);x.fill();x.fillStyle="#e7b878";x.beginPath();x.roundRect(bx,by,bw,bh,9);x.fill();x.strokeStyle="#8a5526";x.lineWidth=2.5;x.stroke();x.strokeStyle="rgba(138,85,38,.35)";x.lineWidth=1.2;for(let i=1;i<3;i++){x.beginPath();x.moveTo(bx+6,by+bh*i/3);x.lineTo(bx+bw-6,by+bh*i/3);x.stroke()}x.fillStyle="#8a5526";[[7,7],[bw-7,7],[7,bh-7],[bw-7,bh-7]].forEach(q=>{x.beginPath();x.arc(bx+q[0],by+q[1],1.8,0,PI2);x.fill()});x.restore()}
const nabiz=S=>.78+.22*Math.sin(S.t/7); // dikkat çeken işaretlerin parlaklığı: hiçbir karede kaybolmaz
const yanki=(x,S,fn)=>{x.save();x.globalAlpha*=nabiz(S);fn();x.restore()};
const ara=(a,b,u)=>a+(b-a)*u;
// ---- oyun kaydı: id -> {sinif, uret(r,ds)->5 tur, spec(F)->sbEngine tanımı}
const OYUN={};
const kopya=v=>JSON.parse(JSON.stringify(v));
// sbEngine tanımını güvenli sar: çizim/dokunma hatası oyunu dondurmasın.
// Süre: sbEngine S.t'yi kare başına bir artırır; yavaş telefonda gösteri uzar. Burada S.t gerçek süreye göre düzeltilir
// (saniyede 60; tek karede en çok 6 kare telafi), böylece gemi, su, dişli her cihazda aynı hızda ilerler.
function guvenli(sp,id){const o=Object.assign({},sp);["init","down","move","up","draw"].forEach(k=>{if(typeof sp[k]!=="function")return;o[k]=function(x,S){if(k==="draw"&&S){const n=performance.now();if(S._zn)S.t+=Math.min(100,n-S._zn)/16.667-1;S._zn=n}try{return sp[k].apply(o,arguments)}catch(e){if(!o._hataSay){o._hataSay=1;zbErr(id+"."+k,e)}}}});return o}
// durağan zemini bir kez çizip saklar (tur başında S[ad]=null yapılır)
function zeminOnb(S,ad,x,W,H,ciz){let k=S[ad];const sc=x.getTransform?x.getTransform().a:2;if(!k||k.sc!==sc){const c=document.createElement("canvas");c.width=Math.round(W*sc);c.height=Math.round(H*sc);const y=c.getContext("2d");y.scale(sc,sc);ciz(y);k=S[ad]={c,sc}}x.drawImage(k.c,0,0,W,H)}
const GOREV={},AD={}; // id -> ana ekrandaki görev yazısı; id -> [ad, simge]
const bitir=(S,A)=>{S.lastOk=S.t;A.done()}; // canlandırma sonunda motor ikinci bir Tamam istemesin
// =====================================================================================
// 0b) ŞUBAT SAHNESİ (2. sınıf): gök, tepe, yer şeridi, dino, uzayan boyun, yumurta, yuva, gölge
//     (elle çizim yalnız zemin, yuva çukuru, tabela, taş ve basit kap; canlı ve eşya kütüphaneden)
// =====================================================================================
// gök + iki tepe dizisi + yer. o: {ufuk, gok:[üst,alt], tepe:[arka,ön], yer:[üst,alt], leke}
function manzara(x,W,H,o){const y=o.ufuk;let g=x.createLinearGradient(0,0,0,y);g.addColorStop(0,o.gok[0]);g.addColorStop(1,o.gok[1]);x.fillStyle=g;x.fillRect(0,0,W,y+4);
  const tepe=(c,b,g2,f)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,y+4);for(let px=0;px<=W;px+=10)x.lineTo(px,y-b-Math.sin(px/g2+f)*b*.6-Math.sin(px/(g2*.43)+f*2)*b*.25);x.lineTo(W,y+4);x.closePath();x.fill()};
  if(o.tepe){tepe(o.tepe[0],o.tb||20,62,.6);tepe(o.tepe[1],(o.tb||20)*.45,48,2.4)}
  g=x.createLinearGradient(0,y,0,H);g.addColorStop(0,o.yer[0]);g.addColorStop(1,o.yer[1]);x.fillStyle=g;x.fillRect(0,y,W,H-y);
  if(o.leke){x.fillStyle=o.leke;for(let i=0;i<30;i++){const px=(i*97+31)%W,py=y+10+(i*61)%Math.max(8,H-y-14);x.beginPath();x.ellipse(px,py,2.2+(i%3),1.3+(i%2)*.6,0,0,PI2);x.fill()}}}
const golge=(x,cx,gy,w,al)=>{x.save();x.fillStyle="rgba(60,40,15,"+(al||.22)+")";x.beginPath();x.ellipse(cx,gy,w*.42,Math.max(2.5,w*.07),0,0,PI2);x.fill();x.restore()};
// kütüphane canlısı, ayakları gy'de. Kütüphanedeki dinolar sola bakar; o.sag: sağa baksın. o.yur: yürüme fazı, o.zip: yerden yükselme
function dn(x,k,cx,gy,h,o){o=o||{};const q=sprOlc(k,h,{yon:"h",renk:o.renk});if(!q)return 0;if(o.golge!==false)golge(x,cx,gy,q.w);spr(x,k,cx,gy-h/2-(o.zip||0),h,{yon:"h",renk:o.renk,flip:!!o.sag,rot:(o.rot||0)+(o.yur!=null?Math.sin(o.yur)*.05:0),al:o.al,sx:o.sx,sy:o.sy});return q.w}
// boynu uzayan uzun boyunlu dino: resim üç dilim. Gövde ve kuyruk aynen durur, baş yukarı taşınır, aradaki boyun uzar ya da kısalır.
// taban: gövde ölçeği (resmin 256 biriminin ekrandaki boyu), bas: başın tepesinin yerden yüksekliği (sahne birimi)
const BOYUN={x1:.315,y0:.052,y1:.235,y2:.44,ay:.945}; // boyun sağ kenarı, baş üstü, baş altı, gövde üstü, ayak tabanı (resmin oranı)
function uzunDino(x,k,cx,gy,taban,bas,o){o=o||{};const im=o.renk?boyali(k,o.renk):IM(k);if(!im)return null;const n=im.naturalWidth||im.width,s=taban,B=BOYUN;
  x.save();x.translate(cx,gy-(o.zip||0));if(o.sag)x.scale(-1,1);if(o.al!=null)x.globalAlpha*=o.al;const L=-s/2,T=-B.ay*s;
  if(o.golge!==false){x.fillStyle="rgba(60,40,15,.22)";x.beginPath();x.ellipse(0,(o.zip||0),s*.36,Math.max(2.5,s*.055),0,0,PI2);x.fill()}
  const c=B.x1*n; // gövde (boyun bandının altı) ve sağ parça (sırt + kuyruk)
  x.drawImage(im,0,B.y2*n,n,(1-B.y2)*n,L,T+B.y2*s,s,(1-B.y2)*s);
  x.drawImage(im,c,0,n-c,B.y2*n+1,L+B.x1*s,T,(1-B.x1)*s,B.y2*s+.6);
  const govdeUst=T+B.y2*s,basTepe=-bas,basH=(B.y1-B.y0)*s,boyunUst=basTepe+basH;
  // boyun: ince dilimlerle uzar (dalgalanma o.dal ile)
  const h=Math.max(1,govdeUst-boyunUst);x.drawImage(im,0,B.y1*n,c,(B.y2-B.y1)*n,L,boyunUst-.5,B.x1*s,h+1.2);
  x.drawImage(im,0,B.y0*n,c,(B.y1-B.y0)*n,L,basTepe,B.x1*s,basH+.6);x.restore();
  const yon=o.sag?1:-1;return{basX:cx+yon*s*.36,basY:gy-bas-(o.zip||0)+s*.05,agizX:cx+yon*s*.42,agizY:gy-bas-(o.zip||0)+s*.09,goz:{x:cx+yon*s*.29,y:gy-bas-(o.zip||0)+s*.055}}}
// yumurta (kütüphane), tabanı gy'de; h yükseklik
const yumurta=(x,cx,gy,h,o)=>sprG(x,"hr_egg",cx,gy,h,Object.assign({yon:"h"},o||{}));
// yuva çukuru: toprak halka, içi koyu, kenarında ince dallar (elle çizim: zemin). o: {al, dolu}
function yuva(x,cx,cy,w,o){o=o||{};const h=w*.62;x.save();if(o.al!=null)x.globalAlpha*=o.al;x.fillStyle="rgba(80,50,20,.25)";x.beginPath();x.ellipse(cx,cy+h*.12,w*.54,h*.52,0,0,PI2);x.fill();
  let g=x.createLinearGradient(0,cy-h/2,0,cy+h/2);g.addColorStop(0,"#b98142");g.addColorStop(1,"#8a5626");x.fillStyle=g;x.beginPath();x.ellipse(cx,cy,w*.5,h*.5,0,0,PI2);x.fill();
  g=x.createRadialGradient(cx,cy+h*.08,1,cx,cy,w*.36);g.addColorStop(0,"#4a2a10");g.addColorStop(1,"#7a4a20");x.fillStyle=g;x.beginPath();x.ellipse(cx,cy-h*.02,w*.36,h*.33,0,0,PI2);x.fill();
  x.strokeStyle="#e0b070";x.lineWidth=Math.max(1,w*.035);x.lineCap="round";for(let i=0;i<9;i++){const q=i/9*PI2+.3,c=Math.cos(q),s=Math.sin(q);x.beginPath();x.moveTo(cx+c*w*.38-s*w*.07,cy+s*h*.4+c*h*.06);x.lineTo(cx+c*w*.48+s*w*.07,cy+s*h*.47-c*h*.06);x.stroke()}x.restore()}
// tek renk gölge resim (henüz görünmeyen canlı)
const SLC={};
function silu(k,col){const key=k+"|"+col;if(SLC[key])return SLC[key];const im=IM(k);if(!im)return null;const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const y=c.getContext("2d");y.drawImage(im,0,0);y.globalCompositeOperation="source-in";y.fillStyle=col;y.fillRect(0,0,c.width,c.height);return SLC[key]=c}
// alt yer şeridi (çimen ya da toprak) + Okti + balon. o: {h, soz, mood, hop, ow, renk:[üst,alt]}
function yerSerit(x,W,H,o){const h=o.h||54,y=H-h,c=o.renk||["#a8d070","#7fb552"];x.save();const g=x.createLinearGradient(0,y,0,H);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);x.fillStyle=g;x.beginPath();x.moveTo(0,y+5);for(let px=0;px<=W;px+=38)x.quadraticCurveTo(px+19,y-4,px+38,y+5);x.lineTo(W,H);x.lineTo(0,H);x.closePath();x.fill();x.restore();
  const w=o.ow||54,cx=o.ox||38,gy=H-8;oktiCiz(x,cx,gy,w,{mood:o.mood,hop:o.hop});if(o.soz)balon(x,cx+w*.5+12,y+h*.52,o.soz,W-(cx+w*.5+12)-10)}
// yeşil özet şeridi (yalnız doğru cevaptan sonra)
const ozet=(x,t,cx,cy,fs)=>hap(x,t,cx,cy,fs||20,"#1f7a55","#fff");
// yükselen küçük resimler (doğru cevap)
function ucus(x,k,cx,cy,t,n,s){for(let i=0;i<n;i++){const u=((t+i*(90/n))%90)/90;spr(x,k,cx+Math.sin(t/14+i*2.1)*14+(i-(n-1)/2)*12,cy-u*46,s||18,{al:(1-u)*Math.min(1,t/8)})}}
// ipucu kutusunu kapat (çocuk yeniden denemeye başlayınca)
const ipucuKapat=()=>{try{const m=document.getElementById("msg");if(m&&/\bhint\b/.test(m.className)&&!kilitli())setMsg("","")}catch(e){}};
// kısa tık sesi (sayarken yükselir)
const tin=(f,s)=>{try{beep(f,s||.07,"triangle",.07)}catch(e){}};
// =====================================================================================
// 1) AÇILIŞ HIZI (yöntem: tarama_zb5.js "hiz" bölümü; Şubat'a uyarlandı)
// Neden: sade-final'deki iki sarmalayıcı bir açılışta aynı oyunun üretecini 338 kez çalıştırıyor (cümle çeşitleme 25 gün × final adayı 13).
// Ocak'tan farkı: Şubat'ta final (5. tur) başka günün turundan seçiliyor, yani yoklamaların sonucu KULLANILIYOR. Bu yüzden yoklamalar
// topluca kesilmez: her oyun ve gün için sonucu gerçekten belirleyen günler KAYNAK tablosunda yazılıdır (t_kaynak.py ile bulundu,
// t_hiz.py ile düzeltmesiz sonuçla karşılaştırıldı). O günler ve günün kendisi bir kez üretilir, önbellekten kopyalanır; öbür yoklamalar boş döner.
// Tabloda olmayan durumda (başka yıl) yalnız önbellek çalışır: 338 üretim yerine en çok 28.
// =====================================================================================
const subatMi=ds=>String(ds||"").slice(5,7)==="02";
const HZ=Z.hiz={kapali:false,gun:undefined,say:{uret:0,onb:0,bos:0},KAYNAK:{"ayakizi":[[16],[12],[8],[24],[10],[11],[4],[23],[16],[20],[10],[17],[10],[1],[20],[3],[9],[10],[24],[22],[10],[27],[2],[6],[2],[10],[24],[22]],"kemik":[[2,3,6],[6,7,8],[9,10,13],[13,14,15],[19,20,21],[20,21,22],[18,26,27],[9,10,13],[13,14,15],[19,20,21],[20,21,22],[18,26,27],[23,24,25],[17,18,19],[19,20,21],[20,21,22],[18,26,27],[23,24,25],[18,24,25],[18,24,25],[9,12,13],[25,26,27],[19,20],[1,2,3],[5,6,7],[9,12,13],[12,13,14],[19,20,21]],"domino":[[16],[17],[23],[9],[15],[16],[17],[13],[16],[25],[16],[17],[18],[24],[17,21],[21],[22],[2],[6],[7],[26],[24],[10],[1],[12],[13],[3,5,6],[5]],"tsub1elma":[[16],[14],[7],[14],[25],[16],[27],[28],[24],[25],[28],[17],[15],[6],[25],[28],[27],[28],[24],[25],[28],[27],[27],[1],[2],[8],[14],[25]],"r1yuv1":[[21],[4,9],[4,7,9],[9],[2],[11],[2,10,12],[2],[2,10,11],[2],[21],[17],[20],[11,23,25],[25],[20,25],[20,25,27],[28],[1],[19],[17,18,19],[19],[2,25],[1],[2],[5,23],[9],[5]],"r1raf1":[[6],[12],[23],[10,11,15],[22],[11],[11,13],[13],[6],[15],[16],[27],[23],[21],[12],[21],[27],[22],[21],[22],[3],[4],[22],[21],[22],[3],[21],[15]],"tsub1kurb":[[6],[6],[23],[6],[2],[3],[12],[23],[19],[15],[21],[6],[15],[6],[2],[26],[24],[25],[11],[7],[3],[27],[5],[6],[1],[5],[9],[15]],"onluk":[[5],[17],[13],[9],[9],[11],[17],[13],[24],[20],[13],[16],[17],[19],[7],[21],[22],[23],[6],[7],[13],[9],[10],[11],[17],[8],[4],[7]],"yavruhata":[[16,17,18],[16,17,18],[12,14,15],[16,17,18],[16,17],[16,17,18],[23,24],[25,26,27],[23,24,25],[12,13,14,15],[16,17,18],[23,24],[25,26,27],[23,24,25],[25,26,27],[17,18],[26,27,28],[25,26,27,28],[5,6,7],[5,6,7],[25,27,28],[26,28],[26,27],[5,6,7],[5,6,7],[25,27],[5,13,14],[15,16,17]],"dinotf":[[6,7,8],[6,7,8],[6,7,8],[9,10,11],[10,11,12],[10,11,12],[10,11,12],[13,14,15],[13,14,15],[13,14,15],[16,17,18],[17,18,19],[17,18,19],[17,18,19],[20,21,22],[20,21,22],[20,21,22],[23,24,25],[23,24,25],[23,24,25],[26,27,28],[26,27,28],[26,27,28],[1,2,3],[2,3,4],[2,3,4],[2,3,4],[5,6,7]],"dinodizi":[[21],[1],[8],[14],[10],[21],[12],[18],[1],[7],[21],[4],[18],[24],[20],[26],[1],[20],[1],[25],[26],[1],[7],[1],[7],[8],[1],[20]],"tsub2yuva":[[2,10,11],[3,9],[4,5],[5,24,28],[6,14,15],[7,13],[8,16,17],[9,17,18],[8,10,24],[11,24,25],[10,12,21],[4,11,13],[14,17,18],[15,16],[16,17],[15,17],[4,16,18],[15,19],[11,18,20],[7,21,22],[22,26,28],[1,23],[24,25],[16,23,25],[12,14,26],[8,27,28],[1,28],[1,2,20]],"tsub2yaprak":[[16],[12],[18],[16],[10],[5],[17],[7],[19],[20],[18],[17],[23],[18],[20],[8],[4],[28],[13],[12],[5],[14],[27],[16],[7],[18],[19],[25]],"r2kaz2":[[6],[12],[28],[9],[20],[11],[12],[28],[14],[20],[16],[17],[28],[19],[20],[21],[22],[28],[6],[25],[28],[27],[28],[6],[2],[28],[9],[25]],"r2tas2":[[4,5,14],[3,14],[4,10],[6,21],[6,25],[7,21],[1,8],[9,15],[8,10,17],[11,17],[12,15],[13,22],[6,12,14],[3,4,15],[4,16],[14,17,18],[14,18,19,22],[10,19],[14,18,20],[21,25],[14,20,22],[24,25,26,27],[24,25,27],[6,25],[3,26,27],[5,23,27,28],[5,26,28],[1,5]],"dinoyol":[[21],[22],[8],[24],[25],[18],[17],[20],[14],[17],[13],[17],[12],[24],[22],[20],[6],[22],[13],[25],[20],[27],[28],[16],[27],[8],[24],[22]],"yumurtasira":[[6,7,8],[6,7,8],[6,7,8],[13,14,15],[10,11,12],[10,11,12],[17,18,19],[13,14,15],[13,14,15],[20,21,22],[16,17,18],[17,18,19],[17,18,19],[17,18,19],[23,24,25],[20,21,22],[20,21,22],[26,27,28],[23,24,25],[12,13,14],[26,27,28],[1,2,3],[5,6,7],[1,2,3],[2,3,4],[22,23],[2,3,4],[9,10,11]],"tablet":[[18],[7],[13],[24],[25],[5],[1],[2],[11],[4],[23],[19],[12],[3],[17],[20],[22],[17],[8],[4],[23],[4],[12],[16],[19],[5],[1],[20]],"yaprak2":[[7,8],[7],[8],[9],[10],[13],[12],[13],[14],[14,15,16],[17,18],[17],[18],[21],[20],[21],[21,23],[25],[24],[27],[26],[26,27,28],[1,27,28],[1],[1,3],[3],[5,6,7],[5]],"dinoes":[[6,7,8],[6,7,8],[6,7,8],[9,10,11],[10,11,12],[10,11,12],[10,11,12],[13,14,15],[13,14,15],[13,14,15],[16,17,18],[17,18,19],[17,18,19],[17,18,19],[20,21,22],[20,21,22],[20,21,22],[23,24,25],[23,24,25],[23,24,25],[26,27,28],[26,27,28],[26,27,28],[1,2,3],[2,3,4],[2,3,4],[2,3,4],[5,6,7]]}};
// Bu katmanın oyunları ve sınıfları sabit: sayfa açılışında takvim hesaplanmaz
const HZ_ID={}; // yap() doldurur
let hzAsil=null;let HZ_ONB={};const LCG=2147483647;
function hzKlon(v,M){if(v===null||typeof v!=="object")return v;if(M.has(v))return M.get(v);
  if(Array.isArray(v)){const a=[];M.set(v,a);for(let i=0;i<v.length;i++)a[i]=hzKlon(v[i],M);return a}
  const p=Object.getPrototypeOf(v);if(p!==Object.prototype&&p!==null)return v;const o={};M.set(v,o);for(const k in v)o[k]=hzKlon(v[k],M);return o}
const _df=dailyFacts;
// turlara bağlı rastgele sayı üreteçleri (f.r) kopyalanamaz: her birinin durumu iki değer okunarak bulunur, her kopyaya aynı yerden süren
// yenisi verilir (aynı üreteci paylaşan turlar kopyada da paylaşır). Durumu çözülemeyen olursa sonuç önbelleğe alınmaz.
function hzAl(g,ds,id){const key=g+"|"+ds+"|"+id;let e=HZ_ONB[key];
  if(!e){const F=_df(g,ds,id);HZ.say.uret++;if(!Array.isArray(F))return F;const R=new Map();
    for(const f of F){const rf=f&&f.r;if(typeof rf!=="function"||R.has(rf))continue;const v1=rf(),v2=rf(),s1=Math.round(v1*LCG),s2=s1*16807%LCG;R.set(rf,s1>0&&s1<LCG&&s2/LCG===v2?{v1,v2,s2}:null)}
    if([...R.values()].some(q=>!q)){HZ.say.cozulmedi=(HZ.say.cozulmedi||0)+1;return _df(g,ds,id)}
    e=HZ_ONB[key]={F,R}}else HZ.say.onb++;
  const M=new Map();e.R.forEach((q,rf)=>{let st=q.s2,k=0;M.set(rf,()=>k<2?(k++?q.v2:q.v1):(st=st*16807%LCG)/LCG)});
  const K=hzKlon(e.F,new Map());K.forEach(f=>{if(f&&typeof f.r==="function"&&M.has(f.r))f.r=M.get(f.r)});return K}
HZ.temizle=()=>{HZ_ONB={}};
// tablo: KAYNAK[id][gün-1] = gerekli başka günlerin listesi (yalnız 2027-02)
const hzKaynak=(ds,id)=>{if(HZ.gun!==undefined)return HZ.gun;if(String(ds).slice(0,7)!=="2027-02")return null;const T=HZ.KAYNAK[id],q=T&&T[+String(ds).slice(8,10)-1];return Array.isArray(q)?q:null};
dailyFacts=function(grade,dateStr,gameId){const a=hzAsil;
  if(a&&!HZ.kapali&&a.id===gameId&&a.g===+grade){try{const ds=String(dateStr);try{CURDATE=dateStr}catch(_){}
      if(ds!==a.ds&&a.gun&&!a.gun.includes(+ds.slice(8,10))){HZ.say.bos++;return[]}
      return hzAl(a.g,ds,gameId)}catch(e){zbErr("hız "+gameId,e)}}
  return _df.apply(this,arguments)};
{const _d2=dailyFacts2;dailyFacts2=function(g,ds,id){
  if(hzAsil||HZ.kapali||HZ_ID[id]!==+g||!subatMi(ds))return _d2.apply(this,arguments);
  hzAsil={g:+g,ds:String(ds),id,gun:hzKaynak(ds,id)};try{return _d2.apply(this,arguments)}finally{hzAsil=null}}}
// =====================================================================================
// 1b) OYUN KİTİ: her tekil oyunun ortak iskeleti (Tamam, boş deneme, gösteri, yanlış, kilit, temizleme, alt şerit).
//    o: {sinif, gorev, ad:[ad,simge], uret(r), denet(f,i,F), bos(f): çocuğun boş işi, hazir(f,c,S): eksikse söz, bak(f,c,S): {ok, sure, yan},
//        down/move/up(p,S,f,c), zemin(x,W,H,f), ciz(x,S,f,c,D), yon(f,c,S): bekleyen söz, tut: yanlıştan sonra işi silme, sil(f,S)}
//    Yanlışta hangi parçanın yanlış olduğu, az mı çok mu olduğu söylenmez. Kilit açılınca (5. yanlıştan sonra kilit olmadığından kısa süre sonra) sahne temizlenir.
// =====================================================================================
const kilitGecti=(an,S,bekle)=>{if(kilitli()){an.kg=1;return false}return !!an.kg||S.t-(an.bitT||0)>(bekle||170)};
function yap(id,o){HZ_ID[id]=o.sinif;GOREV[id]=o.gorev;if(o.ad)AD[id]=o.ad;
  const T=Object.assign({W:380,H:372,bg(){},
    init(f,S,A){A.c.noTheme=true;S.msg=null;S.an=null;S.okT=null;S.zem=null;S.bas=S.t;S.tut=null;S.c=o.bos(f);if(o.basla)o.basla.call(T,f,S);
      if(o.sil!==false)A.btn(o.silAd||"↩ Baştan",()=>{if(S.locked||S.an)return;S.c=o.bos(f);S.msg=null;S.tut=null;ses("pop")});
      A.btn("Tamam",()=>{if(S.locked||S.an)return;const m=o.hazir?o.hazir.call(T,f,S.c,S):null;if(m){soyle(S,m);return}S.msg=null;S.tut=null;S.an=Object.assign({sure:90,yan:"Olmadı, bir daha düşün."},o.bak.call(T,f,S.c,S),{t0:S.t,bitti:false,son:0})},"")},
    down(p,S){if(S.locked||S.an)return;ipucuKapat();S.msg=null;if(o.down)o.down.call(T,p,S,S.f,S.c)},
    move(p,S){if(S.locked||S.an)return;if(o.move)o.move.call(T,p,S,S.f,S.c)},
    up(p,S){if(S.locked||S.an)return;if(o.up)o.up.call(T,p,S,S.f,S.c)},
    draw(x,S,A){const f=S.f,W=A.W,H=A.H;let an=S.an;
      if(an&&an.bitti&&S.okT==null&&kilitGecti(an,S)){S.an=an=null;S.msg=null;if(!o.tut)S.c=o.bos(f)}
      if(an&&!an.bitti&&S.t-an.t0>an.sure){an.bitti=true;an.bitT=S.t;if(an.ok){S.okT=S.t;bitir(S,A)}else{soyle(S,an.yan);A.fail()}}
      const ok=S.locked&&S.okT!=null,D={W,H,an,el:an?S.t-an.t0:0,ok,okt:ok?S.t-S.okT:0,a:azHareket()?.3:1,yan:!!(an&&an.bitti&&!an.ok),t:S.t,bas:S.t-S.bas,dog:!!(an&&an.ok)};
      if(o.zemin)zeminOnb(S,"zem",x,W,H,y=>o.zemin.call(T,y,W,H,f));
      o.ciz.call(T,x,S,f,S.c,D);
      if(ok&&f.ansTxt&&o.ozY)ozet(x,f.ansTxt,o.ozX||W/2,o.ozY,o.ozF||20);
      yerSerit(x,W,H,{h:54,ow:51,renk:o.serit,soz:sozSec(S,ok,f.bul||"Harika, oldu!",an&&!an.bitti?(o.bekle||"Bakalım ne olacak…"):o.yon.call(T,f,S.c,S)),mood:ok?"wow":D.yan?"sad":"happy",hop:D.okt})}},o.ek||{});
  OYUN[id]={sinif:o.sinif,uret:o.uret,denet:o.denet||(()=>null),spec:()=>Object.assign({},T)};return T}
// tur nesnesi: ortak alanlar
const TUR=(o)=>Object.assign({celebMs:3300},o);
// gökte gezen iki bulut
const bulutlar=(x,S,a,y,n)=>{for(let i=0;i<(n||2);i++){const px=((S.t*.28*a+i*210)%470)-45;spr(x,"hr_cloud",px,(y||26)+i*13,58-i*8,{al:.85,yon:"w"})}};
const kelebek=(x,S,a,cx,cy,s)=>spr(x,"hr_butterfly",cx+Math.sin(S.t/38)*46*a,cy+Math.sin(S.t/17)*12*a,s||24,{flip:Math.cos(S.t/38)<0,sx:.72+.28*Math.abs(Math.sin(S.t/5))});
const sek=(S,i,k)=>Math.max(0,Math.sin(S.t/13+(i||0)*1.9))*(k||6);
// yuvarlak artı/eksi düğmesi ve taş blok
const dgm=(x,b,t,o)=>kutuCiz(x,b,t,(o&&o.fs)||26,Object.assign({bg:"#fffaf0",line:"#7c5cff"},o||{}));
function tasBlok(x,b,o){o=o||{};x.save();if(o.al!=null)x.globalAlpha*=o.al;x.fillStyle="rgba(50,35,15,.28)";x.beginPath();x.roundRect(b.x+1,b.y+4,b.w,b.h,o.r||9);x.fill();const g=x.createLinearGradient(0,b.y,0,b.y+b.h),c=o.c||["#e6dcc6","#c2b292"];g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);x.fillStyle=g;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,o.r||9);x.fill();x.strokeStyle=o.line||"#7d6b4a";x.lineWidth=o.lw||2;x.stroke();x.restore();if(o.t!=null)yaz(x,o.t,b.x+b.w/2,b.y+b.h/2+1,o.fs||20,o.col||"#3b2a14","900")}
const secHalka=(x,S,b)=>{x.save();x.strokeStyle="#7c5cff";x.lineWidth=3.5;x.setLineDash([8,5]);x.lineDashOffset=-S.t/3;x.beginPath();x.roundRect(b.x-3,b.y-3,b.w+6,b.h+6,12);x.stroke();x.restore()};
const orta=b=>({x:b.x+b.w/2,y:b.y+b.h/2});
// ---- kesir yazımı: pay üstte, çizgi, payda altta. o: {fs, tam, col}
function kesirY(x,p,q,cx,cy,o){o=o||{};const fs=o.fs||19,col=o.col||"#22314d";let dx=0;if(o.tam!=null){yaz(x,o.tam,cx-fs*.55,cy+1,fs*1.25,col,"900");dx=fs*.5}if(q==null){yaz(x,p,cx,cy+1,fs*1.35,col,"900");return}
  const w=Math.max(yazW(x,p,fs,"900"),yazW(x,q,fs,"900"))+6;yaz(x,p,cx+dx,cy-fs*.58,fs,col,"900");yaz(x,q,cx+dx,cy+fs*.66,fs,col,"900");x.save();x.strokeStyle=col;x.lineWidth=2.6;x.lineCap="round";x.beginPath();x.moveTo(cx+dx-w/2,cy);x.lineTo(cx+dx+w/2,cy);x.stroke();x.restore()}
const kesT=k=>k.q==null?String(k.p):(k.tam!=null?k.tam+" tam ":"")+k.p+"/"+k.q;
// bayrak: direk (px,gy) noktasına dikilir, kartında kesir
function bayrakK(x,px,gy,k,o){o=o||{};const h=o.h||78,w=o.w||38,y=gy-h;x.save();x.strokeStyle="#6b3d14";x.lineWidth=4;x.lineCap="round";x.beginPath();x.moveTo(px,gy);x.lineTo(px,y+6);x.stroke();x.restore();const b={x:px-w/2,y:y,w,h:50};kart(x,b,"",12,{bg:o.bg||"#fffdf2",line:o.line||"#e8590c",lw:o.lw||2.6});kesirY(x,k.p,k.q,px,y+25,{fs:k.tam!=null?17.3:18,tam:k.tam,col:o.col||"#7a2e00"})}
// =====================================================================================
// 2. sınıf 1 Şubat · YUVA DİZİSİ (dinodizi), MAT.2.2.4: çocuk kayalı kumda sıra × yuva dikdörtgeni açar, her yumurtaya bir yuva düşer.
// Yanlışta kum yuvaları kapatır, yumurtalar hasıra döner: az mı çok mu görünmez. İlk iki turda bir kural, son ikide kayalar tek biçime yer bırakır.
// =====================================================================================
function dzBicim(kaya,n){const L=[],dolu=new Set(kaya);for(let h=1;h<=6;h++){if(n%h)continue;const w=n/h;if(w>6)continue;let v=null;for(let r0=0;r0+h<=6&&!v;r0++)for(let c0=0;c0+w<=6&&!v;c0++){let t=true;for(let i=0;i<h&&t;i++)for(let j=0;j<w&&t;j++)if(dolu.has((r0+i)*6+c0+j))t=false;if(t)v=[r0,c0]}if(v)L.push({h,w,yer:v})}return L}
yap("dinodizi",{sinif:2,gorev:"Her yumurtaya bir yuva aç",ad:["Yuva Dizisi","🥚"],serit:["#a8d070","#7fb552"],ozY:0,
  ek:{X0:10,Y0:34,C:43,N:6,
    hucre(p,kis){let c=Math.floor((p.x-this.X0)/this.C),r=Math.floor((p.y-this.Y0)/this.C);if(kis){c=clamp(c,0,5);r=clamp(r,0,5)}return c<0||r<0||c>5||r>5?null:{c,r}},
    dik(q){if(!q.k0)return null;const c0=Math.min(q.k0.c,q.k1.c),c1=Math.max(q.k0.c,q.k1.c),r0=Math.min(q.k0.r,q.k1.r),r1=Math.max(q.k0.r,q.k1.r);return{c0,c1,r0,r1,w:c1-c0+1,h:r1-r0+1}},
    kayali(f,d){return f.kaya.filter(k=>{const c=k%6,r=(k-c)/6;return c>=d.c0&&c<=d.c1&&r>=d.r0&&r<=d.r1})},
    mz(c,r){return{x:this.X0+(c+.5)*this.C,y:this.Y0+(r+.5)*this.C}},
    hasir(i){let j=0,k=i;while(k>=(j%2?4:5)){k-=j%2?4:5;j++}return{x:292.7+k*18.4+(j%2?9.2:0),y:206+j*20}}},
  bos:()=>({k0:null,k1:null,ilk:null}),
  hazir(f,c){const d=this.dik(c);if(!d||(d.w===1&&d.h===1))return"Önce parmağını kaydır, birkaç yuva aç.";if(this.kayali(f,d).length)return"Kayanın olduğu yere yuva açılmaz.";return null},
  bak(f,c){const d=this.dik(c),ku=f.kural,k=d.w*d.h,duz=!ku||(ku.tur==="sira"?d.h===ku.v:d.w===ku.v),dk=!!ku&&!duz&&(ku.tur==="sira"?d.w===ku.v:d.h===ku.v),ok=k===f.n&&(duz||dk);return{ok,d,dk,sure:ok?k*5+Math.max(d.h,d.w)*8+30:96,yan:"Bu tarla olmadı, kum yuvaları kapattı."}},
  down(p,S,f,c){const h=this.hucre(p);if(!h)return;const d=this.dik(c);
    if(c.ilk){c.k0=c.ilk;c.k1=h;c.ilk=null}
    else if(d&&(d.w>1||d.h>1)&&(h.c===d.c0||h.c===d.c1)&&(h.r===d.r0||h.r===d.r1)){c.k0={c:h.c===d.c0?d.c1:d.c0,r:h.r===d.r0?d.r1:d.r0};c.k1=h}
    else c.k0=c.k1=h;
    S.tut=1;ses("pop")},
  move(p,S,f,c){if(!S.tut)return;const h=this.hucre(p,true);if(h.c!==c.k1.c||h.r!==c.k1.r){c.k1=h;ses("pop")}},
  up(p,S,f,c){if(!S.tut)return;S.tut=null;const d=this.dik(c);c.ilk=d&&d.w===1&&d.h===1?c.k0:null},
  yon(f,c){const d=this.dik(c);return!d?"Parmağını kumda kaydır, yuvaları aç.":d.w===1&&d.h===1?"Şimdi karşı köşeye dokun.":"Her yumurtaya bir yuva var mı?"},
  bekle:"Anne tarlaya bakıyor…",
  zemin(x,W,H){manzara(x,W,H,{ufuk:0,gok:["#a9d173","#a9d173"],yer:["#b4d97c","#8fc05c"]});const X=this.X0,Y=this.Y0,C=this.C,N=6;
    x.fillStyle="rgba(70,120,40,.35)";for(let i=0;i<26;i++){const px=(i*83+14)%W,py=12+(i*47)%300;x.beginPath();x.moveTo(px,py);x.lineTo(px+2,py-6);x.lineTo(px+4,py);x.closePath();x.fill()}
    x.fillStyle="#efd49a";x.beginPath();x.roundRect(X-6,Y-6,N*C+12,N*C+12,14);x.fill();x.strokeStyle="#c89f5a";x.lineWidth=2;x.stroke();
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){x.fillStyle=(r+c)%2?"#f6e2b4":"#ecd29a";x.beginPath();x.roundRect(X+c*C+1.5,Y+r*C+1.5,C-3,C-3,8);x.fill()}
    x.fillStyle="rgba(60,40,15,.22)";x.beginPath();x.roundRect(283,158,93,136,12);x.fill();x.fillStyle="#f2dca6";x.beginPath();x.roundRect(283,153,93,138,12);x.fill();x.save();x.clip();x.strokeStyle="rgba(190,140,60,.35)";x.lineWidth=1.4;for(let j=0;j<16;j++){x.beginPath();for(let px=283;px<=376;px+=6)x.lineTo(px,184+j*7.4+((px-283)/6%2?1.6:-1.6));x.stroke()}x.fillStyle="#a5692d";x.fillRect(283,153,93,26);x.restore();x.beginPath();x.roundRect(283,153,93,138,12);x.strokeStyle="#a87833";x.lineWidth=2;x.stroke()},
  ciz(x,S,f,c,D){const C=this.C,X=this.X0,Y=this.Y0,a=D.a,an=D.an,el=D.el,ok=D.ok,d=an?an.d:this.dik(c),ky=d?this.kayali(f,d):[],kum0=an&&!an.ok?yum((el-34)/30):0;
    const dk=!!(an&&an.dk),boy=d?(dk?d.h:d.w):1,sir=d?(dk?d.w:d.h):1,goz=i=>dk?this.mz(d.c0+Math.floor(i/boy),d.r0+i%boy):this.mz(d.c0+i%boy,d.r0+Math.floor(i/boy)); // dk: sıralar yukarıdan aşağı
    const varis=k=>k*5+Math.floor(k/boy)*8+14;
    if(!d){const u=(S.t%150)/150,e=yum(u*1.6),g=f.gos;x.save();x.globalAlpha=u<.8?.8:(1-u)*4;x.fillStyle="rgba(124,92,255,.2)";const gx=X+g[0]*C,gy=Y+g[1]*C,gw=C*(1+e);x.beginPath();x.roundRect(gx+2,gy+2,gw-4,gw-4,9);x.fill();x.strokeStyle="#7c5cff";x.lineWidth=2.5;x.setLineDash([7,6]);x.stroke();x.restore();spr(x,"e_1f446",gx+gw-6,gy+gw+6,30)}
    if(d){x.save();if(an&&!an.ok)x.translate(Math.sin(S.t/2)*2*a*(1-kum0),0);for(let r=d.r0;r<=d.r1;r++)for(let q=d.c0;q<=d.c1;q++){const m=this.mz(q,r);if(!f.kaya.includes(r*6+q))yuva(x,m.x,m.y+2,39)}
      x.strokeStyle=ky.length?"#e5281e":ok?"#1f7a55":"#7c5cff";x.lineWidth=3;if(!an)x.setLineDash([8,6]);x.beginPath();x.roundRect(X+d.c0*C+1,Y+d.r0*C+1,d.w*C-2,d.h*C-2,10);x.stroke();x.restore()}
    // kum yuvaları kapatır
    if(kum0>0&&d){x.save();x.globalAlpha=kum0;x.fillStyle="#f1dcaa";x.beginPath();x.roundRect(X+d.c0*C,Y+d.r0*C,d.w*C,d.h*C,10);x.fill();x.fillStyle="rgba(190,150,80,.5)";for(let i=0;i<d.w*d.h*3;i++){const px=X+d.c0*C+6+(i*37+S.t*.8*a)%(d.w*C-12),py=Y+d.r0*C+8+(i*53)%(d.h*C-14);x.beginPath();x.ellipse(px,py,5,2.2,0,0,PI2);x.fill()}x.restore()}
    f.kaya.forEach(k=>{const q=k%6,r=(k-q)/6,m=this.mz(q,r),vur=ky.includes(k);golge(x,m.x,m.y+16,34);sprG(x,"hr_rock",m.x+(vur?Math.sin(S.t/3)*1.6*a:0),m.y+17,35,{yon:"w",flip:(k%2)===1})});
    if(d&&!ok&&!an)hap(x,"yan yana "+d.w+", alt alta "+d.h+" yuva",139,15,17.5,"#5b3fd6","#fff");
    let say=0;
    for(let i=0;i<f.n;i++){const s=this.hasir(i),yeni=f.eski&&i>=f.eski&&D.bas<60?Math.max(0,Math.sin((D.bas-(i-f.eski)*5)/9))*7*a:0;let px=s.x,py=s.y,h=22;
      if(an&&an.ok){const u=yum((el-varis(i)+14)/14);if(u>0){const m=goz(i),q=Math.round((m.x-X)/C-.5),r=Math.round((m.y-Y)/C-.5);px=ara(s.x,m.x,u);py=ara(s.y,m.y+11,u)-Math.sin(u*Math.PI)*34;h=ara(22,27,u);if(u>=1){say=i+1;if(ok&&!f.son)py-=Math.abs(Math.sin(D.okt/8+q*.8+r*.6))*5*a;if(ok&&f.son){const e=D.okt-(i%boy+Math.floor(i/boy))*4;if(e>10){const z=yum((e-10)/14);x.save();x.beginPath();x.rect(m.x-22,m.y-34,44,47);x.clip();dn(x,["dino_g","dino_b","dino_p","dino_r"][(q+r)%4],m.x,m.y+12+(1-z)*24,31,{golge:false,sag:true,zip:Math.abs(Math.sin(e/9))*4*a*z});x.restore();continue}}}}}
      const kip=!an&&!yeni?Math.sin(S.t/9+i*1.3)*.16*a:D.yan||(an&&!an.ok)?Math.sin(S.t/2.4+i)*.12*a:0;yumurta(x,px,py-yeni-(!an?Math.max(0,Math.sin(S.t/15+i*2.1))*4*a:0),h,{rot:kip})}
    if(an&&an.ok){if(say>an.son){an.son=say;if(say%boy===0)tin(400+say*22)}
      for(let j=0;j<sir;j++){const t=(j+1)*boy;if(say<t)continue;const m=goz(t-1);x.save();x.fillStyle="#1f7a55";x.beginPath();x.arc(m.x+12,m.y+10,14,0,PI2);x.fill();x.strokeStyle="#fff";x.lineWidth=2;x.stroke();x.restore();yaz(x,t,m.x+12,m.y+11,17.3,"#fff","900")}}
    uzunDino(x,"dino_o",f.kural&&!ok?333:332,148,98,(D.yan?66:f.kural&&!ok?70:86)+Math.sin(S.t/(ok?7:18))*(ok?6:7)*a,{zip:ok?Math.abs(Math.sin(D.okt/8))*6*a:0});
    if(f.kural&&!ok){const t=f.kural.tur==="sira"?[f.kural.v+" sıra","olsun"]:["her sıra","da "+f.kural.v+" yuva"];const L=f.kural.tur==="sira"?t:["sırada",f.kural.v+" yuva"];x.save();x.fillStyle="#fff";x.strokeStyle="#d8cff5";x.lineWidth=1.5;x.beginPath();x.roundRect(286,4,90,44,11);x.fill();x.stroke();x.beginPath();x.moveTo(300,47);x.lineTo(306,58);x.lineTo(313,47);x.closePath();x.fill();x.restore();yaz(x,L[0],331,17,17.3,"#a34a00","900");yaz(x,L[1],331,36,17.3,"#a34a00","900")}
    if(ok&&!f.son)[0,1,2].forEach(k=>{const m=this.mz(d.c0+[0,d.w-1,d.w>>1][k],d.r0);ucus(x,"e_2665",m.x-6,Math.max(m.y-16,62),D.okt+k*23,1,20)});
    yaz(x,"yumurta",329.5,167,17.5,"#fff","900");
    if(ok){const u=yum((D.okt-20)/16);if(u>0){x.save();x.globalAlpha=u;x.fillStyle="#1f7a55";x.beginPath();x.roundRect(287,183,85,102,12);x.fill();yaz(x,sir+" × "+boy,329.5,214,27,"#fff","900");yaz(x,"= "+f.n,329.5,252,30,"#fff","900");x.restore()}}},
  uret(r){const kayaSec=(n,adet,ist)=>{for(let d=0;d<4000;d++){const K=karis(r,Array.from({length:36},(_,i)=>i)).slice(0,adet).sort((p,q)=>p-q),B=dzBicim(K,n);if(ist(B,K))return{K,B}}throw new Error("kaya "+n)};
    const yakin=(K,n)=>[n-3,n-2,n-1,n+1,n+2,n+3,n+4].filter(m=>m>3&&dzBicim(K,m).some(b=>b.h>1&&b.w>1)).length>=3;
    const n1=6,ek2=sec(r,[2,4]),n2=n1+ek2,w2=2,h2=n2/w2,n3=12,n4=sec(r,[15,18]),tek=(B,K,n)=>B.length===1&&B[0].h>1&&B[0].w>1&&yakin(K,n);
    const A1=kayaSec(n1,4,B=>B.some(b=>b.h===2&&b.w===3)),A2=kayaSec(n2,5,B=>B.some(b=>b.h===h2&&b.w===w2)),A3=kayaSec(n3,7,(B,K)=>tek(B,K,n3)&&B[0].h!==2&&B[0].w!==w2&&B[0].h!==h2),A4=kayaSec(n4,7,(B,K)=>tek(B,K,n4)&&B[0].h!==A3.B[0].h&&B[0].w!==A3.B[0].w);
    const gos=K=>{for(let r0=1;r0<4;r0++)for(let c0=1;c0<4;c0++)if(![0,1,6,7].some(e=>K.includes(r0*6+c0+e)))return[c0,r0];return[1,1]};
    let T4=0;const T=(n,A,o)=>{const b=o.sek||A.B[0];return TUR(Object.assign({n,kaya:A.K,gos:gos(A.K),sr:b.h,yv:b.w,t:"Çarpma: eşit sıralar",a:"yuva-"+n,ansTxt:b.h+" sıra × "+b.w+" yuva = "+n+" yumurta",bul:["Her yumurtaya bir yuva düştü!","Bütün yumurtalar yerleşti!","Kayalara değmeden sığdı!","Yavrular çıkıyor!"][T4++]},o))};
    return[T(n1,A1,{sek:{h:2,w:3},kural:{tur:"sira",v:2},q:"Anne dino 2 eşit sıra yuva istiyor. Her yumurtaya bir yuva aç.",hint:"Yumurtaları say. Onları 2 eşit sıraya bölersen bir sırada kaç tane olur?"}),
      T(n2,A2,{sek:{h:h2,w:w2},eski:n1,kural:{tur:"sirada",v:w2},q:"Yeni yumurtalar geldi. Her sırada "+w2+" yuva olsun, boş yuva kalmasın.",hint:"Yumurtaları yeniden say. İkişer sayarak kaç sıra gerektiğini bul."}),
      T(n3,A3,{eski:n2,q:"Yumurtalar arttı. Kayalara değmeden eşit sıralar aç, boş yuva kalmasın.",hint:"Aynı sayı farklı eşit sıralarla dizilebilir. Hangi diziliş kayaların arasına sığar?"}),
      T(n4,A4,{eski:n3,son:1,q:"Yavrular çıkacak! Her yumurtaya bir yuva aç, tarla kayalara değmesin.",hint:"Hangi iki sayının çarpımı yumurta sayısını verir? Sığan çifti ara."})]},
  denet(f,i,F){const B=dzBicim(f.kaya,f.n);if(f.sr*f.yv!==f.n||f.n>100)return"çarpım";if(!B.some(b=>b.h===f.sr&&b.w===f.yv))return"sığmıyor";if(!f.kural&&B.length!==1)return"biçim "+B.length;if(i&&(f.sr===F[i-1].sr||f.yv===F[i-1].yv))return"aynı en ya da boy";if(i&&f.eski!==F[i-1].n)return"zincir";return null}});
// =====================================================================================
// 2. sınıf 11 Şubat · YUMURTA YUVALARI (tsub2yuva), MAT.2.2.4: eşit yuvalardaki yumurtaların tamamı, boş göz kalmadan kutulara sığacak.
// Çocuk toplamı yuvalardan bulur (kaç yuva, yuvada kaç yumurta), kutuları istediği gibi seçer; toplamı tutan her seçim doğrudur.
// Yanlışta kapaklar kapanır, kızak yerinden oynamaz: kutuların fazla mı eksik mi olduğu görünmez.
// =====================================================================================
yap("tsub2yuva",{sinif:2,gorev:"Yumurtaları kutulara tam yerleştir",ad:["Yumurta Yuvaları","🪺"],serit:["#a8d070","#7fb552"],bekle:"Yumurtalar kutulara giriyor…",ozY:196,
  ek:{raf(f,i){return{x:14+i*122,y:264,w:108,h:52}},
    yk(f,i){const w=f.yer>5?44:58;return{x:88+i*(w+3),y:211,w,h:34}},
    yv(f,i){const n=f.yuva.length,sut=n>4?Math.ceil(n/2):n,r=n>4?Math.floor(i/sut):0,k=n>4&&r?n-sut:sut,c=i-r*sut;return{x:190+(c-(k-1)/2)*(sut>3?88:104),y:n>4?(f.kapali?78:66)+r*(f.kapali?70:76):98}},
    kutu(x,cx,cy,w,n,o){o=o||{};const sut=Math.ceil(n/2),h=w>90?42:32,cw=Math.min((w-8)/sut,h*.5);x.save();x.fillStyle="rgba(50,35,15,.25)";x.beginPath();x.roundRect(cx-w/2+1,cy-h/2+3,w,h,6);x.fill();x.fillStyle=o.kapak?"#c9a36a":"#d8b98a";x.beginPath();x.roundRect(cx-w/2,cy-h/2,w,h,6);x.fill();x.strokeStyle="#8a6534";x.lineWidth=2;x.stroke();
      if(!o.kapak)for(let i=0;i<n;i++){const r=i<sut?0:1,k=r?n-sut:sut,px=cx+((r?i-sut:i)-(k-1)/2)*cw,py=cy+(r?.24:-.24)*h;x.fillStyle="#7b5426";x.beginPath();x.ellipse(px,py,cw*.4,h*.2,0,0,PI2);x.fill();if(o.dolu>i)spr(x,"hr_egg",px,py-1,h*.42,{yon:"h"})}
      else{x.strokeStyle="rgba(110,75,30,.6)";x.beginPath();x.moveTo(cx-w/2+4,cy);x.lineTo(cx+w/2-4,cy);x.stroke()}x.restore()}},
  bos:()=>({k:[]}),
  hazir:(f,c)=>c.k.length?null:"Önce raftan kutu seç, kızağa koy.",
  bak(f,c){const t=c.k.reduce((s,v)=>s+v,0);return{ok:t===f.n,sure:t===f.n?120:96,yan:"Kutular yumurtalara uymadı, kızak kalkmadı."}},
  down(p,S,f,c){for(let i=0;i<3;i++)if(hit(p,this.raf(f,i),3)){if(c.k.length>=f.yer){soyle(S,"Kızakta yer kalmadı. Bir kutuya dokun, insin.");return}c.k.push(f.kutu[i]);S.vur=S.t;ses("pop");return}
    for(let i=c.k.length-1;i>=0;i--)if(hit(p,this.yk(f,i),4)){c.k.splice(i,1);ses("pop");return}},
  yon:(f,c)=>c.k.length?"Kızaktaki kutuya dokunursan iner.":"Raftaki kutulardan seç, kızağa koy.",
  zemin(x,W,H,f){manzara(x,W,H,{ufuk:34,gok:["#a5d8f0","#e8f6ee"],tepe:["#a9cf86","#93c26e"],tb:16,yer:["#e9d59b","#cfae6b"],leke:"rgba(140,100,40,.22)"});x.fillStyle="#8a5526";x.fillRect(0,300,W,22);x.fillStyle="#b87c42";x.fillRect(0,297,W,8);x.fillStyle="rgba(120,85,35,.25)";x.fillRect(0,249,W,3)},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,el=D.el;bulutlar(x,S,a,16,2);const git=D.ok?yum((D.okt-8)/90)*-400:0,n=f.yuva.length;
    let u0=0;f.yuva.forEach((k,i)=>{const b=this.yv(f,i),w=k>4?76:70,kap=f.kapali&&i&&!D.ok;yuva(x,b.x,b.y,w);const yeni=f.yeni!=null&&i>=f.yeni&&D.bas<50?(1-yum(D.bas/30))*-60:0;
      for(let j=0;j<k;j++){const ust=k>3?Math.floor(k/2):0,r=j<ust?0:1,m=r?k-ust:ust,px=b.x+((r?j-ust:j)-(m-1)/2)*17,py=b.y+(ust?(r?11:-2):7)+yeni,uc=an&&an.ok?yum((el-u0*2.2-10)/20):0;u0++;if(kap)continue;if(uc>=1)continue;const hx=ara(px,88+(u0*31)%230,uc),hy=ara(py,228,uc)-Math.sin(uc*Math.PI)*26;yumurta(x,hx,hy+(an?0:-Math.max(0,Math.sin(S.t/14+i*1.7+j))*3*a),23,{rot:Math.sin(S.t/12+i+j*2)*.1*a})}
      if(kap&&!(an&&an.ok&&el>6)){[[-14,-3,-.5],[13,-4,.5],[0,5,0]].forEach((q,j)=>spr(x,"hr_herb",b.x+q[0],b.y+q[1]+Math.sin(S.t/19+i+j)*1.6*a,40,{rot:q[2]}));}});
    if(f.kapali&&!an)hap(x,"Hepsinde aynı sayıda yumurta var",190,n>4?31:44,17.3,"#5b3fd6","#fff");
    // kızak ve dino
    const cek=an&&!an.ok&&el>30?Math.sin(S.t/2.5)*3*a:0,gx=git;x.save();x.translate(gx,0);const yw=f.yer*((f.yer>5?44:58)+3)+6;x.strokeStyle="#6b3d14";x.lineWidth=5;x.lineCap="round";x.beginPath();x.moveTo(84,252);x.lineTo(84+yw,252);x.stroke();x.fillStyle="#c98d4b";x.beginPath();x.roundRect(82,244,yw,7,3);x.fill();x.strokeStyle="#6b3d14";x.lineWidth=1.6;x.stroke();
    x.strokeStyle="#8a5a2b";x.lineWidth=2.5;x.beginPath();x.moveTo(62+cek,232);x.quadraticCurveTo(74,243,84,247);x.stroke();
    for(let i=0;i<f.yer;i++){const b=this.yk(f,i),v=c.k[i];if(v==null){x.strokeStyle="rgba(120,85,35,.55)";x.lineWidth=1.8;x.setLineDash([5,4]);x.beginPath();x.roundRect(b.x+1,b.y,b.w-2,b.h-2,6);x.stroke();x.setLineDash([]);continue}const m=orta(b),ds=S.vur&&i===c.k.length-1&&S.t-S.vur<12?-(12-(S.t-S.vur))*2:0;this.kutu(x,m.x+(D.an&&!an.ok&&el>30?Math.sin(S.t/2+i)*1.4*a:0),m.y+ds,b.w-1,v,{kapak:an&&(an.ok?el>105:el>22),dolu:an&&an.ok?Math.floor(clamp((el-24)/70,0,1)*v):0})}
    dn(x,"dino_b",40+cek,252,50,{yur:D.ok||(an&&el>30)?S.t/3:null,zip:D.ok?0:sek(S,0,5)*a});x.restore();
    if(!an)f.kutu.forEach((k,i)=>{const b=this.raf(f,i),m=orta(b);x.save();x.fillStyle="#fff7e0";x.strokeStyle="#7c5cff";x.lineWidth=2;x.beginPath();x.roundRect(b.x,b.y-3,b.w,b.h,10);x.fill();x.stroke();x.restore();this.kutu(x,m.x,m.y-3,94,k)});else f.kutu.forEach((k,i)=>{const m=orta(this.raf(f,i));this.kutu(x,m.x,m.y-1,94,k)});
    if(D.ok)ucus(x,"e_2665",190,170,D.okt,3,20)},
  uret(r){for(let d=0;d<5000;d++){const m=ri(r,3,4),k1=ri(r,3,4),n1=m*k1,y2=2,n2=(m+y2)*k1,m3=2,k3=5,n3=n2-2*k1+m3*k3+0,m4=ri(r,5,6),k4=ri(r,3,5),n4=m4*k4;
      // 1–3. turda rafta yuva boyunda kutu yok: her yuvaya bir kutu koymak yetmesin, toplam bulunsun
      const K1=k1===3?[4,5,6]:[3,5,6],K2=k1===3?[4,5,7]:[3,5,7],K3=k1===3?sec(r,[[2,4,7],[4,6,7]]):[3,6,7],K4=sec(r,[[4,6,8],[5,6,8],[4,5,8],[5,6,10],[3,8,10]]);
      const kac=(n,K,yer)=>{let s=0;const g=(k,t,i)=>{if(t===n)s++;if(k===yer||t>=n)return;for(let j=i;j<3;j++)g(k+1,t+K[j],j)};g(0,0,0);return s};
      const yuv=(p,k)=>Array(p).fill(k);if(n1===9||n2>24||n4<18||n4===n2||n4===n3||n3===n2||k4===k1)continue;
      const F=[TUR({yuva:yuv(m,k1),kutu:K1,yer:6,n:n1,ansTxt:m+" × "+k1+" = "+n1+" yumurta",q:"Yuvalardaki bütün yumurtalar kutulara sığsın, boş göz kalmasın. Kutuları seç.",hint:"Kaç yuva var, her yuvada kaç yumurta var? Eşit eşit topla."}),
        TUR({yuva:yuv(m+y2,k1),yeni:m,kutu:K2,yer:6,n:n2,ansTxt:(m+y2)+" × "+k1+" = "+n2+" yumurta",q:"İki yuva daha bulundu. Hepsini alan, boş göz bırakmayan kutuları seç.",hint:"Yeni yuvalar da aynı sayıda. Önceki toplamın üstüne iki yuva daha say."}),
        TUR({yuva:yuv(m,k1).concat(yuv(m3,k3)),yeni:m,kutu:K3,yer:6,n:n3,ansTxt:m+" × "+k1+" + "+m3+" × "+k3+" = "+n3+" yumurta",q:"Kızak iki yuvayı götürdü, iki büyük yuva geldi. Tam uyan kutuları seç.",hint:"Küçük yuvaları ayrı, büyük yuvaları ayrı say. Sonra ikisini topla."}),
        TUR({yuva:yuv(m4,k4),kapali:1,kutu:K4,yer:4,n:n4,ansTxt:m4+" × "+k4+" = "+n4+" yumurta",q:"Kızakta 4 kutuluk yer var. Örtülü yuvalara da tam uyan kutuları seç, boş göz kalmasın.",hint:"Açık yuvayı say. Örtülü yuvaların hepsinde de o kadar yumurta var."})];
      if(!F.every(f=>kac(f.n,f.kutu,f.yer)>=(f.kapali?1:2))||F.some(f=>f.kutu.some(k=>k*f.yer===f.n)))continue;F.forEach((f,i)=>{f.a="kutu-"+f.n;f.t="Çarpma: eşit gruplar";f.bul=["Açıkta yumurta kalmadı!","Hepsi tam sığdı!","Büyük yuvalar da yerleşti!","Kızak yola çıktı!"][i]});return F}throw new Error("yuva yok")},
  denet(f){const t=f.yuva.reduce((s,v)=>s+v,0);return t!==f.n||t>30?"toplam "+t:!f.kapali&&f.kutu.some(k=>f.yuva.includes(k))?"yuva boyunda kutu":f.yuva.length>7?"yuva":null}});
// =====================================================================================
// 2. sınıf 14 Şubat · YAPRAK PAYLAŞ (tsub2yaprak), MAT.2.2.4: bir dinonun yediği yaprak verilir, çocuk sarmaşığı o boyda demetlere keser, kaç dinonun doyduğu çıkar (gruplama).
// 3. turda bir dinonun yediği iki öğünden, 4. turda çift dinodan bulunur. Paylaştırma fpar2'dedir (16 Şubat).
// Yanlışta demetler sarmaşığa geri bağlanır; hangi demetin uymadığı söylenmez. Bölünen en çok 20.
// =====================================================================================
yap("tsub2yaprak",{sinif:2,gorev:"Dinolara yetecek demetleri kes",ad:["Yaprak Paylaş","🌿"],serit:["#a8d070","#7fb552"],bekle:"Dinolar demetleri sayıyor…",
  ek:{y(i){return i<10?{x:28+i*36,y:52}:{x:352-(i-10)*36,y:128}},ar(i){const p=this.y(i),q=this.y(i+1);return i===9?{x:370,y:90}:{x:(p.x+q.x)/2,y:p.y}},
    dem(f,c){const L=[];let s=[];for(let i=0;i<f.n;i++){s.push(i);if(c.k[i]||i===f.n-1){L.push(s);s=[]}}return L},
    dx(f,j,n){if(f.cift){const k=n/2;return 190+(Math.floor(j/2)-(k-1)/2)*Math.min(112,364/k)+(j%2-.5)*38}return 190+(j-(n-1)/2)*Math.min(120,336/n)}},
  bos:()=>({k:{}}),
  hazir:(f,c)=>Object.values(c.k).some(v=>v)?null:"Önce iki yaprağın arasına dokun, sarmaşığı kes.",
  bak(f,c){const L=this.dem(f,c),ok=L.length===f.dem&&L.every(s=>s.length===f.boy);return{ok,L,sure:ok?112:96,yan:"Demetler uymadı, sarmaşığa geri bağlandı."}},
  down(p,S,f,c){let en=-1,uz=30;for(let i=0;i<f.n-1;i++){const m=this.ar(i),d=Math.max(Math.abs(p.x-m.x),Math.abs(p.y-m.y)*.62);if(d<uz){uz=d;en=i}}if(en>=0){c.k[en]=!c.k[en];S.vur={i:en,t:S.t};ses("pop")}},
  yon:(f,c)=>Object.values(c.k).some(v=>v)?"Kestiğin yere yine dokunursan bağlanır.":"İki yaprağın arasına dokun, kes.",
  zemin(x,W,H){manzara(x,W,H,{ufuk:226,gok:["#a5d8f0","#ecf7e6"],tepe:["#a9cf86","#8fbf6a"],tb:34,yer:["#a5cf72","#83b956"],leke:"rgba(60,100,40,.2)"});[3,371].forEach(X=>{x.fillStyle="#7a4a22";x.fillRect(X,34,7,214);x.fillStyle="#9a6431";x.fillRect(X,34,3,214)});x.fillStyle="#8a5526";x.beginPath();x.roundRect(0,26,380,10,4);x.fill();x.strokeStyle="#b98d5b";x.lineWidth=2;[64,140].forEach(y=>{x.beginPath();x.moveTo(6,y);x.lineTo(374,y);x.stroke()})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this,L=this.dem(f,c),bagla=an&&!an.ok?yum((D.el-58)/30):0;if(!ok)kelebek(x,S,a,190,194,24);
    // sarmaşık sapı
    x.save();x.lineCap="round";const ayr=an&&an.ok?yum((D.el-6)/16):0;for(let i=0;i<f.n-1;i++){if(ayr>.9)break;const p=T.y(i),q=T.y(i+1),kes=c.k[i];x.strokeStyle="#5a8a2e";x.lineWidth=5;const ciz=(u0,u1)=>{x.beginPath();for(let u=u0;u<=u1+.001;u+=.1){const m=i===9?{x:352+Math.sin(u*Math.PI)*20,y:ara(52,128,u)+10}:{x:ara(p.x,q.x,u),y:p.y+10+Math.sin(u*Math.PI)*3};u===u0?x.moveTo(m.x,m.y):x.lineTo(m.x,m.y)}x.stroke()};x.globalAlpha=1-ayr;if(kes&&bagla<1){ciz(0,.24+.26*bagla);ciz(.76-.26*bagla,1)}else ciz(0,1)}x.restore();
    // dinolar
    const grp=f.cift?2:1,nd=L.length*grp,dh=nd>7?40:nd>6?46:56;
    if(an&&an.ok)for(let j=0;j<nd;j++){const u=yum((D.el-10-j*4)/16);dn(x,["dino_b","dino_o","dino_p","dino_g","dino_r"][j%5],T.dx(f,j,nd),278,dh*u+1,{sag:j%2===0,zip:ok?Math.abs(Math.sin(D.okt/8+j))*8*a:an?0:sek(S,j,7)*a,golge:u>.5})}
    else{sprG(x,"hr_rock",190,316,104,{yon:"w"});x.fillStyle="#2f2620";x.beginPath();x.ellipse(190,300,30,22,0,Math.PI,PI2);x.fill();[176,204].forEach((q,i)=>{x.fillStyle="#fff";x.beginPath();x.arc(q,290,5.5,0,PI2);x.fill();x.fillStyle="#22314d";x.beginPath();x.arc(q+Math.sin(S.t/25)*2.4,290,2.8,0,PI2);x.fill()});if(D.yan)yazK(x,"?",190,262+Math.sin(S.t/9)*3,26,"#d9480f","#fff",5)}
    // yapraklar
    L.forEach((s,j)=>s.forEach((i,k)=>{const p=T.y(i);let px=p.x,py=p.y,sz=31;if(an&&an.ok){const u=yum((D.el-14-j*5)/26),pay=f.boy/grp,di=j*grp+Math.floor(k/pay),q=k%pay,gx=T.dx(f,di,nd)+(q%3-(Math.min(3,pay-Math.floor(q/3)*3)-1)/2)*(nd>5?15:20),gy=309-Math.floor(q/3)*16;px=ara(p.x,gx,u);py=ara(p.y,gy,u)-Math.sin(u*Math.PI)*24;sz=ara(31,nd>5?18:21,u);if(ok){const y=yum((D.okt-16-(pay-1-q)*20)/14);if(y>=1)return;sz*=1-y;py-=y*22}}else if(an){px+=Math.sin(S.t/2.5+j)*2*a*(1-bagla)}
      spr(x,"hr_maple_leaf",px,py,sz,{renk:"yaprak",rot:(an&&an.ok?0:Math.sin(S.t/14+i*.9)*.2*a)+(i%2?.25:-.2)})}));
    // kesikler
    if(!(an&&an.ok)&&bagla<1)for(let i=0;i<f.n-1;i++)if(c.k[i]){const m=T.ar(i),v=S.vur&&S.vur.i===i?Math.max(0,1-(S.t-S.vur.t)/10):0;spr(x,"e_2702",i===9?352:m.x,m.y+(i===9?0:27)-v*10,24,{rot:v*.5,al:1-bagla})}
    if(!an&&!Object.values(c.k).some(v=>v)){const m=T.ar(Math.floor(S.t/80)%8+0);spr(x,"e_2702",m.x,m.y+30+Math.sin(S.t/8)*4,28,{al:.55})}
    if(ok)ozet(x,f.ansTxt,190,182,19)},
  uret(r){for(let d=0;d<2000;d++){const b1=ri(r,3,4),k1=ri(r,3,4),b2=sec(r,[2,3,5]),k2=ri(r,3,7),[s,g]=sec(r,[[1,3],[1,4],[2,3]]),b3=s+g,k3=ri(r,3,5),[bir,k4]=sec(r,[[2,3],[2,4],[3,3]]),b4=2*bir,n1=b1*k1,n2=b2*k2,n3=b3*k3,n4=b4*k4;
      if(b1===b2||b2===b3||b3===b4||n2<=n1||n2>20||n3>20||n3<14||new Set([n1,n2,n3,n4]).size<4)continue;
      const T=(n,k,boy,o)=>TUR(Object.assign({n,dem:k,boy,cift:0,a:"demet-"+k+"x"+boy,t:"Gruplama ile bölme",ansTxt:n+" ÷ "+boy+" = "+k+" dino"},o));
      return[T(n1,k1,b1,{q:"Her dino "+b1+" yaprak yer. Sarmaşığı kes, her demet bir dinonun yemeği olsun.",hint:"Bir dino kaç yaprak yiyor? O kadar say, kes, sonra yeniden say.",bul:k1+" dino doydu!"}),
        T(n2,k2,b2,{q:"Yeni sarmaşık daha uzun. Şimdi gelen her dino "+b2+" yaprak yer, demetleri kes.",hint:"Kestiğin demetleri tek tek say. Hepsi bir dinonun yediği kadar mı?",bul:k2+" dino doydu, yaprak artmadı!"}),
        T(n3,k3,b3,{q:"Her dino sabah "+s+", akşam "+g+" yaprak yer. Her demet bir dinonun günlük yemeği olsun.",hint:"Bir dino bütün gün kaç yaprak yer? Önce sabahla akşamı topla.",bul:"Günlük yemek "+k3+" dinoya yetti!"}),
        T(n4,k4,b4,{cift:1,q:"Dinolar çift geziyor, her dino "+bir+" yaprak yer. Her demet bir çiftin yemeği olsun.",hint:"Bir çift toplam kaç yaprak yer? Önce onu bul, sonra kes.",ansTxt:n4+" ÷ "+b4+" = "+k4+" çift",bul:k4+" çift dino birlikte doydu!"})]}throw new Error("yaprak yok")},
  denet:(f,i,F)=>f.n>20||f.dem*f.boy!==f.n||(f.dem>5&&f.boy>5)?"bölme":i&&F[i-1].boy===f.boy?"aynı boy":null});
// =====================================================================================
// 2. sınıf 18 Şubat · FOSİL KAZISI (r2kaz2), MAT.2.2.4: her kazı alanında sıralar eşit; çocuk kaç sıra kazılacağını seçer, çıkan fosiller istenen sayı olsun.
// Birden çok doğru seçim olur (ör. 14 = 2 sıra 5 + 2 sıra 2). Yanlışta kum alanları kapatır; çıkan fosil sayısı görünmez.
// =====================================================================================
yap("r2kaz2",{sinif:2,gorev:"Doğru sıraları kaz, fosilleri tamamla",ad:["Fosil Kazısı","⛏️"],serit:["#d9c08a","#b99658"],bekle:"Kazı ekibi çalışıyor…",
  ek:{al(f,i){const n=f.alan.length,w=n>2?122:150;return{x:190+(i-(n-1)/2)*(w+4)-w/2,y:62,w,h:196}},sr(f,i,j){const b=this.al(f,i);return{x:b.x+5,y:b.y+6+j*46,w:b.w-10,h:43}}},
  bos:f=>({k:f.alan.map(()=>[0,0,0,0])}),
  hazir:(f,c)=>c.k.some(L=>L.includes(1))?null:"Önce kazılacak sıraya dokun.",
  bak(f,c){const sy=c.k.map(L=>L.reduce((s,v)=>s+v,0)),t=sy.reduce((s,v,i)=>s+v*f.alan[i],0),sr=sy.reduce((s,v)=>s+v,0),ok=t===f.hed&&(!f.sira||sr===f.sira);if(ok)f.ansTxt=sy.map((n,i)=>n?n+" × "+f.alan[i]:"").filter(Boolean).join(" + ")+" = "+f.hed+" fosil";return{ok,sure:ok?116:96,yan:"Müze listesi tutmadı, kum alanı yeniden örttü."}},
  down(p,S,f,c){f.alan.forEach((v,i)=>{for(let j=0;j<4;j++)if(hit(p,this.sr(f,i,j),1)){c.k[i][j]=c.k[i][j]?0:1;S.vur={i,j,t:S.t};ses("pop")}})},
  yon:(f,c)=>c.k.some(L=>L.includes(1))?"Yine dokunursan sıra kazılmaz.":"Kazılacak sıralara dokun.",
  zemin(x,W,H,f){manzara(x,W,H,{ufuk:54,gok:["#a5d8f0","#fdf3dc"],tepe:["#d3bd86","#c2a565"],tb:20,yer:["#e6cd92","#c9a765"],leke:"rgba(130,95,40,.25)"});f.alan.forEach((v,i)=>{const b=this.al(f,i);x.fillStyle="rgba(80,50,15,.3)";x.beginPath();x.roundRect(b.x,b.y+3,b.w,b.h,10);x.fill();x.fillStyle="#b98d55";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h-4,10);x.fill();x.strokeStyle="#7d5a2b";x.lineWidth=2.5;x.stroke()})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok;bulutlar(x,S,a,14,1);let s0=0;
    const b={x:134,y:4,w:196,h:50};kart(x,b,"",12,{bg:"#fff8e6",line:"#8a5526",lw:3});yaz(x,"müze",b.x+34,b.y+26,17.5,"#7a4d1f","900");yaz(x,f.hed,b.x+88,b.y+27,30,"#22314d","900");spr(x,"bone",b.x+122,b.y+26,26);if(f.sira)yaz(x,f.sira+" sıra",b.x+166,b.y+27,18,"#a13f00","900");
    f.alan.forEach((v,i)=>{for(let j=0;j<4;j++){const q=this.sr(f,i,j),se=c.k[i][j],u=an&&an.ok&&se?yum((D.el-8-s0*10)/16):0;if(an&&se)s0++;
      const g=x.createLinearGradient(0,q.y,0,q.y+q.h);g.addColorStop(0,u>.5?"#7d5a2b":se?"#ffe08a":"#f2dca6");g.addColorStop(1,u>.5?"#946b36":se?"#f2c14e":"#dfbf7e");x.fillStyle=g;x.beginPath();x.roundRect(q.x,q.y,q.w,q.h,8);x.fill();if(se&&!u){x.strokeStyle="#e8590c";x.lineWidth=3;x.stroke()}
      const ad=(q.w-8)/v;for(let k=0;k<v;k++){const px=q.x+4+ad*(k+.5),py=q.y+q.h/2;if(u>.5){spr(x,["bone","hr_spiral_shell","bone"][i],px,py-(u-.5)*8-(ok?Math.abs(Math.sin(D.okt/8+k+j))*5*a:0),Math.min(29,ad-1),{al:clamp(u*2-1,0,1)})}
        else{const hz=!an?Math.sin(S.t/11+k*1.3+j+i*2)*1.4*a:0;x.fillStyle=se?"#d99a1e":"#c9a25c";x.beginPath();x.ellipse(px,py+3,Math.min(11.5,ad*.42),8.5+hz,0,0,PI2);x.fill();x.fillStyle="rgba(255,255,255,.35)";x.beginPath();x.ellipse(px-3,py-hz,4,2.4,-.4,0,PI2);x.fill()}}
      if(an&&!an.ok&&se&&D.el<60){x.save();x.globalAlpha=.8*(1-D.el/60);x.fillStyle="#f4e3b8";for(let k=0;k<4;k++){x.beginPath();x.arc(q.x+12+k*q.w/4,q.y+20-D.el*.3,6+D.el*.12,0,PI2);x.fill()}x.restore()}}});
    // kazı dinosu
    const gx=an?ara(30,322,clamp(D.el/90,0,1)):36+Math.sin(S.t/50)*8*a;dn(x,"dino_r",gx,316,54,{sag:true,yur:S.t/4,zip:ok?Math.abs(Math.sin(D.okt/8))*8*a:sek(S,0,5)*a});spr(x,"e_1f528",gx+41,277+Math.sin(S.t/(an?3:10))*5*a,30,{rot:Math.sin(S.t/(an?3:10))*.35*a});
    if(D.yan)yazK(x,"?",gx-26,268+Math.sin(S.t/9)*3,26,"#d9480f","#fff",5);
    if(ok)ozet(x,c.k.map((L,i)=>[L.reduce((s,v)=>s+v,0),f.alan[i]]).filter(q=>q[0]).map(q=>q[0]+" × "+q[1]).join(" + ")+" = "+f.hed,150,287,18);else if(!an)hap(x,"Her alanda sıralar eşit",226,290,17.5,"#7a4a22","#fff")},
  uret(r){for(let d=0;d<3000;d++){const A1=[2,5],[s1,s2]=[ri(r,1,4),ri(r,2,3)],h1=s1*2+s2*5,A2=[2,5,3],h2=h1+ri(r,4,8),A3=[3,4,5],h3=h2+ri(r,3,7),k3=ri(r,5,7),A4=[2,4,5],h4=h3+ri(r,1,6),k4=ri(r,7,9);
      const say=(A,h,k)=>{const R=[];const g=(i,t,s,L)=>{if(i===A.length){if(t===h&&(!k||s===k))R.push(L);return}for(let v=0;v<=4;v++)g(i+1,t+v*A[i],s+v,L.concat(v))};g(0,0,0,[]);return R};const R=[say(A1,h1),say(A2,h2),say(A3,h3,k3),say(A4,h4,k4)];if(h1<12||h2>25||h3>32||h4>40||R.some((q,i)=>!q.length||(i>1&&q.length>2))||h1%5===0||say(A3,h3).length<3||say(A4,h4).length<3)continue;
      const T=(alan,hed,i,o)=>{const q=R[i][0];return TUR(Object.assign({alan,hed,t:"Eşit sıralarla çarpma",a:"kazi-"+hed,ansTxt:q.map((n,j)=>n?n+" × "+alan[j]:"").filter(Boolean).join(" + ")+" = "+hed+" fosil"},o))};
      return[T(A1,h1,0,{q:"Müze "+h1+" fosil istiyor. Kazılacak sıraları seç, tam o kadar fosil çıksın.",hint:"Bir alanda her sırada 5, öbüründe 2 tümsek var. Seçtiğin sıralarda toplam kaç tümsek oldu?",bul:"Müzenin listesi tam!"}),
        T(A2,h2,1,{q:"Yeni alanda da fosil var. Şimdi "+h2+" fosil gerekiyor, sıraları seç.",hint:"Üç alanda sıralar farklı. Seçtiklerini topla. Eksik kalanı hangi sıra tamamlar?",bul:"Müzenin istediği sayı çıktı!"}),
        T(A3,h3,2,{sira:k3,q:"Ekip tam "+k3+" sıra kazacak. Toplam "+h3+" fosil çıkacak sıraları seç.",hint:"Önce fosil sayısını tut. Sonra kaç sıra seçtiğini say, ikisi de uymalı.",bul:"Hem fosil hem sıra sayısı tuttu!"}),
        T(A4,h4,3,{sira:k4,q:"Son kazı! Tam "+k4+" sıra kaz, müzeye "+h4+" fosil gönder.",hint:"Önce "+k4+" sıra seç, fosilleri say. Sayı tutmazsa bir sırayı başka alandan seç.",bul:"Müze doldu, harika kazı!"})]}throw new Error("kazı yok")},
  denet:f=>f.hed>100||f.alan.some(v=>v>5)?"sınır":null});
// =====================================================================================
// 2. sınıf 23 Şubat · TAŞ KÖPRÜ (r2tas2), MAT.2.1.4: ırmaktaki taşlar ritmik sayıyor, bazıları akıntıya kapılmış. Çocuk kıyıdaki taşlardan doğru
// olanları boşluklara yerleştirir. 4. turda kaçar sayıldığı söylenmez. Yanlışta konan taşlar kıyıya döner, hangisi olduğu söylenmez.
// =====================================================================================
yap("r2tas2",{sinif:2,gorev:"Eksik taşları koy, dino karşıya geçsin",ad:["Taş Köprü","🪨"],serit:["#a8d070","#7fb552"],bekle:"Dino taşlara basıyor…",
  ek:{ky(f,i){return{x:62+i*51.5,y:128+(i%2)*22}},hv(f,i){return{x:40+(i%6)*60-26,y:246,w:54,h:50}},
    tas(x,cx,cy,n,o){o=o||{};x.save();if(o.al!=null)x.globalAlpha*=o.al;x.fillStyle="rgba(20,60,80,.28)";x.beginPath();x.ellipse(cx+1,cy+6,25,19,0,0,PI2);x.fill();const g=x.createLinearGradient(0,cy-20,0,cy+18);g.addColorStop(0,o.c?o.c[0]:"#e4dccb");g.addColorStop(1,o.c?o.c[1]:"#a99c83");x.fillStyle=g;x.beginPath();x.moveTo(cx-24,cy+4);x.bezierCurveTo(cx-26,cy-14,cx-10,cy-20,cx+4,cy-19);x.bezierCurveTo(cx+20,cy-18,cx+27,cy-4,cx+23,cy+7);x.bezierCurveTo(cx+18,cy+18,cx-20,cy+19,cx-24,cy+4);x.fill();x.strokeStyle=o.line||"#6d624d";x.lineWidth=o.line?3.4:2.2;x.stroke();x.restore();if(n!=null)yaz(x,n,cx,cy+1,21,"#2f2618","900")}},
  bos:f=>({y:f.bosl.map(()=>null),sec:0}),
  hazir:(f,c)=>c.y.includes(null)?"Önce bütün boşluklara taş koy.":null,
  bak(f,c){const ok=c.y.every((v,i)=>f.kiyi[v]===f.dizi[f.bosl[i]]);return{ok,sure:ok?24+f.dizi.length*15:94,yan:"Taşlar kaydı, köprü kurulmadı."}},
  down(p,S,f,c){for(let k=0;k<f.kiyi.length;k++)if(!c.y.includes(k)&&hit(p,this.hv(f,k),4)){let s=c.sec;if(s==null||c.y[s]!=null)s=c.y.indexOf(null);if(s<0){soyle(S,"Boşluk kalmadı. Bir taşı geri al.");return}c.y[s]=k;S.vur={i:s,t:S.t};const n=c.y.indexOf(null);c.sec=n<0?null:n;ses("pop");return}
    f.bosl.forEach((b,i)=>{const q=this.ky(f,b);if(Math.abs(p.x-q.x)<27&&Math.abs(p.y-q.y)<34){c.y[i]=null;c.sec=i;ses("pop")}})},
  yon:(f,c)=>c.y.includes(null)?"Boşluğu seç, kıyıdan taşına dokun.":"Taşa dokunursan kıyıya döner.",
  zemin(x,W,H){manzara(x,W,H,{ufuk:62,gok:["#a5d8f0","#eef8ea"],tepe:["#b4d595","#98c676"],tb:20,yer:["#a5cf72","#83b956"],leke:"rgba(60,100,40,.2)"});let g=x.createLinearGradient(0,86,0,214);g.addColorStop(0,"#7fcbe6");g.addColorStop(1,"#3f9cc6");x.fillStyle=g;x.beginPath();x.moveTo(0,92);for(let px=0;px<=W;px+=38)x.quadraticCurveTo(px+19,82,px+38,92);x.lineTo(W,208);for(let px=W;px>=0;px-=38)x.quadraticCurveTo(px-19,220,px-38,208);x.closePath();x.fill();
    x.fillStyle="#8dc05a";x.beginPath();x.ellipse(0,150,34,70,0,0,PI2);x.fill();x.beginPath();x.ellipse(W,150,26,70,0,0,PI2);x.fill();x.beginPath();x.ellipse(0,112,60,46,0,0,PI2);x.fill();x.beginPath();x.ellipse(W,112,54,46,0,0,PI2);x.fill();x.fillStyle="#d9b777";x.beginPath();x.roundRect(6,236,368,68,14);x.fill();x.strokeStyle="#a8803f";x.lineWidth=2;x.stroke()},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this;bulutlar(x,S,a,18,2);
    x.save();x.strokeStyle="rgba(255,255,255,.6)";x.lineWidth=2.6;x.lineCap="round";for(let i=0;i<13;i++){const px=(i*61+S.t*.9*a)%420-20,py=100+(i*37)%104;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+10,py-5,px+20,py);x.stroke()}x.restore();
    if(f.adim)hap(x,ek(f.adim,"er")+(f.geri?" geri say":" ileri say"),190,30,19,"#5b3fd6","#fff");else hap(x,"Kaçar sayıyor?",190,30,19,"#a34a00","#fff");
    const kay=an&&!an.ok?yum((D.el-46)/34):0;
    f.dizi.forEach((n,i)=>{const q=T.ky(f,i),b=f.bosl.indexOf(i),sal=Math.sin(S.t/17+i)*1.5*a;if(b<0){T.tas(x,q.x,q.y+sal,n);return}
      const k=c.y[b];if(k==null||kay>=1){x.save();x.strokeStyle="#fff";x.lineWidth=2.6;x.setLineDash([6,5]);x.beginPath();x.ellipse(q.x,q.y,23,17,0,0,PI2);x.stroke();x.restore();if(!an)yazK(x,"?",q.x,q.y+1,21,"#fff","#2b7699",4);if(c.sec===b&&!an)secHalka(x,S,{x:q.x-22,y:q.y-18,w:44,h:36})}
      if(k!=null&&kay<1){const vz=S.vur&&S.vur.i===b?Math.max(0,1-(S.t-S.vur.t)/9)*22:0,h=T.hv(f,k);T.tas(x,ara(q.x,h.x+27,kay),ara(q.y+sal-vz,h.y+25,kay)-Math.sin(kay*Math.PI)*18,f.kiyi[k],{c:["#fff0c9","#dcb877"]})}});
    f.kiyi.forEach((n,k)=>{if(c.y.includes(k)&&kay<1)return;const h=T.hv(f,k);T.tas(x,h.x+27,h.y+25-(an?0:Math.max(0,Math.sin(S.t/14+k*1.5))*3*a),n,{c:["#fff0c9","#dcb877"]})});
    // dino taşlardan geçer
    let dx=29,dy=104;const N=f.dizi.length;if(an&&an.ok){const u=clamp((D.el-10)/15,0,N+.99),k=Math.floor(u),w=yum(u-k),yer=j=>j<=0?{x:29,y:104}:j>N?{x:350,y:104}:{x:T.ky(f,j-1).x,y:T.ky(f,j-1).y-2},p=yer(k),q=yer(Math.min(N+1,k+1));dx=ara(p.x,q.x,w);dy=ara(p.y,q.y,w)-Math.sin(w*Math.PI)*22;if(k>an.son){an.son=k;tin(360+k*30)}}
    if(ok){dx=350;dy=104}dn(x,"dino_o",dx,dy,42,{sag:true,golge:false,zip:ok?Math.abs(Math.sin(D.okt/8))*9*a:an?0:sek(S,0,7)*a});if(D.yan)yazK(x,"?",66,72+Math.sin(S.t/9)*3,24,"#d9480f","#fff",5);
    if(ok)ozet(x,f.ansTxt,190,228,19)},
  uret(r){for(let d=0;d<500;d++){const D=(b,s,n)=>Array.from({length:n||6},(_,i)=>b+i*s),v=sec(r,[0,1]),dz=[D(10,2),D(20,4),D(40,-5),v?D(15,3):D(15,3)],GB=[sec(r,[[1,3,4],[2,3,5],[1,2,4]]),sec(r,[[1,2,4],[2,3,5],[1,3,4]]),sec(r,[[0,2,3],[1,2,4,5],[0,3,4]]),sec(r,[[1,2,4,5],[0,1,3,4],[1,2,3,5]])],st=[2,4,5,3];
      const F=dz.map((L,t)=>{const y=GB[t].map(i=>L[i]),A=[L[5]+(L[1]-L[0])];for(let q=0;q<80&&A.length<6-y.length;q++){const n=sec(r,y)+sec(r,[-2,-1,1,2,3]);if(n>0&&n<=100&&!L.includes(n)&&!A.includes(n))A.push(n)}return{dizi:L,bosl:GB[t],kiyi:karis(r,y.concat(A)),st:st[t]}});if(F.some(f=>f.kiyi.length!==6||new Set(f.kiyi).size!==6))continue;
      const M=[["Köprünün bazı taşları akıntıya gitti. Eksik taşları kıyıdan seç, yerine koy.","Soldan sağa oku. Bir taştan öbürüne kaç artıyor?","Dino karşıya geçti!"],["Yeni köprüde dörder sayılıyor. Eksik taşları bul, yerine koy.","Boşluktan önceki taşı oku. Oradan dört ileri saymak hangi sayı eder?","Dörder saydın, geçti!"],["Bu köprüde sayılar geri gidiyor. Eksik taşları sırasına koy.","Soldan sağa sayılar küçülüyor. Bir taştan öbürüne kaç azalıyor?","Geri saymayı da bildin!"],["Kaçar sayıldığı yazmıyor. Duran taşlardan bul, eksikleri tamamla.","İki duran taşın arasında kaç adım, kaç fark var? Farkı adımlara paylaştır.","Kuralı kendin buldun!"]];
      return F.map((f,t)=>TUR({dizi:f.dizi,bosl:f.bosl,kiyi:f.kiyi,adim:t<3?f.st:0,geri:t===2,q:M[t][0],hint:M[t][1],bul:M[t][2],t:"Ritmik sayma",a:"kopru-"+f.bosl.map(i=>f.dizi[i]).join("."),ansTxt:f.dizi.join(", ")}))}throw new Error("köprü yok")},
  denet:f=>f.dizi.some(n=>n<0||n>100)||f.bosl.length>f.dizi.length-2?"sayı":null});
// =====================================================================================
// 2. sınıf 24 Şubat · DİNO ATLAYIŞI (dinoyol), MAT.2.1.4: çocuk atlayış boyunu ve sayısını kendisi seçer; dino eşit atlayışlarla yaprağa konmalı,
// lavlara basmamalı. Boy ve sayı birlikte düşünülür, uyan her seçim doğrudur. Yanlışta duman yolu örter; nereye düştüğü görünmez.
// =====================================================================================
yap("dinoyol",{sinif:2,gorev:"Atlayış boyunu ve sayısını seç, yaprağa ulaş",ad:["Dino Atlayışı","🦖"],serit:["#a8907c","#7d675a"],bekle:"Dino atlıyor…",
  ek:{BY:[2,3,4,5,10],px(f,n){return 28+(n-f.bas_)/(f.hed-f.bas_)*324},by(i){return{x:3+i*49,y:250,w:i===4?51:47,h:52}},eksi:{x:258,y:250,w:38,h:52},arti:{x:338,y:250,w:38,h:52},
    iyi(f,b,k){if(!b||!k)return false;const D=f.hed-f.bas_,L=[];for(let i=1;i<=k;i++)L.push(f.bas_+i*b);return k*b===D&&!f.lav.some(n=>L.includes(n))&&(!f.ugra||L.includes(f.ugra))}},
  bos:()=>({b:0,k:0}),
  hazir:(f,c)=>!c.b?"Önce bir atlayış boyu seç.":!c.k?"Kaç kez atlayacak? Artıya bas.":null,
  bak(f,c){const ok=this.iyi(f,c.b,c.k);return{ok,sure:ok?16+c.k*14:94,yan:"Duman yükseldi, dino başa döndü."}},
  down(p,S,f,c){for(let i=0;i<5;i++)if(hit(p,this.by(i),1)){c.b=c.b===this.BY[i]?0:this.BY[i];ses("pop");return}const d=hit(p,this.eksi,3)?-1:hit(p,this.arti,3)?1:0;if(d){const k=clamp(c.k+d,0,10);if(k===c.k)soyle(S,d>0?"En çok 10 atlayış olur.":"Dino henüz atlamıyor, artıya bas.");c.k=k;ses("pop")}},
  yon:(f,c)=>!c.b?"Atlayış boyunu seç.":!c.k?"Şimdi kaç kez atlayacağını seç.":"Lava basmadan yaprağa konar mı?",
  zemin(x,W,H,f){manzara(x,W,H,{ufuk:120,gok:["#f0c9a0","#fbe6c8"],tepe:["#b98a6c","#a37558"],tb:40,yer:["#9c8170","#6f5a4e"],leke:"rgba(60,40,30,.25)"});x.fillStyle="#5d4a40";x.beginPath();x.roundRect(8,166,364,13,6);x.fill();x.fillStyle="#d8c3a5";x.beginPath();x.roundRect(8,162,364,10,5);x.fill();
    const D=f.hed-f.bas_,s=D>45?5:1;for(let n=f.bas_;n<=f.hed;n+=s){const X=this.px(f,n),on=n%10===0;x.fillStyle="#4a392f";x.fillRect(X-(on?1.6:.8),162,on?3.2:1.6,on?17:10)}
    for(let n=Math.ceil(f.bas_/10)*10;n<=f.hed;n+=10)if(!f.lav.includes(n)&&!(f.ugra&&n===f.ugra))yazK(x,n,clamp(this.px(f,n),16,362),194,18,"#2f221b","#ead8bd",4);[f.bas_,f.hed].forEach(n=>{if(n%10)yazK(x,n,clamp(this.px(f,n),16,362),194,18,"#2f221b","#ead8bd",4)})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this;bulutlar(x,S,a,20,2);sprG(x,"hr_volcano",318,122,92,{yon:"w"});for(let j=0;j<4;j++){const u=((S.t+j*25)%100)/100;x.save();x.globalAlpha=(1-u)*.75;x.fillStyle="#fff";x.beginPath();x.arc(318+Math.sin(u*5+j)*9,48-u*42,8+u*13,0,PI2);x.fill();x.restore()}
    f.lav.forEach((n,i)=>{const X=T.px(f,n);x.save();x.fillStyle="#7a1f0a";x.beginPath();x.ellipse(X,170,13,8,0,0,PI2);x.fill();x.fillStyle="#ff6b1a";x.beginPath();x.ellipse(X,169,10+Math.sin(S.t/9+i)*1.4*a,5.6,0,0,PI2);x.fill();x.restore();spr(x,"e_1f525",X,154+Math.sin(S.t/7+i)*2.4*a,25,{sy:1+.13*Math.sin(S.t/5+i)*a});yazK(x,n,clamp(X,16,362),215,18,"#c92a00","#fff",4)});
    const al=f.ugra&&an&&an.ok&&D.el-8>=(f.ugra-f.bas_)/c.b*14;if(f.ugra){const X=T.px(f,f.ugra);if(!al)spr(x,"hr_hibiscus",X,154+Math.sin(S.t/12)*2*a,27,{rot:Math.sin(S.t/14)*.2*a});yazK(x,f.ugra,X,215,18,"#a61e4d","#fff",4)}
    spr(x,"e_1f33f",T.px(f,f.hed)-(ok?17:4),(ok?158:146)+Math.sin(S.t/13)*(ok?0:2.5)*a,38,{rot:ok?-.55:Math.sin(S.t/17)*.14*a});
    // atlayış izi yalnız doğruda çizilir
    let dx=T.px(f,f.bas_),dy=164,yur=null;if(an&&an.ok){const u=clamp((D.el-8)/14,0,c.k),k=Math.min(c.k-1,Math.floor(u)),w=clamp(u-k,0,1),A=T.px(f,f.bas_+k*c.b),B=T.px(f,f.bas_+(k+1)*c.b);dx=ara(A,B,w);dy=164-Math.sin(w*Math.PI)*34;x.save();x.strokeStyle="#7c5cff";x.lineWidth=3;x.setLineDash([5,4]);for(let j=0;j<Math.floor(u);j++){const p=T.px(f,f.bas_+j*c.b),q=T.px(f,f.bas_+(j+1)*c.b);x.beginPath();x.moveTo(p,160);x.quadraticCurveTo((p+q)/2,106,q,160);x.stroke()}x.restore();if(k+1>an.son&&w>.9){an.son=k+1;tin(340+k*26)}}
    dn(x,"dino_g",clamp(dx,24,352),dy,46,{sag:true,golge:false,zip:ok?Math.abs(Math.sin(D.okt/8))*9*a:an?0:sek(S,0,10)*a});
    if(al)spr(x,"hr_hibiscus",clamp(dx,24,352)-5,dy-36-(ok?Math.abs(Math.sin(D.okt/8))*9*a:0),23);
    if(an&&!an.ok){const u=yum((D.el-20)/26);for(let i=0;i<7;i++)spr(x,"hr_cloud",20+i*58+Math.sin(S.t/18+i)*7*a,158+(i%2)*12,86,{yon:"w",al:u*.95})}
    if(!ok){T.BY.forEach((n,i)=>{const b=T.by(i),on=c.b===n;kutuCiz(x,b,null,20,{bg:on?"#7c5cff":"#fffaf0",line:"#7c5cff"});yaz(x,ek(n,"er"),b.x+b.w/2,b.y+b.h/2+1,17.3,on?"#fff":"#3b2a14","900")});dgm(x,T.eksi,"−");dgm(x,T.arti,"+");yaz(x,c.k,317,268,26,"#fff","900");yaz(x,"kez",317,292,17.5,"#fff","900");yaz(x,"atlayış boyu",124,238,17.5,"#fff","900");yaz(x,"kaç kez",317,238,17.5,"#fff","900")}
    else{ucus(x,"e_2665",330,120,D.okt,3,20);const L=[];for(let i=0;i<=c.k;i++)L.push(f.bas_+i*c.b);ozet(x,L.length>8?L.slice(0,4).join(", ")+" … "+L.slice(-2).join(", "):L.join(", "),190,272,18)}},
  uret(r){const BY=[2,3,4,5,10],kon=(s,b,k)=>Array.from({length:k},(_,i)=>s+(i+1)*b);
    // kural dışı boylar yalnız lav yeri seçer; doğru boy sınıf sınırındadır (2'şer 20'ye, 3'er 30'a, 4'er 40'a, 5'er ve 10'ar 100'e)
    const ust={2:20,3:30,4:40,5:100,10:100},uy=(s,h,b)=>(h-s)%b===0&&(h-s)/b<=10&&(h-s)/b>2&&s%b===0&&h<=ust[b];
    const etiket=(s,h)=>{const L=new Set([s,h]);for(let n=Math.ceil(s/10)*10;n<=h;n+=10)L.add(n);return[...L].sort((m,n)=>m-n).every((n,i,A)=>!i||(n-A[i-1])/(h-s)*324>=28)};
    // tz: yolu tam bölen en büyük boy yanlış olsun, onu lav (4. turda çiçek) elesin; yoksa lava bakmadan hep en büyük boy tutuyordu
    const enb=D=>Math.max(...BY.filter(b=>D%b===0&&D/b<=10));
    const tur=(s,h,nl,iyi,ug,tz)=>{const D=h-s,E=enb(D);if(!uy(s,h,iyi)||!etiket(s,h)||(tz&&(E===iyi||(!ug&&E%iyi===0))))return null;const yol=kon(s,iyi,D/iyi),hep=[...new Set(BY.filter(b=>b!==iyi).flatMap(b=>kon(s,b,Math.floor(D/b))))].filter(n=>n<h&&!yol.includes(n));
      for(let q=0;q<60;q++){const lav=karis(r,hep).slice(0,nl).sort((m,n)=>m-n);if(lav.length<nl||lav.some((n,i)=>(n-(i?lav[i-1]:s))/D<.085||(h-n)/D<.085))continue;let u=0;if(ug){const O=yol.filter(n=>n!==h&&n%10===5&&!lav.some(l=>Math.abs(l-n)/D<.085));if(!O.length)continue;u=sec(r,O)}
        if(tz&&!(ug?!kon(s,E,D/E).includes(u):kon(s,E,D/E).some(n=>lav.includes(n))))continue;
        const cz=BY.filter(b=>D%b===0&&D/b<=10&&!kon(s,b,D/b).some(n=>lav.includes(n))&&(!u||kon(s,b,D/b).includes(u)));if(cz.length===1&&cz[0]===iyi)return{bas_:s,hed:h,lav,ugra:u,coz:[iyi,D/iyi]}}return null};
    // olabilecek yollar: [başlangıç, yaprak, boy]; tuzaklı olanlar ayrı
    const Y0=[],Y1=[],TZ0=[],TZ1=[];[2,3,4,5,10].forEach(b=>{for(let s=0;s<=80;s+=b)for(let k=3;k<=10;k++){const h=s+b*k,E=enb(b*k),z=E!==b&&E%b>0;if(!uy(s,h,b)||!etiket(s,h))continue;if(!s&&h>=12&&h<=20&&b<10)(z?TZ0:Y0).push([s,h,b]);if(s&&h>20&&h<=90)(z?TZ1:Y1).push([s,h,b])}});
    const z=ri(r,0,2);for(let d=0;d<6000;d++){const [,h1,b1]=sec(r,z?TZ0:Y0),[s2,h2,b2]=sec(r,z===1?Y1:TZ1),[s3,h3,b3]=sec(r,z===2?Y1.filter(q=>q[2]===10):TZ1),b4=5,s4=5*ri(r,8,13),h4=s4+10*ri(r,3,4);
      if(h2>40||h4>100||h3<h2||b1===b2||b2===b3||new Set([s2,s3,s4]).size<3||new Set([h2,h3,h4]).size<3)continue;const F=[tur(0,h1,1,b1,0,z!==0)];if(F[0])F.push(tur(s2,h2,2,b2,0,z!==1));if(F[1])F.push(tur(s3,h3,2,b3,0,z!==2));if(F[2])F.push(tur(s4,h4,2,b4,1,1));if(F.length<4||F.some(f=>!f))continue;
      const M=[["Dino eşit atlayışlarla yaprağa konacak, lava basmayacak. Atlayışın boyunu ve sayısını seç.","Bir boy seç, aklından say. Lavın sayısını söylüyor musun?","Hiç lava basmadı!"],["Yeni yolda iki lav var. Dinonun durduğu sayıdan başla, yine eşit atlat.","Dinonun durduğu sayıdan başlayarak say. Lavları atlayan boyu ara.","İki lavı da aştı!"],["Dino yeni yola geçti. Lava basmadan yaprağa ulaşacak boyu ve sayıyı seç.","Dinonun durduğu sayıya bak. Oradan hangi boyla saymak lavları atlar?","Yaprağa tam kondu!"],["Son yolda dino çiçeğe de basmalı. Boyu ve sayıyı seç, lava dikkat et.","Hem çiçeğin hem yaprağın sayısını söylediğin sayma hangisi?","Çiçeği aldı, yaprağa kondu!"]];
      return F.map((f,t)=>TUR(Object.assign(f,{q:M[t][0],hint:M[t][1],bul:M[t][2],t:"Eşit atlayış, ritmik sayma",a:"atla-"+f.coz.join("x"),ansTxt:ek(f.coz[0],"er")+" "+f.coz[1]+" atlayış"})))}throw new Error("yol yok")},
  denet:(f,i,F)=>i&&f.coz[0]===F[i-1].coz[0]?"aynı boy":f.hed>100||f.coz[0]*f.coz[1]!==f.hed-f.bas_?"yol":null});
// =====================================================================================
// 2. sınıf 25 Şubat · YUMURTA SIRASI (yumurtasira), MAT.2.2.4: örtülü sepetlerin üstünde yumurta sayısı yazılı, küçükten büyüğe dizili; bazı yerler boş.
// Çocuk boş yere uyacak yumurtaları KENDİSİ kurar: kaç sıra, sırada kaç. Aralığa düşen her çarpım doğrudur. 3. turda iki boş yer yan yana,
// 4. turda sıra sayıları da farklı. Yanlışta az mı çok mu olduğu ve hangi yerin uymadığı söylenmez, çarpım sonucu yazılmaz.
// =====================================================================================
yap("yumurtasira",{sinif:2,gorev:"Boş yerlere uyacak yumurtaları kur",ad:["Yumurta Sırası","🥚"],serit:["#a8d070","#7fb552"],bekle:"Dino yumurtaları sayıyor…",
  ek:{EC:5,EU:6,xy(f,s){const n=f.raf.length,w=Math.min(86,364/n);return{x:190+(s-(n-1)/2)*w,y:122,w}},se:{x:6,y:222,w:44,h:46},sa:{x:58,y:222,w:44,h:46},ue:{x:278,y:222,w:44,h:46},ua:{x:330,y:222,w:44,h:46},TX:190,TY:254,
    sepet(x,cx,gy,w,n,o){o=o||{};golge(x,cx,gy,w,.25);sprG(x,"hr_basket",cx,gy,w,{yon:"w"});const q=sprOlc("hr_basket",w,{yon:"w"}),h=q?q.h:w,y=gy-h*.62;
      // örtü: içindeki yumurtalar görünmez, sayı yazıyla verilir
      x.save();x.fillStyle=o.ortu||"#e8590c";x.beginPath();x.moveTo(cx-w*.5,y+h*.1);x.quadraticCurveTo(cx-w*.4,y-h*.2,cx,y-h*.22);x.quadraticCurveTo(cx+w*.4,y-h*.2,cx+w*.5,y+h*.1);for(let i=5;i>=0;i--)x.quadraticCurveTo(cx+(i/6-.5+1/12)*w,y+h*.24,cx+(i/6-.5)*w,y+h*.1);x.closePath();x.fill();x.strokeStyle="rgba(80,30,0,.45)";x.lineWidth=1.6;x.stroke();x.restore();
      kart(x,{x:cx-20,y:gy-h*.42,w:40,h:27},"",9,{bg:"#fff7e0",line:o.line||"#a8743a"});yaz(x,n,cx,gy-h*.42+14.5,21,o.col||"#7a2e00","900")},
    // yumurtaların yuvadaki yeri: r sıra, sırada u
    yy(r,u,i,j){return{x:this.TX+(j-(u-1)/2)*22.5,y:this.TY+(i-(r-1)/2)*20.5}}},
  bos:f=>({k:f.raf.filter(v=>v==null).map(()=>[1,1]),sec:0}),
  hazir:(f,c)=>c.k.some(q=>q[0]*q[1]===1)?(c.k.length>1?"Her boş yere yumurta kur.":"Önce artılarla yumurtaları kur."):null,
  bak(f,c){let g=0;const L=f.raf.map(v=>v==null?c.k[g][0]*c.k[g++][1]:v),diz=L.every((v,i)=>!i||v>L[i-1]),fark=!f.fark||new Set(c.k.map(q=>q[0])).size===c.k.length,ok=diz&&fark;if(ok)f.ansTxt=c.k.map(q=>q[0]+" × "+q[1]+" = "+q[0]*q[1]).join(", ");return{ok,sure:ok?84:94,yan:diz?"Diziliş tuttu ama aynı sıra sayısı iki kez var.":"Diziliş bozuldu, yumurtaları yeniden kur."}},
  down(p,S,f,c){let g=0;for(let s=0;s<f.raf.length;s++)if(f.raf[s]==null){const q=this.xy(f,s);if(Math.abs(p.x-q.x)<q.w/2&&p.y>62&&p.y<168){c.sec=g;ses("pop");return}g++}
    const k=c.k[c.sec],d=[["se",0,-1],["sa",0,1],["ue",1,-1],["ua",1,1]].find(z=>hit(p,this[z[0]],3));if(!d)return;const en=d[1]?this.EU:this.EC,n=clamp(k[d[1]]+d[2],1,en);if(n===k[d[1]]){soyle(S,d[2]>0?(d[1]?"Bir sıraya en çok 6 yumurta sığar.":"Yuvaya en çok 5 sıra sığar."):d[1]?"Sırada en az 1 yumurta olur.":"En az 1 sıra olur.");return}k[d[1]]=n;S.vur=S.t;ses("pop")},
  yon:(f,c)=>c.k[c.sec][0]*c.k[c.sec][1]===1?(c.k.length>1?"Boş yeri seç, yumurtalarını kur.":"Kaç sıra olsun, sırada kaç yumurta?"):c.k.some(q=>q[0]*q[1]===1)?"Öbür boş yere de dokun, kur.":"Kaç yumurta oldu? Yerine uyar mı?",
  zemin(x,W,H){manzara(x,W,H,{ufuk:54,gok:["#a5d8f0","#fdf3dc"],tepe:["#c9dba0","#a9c97a"],tb:20,yer:["#e3cd97","#c9a765"],leke:"rgba(130,95,40,.2)"});x.fillStyle="#8a5526";x.beginPath();x.roundRect(4,164,372,12,5);x.fill();x.fillStyle="#b87c42";x.fillRect(4,162,372,6);
    x.fillStyle="rgba(80,50,20,.25)";x.beginPath();x.ellipse(190,260,86,62,0,0,PI2);x.fill();let g=x.createLinearGradient(0,196,0,316);g.addColorStop(0,"#b98142");g.addColorStop(1,"#8a5626");x.fillStyle=g;x.beginPath();x.roundRect(108,192,164,124,40);x.fill();g=x.createLinearGradient(0,200,0,310);g.addColorStop(0,"#5d3814");g.addColorStop(1,"#7a4a20");x.fillStyle=g;x.beginPath();x.roundRect(115,198,150,112,34);x.fill()},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this,n=f.raf.length,sw=Math.min(62,T.xy(f,0).w-5),git=an&&an.ok?yum((D.el-6)/34):0,don=an&&!an.ok?yum((D.el-46)/34):0;bulutlar(x,S,a,14,2);
    if(!ok)dn(x,"dino_p",190+Math.sin(S.t/60)*120*a,60,42,{sag:Math.cos(S.t/60)>0,yur:S.t/5,golge:false});if(D.yan)yazK(x,"?",190+Math.sin(S.t/60)*120*a+30,26+Math.sin(S.t/9)*3,26,"#d9480f","#fff",5);
    let g=0;f.raf.forEach((v,s)=>{const q=T.xy(f,s),sars=an&&!an.ok&&!D.yan?Math.sin(S.t/3+s)*1.6*a:0;if(v!=null){T.sepet(x,q.x+sars,164,sw,v,{ortu:["#e8590c","#1c7ed6","#2f9e44","#ae3ec9"][s%4]});return}
      const i=g++,k=c.k[i],on=c.sec===i&&!an,dolu=k[0]*k[1]>1&&don<.5&&!D.yan;
      if(an&&an.ok&&git>=1){const u=ok?yum((D.okt-i*8)/14):0;if(u)dn(x,["dino_b","dino_o","dino_g"][i%3],q.x,122,46*u+1,{golge:false,sag:true,zip:Math.abs(Math.sin(D.okt/8+i))*7*a});T.sepet(x,q.x,164,sw,k[0]*k[1],{ortu:"#7c5cff",line:"#1f7a55",col:"#1f7a55"});return}
      x.save();x.fillStyle=on?"rgba(255,255,255,.75)":"rgba(255,255,255,.45)";x.strokeStyle=on?"#7c5cff":"#8a6a3a";x.lineWidth=2;x.setLineDash([6,5]);x.beginPath();x.roundRect(q.x-sw/2,102,sw,60,10);x.fill();if(!on)x.stroke();x.restore();if(on)secHalka(x,S,{x:q.x-sw/2+1,y:103,w:sw-2,h:58});
      if(dolu)yaz(x,k[0]+" × "+k[1],q.x+sars,133,19,"#3b2a14","900");else yaz(x,"?",q.x,133,26,"rgba(91,63,214,.8)","900")});
    // yuvadaki yumurtalar: seçili yerin kurduğu dizi; doğruda her yerin yumurtaları kendi sepetine uçar
    const ek1=S.vur!=null&&!an?Math.max(0,1-(S.t-S.vur)/8)*2.5:0;
    if(an&&an.ok){if(git<1)c.k.forEach((k,i)=>{let s=-1,m=-1;f.raf.forEach((v,z)=>{if(v==null&&++m===i)s=z});const q=T.xy(f,s);for(let r=0;r<k[0];r++)for(let u=0;u<k[1];u++){const p=T.yy(k[0],k[1],r,u),bas=c.sec===i?1:git>.02?1:0;if(bas)yumurta(x,ara(p.x,q.x+(u-(k[1]-1)/2)*7,git),ara(p.y+9,146,git)-Math.sin(git*Math.PI)*14,ara(19,12,git))}})}
    else{const k=don>=.5||D.yan?[1,1]:c.k[c.sec];for(let r=0;r<k[0];r++)for(let u=0;u<k[1];u++){const p=T.yy(k[0],k[1],r,u);yumurta(x,p.x+(an?Math.sin(S.t/2.5+r+u)*1.6*a*(1-don):0),p.y+9-ek1-(an?0:Math.max(0,Math.sin(S.t/13+r*1.3+u*.8))*2.6*a),19,{rot:Math.sin(S.t/13+r+u*2)*.09*a})}}
    if(!ok){const k=D.yan?[1,1]:c.k[c.sec];[["kaç sıra",54,k[0]],["sırada kaç",326,k[1]]].forEach(z=>{yazK(x,z[0],z[1],206,17.5,"#3b2a14","#f3e2b8",4);yaz(x,z[2],z[1],291,27,"#3b2a14","900")});dgm(x,T.se,"−");dgm(x,T.sa,"+");dgm(x,T.ue,"−");dgm(x,T.ua,"+")}
    else{ozet(x,f.ansTxt,190,254,c.k.length>2?17.5:20);ucus(x,"e_2665",190,226,D.okt,3,20)}},
  uret(r){const U=[];for(let s=1;s<=5;s++)for(let u=1;u<=5;u++)U.push([s,u]);const V=[...new Set(U.map(q=>q[0]*q[1]))].sort((m,n)=>m-n),ic=(a,b)=>V.filter(v=>v>a&&v<b),SY=[7,9,11,13,14,17,19,21,22,23,26,28,29,31];
    // aralık: içine düşen çarpım sayısı en az mn, en çok mx
    const AR=(mn,mx,al,ust)=>{const L=[];SY.forEach(a=>SY.forEach(b=>{const n=ic(a,b).length;if(b>a&&n>=mn&&n<=mx&&a>=al&&b<=ust)L.push([a,b])}));return L};
    const A1=AR(2,3,7,21),A2=AR(1,2,7,31),A3=AR(3,4,7,31),A4=AR(3,4,7,23),A5=AR(1,2,13,31);
    for(let d=0;d<4000;d++){const p=sec(r,A1),q=sec(r,A2.filter(z=>z[1]<=19)),q2=sec(r,A2.filter(z=>z[0]===q[1])),t=sec(r,A3),w=sec(r,A4),w2=sec(r,A5.filter(z=>z[0]===w[1]));if(!q2||!w2)continue;
      const R=[[p[0],null,p[1]],[q[0],null,q[1],null,q2[1]],[t[0],null,null,t[1]],[w[0],null,null,w[1],null,w2[1]]],K=[ic(...p),ic(...q).concat(ic(...q2)),ic(...t),ic(...w).concat(ic(...w2))];
      // art arda turda aynı kurulum tutmasın; hiçbir çarpım ikiden çok turda geçmesin
      if([0,1,2].some(i=>K[i].some(v=>K[i+1].includes(v)&&(i<2||K[2].filter(z=>K[3].includes(z)).length>1)))||V.some(v=>K.filter(L=>L.includes(v)).length>2))continue;
      const coz=(raf,fark)=>{const n=raf.filter(v=>v==null).length,C=[];const g=(s,son,L)=>{if(C.length>60)return;if(s===raf.length){C.push(L);return}if(raf[s]!=null){if(raf[s]>son)g(s+1,raf[s],L);return}for(const z of U)if(z[0]>1&&z[1]>1&&z[0]*z[1]>son&&!(fark&&L.some(m=>m[0]===z[0])))g(s+1,z[0]*z[1],L.concat([z]))};g(0,0,[]);return C};
      const C=R.map((f,i)=>coz(f,i===3));if(C.some(L=>!L.length)||C[3].length<2)continue;
      const M=[["Sepetler küçükten büyüğe dizili. Boş yere uyacak yumurtaları kur: kaç sıra, sırada kaç?","Boş yerin iki yanındaki sayıları oku. Yumurtaların toplamı bu ikisinin arasında olmalı.","Sepet tam yerine oturdu!"],["Şimdi iki boş yer var. Her birine dizilişi bozmayan yumurtalar kur.","Önce bir boş yeri seç. Sıraları eşit eşit say, sonucu yandaki sepetlerle karşılaştır.","İki yer de doldu, yavrular sevindi!"],["İki boş yer yan yana. Küçükten büyüğe diziliş yine bozulmasın, yumurtaları kur.","Soldaki yumurtalar sağdakinden az olmalı. İki sonucu da söyle, karşılaştır.","İkisi de doğru sırada!"],["Üç boş yer var. Her birinde kaç sıra kurduğun farklı olsun, diziliş bozulmasın.","Önce aralığı en dar olan yeri kur. Sonra kalan sıra sayılarını dene.","Kocaman diziliş tamam!"]];
      return R.map((raf,t)=>{const z=sec(r,C[t]);return TUR({raf,fark:t===3?1:0,coz:z,q:M[t][0],hint:M[t][1],bul:M[t][2],t:"Aralığa uyan çarpım",a:"aralik-"+raf.filter(v=>v!=null).join("."),ansTxt:z.map(q=>q[0]+" × "+q[1]+" = "+q[0]*q[1]).join(", ")})})}throw new Error("aralık yok")},
  denet:f=>f.raf.some(v=>v!=null&&v>40)||f.coz.some(q=>q[0]>5||q[1]>5)?"sınır":null});
// =====================================================================================
// 2. sınıf 26 Şubat · TAŞ TABLET (tablet), MAT.2.2.6: tabletin iki yanı eşit değil; çocuk iki yandan birer taşı yer değiştirerek eşitliği kurar.
// Eşitleyen her değiş tokuş doğrudur. Yanlışta tablet ışımaz, taşlar eski yerine döner. 3. turda çarpım taşları, 4. turda üç çarpım taşı.
// =====================================================================================
yap("tablet",{sinif:2,gorev:"Taşları değiştir, iki yan eşit olsun",ad:["Taş Tablet","🗿"],serit:["#c0b7a4","#948a76"],bekle:"Tablet parlayacak mı…",
  ek:{ts(f,y,i){const n=f.yan[y].length,h=n>2?58:70,g=n>2?68:88;return{x:y?218:38,y:134-(n-1)/2*g-h/2+i*g,w:124,h}},dg:t=>t.p?t.p[0]*t.p[1]:t.v,top(L){return L.reduce((s,t)=>s+this.dg(t),0)}},
  bos:f=>({L:f.yan.map(L=>L.map(t=>Object.assign({},t))),sec:null,k:0}),
  hazir:(f,c)=>c.k?null:"Bir soldan, bir sağdan taşa dokun; yer değiştirsinler.",
  bak(f,c){const ok=this.top(c.L[0])===this.top(c.L[1]);return{ok,sure:ok?70:92,yan:"Tablet parlamadı, iki yan eşit değil."}},
  down(p,S,f,c){for(let y=0;y<2;y++)for(let i=0;i<f.yan[y].length;i++)if(hit(p,this.ts(f,y,i),3)){const s=c.sec;if(s&&s.y!==y){if(c.k>=f.hak){soyle(S,f.hak>1?"İki değişiklik hakkın doldu. Baştan başlayabilirsin.":"Bir değişiklik yeter. Baştan başlayabilirsin.");c.sec=null;return}const t=c.L[s.y][s.i];c.L[s.y][s.i]=c.L[y][i];c.L[y][i]=t;c.k++;S.vur={a:[s.y,s.i],b:[y,i],t:S.t};c.sec=null;ses("pop")}else{c.sec=s&&s.i===i?null:{y,i};ses("pop")}return}},
  yon:(f,c)=>c.sec?"Şimdi öbür yandan bir taş seç.":c.k?"İki yanın toplamı aynı mı?":"Bir taş seç, öbür yandakiyle değiştir.",
  zemin(x,W,H){let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#6d6257");g.addColorStop(1,"#4b4138");x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle="rgba(255,255,255,.05)";for(let i=0;i<22;i++){x.beginPath();x.ellipse((i*89)%W,(i*57)%300,34,18,i,0,PI2);x.fill()}x.fillStyle="#3d342c";x.beginPath();x.roundRect(10,14,360,252,20);x.fill();g=x.createLinearGradient(0,14,0,262);g.addColorStop(0,"#d6c9ad");g.addColorStop(1,"#a8977a");x.fillStyle=g;x.beginPath();x.roundRect(12,10,356,250,20);x.fill();x.strokeStyle="#7d6b4a";x.lineWidth=3;x.stroke();x.strokeStyle="rgba(90,70,40,.3)";x.lineWidth=2;x.beginPath();x.moveTo(20,60);x.lineTo(34,84);x.lineTo(26,104);x.moveTo(356,190);x.lineTo(344,214);x.lineTo(352,240);x.stroke()},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this;
    [0,1].forEach(i=>{const X=i?352:28,Y=300;sprG(x,"e_1f525",X,Y+Math.sin(S.t/7+i)*1.5*a,34,{yon:"h",sy:1+.14*Math.sin(S.t/5+i*2)*a});});
    if(ok||(an&&an.ok&&D.el>24)){x.save();x.globalAlpha=.35+.12*Math.sin(S.t/7);x.fillStyle="#ffe066";x.beginPath();x.roundRect(14,12,352,246,18);x.fill();x.restore()}
    // ortadaki eşittir
    x.save();x.strokeStyle=ok||(an&&an.ok&&D.el>24)?"#1f7a55":"rgba(91,63,214,.55)";x.lineWidth=7;x.lineCap="round";if(!ok&&!(an&&an.ok&&D.el>24)){x.lineCap="butt";x.setLineDash([10,6])}const e=an&&!an.ok?Math.sin(S.t/2)*3*a:0;[-8,8].forEach(q=>{x.beginPath();x.moveTo(177+e,134+q);x.lineTo(203+e,134+q);x.stroke()});x.restore();
    [0,1].forEach(y=>c.L[y].forEach((t,i)=>{const b=T.ts(f,y,i),se=c.sec&&c.sec.y===y&&c.sec.i===i;let ox=0;if(S.vur&&S.t-S.vur.t<16){const u=1-yum((S.t-S.vur.t)/16),v=S.vur,h=v.a[0]===y&&v.a[1]===i?v.b:v.b[0]===y&&v.b[1]===i?v.a:null;if(h){const q=T.ts(f,h[0],h[1]);ox=u;x.save();x.translate((q.x-b.x)*u,(q.y-b.y)*u)}}
      const zi=ok?Math.abs(Math.sin(D.okt/8+i+y))*5*a:!an?Math.sin(S.t/12+i*1.4+y*2)*2.4*a:0;tasBlok(x,{x:b.x,y:b.y-zi-(se?5:0),w:b.w,h:b.h},{c:t.p?["#d8c7ee","#a993cc"]:["#f1ead8","#cdbd9b"],line:se?"#7c5cff":"#6f5f42",lw:se?4:2.4,t:t.p?t.p[0]+" × "+t.p[1]:t.v,fs:26});if(ox)x.restore();
      if(i)yaz(x,"+",b.x+(y?-13:b.w+13),b.y-(f.yan[y].length>2?5:9),24,"#5b3c10","900")}));
    dn(x,"dino_r",190+Math.sin(S.t/56)*70*a,318,50,{sag:Math.cos(S.t/56)>0,yur:S.t/5,zip:ok?Math.abs(Math.sin(D.okt/8))*9*a:0});if(D.yan)yazK(x,"?",190,232+Math.sin(S.t/9)*3,28,"#d9480f","#fff",5);
    if(f.hak>1&&!ok)hap(x,"iki değişiklik",190,34,17.5,"#5b3fd6","#fff");
    if(ok){ucus(x,"e_2728",190,110,D.okt,3,24);ozet(x,"Eşit: "+T.top(c.L[0])+" = "+T.top(c.L[1]),190,247,20)}},
  uret(r){const d1=t=>t.p?t.p[0]*t.p[1]:t.v,top=L=>L.reduce((s,t)=>s+d1(t),0);const esit=(Y)=>{let n=0;Y[0].forEach((p,i)=>Y[1].forEach((q,j)=>{if(top(Y[0])-d1(p)+d1(q)===top(Y[1])-d1(q)+d1(p))n++}));return n};
    const yz=t=>t.p?t.p[0]+" × "+t.p[1]:String(t.v),coz=(Y,h)=>{let R=null;const g=(Z,s,k)=>{if(R)return;if(top(Z[0])===top(Z[1])){R=s;return}if(!k)return;Z[0].forEach((p,i)=>Z[1].forEach((q,j)=>{const N=[Z[0].slice(),Z[1].slice()];N[0][i]=q;N[1][j]=p;g(N,s.concat(yz(p)+" ile "+yz(q)),k-1)}))};g(Y,[],h);return R.join(", sonra ")+" yer değişir"};
    const tur=(n,mn,mx,carp,hak,ust)=>{for(let q=0;q<3000;q++){const say=()=>({v:ri(r,mn,mx)}),cp=()=>({p:[ri(r,2,9),ri(r,3,5)]});const S=Array.from({length:n-carp},say).concat(Array.from({length:carp},cp)),G=Array.from({length:n-(carp>1?1:0)},say).concat(carp>1?[cp()]:[]);const Y=[karis(r,S),karis(r,G)];const hep=Y.flat().map(d1);if(new Set(hep).size<hep.length||Math.max(top(Y[0]),top(Y[1]))>ust)continue;
        const f0=top(Y[0])-top(Y[1]);if(!f0||f0%2)continue;const e=esit(Y);if(hak===1){if(e!==1)continue}else{if(e)continue;let iki=0;Y[0].forEach((p,i)=>Y[1].forEach((q2,j)=>{const Z=[Y[0].slice(),Y[1].slice()];Z[0][i]=q2;Z[1][j]=p;iki+=esit(Z)}));if(!iki||iki>6)continue}return Y}return null};
    for(let d=0;d<200;d++){const F=[tur(3,2,10,0,1,20),tur(3,6,30,0,1,70),tur(3,5,25,1,1,80),tur(3,8,30,2,1,95)];if(F.some(f=>!f))continue;
      const M=[["Tabletin iki yanı eşit değil. İki yandan birer taşı değiştir, eşit olsunlar.","İki yanı ayrı ayrı topla. Fazla olan yandan büyük taş gitmeli.","Tablet parladı!"],["Sayılar büyüdü. İki yandan birer taşı yer değiştir, toplamlar eşitlensin.","Bir değişiklik düşün, iki yanı aklından yeniden topla. Tutmazsa başka çift dene.","Büyük sayılar da eşitlendi!"],["Mor taşta çarpma var. Hangi iki taş yer değiştirirse iki yan eşit olur?","Çarpma taşının sonucunu bul. Sonra iki yanı topla ve karşılaştır.","Çarpmayı da hesaba kattın!"],["Son tablette çok mor taş var. Tek değişiklikle iki yanı eşitle.","İki yanın farkını bul. Değişen iki taşın farkı bunun yarısı olmalı.","En zor tablet çözüldü!"]];
      return F.map((Y,t)=>TUR({yan:Y,hak:1,q:M[t][0],hint:M[t][1],bul:M[t][2],t:"Eşitlik: iki yan aynı değerde",a:"tablet-"+Y.flat().map(d1).join("."),ansTxt:coz(Y,1)}))}throw new Error("tablet yok")},
  denet:f=>f.yan.flat().some(t=>t.p&&(t.p[1]>5||t.p[0]>10))?"çarpan":f.yan.some(L=>L.reduce((s,t)=>s+(t.p?t.p[0]*t.p[1]:t.v),0)>100)?"100":null});
// =====================================================================================
// 2. sınıf 27 Şubat · YAPRAK YAKALA (yaprak2), MAT.2.1.4: uzun boyunlu dino ağacın içinden meyveye uzanır; boynu yalnız ritmik saymadaki yapraklardan geçer.
// Çocuk komşu yapraklara basarak yolu çizer. Yanlışta boyun geri çekilir; hangi yaprakta yanıldığı söylenmez.
// =====================================================================================
yap("yaprak2",{sinif:2,gorev:"Sayarak yapraktan yaprağa, meyveye ulaş",ad:["Yaprak Yakala","🍃"],serit:["#a8d070","#7fb552"],bekle:"Dino boynunu uzatıyor…",
  ek:{ekle(S,f,c,k,sessiz){const y=c.y,j=y.indexOf(k),son=y[y.length-1];if(k===son){if(!sessiz&&y.length>1){y.pop();ses("pop")}return}if(j>=0){y.length=j+1;ses("pop");return}if(!this.kom(son,k)){if(!sessiz)soyle(S,"Yalnız yandaki yaprağa uzanabilir.");return}y.push(k);tin(300+y.length*30,.05)},m(k){const c=k%5,r=Math.floor(k/5);return{x:52+c*69,y:50+r*56}},kom(a,b){return Math.abs(a%5-b%5)<=1&&Math.abs(Math.floor(a/5)-Math.floor(b/5))<=1&&a!==b}},
  bos:f=>({y:[f.yol[0]]}),
  hazir:(f,c)=>c.y.length<2?"Dinonun başından başla, yandaki yaprağa dokun.":c.y[c.y.length-1]!==f.yol[f.yol.length-1]?"Boyun meyvenin yaprağına kadar uzamalı.":null,
  bak(f,c){const ok=c.y.length===f.yol.length&&c.y.every((k,i)=>k===f.yol[i]);return{ok,sure:ok?c.y.length*9+24:92,yan:"Dino şaşırdı, boynunu geri çekti."}},
  down(p,S,f,c){for(let k=0;k<20;k++){const q=this.m(k);if(Math.abs(p.x-q.x)<33&&Math.abs(p.y-q.y)<27){this.ekle(S,f,c,k);S.tut=1;return}}},
  move(p,S,f,c){if(!S.tut)return;for(let k=0;k<20;k++){const q=this.m(k);if(Math.hypot(p.x-q.x,p.y-q.y)<21&&k!==c.y[c.y.length-1]){this.ekle(S,f,c,k,true);return}}},up(p,S){S.tut=null},
  yon:(f,c)=>c.y.length<2?"Yandaki yapraklara sırayla dokun.":"Son yaprağa dokunursan geri alırsın.",
  zemin(x,W,H){manzara(x,W,H,{ufuk:250,gok:["#a5d8f0","#ecf7e6"],tepe:["#b9d99a","#9fcb7c"],tb:20,yer:["#a5cf72","#83b956"],leke:"rgba(60,100,40,.2)"});x.fillStyle="#7d4f27";x.beginPath();x.moveTo(168,312);x.quadraticCurveTo(178,270,174,232);x.lineTo(212,232);x.quadraticCurveTo(208,270,222,312);x.closePath();x.fill();x.fillStyle="#5c9f3c";[[70,66,72],[190,48,86],[308,66,72],[90,176,80],[290,176,80],[190,190,86],[190,120,120]].forEach(q=>{x.beginPath();x.ellipse(q[0],q[1],q[2],q[2]*.78,0,0,PI2);x.fill()});x.fillStyle="rgba(150,210,100,.3)";[[80,40,40],[240,34,50],[150,140,60],[310,130,40]].forEach(q=>{x.beginPath();x.ellipse(q[0],q[1],q[2],q[2]*.5,-.2,0,PI2);x.fill()})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this,cek=an&&!an.ok?yum((D.el-40)/40):0;
    const Y=c.y,n=Math.max(1,Math.round(Y.length*(1-cek)));
    // boyun
    const b0={x:24,y:318};x.save();x.lineCap="round";x.lineJoin="round";[["#2c4fa3",19],["#5a86e0",13]].forEach(z=>{x.strokeStyle=z[0];x.lineWidth=z[1];x.beginPath();x.moveTo(b0.x+14,b0.y-30);const q0=T.m(Y[0]);x.quadraticCurveTo(b0.x+4,q0.y+44,q0.x,q0.y);for(let i=1;i<n;i++){const q=T.m(Y[i]);x.lineTo(q.x,q.y)}x.stroke()});x.restore();
    for(let k=0;k<20;k++){const q=T.m(k),i=Y.indexOf(k),iz=i>=0&&i<n,bas=k===f.yol[0],son=k===f.yol[f.yol.length-1],sal=Math.sin(S.t/15+k*1.3)*1.8*a,w=27,yan=an&&an.ok&&i>=0&&D.el>i*9;if(yan&&i>=an.son){an.son=i+1;tin(340+i*40)}
      x.save();x.translate(q.x+sal*.6,q.y+sal);x.fillStyle="rgba(20,60,10,.3)";x.beginPath();x.ellipse(1,4,w,20,0,0,PI2);x.fill();x.fillStyle=yan?"#ffe066":iz?"#d3f9a0":bas?"#b2f27a":"#8fd45f";x.beginPath();x.moveTo(-w,2);x.quadraticCurveTo(-w*.4,-24,w,-4);x.quadraticCurveTo(w*.5,24,-w,2);x.fill();x.strokeStyle=iz?"#1b5f9e":"#3f7d22";x.lineWidth=iz?3.4:2;x.stroke();x.strokeStyle="rgba(60,110,30,.35)";x.lineWidth=1.4;x.beginPath();x.moveTo(-w+4,1);x.lineTo(w-6,-3);x.stroke();x.restore();yazK(x,f.sayi[k],q.x+sal*.6,q.y+sal,20,"#1d3b0d","rgba(255,255,255,.85)",4);
      if(son&&!ok)spr(x,"hr_red_apple",q.x+24,q.y-17+Math.sin(S.t/10)*2*a,25)}
    // gövde ve baş
    {const im=IM("dino_b");if(im){const s=74,n=im.naturalWidth,B=BOYUN,L=58-s/2,Tt=312-B.ay*s,c=B.x1*n;golge(x,58,312,s*.8);x.drawImage(im,0,B.y2*n,n,(1-B.y2)*n,L,Tt+B.y2*s,s,(1-B.y2)*s);x.drawImage(im,c,0,n-c,B.y2*n+1,L+B.x1*s,Tt,(1-B.x1)*s,B.y2*s+.6)}}
    const u=Y[n-1],q=T.m(u);
    {const hx=q.x-2,hy=q.y-25+(ok?-Math.abs(Math.sin(D.okt/8))*4*a:Math.sin(S.t/14)*2*a),im=IM("dino_b");if(im){const s=120,m=im.naturalWidth,B=BOYUN,w=B.x1*s,h=(B.y1-B.y0)*s;x.save();x.translate(hx,hy);x.scale(-1,1);x.drawImage(im,0,B.y0*m,B.x1*m,(B.y1-B.y0)*m,-w/2,-h/2,w,h);x.restore()}if(ok)spr(x,"hr_red_apple",hx+20,hy,23)}
    hap(x,ek(f.st,"er")+(f.geri?" geri say":" ileri say"),276,297,18.5,"#5b3fd6","#fff");
    if(ok){ucus(x,"e_2665",108,292,D.okt,3,18);ozet(x,f.ansTxt,226,262,17.5)}},
  uret(r){const kom=(a,b)=>Math.abs(a%5-b%5)<=1&&Math.abs(Math.floor(a/5)-Math.floor(b/5))<=1&&a!==b;
    const tur=(bs,st,n,mx)=>{for(let q=0;q<600;q++){const y=[15+ri(r,0,1)];let ol=true;while(y.length<n&&ol){const A=[];for(let k=0;k<20;k++)if(kom(y[y.length-1],k)&&!y.includes(k)&&y.slice(0,-1).every(z=>!kom(z,k)))A.push(k);if(!A.length)ol=false;else y.push(sec(r,A))}if(!ol||Math.floor(y[n-1]/5)>0)continue;const say=Array(20).fill(0),V=y.map((_,i)=>bs+i*st);y.forEach((k,i)=>say[k]=V[i]);
        for(let k=0;k<20;k++)if(!say[k]){const ya=y.map((z,i)=>kom(z,k)?V[i]:null).filter(v=>v!=null);let v=0;for(let d=0;d<40&&!v;d++){const t=(ya.length?sec(r,ya):sec(r,V))+sec(r,[1,-1,2,-2,3,-3,st+1,st-1,-st-1,10]);if(t>0&&t<=100&&!V.includes(t))v=t}say[k]=v||V[0]+1}
        const son=y[n-1];if(say.some(v=>v<1||v>100))continue;return{yol:y,sayi:say,st:Math.abs(st),geri:st<0?1:0,V}}return null};
    for(let d=0;d<200;d++){const F=[tur(sec(r,[2,4,6]),2,5),tur(sec(r,[10,15,20,25]),5,6),tur(sec(r,[3,6]),3,7),tur(sec(r,[36,40]),-4,7)];if(F.some(f=>!f)||F[0].V[4]>20)continue;
      const M=[["Dino elmaya uzanacak. Boynu yalnız ikişer sayarken söylediğin yapraklardan geçsin.","Dinonun başının olduğu yaprağa bak, 2 ekle. O sayı yandaki hangi yaprakta?","Elmayı kaptı!"],["Şimdi beşer say. Boynu yapraktan yaprağa uzat, elmaya ulaş.","Beşer sayarken sayıların sonu 0 ya da 5 olur. Yandakileri öyle ara.","Beşer beşer ulaştı!"],["Yol uzadı. Bu kez üçer sayarak elmaya ulaş, yanıltan yapraklara basma.","Her yaprakta üç ileri say. Söylemediğin sayıya basma.","Uzun boyun işe yaradı!"],["Bu kez dörder geri sayarak uzan. Yolu bul, elmayı al.","Her adımda dört geri say. Sayılar küçülerek gitmeli.","Geri sayarak da buldu!"]];
      return F.map((f,t)=>TUR({yol:f.yol,sayi:f.sayi,st:f.st,geri:f.geri,q:M[t][0],hint:M[t][1],bul:M[t][2],t:"Ritmik sayma",a:"yaprak-"+f.yol.join("."),ansTxt:f.V.join(", ")}))}throw new Error("yaprak yok")},
  denet:f=>f.sayi.some(v=>v<1||v>100)?"sayı":f.yol.some((k,i)=>i&&Math.abs(f.sayi[k]-f.sayi[f.yol[i-1]])!==f.st)?"adım":null});
// =====================================================================================
// 2. sınıf 28 Şubat · DİNO EŞLEŞTİR (dinoes), MAT.2.2.4: soldaki dinolar çarpma, sağdaki yavrular tekrarlı toplama, yuva resmi ya da sonuç taşır.
// Çocuk aynı değerleri iple bağlar; sağda bir fazla kart vardır. Yanlışta bütün ipler çözülür, hangisi olduğu söylenmez.
// =====================================================================================
yap("dinoes",{sinif:2,gorev:"Dinoları eşleriyle bağla",ad:["Dino Eşleştir","🔗"],serit:["#a8d070","#7fb552"],bekle:"İpler çekiliyor…",silAd:"↩ İpleri çöz",
  ek:{sl(f,i){const h=304/f.sol.length;return{x:8,y:6+i*h+(h-60)/2,w:118,h:60}},sg(f,i){const h=308/f.sag.length;return{x:214,y:4+i*h+(h-56)/2,w:160,h:56}},
    bul(f,p){for(let i=0;i<f.sol.length;i++)if(hit(p,this.sl(f,i),4))return[0,i];for(let i=0;i<f.sag.length;i++)if(hit(p,this.sg(f,i),2))return[1,i];return null},
    bagla(c,A,B){const l=A[0]?B[1]:A[1],s=A[0]?A[1]:B[1];if(c.b[l]===s){c.b[l]=null;return}c.b=c.b.map(v=>v===s?null:v);c.b[l]=s;tin(420,.08)}},
  bos:f=>({b:f.sol.map(()=>null),sec:null}),
  hazir:(f,c)=>c.b.includes(null)?"Önce soldaki bütün dinoları bağla.":null,
  bak(f,c){const ok=c.b.every((s,i)=>f.sag[s].d===f.sol[i][0]*f.sol[i][1]);return{ok,sure:ok?70:92,yan:"İpler çözüldü, eşler tutmadı."}},
  down(p,S,f,c){const z=this.bul(f,p);if(!z){c.sec=null;return}if(c.sec&&c.sec[0]!==z[0]){this.bagla(c,c.sec,z);c.sec=null;return}S.tut={z,x:p.x,y:p.y};ses("pop")},
  move(p,S){if(S.tut){S.tut.x=p.x;S.tut.y=p.y}},
  up(p,S,f,c){const t=S.tut;S.tut=null;if(!t)return;const z=this.bul(f,p);if(z&&z[0]!==t.z[0]){this.bagla(c,t.z,z);c.sec=null}else if(z&&z[1]===t.z[1])c.sec=c.sec&&c.sec[1]===z[1]?null:z},
  yon:(f,c)=>c.sec?"Şimdi karşıdan eşine dokun.":c.b.includes(null)?"Soldan sağa parmağını kaydır, bağla.":"Hepsini bir daha hesapla, sonra Tamam.",
  zemin(x,W,H){manzara(x,W,H,{ufuk:0,gok:["#c6e39a","#c6e39a"],yer:["#cfe8a6","#9fcb6c"],leke:"rgba(60,110,40,.16)"})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this,kop=an&&!an.ok?yum((D.el-40)/24):0,R=["#e8590c","#1c7ed6","#ae3ec9","#2b8a3e"];
    if(!ok)kelebek(x,S,a,170,300,22);
    f.sag.forEach((s,i)=>{const b=T.sg(f,i),l=c.b.indexOf(i),se=c.sec&&c.sec[0]===1&&c.sec[1]===i;kart(x,b,"",12,{bg:"#fffdf4",line:l>=0&&!kop?R[l]:"#a8884a",lw:l>=0?3.4:2.2});
      if(s.tip==="t"){const m=yazW(x,s.y,20,"900");yaz(x,s.y,b.x+b.w/2,b.y+b.h/2+1,m>b.w-14?17.3:20,"#22314d","900")}else if(s.tip==="s"){yaz(x,s.d,b.x+b.w/2,b.y+b.h/2+1,28,"#22314d","900")}
      else{const g=(b.w-10)/s.g;for(let k=0;k<s.g;k++){const cx=b.x+5+g*(k+.5);x.fillStyle="#b98142";x.beginPath();x.ellipse(cx,b.y+38,g*.46,11,0,0,PI2);x.fill();const ust=s.e>3?Math.floor(s.e/2):0;for(let e=0;e<s.e;e++){const r=e<ust?0:1,m=r?s.e-ust:ust;yumurta(x,cx+((r?e-ust:e)-(m-1)/2)*Math.min(13,(g-3)/m),b.y+(ust?(r?46:28):42)-Math.max(0,Math.sin(S.t/14+k+i))*2*a,17)}}}
      if(se&&!an)secHalka(x,S,b)});
    f.sol.forEach((t,i)=>{const b=T.sl(f,i),se=c.sec&&c.sec[0]===0&&c.sec[1]===i;kart(x,b,"",12,{bg:"#fff",line:R[i],lw:3.4});dn(x,["dino_o","dino_b","dino_p","dino_g"][i],b.x+27,b.y+53,42,{sag:true,golge:false,zip:ok?Math.abs(Math.sin(D.okt/8+i))*7*a:an?0:sek(S,i,6)*a});yaz(x,t[0]+" × "+t[1],b.x+82,b.y+31,22,"#22314d","900");if(se&&!an)secHalka(x,S,b)});
    const ip=(p,q,col,al)=>{x.save();x.globalAlpha=al;x.lineCap="round";[["rgba(50,30,10,.55)",9],[col,5.5]].forEach(z=>{x.strokeStyle=z[0];x.lineWidth=z[1];x.beginPath();x.moveTo(p.x,p.y);x.bezierCurveTo(p.x+36,p.y+Math.sin(S.t/14)*4*a,q.x-36,q.y+10,q.x,q.y);x.stroke()});x.restore()};
    c.b.forEach((s,i)=>{if(s==null)return;const p=T.sl(f,i),q=T.sg(f,s);ip({x:p.x+p.w,y:p.y+30},{x:q.x,y:q.y+28},R[i],1-kop)});
    if(S.tut){const z=S.tut.z,b=z[0]?T.sg(f,z[1]):T.sl(f,z[1]);if(Math.hypot(S.tut.x-b.x-b.w/2,S.tut.y-b.y-b.h/2)>34)ip({x:z[0]?b.x:b.x+b.w,y:b.y+b.h/2},{x:S.tut.x,y:S.tut.y},"#7c5cff",.8)}
    if(D.yan)yazK(x,"?",170,150+Math.sin(S.t/9)*3,32,"#d9480f","#fff",6);
    if(ok)c.b.forEach((s,i)=>{if(f.sag[s].tip==="s")return;const q=T.sg(f,s),u=yum((D.okt-i*7)/12);if(u>0){x.save();x.translate(q.x-13,q.y+8);x.scale(u,u);x.fillStyle="#1f7a55";x.beginPath();x.arc(0,0,16,0,PI2);x.fill();x.strokeStyle="#fff";x.lineWidth=2.5;x.stroke();x.restore();yaz(x,f.sag[s].d,q.x-13,q.y+9,17.3,"#fff","900")}})},
  uret(r){const HE=[];for(let p=2;p<=9;p++)for(let q=2;q<=5;q++)HE.push([p,q]);const v=t=>t[0]*t[1];
    const sc=(n,sart,ek2)=>{for(let q=0;q<600;q++){const K=karis(r,HE.filter(sart)),L=[];for(const t of K)if(L.length<n&&!L.some(z=>v(z)===v(t)))L.push(t);if(L.length<n)continue;return L}return null};
    const top=t=>Array(t[0]).fill(t[1]).join(" + ");
    for(let d=0;d<300;d++){const A=sc(4,t=>t[0]<=4),B=sc(4,t=>t[0]<=4&&t[1]<=5&&v(t)>=6),C=sc(5,t=>v(t)>=12),E=sc(5,t=>t[0]>=2&&t[0]<=5&&v(t)>=8);if(!A||!B||!C||!E)continue;/* ilk iki turda kart tek bakışta belli olmasın: hem aynı adet hem aynı sayı en az iki kartta */if([A,B].some(L=>new Set(L.map(t=>t[0])).size>3||new Set(L.map(t=>t[1])).size>3))continue;
      const T=(L,tip,o)=>{const n=L.length-1,sag=karis(r,L.map((t,i)=>{let k=typeof tip==="string"?tip:tip[i];if(k==="y"&&t[0]>4)k="t";return{tip:k,d:v(t),y:k==="t"?top(t):"",g:t[0],e:t[1]}}));return TUR(Object.assign({sol:L.slice(0,n),sag,t:"Çarpma ve tekrarlı toplama",a:"es-"+L.slice(0,n).map(v).join("."),ansTxt:L.slice(0,n).map(t=>(t[0]+" × "+t[1]+" = "+v(t)).replace(/ /g,"\u00A0")).join(",  ")},o))};
      const F=[T(A,"t",{q:"Her dinoyu aynı sayıyı veren toplamaya bağla. Bir kart fazla kalacak.",hint:"Çarpmanın ilk sayısı kaç tane olduğunu, ikincisi hangi sayı olduğunu söyler.",bul:"Çarpma, tekrarlı toplama demek!"}),
        T(B,"y",{q:"Şimdi yuvalar geldi. Her dinoyu çarpmasını gösteren yuvalara bağla.",hint:"Önce yuva sayısına, sonra bir yuvadaki yumurtaya bak.",bul:"Yuvaları da doğru okudun!"}),
        T(C,"s",{q:"Kartlarda yalnız sonuçlar var. Dört dinoyu da sonucuna bağla.",hint:"Çarpmayı ritmik sayarak yap. Kolay olanlardan başla.",bul:"Bütün sonuçlar yerinde!"}),
        T(E,karis(r,["t","y","s","t","y"]),{q:"Son tur karışık: toplama, yuva ve sonuç birlikte. Bütün dinoları eşine bağla.",hint:"Her kartın kaç ettiğini bul. Sonra o sayıyı veren çarpmayı ara.",bul:"Her biçimini tanıdın!"})];return F}throw new Error("eş yok")},
  denet:f=>f.sol.some(t=>t[1]>5||t[0]>10)||new Set(f.sag.map(s=>s.d)).size<f.sag.length?"eş":null});
// =====================================================================================
// 1. sınıf 1 Şubat · AYAK İZİ BOYA (ayakizi), MAT.1.2.1, 1.2.2: çocuk fırçayı yolda sürükleyip iki yürüyüşün izlerini boyar; sayaç yok.
// Tamam'da yavru izlere basarak yürür. Doğruysa izler sayılır, iki yürüyüş iki renk olur ve aranan dino çıkar; yanlışta yavru bulamaz (yön söylenmez).
// Yolun ilk 10 izi kumda, sonraki 10 izi çimende: 10'u geçmek görülür. Zincir: her toplam sonraki turun ilk sayısıdır.
// =====================================================================================
const AI_UYE=[{ad:"anne",k:"dino_p",h:50},{ad:"baba",k:"dino_b",h:55},{ad:"abla",k:"dino_o",h:43},{ad:"dede",k:"dino_r",h:53}],AI_R=["#ef7d1a","#2f7fd6"];
function siluCiz(x,k,cx,gy,h,col,sag){const c=silu(k,col),b=vbb(k);if(!c||!b)return;const sc=h/(b.h*c.height);x.save();x.translate(cx,gy);if(sag)x.scale(-1,1);x.drawImage(c,-(b.x+b.w/2)*c.width*sc,-(b.y+b.h)*c.height*sc,c.width*sc,c.height*sc);x.restore()}
function izCiz(x,cx,cy,s,aci,o){x.save();x.translate(cx,cy);x.rotate(aci+Math.PI/2);x.scale(s/26,s/26);if(o.al!=null)x.globalAlpha*=o.al;x.beginPath();x.ellipse(0,5,6.4,6.6,0,0,PI2);[[-7.2,-4,-.5],[0,-7.5,0],[7.2,-4,.5]].forEach(q=>{x.moveTo(q[0]+3.4,q[1]);x.ellipse(q[0],q[1],3.5,7,q[2],0,PI2)});if(o.hale){x.strokeStyle=o.hale;x.lineWidth=4.5;x.lineJoin="round";x.stroke()}x.fillStyle=o.dol;x.fill();x.restore()}
yap("ayakizi",{sinif:1,gorev:"İzleri boya, yavru ailesini bulsun",ad:["Ayak İzi Boya","👣"],silAd:"↩ Sil",serit:["#a8d070","#7fb552"],bekle:"Yavru izleri takip ediyor…",
  ek:{X0:27,XR:301,Y1:152,R:51,
    yol(k){const s=clamp(k,0,20.4)*(2*(this.XR-this.X0)+Math.PI*this.R)/20,L1=this.XR-this.X0,L2=Math.PI*this.R;if(s<=L1)return{x:this.X0+s,y:this.Y1,a:0};if(s<=L1+L2){const t=(s-L1)/this.R;return{x:this.XR+Math.sin(t)*this.R,y:this.Y1+this.R-Math.cos(t)*this.R,a:t}}return{x:this.XR-(s-L1-L2),y:this.Y1+2*this.R,a:Math.PI}},
    izYer(k){const p=this.yol(k),d=(k%2?-1:1)*5.5;return{x:p.x-Math.sin(p.a)*d,y:p.y+Math.cos(p.a)*d,a:p.a}},
    yakin(p,m,pay){let en=null,uz=1e9;for(let k=Math.max(0,m-pay);k<=Math.min(20,m+pay);k+=.25){const q=this.yol(k),d=Math.hypot(q.x-p.x,q.y-p.y);if(d<uz){uz=d;en=k}}return{k:en,uz}}},
  bos:()=>({n:0}),
  hazir:(f,c)=>c.n?null:"Önce fırçayı yolda sürükle, izleri boya.",
  bak(f,c){const n=c.n,adim=clamp(230/n,12,22);return{ok:n===f.ek2[0]+f.ek2[1],n,adim,sure:(n+1.2)*adim,yan:"Yavru yürüdü ama "+f.kim+" burada yok."}},
  down(p,S,f,c){if(p.y<108||p.y>302)return;const q=this.yakin(p,10,20);if(q.uz>44){soyle(S,"Fırçayı yolun üstünde sürükle.");return}const k=Math.round(q.k);S.tut={k:q.k};if(k!==c.n){c.n=clamp(k,0,20);ses("pop")}},
  move(p,S,f,c){if(!S.tut)return;const q=this.yakin(p,S.tut.k,3.5);if(q.uz>70)return;S.tut.k=q.k;const k=clamp(Math.round(q.k),0,20);if(k!==c.n){c.n=k;ses("pop")}},
  up(p,S){S.tut=null},
  yon:(f,c)=>c.n?"Bitince Tamam'a bas, yavru yürüsün.":"Fırçayı yolda sürükle, izleri boya.",
  zemin(x,W,H){manzara(x,W,H,{ufuk:84,gok:["#bfe6f5","#fdf0d2"],tepe:["#d9c48c","#c9b070"],yer:["#ecd296","#e2c07c"],leke:"rgba(150,110,50,.22)"});
    const ys=this.Y1+this.R+15,g=x.createLinearGradient(0,ys,0,322);g.addColorStop(0,"#a9d173");g.addColorStop(1,"#86b957");x.fillStyle=g;x.beginPath();x.moveTo(0,ys+3);for(let px=0;px<=W;px+=19)x.quadraticCurveTo(px+9.5,ys-5,px+19,ys+3);x.lineTo(W,322);x.lineTo(0,322);x.closePath();x.fill();
    const ciz=(w,c,k0,k1,uc)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap=uc||"round";x.lineJoin="round";x.beginPath();for(let k=k0;k<=k1+.01;k+=.25){const q=this.yol(k);k>k0?x.lineTo(q.x,q.y):x.moveTo(q.x,q.y)}x.stroke()};
    ciz(48,"rgba(110,85,35,.4)",0,20);ciz(43,"#dcefb8",10.5,20);ciz(43,"#f9e8bf",0,10.5,"butt");ciz(43,"#f9e8bf",0,2);
    {const q=this.yol(10.5);x.save();x.translate(q.x,q.y);x.rotate(q.a);x.fillStyle="rgba(110,140,60,.55)";x.fillRect(-1.5,-21,3,42);x.restore()}},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,n=c.n;
    // aile albümü
    x.save();x.strokeStyle="#8a5a2b";x.lineWidth=2;x.beginPath();x.moveTo(-2,5);x.quadraticCurveTo(112,13,232,3);x.stroke();x.restore();
    AI_UYE.forEach((u,i)=>{const bul=i<f.sira||(ok&&i===f.sira),e=i===f.sira&&!ok,w=52,h=70,X=4+i*56,Y=9,yeni=ok&&i===f.sira?Math.sin(clamp(D.okt/16,0,1)*Math.PI)*.12:0;
      x.save();x.translate(X+w/2,Y-3);x.rotate(Math.sin(S.t/32+i*1.4)*.03*a);x.scale(1+yeni,1+yeni);x.translate(-X-w/2,3-Y);kart(x,{x:X,y:Y,w,h},"",12,{bg:"#fffdf5",line:e?"#ef7d1a":bul?"#3dbb8a":"#c9b48a",lw:e?3.4:2.2});
      x.fillStyle=bul?"#cdeaf5":"#efe4c8";x.beginPath();x.roundRect(X+4,Y+4,w-8,42,5);x.fill();x.fillStyle=bul?"#a8d06c":"#ddcba0";x.fillRect(X+4,Y+39,w-8,7);
      if(bul)dn(x,u.k,X+w/2,Y+43,u.h*.66,{sag:true,golge:false});else{siluCiz(x,u.k,X+w/2,Y+43,u.h*.66,e?"#a98a55":"#c3ad7e",true);yazK(x,"?",X+w/2+2,Y+27,e?22+Math.sin(S.t/12)*1.6:18,"#fff","rgba(90,60,20,.6)",3)}
      yaz(x,u.ad,X+w/2,Y+58,17.3,"#6b4a1c","900");x.restore()});
    // iki yürüyüş levhası
    [0,1].forEach(i=>{const X=234+i*73,iki=f.ek2[i]>9;x.fillStyle="#7a4a22";x.fillRect(X+30,70,7,22);kart(x,{x:X,y:8,w:67,h:66},"",12,{bg:"#fff8e6",line:AI_R[i],lw:3.4});yaz(x,i?"sonra":"önce",X+33.5,22,17.5,i?"#1f66b5":"#b85400","900");yaz(x,f.ek2[i],X+(iki?22:23),53,iki?26:30,"#3b2a14","900");izCiz(x,X+50,54,iki?16:20,-Math.PI/2,{dol:AI_R[i]})});
    let bas=0,yk=0,zip=0;if(an){const u=D.el/an.adim;bas=Math.min(an.n,Math.floor(u));yk=Math.min(an.n,bas+yum((u-bas)*1.25));if(u<an.n)zip=Math.sin(clamp((u-bas)*1.25,0,1)*Math.PI)*7*a;if(bas>an.son){an.son=bas;tin(420+(an.ok?bas*22:0))}}
    for(let k=1;k<=20;k++){const q=this.izYer(k);if(k>n){izCiz(x,q.x,q.y,24,q.a,{dol:"rgba(130,92,40,.17)"});continue}const gec=ok,cl=gec?AI_R[k<=f.ek2[0]?0:1]:"#8a4b22";izCiz(x,q.x,q.y,26*(an&&k===bas&&!an.bitti?1.14:1),q.a,{dol:cl,hale:gec?"#fff":"rgba(255,255,255,.75)"})}
    if(ok)for(let k=1;k<=n;k++){if(k!==f.ek2[0]&&k!==n&&k!==10)continue;const q=this.izYer(k);yazK(x,k,q.x,q.y+1,18,"#fff",AI_R[k<=f.ek2[0]?0:1],4)}
    if(ok){const u=yum(D.okt/34),p=this.yol(an.n),U=AI_UYE[f.sira],yon=p.a>1.6?-1:1;const vir=Math.abs(p.a-Math.PI/2)<1.2;let ux=yon>0?p.x-(p.x>150?44:-56):p.x-74;if(vir)ux=p.x-72;if(ux<30)ux=p.x+34;S.bulX=ux;const gy=(vir?this.Y1:p.y)-19,h=Math.min(an.n<10?45:57,U.h*1.12);x.save();x.beginPath();x.rect(0,0,380,gy+1);x.clip();dn(x,U.k,ux,gy+h*(1-u),h,{sag:ux<p.x,golge:false,zip:Math.abs(Math.sin(D.okt/9))*4*a*u});x.restore();let hx=ux+(p.x>ux?-38:38);if(hx<24)hx=p.x+34;ucus(x,"e_2665",Math.min(hx,360),gy-8,D.okt,2,18)}
    {const p=this.yol(yk+1.1*Math.min(1,yk)+(ok&&an.n>7&&an.n<12?.6:0)),yur=an&&!an.bitti,uz=D.yan;let sag=Math.cos(p.a)>-.2;if(uz)sag=Math.sin(S.t/15)>0;if(ok)sag=S.bulX>p.x;dn(x,"hr_sauropod",Math.max(26,p.x),p.y+9,40,{sag,yur:yur?S.t/3:!an?Math.sin(S.t/19)*2:null,zip:zip+(ok?Math.abs(Math.sin(D.okt/7))*7*a:!an?Math.max(0,Math.sin(S.t/13))*5*a:0)});if(uz)yazK(x,"?",p.x,p.y-42+Math.sin(S.t/9)*2,22,"#d9480f","#fff",4)}
    if(!an){const q=this.izYer(Math.max(1,n)),sal=n?0:Math.sin(S.t/13)*4*a;if(!n){x.save();x.globalAlpha=.35+.35*Math.abs(Math.sin(S.t/16));x.strokeStyle="#8a4b22";x.lineWidth=3;x.lineCap="round";x.lineJoin="round";for(let i=0;i<3;i++){const px=q.x+34+i*15;x.beginPath();x.moveTo(px,q.y-7);x.lineTo(px+7,q.y);x.lineTo(px,q.y+7);x.stroke()}x.restore()}spr(x,"hr_paintbrush",q.x+17+sal,q.y-17,44)}
    if(ok)ozet(x,f.ek2[0]+" + "+f.ek2[1]+" = "+an.n,an.n>9&&S.bulX>175?100:an.n>9?262:150,this.Y1+this.R,22)},
  uret(r){for(let d=0;d<4000;d++){const p=ri(r,3,5),q=ri(r,2,4),s1=p+q,c=ri(r,2,3),s2=s1+c,e=ri(r,4,6),s3=s2+e,g=ri(r,4,6);if(p===q||s1<6||s1>7||s2<8||s2>9||s3<12||s3>14||g+s3<17||g+s3>19||e===g||e===q||g===s1||g===s2)continue;
      const T=(i,m,n,o)=>TUR(Object.assign({sira:i,ek2:[m,n],kim:AI_UYE[i].ad,a:"iz-"+m+"+"+n,ansTxt:m+" + "+n+" = "+(m+n)+" adım"},o));
      return[T(0,p,q,{t:"Toplama (10 içinde)",q:"Anne önce "+p+", sonra "+q+" adım attı. İzlerini boya, yavru onu bulsun.",hint:"Önce ilk yürüyüşün izlerini boya. Durma, ikincisini üstüne say.",bul:"Yavru annesini buldu!"}),
        T(1,s1,c,{t:"Toplama (10 içinde)",q:"Baba "+s1+" adımdan sonra "+c+" adım daha attı. Onun izlerini de boya.",hint:"Baba annenin yolundan başladı. Oradan "+c+" adım daha say.",bul:"Baba da burada!"}),
        T(2,s2,e,{t:"10'a tamamlayarak toplama",q:"Abla "+s2+" adım gitti, üstüne "+e+" adım daha attı. Yolunu boya.",hint:"Kumda 10 iz var. Önce kumu bitir, kalan adımları çimende say.",bul:"Ablayı da çimende buldu!"}),
        T(3,g,s3,{t:"Toplama (20 içinde)",q:"Dede "+g+" adım attı, sonra ablanın "+s3+" adımlık yolundan gitti. Hepsini boya.",hint:"Büyük sayıdan başlamak daha kolay. Küçük sayıyı onun üstüne say.",bul:"Bütün aile bir arada!"})]}throw new Error("iz yok")},
  denet(f,i,F){const t=f.ek2[0]+f.ek2[1];return t>20||f.ek2[1]<1?"toplam "+t:i&&!f.ek2.includes(F[i-1].ek2[0]+F[i-1].ek2[1])?"zincir":i&&t<=F[i-1].ek2[0]+F[i-1].ek2[1]?"zorlaşmıyor":null}});
// =====================================================================================
// 1. sınıf 2 Şubat · KEMİK BİRLEŞTİR (kemik), MAT.1.1.5: ikişer ritmik sayma. Kaburgalar çift çift takılır, gövde her çiftte aynı boy uzar; sayaç yok.
// Tamam'da doğruysa kaburgalar 2, 4, 6 … diye sayılır, kaide yükselir, maket canlanır. Yanlışta maket sallanır, kaburgalar kasaya döner; yön söylenmez.
// =====================================================================================
yap("kemik",{sinif:1,gorev:"Kaburgaları ikişer tak, dino canlansın",ad:["Kemik Birleştir","🦴"],serit:["#c0b7a4","#948a76"],bekle:"Maket yerine oturuyor mu?",
  ek:{X:11,GY:262,BOY:134,P:23.5,sc(){return this.BOY/222},yer(s){return this.X+(s-17)*this.sc()},y(s){return this.GY-(239-s)*this.sc()},cift(f,c){return(f.bas-f.tek)/2+c.n},kabX(j){return this.yer(94)+(j+.5)*this.P},kasa:{x:262,y:22,w:110,h:78},
  kaburga(x,cx,cy,o){o=o||{};const b=o.boy||46,s=b/1.36;x.save();x.translate(cx,cy);if(o.al!=null)x.globalAlpha*=o.al;[-1,1].forEach(q=>{x.save();x.translate(q*b*.112,0);x.rotate(q*.05);x.scale(.66,1);spr(x,"bone",0,0,s,{rot:-Math.PI/4});x.restore()});x.restore()},
  govde(x,src,k,X,y0,s,e){let R=src._gvd;if(!R){R=[];try{const c=document.createElement("canvas");c.width=12;c.height=256;const q=c.getContext("2d");q.drawImage(src,103*k,0,12*k,256*k,0,0,12,256);[134,146,158,170,182,197].forEach(y=>{const d=q.getImageData(0,y-4,12,9).data;let a=[0,0,0],n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200){a[0]+=d[i];a[1]+=d[i+1];a[2]+=d[i+2];n++}R.push([y,a.map(v=>Math.round(v/Math.max(1,n))).join()])})}catch(h){R=[[134,"120,128,140"],[197,"190,190,185"]]}src._gvd=R}
    const L=X-1.5,Q=X+e+1.5,T=y0+128.5*s,B=y0+204*s,m=(L+Q)/2,yk=Math.min(13,e*.1),g=x.createLinearGradient(0,T-yk*.5,0,B+yk*.5);R.forEach(r=>g.addColorStop(clamp((r[0]-128)/76,0,1),"rgb("+r[1]+")"));
    x.save();x.fillStyle=g;x.beginPath();x.moveTo(L,T);x.bezierCurveTo(L+e*.3,T-yk,Q-e*.3,T-yk,Q,T);x.lineTo(Q,B);x.bezierCurveTo(Q-e*.25,B+yk,L+e*.25,B+yk,L,B);x.closePath();x.fill();x.clip();x.fillStyle="rgba(30,40,70,.2)";for(let i=0,n=Math.floor(e/15);i<n;i++){x.beginPath();x.ellipse(L+(i+.7)*e/(n+.4),T+(i%2?13:5)*s*1.6,4.2,3,.2,0,PI2);x.fill()}x.restore()},
  dino(x,src,ext,al,ey){if(!src)return;const s=this.sc(),y0=this.y(0)+(ey||0),x0=this.X-17*s,iw=src.naturalWidth||src.width,k=iw/256;x.save();if(al!=null)x.globalAlpha*=al;x.drawImage(src,0,0,108.6*k,256*k,x0,y0,108.6*s,256*s);if(ext>.1)this.govde(x,src,k,x0+108.6*s,y0,s,ext);x.drawImage(src,108.6*k,0,147.4*k,256*k,x0+108.6*s+ext,y0,147.4*s,256*s);x.restore()},
  kasaCiz(x,S,yanip){const k=this.kasa,y=k.y+34,a=azHareket()?.2:1;[0,1,2,3].forEach(i=>this.kaburga(x,k.x+17+i*25,y-3+(yanip&&i===1?-Math.abs(Math.sin(S.t/14))*7*a:0),{boy:48}));
    x.save();x.fillStyle="#b9813f";x.beginPath();x.roundRect(k.x,y+6,k.w,k.h-40,5);x.fill();x.strokeStyle="#7a4d1f";x.lineWidth=2.4;x.stroke();x.strokeStyle="rgba(122,77,31,.6)";x.lineWidth=1.8;x.beginPath();x.moveTo(k.x+3,y+21);x.lineTo(k.x+k.w-3,y+21);x.moveTo(k.x+14,y+7);x.lineTo(k.x+14,y+k.h-35);x.moveTo(k.x+k.w-14,y+7);x.lineTo(k.x+k.w-14,y+k.h-35);x.stroke();x.fillStyle="#5b3a17";[[7,13],[k.w-7,13],[7,30],[k.w-7,30]].forEach(q=>{x.beginPath();x.arc(k.x+q[0],y+q[1],1.7,0,PI2);x.fill()});x.restore()},
  cerceve(x,S,a){const b={x:6,y:12,w:50,h:62};x.save();x.strokeStyle="#7a4d1f";x.lineWidth=1.6;x.beginPath();x.moveTo(b.x+12,b.y+2);x.lineTo(b.x+b.w/2,b.y-9);x.lineTo(b.x+b.w-12,b.y+2);x.stroke();x.restore();kart(x,b,"",12,{bg:"#d8eef6",line:"#c08a3c",lw:4});x.fillStyle="#a8d06c";x.fillRect(b.x+4,b.y+b.h-14,b.w-8,10);dn(x,S.f&&S.f.dino||"hr_sauropod",b.x+b.w/2,b.y+b.h-8,42,{golge:false});spr(x,"hr_star",b.x+b.w-7,b.y+9,17,{rot:Math.sin(S.t/30)*.12*a})}},
  bos:()=>({n:0}),
  hazir:(f,c)=>c.n?null:"Önce kasadan kaburga al, dinoya tak.",
  bak(f,c){const P=this.cift(f,c),ok=f.bas+2*c.n===f.plan,ad=clamp(130/P,11,20);return{ok,P,ad,sure:ok?P*ad+50:92,yan:"Maket yerine oturmadı, kaburgalar kasaya döndü."}},
  down(p,S,f,c){if(hit(p,this.kasa,10)){S.tut={x:p.x,y:p.y,x0:p.x,y0:p.y,yeni:1};return}const P=this.cift(f,c);if(c.n&&hit(p,{x:this.yer(94),y:this.y(100),w:P*this.P,h:70},8))S.tut={x:p.x,y:p.y,x0:p.x,y0:p.y,yeni:0}},
  move(p,S){if(S.tut){S.tut.x=p.x;S.tut.y=p.y}},
  up(p,S,f,c){const t=S.tut;S.tut=null;if(!t)return;const d=Math.hypot(t.x-t.x0,t.y-t.y0);
    if(!t.yeni){if(d<16||t.y<104){c.n--;ses("pop")}return}
    if(d>=16&&!(t.y>108&&t.y<320)){soyle(S,"Kaburgayı dinonun gövdesine götür.");return}
    if(this.cift(f,c)>=10){soyle(S,"Dino salona sığmıyor.");return}
    c.n++;S.vur=S.t+14;S.uc={t:S.t,x:d<16?this.kasa.x+40:t.x,y:d<16?this.kasa.y+30:t.y,j:this.cift(f,c)-1};ses("pop")},
  yon:(f,c,S)=>S.tut&&S.tut.yeni?"Dinonun gövdesine bırak.":c.n?"İkişer say. Bitince Tamam'a bas.":"Kasadan bir çift al, dinoya tak.",
  zemin(x,W,H){let g=x.createLinearGradient(0,0,0,250);g.addColorStop(0,"#bfdbe8");g.addColorStop(1,"#e6f2f5");x.fillStyle=g;x.fillRect(0,0,W,250);x.fillStyle="rgba(70,120,150,.13)";for(let i=0;i<6;i++)x.fillRect(i*76-6,0,3,250);x.fillStyle="#b98d5b";x.fillRect(0,246,W,6);g=x.createLinearGradient(0,252,0,H);g.addColorStop(0,"#c99b66");g.addColorStop(1,"#a97a48");x.fillStyle=g;x.fillRect(0,252,W,H-252);x.strokeStyle="rgba(100,65,30,.25)";x.lineWidth=1.5;for(let i=-3;i<9;i++){x.beginPath();x.moveTo(190+(i-3)*46,252);x.lineTo(190+(i-3)*74,322);x.stroke()}
    // raf
    const k=this.kasa;x.fillStyle="rgba(60,35,10,.25)";x.fillRect(k.x-8,k.y+k.h+9,k.w+14,5);x.fillStyle="#8a5a2b";x.beginPath();x.roundRect(k.x-10,k.y+k.h,k.w+20,10,4);x.fill();x.fillStyle="#6d441c";[k.x+4,k.x+k.w-12].forEach(q=>{x.beginPath();x.moveTo(q,k.y+k.h+10);x.lineTo(q+8,k.y+k.h+10);x.lineTo(q+4,k.y+k.h+22);x.closePath();x.fill()})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,el=D.el,P=this.cift(f,c),hed=P*this.P;
    {const b={x:66,y:12,w:150,h:58};x.save();x.strokeStyle="#7a4d1f";x.lineWidth=2;x.beginPath();x.moveTo(b.x+22,b.y+2);x.lineTo(b.x+b.w/2,0);x.lineTo(b.x+b.w-22,b.y+2);x.stroke();x.restore();kart(x,b,"",12,{bg:"#fffaf0",line:"#8a5a2b",lw:3});yaz(x,f.plan,b.x+38,b.y+31,36,"#22314d","900");yaz(x,f.tek?"kemik":"kaburga",b.x+104,b.y+20,17.5,"#7a4d1f","900");this.kaburga(x,b.x+104,b.y+43,{boy:23})}
    if(f.resim)this.cerceve(x,S,a);
    if(D.bas<2)S.uz=hed;S.uz=S.uz==null?hed:S.uz+(hed-S.uz)*.2;const ext=Math.abs(hed-S.uz)<.3?hed:S.uz,ax=this.yer(49)-9,kw=P*this.P+(215-49)*this.sc()+18;
    let say=0,ku=0;if(an&&an.ok){say=Math.min(an.P,Math.floor(el/an.ad)+1);if(say>an.son){an.son=say;tin(380+say*38,.09)}ku=yum((el-an.P*an.ad-10)/28)}
    if(ku>0){const ky=this.GY-3+(1-ku)*26,g=x.createLinearGradient(0,ky,0,ky+26);g.addColorStop(0,"#f3f0ea");g.addColorStop(1,"#bdb5a6");x.save();x.globalAlpha=ku;x.fillStyle=g;x.beginPath();x.roundRect(ax,ky,kw,26,5);x.fill();x.strokeStyle="#8f8676";x.lineWidth=2;x.stroke();yaz(x,f.plan,ax+24,ky+14,18,"#5a4d38","900");x.restore()}
    const sal=an&&!an.ok?Math.sin(S.t/3)*.02*a:0,zip=ok?Math.abs(Math.sin(D.okt/9))*6*a:S.vur!=null&&S.t>=S.vur&&S.t<S.vur+16?Math.sin((S.t-S.vur)/16*Math.PI)*5*a:0,can=ok?yum(D.okt/36):0,dus=an&&!an.ok?yum((el-44)/34):0;
    golge(x,this.yer(130)+ext/2,this.GY,(200*this.sc()+ext)*1.05,ku>.5?.12:.25);x.save();if(sal){x.translate(this.yer(120),this.GY);x.rotate(sal);x.translate(-this.yer(120),-this.GY)}
    this.dino(x,boyali("hr_sauropod",f.tas||"tas"),ext,1,-zip);if(can)this.dino(x,IM(f.dino),ext,can,-zip);const ky2=this.y(150)-zip;
    if(f.tek){spr(x,"bone",this.yer(62),this.y(118)-zip,27,{rot:-Math.PI/4,al:1-can*.75});if(say)yazK(x,"1",this.yer(62)-19,this.y(118)-zip,18,"#a13f00","#fff",4)}
    for(let j=0;j<P;j++){let cx=this.kabX(j),cy=ky2;const u=S.uc&&S.uc.j===j&&S.t-S.uc.t<16?S.uc:null;if(u){const w=yum((S.t-u.t)/16);cx=ara(u.x,cx,w);cy=ara(u.y,cy,w)}else if(!ok){x.fillStyle=an&&an.ok&&j<say?"rgba(255,196,60,.45)":"rgba(95,65,35,.2)";x.beginPath();x.roundRect(cx-10.8,cy-25,21.6,50,6);x.fill()}
      if(dus&&j>=(f.bas-f.tek)/2){cx=ara(cx,this.kasa.x+50,dus);cy=ara(cy,this.kasa.y+36,dus)-Math.sin(dus*Math.PI)*20}
      this.kaburga(x,cx,cy,{boy:46,al:1-can*.75})}
    if(an&&an.ok&&say)for(let j=0;j<say;j++)yazK(x,f.tek+2*(j+1),this.kabX(j),this.y(98)-zip-(j%2?18:0),17.5,"#a13f00","#fff",4);
    x.restore();this.kasaCiz(x,S,!c.n&&!S.tut&&!ok);
    if(S.tut&&S.tut.yeni){const t=S.tut;if(Math.hypot(t.x-t.x0,t.y-t.y0)>6){x.save();x.strokeStyle="rgba(161,63,0,.55)";x.lineWidth=2.4;x.setLineDash([6,5]);x.beginPath();x.roundRect(this.kabX(P)-12,this.y(108),24,58,7);x.stroke();x.restore()}this.kaburga(x,t.x,t.y-10,{boy:54})}
    {const tak=S.vur!=null&&S.t>=S.vur&&S.t<S.vur+22?Math.sin((S.t-S.vur)/22*Math.PI)*9:0,zx=ok||D.yan?338:a>.9?200+Math.sin(S.t/46)*136:338;dn(x,"hr_sauropod",zx,319,50,{renk:"sari",sag:!ok&&!D.yan&&Math.cos(S.t/46)>0,yur:S.t/4,zip:(ok?Math.abs(Math.sin(D.okt/7))*10:tak||Math.abs(Math.sin(S.t/9))*7)*a})}
    if(ok){ucus(x,"e_2728",Math.min(335,this.yer(225)+ext),this.y(60),D.okt,4,20);ozet(x,f.ansTxt,170,305,18)}},
  uret(r){const p1=sec(r,[8,10]),p2=p1+sec(r,[4,6]),p3=11,p4=p3+sec(r,[6,8]),diz=(s,p)=>{const L=[];for(let v=s;v<=p;v+=2)L.push(v);return L.length>7?L.slice(0,3).join(", ")+" … "+L.slice(-2).join(", "):L.join(", ")};
    const T=(bas,tek,plan,o)=>TUR(Object.assign({bas,tek,plan,t:"İkişer sayma",a:"kaburga-"+bas+"-"+plan},o));
    return[T(0,0,p1,{dino:"hr_sauropod",q:"Müzedeki dinoya "+p1+" kaburga gerek. Kaburgaları ikişer say, tak.",hint:"Her çiftte 2 kaburga var. İkişer ikişer say.",bul:"Dino canlandı!",ansTxt:diz(2,p1)}),
      T(p1,0,p2,{dino:"hr_sauropod",q:"Dino uzamak istiyor. "+p1+" kaburgası var, "+p2+" kaburga olsun. İkişer tak.",hint:ek(p1,"den")+" sonra ikişer say. Her çiftte sayı 2 büyür.",bul:"Dino uzadı, kaidesine sığdı!",ansTxt:diz(p1,p2)}),
      T(1,1,p3,{dino:"dino_b",tas:"tasm",resim:1,q:"Mavi dinonun boynunda 1 kemik hazır. İkişer tak, "+p3+" kemik olsun.",hint:"Boyundaki kemikle başla, 1 de. Sonra ikişer ekle.",bul:"Mavi dino da canlandı!",ansTxt:diz(1,p3)}),
      T(p3,1,p4,{dino:"dino_b",tas:"tasm",resim:1,q:"Mavi dino müzenin en uzunu olsun. "+p3+" kemiği var, "+p4+" kemik olsun.",hint:ek(p3,"den")+" sonra ikişer say. Sayılar her çiftte 2 büyür.",bul:"Müzenin en uzun dinosu!",ansTxt:diz(p3,p4)})]},
  denet:(f,i,F)=>f.plan>20||(f.plan-f.bas)%2||f.plan<=f.bas?"plan":i%2&&F[i-1].plan!==f.bas?"zincir":null});
// =====================================================================================
// 1. sınıf 16 Şubat · DİNO DOMİNO (domino), MAT.1.2.3: baştaki taşın toplamı kadar noktası olan taşlar yapılır; boş yarıya nokta konur.
// Dino baştaki taşı iter: bütün toplamlar aynıysa taşlar sırayla devrilir ve zil çalar. Yanlışta hepsi sallanır, geri doğrulur; hangisi olduğu söylenmez.
// 2. ve 4. turda bir taşın iki yarısı da boştur; toplamı tutan ve öbürlerinden farklı her taş doğrudur.
// =====================================================================================
yap("domino",{sinif:1,gorev:"Toplamı aynı dominoları yap, zili çaldır",ad:["Dino Domino","🁫"],serit:["#a8d070","#7fb552"],bekle:"Dino ilk taşı itiyor…",
  ek:{yer(f,i,y){return{x:74+i*68,y:78+y*62,w:60,h:60}},eksi:{x:120,y:262,w:56,h:48},arti:{x:206,y:262,w:56,h:48},
    nok:[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8],[0,2,3,4,5,6,8],[0,1,2,3,5,6,7,8],[0,1,2,3,4,5,6,7,8]],
    yari(x,X,Y,w,n,col){this.nok[n].forEach(k=>{x.fillStyle=col;x.beginPath();x.arc(X+w/2+(k%3-1)*w*.27,Y+w/2+(Math.floor(k/3)-1)*w*.27,w*.092,0,PI2);x.fill()})}},
  bos:f=>({v:f.tas.map(t=>[t[0]||0,t[1]||0]),sec:(()=>{for(let i=0;i<f.tas.length;i++)for(let y=0;y<2;y++)if(!f.tas[i][y])return[i,y]})()}),
  hazir(f,c){for(let i=0;i<f.tas.length;i++)for(let y=0;y<2;y++)if(!c.v[i][y])return"Boş yarılara artıyla nokta koy.";return null},
  bak(f,c){const top=f.bas[0]+f.bas[1],hep=[f.bas].concat(c.v),ay=(p,q)=>(p[0]===q[0]&&p[1]===q[1])||(p[0]===q[1]&&p[1]===q[0]),es=hep.some((p,i)=>hep.some((q,j)=>j>i&&ay(p,q))),tut=c.v.every(p=>p[0]+p[1]===top),ok=tut&&!es;return{ok,sure:ok?52+c.v.length*13+30:92,yan:tut?"Aynı domino iki kez var. Farklı bir taş yap.":"Taşlar devrilmedi, zil çalmadı."}},
  down(p,S,f,c){for(let i=0;i<f.tas.length;i++)for(let y=0;y<2;y++)if(hit(p,this.yer(f,i+1,y),3)){if(f.tas[i][y]){soyle(S,"Bu yarının noktaları hazır. Boş yarıyı seç.");return}c.sec=[i,y];ses("pop");return}
    const d=hit(p,this.eksi,4)?-1:hit(p,this.arti,4)?1:0;if(d){const[i,y]=c.sec,n=clamp(c.v[i][y]+d,0,9);if(n!==c.v[i][y]){c.v[i][y]=n;tin(320+n*30,.05)}else soyle(S,d>0?"Bir yarıya en çok 9 nokta sığar.":"Bu yarı zaten boş.")}},
  yon:(f,c)=>c.v.some(p=>p.includes(0))?"Boş yarıyı seç, artıyla nokta koy.":"Her taşın noktalarını topla, sonra Tamam.",
  zemin(x,W,H){manzara(x,W,H,{ufuk:120,gok:["#a5d8f0","#eef8ea"],tepe:["#b4d595","#98c676"],tb:34,yer:["#d9c08a","#b99658"],leke:"rgba(120,85,35,.2)"});x.fillStyle="#8a5526";x.fillRect(0,206,W,10);x.fillStyle="#c98d4b";x.fillRect(0,202,W,7)},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this;bulutlar(x,S,a,20,2);const hep=[f.bas].concat(c.v),n=hep.length;
    // zil
    x.fillStyle="#6b3d14";x.fillRect(350,92,6,112);x.fillRect(326,92,30,6);const cal=ok?Math.sin(S.t/2.4)*.45*a:Math.sin(S.t/22)*.08*a;x.save();x.translate(330,98);x.rotate(cal);spr(x,"hr_bell",0,22,38);x.restore();
    const it=an?yum((D.el-10)/18):0,dx=37+it*14-(an&&D.el>40?yum((D.el-40)/16)*14:0);dn(x,"dino_r",dx,204,72,{sag:true,zip:ok?Math.abs(Math.sin(D.okt/8))*10*a:an?0:sek(S,0,8)*a,rot:an&&D.el<40?it*.12:0});
    for(let i=n-1;i>=0;i--){const b=T.yer(f,i,0);let r=0;if(an){if(an.ok)r=yum((D.el-26-i*13)/15)*1.02;else r=Math.sin(clamp((D.el-24-i*4)/14,0,3)*Math.PI)*.12*a}else r=Math.sin(S.t/25+i)*.008*a;
      x.save();x.translate(b.x+b.w,204);x.rotate(r);x.translate(-b.x-b.w,-204);const w=60,y0=80,sar=i===0;x.fillStyle="rgba(50,35,15,.3)";x.beginPath();x.roundRect(b.x+3,y0+3,w,124,10);x.fill();x.fillStyle=sar?"#ffd966":"#fffdf4";x.beginPath();x.roundRect(b.x,y0,w,122,10);x.fill();x.strokeStyle=sar?"#a87400":"#6f5830";x.lineWidth=3;x.stroke();x.lineWidth=2;x.beginPath();x.moveTo(b.x+7,y0+61);x.lineTo(b.x+w-7,y0+61);x.stroke();
      [0,1].forEach(y=>{const bo=i&&!f.tas[i-1][y],Y=y0+1+y*61;if(bo&&!ok){x.fillStyle="rgba(124,92,255,.12)";x.beginPath();x.roundRect(b.x+4,Y+3,w-8,54,7);x.fill()}T.yari(x,b.x+1,Y,58,hep[i][y],bo?"#7c3aed":"#2b2118");if(bo&&!an&&c.sec[0]===i-1&&c.sec[1]===y)secHalka(x,S,{x:b.x+6,y:Y+5,w:w-12,h:50});else if(bo&&!hep[i][y])yaz(x,"?",b.x+w/2,Y+31,26,"rgba(91,63,214,.65)","900")});x.restore()}
    if(ok){ucus(x,"e_1f3b5",330,80,D.okt,3,24);ozet(x,f.ansTxt,190,252,19)}
    else if(!an){dgm(x,T.eksi,"−");dgm(x,T.arti,"+")}
    hap(x,"Sarı taş kadar",150,44,17.5,"#5b3fd6","#fff")},
  uret(r){for(let d=0;d<4000;d++){const t1=ri(r,6,9),p=()=>{const u=ri(r,2,t1-2);return[u,t1-u]},b1=p(),u1=ri(r,1,t1-1),u2=ri(r,1,t1-1),t3=ri(r,11,13),b3=ri(r,4,9),h3=ri(r,4,9),k3=ri(r,4,9),t4=ri(r,12,14),b4=ri(r,5,9),h4=ri(r,5,9);
      const ay=(m,n,t)=>m===n||m===t-n,uy=(v,t)=>v>=1&&v<=9&&t-v>=1&&t-v<=9;if(ay(u1,b1[0],t1)||ay(u2,b1[0],t1)||ay(u1,u2,t1)||b1[0]>9||[u1,u2].some(v=>!uy(v,t1)))continue;
      if(![b3,h3,k3].every(v=>uy(v,t3))||ay(b3,h3,t3)||ay(b3,k3,t3)||ay(h3,k3,t3))continue;if(![b4,h4].every(v=>uy(v,t4))||ay(b4,h4,t4)||t4===t3)continue;
      const say=t=>{let s=0;for(let v=1;v<=t/2;v++)if(uy(v,t))s++;return s};if(say(t4)<3||say(t1)<3)continue;const son1=[u2,t1-u2];
      const T=(bas,tas,o)=>{const t=bas[0]+bas[1];return TUR(Object.assign({bas,tas,t:"Toplamı aynı olan toplamalar",a:"domino-"+t,ansTxt:bas[0]+" + "+bas[1]+" = "+t+", hepsi aynı"},o))};
      return[T(b1,[[u1,0],[0,t1-u2]],{q:"Zil çalsın: bütün taşların toplamı sarı taşla aynı olsun. Boş yarılara nokta koy.",hint:"Önce sarı taşın noktalarını topla. Hazır noktaların üstüne say.",bul:"Zil çaldı, toplamlar aynı!"}),
        T(son1,[[0,0]],{q:"Tamamen boş taşı sen yap. Toplamı sarı taşla aynı, noktaları farklı olsun.",hint:"Sarı taşta toplam kaç? Aynı toplamı veren başka iki sayı düşün.",bul:"Farklı taş, aynı toplam!"}),
        T([b3,t3-b3],[[h3,0],[0,k3]],{q:"Yeni sarı taş 10'dan çok noktalı. Öbür taşları da onunla eşitle.",hint:"Noktaları önce 10'a tamamla, kalanı üstüne ekle.",bul:"10'u geçen toplamlar da tuttu!"}),
        T([b4,t4-b4],[[0,h4],[0,0]],{q:"Son sıra! Üç taş da farklı olsun ama toplamları aynı kalsın.",hint:"Önce yarısı hazır taşı tamamla. Sonra başka iki sayı bul.",bul:"Üç farklı toplama, tek sonuç!"})]}throw new Error("domino yok")},
  denet:f=>f.bas[0]+f.bas[1]>18||f.bas.some(v=>v<1||v>9)?"toplam":f.tas.some(t=>t.some(v=>v&&(f.bas[0]+f.bas[1]-v>9||f.bas[0]+f.bas[1]-v<1)))?"yarı":null});
// =====================================================================================
// 1. sınıf 17 Şubat · DİNONUN ELMALARI (tsub1elma), MAT.1.2.4: sepette bir miktar elma var; hangi dallar sallanırsa sepet istenen sayıya tam gelir?
// Dallardaki elmalar sayılır, uyan her dal seçimi doğrudur. Yanlışta sepet devrilir, elmalar ağaca döner; az mı çok mu olduğu söylenmez.
// =====================================================================================
yap("tsub1elma",{sinif:1,gorev:"Doğru dalları salla, sepeti doldur",ad:["Dinonun Elmaları","🍎"],serit:["#a8d070","#7fb552"],bekle:"Dino dalları sallıyor…",
  ek:{D:[[176,52],[262,40],[330,78],[206,122],[298,136]],dl(i){const d=this.D[i];return{x:d[0]-39,y:d[1]-32,w:78,h:66}},
    el(n,k){const ust=n>3?Math.floor(n/2):0,r=k<ust?0:1,m=r?n-ust:ust;return{x:((r?k-ust:k)-(m-1)/2)*23,y:ust?(r?13:-10):4}}},
  bos:f=>({s:f.dal.map(()=>0)}),
  hazir:(f,c)=>c.s.some(v=>v)?null:"Önce sallanacak dala dokun.",
  bak(f,c){const t=f.bas+c.s.reduce((s,v,i)=>s+(v?f.dal[i]:0),0),ok=t===f.hed;return{ok,sure:ok?110:96,yan:"Sepet devrildi, elmalar dallarına döndü."}},
  down(p,S,f,c){let en=-1,uz=52;f.dal.forEach((v,i)=>{const d=Math.hypot(p.x-this.D[i][0],(p.y-this.D[i][1]));if(d<uz){uz=d;en=i}});if(en>=0){c.s[en]=c.s[en]?0:1;ses("pop")}},
  yon:(f,c)=>c.s.some(v=>v)?"Yine dokunursan dal seçilmez.":"Sallanacak dallara dokun.",
  zemin(x,W,H){manzara(x,W,H,{ufuk:214,gok:["#a5d8f0","#ecf7e6"],tepe:["#b9d99a","#9fcb7c"],tb:34,yer:["#a5cf72","#83b956"],leke:"rgba(60,100,40,.2)"});
    let g=x.createLinearGradient(235,0,275,0);g.addColorStop(0,"#9a6431");g.addColorStop(1,"#6f4420");x.fillStyle=g;x.beginPath();x.moveTo(238,300);x.quadraticCurveTo(250,240,246,170);x.lineTo(272,170);x.quadraticCurveTo(268,240,284,300);x.closePath();x.fill();
    x.strokeStyle="#7d4f27";x.lineCap="round";this.D.forEach(d=>{x.lineWidth=11;x.beginPath();x.moveTo(258,196);x.quadraticCurveTo(258,d[1]+42,d[0],d[1]+20);x.stroke()});
    this.D.forEach(d=>{[[0,0,40],[-22,8,25],[22,8,25],[-10,-14,25],[12,-14,25]].forEach((q,i)=>{x.fillStyle=i?"#5fae3f":"#4f9b33";x.beginPath();x.ellipse(d[0]+q[0],d[1]+q[1],q[2],q[2]*.76,0,0,PI2);x.fill()});x.fillStyle="rgba(170,225,110,.35)";x.beginPath();x.ellipse(d[0]-9,d[1]-13,22,12,-.3,0,PI2);x.fill()})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this;kelebek(x,S,a,70,42,24);const BX=138,BY=300,yg=k=>{k%=20;return{x:BX-35+(k%5)*17.5,y:232-Math.floor(k/5)*16.5}}; // sepetteki yer: beşerli sıra, her elma görünür
    const sr=[];c.s.forEach((v,i)=>{if(v)for(let k=0;k<f.dal[i];k++)sr.push(i+"-"+k)});
    // sepet
    const dev=an&&!an.ok?yum((D.el-52)/14)*(1-yum((D.el-78)/16)):0;x.save();x.translate(BX,BY);x.rotate(dev*.55);x.translate(-BX,-BY);
    sprG(x,"hr_basket",BX,BY,96,{yon:"w"});for(let k=f.bas-1;k>=0;k--){const q=yg(k);spr(x,"hr_red_apple",q.x,q.y,18)}kart(x,{x:BX-27,y:BY-34,w:54,h:31},"",12,{bg:"#fff7e0",line:"#a8743a"});yaz(x,ok?f.hed:f.bas,BX,BY-18,21,"#7a2e00","900");x.restore();
    // dino ve isteği
    dn(x,"dino_g",49,304,92,{sag:true,zip:ok?Math.abs(Math.sin(D.okt/8))*9*a:an?0:sek(S,0,7)*a,rot:an&&D.el<40?Math.sin(S.t/3)*.05*a:0});
    if(!ok){const b={x:6,y:118,w:112,h:58};kart(x,b,"",12,{bg:"#fff",line:"#d8cff5"});spr(x,"hr_red_apple",b.x+30,b.y+29,32);yaz(x,f.hed,b.x+76,b.y+30,30,"#a3120b","900");x.save();x.fillStyle="#fff";x.beginPath();x.moveTo(b.x+48,b.y+57);x.lineTo(b.x+58,b.y+72);x.lineTo(b.x+66,b.y+57);x.fill();x.restore()}
    if(f.hed>10)dn(x,"dino_p",334,304,64,{zip:ok?Math.abs(Math.sin(D.okt/8+1))*9*a:an?0:sek(S,1.5,6)*a}); // arkadaşı
    // dallar ve elmalar
    f.dal.forEach((n,i)=>{const d=T.D[i],s=c.s[i],sal=(s&&!an?Math.sin(S.t/5+i)*2.4:0)*a+(an&&s&&D.el<34?Math.sin(S.t/1.7)*4*a:0);if(s&&!an){x.save();x.strokeStyle="#ffd43b";x.lineWidth=4;x.beginPath();x.ellipse(d[0],d[1],46,37,0,0,PI2);x.stroke();x.restore()}
      for(let k=0;k<n;k++){const e=T.el(n,k);let px=d[0]+e.x+sal,py=d[1]+e.y+Math.sin(S.t/14+i+k)*1.5*a,sz=24;if(an&&s){const j=sr.indexOf(i+"-"+k),u=yum((D.el-24-j*2.4)/22);const q=yg(f.bas+j),gx=q.x,gy=q.y;let v=u;if(!an.ok)v=u*(1-yum((D.el-64)/20));px=ara(px,gx,v);py=ara(py,gy,v)-Math.sin(v*Math.PI)*18;sz=ara(24,18,v)}spr(x,"hr_red_apple",px,py,sz)}});
    if(ok){ucus(x,"e_2665",60,186,D.okt,3,22);ozet(x,f.ansTxt,252,220,21)}},
  uret(r){const L=t=>{for(let d=0;d<300;d++){const D5=Array.from({length:5},()=>ri(r,1,5));if(new Set(D5).size<4)continue;let s=0,mn=9;for(let m=1;m<32;m++){let u=0,k=0;for(let i=0;i<5;i++)if(m>>i&1){u+=D5[i];k++}if(u===t.g){s++;mn=Math.min(mn,k)}}if(s>=1&&s<=t.cok&&mn>=t.enaz&&!D5.includes(t.enaz>1?t.g:-1))return D5}return null};
    for(let d=0;d<4000;d++){const b1=ri(r,2,3),h1=ri(r,6,8),h2=ri(r,9,10),b3=h2,h3=ri(r,14,16),h4=sec(r,[19,20]),bas4=ri(r,8,9);const g=[h1-b1,h2-h1,h3-b3,h4-bas4];if(g[0]<4||g[1]<2||g[0]===g[1]||g[2]===g[0]||g[3]<10)continue;const D1=L({g:g[0],cok:4,enaz:1}),D2=L({g:g[1],cok:3,enaz:1}),D3=L({g:g[2],cok:4,enaz:2}),D4=L({g:g[3],cok:4,enaz:3});if(!D1||!D2||!D3||!D4)continue;
      const T=(bas,hed,dal,o)=>TUR(Object.assign({bas,hed,dal,t:"Eksik toplananı bulma",a:"elma-"+hed,ansTxt:bas+" + "+(hed-bas)+" = "+hed},o));
      return[T(b1,h1,D1,{q:"Sepette "+b1+" elma var, dino "+h1+" elma istiyor. Hangi dalları sallasın?",hint:"Sepetteki sayıdan başla, istenen sayıya kadar say. Kaç elma eksik?",bul:"Sepet tam istediği gibi!"}),
        T(h1,h2,D2,{q:"Dinonun karnı büyüdü, şimdi "+h2+" elma istiyor. Doğru dalları seç.",hint:"Sepette artık "+h1+" elma var. Üstüne kaç tane gelmeli?",bul:"Sepet yine tam oldu!"}),
        T(b3,h3,D3,{q:"Arkadaşı da geldi, "+h3+" elma gerekiyor. Birden çok dal seçmelisin.",hint:b3===10?"Sepette 10 elma var. Üstüne kaç elma gelmeli? Tek dal yetmez.":"Sepeti önce 10'a tamamla, sonra saymayı sürdür. Tek dal yetmez.",bul:"İkisine de yetecek elma var!"}),
        T(bas4,h4,D4,{q:"Birkaç elma yediler, "+bas4+" elma kaldı. Akşama "+h4+" elma olsun, dalları seç.",hint:"Önce kaç elma eksik, onu bul. Bu kez en az üç dal gerekiyor.",bul:"Akşam yemeği hazır!"})]}throw new Error("elma yok")},
  denet:f=>f.hed>20||f.hed<=f.bas||f.dal.some(v=>v<1||v>5)?"sayı":null});
// =====================================================================================
// 1. sınıf 23 Şubat · ÖRTÜLÜ YUVA (r1yuv1), MAT.1.2.2: örtünün altında kaç yumurta olduğu yazılı; çocuk o sayıdan sonra açıktaki yumurtaları
// sayarak istenen sıradaki yumurtayı bulur, üstüne lamba koyar. (18 Şubat tsub1kaya "görünen + saklanan kaç" ile aynı iş olmasın diye bilinmeyen değişti.)
// Doğruda örtü kalkar, yumurtalar numaralanır, yavru çıkar. Yanlışta lamba söner; hangi yana kayıldığı söylenmez.
// =====================================================================================
yap("r1yuv1",{sinif:1,gorev:"Örtüden sonra say, çatlayan yumurtayı bul",ad:["Örtülü Yuva","🪺"],serit:["#a8d070","#7fb552"],bekle:"Lamba yumurtayı ısıtıyor…",
  ek:{X0:10,XR:316,Y1:150,R:47,AR:40,OW:i=>i?100:122,
    yol(s){const L1=this.XR-this.X0,L2=Math.PI*this.R;if(s<=L1)return{x:this.X0+s,y:this.Y1,a:0};if(s<=L1+L2){const t=(s-L1)/this.R;return{x:this.XR+Math.sin(t)*this.R,y:this.Y1+this.R-Math.cos(t)*this.R,a:t}}return{x:this.XR-(s-L1-L2),y:this.Y1+2*this.R,a:Math.PI}},
    // sıra: örtüler ve açıktaki yumurtalar. {o:örtü no, s, n} ya da {k:kaçıncı, s}
    dizi(f){const L=[];let s=0,k=0;f.par.forEach((p,i)=>{if(i%2===0){const w=this.OW(i);L.push({o:i/2,s:s+w/2,n:p,k0:k});s+=w;k+=p}else for(let j=0;j<p;j++){s+=this.AR;k++;L.push({k,s:s-this.AR/2+2})}});return L},
    yer(f,k){const z=this.dizi(f).find(q=>q.k===k);return z?this.yol(z.s):null},
  ortu(x,S,cx,cy,t,D,sal,o){const a=D.a,n=Math.sin(S.t/16+cx)*3.4*a+sal,w=o?48:60;const g=x.createLinearGradient(0,cy-58,0,cy+26);g.addColorStop(0,"#8ccb66");g.addColorStop(1,"#4d8a35");x.fillStyle=g;x.beginPath();x.moveTo(cx-w,cy+16);x.bezierCurveTo(cx-w+2,cy-38-n,cx-22,cy-60-n,cx,cy-57-n);x.bezierCurveTo(cx+24,cy-60-n,cx+w-2,cy-36-n,cx+w,cy+16);x.quadraticCurveTo(cx+w-14,cy+32,cx+28,cy+19);x.quadraticCurveTo(cx+14,cy+33,cx,cy+20);x.quadraticCurveTo(cx-14,cy+33,cx-28,cy+19);x.quadraticCurveTo(cx-w+14,cy+32,cx-w,cy+16);x.closePath();x.fill();x.strokeStyle="#35661f";x.lineWidth=2.4;x.stroke();
    [[-38,-14],[36,-18],[-10,-36],[14,12],[-32,14]].forEach((q,i)=>spr(x,"hr_herb",cx+q[0],cy+q[1]-n*.5,22,{al:.75,rot:i}));kart(x,{x:cx-36,y:cy-26,w:72,h:38},"",12,{bg:"#fff7e0",line:"#8a5526",lw:3});yaz(x,t,cx-13,cy-6,27,"#3b2a14","900");spr(x,"hr_egg",cx+18,cy-7,25,{yon:"h"})}},
  bos:()=>({L:[]}),
  hazir:(f,c)=>c.L.length<f.hed.length?(f.hed.length>1?"İki yumurtaya da lamba koy.":"Önce bir yumurtaya dokun, lambayı koy."):null,
  bak(f,c){const ok=f.hed.every(h=>c.L.includes(h));return{ok,sure:ok?60+(f.geri?f.son-f.hed[0]+1:f.hed[f.hed.length-1]-f.say0)*15:88,yan:"Lamba söndü, yumurta çatlamadı. Yeniden say."}},
  down(p,S,f,c){let en=null,uz=34;this.dizi(f).forEach(z=>{if(!z.k)return;const q=this.yol(z.s),d=Math.hypot(q.x-p.x,q.y-4-p.y);if(d<uz){uz=d;en=z.k}});if(en==null){if(p.y>70&&p.y<300)soyle(S,"Açıktaki yumurtalardan birine dokun.");return}
    const i=c.L.indexOf(en);if(i>=0)c.L.splice(i,1);else{c.L.push(en);if(c.L.length>f.hed.length)c.L.shift()}S.vur=S.t;ses("pop")},
  yon:(f,c)=>!c.L.length?"Sırayla say, yumurtaya dokun.":c.L.length<f.hed.length?"Bir lamba daha var.":"Bitince Tamam'a bas.",
  zemin(x,W,H,f){manzara(x,W,H,{ufuk:74,gok:["#4b4a86","#d99a7c"],tepe:["#8c6b86","#7a6a62"],tb:18,yer:["#a98a5e","#8c6d45"],leke:"rgba(70,45,20,.25)"});
    const L=this.dizi(f),z=L[L.length-1],son=z.s+20,ciz=(w,c,y)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap="round";x.lineJoin="round";x.beginPath();for(let s=8;s<=son;s+=6){const q=this.yol(s);s>8?x.lineTo(q.x,q.y+y):x.moveTo(q.x,q.y+y)}x.stroke()};
    ciz(46,"rgba(60,35,12,.55)",2);ciz(41,"#e3c48d",0);ciz(28,"#d3ae72",1)},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this,L=T.dizi(f),dog=an&&an.ok;
    for(let i=0;i<9;i++){x.save();x.globalAlpha=.45+.45*Math.sin(S.t/16+i*2);x.fillStyle="#fff7c9";x.beginPath();x.arc((i*47+20)%375,8+(i*29)%44,2.3,0,PI2);x.fill();x.restore()}
    kelebek(x,S,a,84,256,30);
    // anne ve istediği yumurtalar
    dn(x,"dino_o",34,86,66,{sag:true,zip:ok?Math.abs(Math.sin(D.okt/8))*7*a:an?0:sek(S,0,7)*a});
    f.hed.forEach((h,i)=>{const w=f.hed.length>1?104:158,X=f.hed.length>1?84+i*116:104,b={x:X,y:9,w,h:46};kart(x,b,"",12,{bg:"#fffdf2",line:"#e08a00",lw:3});yaz(x,h+".",X+32,33,27,"#a34a00","900");if(w>130)yaz(x,"yumurta",X+103,33,18.5,"#5b3a17","900");else spr(x,"hr_egg",X+76,32,31,{yon:"h",rot:Math.sin(S.t/10+i)*.12*a})});
    // sayma: örtü kalkar, sonra yumurtalar sırayla numaralanır
    const ac=dog?yum((D.el-4)/24):0;let gorN=0;if(dog){const u=Math.floor((D.el-30)/15);if(u>=0){gorN=u+1;if(gorN>an.son){an.son=gorN;tin(360+gorN*28)}}}
    const nu=k=>dog&&(ok||(f.geri?k>f.son-gorN:k<=f.say0+gorN)),sal=an&&!an.ok?Math.sin(S.t/2)*3*a:0;
    L.forEach(z=>{const q=T.yol(z.s);if(z.o!=null){
        if(ac>0){const m=z.n,st=Math.min(5,Math.ceil(m/2));for(let j=0;j<m;j++){const r=Math.floor(j/st),w=r?m-st:st,cx=q.x+(j%st-(Math.min(w,st)-1)/2)*21,cy=q.y+1+r*22;yumurta(x,cx,cy,26,{al:ac})}}
        if(ac<1){x.save();x.globalAlpha=1-ac;T.ortu(x,S,q.x,q.y-ac*60,f.gizle?"?":z.n,D,sal,z.o);x.restore()}
        if(ok)hap(x,String(z.n),q.x,q.y-42,18,"#4d8a35","#fff");return}
      const sec=c.L.includes(z.k),he=f.hed.includes(z.k)&&ok,sl=Math.sin(S.t/9+z.k*1.7);
      if(sec&&!(an&&!an.ok&&D.el>40)){x.save();x.globalAlpha=.55+.12*Math.sin(S.t/6);x.fillStyle="#ffe66b";x.beginPath();x.arc(q.x,q.y-3,28,0,PI2);x.fill();x.restore()}
      if(he){dn(x,z.k%2?"hr_sauropod":"dino_b",q.x,q.y+12-Math.abs(Math.sin(D.okt/7+z.k))*6*a,44,{golge:false,sag:q.a>1.6});yazK(x,z.k,q.x,q.y+20,19,"#a34a00","#fff",5);return}
      yumurta(x,q.x,q.y+16,36,{rot:sl*(sec?.19:.15)*a});
      if(nu(z.k))yazK(x,z.k,q.x,q.y,19,"#5b3a17","#fff",4)});
    // seçilen yumurtanın lambası, yumurtanın üstünde asılı
    if(!ok)c.L.forEach(k=>{const q=T.yer(f,k);if(!q)return;const v=S.vur&&k===c.L[c.L.length-1]?Math.max(0,1-(S.t-S.vur)/10)*16:0,son=an&&!an.ok&&D.el>40;const vir=q.a>.45&&q.a<2.7;spr(x,"bulb",q.x-(vir?37:0),q.y-(vir?2+Math.max(0,q.a-1.2)*17:39)-v+Math.sin(S.t/12+k)*1.5*a,29,{rot:vir?Math.PI/2:Math.PI,renk:son?"gri":undefined})});
    // son yumurtanın tabelası
    if(f.geri){const z=L[L.length-1],q=T.yol(z.s),X=Math.max(86,q.x-26);kart(x,{x:X-80,y:q.y-22,w:80,h:46},"",12,{bg:"#fffaf0",line:"#8a5526",lw:3});yaz(x,"sonuncu",X-40,q.y-10,17.3,"#8a5526","900");yaz(x,f.son+".",X-40,q.y+10,21,"#3b2a14","900")}
    if(ok){ucus(x,"e_2665",344,72,D.okt,2,18);ozet(x,f.oz,190,293,18.5)}},
  uret(r){const di=(p,q)=>{const L=[];if(p<=q)for(let v=p;v<=q;v++)L.push(v);else for(let v=p;v>=q;v--)L.push(v);return L.join(", ")};
    for(let d=0;d<4000;d++){const n1=ri(r,5,7),a1=ri(r,3,4),h1=n1+a1,n2=h1,a2=ri(r,2,4),b2=a2+ri(r,2,3),son=ri(r,16,19),g=ri(r,3,5),m3=ri(r,8,9),h3=son-g,p=ri(r,4,6),v=ri(r,2,3),q=ri(r,3,5),e=ri(r,2,4),h4=p+v+q+e,out2=Math.max(6,b2+1);
      if(n2<8||n2>10||n2+a2<11||b2>7||n2+out2>20||son-m3<7||h4<13||h4>17||p+v+q+5>20||h3===h4||h3===n2+a2||h3===n2+b2||h4===n2+b2||h4===n2+a2||p===n1||a1===a2)continue;
      const T=(par,hed,o)=>TUR(Object.assign({par,hed,say0:par[0],t:"Üstüne sayma",a:"ortu-"+par.join("-")+"-"+hed.join("-")},o));
      return[T([n1,7],[h1],{ansTxt:"Örtüden sonra "+a1+". yumurta",oz:di(n1+1,h1),q:"Örtünün altında "+n1+" yumurta var. Saymayı sürdür, "+h1+". yumurtanın üstüne lamba koy.",hint:"Açıktaki ilk yumurta kaçıncı? Örtüde yazan sayıdan sonra ne gelir?",bul:"Yavru yumurtadan çıktı!"}),
        T([n2,out2],[n2+a2,n2+b2],{ansTxt:"Örtüden sonra "+a2+". ve "+b2+". yumurta",oz:di(n2+1,n2+b2),q:"Yeni örtünün altında "+n2+" yumurta var. "+(n2+a2)+". ve "+(n2+b2)+". yumurtaya lamba koy.",hint:"Örtüdeki sayıdan saymaya devam et. 10'u geçince de durma.",bul:"İki yavru birden çıktı!"}),
        T([son-m3,m3],[h3],{geri:1,gizle:1,son,ansTxt:"Sondan "+(g+1)+". yumurta",oz:di(son,h3),q:"Örtüdeki sayı silindi ama son yumurta "+son+". yumurta. "+h3+". yumurtaya lamba koy.",hint:"Bu kez sondan başla. Geriye doğru birer birer say.",bul:"Geriye sayıp buldun!"}),
        T([p,v,q,5],[h4],{ansTxt:"İkinci örtüden sonra "+e+". yumurta",oz:ek(p+v+q,"den")+" sonra "+di(p+v+q+1,h4),q:"İki örtü var, altlarında kaç yumurta olduğu yazıyor. "+h4+". yumurtaya lamba koy.",hint:"Önce birinci örtüden ikincisine kadar say. İkinci örtüdekileri de üstüne ekle.",bul:"İki örtüyü de aştın!"})]}throw new Error("yuva yok")},
  denet:f=>{const t=f.par.reduce((s,v)=>s+v,0);return t>20||f.hed.some(h=>h>t||h<=f.par[0])||f.geri&&t!==f.son?"sayı":null}});
// =====================================================================================
// 1. sınıf 24 Şubat · FOSİL RAFI (r1raf1), MAT.1.2.1: fosiller yanlış raflara karışmış; çocuk onları raftan rafa taşıyıp etiketlere uydurur.
// Bir raf azalırken öbürü artar. 3. turda üç raf eşit, 4. turda üst raf iki fazla olacak. Yanlışta müze ışığı yanmaz; hangi rafın tutmadığı söylenmez.
// =====================================================================================
yap("r1raf1",{sinif:1,gorev:"Fosilleri raftan rafa taşı, etiketler tutsun",ad:["Fosil Rafı","🦴"],serit:["#c0b7a4","#948a76"],bekle:"Müze müdürü rafları sayıyor…",tut:true,
  ek:{kap:f=>f.san?8:10,tasi(S,f,c,r){const s=c.sec;if(!s||r<0||r===s.r)return false;if(c.r[r].length>=this.kap(f)){soyle(S,"Bu raf doldu.");return false}const z=c.r[s.r].splice(s.k,1)[0];c.r[r].push(z);S.vur={r,t:S.t};c.sec=null;ses("pop");return true},ry(f,r){return f.hed.length===2?[104,228][r]:[82,170,258][r]},fx(f,k){return 92+(k+(f.san?2:0))*(284/10)},san(f,r){return f.san?f.san[r]:0},
    raf(f,y){for(let r=0;r<f.hed.length;r++)if(y>this.ry(f,r)-66&&y<=this.ry(f,r)+16)return r;return -1}},
  bos:f=>({r:f.var_.map((n,i)=>Array.from({length:n-(f.san?f.san[i]:0)},(_,k)=>(i*7+k*3)%4)),sec:null}),
  hazir:(f,c)=>c.r.every((L,i)=>L.length+(f.san?f.san[i]:0)===f.var_[i])?"Önce bir fosili başka rafa taşı.":null,
  bak(f,c){const n=c.r.map((L,i)=>L.length+this.san(f,i)),ok=n.every((v,i)=>v===f.cev[i]);return{ok,sure:ok?90:92,yan:"Müze ışığı yanmadı. Rafları yeniden say."}},
  down(p,S,f,c){const r=this.raf(f,p.y);if(r<0||p.x<74){c.sec=null;return}if(c.sec&&r!==c.sec.r){this.tasi(S,f,c,r);return}
    const k=Math.round((p.x-this.fx(f,0))/28.4);if(k>=0&&k<c.r[r].length){const ay=c.sec&&c.sec.r===r&&c.sec.k===k;c.sec=ay?null:{r,k};S.tut=ay?null:{x:p.x,y:p.y,x0:p.x,y0:p.y};ses("pop")}else c.sec=null},
  move(p,S){if(S.tut){S.tut.x=p.x;S.tut.y=p.y}},
  up(p,S,f,c){const t=S.tut;S.tut=null;if(!t)return;if(Math.hypot(p.x-t.x0,p.y-t.y0)>18){if(!this.tasi(S,f,c,this.raf(f,p.y)))c.sec=null}},
  yon:(f,c)=>c.sec?"Şimdi gideceği rafa dokun.":"Fosile dokun ya da başka rafa sürükle.",
  zemin(x,W,H,f){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#cfe3ea");g.addColorStop(1,"#a9c5d0");x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle="rgba(255,255,255,.25)";for(let i=0;i<6;i++)x.fillRect(i*70,0,30,320);
    f.hed.forEach((h,r)=>{const y=this.ry(f,r);x.fillStyle="rgba(50,30,10,.2)";x.fillRect(74,y+14,300,5);x.fillStyle="#8a5526";x.beginPath();x.roundRect(4,y,372,14,5);x.fill();x.fillStyle="#b87c42";x.beginPath();x.roundRect(4,y-1,372,7,4);x.fill()})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,isik=ok?1:0;
    f.hed.forEach((h,r)=>{const y=this.ry(f,r);if(ok||(an&&an.ok&&D.el>20+r*18)){x.save();x.globalAlpha=.3+.08*Math.sin(S.t/7+r);x.fillStyle="#ffe066";x.beginPath();x.roundRect(74,y-60,300,60,10);x.fill();x.restore()}
      if(c.sec&&c.sec.r!==r&&!an){x.save();x.globalAlpha=.3+.2*Math.sin(S.t/8);x.strokeStyle="#7c5cff";x.lineWidth=3;x.setLineDash([8,6]);x.beginPath();x.roundRect(77,y-58,296,56,10);x.stroke();x.restore()}
      const b={x:6,y:y-52,w:62,h:48},bosE=h==null&&f.tip==="fark"&&r;if(!bosE)kart(x,b,"",12,{bg:"#fffaf0",line:"#8a5526",lw:3});if(h==null){x.save();x.strokeStyle="#7c5cff";x.lineWidth=3.5;x.lineCap="round";if(f.tip==="esit"){[-6,6].forEach(q=>{x.beginPath();x.moveTo(b.x+20,b.y+24+q);x.lineTo(b.x+42,b.y+24+q);x.stroke()})}x.restore();if(f.tip==="fark"&&!r){yaz(x,"2",b.x+31,b.y+15,19,"#5b3fd6","900");yaz(x,"fazla",b.x+31,b.y+34,17.5,"#5b3fd6","900")}}else yaz(x,h,b.x+31,b.y+26,29,"#3b2a14","900");
      if(f.san){const X=100,Y=y-44;x.save();x.fillStyle="#c98f4a";x.beginPath();x.roundRect(X-22,Y,46,43,5);x.fill();x.strokeStyle="#7a4d1f";x.lineWidth=2.4;x.stroke();x.beginPath();x.moveTo(X-21,Y+9);x.lineTo(X+23,Y+9);x.moveTo(X-21,Y+34);x.lineTo(X+23,Y+34);x.stroke();x.restore();kart(x,{x:X-15,y:Y+8,w:32,h:27},"",6,{bg:"#fff8e6",line:"#7a4d1f",lw:1.6});yaz(x,f.san[r],X+1,Y+22.5,21,"#3b2a14","900")}c.r[r].forEach((z,k)=>{const se=c.sec&&c.sec.r===r&&c.sec.k===k;let px=this.fx(f,k),py=y-2,h=z%2?27:31;const yv=S.vur&&S.vur.r===r&&k===c.r[r].length-1?Math.max(0,1-(S.t-S.vur.t)/10)*16:0;if(se&&S.tut&&Math.hypot(S.tut.x-S.tut.x0,S.tut.y-S.tut.y0)>10){px=S.tut.x;py=S.tut.y+14}
        const s2=ok?Math.abs(Math.sin(D.okt/8+k*.7+r))*7*a:an&&!an.ok?0:Math.max(0,Math.sin(S.t/13+k*1.3+r*2))*4*a;sprG(x,z%2?"hr_spiral_shell":"bone",px,py-yv-s2-(se?6:0),h,{rot:se?Math.sin(S.t/5)*.15:0});if(se){x.save();x.strokeStyle="#7c5cff";x.lineWidth=3;x.beginPath();x.arc(px,py-20,18,0,PI2);x.stroke();x.restore()}})});
    if(D.yan)yazK(x,"?",356,this.ry(f,0)-44+Math.sin(S.t/9)*3,24,"#d9480f","#fff",5);
    dn(x,"dino_b",f.hed.length===2?330:342,320,f.hed.length===2?62:40,{zip:ok?Math.abs(Math.sin(D.okt/8))*9*a:sek(S,0,7)*a});
    if(ok)ozet(x,f.ansTxt,170,298,18)},
  uret(r){for(let d=0;d<20000;d++){const a1=ri(r,4,6),b1=ri(r,7,9),m1=ri(r,2,3),h2=[ri(r,3,8),ri(r,3,8),ri(r,3,8)],t2=h2[0]+h2[1]+h2[2],v2=[ri(r,2,9),ri(r,2,9)];v2.push(t2-v2[0]-v2[1]);
      const e=sec(r,[5,6]),s3=[ri(r,1,4),ri(r,1,4),ri(r,1,4)],v3=[ri(r,2,9),ri(r,2,9)];v3.push(3*e-v3[0]-v3[1]);const u=ri(r,8,10),v4=ri(r,4,7),t4=2*u-2,s4=[ri(r,2,5),ri(r,2,5)],V4=[v4,t4-v4],G=(v,s)=>v-s>=1&&v-s<=8;
      if(a1+b1>15||t2<14||t2>18||new Set(h2).size<3||v2[2]<2||v2[2]>9||v2.filter((v,i)=>v===h2[i]).length||v2.reduce((s,v,i)=>s+Math.abs(v-h2[i]),0)>10)continue;
      // kutular: açıktaki fosiller göz kararı eşitlenince ya da 2 fazla yapılınca tur bitmesin
      if(new Set(s3).size<3||v3.some((v,i)=>v===e||v>9||!G(v,s3[i])||!G(e,s3[i]))||v3.reduce((s,v)=>s+Math.abs(v-e),0)<4||s4[0]===s4[1]||V4[1]>10||u-v4<2||u-v4>4||V4.some((v,i)=>!G(v,s4[i]))||!G(u,s4[0])||!G(u-2,s4[1]))continue;
      const T=(hed,var_,cev,o)=>TUR(Object.assign({hed,var_,cev,t:"Artma ve azalma",a:"raf-"+cev.join(".")},o));
      return[T([a1+m1,b1-m1+1],[a1,b1+1],[a1+m1,b1-m1+1],{q:"Bir raf azalacak, öbürü artacak. Fosilleri taşı, iki etiket de tutsun.",hint:"Raftaki fosilleri say, etiketiyle karşılaştır. Kaç tane yer değiştirmeli?",ansTxt:a1+" + "+m1+" = "+(a1+m1)+",  "+(b1+1)+" − "+m1+" = "+(b1-m1+1),bul:"İki etiket de tuttu!"}),
        T(h2,v2,h2,{q:"Müzeye bir raf daha geldi. Üç rafı da etiketlerine uydur.",hint:"Hangi rafta etiketten fazla fosil var? Hangisinde eksik var?",ansTxt:h2.join(" + ")+" = "+t2,bul:"Üç raf da tamam!"}),
        T([null,null,null],v3,[e,e,e],{tip:"esit",san:s3,q:"Kutuların içinde de fosil var. Kutularla birlikte üç rafta eşit sayıda fosil olsun.",hint:"Kutudaki sayıdan başla, yanındaki fosilleri üstüne say. Hangi raf en kalabalık?",ansTxt:e+" + "+e+" + "+e+" = "+3*e,bul:"Üç raf da eşit!"}),
        T([null,null],V4,[u,u-2],{tip:"fark",san:s4,q:"Kutudakileri de say. Üst rafta alt raftan 2 fazla fosil olsun.",hint:"Her rafın toplamını bul. Bir fosil taşıyınca hangi raf azalır, hangisi artar?",ansTxt:(u-2)+" + 2 = "+u,bul:"Üst raf tam 2 fazla!"})]}throw new Error("raf yok")},
  denet:f=>{const t=L=>L.reduce((s,v)=>s+v,0);return t(f.var_)!==t(f.cev)||t(f.cev)>20||f.var_.concat(f.cev).some(v=>v>10||v<1)?"sayı":null}});
// =====================================================================================
// 1. sınıf 25 Şubat · GÖLET KURBAĞASI (tsub1kurb), MAT.1.1.5: iki kurbağa aynı anda birbirine doğru zıplar; biri ileri, öbürü geri sayar. Çocuk
// buluşacakları yaprağa çiçek koyar. (Ocak toca1geri "yuva kaç adım geride" ile aynı olmasın diye tek kurbağa ve kart sayısı kaldırıldı.)
// Yanlışta gölete sis çöker, kurbağalar yerinde kalır; buluşma yeri görünmez.
// =====================================================================================
yap("tsub1kurb",{sinif:1,gorev:"Kurbağaların buluşacağı yaprağı bul",ad:["Gölet Kurbağası","🐸"],serit:["#9ccf6a","#6fa94a"],bekle:"Kurbağalar zıplamaya hazır…",
  ek:{yr(n){const i=n-1,r=Math.floor(i/10),c=i%10;return{x:27+c*36.2,y:142+r*88}}},
  bos:()=>({n:null}),
  hazir:(f,c)=>c.n==null?"Önce bir yaprağa dokun, çiçeği koy.":null,
  bak(f,c){const ok=c.n===f.cev,ad=f.yol.length-1;return{ok,ad,sure:ok?24+ad*24:94,yan:"Sis çöktü, kurbağalar çiçekte buluşamadı."}},
  down(p,S,f,c){let en=null,uz=36;for(let n=1;n<=20;n++){const q=this.yr(n),d=Math.max(Math.abs(p.x-q.x)*1.6,Math.abs(p.y-q.y)*.8);if(d<uz){uz=d;en=n}}if(en==null)return;if(en===f.bas_||en===f.bas2){soyle(S,"Orada kurbağa var. Başka yaprak seç.");return}c.n=c.n===en?null:en;S.vur=S.t;ses("pop")},
  yon:(f,c)=>c.n==null?"Nerede buluşurlar? Çiçeği koy.":"İki kurbağa da buraya konar mı?",
  zemin(x,W,H){let g=x.createLinearGradient(0,0,0,90);g.addColorStop(0,"#a5d8f0");g.addColorStop(1,"#e4f5ea");x.fillStyle=g;x.fillRect(0,0,W,96);x.fillStyle="#8fc765";x.beginPath();x.moveTo(0,92);for(let px=0;px<=W;px+=30)x.quadraticCurveTo(px+15,80,px+30,92);x.lineTo(W,110);x.lineTo(0,110);x.fill();g=x.createLinearGradient(0,96,0,H);g.addColorStop(0,"#6cc3e0");g.addColorStop(1,"#3a93bd");x.fillStyle=g;x.fillRect(0,96,W,H-96)},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this;
    x.save();x.strokeStyle="rgba(255,255,255,.5)";x.lineWidth=2.4;for(let i=0;i<9;i++){const px=(i*47+S.t*.35*a)%410-20,py=112+(i*53)%190;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+9,py-4,px+18,py);x.stroke()}x.restore();
    // kurbağa kartları: kaçar zıplıyor, ne yana
    f.har.forEach((h,i)=>{const b={x:84+i*148,y:8,w:142,h:50},ge=i===1,cl=ge?"#1f5fb8":"#1f6b2e";kart(x,b,"",12,{bg:"#fffdf2",line:cl,lw:3});spr(x,"hr_frog",b.x+(ge?b.w-22:22),b.y+25,32,{flip:ge,renk:ge?"mavi":undefined});yaz(x,h===1?"birer":"ikişer",b.x+71,b.y+26,19,cl,"900");x.save();x.strokeStyle=cl;x.lineWidth=4.5;x.lineCap="round";x.lineJoin="round";const X=b.x+(ge?20:b.w-20),y=b.y+25,s=ge?-1:1;x.beginPath();x.moveTo(X-9*s,y);x.lineTo(X+9*s,y);x.moveTo(X+2*s,y-7);x.lineTo(X+9*s,y);x.lineTo(X+2*s,y+7);x.stroke();x.restore()});
    dn(x,"dino_p",40,96,62,{sag:true,zip:ok?Math.abs(Math.sin(D.okt/8))*8*a:an?0:sek(S,1,5)*a});
    // yapraklar
    for(let n=1;n<=20;n++){const q=T.yr(n),dal=Math.sin(S.t/19+n*.9)*2.4*a,g=f.gor.includes(n);x.save();x.translate(q.x,q.y+dal);x.fillStyle="rgba(20,70,90,.25)";x.beginPath();x.ellipse(1,5,17,9,0,0,PI2);x.fill();x.fillStyle="#58b04a";x.beginPath();x.moveTo(0,0);x.ellipse(0,0,17.2,12.5,0,-.35,PI2-.75);x.closePath();x.fill();x.strokeStyle="#2f7d2a";x.lineWidth=2;x.stroke();x.restore();if(g||ok)yazK(x,n,q.x,q.y+27+dal,18,"#0b3c52","#eafaff",4)}
    x.save();x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=3;x.setLineDash([3,7]);x.beginPath();x.moveTo(367,150);x.quadraticCurveTo(380,188,190,186);x.quadraticCurveTo(4,186,14,222);x.stroke();x.restore();
    // çiçek
    if(c.n!=null){const q=T.yr(c.n),v=S.vur?Math.max(0,1-(S.t-S.vur)/10)*20:0;spr(x,"hr_hibiscus",q.x,q.y-11-v-(ok?20:0)+Math.sin(S.t/19+c.n*.9)*2.4*a,ok?26:30,{rot:Math.sin(S.t/14)*.15*a})}
    // iki kurbağa aynı anda zıplar
    const u=an&&an.ok?clamp((D.el-10)/24,0,an.ad):0,k=an&&an.ok?Math.min(an.ad-1,Math.floor(u)):0,w=clamp((u-k)*1.35,0,1);if(an&&an.ok&&w>.95&&k+1>an.son){an.son=k+1;tin(360+k*40)}
    const kur=(Y,i)=>{let fx,fy,fl=i===1;if(an&&an.ok){const p=T.yr(Y[k]),q=T.yr(Y[k+1]),bul=k===an.ad-1?yum(w)*13*(i?1:-1):0;fx=ara(p.x,q.x,yum(w))+bul;fy=ara(p.y,q.y,w)-Math.sin(w*Math.PI)*28}else{const q=T.yr(Y[0]);fx=q.x;fy=q.y-Math.max(0,Math.sin(S.t/12+i*2))*6*a}if(ok)fy-=Math.abs(Math.sin(D.okt/8+i))*7*a;spr(x,"hr_frog",fx,fy-10,ok?30:34,{flip:fl,renk:i?"mavi":undefined});return[fx,fy]};
    if(an&&!an.ok){const v=yum((D.el-16)/30);kur(f.yol,0);kur(f.yol2,1);for(let i=0;i<12;i++)spr(x,"hr_cloud",(i%6)*72+12+Math.sin(S.t/20+i)*8*a,140+Math.floor(i/6)*92,96,{yon:"w",al:v*.93});if(v>.9){kur(f.yol,0);kur(f.yol2,1)}}else{kur(f.yol,0);kur(f.yol2,1)}
    if(ok){ucus(x,"e_2665",30,62,D.okt,2,18);[[f.yol,0,"#1f7a3a"],[f.yol2,1,"#1f5fb8"]].forEach(([Y,sag,cl])=>{const t=Y.join(", "),w=yazW(x,t,17.3)+18;hap(x,t,sag?372-w/2:8+w/2,292,17.3,cl,"#fff")})}},
  uret(r){for(let d=0;d<8000;d++){const g1=ri(r,1,4),k1=3,c1=g1+k1,k2=sec(r,[3,4]),g2=ri(r,2,7),c2=g2+2*k2,k3=sec(r,[3,4]),g3=ri(r,1,5),c3=g3+2*k3,k4=sec(r,[4,5]),g4=ri(r,2,7),c4=g4+k4;
      if(c1+k1>10||c2<11||c2+k2>19||c3+2*k3>20||c4+2*k4>20||c4+2*k4<14||new Set([c1,c2,c3,c4]).size<4||new Set([g1,g2,g3,g4]).size<4)continue;
      const yo=(b,ad,k)=>Array.from({length:k+1},(_,i)=>b+i*ad),hep=Array.from({length:20},(_,i)=>i+1);
      const T=(cev,k,h1,h2,gor,o)=>{const yol=yo(cev-k*h1,h1,k),yol2=yo(cev+k*h2,-h2,k);return TUR(Object.assign({bas_:yol[0],bas2:yol2[0],cev,har:[h1,h2],yol,yol2,gor:[...new Set(gor.filter(n=>n!==cev).concat(yol[0],yol2[0]))],t:"İleri ve geri sayma",a:"kurbaga-"+cev+"-"+k,ansTxt:cev+" numaralı yaprak"},o))};
      return[T(c1,k1,1,1,hep.filter(n=>n%2||n===10||n===20),{q:"İki kurbağa aynı anda birbirine doğru birer zıplıyor. Buluşacakları yaprağa çiçek koy.",hint:"Yeşil kurbağa ileri sayıyor, mavi geri sayıyor. İkisi aynı anda zıplıyor.",bul:"Çiçeğin yanında buluştular!"}),
        T(c2,k2,2,1,[1,5,10,15,20],{q:"Yağmur bazı sayıları sildi. Yeşil kurbağa ikişer, mavi birer zıplıyor. Nerede buluşurlar?",hint:"Bir parmağını yeşile, bir parmağını maviye koy. İkisini birlikte zıplat.",bul:"Farklı adımla buluştular!"}),
        T(c3,k3,2,2,[1,10,20],{q:"Bu kez ikisi de ikişer zıplıyor. Çiçeği buluşacakları yaprağa koy.",hint:"İkişer zıplayan kurbağa aradaki yaprağa basmaz. Sayıları birer atla.",bul:"İkişer sayıp buluştular!"}),
        T(c4,k4,1,2,[1,10,20],{q:"Şimdi yeşil birer, mavi ikişer zıplıyor. Hangi yaprakta buluşurlar? Çiçeği koy.",hint:"Yeşil bir yaprak giderken mavi iki yaprak gidiyor. Ortada buluşmazlar.",bul:"Bu kez de buluştular!"})]}throw new Error("gölet yok")},
  denet:f=>f.cev<1||f.cev>20||f.yol.concat(f.yol2).some(n=>n<1||n>20)||f.yol[f.yol.length-1]!==f.cev||f.yol2[f.yol2.length-1]!==f.cev?"yol":null});
// =====================================================================================
// 1. sınıf 26 Şubat · 10'A TAMAMLA (onluk), MAT.1.2.2: çocuk yuvaları iple birbirine bağlar; bağlı yuvalardaki yumurtalar toplam 10 olmalı.
// İp yalnız yan yana ya da alt alta duran yuvaya yetişir (13 Şubat fkart1 "iki kart seç, toplamı tuttur" ile aynı iş olmasın diye).
// 1. turda ikili, 2. turda üçlü, 3. turda ikili ve üçlü, 4. turda ikili, üçlü, dörtlü bağlar. Hiç yuva dışarıda kalmaz; 10 yapan her bağlama doğrudur.
// Yanlışta ipler çözülür, hangi bağın tutmadığı söylenmez.
// =====================================================================================
yap("onluk",{sinif:1,gorev:"Yuvaları bağla, 10 yumurta yap",ad:["10'a Tamamla","🔟"],serit:["#a8d070","#7fb552"],bekle:"Anne dinolar ipleri çekiyor…",silAd:"↩ İpleri çöz",
  ek:{komsu(f,i,j){const s=f.yer[i],q=f.yer[j];return Math.abs(s%3-q%3)+Math.abs(Math.floor(s/3)-Math.floor(q/3))===1},
    bagla(S,c,i,j){if(!this.komsu(S.f,i,j)){soyle(S,"İp yalnız yan yana ya da alt alta uzanır.");return}const k=c.b.findIndex(z=>(z[0]===i&&z[1]===j)||(z[0]===j&&z[1]===i));if(k>=0)c.b.splice(k,1);else c.b.push([i,j]);tin(420,.08)},yv(f,i){const n=f.say.length,s=f.yer[i];return{x:66+(s%3)*124,y:n>6?56+Math.floor(s/3)*92:78+Math.floor(s/3)*130}},
    bul(f,p){let en=-1,uz=56;f.say.forEach((v,i)=>{const q=this.yv(f,i),d=Math.hypot(p.x-q.x,(p.y-q.y)*1.15);if(d<uz){uz=d;en=i}});return en},
    grup(f,c){const g=f.say.map((_,i)=>i),b=i=>g[i]===i?i:b(g[i]);c.b.forEach(([p,q])=>{g[b(p)]=b(q)});const G={};f.say.forEach((_,i)=>{const k=b(i);(G[k]=G[k]||[]).push(i)});return Object.values(G)}},
  bos:()=>({b:[]}),
  hazir:(f,c)=>c.b.length?null:"Parmağını bir yuvadan öbürüne kaydır, bağla.",
  bak(f,c){const G=this.grup(f,c),tek=G.filter(g=>g.length===1),on=!tek.length&&G.every(g=>g.reduce((s,i)=>s+f.say[i],0)===10),ok=on&&(!f.boy||G.every(g=>g.length===f.boy));return{ok,G,sure:ok?80:92,yan:on?"Toplamlar tuttu ama bir ipte "+(f.boy>2?"üç":"iki")+" yuva olacaktı.":"İpler çözüldü. Her ipte tam 10 yumurta olmalı."}},
  down(p,S,f,c){const i=this.bul(f,p);if(i<0)return;if(c.sec!=null&&c.sec!==i){this.bagla(S,c,c.sec,i);c.sec=null;return}S.tut={i,x:p.x,y:p.y,git:0};ses("pop")},
  move(p,S,f,c){const t=S.tut;if(!t)return;t.x=p.x;t.y=p.y;const j=this.bul(f,p);if(j>=0&&j!==t.i&&this.komsu(f,t.i,j)){const q=this.yv(f,j);if(Math.hypot(p.x-q.x,p.y-q.y)<34){this.bagla(S,c,t.i,j);t.i=j;t.git=1;c.sec=null}}},
  up(p,S,f,c){const t=S.tut;S.tut=null;if(!t)return;const j=this.bul(f,p);if(j>=0&&j!==t.i){this.bagla(S,c,t.i,j);c.sec=null}else if(!t.git)c.sec=c.sec===t.i?null:t.i},
  yon:(f,c)=>c.b.length?"Aynı ipi yine çizersen çözülür.":"Bir yuvadan öbürüne kaydır, bağla.",
  zemin(x,W,H){manzara(x,W,H,{ufuk:0,gok:["#b4d97c","#b4d97c"],yer:["#bfdf8b","#93c360"],leke:"rgba(60,110,40,.18)"});x.fillStyle="rgba(70,120,40,.3)";for(let i=0;i<30;i++){const px=(i*83+14)%W,py=12+(i*47)%300;x.beginPath();x.moveTo(px,py);x.lineTo(px+2,py-7);x.lineTo(px+4,py);x.closePath();x.fill()}},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this,kop=an&&!an.ok?yum((D.el-40)/26):0;
    kelebek(x,S,a,190,f.say.length>6?300:300,24);
    const ip=(p,q,al)=>{x.save();x.globalAlpha=al;x.lineCap="round";const mx=(p.x+q.x)/2,my=(p.y+q.y)/2+18+Math.sin(S.t/14)*3*a;[["#7a3b12",9],["#f08c3a",5.5]].forEach(z=>{x.strokeStyle=z[0];x.lineWidth=z[1];x.beginPath();x.moveTo(p.x,p.y+8);x.quadraticCurveTo(mx,my,q.x,q.y+8);x.stroke()});x.restore()};
    f.say.forEach((n,i)=>{const q=T.yv(f,i);yuva(x,q.x,q.y+8,102)});if(f.kaya!=null){const kx=66+(f.kaya%3)*124,ky=56+Math.floor(f.kaya/3)*92;dn(x,"dino_p",kx,ky+34,66,{sag:kx<190,zip:ok?Math.abs(Math.sin(D.okt/8))*8*a:sek(S,1,7)*a})}
    c.b.forEach(([i,j])=>ip(T.yv(f,i),T.yv(f,j),1-kop));if(S.tut)ip(T.yv(f,S.tut.i),{x:S.tut.x,y:S.tut.y-8},.75);
    f.say.forEach((n,i)=>{const q=T.yv(f,i),sec=c.sec===i||(S.tut&&S.tut.i===i);if(sec&&!an){x.save();x.strokeStyle="#7c5cff";x.lineWidth=4;x.beginPath();x.ellipse(q.x,q.y+6,56,38,0,0,PI2);x.stroke();x.restore()}
      const ust=n>5?n-5:0,sat=n>5?[n-5,5]:[n];sat.forEach((m,r)=>{for(let k=0;k<m;k++){const px=q.x+(k-(m-1)/2)*16.5,py=q.y+(sat.length>1?(r?22:0):14),z=ok?Math.abs(Math.sin(D.okt/9+k+i))*5*a:Math.max(0,Math.sin(S.t/15+i*1.9+k*.6))*3*a;yumurta(x,px,py-z,25,{rot:Math.sin(S.t/12+k+i)*.08*a})}});
      yazK(x,n,q.x-38,q.y-22,21,"#3b2a14","#fff",5)});
    if(ok)an.G.filter(g=>g.length>1).forEach((g,k)=>{const e=c.b.find(z=>g.includes(z[0])),P=e.map(i=>T.yv(f,i)),mx=(P[0].x+P[1].x)/2,my=(P[0].y+P[1].y)/2+(P[0].y===P[1].y?14:2),u=yum((D.okt-k*8)/12);if(u>0){x.save();x.translate(mx,my);x.scale(u,u);x.fillStyle="#1f7a55";x.beginPath();x.arc(0,0,15.5,0,PI2);x.fill();x.strokeStyle="#fff";x.lineWidth=2.5;x.stroke();x.restore();yaz(x,"10",mx,my+1,17.5,"#fff","900")}});
    if(D.yan)yazK(x,"?",350,298+Math.sin(S.t/9)*3,28,"#d9480f","#fff",5);
    if(ok)ozet(x,T.grup(f,c).filter(g=>g.length>1).map(g=>g.map(i=>f.say[i]).join(" + ")).join(",  ")+" hepsi 10",190,300,18)},
  uret(r){
    const kom=(s,q)=>Math.abs(s%3-q%3)+Math.abs(Math.floor(s/3)-Math.floor(q/3))===1;
    // ızgarayı verilen boylarda komşu yollara böler
    const bol=(H,B)=>{const g=(kal,b)=>{if(!b.length)return kal.length?null:[];if(!kal.length)return null;const bas=kal.slice().sort((p,q)=>kal.filter(z=>kom(z,p)).length-kal.filter(z=>kom(z,q)).length)[0];
        const yur=(L,k)=>{if(L.length===b[0]){const z=g(kal.filter(v=>!L.includes(v)),b.slice(1));return z?[L].concat(z):null}for(const v of karis(r,kal.filter(v=>!L.includes(v)&&kom(v,L[L.length-1])))){const z=yur(L.concat(v));if(z)return z}return null};return yur([bas])};return g(H,B)};
    const sayi=k=>{for(;;){const L=[];let s=0;for(let i=0;i<k-1;i++){const v=ri(r,1,k<3?9:k<4?6:4);L.push(v);s+=v}if(10-s>=1&&10-s<=9)return L.concat(10-s)}};
    // kaç ayrı doğru bölme var (en çok 9'a kadar sayar)
    const say=(H,V)=>{let n=0;const g=kal=>{if(n>8)return;if(!kal.length){n++;return}const gor=new Set(),buy=(L,t)=>{const key=L.slice().sort((p,q)=>p-q).join();if(gor.has(key))return;gor.add(key);if(t===10&&L.length>1){g(kal.filter(v=>!L.includes(v)));return}if(t>=10)return;kal.forEach(v=>{if(!L.includes(v)&&L.some(z=>kom(z,v)))buy(L.concat(v),t+V[v])})};buy([kal[0]],V[kal[0]])};g(H);return n};
    const kur=(H,B,enc)=>{for(let d=0;d<300;d++){const Y=bol(H,karis(r,B));if(!Y)continue;const V={};Y.forEach(L=>{const s=sayi(L.length);L.forEach((v,i)=>{V[v]=s[i]})});if(say(H,V)<=enc&&new Set(Object.values(V)).size>3)return{H,Y,V}}return null};
    for(let d=0;d<200;d++){const S6=[0,1,2,3,4,5],S9=[0,1,2,3,4,5,6,7,8],kaya=sec(r,[0,2,4,6,8]),a1=kur(S6,[2,2,2],2),a2=kur(S6,[3,3],2),a3=kur(S9.filter(v=>v!==kaya),[2,3,3],2),a4=kur(S9,[2,3,4],2);if(!a1||!a2||!a3||!a4)continue;
      const T=(z,o)=>{const say=z.H.map(v=>z.V[v]),yol=z.Y.map(L=>L.map(v=>z.H.indexOf(v)));return TUR(Object.assign({say,yer:z.H,yol,t:"10'a tamamlama",a:"on-"+say.join("."),ansTxt:yol.map(L=>L.map(i=>say[i]).join(" + ")).join(",  ")+" hepsi 10"},o))};
      return[T(a1,{boy:2,q:"Yan yana ya da alt alta iki yuvayı iple bağla. Her ipte 10 yumurta olsun.",hint:"Bir yuvanın yumurtalarını say. Komşularından hangisi onu 10'a tamamlar?",bul:"Her ipte tam 10 yumurta!"}),
        T(a2,{boy:3,q:"Bu kez bir ipte üç yuva olacak. Üçü birlikte 10 yumurta etsin.",hint:"İki komşu yuvayı topla. 10 olması için kaç eksik kaldı?",bul:"Üç yuvayla da 10 oldu!"}),
        T(a3,{kaya,q:"Şimdi bazen iki, bazen üç yuva 10 eder. Hiç yuva ipsiz kalmasın.",hint:"Önce en kalabalık yuvaya bak. Ona en çok kaç yumurta eklenebilir?",bul:"Hiç yuva ipsiz kalmadı!"}),
        T(a4,{q:"Son ipler daha uzun! Dört yuva bile bağlanabilir. Her ipte yine 10 yumurta olsun.",hint:"Küçük sayılar uzun ip ister. Eklerken 10'u geçme.",bul:"Bütün yuvalar bağlandı!"})]}throw new Error("on yok")},
  denet(f){const K=(i,j)=>{const s=f.yer[i],q=f.yer[j];return Math.abs(s%3-q%3)+Math.abs(Math.floor(s/3)-Math.floor(q/3))===1};return f.say.some(v=>v<1||v>9)||f.yol.some(L=>L.reduce((s,i)=>s+f.say[i],0)!==10||L.some((v,i)=>i&&!K(L[i-1],v)))||f.yol.flat().length!==f.say.length?"sayı":null}});
// =====================================================================================
// 1. sınıf 27 Şubat · YAVRU DİNONUN HATASI (yavruhata), MAT.1.2.1: yavru kuma çakıl dizip işlem yazmış; sonucu yanlış olan satır bulunur ve düzeltilir.
// Çakıllar satırda görülür (çıkarmada gidenler çizilir). 4. turda iki satır yanlış. Yanlışta anne başını sallar, hangi satır olduğu söylenmez.
// =====================================================================================
yap("yavruhata",{sinif:1,gorev:"Yavrunun yanlış satırını bul, düzelt",ad:["Yavru Dinonun Hatası","🦕"],serit:["#d9c08a","#b99658"],bekle:"Anne satırları okuyor…",
  ek:{sat:i=>({x:6,y:6+i*70,w:300,h:64}),pl:i=>({x:246,y:13+i*70,w:56,h:50}),eksi:{x:96,y:226,w:54,h:50},arti:{x:222,y:226,w:54,h:50}},
  bos:f=>({v:f.sat.map(s=>s.yaz),sec:null}),
  hazir:(f,c)=>c.v.every((v,i)=>v===f.sat[i].yaz)?"Önce yanlış sonuca dokun, sayısını düzelt.":null,
  bak(f,c){const ok=c.v.every((v,i)=>v===f.sat[i].cev);return{ok,sure:ok?96:92,yan:"Anne başını salladı. Satırları yeniden say."}},
  down(p,S,f,c){for(let i=0;i<3;i++)if(hit(p,this.sat(i),1)){c.sec=i;ses("pop");return}if(c.sec==null)return;const d=hit(p,this.eksi,4)?-1:hit(p,this.arti,4)?1:0;if(d){const n=clamp(c.v[c.sec]+d,0,20);if(n===c.v[c.sec]){soyle(S,d>0?"Sayılar 20'ye kadar.":"0'dan küçük sayı yazılmaz.");return}c.v[c.sec]=n;tin(300+n*20,.05)}},
  yon:(f,c)=>c.sec==null?"Yanlış yazılan satıra dokun.":"Eksi ve artıyla doğru sayıyı yaz.",
  zemin(x,W,H){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#f3dda6");g.addColorStop(1,"#d9b876");x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle="rgba(150,110,50,.2)";for(let i=0;i<60;i++){x.beginPath();x.ellipse((i*97+31)%W,(i*61)%H,2.5,1.5,0,0,PI2);x.fill()}[0,1,2].forEach(i=>{const b=this.sat(i);x.fillStyle="rgba(140,95,40,.28)";x.beginPath();x.roundRect(b.x,b.y+2,b.w,b.h,14);x.fill();x.fillStyle="#efd193";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h-2,14);x.fill();x.strokeStyle="#c09a55";x.lineWidth=2;x.stroke()})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok;
    f.sat.forEach((s,i)=>{const b=this.sat(i),e=this.pl(i),sc=c.sec===i&&!an,yan=ok||(an&&an.ok&&D.el>i*24+16);if(yan){x.save();x.globalAlpha=.4;x.fillStyle="#b2f2bb";x.beginPath();x.roundRect(b.x+3,b.y+3,b.w-6,b.h-8,12);x.fill();x.restore()}
      if(sc)secHalka(x,S,b);
      // çakıllar: beşerli iki sıra, birinci grup mavi, ikinci grup turuncu
      const G=s.k==="+"?[[s.m,"#3b82c4"],[s.n,"#e07b2f"]]:[[s.m,"#3b82c4"]];let X=b.x+14;const genis=s.k==="+"?0:1;
      G.forEach((g,k)=>{for(let q=0;q<g[0];q++){const sat=q>=(g[0]>10?10:5)?1:0,sut=g[0]>10?10:5,cx=X+(q%sut)*(g[0]>10?21:18)+7,cy=b.y+17+Math.min(1,Math.floor(q/sut))*17+(Math.floor(q/sut)>1?17:0),gid=s.k==="−"&&q>=s.m-s.n;x.save();x.globalAlpha=gid?.38:1;x.fillStyle=g[1];x.beginPath();x.ellipse(cx,cy-(ok?Math.abs(Math.sin(D.okt/9+q*.4))*3*a:0)+(an?0:Math.sin(S.t/13+q*.8+i)*1*a),7.6,6.8,0,0,PI2);x.fill();x.fillStyle="rgba(255,255,255,.5)";x.beginPath();x.ellipse(cx-2,cy-2.4,2.4,1.6,0,0,PI2);x.fill();x.restore();if(gid){x.strokeStyle="#b3261e";x.lineWidth=2.4;x.beginPath();x.moveTo(cx-6,cy+5);x.lineTo(cx+6,cy-5);x.stroke()}}
        if(s.k==="+"&&!k){X+=(Math.min(g[0],5))*18+22;yaz(x,"+",X-10,b.y+25,22,"#5b3c10","900")}});
      yaz(x,s.m+" "+s.k+" "+s.n+" =",e.x-43,b.y+48,18,"#5b3c10","900");
      const sar=an&&!an.ok?Math.sin(S.t/3)*2*a:0;x.save();x.translate(sar,0);kart(x,e,c.v[i],25,{bg:sc?"#efe9ff":"#fffaf0",line:sc?"#7c5cff":"#8a5526",lw:sc?3.6:2.6});x.restore()});
    kelebek(x,S,a,286,288,26);
    // anne ve yavru
    uzunDino(x,"dino_p",342,200,76,(D.yan?92:112)+Math.sin(S.t/(ok?7:20))*6*a,{zip:ok?Math.abs(Math.sin(D.okt/8))*8*a:0});
    dn(x,"dino_o",38,314,58,{sag:true,zip:ok?Math.abs(Math.sin(D.okt/7))*11*a:an?0:sek(S,0,9)*a,rot:D.yan?Math.sin(S.t/4)*.06:0});if(D.yan)yazK(x,"?",70,250+Math.sin(S.t/9)*3,24,"#d9480f","#fff",5);
    if(ok){ucus(x,"e_2665",330,70,D.okt,3,22);ozet(x,f.ansTxt,196,262,20)}
    else if(c.sec!=null&&!an){dgm(x,this.eksi,"−");dgm(x,this.arti,"+");yaz(x,c.v[c.sec],186,252,34,"#5b3fd6","900")}
    else if(!an)hap(x,"Üç satırı da say",206,254,18,"#7a4a22","#fff")},
  uret(r){const T1=(mn,mx,y)=>{for(;;){const m=ri(r,2,9),n=ri(r,2,9),t=m+n;if(t>=mn&&t<=mx&&m!==n)return{k:"+",m,n,cev:t}}},C1=()=>{for(;;){const m=ri(r,11,18),n=ri(r,3,9);if(m-n>=4&&m-n<=13)return{k:"−",m,n,cev:m-n}}};
    for(let d=0;d<3000;d++){const F=[[T1(6,10),T1(6,10),T1(6,10)],[T1(11,14),T1(11,15),T1(8,13)],[C1(),C1(),C1()],[T1(12,17),C1(),sec(r,[0,1])?T1(11,16):C1()]];const yan=[ri(r,0,2),ri(r,0,2),ri(r,0,2),null];if(F.some(L=>new Set(L.map(s=>s.k+s.cev)).size<3)||yan[0]===yan[1]&&yan[1]===yan[2])continue;const y4=karis(r,[0,1,2]).slice(0,2);
      F.forEach((L,t)=>{L.forEach(s=>{s.yaz=s.cev});(t===3?y4:[yan[t]]).forEach(i=>{const s=L[i];const A=(s.k==="+"?[s.cev-1,s.cev+1,s.cev-2,s.cev+2]:[s.cev+1,s.cev-1,s.cev+2]).filter(v=>v>0&&v<=20&&v!==s.m);s.yaz=sec(r,A)})});
      const M=[["Yavru çakıl dizip topladı, bir satırı yanlış yazdı. O satırı bul, sayıyı düzelt.","Her satırdaki mavi ve turuncu çakılları birlikte say.","Yavru artık doğru topluyor!"],["Sayılar büyüdü, yine bir satır yanlış. Yanlış sonucu bul ve düzelt.","Maviyi turuncularla 10'a tamamla. Kalanı 10'un üstüne ekle.","10'u geçen toplamlar da tamam!"],["Şimdi yavru çakıl çıkardı, üstünü çizdi. Yanlış yazdığı sonucu düzelt.","Çizilmemiş çakılları say. Satırda yazan sayıyla aynı mı?","Çıkarmalar da düzeldi!"],["Son sayfada iki satır yanlış. İkisini de bul ve düzelt.","Artı mı, eksi mi, önce işarete bak. Bir hata bulunca durma.","İki hatayı da yakaladın!"]];
      return F.map((L,t)=>{const s=L[t===3?y4[0]:yan[t]];return TUR({sat:L,q:M[t][0],hint:M[t][1],bul:M[t][2],t:"Toplama ve çıkarmayı denetleme",a:"hata-"+L.map(z=>z.cev).join("."),ansTxt:L.filter(z=>z.yaz!==z.cev).map(z=>z.m+" "+z.k+" "+z.n+" = "+z.cev).join(",  ")})})}throw new Error("hata yok")},
  denet:(f,i)=>f.sat.some(s=>s.cev!==(s.k==="+"?s.m+s.n:s.m-s.n)||s.cev>20||s.yaz>20)?"işlem":f.sat.filter(s=>s.yaz!==s.cev).length!==(i===3?2:1)?"hata sayısı":null});
// =====================================================================================
// 1. sınıf 28 Şubat · DİNO SORAR (dinotf), MAT.1.2.2, 1.2.3: kabuğunda doğru işlem yazan yumurtalar gerçek, yanlış yazanlar taş. Çocuk hepsini ayırır, sonra Tamam.
// Dokundukça yuva, taş, boş. Yanlışta hiçbiri çatlamaz, hangisinin yanlış ayrıldığı söylenmez. 2. turdan sonra eşitliğin iki yanı karşılaştırılır (27 Şubat yavruhata "yanlış sonucu düzelt" ile aynı iş olmasın diye).
// =====================================================================================
yap("dinotf",{sinif:1,gorev:"Gerçek yumurtaları taşlardan ayır",ad:["Dino Sorar","❓"],serit:["#a8d070","#7fb552"],bekle:"Yumurtalar kıpırdıyor mu…",
  ek:{ym(f,i){const n=f.is.length,ust=n>4?3:2,r=i<ust?0:1,m=r?n-ust:ust,k=r?i-ust:i;return{x:190+(k-(m-1)/2)*(m>2?122:150),y:66+r*124}}},
  bos:f=>({v:f.is.map(()=>0)}),
  hazir:(f,c)=>c.v.includes(0)?"Her yumurtaya karar ver: yuva mı, taş mı?":null,
  bak(f,c){const ok=c.v.every((v,i)=>(v===1)===f.is[i].d);return{ok,sure:ok?70:94,yan:"Hiçbiri çatlamadı. İşlemleri yeniden yap."}},
  down(p,S,f,c){f.is.forEach((s,i)=>{const q=this.ym(f,i);if(Math.abs(p.x-q.x)<58&&Math.abs(p.y-q.y)<58){c.v[i]=c.v[i]===1?2:c.v[i]===2?0:1;S.vur={i,t:S.t};ses("pop")}})},
  yon:(f,c)=>c.v.every(v=>!v)?"Dokun: yuva. Yine dokun: taş.":"Yeşil doğru, gri yanlış demek.",
  zemin(x,W,H){manzara(x,W,H,{ufuk:0,gok:["#cfe6a5","#cfe6a5"],yer:["#e9d59b","#cbaa68"],leke:"rgba(130,95,40,.22)"})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok;
    f.is.forEach((s,i)=>{const q=this.ym(f,i),v=c.v[i],vz=S.vur&&S.vur.i===i?Math.max(0,1-(S.t-S.vur.t)/10)*8:0,cat=ok&&s.d?yum((D.okt-i*5)/16):0;
      if(v===1)yuva(x,q.x,q.y+38,112);else{golge(x,q.x,q.y+46,92,.3)}
      const sal=an&&!an.ok?Math.sin(S.t/2+i)*2.4*a:!an?Math.sin(S.t/13+i*1.7)*2.2*a:0;x.save();x.translate(q.x,q.y-vz+(cat?0:0));x.rotate(sal*.02);
      if(cat>0){const zi=Math.abs(Math.sin(D.okt/8+i))*7*a;dn(x,["dino_g","dino_b","dino_p","dino_r","dino_o"][i%5],0,38,74*cat+4,{golge:false,sag:i%2===0,zip:zi})}
      else{const tas=v===2||(ok&&!s.d);const g=x.createRadialGradient(-16,-22,6,0,0,62);if(tas){g.addColorStop(0,"#e3e1dc");g.addColorStop(1,"#989389")}else{g.addColorStop(0,"#fffaf0");g.addColorStop(1,v===1?"#e9c98e":"#e8c9a4")}x.fillStyle=g;x.beginPath();if(tas){x.moveTo(-52,30);x.lineTo(-56,-8);x.lineTo(-30,-44);x.lineTo(14,-50);x.lineTo(50,-22);x.lineTo(56,18);x.lineTo(36,44);x.lineTo(-30,46);x.closePath()}else{x.moveTo(0,-54);x.bezierCurveTo(34,-54,56,-8,56,12);x.bezierCurveTo(56,38,30,48,0,48);x.bezierCurveTo(-30,48,-56,38,-56,12);x.bezierCurveTo(-56,-8,-34,-54,0,-54)}x.fill();x.strokeStyle=v===1?"#2b8a3e":v===2?"#5f5a52":"#b98d5b";x.lineWidth=v?4:2.6;x.stroke();
        yaz(x,s.u,0,-10,19,"#3b2a14","900");yaz(x,"= "+s.l,0,16,19,"#3b2a14","900")}x.restore()});
    dn(x,"dino_o",190,316,62,{sag:Math.sin(S.t/70)>0,zip:ok?Math.abs(Math.sin(D.okt/8))*9*a:an?0:sek(S,0,9)*a});
    if(D.yan)yazK(x,"?",226,262+Math.sin(S.t/9)*3,26,"#d9480f","#fff",5);
    if(!an){hap(x,"yuva: doğru",74,300,17.5,"#2b8a3e","#fff");hap(x,"taş: yanlış",308,300,17.5,"#6b655c","#fff")}
    if(ok){ucus(x,"e_2665",262,300,D.okt,3,22)}},
  uret(r){const Y=t=>t+sec(r,[-2,-1,1,2]),tp=(e,yas)=>{for(let q=0;q<60;q++){const m=ri(r,1,9),n=e-m;if(n>=1&&n<=9&&!yas.includes(m)&&!yas.includes(n))return m+" + "+n}return null},ck=e=>{for(let q=0;q<60;q++){const n=ri(r,2,7),m=e+n;if(m>=11&&m<=19)return m+" − "+n}return null};
    for(let d=0;d<5000;d++){
      const t1=karis(r,[5,6,7,8,9]).slice(0,4).map(v=>({u:v+" + "+v,cev:2*v})),top=()=>{const m=ri(r,2,9),n=ri(r,2,9);return{u:m+" + "+n,cev:m+n,yas:[m,n]}},t2=[0,1,2,3].map(top),t3=[0,1,2,3,4].map(()=>{const e=ri(r,5,14);return{u:String(e),cev:e}}),t4=[0,1,2,3,4].map(top);
      const L=[t1,t2,t3,t4];let kot=false;L.forEach((A,t)=>{const kac=A.length<5?2:ri(r,2,3),D5=karis(r,A.map((_,i)=>i<kac));A.forEach((s,i)=>{s.d=D5[i];const e=s.d?s.cev:Y(s.cev);if(e>20||e<3)kot=true;s.l=t===0?String(e):t===1?tp(e,s.yas):t===2?(i%2?tp(e,[]):ck(e)):(i%2?tp(e,s.yas):ck(e));if(!s.l)kot=true;delete s.yas});if(t>1&&!A.some(s=>s.d&&s.l&&s.l.includes("−"))||t>1&&!A.some(s=>!s.d&&s.l&&s.l.includes("+")))kot=true;if(new Set(A.map(s=>s.u)).size<A.length||new Set(A.map(s=>s.l)).size<A.length)kot=true});
      if(kot||t2.some(s=>s.cev<6)||t2.filter(s=>s.cev>10).length<2||t4.some(s=>s.cev<7)||t4.filter(s=>s.cev>10).length<2)continue;
      const M=[["Kabuğunda doğru işlem yazanlar gerçek yumurta, öbürleri taş. Hepsini ayır.","Aynı sayıyı iki kez topla. Çift çift saymak kolaylaştırır.","Yavrular çıktı!"],["Eşittirin iki yanında da toplama var. İki yanı aynı olanlar gerçek yumurta.","Üst satırı topla, alt satırı topla. İki sonuç aynı mı?","İki yanı da denetledin!"],["Bu kez sonuç başta yazıyor. Altındaki işlem o sayıyı veriyorsa gerçek yumurta.","Önce alttaki işlemi yap. Üstteki sayıyı buldun mu?","Tersten yazılana da kanmadın!"],["Son yumurtalar! Üstte toplama var, altta bazen çıkarma. İki yanı aynı olanları bul.","İşarete dikkat et. İki satırı ayrı ayrı hesapla, sonra karşılaştır.","Bütün taşları ayıkladın!"]];
      return L.map((A,t)=>TUR({is:A,q:M[t][0],hint:M[t][1],bul:M[t][2],t:"İşlemin doğruluğunu denetleme",a:"tf-"+A.map(s=>s.d?1:0).join(""),ansTxt:"Doğru: "+A.filter(s=>s.d).map(s=>s.u+" = "+s.l).join(",  ")}))}throw new Error("tf yok")},
  denet(f){const h=s=>{const[p,o,q]=s.split(" ");return o==="+"?+p+ +q:o==="−"?+p- +q:+p};return f.is.some(s=>(h(s.u)===h(s.l))!==s.d||h(s.u)>20||h(s.l)>20||h(s.l)<1)?"doğruluk":null}});
// =====================================================================================
// 3. sınıf 10 Şubat · LAV RİTMİ (lavritim), MAT.3.1.4: iki yanardağ iki ayrı ritimle sayı fırlatır; kayadaki lav toplarını çocuk yanardağlarına ayırır.
// Topa dokununca renk değişir (kırmızı, mavi, boş). Doğruysa toplar ritim sırasıyla patlar; yanlışta iki yanardağ da susar, hangi topun yanlış olduğu söylenmez.
// =====================================================================================
const LV_R=[["#ff5a4d","#c81e1e"],["#6fb6ff","#1864ab"],["#a9a29a","#6b645c"]];
yap("lavritim",{sinif:3,gorev:"Lav toplarını doğru yanardağa ayır",ad:["Lav Ritmi","🌋"],serit:["#8d7f78","#5f5650"],bekle:"Yanardağlar kıpırdıyor…",
  ek:{t(f,i){const n=f.top.length,k=i%4,r=Math.floor(i/4);return{x:62+k*86,y:44+r*62}},
    kn(k,i){const[s,d]=k.kural;return k.yon<0?(s-i)%d===0&&i<=s:(i-s)%d===0&&i>=s}},
  bos:f=>({v:f.top.map(()=>0)}),
  hazir:(f,c)=>c.v.every(v=>!v)?"Bir lav topuna dokun, yanardağını seç.":!f.yab&&c.v.includes(0)?"Boş top kalmasın, her topun bir yanardağı var.":null,
  bak(f,c){const ok=c.v.every((v,i)=>v===f.top[i].k);return{ok,sure:ok?150:92,yan:"Ritim bozuldu, yanardağlar sustu."}},
  down(p,S,f,c){f.top.forEach((t,i)=>{const b=this.t(f,i);if(Math.hypot(p.x-b.x,p.y-b.y)<32){c.v[i]=(c.v[i]+1)%3;ses("pop");S.vur={i,t:S.t}}})},
  yon:(f,c)=>c.v.every(v=>!v)?"Topa dokun: kırmızı, mavi, boş.":"Levhadaki kurala göre say, topu ayır.",
  zemin(x,W,H){manzara(x,W,H,{ufuk:168,gok:["#4b3a5e","#e58a5a"],tepe:["#7a4a4f","#5f3b41"],tb:26,yer:["#7d6a60","#574a44"],leke:"rgba(255,140,60,.25)"});
    [72,134].forEach(y=>{x.fillStyle="#4c423d";x.beginPath();x.roundRect(14,y,352,11,5);x.fill();x.fillStyle="#74675f";x.beginPath();x.roundRect(14,y-2,352,6,3);x.fill()})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok;
    [0,1].forEach(k=>{const cx=97+k*186,gy=316,sar=an?Math.sin(S.t/2+k)*(an.ok?2.4:1.4)*a:0;golge(x,cx,gy-6,150);sprG(x,"hr_volcano",cx+sar,gy,132,{yon:"w",renk:k?"mavi":"kirmizi"});
      // köpüren lav
      for(let j=0;j<3;j++){const u=((S.t*(an&&an.ok?2.4:1)+j*30)%90)/90;x.save();x.globalAlpha=(1-u)*.9;x.fillStyle=an&&!an.ok&&D.el>40?"#8c8580":LV_R[k][0];x.beginPath();x.arc(cx+sar+Math.sin(j*2.3+k)*13*(1+u),gy-112-u*(an&&!an.ok&&D.el>40?16:24)*a,6-u*2,0,PI2);x.fill();x.restore()}
      const K=f.vol[k],b={x:cx-72,y:258,w:144,h:52};kart(x,b,"",12,{bg:"#fff7ea",line:LV_R[k][1],lw:3.4});yaz(x,ek(K.kural[0],"den")+(K.yon<0?" geri":" ileri"),cx,b.y+16,17.5,LV_R[k][1],"900");yaz(x,ek(K.kural[1],"er")+" sayıyor",cx,b.y+37,17.5,"#3b2a14","900")});
    // toplar
    const sira=[[],[]];if(ok||(an&&an.ok))f.top.forEach((t,i)=>{if(t.k)sira[t.k-1].push(i)});sira.forEach((L,k)=>L.sort((p,q)=>(f.top[p].n-f.top[q].n)*f.vol[k].yon));
    f.top.forEach((t,i)=>{const b=this.t(f,i),v=c.v[i];let px=b.x,py=b.y,r=24;const vz=S.vur&&S.vur.i===i?Math.max(0,1-(S.t-S.vur.t)/10):0;if(an&&!an.ok)px+=Math.sin(S.t/2+i)*1.6*a;
      if(an&&an.ok&&t.k){const k=t.k-1,j=sira[k].indexOf(i),u=yum((D.el-10-j*22-k*8)/24);px=ara(b.x,97+k*186+(j-(sira[k].length-1)/2)*42,u);py=ara(b.y,j%2?196:176,u)-Math.sin(u*Math.PI)*30;if(u>=1){r=22;if(an.son<j+1&&k===0){an.son=j+1;tin(300+j*70,.1)}if(ok)py-=Math.abs(Math.sin(D.okt/8-j*.7))*8*a}}
      else py-=Math.max(0,Math.sin(S.t/13+i*1.7))*4*a;
      const R=LV_R[v?v-1:2];x.save();x.fillStyle="rgba(0,0,0,.3)";x.beginPath();x.ellipse(px,py+r+1,r*.7,3,0,0,PI2);x.fill();const g=x.createRadialGradient(px-7,py-8,3,px,py,r+vz*4);g.addColorStop(0,v?"#ffe9b0":"#ddd6cd");g.addColorStop(.45,R[0]);g.addColorStop(1,R[1]);x.fillStyle=g;x.beginPath();x.arc(px,py,r+vz*4,0,PI2);x.fill();x.strokeStyle=v?"#fff":"#4c423d";x.lineWidth=2.2;x.stroke();x.restore();yazK(x,t.n,px,py+1,t.n>99?18:20,"#2b1a10","#fff",4)});
    if(ok)ozet(x,f.ansTxt,190,232,17.5)},
  uret(r){for(let d=0;d<9000;d++){const dA=karis(r,[6,7,8]),V=(s,m,y)=>({kural:[s,m],yon:y}),t1=V(dA[0]*ri(r,1,2),dA[0],1),t1b=V(sec(r,[8,9])*ri(r,9,10),0,-1);t1b.kural[1]=t1b.kural[0]%9?8:9;if(t1b.kural[0]%t1b.kural[1])continue;
      const dizi=(K,n,bos)=>{const L=[];let v=K.kural[0];while(L.length<n&&v>0&&v<=250){L.push(v);v+=K.yon*K.kural[1]}return karis(r,L).slice(0,bos)};
      const set=(A,B,na,nb,yab)=>{const T1={},kn=(K,i)=>K.yon<0?(K.kural[0]-i)%K.kural[1]===0&&i<=K.kural[0]:(i-K.kural[0])%K.kural[1]===0&&i>=K.kural[0];const a1=dizi(A,6,na),b1=dizi(B,6,nb);if(a1.length<na||b1.length<nb||a1.some(i=>kn(B,i))||b1.some(i=>kn(A,i)))return null;const Y=[];for(let q=0;q<60&&Y.length<yab;q++){const i=sec(r,a1.concat(b1))+sec(r,[-3,-2,2,3,4]);if(i<4||kn(A,i)||kn(B,i)||Y.includes(i))continue;Y.push(i)}if(Y.length<yab)return null;
        return{vol:[A,B],yab,top:karis(r,a1.map(n=>({n,k:1})).concat(b1.map(n=>({n,k:2})),Y.map(n=>({n,k:0}))))}};
      const s1=set(t1,t1b,4,4,0);if(!s1)continue;const e1=Math.max(...s1.top.filter(t=>t.k===1).map(t=>t.n)),A2=V(e1,dA[1],1),B2=V(ri(r,90,100),9,-1),s2=set(A2,B2,4,4,0);if(!s2)continue;
      const e2=Math.max(...s2.top.filter(t=>t.k===1).map(t=>t.n)),m3=dA[2],A3=V(e2,m3,1),B3=V(e2+ri(r,2,m3-2),m3,1),s3=set(A3,B3,4,4,0);if(!s3||e2>95)continue;
      const e3=Math.max(...s3.top.map(t=>t.n)),A4=V(e3,sec(r,[7,9]),1),B4=V(e3+ri(r,20,35),sec(r,[6,8]),-1),s4=set(A4,B4,3,3,2);if(!s4||Math.max(...s4.top.map(t=>t.n))>240)continue;
      const F=[TUR(Object.assign(s1,{q:"Her yanardağ kendi ritmiyle sayıyor. Lav toplarını doğru yanardağın rengine boya.",hint:"Levhadaki sayıdan başla, kural kadar ilerle ya da geri git. Söylediğin sayılar o yanardağın."})),
        TUR(Object.assign(s2,{q:"Kırmızı yanardağ kaldığı sayıdan yeni ritimle sürüyor. Topları yeniden ayır.",hint:"İki listeyi ayrı ayrı say. Bir top yalnız bir listede geçer."})),
        TUR(Object.assign(s3,{q:"Şimdi iki yanardağ aynı adımla ama başka sayıdan sayıyor. Topları yanardağlarına ayır.",hint:"Adım aynı, başlangıç farklı. Her topa hangi başlangıçtan varıldığını dene."})),
        TUR(Object.assign(s4,{q:"Topları ayır. Bu kez iki top hiçbir yanardağın değil, onları boş bırak.",hint:"İki ritmi de say. İki listede de geçmeyen toplar yabancı."}))];
      F.forEach(f=>{f.t="Ritmik sayma, ileri ve geri";f.a="lav-"+f.top.map(t=>t.k).join("");f.ansTxt=f.vol.map((K,k)=>f.top.filter(t=>t.k===k+1).map(t=>t.n).sort((p,q)=>(p-q)*K.yon).join(", ")).join("  /  ");f.bul=["İki yanardağ da ritmini buldu!","Yeni ritim de tuttu!","Aynı adım, ayrı yollar!","Yabancı toplar dışarıda kaldı!"][F.indexOf(f)]});return F}throw new Error("lav yok")},
  denet(f){const kn=this.kn||((K,i)=>K.yon<0?(K.kural[0]-i)%K.kural[1]===0&&i<=K.kural[0]:(i-K.kural[0])%K.kural[1]===0&&i>=K.kural[0]);return f.top.some(t=>{const A=kn(f.vol[0],t.n),B=kn(f.vol[1],t.n);return t.k!==(A&&B?9:A?1:B?2:0)})?"ayrım":new Set(f.top.map(t=>t.n)).size<8?"aynı sayı":f.top.some(t=>t.n>1000)?"sınır":null}});
// =====================================================================================
// 3. sınıf 14 Şubat · DİNO PAYLAŞ (tsub3payl), MAT.3.2.3: açılmayan yaprak demetleri dinolara eşit paylaştırılır. Çocuk payı bulur (toplam ÷ dino),
// sonra demetleri bu payı tutturacak biçimde dağıtır; payı tutan her dağıtım doğrudur. (Ocak akvaryum "eşit payı bul, çizgiyi çek" ile aynı iş olmasın diye yeniden yazıldı.)
// Tabaktaki toplam yazmaz; yanlışta hangi tabağın tutmadığı söylenmez, demetler yerinde kalır.
// =====================================================================================
yap("tsub3payl",{sinif:3,gorev:"Yaprak demetlerini eşit paylaştır",ad:["Dino Paylaş","🍃"],serit:["#a8d070","#7fb552"],bekle:"Dinolar tabaklarına bakıyor…",tut:true,
  ek:{n:f=>f.dino+(f.ayir?1:0),kx(f,t){const n=this.n(f),g=n>4?75:n>3?92:118;return 190+(t-(n-1)/2)*g},gen(f){const n=this.n(f);return n>4?71:n>3?86:104},
    yerde(f,i){const n=f.dem.length,ust=Math.ceil(n/2),r=i<ust?0:1,m=r?n-ust:ust,k=r?i-ust:i;return{x:190+(k-(m-1)/2)*66,y:236+r*50}},
    // demetin o anki yeri: yerde ya da tabakta (tabakta ikişerli sıralar)
    dy(f,c,i){const t=c.y[i];if(t<0)return this.yerde(f,i);const L=c.sira.filter(j=>c.y[j]===t),k=L.indexOf(i),m=L.length,s=Math.floor(k/2),w=Math.min(2,m-s*2);return{x:this.kx(f,t)+(k%2-(w-1)/2)*(this.n(f)>4?33:39),y:183-s*34}},
    hedef(f,p){if(p.y>210||p.y<20)return -1;for(let t=0;t<this.n(f);t++)if(Math.abs(p.x-this.kx(f,t))<this.gen(f)/2+3)return t;return -1},
    koy(S,f,c,i,t){if(t>=0&&c.sira.filter(j=>c.y[j]===t&&j!==i).length>=4){soyle(S,"Bu tabak doldu.");return}c.sira=c.sira.filter(j=>j!==i);c.y[i]=t;if(t>=0)c.sira.push(i);S.vur={i,t:S.t};ses("pop")},
    demet(x,cx,cy,v,o){o=o||{};const s=31+v*.55;x.save();x.translate(cx,cy);if(o.al!=null)x.globalAlpha*=o.al;x.scale(o.s||1,o.s||1);[-.55,.55,0].forEach((r,k)=>spr(x,"hr_herb",r*13,-2+(k<2?2:-2),s,{rot:r+(o.rot||0)}));x.fillStyle=o.sabit?"#6b7280":"#c2410c";x.beginPath();x.roundRect(-9,s*.27,18,6,3);x.fill();yazK(x,v,0,1,Math.max(19,19/(o.s||1)),"#14401a","#fff",5);x.restore()}},
  bos:f=>({y:f.dem.map((v,i)=>f.haz&&f.haz[i]!=null?f.haz[i]:-1),sira:f.dem.map((v,i)=>i).filter(i=>f.haz&&f.haz[i]!=null),sec:null}),
  hazir:(f,c)=>c.y.includes(-1)?"Yerde demet kaldı, hepsini dağıt.":null,
  bak(f,c){const n=f.dino+(f.ayir?1:0),T=Array(n).fill(0);c.y.forEach((t,i)=>{T[t]+=f.dem[i]});const ok=T.every((v,t)=>v===(t<f.dino?f.pay:f.ayir));return{ok,sure:ok?84:90,yan:"Paylar tutmadı. Demetleri yeniden dağıt."}},
  down(p,S,f,c){let en=-1,uz=29;f.dem.forEach((v,i)=>{const q=this.dy(f,c,i),d=Math.hypot(p.x-q.x,p.y-q.y);if(d<uz){uz=d;en=i}});
    if(c.sec!=null){const t=this.hedef(f,p);if(t>=0&&en<0||t>=0&&c.y[en]===t&&c.y[c.sec]!==t){const i=c.sec;c.sec=null;this.koy(S,f,c,i,t);return}if(en<0){if(p.y>210&&c.y[c.sec]>=0)this.koy(S,f,c,c.sec,-1);c.sec=null;return}}
    if(en<0)return;if(f.haz&&f.haz[en]!=null){soyle(S,"Bu demet dinonun kendi yaprağı.");c.sec=null;return}const q=this.dy(f,c,en);S.tut={i:en,x:p.x,y:p.y,x0:p.x,y0:p.y,dx:q.x-p.x,dy:q.y-p.y,es:c.sec===en};ses("pop")},
  move(p,S){if(S.tut){S.tut.x=p.x;S.tut.y=p.y}},
  up(p,S,f,c){const t=S.tut;S.tut=null;if(!t)return;if(Math.hypot(p.x-t.x0,p.y-t.y0)>14){c.sec=null;const h=this.hedef(f,p);if(h>=0)this.koy(S,f,c,t.i,h);else if(p.y>210)this.koy(S,f,c,t.i,-1)}else c.sec=t.es?null:t.i},
  yon(f,c){return c.sec!=null?"Şimdi vereceğin tabağa dokun.":c.y.includes(-1)?"Demeti tut, tabağa götür.":"Paylar eşit mi? Topla, Tamam'a bas."},
  zemin(x,W,H,f){manzara(x,W,H,{ufuk:92,gok:["#a5d8f0","#eef8ea"],tepe:["#b4d595","#98c676"],tb:26,yer:["#dcc48c","#c2a062"],leke:"rgba(120,85,35,.22)"});
    for(let t=0;t<this.n(f);t++){const cx=this.kx(f,t),w=this.gen(f),sp=t>=f.dino;x.fillStyle="rgba(70,45,15,.3)";x.beginPath();x.roundRect(cx-w/2,127,w,80,14);x.fill();x.fillStyle=sp?"#c98f4a":"#fff8e6";x.beginPath();x.roundRect(cx-w/2,124,w,80,14);x.fill();x.strokeStyle=sp?"#7a4a1c":"#b98d4f";x.lineWidth=2.6;x.stroke();if(sp){x.strokeStyle="rgba(122,74,28,.45)";x.lineWidth=2;for(let i=1;i<5;i++){x.beginPath();x.moveTo(cx-w/2+4,124+i*16);x.lineTo(cx+w/2-4,124+i*16);x.stroke()}}}},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this,KD=["dino_b","dino_o","dino_p","dino_r"],n=T.n(f),ye=ok?yum((D.okt-8)/40):0;bulutlar(x,S,a,18,2);
    for(let t=0;t<n;t++){const cx=T.kx(f,t);if(t<f.dino)dn(x,KD[t],cx,121,n>4?64:74,{sag:t%2===0,zip:ok?Math.abs(Math.sin(D.okt/8+t))*8*a:an?0:sek(S,t,7)*a,rot:D.yan?Math.sin(S.t/5+t)*.05:0});
      else{spr(x,"hr_basket",cx,97+Math.sin(S.t/15)*2*a,50);kart(x,{x:cx-25,y:32,w:50,h:34},f.ayir,23,{bg:"#fffaf0",line:"#c2410c",lw:3,col:"#7a2e00"})}
      if(c.sec!=null&&!an&&c.y[c.sec]!==t){x.save();x.globalAlpha=.45+.35*Math.sin(S.t/8);x.strokeStyle="#7c5cff";x.lineWidth=3.5;x.setLineDash([8,6]);x.beginPath();x.roundRect(cx-T.gen(f)/2-1,123,T.gen(f)+2,82,14);x.stroke();x.restore()}}
    f.dem.forEach((v,i)=>{if(S.tut&&S.tut.i===i)return;const q=T.dy(f,c,i),se=c.sec===i,vz=S.vur&&S.vur.i===i?Math.max(0,1-(S.t-S.vur.t)/10)*12:0,sb=f.haz&&f.haz[i]!=null,sp=c.y[i]>=f.dino;
      if(c.y[i]<0)golge(x,q.x,q.y+20,40);if(se){x.save();x.strokeStyle="#7c5cff";x.lineWidth=3.5;x.beginPath();x.arc(q.x,q.y,24,0,PI2);x.stroke();x.restore()}
      T.demet(x,q.x+(an&&!an.ok?Math.sin(S.t/2+i)*1.6*a:0),q.y-vz,v,{sabit:sb,rot:Math.sin(S.t/11+i*1.4)*.13*a,s:(n>4&&c.y[i]>=0?.86:1)*(sp?1:1-ye*.96),al:sp?1:1-ye})});
    if(ok&&ye>.5)for(let t=0;t<f.dino;t++){const cx=T.kx(f,t);x.save();x.globalAlpha=(ye-.5)*2;yazK(x,f.pay,cx,160,30,"#1f7a55","#fff",6);x.restore()}
    if(S.tut)T.demet(x,S.tut.x+S.tut.dx,S.tut.y+S.tut.dy-8,f.dem[S.tut.i],{s:1.15});
    if(ok){ucus(x,"e_2665",30,290,D.okt,2,20);ucus(x,"e_2665",350,290,D.okt+30,2,20);ozet(x,f.oz,190,262,19)}},
  uret(r){const bol=(P,k)=>{for(;;){const L=[];let s=0;for(let i=0;i<k-1;i++){const v=ri(r,3,Math.min(18,P-4));L.push(v);s+=v}const z=P-s;if(z>=3&&z<=22)return L.concat(z)}};
    for(let d=0;d<6000;d++){const p1=ri(r,13,18),p2=ri(r,16,20),p3=ri(r,18,24),p4=ri(r,16,20),ay=ri(r,9,14);if(new Set([p1,p2,p3,p4]).size<4||p4*4+ay>99||p1%10===0||ay===p4)continue;
      const A=[2,2,3].map(k=>bol(p1,k)),B=[2,2,3,2].map(k=>bol(p2,k)),C=[2,2,3,2].map(k=>bol(p3,k)),E=[2,2,1,2].map(k=>bol(p4,k)),G=bol(ay,2);
      const T=(L,P,o)=>{const h=L.map((v,i)=>({v,h:o.hz?o.hz[i]:null})),q=karis(r,h.filter(z=>z.h==null)).concat(h.filter(z=>z.h!=null));delete o.hz;const f=TUR(Object.assign({dem:q.map(z=>z.v),pay:P,t:"Eşit paylaştırma",a:"pay-"+P},o));if(q.some(z=>z.h!=null))f.haz=q.map(z=>z.h);return f};
      const s1=A.flat(),s2=B.flat(),s3=C.flat(),s4=E.flat().concat(G);if([s1,s2,s3,s4].some(L=>L.length-new Set(L).size>2))continue;
      const hz3=s3.map((_,i)=>i===0?0:i===2?1:null),tp=P=>" yaprak";
      return[T(s1,p1,{dino:3,oz:3*p1+" ÷ 3 = "+p1,ansTxt:3*p1+" ÷ 3 = "+p1+", her dinoya "+p1+" yaprak",q:"Demetleri açmadan üç dinoya eşit paylaştır. Her dino aynı sayıda yaprak alsın.",hint:"Bütün yaprakları topla, üçe böl. Bir dinonun payını bulursun.",bul:"Herkes eşit yedi!"}),
        T(s2,p2,{dino:4,oz:4*p2+" ÷ 4 = "+p2,ansTxt:4*p2+" ÷ 4 = "+p2+", her dinoya "+p2+" yaprak",q:"Dördüncü dino geldi, yeni demetler toplandı. Bunları dördüne eşit paylaştır.",hint:"Şimdi kaç dino var? Payı bul, en büyük demetten başla.",bul:"Yeni arkadaş da payını yedi!"}),
        T(s3,p3,{dino:4,hz:hz3,oz:4*p3+" ÷ 4 = "+p3,ansTxt:4*p3+" ÷ 4 = "+p3+", her dinoya "+p3+" yaprak",q:"İki dinonun tabağında yaprak var. Kalan demetleri öyle dağıt ki herkesin yaprağı eşit olsun.",hint:"Tabaktaki yapraklar da toplama girer. O dinoların payına ne kadar eksik?",bul:"Tabaktakileri de saydın!"}),
        T(s4,p4,{dino:4,ayir:ay,oz:(4*p4+ay)+" − "+ay+" = "+4*p4+",  "+4*p4+" ÷ 4 = "+p4,ansTxt:4*p4+" ÷ 4 = "+p4+", her dinoya "+p4+" yaprak, sepete "+ay,q:"Sepete "+ay+" yaprak ayır. Kalanı dört dinoya eşit paylaştır, yerde demet kalmasın.",hint:"Önce sepettekileri toplamdan çıkar. Kalan yaprakları dörde böl.",bul:"Sepet doldu, paylar eşit!"})]}throw new Error("pay yok")},
  denet(f){const t=f.dem.reduce((s,v)=>s+v,0);return t!==f.pay*f.dino+(f.ayir||0)||t>99||f.dem.length>9||f.dem.some(v=>v<3)?"pay "+t:null}});
// =====================================================================================
// 3. sınıf 15 Şubat · BİLET GİŞESİ (tsub3bilet), MAT.3.2.6: fiyat levhası ve kuyruktaki aile ekranda. Çocuk parayı tezgâha koyar (ödeme, para üstü),
// 3. turda kalan parayı tam bitirecek biletleri seçer. Toplamı tutan her seçim doğru. Tezgâhtaki toplam yazmaz; yanlışta turnike açılmaz.
// =====================================================================================
yap("tsub3bilet",{sinif:3,gorev:"Dino Parkı gişesinde hesabı tuttur",ad:["Bilet Gişesi","🎟️"],serit:["#c9b48a","#a58f62"],bekle:"Gişe hesabı kontrol ediyor…",
  ek:{cip(f,i){const n=f.cip.length,w=n>4?68:84;return{x:190+(i-(n-1)/2)*(w+6)-w/2,y:262,w,h:50}},tz(i){return{x:14+(i%8)*44,y:i<8?204:229}},
    para(x,b,v,k){if(k){spr(x,"e_1f39f",b.x+b.w/2,b.y+b.h/2,Math.min(b.w,60));yazK(x,v,b.x+b.w/2,b.y+b.h/2,18,"#7a2e00","#fff",5);return}
      if(v<5){x.save();x.fillStyle="#d9a520";x.beginPath();x.arc(b.x+b.w/2,b.y+b.h/2,Math.min(b.h,b.w)/2-2,0,PI2);x.fill();x.fillStyle="#ffdf6b";x.beginPath();x.arc(b.x+b.w/2,b.y+b.h/2,Math.min(b.h,b.w)/2-6,0,PI2);x.fill();x.restore();yaz(x,v,b.x+b.w/2,b.y+b.h/2+1,18,"#6b4a00","900");return}
      const C={5:["#b79ad9","#5f3b8c"],10:["#e58a86","#8c2f2b"],20:["#8fd0a0","#1f6b38"],50:["#f0b36a","#8a4b0a"],100:["#86b6ea","#1a4f8c"]}[v];x.save();x.fillStyle="rgba(0,0,0,.25)";x.fillRect(b.x+2,b.y+6,b.w-2,b.h-8);x.fillStyle=C[0];x.beginPath();x.roundRect(b.x,b.y+3,b.w,b.h-6,4);x.fill();x.strokeStyle=C[1];x.lineWidth=2;x.stroke();x.globalAlpha=.35;x.fillStyle="#fff";x.beginPath();x.ellipse(b.x+b.w/2,b.y+b.h/2,b.w*.3,b.h*.3,0,0,PI2);x.fill();x.restore();yaz(x,v,b.x+b.w/2,b.y+b.h/2+1,b.w>50?22:18,C[1],"900")}},
  bos:()=>({k:[]}),
  hazir:(f,c)=>!c.k.length?(f.bilet?"Önce bilet seç, tezgâha koy.":"Önce tezgâha para koy."):null,
  bak(f,c){const t=c.k.reduce((s,i)=>s+f.cip[i],0),ok=t===f.hed&&(!f.bilet||f.cip.every((v,i)=>c.k.includes(i)));if(ok&&f.bilet)f.ansTxt=f.cip.map((v,i)=>c.k.filter(k=>k===i).length+" × "+v).join(" + ")+" = "+f.hed+" TL";return{ok,sure:ok?96:92,yan:f.bilet?"Turnike açılmadı. Kuralı ve hesabı yeniden kontrol et.":"Turnike açılmadı, hesap tutmadı."}},
  down(p,S,f,c){for(let i=0;i<f.cip.length;i++)if(hit(p,this.cip(f,i),3)){if(c.k.length>=16){soyle(S,"Tezgâh doldu. Birini geri al.");return}c.k.push(i);S.vur=S.t;ses("pop");return}
    for(let j=c.k.length-1;j>=0;j--){const b=this.tz(j);if(hit(p,{x:b.x,y:b.y,w:42,h:30},3)){c.k.splice(j,1);ses("pop");return}}},
  yon:(f,c)=>c.k.length?"Tezgâhtakine dokunursan geri alırsın.":f.bilet?"Biletlere dokun, tezgâha koy.":"Paralara dokun, tezgâha koy.",
  zemin(x,W,H){manzara(x,W,H,{ufuk:120,gok:["#a5d8f0","#eef8ea"],tepe:["#b4d595","#98c676"],tb:26,yer:["#e0d2b4","#c7b48c"],leke:"rgba(120,95,55,.2)"});x.fillStyle="#8a5526";x.fillRect(0,198,W,H-198);x.fillStyle="#b87c42";x.fillRect(0,198,W,60);x.fillStyle="#6b3d14";x.fillRect(0,258,W,3);x.fillStyle="#d99a52";x.fillRect(0,194,W,7)},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok;bulutlar(x,S,a,18,2);
    // fiyat levhası
    const L=f.lev,b={x:6,y:8,w:186,h:18+L.length*30};x.fillStyle="#7a4a22";x.fillRect(30,b.y+b.h-2,6,194-b.y-b.h);x.fillRect(160,b.y+b.h-2,6,194-b.y-b.h);kart(x,b,"",12,{bg:"#fff8e6",line:"#8a5526",lw:3});L.forEach((s,i)=>{const y=b.y+24+i*30;if(s.im)spr(x,s.im,b.x+22,y,26,{renk:s.renk});yaz(x,s.ad,b.x+42,y+1,17.5,"#3b2a14","900","left");yaz(x,s.f,b.x+b.w-10,y+1,18,"#a13f00","900","right")});
    // kuyruk
    f.kuy.forEach((k,i)=>{const h=k.b?58:39,n=f.kuy.length,X=(n>5?204:222)+(i%4)*(n>5?33:36)+(i>3?10:0),Y=i>3?190:150;const yu=f.gir&&ok?Math.max(0,D.okt-14-(f.kuy.length-1-i)*5):0;if(yu*2.3+X>420)return;dn(x,k.im,X+yu*2.3,Y,h,{sag:true,yur:yu?S.t/3:null,renk:k.renk,zip:ok?Math.abs(Math.sin(D.okt/8+i))*9*a:an?0:sek(S,i,6)*a})});
    // turnike
    const u=ok?yum(D.okt/20):0;x.save();x.fillStyle="#4b5563";x.fillRect(369,150,8,46);x.translate(372,158);x.rotate(-u*1.35+(an&&!an.ok?Math.sin(S.t/2)*.03*a:0));x.fillStyle="#e5281e";x.fillRect(-32,-4,32,8);x.fillStyle="#fff";for(let i=0;i<2;i++)x.fillRect(-28+i*15,-4,7,8);x.restore();
    if(f.not)hap(x,f.not,D.W/2+92,20,17.5,"#5b3fd6","#fff");
    // tezgâh
    c.k.forEach((i,j)=>{const q=this.tz(j),v=j===c.k.length-1&&S.vur?Math.max(0,1-(S.t-S.vur)/9)*12:0;this.para(x,{x:q.x,y:q.y-v,w:42,h:30},f.cip[i],f.bilet)});
    if(!c.k.length&&!an)yaz(x,f.bilet?"biletler buraya":"para buraya",190,228,18,"#fff7e0","900");
    if(!ok)f.cip.forEach((v,i)=>{const e=this.cip(f,i);x.save();x.fillStyle="#fff7e0";x.strokeStyle="#7c5cff";x.lineWidth=2;x.beginPath();x.roundRect(e.x,e.y,e.w,e.h,10);x.fill();x.stroke();x.restore();this.para(x,{x:e.x+7,y:e.y+5,w:e.w-14,h:e.h-10},v,f.bilet)});
    else{ucus(x,"e_2665",290,f.not?86:78,D.okt,2,20);ozet(x,f.bilet?f.cip.map((v,i)=>c.k.filter(k=>k===i).length+" × "+v).join(" + ")+" = "+f.hed+" TL":f.ansTxt,190,286,18)}},
  uret(r){for(let d=0;d<9000;d++){const y=ri(r,4,7),b=ri(r,8,12),ny=ri(r,2,3),nb=2,h1=ny*y+nb*b,t=ri(r,3,6),k=ny+nb,h2=100-h1-k*t,ok3=[sec(r,[4,5,6]),sec(r,[7,8,9])],n4=ri(r,5,8),y4=ri(r,12,16),ind=sec(r,[15,18,25]),h4=n4*y4-ind;
      if(h1%10===0||h2<22||h2>48||h2%10===0||b===2*y||h4<45||h4>99||h4%10===0)continue;let c3=0;for(let p=1;p<9;p++)for(let q=1;q<9;q++)if(p*ok3[0]+q*ok3[1]===h2)c3++;if(!c3)continue;
      const ai=karis(r,[["dino_b"],["dino_r"],["dino_p"],["dino_o"]]),kuy=[{im:"dino_b",b:1},{im:"dino_p",b:1}].concat(Array(ny).fill(0).map((_,i)=>({im:["dino_o","dino_r","dino_g"][i]})));
      const lv=[{im:"dino_b",ad:"büyük",f:b+" TL"},{im:"dino_o",ad:"yavru",f:y+" TL"}];
      const T=o=>TUR(Object.assign({t:"Para problemleri",a:"gise-"+o.hed},o));
      return[T({gir:1,lev:lv,kuy,cip:[1,5,10,20],hed:h1,q:"Kuyruktaki dinoların hepsine giriş bileti al. Tutarı tezgâha tam koy.",hint:"Büyükleri ve yavruları ayrı say. Fiyatla çarp, sonra ikisini topla.",ansTxt:"2 × "+b+" + "+ny+" × "+y+" = "+h1+" TL",bul:"Turnike açıldı, içeri giriyorlar!"}),
        T({lev:lv.concat([{im:"e_1f682",ad:"tren",f:t+" TL"}]),kuy,cip:[1,5,10,20],not:"100 TL verdiler",hed:h2,q:"Hepsi hem giriş hem tren bileti aldı, 100 TL verdi. Para üstünü tezgâha koy.",hint:"Girişin tutarını biliyorsun. Treni de ekle, sonra 100'den çıkar.",ansTxt:"100 − "+(h1+k*t)+" = "+h2+" TL",bul:"Para üstü tam çıktı!"}),
        T({lev:[{im:"e_1f388",ad:"balon",f:ok3[0]+" TL"},{im:"hr_popcorn",ad:"mısır",f:ok3[1]+" TL"},{im:"e_1f45b",ad:"para",f:h2+" TL"}],kuy,bilet:1,cip:ok3,hed:h2,q:"Kalan "+h2+" TL tam bitsin. İki çeşit biletten de al, hiç para artmasın.",hint:"Pahalı biletten birkaç tane dene, kalanı öbür biletin fiyatına böl.",ansTxt:(()=>{for(let q=1;q<9;q++){const p=(h2-q*ok3[1])/ok3[0];if(p>0&&Number.isInteger(p))return p+" × "+ok3[0]+" + "+q+" × "+ok3[1]+" = "+h2+" TL"}return h2+" TL"})(),bul:"Para tam bitti, eğlence başlasın!"}),
        T({gir:1,lev:[{im:"dino_g",ad:"yavru",f:y4+" TL"},{im:"e_1f3f7",ad:"indirim",f:ind+" TL"}],kuy:Array(n4).fill(0).map((_,i)=>({im:["dino_o","dino_r","dino_g","dino_b","dino_p"][i%5]})),cip:[1,5,10,50],hed:h4,q:"Okul grubu geldi. Her yavru bilet alacak, toplam tutardan indirim düşülecek. Ödenecek parayı koy.",hint:"Önce yavruları say, fiyatla çarp. İndirimi en sonda bir kez çıkar.",ansTxt:n4+" × "+y4+" − "+ind+" = "+h4+" TL",bul:"Bütün sınıf içeride!"})]}throw new Error("gişe yok")},
  denet:f=>f.hed>1000||f.hed<1?"tutar":null});
// =====================================================================================
// 3. sınıf 21 Şubat · FOSİL KUTULARI (tsub3fosil), MAT.3.2.4: bölmenin ögeleri. Paketleme makinesi fosilleri eşit kutular; çocuk verilen kalanı
// (ve 4. turda dolan kutu sayısını) sağlayan bütün sandıkları seçer. Yanlışta makine durur, hangi sandığın uymadığı söylenmez.
// =====================================================================================
yap("tsub3fosil",{sinif:3,gorev:"Kurala uyan sandıkları makineye gönder",ad:["Fosil Kutuları","📦"],serit:["#c7b299","#9c8466"],bekle:"Makine kutuluyor…",
  ek:{uy:(f,n)=>n%f.bol===f.kal&&(!f.enaz||Math.floor(n/f.bol)>=f.enaz),sn(i){return{x:14+(i%3)*120,y:20+Math.floor(i/3)*78,w:112,h:62}}},
  bos:f=>({s:f.say.map(()=>0)}),
  hazir:(f,c)=>c.s.some(v=>v)?null:"Önce uyan sandıklara dokun.",
  bak(f,c){const ok=c.s.every((v,i)=>!!v===this.uy(f,f.say[i]));return{ok,sure:ok?120:94,yan:"Makine durdu. Bütün sandıkları yeniden kontrol et."}},
  down(p,S,f,c){f.say.forEach((v,i)=>{if(hit(p,this.sn(i),3)){c.s[i]=c.s[i]?0:1;ses("pop")}})},
  yon:(f,c)=>c.s.some(v=>v)?"Uyan başka sandık var mı?":"Her sandığı kutulara böl, uyanı seç.",
  zemin(x,W,H){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#dbe6ea");g.addColorStop(1,"#bccdd4");x.fillStyle=g;x.fillRect(0,0,W,H);[84,162].forEach(y=>{x.fillStyle="#8a5a2b";x.fillRect(6,y,368,9);x.fillStyle="#b87c42";x.fillRect(6,y-2,368,5)});x.fillStyle="#9aa7ad";x.fillRect(0,300,W,H-300)},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,ca=!an||an.ok||D.el<34;let s0=0;
    // makine
    const tit=an&&ca?Math.sin(S.t/1.6)*1.6*a:0;x.save();x.translate(tit,0);x.fillStyle="#3f5b73";x.beginPath();x.roundRect(8,178,364,72,14);x.fill();x.fillStyle="#54768f";x.beginPath();x.roundRect(12,181,356,65,12);x.fill();
    const yz=(t,X,Y,col)=>yaz(x,t,X,Y,17.5,col||"#fff","900");x.fillStyle="#fff7e0";x.beginPath();x.roundRect(22,186,96,55,9);x.fill();spr(x,"hr_package",46,214,34);yaz(x,f.bol,82,206,22,"#22314d","900");yaz(x,"fosil",88,228,17.3,"#22314d","900");
    x.fillStyle="#fff7e0";x.beginPath();x.roundRect(126,186,112,55,9);x.fill();yaz(x,f.kal===0?"artmasın":"artan "+f.kal,182,f.enaz?202:214,18,"#a13f00","900");if(f.enaz)yaz(x,"en az "+f.enaz+" kutu",182,226,17.3,"#1864ab","900");
    [0,1,2].forEach(i=>{const X=266+i*38,r=17;x.save();x.translate(X,216);x.rotate((ca?S.t/(an?7:26):D.t0||0)*(i%2?-1:1)*a);x.fillStyle="#e0a43a";x.beginPath();for(let k=0;k<16;k++){const q=k/16*PI2,R=k%2?r:r-4.5;x.lineTo(Math.cos(q)*R,Math.sin(q)*R)}x.closePath();x.fill();x.fillStyle="#54768f";x.beginPath();x.arc(0,0,6,0,PI2);x.fill();x.restore()});x.restore();
    x.fillStyle=an?(an.ok?"#40c057":D.el<34?"#ffd43b":"#e5281e"):"#ffd43b";x.beginPath();x.arc(355,190,7,0,PI2);x.fill();
    // bant
    x.fillStyle="#2f3c47";x.beginPath();x.roundRect(8,297,364,12,6);x.fill();x.fillStyle="#6b7a86";for(let i=0;i<19;i++){const X=12+((i*20+(ca?S.t*(an?1.6:.5)*a:0))%360);x.beginPath();x.arc(X,303,4,0,PI2);x.fill()}
    // sandıklar
    f.say.forEach((v,i)=>{const b=this.sn(i),se=c.s[i];let X=b.x,Y=b.y,sz=1;if(an&&an.ok&&se){const u=yum((D.el-6-s0*16)/24);s0++;X=ara(b.x,20+(s0-1)*88,u);Y=ara(b.y,252,u);sz=1-u*.28}
      else if(se&&!an)Y-=4+Math.abs(Math.sin(S.t/12+i))*4*a;else if(!an)Y-=Math.max(0,Math.sin(S.t/14+i*1.6))*3*a;
      x.save();x.translate(X,Y);x.scale(sz,sz);x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(2,5,b.w,b.h-2,8);x.fill();x.fillStyle=se?"#e9b15e":"#c98d4b";x.beginPath();x.roundRect(0,2,b.w,b.h-2,8);x.fill();x.strokeStyle=se?"#7c5cff":"#7a4a22";x.lineWidth=se?4:2.4;x.stroke();x.strokeStyle="rgba(110,65,25,.4)";x.lineWidth=1.6;[18,46].forEach(q=>{x.beginPath();x.moveTo(5,q);x.lineTo(b.w-5,q);x.stroke()});x.fillStyle="#fff7e0";x.beginPath();x.roundRect(12,12,54,40,8);x.fill();yaz(x,v,39,33,25,"#3b2a14","900");spr(x,["bone","hr_spiral_shell"][i%2],86,32,32,{rot:Math.sin(S.t/20+i)*.12*a});x.restore()});
    if(ok){ucus(x,"hr_star",304,232,D.okt,3,22)}},
  uret(r){const uy=(f,n)=>n%f.bol===f.kal&&(!f.enaz||Math.floor(n/f.bol)>=f.enaz);for(let d=0;d<5000;d++){const B=karis(r,[4,5,6,7,8,9]),tur=(bol,kal,enaz,kac,mx)=>{const f={bol,kal,enaz};const U=[],N=[];for(let n=bol+kal;n<=mx;n++)(uy(f,n)?U:N).push(n);const y=karis(r,U).slice(0,kac);if(y.length<kac)return null;const yak=N.filter(n=>enaz?n%bol===kal||y.some(u=>Math.abs(u-n)<=2):y.some(u=>Math.abs(u-n)<=3));const h=karis(r,yak).slice(0,6-kac);if(enaz&&h.filter(n=>n%bol===kal).length<1)return null;if(h.length<6-kac)return null;f.say=karis(r,y.concat(h));f.dog=y;return f};
      const F=[tur(B[0]<7?B[0]:5,0,0,3,48),tur(B[1],ri(r,1,2),0,3,64),tur(B[2],ri(r,3,B[2]-1),0,sec(r,[2,4]),80),tur(B[3],ri(r,1,3),ri(r,6,7),2,95)];if(F.some(f=>!f)||F[0].bol===F[1].bol||F[2].kal>=F[2].bol||new Set(F.map(f=>f.bol)).size<4)continue;
      const M=[["Makine fosilleri eşit kutulara koyuyor. Hiç fosil artmayan bütün sandıkları seç.","Sandıktaki sayıyı kutudaki fosil sayısına böl. Kalansız bölünenleri ara.","Kutular tam doldu!"],["Makinenin ayarı değişti. Levhada yazan kadar fosil artıran bütün sandıkları seç.","Artanı sandıktan çıkar. Kalan sayı kutulara tam bölünüyor mu?","Artan sayısı da tuttu!"],["Şimdi daha çok fosil artacak. Kurala uyan sandıkların hepsini bul, makineye gönder.","Kutuların ritmini say, artanı üstüne ekle. Sandıktaki sayıya geliyor musun?","Makine tıkır tıkır çalışıyor!"],["Son ayarda iki kural var: artan sayı ve dolan kutu sayısı. İkisine de uyanları seç.","Önce artanı tutan sandıkları bul. Sonra kaç kutunun dolduğuna bak.","İki kurala da uydu!"]];
      return F.map((f,i)=>{const n=Math.max(...f.dog),b=Math.floor(n/f.bol);return TUR(Object.assign(f,{q:M[i][0],hint:M[i][1],bul:M[i][2],t:"Bölme, kalan ve sağlama",a:"kutu-"+f.dog.join("."),ansTxt:"Uyanlar: "+f.dog.slice().sort((p,q)=>p-q).join(", ")}))})}throw new Error("kutu yok")},
  denet:f=>f.say.length!==6||new Set(f.say).size<6||f.say.some(v=>v>99||v<4)?"sayı":f.say.filter(n=>n%f.bol===f.kal&&(!f.enaz||Math.floor(n/f.bol)>=f.enaz)).length!==f.dog.length?"kural":null});
// =====================================================================================
// 3. sınıf 23 Şubat · ÇARPIM TABLOSU AVI (tablo), MAT.3.2.4: T-Rex tablodan parça koparmış. Çocuk parçayı satır ve sütun başlıklarına bakarak yerine sürükler.
// Parçadaki her sayı satır × sütun sonucuyla aynı olmalı; simetrik yerler de doğru sayılır. Yanlışta parça düşer; ne kadar kaydığı söylenmez.
// Zincir: yerine oturan parça sonraki turda tabloda kalır. 3. turda bir sayı silik, 4. turda iki parça ve yalnız ikişer sayı var.
// =====================================================================================
yap("tablo",{sinif:3,gorev:"Kopan parçayı çarpım tablosundaki yerine koy",ad:["Çarpım Tablosu Avı","🧩"],serit:["#c0b7a4","#948a76"],bekle:"Parça yerine oturuyor mu…",
  ek:{X:36,Y:26,W1:33.6,H1:21.6,hu(r,c){return{x:this.X+c*this.W1,y:this.Y+r*this.H1}},
    ev(f,i){const p=f.par[i],n=f.par.length,w=p.w*this.W1;return{x:(n>1?(i?250:116):190)-w/2,y:252+(3-p.h)*7}},
    kut(f,c,i){const p=f.par[i],y=c.y[i],e=y?this.hu(y[0],y[1]):this.ev(f,i);return{x:e.x,y:e.y,w:p.w*this.W1,h:p.h*this.H1}},
    tut(p,y){return p.h_.every(z=>z.n==null||(y[0]+z.r+1)*(y[1]+z.c+1)===z.n)}},
  bos:f=>({y:f.par.map(()=>null)}),
  hazir:(f,c)=>c.y.includes(null)?"Önce kopan parçayı tabloya sürükle.":null,
  bak(f,c){const ok=f.par.every((p,i)=>this.tut(p,c.y[i]));if(ok)f.ansTxt=f.par.map((p,i)=>{const z=p.h_.find(q=>q.n!=null);return(c.y[i][0]+z.r+1)+" × "+(c.y[i][1]+z.c+1)+" = "+z.n}).join(",  ");return{ok,sure:ok?70:94,yan:"Parça yerine oturmadı, düştü."}},
  down(p,S,f,c){let en=-1;for(let i=0;i<f.par.length;i++)if(hit(p,this.kut(f,c,i),9))en=i;if(en<0)return;const b=this.kut(f,c,en);S.tut={i:en,dx:p.x-b.x,dy:p.y-b.y,x:b.x,y:b.y};ses("pop")},
  move(p,S){if(S.tut){S.tut.x=p.x-S.tut.dx;S.tut.y=p.y-S.tut.dy}},
  up(p,S,f,c){const t=S.tut;S.tut=null;if(!t)return;const q=f.par[t.i],cc=Math.round((t.x-this.X)/this.W1),rr=Math.round((t.y-this.Y)/this.H1);if(rr>10-q.h+1.2||t.y>this.Y+(10-q.h)*this.H1+14){c.y[t.i]=null;return}c.y[t.i]=[clamp(rr,0,10-q.h),clamp(cc,0,10-q.w)];tin(420,.08)},
  yon:(f,c)=>c.y.includes(null)?"Parçayı tut, tabloda yerine sürükle.":"Satır çarpı sütun, sayılar uyuyor mu?",
  zemin(x,W,H,f){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#d8cbb0");g.addColorStop(1,"#b9a683");x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle="#8a744f";x.beginPath();x.roundRect(2,2,376,246,10);x.fill();x.fillStyle="#efe4c9";x.beginPath();x.roundRect(4,4,372,241,9);x.fill();
    x.fillStyle="#5b4a86";x.fillRect(6,5,368,20);x.fillRect(6,5,29,238);yaz(x,"×",20,15,19,"#fff","900");for(let i=0;i<10;i++){yaz(x,i+1,this.X+(i+.5)*this.W1,15.5,17.5,"#fff","900");yaz(x,i+1,20,this.Y+(i+.5)*this.H1+1,17.5,"#fff","900")}
    for(let r=0;r<10;r++)for(let c=0;c<10;c++){const b=this.hu(r,c);x.fillStyle=(r+c)%2?"#f7efda":"#eadfc2";x.fillRect(b.x+.6,b.y+.6,this.W1-1.2,this.H1-1.2)}
    f.eski.forEach(z=>{const b=this.hu(z[0],z[1]);x.fillStyle="#c3e6cb";x.fillRect(b.x+.6,b.y+.6,this.W1-1.2,this.H1-1.2);yaz(x,(z[0]+1)*(z[1]+1),b.x+this.W1/2,b.y+this.H1/2+1,17.3,"#14532d","900")})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this,dus=an&&!an.ok?yum((D.el-42)/34):0;
    // T-Rex
    dn(x,"hr_t_rex",f.par.length>1?344:328,318,f.par.length>1?52:62,{zip:ok?Math.abs(Math.sin(D.okt/8))*9*a:an?0:sek(S,0,9)*a});dn(x,"dino_o",44,318,52,{sag:true,zip:ok?Math.abs(Math.sin(D.okt/8+1))*9*a:sek(S,2,8)*a});
    f.par.forEach((p,i)=>{let b=T.kut(f,c,i);const t=S.tut&&S.tut.i===i;if(t)b={x:S.tut.x,y:S.tut.y,w:b.w,h:b.h};
      if(t){const cc=clamp(Math.round((b.x-T.X)/T.W1),0,10-p.w),rr=clamp(Math.round((b.y-T.Y)/T.H1),0,10-p.h);if(b.y<T.Y+(10-p.h)*T.H1+14){const h=T.hu(rr,cc);x.save();x.strokeStyle="#7c5cff";x.lineWidth=3;x.setLineDash([6,4]);x.strokeRect(h.x,h.y,p.w*T.W1,p.h*T.H1);x.restore();x.save();x.globalAlpha=.18;x.fillStyle="#7c5cff";x.fillRect(T.X,h.y,T.W1*10,p.h*T.H1);x.fillRect(h.x,T.Y,p.w*T.W1,T.H1*10);x.restore()}}
      if(dus){const e=T.ev(f,i);b={x:ara(b.x,e.x,dus),y:ara(b.y,e.y,dus),w:b.w,h:b.h}}const sal=an&&!an.ok&&!dus?Math.sin(S.t/2)*2*a:0,yz=c.y[i]||t?0:Math.sin(S.t/12+i)*3*a;
      p.h_.forEach(z=>{const X=b.x+z.c*T.W1+sal,Y=b.y+z.r*T.H1+yz;x.fillStyle="rgba(60,40,10,.3)";x.fillRect(X+2,Y+3,T.W1,T.H1);x.fillStyle=ok?"#8ce99a":"#ffe08a";x.fillRect(X,Y,T.W1,T.H1);x.strokeStyle=ok?"#1f7a55":"#a86a00";x.lineWidth=2;x.strokeRect(X,Y,T.W1,T.H1);const n=z.n!=null?z.n:ok&&c.y[i]?(c.y[i][0]+z.r+1)*(c.y[i][1]+z.c+1):"?";yaz(x,n,X+T.W1/2,Y+T.H1/2+1,17.3,z.n!=null?"#3b2a14":"#8a5cf0","900")})});
    if(ok){if(f.par.length>1){const u=yum((D.okt-10)/40),dolu=new Set(f.eski.concat(...f.par.map((p,i)=>p.h_.map(z=>[c.y[i][0]+z.r,c.y[i][1]+z.c]))).map(z=>z[0]*10+z[1]));x.save();x.globalAlpha=u;for(let q=0;q<100;q++)if(!dolu.has(q)){const b=T.hu(Math.floor(q/10),q%10);yaz(x,(Math.floor(q/10)+1)*(q%10+1),b.x+T.W1/2,b.y+T.H1/2+1,17.3,"#8a744f","800")}x.restore()}ucus(x,"hr_star",92,290,D.okt,2,22);ozet(x,f.ansTxt,190,290,18)}},
  uret(r){const P=(R,C,sek,gor)=>{const h_=sek.map((z,i)=>({r:z[0],c:z[1],n:gor&&!gor[i]?null:(R+z[0])*(C+z[1])}));return{h_,w:Math.max(...sek.map(z=>z[1]))+1,h:Math.max(...sek.map(z=>z[0]))+1,yer:[R-1,C-1]}},huc=p=>p.h_.map(z=>[p.yer[0]+z.r,p.yer[1]+z.c]),ks=(L,M)=>L.some(q=>M.some(z=>z[0]===q[0]&&z[1]===q[1]));
    for(let d=0;d<3000;d++){const p1=P(ri(r,4,9),ri(r,2,7),[[0,0],[0,1],[0,2]]),p2=P(ri(r,3,8),ri(r,3,8),[[0,0],[0,1],[1,0],[1,1]]),L3=sec(r,[[[0,0],[1,0],[1,1],[2,1]],[[0,1],[1,0],[1,1],[2,0]],[[0,0],[1,0],[2,0],[2,1]]]),g3=(g=>{if(L3[2][0]===2&&!g[1]){g[1]=1;g[3]=0}return g})(karis(r,[0,1,1,1])),p3=P(ri(r,3,7),ri(r,3,8),L3,g3),p4=P(ri(r,5,8),ri(r,2,8),[[0,0],[0,1],[1,0],[1,1]],sec(r,[[1,0,0,1],[0,1,1,0]])),p5=P(ri(r,2,7),ri(r,5,8),[[0,0],[1,0],[2,0]],[1,0,1]);
      if(p2.yer[0]===p2.yer[1]||p4.yer[0]===p4.yer[1])continue;const H=[p1,p2,p3,p4,p5].map(huc);let kt=false;for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(ks(H[i],H[j]))kt=true;if(kt)continue;
      const T=(par,eski,o)=>TUR(Object.assign({par,eski,t:"Çarpım tablosu",a:"tablo-"+par.map(p=>p.yer.join("")).join("."),ansTxt:par.map(p=>{const z=p.h_.find(q=>q.n!=null);return(p.yer[0]+z.r+1)+" × "+(p.yer[1]+z.c+1)+" = "+z.n}).join(",  ")},o));
      return[T([p1],[],{q:"T-Rex çarpım tablosunu dağıttı. Kopan parçayı satır ve sütuna bakarak yerine sürükle.",hint:"Yan yana sayılar kaçar artıyor? Bu, hangi satırda olduğunu söyler.",bul:"Parça tam oturdu!"}),
        T([p2],H[0],{q:"Bir parça daha buldun, bu kez dört kareli. Tablodaki yerini bul.",hint:"Sağa giderken artış satırı, aşağı inerken artış sütunu verir.",bul:"Dört sayı da yerinde!"}),
        T([p3],H[0].concat(H[1]),{q:"Bu parçada bir sayı silinmiş. Görünen sayılara bakıp parçayı yerine koy.",hint:"Alt alta iki sayının farkı sütunu verir. Oradan satırı bul.",bul:"Silinen sayıyı da buldun!"}),
        T([p4,p5],H[0].concat(H[1],H[2]),{q:"Son iki parça! İkisinde de yalnız iki sayı okunuyor. Yerlerini bul, tablo tamamlansın.",hint:"Okunan sayı hangi iki sayının çarpımı? Öbür sayıyla birlikte dene.",bul:"Bütün tablo tamamlandı!"})]}throw new Error("tablo yok")},
  denet:f=>f.par.some(p=>p.yer[0]+p.h>10||p.yer[1]+p.w>10)?"taşma":null});
// =====================================================================================
// 3. sınıf 24 Şubat · YUMURTA TERAZİSİ (dinoterazi), MAT.3.2.8: sol kefedeki yumurta kutuları kadar yumurta sağ kefeye konacak. Çocuk kutu sayısını ve
// kutudaki yumurtayı birlikte seçer; eşitliği kuran her çift doğrudur. Terazi Tamam'a kadar kilitlidir; yanlışta sallanıp yine kilitlenir, yön görünmez.
// =====================================================================================
yap("dinoterazi",{sinif:3,gorev:"İki kefeyi çarpmayla eşitle",ad:["Yumurta Terazisi","⚖️"],serit:["#a8d070","#7fb552"],bekle:"Terazinin kilidi açılıyor…",
  ek:{D:[{x:8,y:250,w:44,h:50,k:"n",d:-1},{x:138,y:250,w:44,h:50,k:"n",d:1},{x:198,y:250,w:44,h:50,k:"i",d:-1},{x:328,y:250,w:44,h:50,k:"i",d:1}],
    kutu(x,cx,gy,n,w){w=w||32;const h=21;[-.27,0,.27].forEach((q,i)=>spr(x,"hr_egg",cx+q*w,gy-h-1+(i%2?-1.5:0),12,{yon:"h"}));x.save();x.fillStyle="#c98d4b";x.beginPath();x.roundRect(cx-w/2,gy-h,w,h,4);x.fill();x.strokeStyle="#7a4a22";x.lineWidth=2;x.stroke();x.fillStyle="#e9b877";x.fillRect(cx-w/2+2,gy-h+2,w-4,4);x.restore();yaz(x,n,cx,gy-h/2+1.5,w<30?17.3:17.3,"#fffbe8","900")},
    yig(x,cx,gy,L,dar){const s=dar?4:5,w=dar?25:31;for(let i=L.length-1;i>=0;i--){const r=Math.floor(i/s),m=Math.min(s,L.length-r*s);this.kutu(x,cx+(i%s-(m-1)/2)*(w+1),gy-r*28,L[i],w)}},
    acik(x,S,cx,gy,n,a){for(let i=n-1;i>=0;i--){const r=Math.floor(i/3),m=Math.min(3,n-r*3);yumurta(x,cx+(i%3-(m-1)/2)*14,gy-r*17+1,20,{rot:Math.sin(S.t/12+i*1.5)*.09*a})}}},
  bos:()=>({n:0,i:0}),
  hazir:(f,c)=>!c.n||!c.i?"Önce kutu sayısını ve kutudaki yumurtayı seç.":null,
  bak(f,c){const t=c.n*c.i+(f.sag||0),kural=(!f.yas||!(c.n===f.yas[0]&&c.i===f.yas[1]))&&(!f.cok||c.n<=f.cok)&&(!f.icc||c.i<=f.icc),ok=t===f.top&&kural;if(ok)f.ansTxt=f.sol.map(t=>t[0]+" × "+t[1]).join(" + ")+" = "+(f.sag?f.sag+" + ":"")+c.n+" × "+c.i;return{ok,sure:ok?70:94,yan:t===f.top?"Kefeler eşit ama levhadaki kural tutmadı.":"Kefeler sallandı, eşit olmadı."}},
  down(p,S,f,c){for(const b of this.D)if(hit(p,b,2)){const v=c[b.k]+b.d,u=b.k==="n"?10:12;if(v<0||v>u){soyle(S,v<0?"Daha azı olmaz.":b.k==="n"?"Kefeye en çok "+u+" kutu sığar.":"Bir kutuya en çok "+u+" yumurta sığar.");return}c[b.k]=v;ses("pop");return}},
  yon:(f,c)=>!c.n?"Kaç kutu koyacaksın?":!c.i?"Her kutuda kaç yumurta olsun?":"Sol kefeyle aynı mı? Hesapla.",
  zemin(x,W,H){manzara(x,W,H,{ufuk:196,gok:["#a5d8f0","#eef8ea"],tepe:["#b4d595","#98c676"],tb:34,yer:["#a5cf72","#83b956"],leke:"rgba(60,100,40,.2)"});x.fillStyle="#8a5526";x.beginPath();x.roundRect(4,240,372,72,12);x.fill();x.fillStyle="#b87c42";x.beginPath();x.roundRect(7,240,366,68,10);x.fill();x.strokeStyle="rgba(90,50,20,.4)";x.lineWidth=2;x.beginPath();x.moveTo(190,246);x.lineTo(190,304);x.stroke()},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this;bulutlar(x,S,a,46,2);const ac=an?(an.ok?Math.sin(D.el/6)*.06*Math.max(0,1-D.el/50):Math.sin(D.el/5)*.07*(D.el>78?0:1)):0;
    // terazi
    const CX=190,PY=96;x.fillStyle="#6b7280";x.fillRect(CX-6,PY,12,122);x.fillStyle="#4b5563";x.beginPath();x.roundRect(CX-44,214,88,14,6);x.fill();x.save();x.translate(CX,PY);x.rotate(ac);x.fillStyle="#9aa3b5";x.beginPath();x.roundRect(-110,-5,220,10,5);x.fill();x.strokeStyle="#4b5563";x.lineWidth=2;x.stroke();x.restore();
    x.fillStyle="#ffd43b";x.beginPath();x.arc(CX,PY,11,0,PI2);x.fill();x.strokeStyle="#a87400";x.lineWidth=2;x.stroke();
    const kefe=(s,L,ek2)=>{const kx=CX+s*98*Math.cos(ac),ky=PY+s*98*Math.sin(ac),gy=ky+84;x.strokeStyle="#6b7280";x.lineWidth=2;x.beginPath();x.moveTo(kx,ky);x.lineTo(kx-74,gy);x.moveTo(kx,ky);x.lineTo(kx+74,gy);x.stroke();if(ek2){T.yig(x,kx-23,gy,L,1);T.acik(x,S,kx+55,gy,ek2,a)}else T.yig(x,kx,gy,L);x.fillStyle="#b7c0cf";x.beginPath();x.moveTo(kx-84,gy);x.lineTo(kx+84,gy);x.quadraticCurveTo(kx+66,gy+17,kx,gy+17);x.quadraticCurveTo(kx-66,gy+17,kx-84,gy);x.fill();x.strokeStyle="#6b7280";x.stroke()};
    kefe(-1,f.sol.flatMap(t=>Array(t[0]).fill(t[1])));kefe(1,(f.sagK||[]).concat(c.n&&c.i?Array(c.n).fill(c.i):[]),f.sag&&!f.sagK?f.sag:0);
    // kilit
    if(!an||(!an.ok&&D.el>80))spr(x,"e_1f512",CX,132+Math.sin(S.t/15)*2*a,30);else spr(x,"e_1f513",CX,128,30);
    dn(x,"dino_p",30,236,48,{sag:true,zip:ok?Math.abs(Math.sin(D.okt/8))*9*a:an?0:sek(S,0,8)*a});dn(x,"dino_g",350,236,48,{zip:ok?Math.abs(Math.sin(D.okt/8+1))*9*a:an?0:sek(S,2,8)*a});
    const k=f.kuralY;if(k&&!ok)hap(x,k,190,24,17.5,"#a34a00","#fff");
    if(D.yan)yazK(x,"?",190,66+Math.sin(S.t/9)*3,26,"#d9480f","#fff",5);
    if(!ok){T.D.forEach(b=>dgm(x,b,b.d>0?"+":"−"));yaz(x,c.n,95,266,28,"#fff","900");yaz(x,"kutu",95,293,17.5,"#fff7e0","900");yaz(x,c.i,285,266,28,"#fff","900");yaz(x,"yumurta",285,293,17.5,"#fff7e0","900")}
    else{ucus(x,"e_2665",190,70,D.okt,3,22);const L=f.sol.map(t=>t[0]+" × "+t[1]).join(" + ")+" = "+(f.sag?f.sag+" + ":"")+c.n+" × "+c.i;ozet(x,L,190,275,20)}},
  uret(r){const say=(n,f)=>{let s=0;for(let p=1;p<=10;p++)for(let q=1;q<=12;q++)if(p*q===n&&(!f.yas||!(p===f.yas[0]&&q===f.yas[1]))&&(!f.cok||p<=f.cok)&&(!f.icc||q<=f.icc))s++;return s};
    for(let d=0;d<6000;d++){const s1=[ri(r,3,6),ri(r,4,8)],n1=s1[0]*s1[1],s2=[ri(r,4,6),ri(r,5,9)],g2=ri(r,5,9),n2=s2[0]*s2[1]-g2,s3=[[ri(r,2,4),ri(r,4,9)],[ri(r,2,4),ri(r,5,9)]],n3=s3[0][0]*s3[0][1]+s3[1][0]*s3[1][1],s4=[ri(r,6,9),ri(r,7,9)],kt=ri(r,2,3),ki=ri(r,4,8),n4=s4[0]*s4[1]-kt*ki;
      const f1={sol:[s1],top:n1,yas:s1},f2={sol:[s2],top:s2[0]*s2[1],sag:g2},f3={sol:s3,top:n3,cok:5},f4={sol:[s4],top:s4[0]*s4[1],sag:kt*ki,sagK:Array(kt).fill(ki),cok:6,icc:9};
      if(say(n1,f1)<2||say(n1,f1)>6||say(n2,{})<1||say(n2,{})>4||n2<18||s3[0][1]===s3[1][1]||say(n3,f3)<1||say(n3,f3)>2||n3<30||n3>72||say(n4,f4)<1||say(n4,f4)>2||n4<20||n1===n3||s3[0][0]+s3[1][0]>8)continue;
      const T=(f,o)=>{let z=null;const n=f.top-(f.sag||0);for(let p=1;p<=10&&!z;p++)for(let q=1;q<=12&&!z;q++)if(p*q===n&&(!f.yas||!(p===f.yas[0]&&q===f.yas[1]))&&(!f.cok||p<=f.cok)&&(!f.icc||q<=f.icc))z=[p,q];return TUR(Object.assign(f,{coz:z,t:"Çarpmayla eşitlik",a:"terazi-"+f.top,ansTxt:f.sol.map(t=>t[0]+" × "+t[1]).join(" + ")+" = "+(f.sag?f.sag+" + ":"")+z[0]+" × "+z[1]},o))};
      return[T(f1,{kuralY:"soldakinden farklı olsun",q:"Sağ kefeye eşit dolu kutular koy, iki kefe eşit olsun. Soldaki dizilişin aynısını yapma.",hint:"Soldaki yumurtaların tamamını bul. Bu sayı başka hangi iki sayının çarpımı?",bul:"Farklı kutular, aynı sayı!"}),
        T(f2,{q:"Sağ kefede birkaç yumurta zaten var. Kalan için eşit dolu kutular koy, kefeleri eşitle.",hint:"Soldaki toplamdan sağdaki yumurtaları çıkar. Kalanı kutulara böl.",bul:"Hazır yumurtaları da saydın!"}),
        T(f3,{kuralY:"en çok 5 kutu",q:"Solda iki çeşit kutu var. Sağ kefeyi en çok 5 kutuyla eşitle.",hint:"İki çeşidi ayrı ayrı çarp, sonra topla. Az kutu için kutular dolu olmalı.",bul:"Az kutuyla eşitledin!"}),
        T(f4,{kuralY:"en çok 6 kutu ekle, kutuda en çok 9",q:"Sağda birkaç kutu hazır duruyor. İki kurala da uyarak ekleme yap, kefeleri eşitle.",hint:"Önce kaç yumurta eksik, onu bul. Sonra kurala uyan çarpımı ara.",bul:"İki kurala da uydun!"})]}throw new Error("terazi yok")},
  denet:f=>f.top>100||f.sol.reduce((s,t)=>s+t[0]*t[1],0)!==f.top||!f.coz?"eşitlik":null});
// =====================================================================================
// 3. sınıf 25 Şubat · DİNO BOYU (dinoboy), MAT.3.2.3: dinonun boyu eşit ayak izleriyle verilir; çocuk şerit metreyi çekip toplam uzunluğu işarete getirir.
// Şeritte yalnız onluklar yazar. Yanlışta metre geri sarar; uzun mu kısa mı olduğu söylenmez. 4. turda toplam bilinir, bir ayağın boyu aranır.
// =====================================================================================
yap("dinoboy",{sinif:3,gorev:"Şerit metreyi çek, dinonun boyunu ölç",ad:["Dino Boyu","📏"],serit:["#c7b299","#9c8466"],bekle:"Metre dinonun boyuna tutuluyor…",
  ek:{/* uzun boyunlu dino, ölçü şeridi kadar uzun çizilir: kuyruk ucu solda, burun sağda; bn: boyun ve başın genişliği (4. turda şeritteki "boyun" parçası) */
    boyDino(x,k,xL,xR,gy,zip,t,bn){const R={dino_o:["#f7b35c","#e08a2e","#c06f1c"],dino_b:["#6fb1f5","#3f83d8","#2c64ad"],dino_p:["#bb8bee","#8f58d0","#6f3daf"]}[k],w=xR-xL,nW=bn||w*.3,H=clamp(w*.15,17,40),bc=clamp(w*.09,11,25),B=xR-nW,T=xL+(B-xL)*.46,al=gy-bc,us=al-H,hd=clamp(nW*.32,13,25),hy=us-Math.min(nW*.3,27)+Math.sin(t)*1.5,sal=Math.sin(t*1.3)*3;
      golge(x,(T+B)/2,gy,(B-T)*1.2);x.save();x.translate(0,-zip);x.lineJoin="round";const lw=clamp((B-T)*.15,6,15);
      [.2,.9].forEach((q,i)=>{x.fillStyle=R[2];x.beginPath();x.roundRect(T+(B-T)*q-lw/2+(i?-lw*.9:lw*.9),al-H*.4,lw,bc+H*.4-1.5,lw*.4);x.fill()});
      const g=x.createLinearGradient(0,hy-8,0,al);g.addColorStop(0,R[0]);g.addColorStop(1,R[1]);x.fillStyle=g;x.strokeStyle=R[2];x.lineWidth=1.8;
      [.12,.98].forEach(q=>{x.beginPath();x.roundRect(T+(B-T)*q-lw/2,al-H*.4,lw,bc+H*.4,lw*.4);x.fill();x.stroke()});
      const kh=hd*.3;x.beginPath();x.moveTo(xL+1,al-H*.5+sal);x.quadraticCurveTo(xL+(T-xL)*.55,al-H*.42+sal*.5,T,us+H*.2);x.quadraticCurveTo((T+B)/2,us-H*.2,B,us+H*.16);x.bezierCurveTo(B+nW*.3,us+H*.12,B+nW*.4,hy-kh,xR-hd*.9,hy-kh*1.05);x.quadraticCurveTo(xR-1,hy-kh*1.3,xR-1,hy+kh*.35);x.quadraticCurveTo(xR-2,hy+kh*1.15,xR-hd*.8,hy+kh*1.05);x.bezierCurveTo(B+nW*.58,hy+kh*1.6,B+nW*.5,al-H*.2,B-2,al-H*.05);x.quadraticCurveTo((T+B)/2,al+H*.12,T,al-H*.1);x.quadraticCurveTo(xL+(T-xL)*.55,al-H*.18+sal*.5,xL+1,al-H*.5+sal);x.closePath();x.fill();x.stroke();
      [.12,.98].forEach(q=>{x.fillStyle=R[1];x.beginPath();x.roundRect(T+(B-T)*q-lw/2+1,al-H*.3,lw-2,H*.28,3);x.fill()});
      x.fillStyle="rgba(255,255,255,.28)";[[.25,.32,.1],[.5,.24,.12],[.75,.34,.09]].forEach(q=>{x.beginPath();x.arc(T+(B-T)*q[0],us+H*q[1],Math.max(2,H*q[2]),0,PI2);x.fill()});
      const eg=Math.max(1.5,hd*.09);x.fillStyle="#22314d";x.beginPath();x.arc(xR-hd*.5,hy-kh*.3,eg,0,PI2);x.fill();x.strokeStyle="#22314d";x.lineWidth=1.3;x.lineCap="round";x.beginPath();x.arc(xR-hd*.25,hy+kh*.05,hd*.17,.25*Math.PI,.8*Math.PI);x.stroke();x.restore()},
    U:9,CX:190,eksi:{x:10,y:264,w:50,h:48},arti:{x:320,y:264,w:50,h:48}},
  bos:()=>({v:0}),
  hazir:(f,c)=>c.v>.4?null:"Önce şerit metreyi çek.",
  bak(f,c){const ok=Math.round(c.v)===f.cev;return{ok,sure:ok?74:92,yan:"Metre geri sardı, ölçü tutmadı."}},
  down(p,S,f,c){const g=d=>{const n=clamp(Math.round(c.v)+d,0,200);if(n===c.v){soyle(S,d>0?"Metre burada bitiyor.":"Metrenin başındasın.");return}c.v=n;tin(320+(n%10)*20,.04)};if(hit(p,this.eksi,4)){g(-1);return}if(hit(p,this.arti,4)){g(1);return}if(p.y>184&&p.y<262)S.tut={x:p.x,v:c.v}},
  move(p,S,f,c){if(!S.tut)return;const v=clamp(S.tut.v+(S.tut.x-p.x)/this.U*1.35,0,200);if(Math.floor(v/10)!==Math.floor(c.v/10))tin(500,.03);c.v=v},
  up(p,S,f,c){S.tut=null;c.v=Math.round(c.v)},
  yon:(f,c)=>c.v>.4?"Okun gösterdiği çizgi doğru mu?":"Metreyi sola doğru çek, sayılar büyüsün.",
  zemin(x,W,H){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#dfe9ee");g.addColorStop(1,"#c3d3dc");x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle="rgba(255,255,255,.35)";for(let i=0;i<6;i++)x.fillRect(i*70,0,30,170);x.fillStyle="#b08d62";x.fillRect(0,166,W,H-166);x.fillStyle="#8b6f4b";x.fillRect(0,166,W,5)},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,U=this.U,CX=this.CX,v=an&&!an.ok?c.v*(1-yum((D.el-36)/40)):c.v;
    // dinolar: boyları eşit ayaklara bölünmüş
    /* parça genişliği gerçek santimetreyle orantılı */const top=f.par.reduce((s,p)=>s+p.n*(p.b||f.cev)+(p.bas||0),0),ol=Math.min(4,344/top),x0=190-top*ol/2;let X=x0;f.par.forEach((p,i)=>{const bw=(p.b||f.cev)*ol,w=p.n*bw,bg=(p.bas||0)*ol,zp=ok?Math.abs(Math.sin(D.okt/8+i))*5*a:an?0:sek(S,i,4)*a;this.boyDino(x,p.im,X,X+w+bg,131,zp,S.t/20*a+i,bg);
      for(let k=0;k<p.n;k++){const px=X+k*bw;x.fillStyle=k%2?p.c[0]:p.c[1];x.fillRect(px,134,bw,24);x.strokeStyle="#4a3b2a";x.lineWidth=1.8;x.strokeRect(px,134,bw,24);izCiz(x,px+bw/2,146-(an?0:Math.max(0,Math.sin(S.t/12+k))*2*a),Math.min(17,bw*.75),-Math.PI/2,{dol:"rgba(60,40,20,.75)"})}
      X+=w;if(p.bas){x.fillStyle="#fff3bf";x.fillRect(X,134,bg,24);x.strokeStyle="#4a3b2a";x.lineWidth=1.8;x.strokeRect(X,134,bg,24);yaz(x,"boyun",X+bg/2,147,17.3,"#7a2e00","900")}});
    // ölçü etiketi
    const L=f.par.map(p=>p.b!=null?"bir "+p.ad+" "+p.b+" cm":null).filter(Boolean),t=(f.topY?"boyu "+f.topY+" cm,  boynu "+f.par[0].bas+" cm":"")+(f.topY&&L.length?",  ":"")+L.join(",  ");hap(x,t,f.topY?150:190,18,18,"#5b3fd6","#fff");
    // şerit metre
    x.save();x.beginPath();x.rect(0,186,380,74);x.clip();x.fillStyle="rgba(50,35,10,.3)";x.fillRect(0,206,380,50);x.fillStyle="#ffd84d";x.fillRect(CX-v*U,202,205*U,50);x.strokeStyle="#a87400";x.lineWidth=2;x.strokeRect(CX-v*U,202,205*U,50);
    for(let n=Math.max(0,Math.floor(v-22));n<=Math.min(203,v+23);n++){const px=CX+(n-v)*U,on=n%10===0,bs=n%5===0;x.fillStyle="#3b2a14";x.fillRect(px-(on?1.4:.8),202,on?2.8:1.6,on?24:bs?18:11);if(on&&px>20&&px<360)yaz(x,n,px+(n===0?11:0),239,19,"#3b2a14","900")}x.restore();
    if(CX-v*U>8){x.save();x.fillStyle="#c23b2f";x.beginPath();x.roundRect(CX-v*U-34,194,36,64,9);x.fill();x.strokeStyle="#7a1f17";x.lineWidth=2;x.stroke();x.restore()}
    x.save();x.fillStyle=ok?"#1f7a55":"#e5281e";const yy=184+Math.sin(S.t/10)*2*a;x.beginPath();x.moveTo(CX-11,yy-12);x.lineTo(CX+11,yy-12);x.lineTo(CX,yy+8);x.closePath();x.fill();x.fillRect(CX-1.4,202,2.8,26);x.restore();
    if(!c.v&&!an){const u=(S.t%110)/110;spr(x,"e_1f446",286-u*70,262,24,{al:1-u*.6})}
    if(!ok){dgm(x,this.eksi,"−");dgm(x,this.arti,"+");if(!an)hap(x,"santimetre",190,288,17.5,"#7a4a22","#fff")}else{ucus(x,"hr_star",346,300,D.okt,3,22);ozet(x,f.ansTxt,190,288,19)}},
  uret(r){const R=[["#f6c78f","#eab26d"],["#a9d3f5","#83bdeb"],["#d3b3ea","#bd93dc"]];for(let d=0;d<2000;d++){const n1=ri(r,6,8),b1=ri(r,6,9),n2=ri(r,3,4),b2=sec(r,[7,8,9,12]),b3=sec(r,[12,13,14,15]),n3=ri(r,5,7),n4=ri(r,4,6),b4=ri(r,13,18),bas=ri(r,14,26),t4=n4*b4+bas;const c1=n1*b1,c2=c1+n2*b2,c3=n3*b3;if(b1===b2||n2*b2>c1*.8||c1%10===0||c2%10===0||c3%10===0||c3<=c1||c2===c3||t4>130||n4*b4>99||bas*Math.min(4,344/t4)<62||bas>n4*b4*.6)continue;
      const T=(par,cev,o)=>TUR(Object.assign({par:par.map((p,i)=>Object.assign({c:R[i],ad:"ayak"},p)),cev,t:"Çarpma ve uzunluk",a:"boy-"+cev},o));
      return[T([{n:n1,b:b1,im:"dino_o"}],c1,{q:"Dinonun boyu eşit ayaklarla ölçüldü. Kaç santimetre eder? Şerit metreyi o sayıya çek.",hint:"Mor levhada bir ayağın boyu yazıyor. Kaç ayak dizilmiş?",ansTxt:n1+" × "+b1+" = "+c1+" cm",bul:"Dinonun boyunu ölçtün!"}),
        T([{n:n1,b:b1,im:"dino_o"},{n:n2,b:b2,im:"dino_b",ad:"adım"}],c2,{q:"Yavrusu önüne geçti, onun adımları başka boyda. İkisi birlikte kaç santimetre?",hint:"Turuncu ayak ile mavi adım aynı boyda değil. Her dinoyu ayrı düşün.",ansTxt:n1+" × "+b1+" + "+n2+" × "+b2+" = "+c2+" cm",bul:"İkisini birlikte ölçtün!"}),
        T([{n:n3,b:b3,im:"dino_p"}],c3,{q:"Baba dinonun ayakları daha uzun. Boyunu bul, metreyi o sayıya çek.",hint:"Bir ayağı onluk ve birliğe ayır. İkisini de ayak sayısıyla çarp.",ansTxt:n3+" × "+b3+" = "+c3+" cm",bul:"Koca babayı da ölçtün!"}),
        T([{n:n4,im:"dino_p",bas:bas}],b4,{topY:t4,ek4:bas,q:"Dino "+t4+", boynu "+bas+" santimetre. Kalanı eşit ayaklar. Bir ayak kaç santimetre? Metreyi o sayıya çek.",hint:"Boyun ayakla ölçülmedi. Ayaklara kaç santimetre kalıyor?",ansTxt:t4+" − "+bas+" = "+(t4-bas)+",  "+(t4-bas)+" ÷ "+n4+" = "+b4,bul:"Bir ayağın boyunu da buldun!"})]}throw new Error("boy yok")},
  denet:f=>f.cev>1000||f.cev<1||f.topY&&(f.topY-f.ek4)/f.par[0].n!==f.cev?"boy":null});
// =====================================================================================
// 3. sınıf 26 Şubat · FOSİL DEDEKTİFİ (fosilhata), MAT.3.2.6: Okti problemi iki adımda çözmüş ama sonuç yanlış. Çocuk olayı sahnede görür, yanlış adımı bulur,
// işlem işaretini ya da sonucu düzeltir. İlk adım değişince ikinci adım da yeniden hesaplanmalıdır. Yanlışta mühür tutmaz, hangi adım olduğu söylenmez.
// =====================================================================================
const FH=(p,o,q)=>o==="+"?p+q:o==="−"?p-q:o==="×"?p*q:q&&p%q===0?p/q:null;
yap("fosilhata",{sinif:3,gorev:"Çözümdeki yanlış adımı bul, düzelt",ad:["Fosil Dedektifi","🕵️"],serit:["#c7b299","#9c8466"],bekle:"Dedektif defteri inceliyor…",
  ek:{sat:i=>({x:6,y:112+i*58,w:368,h:54}),isr:i=>({x:112,y:117+i*58,w:48,h:44}),son:i=>({x:282,y:117+i*58,w:84,h:44}),dg:[{x:92,y:234,w:46,h:46,d:-10},{x:182,y:234,w:46,h:46,d:10},{x:240,y:234,w:46,h:46,d:-1},{x:328,y:234,w:46,h:46,d:1}]},
  bos:f=>({o:f.ad.map(z=>z.yo),v:f.ad.map(z=>z.yv),sec:null,m:""}),
  hazir:(f,c)=>f.ad.every((z,i)=>c.o[i]===z.yo&&c.v[i]===z.yv)?"Önce yanlış adımı bul, düzelt.":null,
  bak(f,c){const ok=f.ad.every((z,i)=>c.o[i]===z.o&&c.v[i]===z.v);return{ok,sure:ok?80:92,yan:"Hesap tutmadı. Olaya bir daha bak."}},
  down(p,S,f,c){for(let i=0;i<2;i++)if(hit(p,this.isr(i),2)){const L=["+","−","×","÷"];c.o[i]=L[(L.indexOf(c.o[i])+1)%4];c.sec=i;ses("pop");return}else if(hit(p,this.sat(i))){c.sec=i;ses("pop");return}
    if(c.sec==null)return;for(const b of this.dg)if(hit(p,b,2)){const v=c.v[c.sec],n=Math.abs(b.d)===1?v-v%10+((v%10)+b.d+10)%10:v+b.d;if(n>=0&&n<200){c.v[c.sec]=n;ses("pop")}else soyle(S,b.d>0?"Sayı 200'e ulaşamaz.":"Bu sayıdan 10 çıkmaz.");return}},
  yon:(f,c)=>c.sec==null?"İşarete ya da sonuca dokun, düzelt.":"İşaret ve sonuç, ikisi de doğru mu?",
  zemin(x,W,H){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#e4dccb");g.addColorStop(1,"#c9bda3");x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle="#8a5a2b";x.fillRect(0,96,W,8);x.fillStyle="#b87c42";x.fillRect(0,94,W,5);x.fillStyle="#a8743a";x.fillRect(0,226,W,H-226)},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this;
    // olay: resimli şerit
    const O=f.olay;O.forEach((o,i)=>{const w=364/O.length,X=8+i*w;if(i){x.save();x.strokeStyle="#7a4a22";x.lineWidth=4;x.lineCap="round";x.beginPath();x.moveTo(X-9,50);x.lineTo(X+3,50);x.moveTo(X-2,44);x.lineTo(X+4,50);x.lineTo(X-2,56);x.stroke();x.restore()}
      const n=o.n||1,sut=n>4?Math.ceil(n/2):n,bw=w-22,s=Math.min(n>4?(O.length>2?28:33):44,(bw-14)/sut);for(let k=0;k<n;k++){const r=k<sut?0:1;spr(x,o.im,X+12+bw/2+((k%sut)-((r?n-sut:sut)-1)/2)*s,(n>4?22+r*30:36)+Math.sin(S.t/13+k*1.1+i)*2.4*a,s-3,{renk:o.renk})}yaz(x,o.y,X+w/2+1,82,17.5,"#3b2a14","900")});
    // defter satırları
    f.ad.forEach((z,i)=>{const b=T.sat(i),se=c.sec===i&&!an,yan=ok||(an&&an.ok&&D.el>i*26+14),sal=an&&!an.ok?Math.sin(S.t/3)*2*a:0;x.save();x.translate(sal,0);kart(x,b,"",12,{bg:yan?"#e6fcee":"#fffdf4",line:se?"#7c5cff":yan?"#1f7a55":"#c9b48a",lw:se?3.6:2.2});yaz(x,i+1+".",b.x+17,b.y+28,18,"#8a5526","900");
      const p=i?c.v[0]:z.p;yaz(x,p,b.x+68,b.y+28,26,"#22314d","900");kutuCiz(x,T.isr(i),c.o[i],28,{bg:"#fffaf0",line:"#7c5cff"});yaz(x,z.q,b.x+188,b.y+28,26,"#22314d","900");yaz(x,"=",b.x+244,b.y+27,26,"#22314d","900");kutuCiz(x,T.son(i),c.v[i],26,{bg:se?"#efe9ff":"#fffaf0",line:"#7c5cff"});x.restore()});
    dn(x,"dino_b",40,316,62,{sag:true,zip:ok?Math.abs(Math.sin(D.okt/8))*9*a:an?0:sek(S,0,9)*a});spr(x,"e_1f50e",70+Math.sin(S.t/17)*4*a,297+Math.cos(S.t/17)*4*a,34);
    if(D.yan)yazK(x,"?",36,244+Math.sin(S.t/9)*3,24,"#d9480f","#fff",5);
    if(ok){ucus(x,"hr_star",338,314,D.okt,3,20);ozet(x,f.ansTxt,226,262,18)}
    else if(c.sec!=null&&!an){const v=c.v[c.sec];T.dg.forEach(b=>dgm(x,b,b.d>0?"+":"−"));yaz(x,Math.floor(v/10),160,257,26,"#fff","900");yaz(x,v%10,307,257,28,"#fff","900");yaz(x,"onlar",160,299,17.5,"#fff7e0","900");yaz(x,"birler",307,299,17.5,"#fff7e0","900")}
    else if(!an)hap(x,"Okti'nin çözümünde hata var",226,258,17.5,"#7a4a22","#fff")},
  uret(r){for(let d=0;d<6000;d++){const n1=ri(r,5,8),f1=ri(r,6,9),i1=ri(r,12,19),n2=ri(r,3,5),k2=ri(r,13,18),g2=ri(r,4,8),n3=ri(r,4,7),k3=ri(r,8,9),e3=ri(r,13,19),n4=ri(r,3,6),t4=n4*ri(r,12,16),a4=ri(r,4,7);const c1=n1*f1,t2=n2*k2,c3=n3*k3;if(n1===f1||i1>=c1-9||t2>90||k2-g2<5||n3===n1||t4>96||t4===t2||n4===n2)continue;
      const Y=v=>v+sec(r,[-10,10,-2,2,-1]);const y1=Y(c1-i1),y2=Y(k2);if(y1<5||y2<=g2||y2<8)continue;
      const T=(olay,ad,o)=>{ad.forEach((z,i)=>{z.v=FH(i?ad[0].v:z.p,z.o,z.q)});return TUR(Object.assign({olay,ad,t:"İki işlemli problemde hata bulma",a:"dedektif-"+ad.map(z=>z.v).join("."),ansTxt:ad[0].p+" "+ad[0].o+" "+ad[0].q+" = "+ad[0].v+",  "+ad[0].v+" "+ad[1].o+" "+ad[1].q+" = "+ad[1].v},o))};
      const A=[T([{im:"hr_sauropod",n:n1,y:"tanesi "+f1+" TL"},{im:"e_1f3f7",y:i1+" TL indirim"}],[{p:n1,o:"×",q:f1,yo:"×",yv:c1},{o:"−",q:i1,yo:"−",yv:y1}],{q:"Dino maketleri alındı, indirim yapıldı. Okti'nin çözümünde bir adım yanlış, bul ve düzelt.",hint:"Önce maketlerin tutarını denetle. Sonra indirimi kendin çıkar.",bul:"Hesap artık doğru!"}),
        T([{im:"bone",n:1,y:t2+" kemik"},{im:"e_1f3db",n:n2,y:n2+" müzeye eşit"},{im:"hr_bucket",y:g2+" temizlikte"}],[{p:t2,o:"÷",q:n2,yo:"÷",yv:y2},{o:"−",q:g2,yo:"−",yv:y2-g2}],{q:"Kemikler müzelere eşit dağıtıldı. Her müze birkaçını temizliğe verdi. Bir müzede kaç kaldı? Yanlışı düzelt.",hint:"İlk adım yanlışsa ikinci adım da değişir. İkisini de yeniden hesapla.",bul:"İki adımı da düzelttin!"}),
        T([{im:"hr_package",n:n3,y:"kutuda "+k3},{im:"hr_basket",y:e3+" fosil daha"}],[{p:n3,o:"×",q:k3,yo:"×",yv:c3},{o:"+",q:e3,yo:"−",yv:c3-e3}],{q:"Dolu kutulara bir sepet fosil daha eklendi. Hepsi kaç fosil? Okti'nin yanlışını düzelt.",hint:"Sepetteki fosiller gidiyor mu, geliyor mu? İşareti ona göre denetle.",bul:"İşareti de yakaladın!"}),
        T([{im:"hr_egg",n:1,y:t4+" yumurta"},{im:"hr_nest_with_eggs",n:n4,y:n4+" yuvaya"},{im:"hr_egg",n:a4,y:"yuvaya "+a4+" daha"}],[{p:t4,o:"÷",q:n4,yo:"−",yv:t4-n4},{o:"+",q:a4,yo:"+",yv:t4-n4+a4}],{q:"Yumurtalar yuvalara eşit paylaştırıldı, sonra her yuvaya biraz daha kondu. Bir yuvada kaç oldu? Çözümü düzelt.",hint:"Eşit paylaştırma hangi işlemle yapılır? İlk adım düzelince ikinciyi yeniden hesapla.",bul:"En zor dosya da kapandı!"})];
      if(A.some(f=>f.ad.some(z=>z.v==null||z.v>199||z.yv<0||z.yv>199)))continue;return A}throw new Error("dedektif yok")},
  denet:f=>f.ad.every(z=>z.o===z.yo&&z.v===z.yv)?"hata yok":f.ad.some((z,i)=>FH(i?f.ad[0].v:z.p,z.o,z.q)!==z.v)?"işlem":null});
// =====================================================================================
// 3. sınıf 27 Şubat · KISA YOL PATİKASI (tsub3kisa), MAT.3.2.3: patika haritası ortadan katlanır. Her katlama yarıya indirir, her açma iki katına çıkarır:
// 4 ile çarpma = iki kez 2 katı, 4'e bölme = iki kez yarısı (MEB 3. sınıf 2. kitap s. 34–35). Haritadaki adım sayısı gerçektir, ara sayılar yazmaz.
// f.har: [{n: açık hâldeki adım, k: baştaki katlama}]; f.tip: "ac" | "katla"; f.kk: katla turunda gereken katlama; f.cep: cebin aldığı adım
// =====================================================================================
yap("tsub3kisa",{sinif:3,gorev:"Haritayı katla ya da aç, adımları bul",ad:["Kısa Yol Patikası","🗺️"],serit:["#a8d070","#7fb552"],bekle:"Dino haritaya bakıyor…",
  ek:{Y:58,HH:58,ol:f=>344/f.har.reduce((s,h)=>s+h.n,0),hx(f,i){let X=18;for(let j=0;j<i;j++)X+=f.har[j].n*this.ol(f);return X},
    kt(f,i){return{x:this.hx(f,i),y:this.Y-6,w:f.har[i].n*this.ol(f),h:this.HH+18}},dg(i,u){return{x:74+i*62,y:u?184:276,w:56,h:40}},
    cev(S,f,c,i){const h=f.har[i],e=c.k[i];c.k[i]=f.tip==="ac"?(e>0?e-1:h.k):(e<3?e+1:0);S.kat={i,e,t:S.t};tin(c.k[i]<e?520:360,.09)}},
  bos:f=>({k:f.har.map(h=>h.k),d:[0,0,0]}),
  basla(f,S){S.kat=null},
  hazir:(f,c)=>f.tip==="katla"&&!c.k[0]?"Önce haritaya dokun, katla.":f.cep==null&&f.tip==="katla"&&c.k[0]!==f.kk?"Harita iki kez katlı olmalı.":c.d.some(v=>v)?null:"Oklarla adım sayısını yaz.",
  bak(f,c){const v=c.d[0]*100+c.d[1]*10+c.d[2],ok=v===f.cev&&(f.tip==="ac"||c.k[0]===f.kk);return{ok,sure:ok?70:92,yan:"Dino yolu bulamadı. Bir daha hesapla."}},
  down(p,S,f,c){for(let i=0;i<3;i++)for(const u of[1,0])if(hit(p,this.dg(i,u),2)){c.d[i]=(c.d[i]+(u?1:9))%10;ses("pop");return}for(let i=0;i<f.har.length;i++)if(hit(p,this.kt(f,i),0)){this.cev(S,f,c,i);return}},
  yon:(f,c)=>f.tip==="ac"?(c.k.some((k,i)=>k===f.har[i].k)?"Haritaya dokun, bir kat açılsın.":"Bütün patika kaç adım? Oklarla yaz."):!c.k[0]?"Haritaya dokun, ortadan katlansın.":f.cep&&c.k[0]<3?"Cebe sığdı mı? Görünen adımları yaz.":"Üstte kaç adım görünüyor? Oklarla yaz.",
  zemin(x,W,H){manzara(x,W,H,{ufuk:40,gok:["#a5d8f0","#eef8ea"],tepe:["#b4d595","#98c676"],tb:16,yer:["#a5cf72","#83b956"],leke:"rgba(60,100,40,.2)"});x.fillStyle="#7a4a22";x.beginPath();x.roundRect(8,46,364,86,10);x.fill();x.fillStyle="#a8743a";x.beginPath();x.roundRect(11,48,358,80,8);x.fill()},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this,ol=T.ol(f),Y=T.Y,HH=T.HH;bulutlar(x,S,a,14,2);
    const acil=ok?yum(D.okt/26):0;
    f.har.forEach((h,i)=>{const cb=f.cep&&ok?yum((D.okt-10)/30):0,cw=(f.cep||0)*ol,X=T.hx(f,i)+cb*(372-cw/2-f.har[i].n/Math.pow(2,c.k[i])*ol/2-18),K=S.kat&&S.kat.i===i&&!an&&S.t-S.kat.t<22?S.kat:null,u=K?yum((S.t-K.t)/22):1;const hed=ok&&f.tip==="ac"?0:c.k[i];
      const az=K?Math.min(K.e,c.k[i]):ok&&f.tip==="ac"&&acil<1?Math.min(c.k[i],1)*0:hed,cok=K?Math.max(K.e,c.k[i]):hed,n=h.n/Math.pow(2,cok),kat=Math.pow(2,cok),sal=(an&&!an.ok?Math.sin(S.t/2.4)*2.4:Math.sin(S.t/16+i)*1.6)*a+cb*64;
      const yuz=(x0,m,sy)=>{const w=m*ol;x.save();x.translate(x0,Y+sal);if(sy!=null){x.scale(sy,1)}const g=x.createLinearGradient(0,0,0,HH);g.addColorStop(0,"#fff3cf");g.addColorStop(1,"#ecd49a");x.fillStyle=sy<0?"#e3c98c":g;x.fillRect(0,0,w,HH);x.strokeStyle="#8a5526";x.lineWidth=2;x.strokeRect(0,0,w,HH);if(!(sy<0)){x.fillStyle="#cdb483";x.fillRect(1,HH/2-11,w-2,22);for(let k=0;k<m;k++){x.fillStyle=k%2?"#7a5a2e":"#9b7640";x.beginPath();x.ellipse((k+.5)*ol,HH/2+(k%2?5:-5),Math.max(1.1,ol*.42),4.4,0,0,PI2);x.fill()}}x.restore()};
      for(let q=Math.min(kat,8)-1;q>0;q--){x.fillStyle=q%2?"#d9bd80":"#f3dfae";x.strokeStyle="#8a5526";x.lineWidth=1.2;x.fillRect(X+q*1.4,Y+sal+q*2,n*ol,HH);x.strokeRect(X+q*1.4,Y+sal+q*2,n*ol,HH)}
      yuz(X,n);
      if(K&&cok-az===1){const w=n*ol,ka=c.k[i]>K.e?u:1-u,cs=Math.cos(ka*Math.PI);yuz(X+w,n,cs||.01)}
      /* katlama çizgileri: açık haritada görünür */
      const ac=h.k-cok;if(cok<3&&!K&&(f.tip==="ac"?ac>0:cok>=0)){x.save();x.strokeStyle="rgba(138,85,38,.55)";x.lineWidth=1.6;x.setLineDash([4,4]);const p=f.tip==="ac"?Math.pow(2,ac):2;for(let q=1;q<p;q++){const px=X+n*ol*q/p;x.beginPath();x.moveTo(px,Y+sal+2);x.lineTo(px,Y+sal+HH-2);x.stroke()}x.restore()}
      if(!an&&!K&&c.k[i]===h.k&&(!i||c.k[0]!==f.har[0].k)){const u2=(S.t%100)/100;spr(x,"e_1f446",X+n*ol/2,Y+HH+20-Math.sin(u2*Math.PI)*7*a,26)}});
    /* levha */
    f.lev.forEach((t,i)=>hap(x,t,f.lev.length>1?[97,284][i]:190,22,17.5,"#5b3fd6","#fff"));
    /* sayı çarkları */
    for(let i=0;i<3;i++){const b={x:74+i*62,y:228,w:56,h:44};const bos0=c.d.slice(0,i+1).every(v=>!v)&&(i<2||ok);kart(x,b,bos0&&ok?"":c.d[i],30,{col:bos0?"#b9b2a2":"#22314d",bg:ok?"#d3f9d8":"#fffdf4",line:ok?"#1f7a55":"#8a5526",lw:3});if(!ok){dgm(x,T.dg(i,1),"▲",{fs:20});dgm(x,T.dg(i,0),"▼",{fs:20})}}
    yaz(x,"adım",288,251,20,"#3b2a14","900");
    /* cep: gerçek ölçekte */
    if(f.cep){const w=f.cep*ol,X=372-w,YC=150;x.save();x.fillStyle="#2f6f8f";x.strokeStyle="#174257";x.lineWidth=2.4;x.beginPath();x.roundRect(X-3,YC,w+6,64,[4,4,14,14]);x.fill();x.stroke();x.setLineDash([4,4]);x.strokeStyle="#bfe3f2";x.lineWidth=1.6;x.beginPath();x.roundRect(X+1,YC+5,w-2,53,[2,2,11,11]);x.stroke();x.restore();yaz(x,"cep",X+w/2,YC+32,17.5,"#fff","900")}
    let px=38,py=312;if(ok){const v=yum((D.okt-24)/90);px=ara(38,f.tip==="ac"?330:38,v);py=f.tip==="ac"?ara(312,176,yum((D.okt-6)/20)):312}
    dn(x,"dino_o",px,py,ok&&f.tip==="ac"?46:62,{sag:true,golge:!ok,yur:ok?S.t/4:null,zip:ok?Math.abs(Math.sin(D.okt/8))*6*a:an?0:sek(S,0,8)*a});
    if(D.yan)yazK(x,"?",38,238+Math.sin(S.t/9)*3,26,"#d9480f","#fff",5);
    if(ok){ucus(x,"hr_star",336,306,D.okt,3,22);ozet(x,f.oz,190,296,18)}},
  uret(r){for(let d=0;d<4000;d++){const a1=ri(r,13,24),b2=ri(r,12,24)*4,N3=ri(r,7,12)*8,k3=sec(r,[2,2,3]),y3=N3/Math.pow(2,k3),cep=y3+ri(r,1,3),a4=ri(r,13,19),b4=ri(r,17,29),t4=4*a4+2*b4;
      if(a1===20||b2/4===20||b2===4*a1||y3<8||y3*2<=cep+2||N3===b2||a4===a1||b4===2*a4||t4>130||t4===4*a1)continue;
      const T=(har,o)=>TUR(Object.assign({har,t:"Zihinden kısa yoldan çarpma ve bölme",a:"harita-"+o.cev},o,{ansTxt:o.ansTxt.replace(/ /g,"\u00A0").replace(/,\u00A0+/g,", ")})),zn=(n,k)=>{const L=[];for(let i=0;i<k;i++){L.push(n+" ÷ 2 = "+n/2);n/=2}return L.join(",  ")};
      return[T([{n:4*a1,k:2}],{tip:"ac",cev:4*a1,lev:["iki kez katlı, üstte "+a1+" adım"],oz:a1+" × 4 = "+4*a1,q:"Patika haritası iki kez ortadan katlanmış. Üstte "+a1+" adım görünüyor. Bütün patika kaç adım?",hint:"Harita bir kat açılınca görünen adımlar nasıl değişir? Bir kat daha açılınca?",ansTxt:a1+" × 2 = "+2*a1+",  "+2*a1+" × 2 = "+4*a1,bul:"Bütün patikayı buldun!"}),
        T([{n:b2,k:0}],{tip:"katla",kk:2,cev:b2/4,lev:["bütün patika "+b2+" adım"],oz:b2+" ÷ 4 = "+b2/4,q:"Yeni harita açık duruyor. Onu iki kez ortadan katla. Üstte kaç adım görünür?",hint:"Bir katlamadan sonra üstte kaç adım kalır? Önce onu bul.",ansTxt:zn(b2,2),bul:"Katlı harita hazır!"}),
        T([{n:N3,k:0}],{tip:"katla",kk:k3,cep,cev:y3,lev:["patika "+N3+" adım","cep "+cep+" adımlık"],oz:N3+" ÷ "+Math.pow(2,k3)+" = "+y3,q:"Harita dinonun cebine sığsın. En az katlamayla sığdır, üstte kaç adım kaldığını yaz.",hint:"Her katlamadan sonra kalan adımı cebin sayısıyla karşılaştır.",ansTxt:zn(N3,k3),bul:"Harita cebe girdi!"}),
        T([{n:4*a4,k:2},{n:2*b4,k:1}],{tip:"ac",cev:t4,lev:["2 kez katlı, "+a4+" adım","1 kez katlı, "+b4+" adım"],oz:4*a4+" + "+2*b4+" = "+t4,q:"İki harita uç uca eklenecek. Levhalarda üstte görünen adımlar yazıyor. Bütün patika kaç adım?",hint:"Her harita açılınca kaç adım olur? Önce ikisini ayrı ayrı bul.",ansTxt:a4+" × 4 = "+4*a4+",  \u200B"+b4+" × 2 = "+2*b4+",  \u200B"+4*a4+" + "+2*b4+" = "+t4,bul:"İki harita tek patika oldu!"})]}throw new Error("harita yok")},
  denet:f=>f.cev<5||f.cev>1000||f.har.some(h=>h.n%4&&h.k===2)||f.tip==="katla"&&f.har[0].n/Math.pow(2,f.kk)!==f.cev||f.tip==="ac"&&f.har.reduce((s,h)=>s+h.n,0)!==f.cev?"harita":f.cep&&(f.cev>f.cep||f.cev*2<=f.cep)?"cep":null});
// =====================================================================================
// 3. sınıf 28 Şubat · FOSİL HAFIZASI (fosilhaf), MAT.3.2.3, 3.2.4: 10 ve 100 ile çarpma, 10 ile bölme, 4 ile çarpma (iki kez 2). 5 ve 25 ile kısa yol yok (4. sınıf).
// Taşların altındaki sonuçlar kısa süre görünür, sonra taşlar kapanır. Çocuk kartları hesaplayıp hatırladığı taşın üstüne koyar; istediği kadar yeniden bakabilir.
// Yanlışta kartlar tepsiye döner, taşlar kapalı kalır; hangisinin yanlış olduğu söylenmez.
// =====================================================================================
yap("fosilhaf",{sinif:3,gorev:"Sonuçları aklında tut, kartları eşle",ad:["Fosil Hafızası","🧠"],serit:["#d9c08a","#b99658"],bekle:"Taşlar açılıyor…",
  basla(f,S){S.bak_=S.t},
  ek:{ts(f,i){return{x:14+(i%3)*119,y:44+Math.floor(i/3)*98,w:114,h:90}},kt(f,i){const n=f.kart.length,w=n>3?90:112;return{x:190+(i-(n-1)/2)*(w+3)-w/2,y:252,w,h:54}},goz:{x:300,y:2,w:74,h:36},acik:S=>S.t-S.bak_<270},
  bos:f=>({y:f.kart.map(()=>null),sec:null}),
  hazir(f,c,S){return c.y.includes(null)?"Önce bütün kartları taşlara koy.":null},
  bak(f,c,S){const ok=c.y.every((t,i)=>f.tas[t]===f.kart[i].v);S.bak_=-999;return{ok,sure:ok?70:92,yan:"Kartlar tutmadı, tepsiye döndü."}},
  down(p,S,f,c){if(hit(p,this.goz,4)){S.bak_=S.t;ses("pop");return}for(let i=0;i<f.kart.length;i++)if(c.y[i]==null&&hit(p,this.kt(f,i),3)){c.sec=c.sec===i?null:i;ses("pop");return}
    for(let i=0;i<6;i++)if(hit(p,this.ts(f,i),2)){const j=c.y.indexOf(i);if(j>=0){c.y[j]=null;c.sec=j;ses("pop");return}if(c.sec!=null){c.y[c.sec]=i;c.sec=null;S.bak_=Math.min(S.bak_,S.t-270);ses("pop")}else soyle(S,"Önce alttan bir kart seç.");return}},
  yon(f,c,S){return this.acik(S)?"Sayılara iyi bak, birazdan kapanacak!":c.sec!=null?"Sonucu hangi taşın altındaydı?":"Kartı seç, taşını hatırla. Unuttuysan Bak."},
  zemin(x,W,H){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#ead9b0");g.addColorStop(1,"#cbae73");x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle="rgba(140,100,45,.22)";for(let i=0;i<50;i++){x.beginPath();x.ellipse((i*97+31)%W,(i*61)%H,2.6,1.6,0,0,PI2);x.fill()}},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this,ac=ok||(!an&&T.acik(S)),e=S.t-S.bak_;
    const u=ok?yum(D.okt/20):!an&&e<270?Math.min(yum(e/16),yum((270-e)/20)):0;
    for(let i=0;i<6;i++){const b=T.ts(f,i),m={x:b.x+b.w/2,y:b.y+61},j=c.y.indexOf(i);x.fillStyle="#8a6534";x.beginPath();x.ellipse(m.x,m.y,50,27,0,0,PI2);x.fill();x.fillStyle="#6b4a22";x.beginPath();x.ellipse(m.x,m.y,44,22,0,0,PI2);x.fill();if(u>.05){x.save();x.globalAlpha=u;yazK(x,f.tas[i],m.x,m.y+1,27,"#fff","#4a2f10",6);x.restore()}
      /* taş kapak: kapalıyken çukuru örter, açılınca yukarı çekilip yassılır; ne kendi sayısını ne alttaki sırayı örter */
      const sl=an&&!an.ok?Math.sin(S.t/2+i)*1.6*a:!ac&&!an?Math.sin(S.t/14+i*1.4)*1.5*a:0,kb={x:b.x+5+sl,y:ara(b.y+24,b.y-2,u),w:b.w-10,h:ara(62,34,u)},km=orta(kb);tasBlok(x,kb,{r:ara(22,14,u),c:["#d9d2c4","#a39a88"],line:"#6b6353",lw:2.6});if(j<0)izCiz(x,km.x,km.y,ara(32,20,u),-Math.PI/2,{dol:"rgba(90,80,60,.45)"});
      if(j>=0){const kk=T.kt(f,j),don=an&&!an.ok?yum((D.el-44)/30):0,w=ara(96,88,don),h=ara(42,30,u),q={x:ara(km.x-w/2,kk.x+kk.w/2-w/2,don),y:ara(km.y-h/2,kk.y+6,don),w,h};kart(x,q,f.kart[j].y,f.kart[j].y.length>7?18.5:20,{bg:ok?"#d3f9d8":"#fff7d6",line:ok?"#1f7a55":"#7c5cff",lw:3})}}
    f.kart.forEach((k,i)=>{if(c.y[i]!=null)return;const b=T.kt(f,i),se=c.sec===i;kart(x,{x:b.x,y:b.y-(an?0:sek(S,i,4)*a)-(se?5:0),w:b.w,h:b.h},k.y,k.y.length>7?18.5:21,{bg:"#fffdf4",line:se?"#7c5cff":"#a8743a",lw:3});if(se&&!an)secHalka(x,S,b)});
    dn(x,"dino_g",40,40,36,{sag:true,golge:false,zip:ok?Math.abs(Math.sin(D.okt/8))*3*a:sek(S,0,3)*a});if(!ok){kutuCiz(x,T.goz,"",18,{bg:"#fffaf0",line:"#7c5cff"});spr(x,"e_1f441",T.goz.x+20,T.goz.y+18,26);yaz(x,"Bak",T.goz.x+50,T.goz.y+19,18,"#5b3fd6","900");if(ac&&!an){x.save();x.fillStyle="rgba(124,92,255,.25)";x.beginPath();x.roundRect(76,14,210,12,6);x.fill();x.fillStyle="#7c5cff";x.beginPath();x.roundRect(76,14,Math.max(6,210*(1-e/270)),12,6);x.fill();x.restore()}}
    if(ok)ucus(x,"hr_star",190,306,D.okt,4,22)},
  uret(r){const K={on:()=>{const n=ri(r,12,49);return{y:n+" × 10",v:n*10,yk:[n*100,n+10]}},yuz:()=>{const n=ri(r,3,9);return{y:n+" × 100",v:n*100,yk:[n*10,n*100+n]}},bol:()=>{const n=ri(r,3,9);return{y:n*10+" ÷ 10",v:n,yk:[n*10-10,n+10]}},dort:()=>{const n=ri(r,12,24);return{y:n+" × 4",v:n*4,yk:[n*2,n*4+10]}},yir:()=>{const n=ri(r,4,9);return{y:n+" × 40",v:n*40,yk:[n*4,n*20]}}};
    const tur=tip=>{for(let q=0;q<400;q++){const L=tip.map(t=>K[t]());if(new Set(L.map(z=>z.v)).size<L.length||L.some(z=>z.v>1000||z.v%10===0&&/× 4$/.test(z.y)))continue;const T=L.map(z=>z.v),Y=karis(r,L.flatMap(z=>z.yk));for(const v of Y)if(T.length<6&&!T.includes(v)&&v<=1000&&v>0)T.push(v);if(T.length<6)continue;return{kart:L.map(z=>({y:z.y,v:z.v})),tas:karis(r,T)}}return null};
    const F=[tur(["on","on","yuz"]),tur(["on","bol","yuz"]),tur(["dort","dort","bol","on"]),tur(["dort","yir","bol","yir"])];if(F.some(f=>!f))throw new Error("hafıza yok");
    const M=[["Taşların altındaki sayılara bak, taşlar kapanacak. Kartları sonucunun olduğu taşa koy.","10 ile çarpınca sayı on kat büyür. 100 ile çarpınca yüz kat.","Aklında iyi tuttun!"],["Yeni taşlar geldi, aralarında bölme de var. Kartları doğru taşlara koy.","10'a bölmek, kaç tane onluk olduğunu bulmaktır.","Bölmeyi de hatırladın!"],["Şimdi dört kart var. 4 ile çarpma için kısa yolu kullan, taşını hatırla.","4 ile çarpmak yerine hangi kolay çarpmayı iki kez yaparsın?","Dört kart da yerinde!"],["Son taşlar en zoru: 40 ile çarpma da var. Kartları sonuçlarının üstüne koy.","40'ta kaç onluk var? Önce o sayıyla çarpmayı dene.","Hafızan kaya gibi!"]];
    return F.map((f,t)=>TUR(Object.assign(f,{q:M[t][0],hint:M[t][1],bul:M[t][2],t:"10 ve 100 ile çarpma, kısa yollar",a:"hafiza-"+f.kart.map(k=>k.v).join("."),ansTxt:f.kart.map(k=>(k.y+" = "+k.v).replace(/ /g,"\u00A0")).join(",  ")})))},
  denet:f=>f.tas.some(v=>v>1000||v<1)||new Set(f.tas).size<6||f.kart.some(k=>!f.tas.includes(k.v))?"taş":null});
// =====================================================================================
// 4. sınıf 2 Şubat · KESİR DOĞRUSU (dogru), M.4.1.6.1: kesirli bayraklar sayı doğrusundaki yerine dikilir. Basit, bileşik ve tam sayılı kesir.
// Tamam'da kazı dinosu yolu yürür; bütün bayraklar yerindeyse fosiller çıkar. Yanlışta hiç fosil çıkmaz, hangi bayrağın yanlış olduğu söylenmez.
// 4. turda 1'in yeri yazmaz: çocuk verilen bayraktan bir parçayı bulur, sonra 1'i kendisi yerleştirir.
// =====================================================================================
yap("dogru",{sinif:4,gorev:"Bayrakları doğru yerine dik, fosilleri çıkar",ad:["Kesir Doğrusu","🚩"],serit:["#a8d070","#7fb552"],bekle:"Kazı başladı…",
  ek:{GY:176,px(f,i){return 27+i*326/f.par},kt(f,i){const n=f.kart.length,w=n>3?80:92;return{x:190+(i-(n-1)/2)*(w+8)-w/2,y:252,w,h:62}}},
  bos:f=>({y:f.kart.map(()=>null),sec:0}),
  hazir:(f,c)=>c.y.includes(null)?"Önce bütün bayrakları yola dik.":null,
  bak(f,c){const ok=c.y.every((v,i)=>v===f.kart[i].i);return{ok,sure:ok?172:150,yan:"Kazıdan hiç fosil çıkmadı. Bayraklar yerinde değil."}},
  down(p,S,f,c){for(let i=0;i<f.kart.length;i++)if(hit(p,this.kt(f,i),3)){c.y[i]=null;c.sec=i;ses("pop");return}
    if(p.y<56||p.y>240)return;const k=clamp(Math.round((p.x-27)*f.par/326),0,f.par);if(f.haz.some(h=>h.i===k)||f.say[k]!=null){soyle(S,"Orada zaten yazı var. Başka bir çizgi seç.");return}
    const j=c.y.indexOf(k);if(j>=0){c.y[j]=null;c.sec=j;ses("pop");return}
    if(c.sec==null)return;c.y[c.sec]=k;S.vur={i:c.sec,t:S.t};ses("pop");const n=c.y.indexOf(null);c.sec=n<0?null:n},
  yon:(f,c)=>c.sec==null?"Bayrağa dokunursan geri alırsın.":"Kartı seç, yoldaki çizgisine dokun.",
  zemin(x,W,H,f){manzara(x,W,H,{ufuk:150,gok:["#a5d8f0","#fdf3dc"],tepe:["#d3bd86","#c2a565"],tb:30,yer:["#d9b777","#a97a42"],leke:"rgba(90,55,20,.25)"});
    x.fillStyle="#8fc05c";x.fillRect(0,168,W,9);x.fillStyle="#6b4a22";x.fillRect(0,this.GY,W,5);x.strokeStyle="#fff7e0";x.lineWidth=4;x.beginPath();x.moveTo(20,this.GY+14);x.lineTo(360,this.GY+14);x.stroke();
    for(let i=0;i<=f.par;i++){const tam=i%f.B===0&&f.say[i]!=null;x.strokeStyle="#fff7e0";x.lineWidth=tam?5:3.4;x.lineCap="round";x.beginPath();x.moveTo(this.px(f,i),this.GY+(tam?4:7));x.lineTo(this.px(f,i),this.GY+(tam?25:21));x.stroke()}
    for(const k in f.say)yazK(x,f.say[k],this.px(f,+k),this.GY+42,22,"#3b2a14","#fff7e0",5)},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok;bulutlar(x,S,a,24,2);const dx=an?ara(24,354,clamp(D.el/138,0,1)):26+Math.sin(S.t/50)*4*a;
    /* yan yana iki bayrak: soldaki yükselir, kartlar birbirine binmez */const BY=c.y.map((k,i)=>k==null?null:{k,w:f.kart[i].tam?50:38}).concat(f.haz.map(h=>({k:h.i,w:38}))),yuk=(k,w)=>{let n=0,q=k,e=w;for(;;){const z=BY.find(b=>b&&b.k===q+1);if(!z||(e+z.w)/2+2<326/f.par)break;n++;q++;e=z.w}return n%2?132:78};f.haz.forEach(h=>bayrakK(x,this.px(f,h.i),this.GY,h,{h:yuk(h.i,38),bg:"#dff3e4",line:"#1f7a55",col:"#14532d"}));
    c.y.forEach((k,i)=>{if(k==null)return;const px=this.px(f,k),v=S.vur&&S.vur.i===i?Math.max(0,1-(S.t-S.vur.t)/10):0;bayrakK(x,px,this.GY-v*18,f.kart[i],{h:yuk(k,f.kart[i].tam?50:38),w:f.kart[i].tam?50:38});
      if(an&&dx>px){const u=yum((D.el-138*(px-24)/330)/22);if(an.ok){spr(x,["bone","hr_spiral_shell","hr_nest_with_eggs","bone"][i%4],px,this.GY+48-u*20-(ok?Math.abs(Math.sin(D.okt/9+i))*6*a:0),32,{al:Math.min(1,u*2)})}else if(u<1){x.save();x.globalAlpha=(1-u)*.8;x.fillStyle="#e9d3a0";[-12,0,12].forEach(q=>{x.beginPath();x.arc(px+q*(1+u),this.GY+8-u*20,7+u*5,0,PI2);x.fill()});x.restore()}}});
    if(!an&&c.sec!=null){const u=(S.t%100)/100;x.save();x.globalAlpha=.5*(1-u);x.strokeStyle="#7c5cff";x.lineWidth=3;for(let i=0;i<=f.par;i++)if(!c.y.includes(i)&&f.say[i]==null&&!f.haz.some(h=>h.i===i)){x.beginPath();x.arc(this.px(f,i),this.GY+14,7+u*9,0,PI2);x.stroke()}x.restore()}
    dn(x,"dino_g",clamp(dx,27,353),this.GY,35,{sag:true,yur:an&&!an.bitti?S.t/3:null,zip:ok?Math.abs(Math.sin(D.okt/8))*9*a:an?0:sek(S,0,6)*a});
    if(!an)kelebek(x,S,a,300,40,26);
    if(!ok)f.kart.forEach((k,i)=>{const b=this.kt(f,i),koy=c.y[i]!=null;kart(x,b,"",12,{bg:koy?"#efe7d4":"#fffdf2",line:koy?"#c9b48a":"#e8590c",lw:2.6});if(!koy)kesirY(x,k.p,k.q,b.x+b.w/2,b.y+b.h/2,{fs:21,tam:k.tam,col:"#7a2e00"});else spr(x,"e_1f6a9",b.x+b.w/2,b.y+b.h/2,30,{al:.45});if(c.sec===i&&!an)secHalka(x,S,b)});
    else ozet(x,f.ansTxt,190,282,19)},
  uret(r){for(let d=0;d<3000;d++){const q1=sec(r,[5,6]),q2=8,q3=4,q4=sec(r,[5,6]),K=(p,q,i,tam)=>tam!=null?{p,q,i,tam}:{p,q,i};
      const p1=karis(r,Array.from({length:q1-1},(_,i)=>i+1)).slice(0,2),p2=karis(r,[1,2,3,5,6,7]).slice(0,3),a3=ri(r,2,3),b3=sec(r,[5,6,7]),c3=ri(r,1,3),v4=ri(r,2,q4-2),e4=q4+ri(r,1,8-q4);
      if(Math.max(...p1)<3||b3===4+c3||p1.includes(q1-1)&&p1.includes(1))continue;
      const F=[TUR({par:q1,B:q1,say:{0:"0",[q1]:"1"},haz:[],kart:p1.map(p=>K(p,q1,p)),q:"0 ile 1 arası eş parçalara bölündü. Bayrakları yerine dik, kazı dinosu fosilleri bulsun.",hint:"Parçaları say: payda bu sayı. Pay, 0'dan kaç parça gideceğini söyler."}),
        TUR({par:q2,B:q2,say:{0:"0",[q2]:"1"},haz:[],kart:p2.map(p=>K(p,q2,p)),q:"Aynı yol şimdi daha küçük eş parçalara ayrıldı. Üç bayrağı da yerine dik.",hint:"Parçalar küçüldü, sayıları arttı. Her bayrak için 0'dan yeniden say."}),
        TUR({par:8,B:4,say:{0:"0",4:"1",8:"2"},haz:[],kart:karis(r,[K(a3,4,a3),K(b3,4,b3),K(c3,4,4+c3,1)]),q:"Yol 2'ye kadar uzadı. Bileşik ve tam sayılı kesirlerin bayraklarını da yerine dik.",hint:"Payı paydasından büyük olan kesir 1'i geçer. Tam sayılı kesirde önce tama git."}),
        TUR({par:8,B:q4,say:{0:"0"},haz:[K(v4,q4,v4)],kart:karis(r,[{p:1,i:q4},K(e4,q4,e4)]),q:"Yağmur 1'in yazısını sildi. Yeşil bayrağa bakarak 1'i ve öbür bayrağı yerine dik.",hint:"Yeşil bayrağın paydasına bak. O kadar eş parça birleşince 1 eder."})];
      F.forEach((f,i)=>{f.t="Kesri sayı doğrusunda gösterme";f.a="bayrak-"+f.kart.map(k=>k.i).join(".");f.ansTxt=f.kart.slice().sort((m,n)=>m.i-n.i).map(kesT).join(", ")+" yerinde";f.bul=["Bütün fosiller çıktı!","Küçük parçalarda da şaşmadın!","1'in ötesindeki fosil de çıktı!","1'in yerini de sen buldun!"][F.indexOf(f)]});return F}throw new Error("bayrak yok")},
  denet:f=>f.kart.some(k=>k.i>f.par||k.i<1||(k.q!=null&&(k.tam||0)*k.q+k.p!==k.i))||new Set(f.kart.map(k=>k.i)).size<f.kart.length||f.haz.some(h=>f.kart.some(k=>k.i===h.i))?"yer":null});
// =====================================================================================
// 4. sınıf 3 Şubat · ÖLÇÜ DEDEKTİFİ (birimhata), M.4.1.6.3: müze sergisi için üç ölçü hazırlanmış, biri (4. turda ikisi) yanlış etiketlenmiş.
// Çocuk şeritteki eş parçalardan bir parçanın değerini bulur, etiketi denetler, yanlış etikete dokunup sayıyı düzeltir.
// Yanlışta vitrin ışığı yanmaz; hangi etiketin yanlış olduğu söylenmez.
// =====================================================================================
yap("birimhata",{sinif:4,gorev:"Yanlış ölçü etiketini bul ve düzelt",ad:["Ölçü Dedektifi","🔎"],serit:["#c7b299","#9c8466"],bekle:"Ölçüler denetleniyor…",
  ek:{sat:i=>({x:6,y:6+i*70,w:368,h:66}),et:i=>({x:292,y:13+i*70,w:76,h:52}),
    dg:[{x:92,y:228,w:46,h:46,d:-10},{x:188,y:228,w:46,h:46,d:10},{x:240,y:228,w:46,h:46,d:-1},{x:328,y:228,w:46,h:46,d:1}]},
  bos:f=>({v:f.sat.map(s=>s.yaz),sec:null,el:0}),
  hazir:(f,c)=>c.v.every((v,i)=>v===f.sat[i].yaz)?"Önce yanlış etikete dokun, sayısını düzelt.":null,
  bak(f,c){const ok=c.v.every((v,i)=>v===f.sat[i].cev);return{ok,sure:ok?100:92,yan:"Vitrin ışığı yanmadı. Etiketleri yeniden denetle."}},
  down(p,S,f,c){for(let i=0;i<3;i++)if(hit(p,this.sat(i))){c.sec=i;ses("pop");return}
    if(c.sec==null)return;for(const b of this.dg)if(hit(p,b,2)){const v=c.v[c.sec],n=b.d===1||b.d===-1?v-v%10+((v%10)+b.d+10)%10:v+b.d;if(n>=0&&n<100){c.v[c.sec]=n;ses("pop")}else soyle(S,b.d>0?"Etikete iki basamak sığar.":"Bu sayıdan 10 çıkmaz.");return}},
  yon:(f,c)=>c.sec==null?"Üç etiketi denetle, yanlış olana dokun.":"Sayıyı düzelt, sonra Tamam'a bas.",
  zemin(x,W,H){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#dfe9ee");g.addColorStop(1,"#c3d3dc");x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle="#a88a63";x.fillRect(0,216,W,H-216);x.fillStyle="#8b6f4b";x.fillRect(0,216,W,5)},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok;
    f.sat.forEach((s,i)=>{const b=this.sat(i),sc=c.sec===i&&!an,R=[["#e9b949","#fff3cf"],["#3b9be8","#dff0fd"],["#b9764a","#f6e4d6"]][s.tur],yan=ok||(an&&an.ok&&D.el>i*28+14);
      kart(x,b,"",12,{bg:yan?"#fffbe0":"#ffffff",line:yan?"#e0a800":"#b9c6cf",lw:2.4});if(yan){x.save();x.globalAlpha=.25+.12*Math.sin(S.t/8+i);x.fillStyle="#ffe066";x.beginPath();x.roundRect(b.x+3,b.y+3,b.w-6,b.h-6,10);x.fill();x.restore()}
      spr(x,["e_1faa2","hr_bucket","hr_rock"][s.tur],b.x+26,b.y+33+Math.sin(S.t/15+i*2)*2.5*a,38,{rot:Math.sin(S.t/21+i)*.09*a});
      // kesir ve bütün
      yaz(x,s.top+" "+s.br,b.x+140,b.y+16,18,"#22314d","900");kesirY(x,s.p,s.q,b.x+230,b.y+33,{fs:18,col:"#5b3fd6"});
      // eş parçalı şerit
      const X=b.x+52,w=156/s.q,Y=b.y+32,h=24;for(let k=0;k<s.q;k++){x.fillStyle=k<s.p?R[0]:R[1];x.fillRect(X+k*w,Y,w,h)}
      {const u=((S.t*1.1*a+i*50)%200)/200*156;x.save();x.beginPath();x.rect(X,Y,w*s.p,h);x.clip();x.globalAlpha=.45;x.fillStyle="#fff";x.beginPath();x.moveTo(X+u,Y);x.lineTo(X+u+14,Y);x.lineTo(X+u+4,Y+h);x.lineTo(X+u-10,Y+h);x.closePath();x.fill();x.restore()}
      x.strokeStyle="#4a3b2a";x.lineWidth=1.8;for(let k=0;k<=s.q;k++){x.beginPath();x.moveTo(X+k*w,Y);x.lineTo(X+k*w,Y+h);x.stroke()}x.strokeRect(X,Y,156,h);
      const e=this.et(i),sar=an&&!an.ok?Math.sin(S.t/3)*2*a:0;x.save();x.translate(sar,0);kart(x,e,"",12,{bg:sc?"#efe9ff":"#fff7e0",line:sc?"#7c5cff":"#a8743a",lw:sc?3.4:2.4});yaz(x,c.v[i]+" "+s.br,e.x+e.w/2,e.y+e.h/2+1,s.br.length>1?20:22,"#3b2a14","900");x.restore()});
    // alt masa: dedektif ve sayı düğmeleri
    dn(x,"dino_b",44,306,66,{sag:true,zip:ok?Math.abs(Math.sin(D.okt/8))*9*a:sek(S,0,6)*a});
    if(ok){ucus(x,"hr_star",104,308,D.okt,3,20);const O=f.ansTxt.split(" ve ");O.forEach((t,i)=>ozet(x,t,240,O.length>1?248+i*33:266,19))}
    else if(c.sec!=null&&!an){const v=c.v[c.sec];this.dg.forEach(b=>dgm(x,b,b.d>0?"+":"−"));yaz(x,Math.floor(v/10),163,252,30,"#fff","900");yaz(x,v%10,307,252,30,"#fff","900");yaz(x,"onlar",163,293,17.5,"#fff7e0","900");yaz(x,"birler",307,293,17.5,"#fff7e0","900")}
    else{spr(x,"e_1f50e",112+Math.sin(S.t/19)*13*a,262+Math.cos(S.t/19)*7*a,46)}},
  uret(r){const BR=["m","L","kg"],KB=[[1,2],[1,3],[1,4],[1,5],[1,6]],KC=[[2,3],[3,4],[2,5],[3,5],[4,5],[5,6],[3,8],[5,8]];
    for(let d=0;d<5000;d++){const F=[];let on=null;let kot=false;
      for(let t=0;t<4&&!kot;t++){const ks=karis(r,t?KC:KB).slice(0,3),yan=t===3?karis(r,[0,1,2]).slice(0,2).sort():[ri(r,0,2)];
        const sat=[0,1,2].map(i=>{const[p,q]=ks[i];let top=q*(t?ri(r,3,t>1?12:9):ri(r,8,p===1&&q<5?20:14));return{tur:i,br:BR[i],top,p,q}});
        if(on){const s=sat[on.tur];s.top=on.v;if(on.v%s.q)kot=true}
        sat.forEach(s=>{s.cev=s.top/s.q*s.p;s.yaz=s.cev});
        yan.forEach(i=>{const s=sat[i],bir=s.top/s.q,A=[s.p>1?bir:s.top-bir,s.p>1?bir*(s.p-1):s.top/(s.q+1),s.top-s.cev,s.cev+sec(r,[2,3,-2])].filter(v=>v>1&&v<100&&v!==s.cev&&Number.isInteger(v));s.yaz=A.length?sec(r,A):s.cev+3});
        if(sat.some(s=>s.top>96||s.cev<3||s.cev>=100)||new Set(sat.map(s=>s.top)).size<3){kot=true;break}
        const y0=yan[0];on={tur:y0,v:sat[y0].cev};if(on.v<8&&t<3)kot=true;
        const duz=yan.map(i=>sat[i]).map(s=>s.top+" "+s.br+", "+s.p+"/"+s.q+" → "+s.cev+" "+s.br);
        F.push(TUR({sat,t:"Bir çokluğun kesri",a:"olcu-"+sat.map(s=>s.cev).join("."),ansTxt:yan.map(i=>sat[i]).map(s=>s.top+" "+s.br+", "+s.p+"/"+s.q+": "+s.cev+" "+s.br).join(" ve ").replace(/ (m|L|kg)/g,"\u00A0$1").replace(/(,|:) /g,"$1\u00A0"),bul:["Işık yandı, vitrin hazır!","İkinci vitrin de aydınlandı!","Dedektif yine yanılmadı!","Dedektif iki hatayı da yakaladı!"][t],
          q:["Vitrinde boyalı parçaların ölçüsü yazıyor. Bir etiket yanlış, bul ve düzelt.","Düzelttiğin ölçü yeni vitrinde kullanıldı. Yine bir etiket yanlış, onu düzelt.","Boyalı kısımları yeniden hesapla. Yanlış etikete dokun ve doğru sayıyı yaz.","Son vitrinde bu kez iki etiket yanlış. İkisini de bul ve düzelt."][t],
          hint:["Şeritteki parçalar eş. Boyalı parçaya bütünden ne kadar düşer?","Boyalı parça bu kez birden çok. Tek parçayı mı, hepsini mi yazmalısın?","Etiket boyasız kısmı ya da tek parçayı gösteriyor olabilir. Şeritle karşılaştır.","Bir hata bulunca durma. Öbür iki satırı da aynı yolla denetle."][t]}))}
      if(!kot)return F}throw new Error("ölçü yok")},
  denet:(f,i)=>f.sat.some(s=>s.top%s.q||s.cev!==s.top/s.q*s.p)?"kesir":f.sat.filter(s=>s.yaz!==s.cev).length!==(i===3?2:1)?"hata sayısı":null});
// =====================================================================================
// 4. sınıf 14 Şubat · PİZZA DİLİMLE (pizza), M.4.1.6.1: çocuk fişteki kesirlere bakıp pizzayı kaç eş dilime keseceğine karar verir, malzemeleri dilimlere koyar.
// Aynı kesri veren her eş bölme doğrudur (ör. 2/5 için 10 dilimde 4 dilim). Yanlışta dino pizzayı geri gönderir; neyin yanlış olduğu söylenmez.
// =====================================================================================
const PZ_M={peynir:["hr_cheese_wedge","peynirli"],domates:["hr_tomato","domatesli"],misir:["e_1f33d","mısırlı"],biber:["e_1f336","biberli"]};
yap("pizza",{sinif:4,gorev:"Pizzayı fişe göre kes ve hazırla",ad:["Pizza Dilimle","🍕"],serit:["#d9b48a","#b98d5b"],bekle:"Dino fişle pizzayı karşılaştırıyor…",
  ek:{CX:118,CY:126,R:104,eksi:{x:8,y:258,w:44,h:50},arti:{x:112,y:258,w:44,h:50},ml(f,i){return{x:166+i*70,y:256,w:64,h:54}}},
  bos:()=>({n:1,d:{},m:0}),
  hazir:(f,c)=>c.n<2?"Önce pizzayı eş dilimlere kes.":Object.keys(c.d).length?null:"Malzeme seç, sonra dilime dokun.",
  bak(f,c){const say=k=>Object.values(c.d).filter(v=>v===k).length,ok=f.sip.every((s,i)=>s.p*c.n===say(i)*f.pd)&&Object.keys(c.d).length===f.sip.reduce((t,s,i)=>t+say(i),0);if(ok)f.ansTxt=f.sip.map((s,i)=>(say(i)+"/"+c.n+" "+PZ_M[s.m][1]).replace(" ","\u00A0")).join(", ");return{ok,sure:96,yan:"Pizza fişe uymadı, dino geri gönderdi."}},
  down(p,S,f,c){const kes=d=>{const n=clamp(c.n+d,1,12);if(n===c.n){soyle(S,d>0?"En çok 12 dilim olur.":"Pizza zaten bütün.");return}c.n=n;c.d={};ses("pop");S.vur=S.t};
    if(hit(p,this.eksi,3)){kes(-1);return}if(hit(p,this.arti,3)){kes(1);return}
    for(let i=0;i<f.sip.length;i++)if(hit(p,this.ml(f,i),2)){c.m=i;ses("pop");return}
    const dx=p.x-this.CX,dy=p.y-this.CY;if(Math.hypot(dx,dy)>this.R+8)return;if(c.n<2){soyle(S,"Önce artıya bas, pizzayı eş dilimlere kes.");return}
    let q=Math.atan2(dy,dx)+Math.PI/2;q=(q+PI2)%PI2;const k=Math.floor(q/(PI2/c.n));if(c.d[k]===c.m)delete c.d[k];else c.d[k]=c.m;ses("pop")},
  yon:(f,c)=>c.n<2?"Artıya bas, pizzayı eş dilimlere kes.":"Malzeme seç, dilimlere dokun.",
  zemin(x,W,H){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#f6e7cf");g.addColorStop(1,"#e8cda3");x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle="rgba(190,140,80,.16)";for(let i=0;i<9;i++)x.fillRect(i*46,0,22,246);x.fillStyle="#a8743a";x.fillRect(0,246,W,H-246);x.fillStyle="#8a5a2b";x.fillRect(0,246,W,5);
    x.fillStyle="rgba(80,50,20,.25)";x.beginPath();x.ellipse(this.CX+2,this.CY+7,this.R+11,this.R+9,0,0,PI2);x.fill();x.fillStyle="#c79a62";x.beginPath();x.arc(this.CX,this.CY,this.R+10,0,PI2);x.fill();x.strokeStyle="#94682f";x.lineWidth=3;x.stroke()},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,sal=an&&!an.ok?Math.sin(S.t/3)*3*a:0,X=this.CX+sal,Y=this.CY,R=this.R,A=PI2/c.n;
    x.save();x.fillStyle="#c97b2e";x.beginPath();x.arc(X,Y,R,0,PI2);x.fill();x.fillStyle="#e0432e";x.beginPath();x.arc(X,Y,R-11,0,PI2);x.fill();x.fillStyle="#ffd467";x.beginPath();x.arc(X,Y,R-15,0,PI2);x.fill();x.fillStyle="rgba(240,160,50,.55)";for(let i=0;i<22;i++){const q=i*2.4,r=(i*37)%(R-24);x.beginPath();x.ellipse(X+Math.cos(q)*r,Y+Math.sin(q)*r,7,4.5,q,0,PI2);x.fill()}
    for(const k in c.d){const q=-Math.PI/2+(+k+.5)*A;if(!ok){x.fillStyle=["rgba(124,92,255,.16)","rgba(31,122,85,.18)","rgba(25,113,194,.16)"][c.d[k]];x.beginPath();x.moveTo(X,Y);x.arc(X,Y,R-14,q-A/2,q+A/2);x.closePath();x.fill()}}
    if(c.n>1){x.strokeStyle="#8a4b14";x.lineWidth=3;x.lineCap="round";for(let k=0;k<c.n;k++){const q=-Math.PI/2+k*A;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(q)*R,Y+Math.sin(q)*R);x.stroke()}}x.restore();
    for(const k in c.d){const q=-Math.PI/2+(+k+.5)*A,rr=c.n>8?70:62,z=ok?Math.abs(Math.sin(D.okt/9+ +k))*5*a:0;spr(x,PZ_M[f.sip[c.d[k]].m][0],X+Math.cos(q)*rr,Y+Math.sin(q)*rr-z,c.n>10?27:c.n>8?30:36,{rot:Math.sin(S.t/22+ +k)*.08*a})}
    // buhar
    if(!an)for(let i=0;i<3;i++){const u=((S.t+i*37)%110)/110;x.save();x.globalAlpha=(1-u)*.55;x.strokeStyle="#fff";x.lineWidth=5;x.lineCap="round";x.beginPath();x.moveTo(X-30+i*30,Y-20-u*50);x.quadraticCurveTo(X-22+i*30+Math.sin(S.t/14)*8,Y-34-u*50,X-30+i*30,Y-48-u*50);x.stroke();x.restore()}
    // sipariş fişi
    const b={x:236,y:6,w:138,h:160};kart(x,b,"",12,{bg:"#fffef6",line:"#c9b48a"});yaz(x,"Sipariş",b.x+b.w/2,b.y+15,18,"#7a2e00","900");f.sip.forEach((s,i)=>{const y=b.y+49+i*43,sr=PZ_M[s.m];spr(x,sr[0],b.x+22,y,29);if(s.yaz==="k"){yaz(x,"kalan",b.x+84,y-9,17.5,"#22314d","900");yaz(x,"dilimler",b.x+84,y+10,17.5,"#22314d","900")}else if(s.yaz){const g=s.yaz;spr(x,PZ_M[f.sip[g.k].m][0],b.x+56,y,22);yaz(x,g.d>0?"+":"−",b.x+79,y,22,"#22314d","900");kesirY(x,Math.abs(g.d),f.pd,b.x+104,y,{fs:17.5})}else kesirY(x,s.p,f.pd,b.x+78,y,{fs:18})});
    // bekleyen dino
    dn(x,"dino_r",306+(D.yan?Math.sin(S.t/4)*3:0),246,76,{zip:ok?Math.abs(Math.sin(D.okt/8))*10*a:an?0:sek(S,0,9)*a,sag:false});if(D.yan)yazK(x,"?",364,186+Math.sin(S.t/9)*3,26,"#d9480f","#fff",5);
    if(ok){ucus(x,"e_2665",250,240,D.okt,3,18);ozet(x,f.ansTxt,190,283,18)}
    else{dgm(x,this.eksi,"−");dgm(x,this.arti,"+");yaz(x,c.n<2?"bütün":c.n,82,274,c.n<2?17.5:26,"#fff","900");if(c.n>1)yaz(x,"dilim",82,298,17.5,"#fff7e0","900");f.sip.forEach((s,i)=>{const e=this.ml(f,i);kart(x,e,"",12,{bg:"#fffaf0",line:"#a8743a"});spr(x,PZ_M[s.m][0],e.x+e.w/2,e.y+e.h/2,38);if(c.m===i&&!an)secHalka(x,S,e)})}},
  uret(r){const M=Object.keys(PZ_M);for(let d=0;d<2000;d++){const m=karis(r,M),q1=sec(r,[5,6]),p1=ri(r,2,q1-2),p2=q1-p1-1,q2=8,b1=sec(r,[3,5]),b2=ri(r,1,2),q3=sec(r,[9,10]),c1=ri(r,3,4),c2=ri(r,2,3),q4=12,e1=ri(r,4,6),f2=ri(r,1,2);if(p1===p2||p2<1||c1===c2||b1+b2>=8)continue;const c3=q3-c1-c2,e2=e1-f2,e3=q4-e1-e2;if(e3<1||e3===e2||c3<1)continue;
      const S1=(k,p,y)=>({m:m[k],p,yaz:y||null}),yz=(s,q)=>s.map(z=>z.p+"/"+q+" "+PZ_M[z.m][1]).join(", ");
      const A=[[q1,[S1(0,p1),S1(1,p2)],"Dinonun siparişi fişte. Pizzayı eş dilimlere kes, malzemeleri doğru sayıda dilime koy.","Fişteki payda eş dilim sayısını, pay o malzemenin dilimlerini söyler.","Fişe tam uydu, dino bayıldı!"],
        [q2,[S1(1,b1),S1(2,b2)],"Dino arkadaşına daha küçük dilimli bir pizza istiyor. Yeniden kes ve fişe göre hazırla.","Payda büyüdü: dilimler çoğalır, küçülür. Payları yeni dilimlerde say.","Arkadaşı da çok sevdi!"],
        [q3,[S1(0,c1),S1(2,c2),S1(3,c3,"k")],"Üç malzemeli pizza! Son malzeme kalan bütün dilimlere konacak. Fişe göre hazırla.","Önce kesirleri yerleştir. Son malzeme için boş kalan dilimlere bak.","Boş dilim kalmadı, harika pizza!"],
        [q4,[S1(1,e1),S1(3,e2,{k:0,d:-f2}),S1(2,e3,"k")],"Fişte ikinci malzeme birincisine göre yazılmış. Kaçta kaç olduğunu bul, pizzayı hazırla.","Eksi işareti, ikinci malzemenin birinciden ne kadar az olduğunu söyler.","En zor sipariş de hazır!"]];
      return A.map(v=>TUR({pd:v[0],sip:v[1],q:v[2],hint:v[3],bul:v[4],t:"Kesri modelle gösterme",a:"pizza-"+v[0]+"-"+v[1].map(s=>s.p).join("."),ansTxt:yz(v[1],v[0])}))}throw new Error("pizza yok")},
  denet:f=>f.sip.reduce((s,z)=>s+z.p,0)>f.pd||f.pd>12?"pay":null});
// =====================================================================================
// 4. sınıf 15 Şubat · KESİR YUVALARI (kesirsira), M.4.1.6.2, 4.1.6.4: basamaklı yuvalar arasında kesir tabelaları var; her yumurta kesrinin düştüğü aralığa konur.
// Birim kesirler yalnız birim kesirlerle, ötekiler paydası eşit kesirlerle karşılaştırılır. Yanlışta yumurtalar geri yuvarlanır, hangisi olduğu söylenmez.
// =====================================================================================
yap("kesirsira",{sinif:4,gorev:"Yumurtaları kesrine uyan yuvaya koy",ad:["Kesir Yuvaları","🥚"],serit:["#a8d070","#7fb552"],bekle:"Yuvalar ısınıyor…",
  ek:{yv(i){return{x:4+i*126,y:128-i*34,w:120,h:94}},ym(f,i){const n=f.yum.length;return{x:190+(i-(n-1)/2)*78-35,y:250,w:70,h:64}}},
  bos:f=>({y:f.yum.map(()=>null),sec:null}),
  hazir:(f,c)=>c.y.includes(null)?"Önce bütün yumurtaları yuvalara koy.":null,
  bak(f,c){const ok=c.y.every((v,i)=>v===f.yum[i].k);return{ok,sure:ok?90:94,yan:"Yumurtalar yuvada durmadı, geri yuvarlandı."}},
  down(p,S,f,c){for(let i=0;i<f.yum.length;i++)if(c.y[i]==null&&hit(p,this.ym(f,i),3)){c.sec=i;ses("pop");return}
    for(let k=0;k<3;k++)if(hit(p,this.yv(k),2)){if(c.sec!=null){if(c.y.filter(v=>v===k).length>=2){soyle(S,"Bu yuva doldu, birini geri al.");return}c.y[c.sec]=k;S.vur={i:c.sec,t:S.t};c.sec=null;ses("pop");return}const L=c.y.map((v,i)=>v===k?i:-1).filter(i=>i>=0);if(L.length){const i=L.length>1&&p.x>this.yv(k).x+60?L[1]:L[0];c.y[i]=null;c.sec=i;ses("pop")}return}},
  yon:(f,c)=>c.sec!=null?"Şimdi yuvasına dokun.":c.y.some(v=>v!=null)?"Yuvadaki yumurtaya dokunursan geri alırsın.":"Bir yumurta seç, sonra yuvasını seç.",
  zemin(x,W,H,f){manzara(x,W,H,{ufuk:150,gok:["#a5d8f0","#fdf3dc"],tepe:["#c9dba0","#a9c97a"],tb:32,yer:["#d9c08a","#b99658"],leke:"rgba(120,85,35,.2)"});
    [0,1,2].forEach(i=>{const b=this.yv(i),y=b.y+66,g=x.createLinearGradient(0,y,0,236);g.addColorStop(0,"#cdb58c");g.addColorStop(1,"#8f7446");x.fillStyle=g;x.beginPath();x.roundRect(b.x-2,y,b.w+6,240-y,6);x.fill();x.strokeStyle="#6f5830";x.lineWidth=2;x.stroke();x.fillStyle="#8fc05c";x.beginPath();x.roundRect(b.x-2,y-4,b.w+6,9,4);x.fill()});
    x.fillStyle="#c98d4b";x.beginPath();x.roundRect(4,304,372,14,5);x.fill();x.strokeStyle="#8a5526";x.stroke()},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok;bulutlar(x,S,a,16,2);const T=this;if(!ok){yazK(x,"küçük",36,232,17.5,"#3b2a14","rgba(255,250,235,.8)",3);yazK(x,"büyük",342,232,17.5,"#3b2a14","rgba(255,250,235,.8)",3)}
    const yum1=(cx,gy,k,i,al)=>{const h=52,zip=ok?Math.abs(Math.sin(D.okt/9+i))*6*a:0;x.save();if(al)x.globalAlpha=al;yumurta(x,cx,gy-zip,h,{rot:Math.sin(S.t/13+i*1.8)*(c.sec===i?.13:.07)*a});x.fillStyle="rgba(255,250,235,.93)";x.beginPath();x.roundRect(cx-15,gy-zip-43,30,38,8);x.fill();x.restore();kesirY(x,k.p,k.q,cx,gy-zip-24,{fs:17.3})};
    [0,1,2].forEach(k=>{const b=T.yv(k),cx=b.x+b.w/2,gy=b.y+58;yuva(x,cx,gy-2,104);if(c.sec!=null&&!an){x.save();x.globalAlpha=.35+.25*Math.sin(S.t/9);x.strokeStyle="#7c5cff";x.lineWidth=3;x.setLineDash([7,5]);x.beginPath();x.roundRect(b.x+3,b.y+2,b.w-6,b.h-6,14);x.stroke();x.restore()}
      const L=c.y.map((v,i)=>v===k?i:-1).filter(i=>i>=0);L.forEach((i,j)=>{let px=cx+(j-(L.length-1)/2)*46,py=gy+5;const v=S.vur&&S.vur.i===i?Math.max(0,1-(S.t-S.vur.t)/10)*22:0;if(an&&!an.ok){const u=yum((D.el-40)/44);const e=T.ym(f,i);px=ara(px,e.x+35,u);py=ara(py,304,u)-Math.sin(u*Math.PI)*20}
        if(ok&&D.okt>24){const u=yum((D.okt-24)/18);dn(x,["dino_g","dino_b","dino_p","dino_o"][i%4],px+(L.length>1?(j?5:-5):0),py-2,(L.length>1?31:46)*u+2,{golge:false,zip:Math.abs(Math.sin(D.okt/8+i))*6*a,sag:j%2===0});kart(x,{x:px-17,y:py+3,w:34,h:42},"",12,{bg:"#fffdf2",line:"#1f7a55"});kesirY(x,f.yum[i].p,f.yum[i].q,px,py+24,{fs:17.3})}else yum1(px,py-v,f.yum[i],i)})});
    // tabelalar yuvaların arasında
    f.sin.forEach((s,i)=>{const X=127+i*126,Y=T.yv(i+1).y+66;x.fillStyle="#6b3d14";x.fillRect(X-3,Y-34,6,36);const b={x:X-21,y:Y-86,w:42,h:54};kart(x,b,"",12,{bg:"#ffe9b8",line:"#8a5526",lw:3});if(s.q)kesirY(x,s.p,s.q,X,Y-59,{fs:18});else yaz(x,s.p,X,Y-58,26,"#22314d","900")});
    f.yum.forEach((k,i)=>{if(c.y[i]!=null)return;const e=T.ym(f,i);yum1(e.x+35,306-(an?0:sek(S,i,5)*a),k,i);if(c.sec===i&&!an)secHalka(x,S,{x:e.x+4,y:e.y,w:62,h:56})});
    if(ok)ozet(x,f.ansTxt,190,278,17.5)},
  uret(r){for(let d=0;d<4000;d++){const s1=sec(r,[[6,3],[7,4],[8,4],[7,3]]),B1=[ri(r,s1[0]+1,s1[0]+4),ri(r,s1[1]+1,s1[0]-1),ri(r,2,s1[1]-1)];if(s1[0]-s1[1]<2)continue;const q2=sec(r,[9,10]),a2=ri(r,3,4),b2=ri(r,6,7),Y2=[ri(r,1,a2-1),ri(r,a2+1,b2-1),ri(r,b2+1,q2-1)];const s3=sec(r,[[12,5],[10,4],[12,6]]),mid=karis(r,Array.from({length:s3[0]-s3[1]-1},(_,i)=>s3[1]+1+i)).slice(0,2),Y3=mid.concat([ri(r,s3[0]+1,20),ri(r,2,s3[1]-1)]);
      const q4=sec(r,[7,8]),a4=ri(r,3,4),us=[q4+ri(r,1,3),q4+ri(r,4,6)],Y4=[ri(r,1,a4-1),ri(r,a4+1,q4-1)].concat(us);if(mid.length<2)continue;
      const kes=(p,q)=>({p,q}),yer=(k,s)=>{const v=k.p/k.q,u=z=>z.p/(z.q||1);return v<u(s[0])?0:v<u(s[1])?1:2};
      const T=(sin,yum,o)=>{yum=karis(r,yum).map(k=>Object.assign({},k,{k:yer(k,sin)}));const L=yum.slice().sort((m,n)=>m.p/m.q-n.p/n.q).map(k=>k.p+"/"+k.q);return TUR(Object.assign({sin,yum,t:"Kesirleri karşılaştırma ve sıralama",a:"kyuva-"+yum.map(k=>k.k).join(""),ansTxt:L.join(" < ")},o))};
      return[T([kes(1,s1[0]),kes(1,s1[1])],B1.map(q=>kes(1,q)),{q:"Yuvalar kesir tabelalarına göre küçükten büyüğe dizili. Her yumurtayı kesrinin düştüğü yuvaya koy.",hint:"Payı 1 olan kesirlerde bütün daha çok parçaya bölünürse parça küçülür.",bul:"Her yumurta yuvasını buldu!"}),
        T([kes(a2,q2),kes(b2,q2)],Y2.map(p=>kes(p,q2)),{q:"Tabelalar değişti, paydalar artık eşit. Yeni yumurtaları doğru yuvalara koy.",hint:"Parçaların boyu aynı. Bu kez kaç parça alındığına, yani paya bak.",bul:"Eşit paydalarda paya baktın!"}),
        T([kes(1,s3[0]),kes(1,s3[1])],Y3.map(q=>kes(1,q)),{q:"Yine birim kesirler geldi, dört yumurta var. Bir yuvaya iki yumurta düşebilir.",hint:"Her paydayı iki tabelanın paydasıyla karşılaştır. Büyük payda küçük parça demek.",bul:"Dört yumurta da yerinde!"}),
        T([kes(a4,q4),{p:1}],Y4.map(p=>kes(p,q4)),{q:"İkinci tabelada 1 bütün yazıyor. Bileşik kesirli yumurtaları da doğru yuvalara koy.",hint:"Payı paydasından küçük olan kesir 1'den küçüktür. Payı büyük olan 1'i geçer.",bul:"1 bütünü geçenleri de buldun!"})]}throw new Error("yuva yok")},
  denet:f=>f.yum.some(k=>f.sin.some(s=>s.q&&s.p*k.q===k.p*s.q))||new Set(f.yum.map(k=>k.p+"/"+k.q)).size<f.yum.length||[0,1,2].some(k=>f.yum.filter(z=>z.k===k).length>2)?"yuva":null});
// =====================================================================================
// 4. sınıf 16 Şubat · DİNO SULUĞU (r4sul4), M.4.1.7.1: testilerden hangileri dökülürse suluk çizgiye tam gelir? Paydaları eşit kesirlerle toplama, çıkarma.
// Suluk tahta kapakla kapalıdır; yanlışta su bulanır ve dino içemez, seviyenin altta mı üstte mi kaldığı görünmez. Çizgiyi tutan her seçim doğru.
// =====================================================================================
yap("r4sul4",{sinif:4,gorev:"Depoya gereken kadar su koy, suluk çizgiye gelsin",ad:["Dino Suluğu","💧"],serit:["#a8d070","#7fb552"],bekle:"Pompa suyu suluğa basıyor…",
  ek:{SX:206,SY:18,SW:96,SH:176,X0:22,X1:358,DY:226,DH:52,
    ad(f){return(this.X1-this.X0)/f.pay},kay(p,S,f,c){const v=clamp(Math.round((p.x-this.X0)/this.ad(f)),0,f.pay);if(v!==c.v){c.v=v;tin(300+v*28,.04)}}},
  bos:()=>({v:0}),
  hazir:(f,c)=>c.v?null:"Depo boş. Parmağını depoda sağa çek.",
  bak(f,c){const t=(f.bas||0)+(f.yard||0)+c.v-(f.ic||0),ok=t===f.hed;return{ok,sure:ok?118:96,yan:"Su bulandı, dino içmedi. Hesabı yeniden yap."}},
  down(p,S,f,c){if(p.y<this.DY-14)return;S.tut=1;this.kay(p,S,f,c)},
  move(p,S,f,c){if(S.tut)this.kay(p,S,f,c)},up(p,S){S.tut=null},
  yon:(f,c)=>c.v?"Kaç parça su koydun? Kendin say.":"Parmağını depoda sağa çek, su dolsun.",
  zemin(x,W,H,f){manzara(x,W,H,{ufuk:150,gok:["#a5d8f0","#eef8ea"],tepe:["#b4d595","#98c676"],tb:32,yer:["#d9c08a","#b99658"],leke:"rgba(120,85,35,.2)"});
    x.fillStyle="#7b8794";x.fillRect(246,this.SY+this.SH+8,16,this.DY-this.SY-this.SH-4);x.fillStyle="#8d9aa8";x.beginPath();x.roundRect(this.SX-12,this.SY+this.SH,this.SW+24,14,5);x.fill();x.strokeStyle="#5b6673";x.lineWidth=2;x.stroke();
    x.fillStyle="rgba(60,40,10,.25)";x.beginPath();x.ellipse(190,this.DY+this.DH+9,176,7,0,0,PI2);x.fill();x.fillStyle="#6b7a86";[60,320].forEach(q=>x.fillRect(q-9,this.DY+this.DH-2,18,12))},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,X=this.SX,Y=this.SY,w=this.SW,h=this.SH;bulutlar(x,S,a,16,2);
    const dok=an?yum((D.el-12)/50):0,ac=an&&an.ok?yum((D.el-64)/22):0,sv=an&&an.ok?ara(f.bas,f.hed+(f.ic||0),dok):f.bas,son=ok&&f.ic?ara(f.hed+f.ic,f.hed,yum(D.okt/40)):sv;
    // suluk
    x.save();x.beginPath();x.roundRect(X,Y,w,h,[6,6,14,14]);x.fillStyle="#e9f5fb";x.fill();x.save();x.clip();const yy=Y+h*(1-son/f.pay);if(son>0){x.fillStyle="#4dabf7";x.beginPath();x.moveTo(X,yy);for(let i=0;i<=w;i+=6)x.lineTo(X+i,yy+Math.sin(S.t/9+i/11)*2.6*a);x.lineTo(X+w,Y+h);x.lineTo(X,Y+h);x.closePath();x.fill();for(let i=0;i<5;i++){const u=((S.t*.7+i*31)%100)/100;x.fillStyle="rgba(255,255,255,.65)";x.beginPath();x.arc(X+12+i*18,Y+h-u*(Y+h-yy),3,0,PI2);x.fill()}}
    // tahta kapak: baştaki su görünür, pompa çalışınca örtülür (altta mı üstte mi kaldığı söylenmez)
    if(an&&ac<1){const kY=Y-h*ac-(1-yum(D.el/12))*h;x.fillStyle="#c08a4a";x.fillRect(X,kY,w,h);x.strokeStyle="#8a5526";x.lineWidth=2;for(let i=1;i<4;i++){x.beginPath();x.moveTo(X+i*w/4,kY);x.lineTo(X+i*w/4,kY+h);x.stroke()}x.fillStyle="#6b3d14";x.fillRect(X,kY+30,w,9);x.fillRect(X,kY+h-39,w,9)}x.restore();x.strokeStyle="#5b6673";x.lineWidth=4;x.beginPath();x.roundRect(X,Y,w,h,[6,6,14,14]);x.stroke();
    x.strokeStyle="#5b6673";x.lineWidth=2;for(let i=1;i<f.pay;i++){const y=Y+h*(1-i/f.pay);x.beginPath();x.moveTo(X+w,y);x.lineTo(X+w-14,y);x.stroke()}x.restore();
    {const y=Y+h*(1-f.hed/f.pay);x.save();x.strokeStyle="#e5281e";x.lineWidth=4;x.setLineDash([9,5]);x.beginPath();x.moveTo(X-8,y);x.lineTo(X+w+10,y);x.stroke();x.restore();const b={x:X+w+14,y:clamp(y-24,2,146),w:44,h:50};kart(x,b,"",12,{bg:"#fff0ee",line:"#e5281e"});kesirY(x,f.hed,f.pay,b.x+22,b.y+25,{fs:18,col:"#a3120b"})}
    if(D.yan||(an&&!an.ok&&D.el>50))for(let i=0;i<5;i++){const u=((S.t+i*17)%70)/70;x.save();x.globalAlpha=(1-u)*.7;x.fillStyle="#a08d6a";x.beginPath();x.arc(X+14+i*17,Y+20-u*26,6+u*6,0,PI2);x.fill();x.restore()}
    // dinolar ve not kartları
    dn(x,"dino_o",98,206,112,{sag:true,zip:ok?Math.abs(Math.sin(D.okt/8))*8*a:an?0:sek(S,0,7)*a,rot:ok&&f.ic&&D.okt<44?.1:Math.sin(S.t/26)*.02*a});
    if(f.yard)dn(x,"dino_b",346,206,50,{zip:an&&D.el<40?Math.abs(Math.sin(D.el/5))*5*a:sek(S,1,4)*a});
    let kx=6;[f.yard&&["ekler",f.yard,"#1864ab","#d0ebff"],f.ic&&[f.yard?"içer":"önce içer",f.ic,"#a34a00","#ffe3c2"]].filter(q=>q).forEach(q=>{const b={x:kx,y:5,w:92,h:68};kx+=97;kart(x,b,"",12,{bg:"#fff",line:q[2]});yaz(x,q[0],b.x+46,b.y+14,17.3,q[2],"900");kesirY(x,q[1],f.pay,b.x+46,b.y+45,{fs:17.3,col:q[2]})});
    if(D.yan)yazK(x,"?",150,92+Math.sin(S.t/9)*3,26,"#d9480f","#fff",5);
    // boru: pompa çalışırken su yükselir
    if(an&&D.el>6&&D.el<66){x.fillStyle="#4dabf7";x.fillRect(250,Y+h+14,8,this.DY-Y-h-10);x.fillStyle="#fff";for(let i=0;i<3;i++){const u=((S.t*2+i*10)%30)/30;x.fillRect(252,this.DY-u*(this.DY-Y-h-14),4,3)}}
    // depo: eş parçalı, sayı yazmaz
    const dX=this.X0,dW=this.X1-this.X0,dY=this.DY,dH=this.DH,g=this.ad(f),kal=c.v*(an?1-yum((D.el-12)/50):ok?0:1);x.save();x.beginPath();x.roundRect(dX,dY,dW,dH,9);x.fillStyle="#eef7fc";x.fill();x.save();x.clip();
    if(kal>0){x.fillStyle="#4dabf7";x.beginPath();x.moveTo(dX,dY+dH);x.lineTo(dX,dY);const ux=dX+kal*g;for(let i=0;i<=dH;i+=6)x.lineTo(ux+Math.sin(S.t/8+i/9)*2*a,dY+i);x.lineTo(ux,dY+dH);x.closePath();x.fill();x.fillStyle="rgba(255,255,255,.5)";for(let i=0;i<8;i++){const u=((S.t*.8+i*23)%100)/100,q=dX+8+i*41;if(q<ux-6){x.beginPath();x.arc(q,dY+dH-u*dH,2.8,0,PI2);x.fill()}}}
    x.strokeStyle="rgba(40,60,80,.55)";x.lineWidth=2;for(let i=1;i<f.pay;i++){x.beginPath();x.moveTo(dX+i*g,dY);x.lineTo(dX+i*g,dY+dH);x.stroke()}x.restore();x.strokeStyle="#5b6673";x.lineWidth=4;x.beginPath();x.roundRect(dX,dY,dW,dH,9);x.stroke();x.restore();
    if(!an&&!ok){const px=dX+c.v*g;x.save();x.fillStyle="#7c5cff";x.strokeStyle="#fff";x.lineWidth=2.5;x.beginPath();x.roundRect(px-9,dY-6,18,dH+12,8);x.fill();x.stroke();x.restore();if(!c.v){const u=(S.t%80)/80;spr(x,"e_1f446",px+16+u*g*2.4,dY+dH-4,30,{al:u>.8?(1-u)*5:1})}}
    if(ok){ucus(x,"e_1f4a7",150,120,D.okt,3,22);ozet(x,f.ansTxt,190,252,17.5)}},
  uret(r){for(let d=0;d<4000;d++){
      const T=(pay,hed,bas,yard,ic,o)=>{const v=hed+(ic||0)-bas-(yard||0),p="/"+pay;return TUR(Object.assign({pay,hed,bas,yard,ic,v,t:"Paydaları eşit kesirlerle toplama ve çıkarma",a:"depo-"+v+"-"+pay,ansTxt:[bas,yard,v].filter(q=>q).map(q=>q+p).join(" + ")+(ic?" − "+ic+p:"")+"\u00A0=\u00A0"+hed+p},o))};
      const F=[T(8,ri(r,6,7),ri(r,1,3),0,0,{q:"Susayan dino suyu tam kırmızı çizgide istiyor. Depoya gereken kadar su koy, pompa suluğa bassın.",hint:"Suluğun dibinde su var. Suyun üstünden çizgiye kadar kaç parça eksik?",bul:"Su tam çizgide, afiyet olsun!"}),
        T(10,ri(r,7,9),ri(r,1,3),ri(r,2,3),0,{q:"Mavi dino da suluğa su ekleyecek. Çizgiye tam gelmesi için depoya ne kadar su koymalısın?",hint:"Dipteki suyla mavi dinonun ekleyeceği suyu topla. Çizgiye ne kadar kalıyor?",bul:"Mavi dinonun suyunu da hesaba kattın!"}),
        T(10,ri(r,5,7),ri(r,1,3),0,ri(r,2,3),{q:"Pompa çalışınca dino önce biraz içecek. İçtikten sonra su tam çizgide kalsın.",hint:"Dino içmeden hemen önce su çizginin altında mı, üstünde mi olmalı?",bul:"İçti, su yine tam çizgide!"}),
        T(12,ri(r,7,9),ri(r,1,2),ri(r,2,4),ri(r,3,5),{q:"Mavi dino su ekleyecek, turuncu dino içecek. Sonunda su tam çizgide kalsın, depoyu ayarla.",hint:"Eklenen su çizgiye yaklaştırır, içilen su uzaklaştırır. Hangisini toplar, hangisini çıkarırsın?",bul:"En zor hesap da tuttu!"})];
      if(F.some(f=>f.v<2||f.v>f.pay-2||f.hed+(f.ic||0)>f.pay)||new Set(F.map(f=>f.v)).size<4)continue;return F}throw new Error("suluk yok")},
  denet:f=>f.v<1||f.bas+(f.yard||0)+f.v-(f.ic||0)!==f.hed||f.hed+(f.ic||0)>f.pay?"kesir":null});
// =====================================================================================
// 4. sınıf 17 Şubat · ÇİKOLATA TABLETİ (cikotablet), M.4.1.6.1: tablet yalnız boydan boya çizgilerden kırılır. Çocuk onu eş parçalara böler,
// sonra dinonun payı kadar parçayı tabağa ayırır. Eş bölünen ve istenen kesri veren her çözüm doğru. Yanlışta tablet yeniden birleşir.
// 4. turda tabletin bir köşesi yenmiştir: pay bütün tablete göre hesaplanır.
// =====================================================================================
yap("cikotablet",{sinif:4,gorev:"Tableti eş parçalara böl, payı ayır",ad:["Çikolata Tableti","🍫"],serit:["#d9b48a","#b98d5b"],bekle:"Dino payını tartıyor…",
  ek:{g(f){const C=Math.min(38,180/f.w,200/f.h);return{C,X:152-f.w*C/2,Y:128-f.h*C/2}},
    parca(f,c){const X=[0].concat(c.d.map((v,i)=>v?i+1:0).filter(v=>v),[f.w]),Y=[0].concat(c.y.map((v,i)=>v?i+1:0).filter(v=>v),[f.h]),L=[];for(let j=0;j<Y.length-1;j++)for(let i=0;i<X.length-1;i++){const p={x0:X[i],x1:X[i+1],y0:Y[j],y1:Y[j+1],i,j,n:0};for(let q=p.x0;q<p.x1;q++)for(let r=p.y0;r<p.y1;r++)if(!this.yok(f,q,r))p.n++;if(p.n)L.push(p)}return L},
    yok:(f,q,r)=>!!f.yen&&q>=f.w-f.yen[0]&&r<f.yen[1]},
  bos:f=>({d:Array(f.w-1).fill(0),y:Array(f.h-1).fill(0),al:[]}),
  hazir:(f,c)=>!c.d.concat(c.y).some(v=>v)?"Önce kenardaki oklara dokun, tableti böl.":!c.al.length?"Dinonun payı için parçalara dokun.":null,
  bak(f,c){const P=this.parca(f,c),es=P.every(p=>p.n===P[0].n),pay=P.filter(p=>c.al.includes(p.i+"."+p.j)).reduce((s,p)=>s+p.n,0),ok=es&&pay*f.q_===f.p_*f.w*f.h;if(ok)f.ansTxt=(f.yen?"Bir parça "+P[0].n+" kare, ":P.length+" eş parça, ")+c.al.length+" parça alınır";return{ok,sure:ok?86:92,yan:"Pay tutmadı, tablet yeniden birleşti."}},
  down(p,S,f,c){const g=this.g(f),px=(p.x-g.X)/g.C,py=(p.y-g.Y)/g.C;
    // çizgi tutamakları: üstte dikey, solda yatay çizgiler
    if(p.y<g.Y-2&&p.y>g.Y-46){const i=Math.round(px)-1;if(i>=0&&i<f.w-1){c.d[i]=c.d[i]?0:1;c.al=[];ses("pop")}return}
    if(p.x<g.X-2&&p.x>g.X-52){const i=Math.round(py)-1;if(i>=0&&i<f.h-1){c.y[i]=c.y[i]?0:1;c.al=[];ses("pop")}return}
    if(px<0||py<0||px>=f.w||py>=f.h)return;if(!c.d.concat(c.y).some(v=>v)){soyle(S,"Önce kenardaki oklara dokun, tableti böl.");return}
    const P=this.parca(f,c).find(q=>px>=q.x0&&px<q.x1&&py>=q.y0&&py<q.y1);if(P&&!this.yok(f,Math.floor(px),Math.floor(py))){const k=P.i+"."+P.j,j=c.al.indexOf(k);j<0?c.al.push(k):c.al.splice(j,1);ses("pop")}},
  yon:(f,c)=>!c.d.concat(c.y).some(v=>v)?"Kenardaki oklara dokun, tablet bölünsün.":c.al.length?"Bütün parçalar eş mi? Pay tamam mı?":"Dinonun payı kadar parçaya dokun.",
  zemin(x,W,H){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#f3e3cb");g.addColorStop(1,"#e2c69a");x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle="rgba(170,120,60,.16)";for(let i=0;i<7;i++)x.fillRect(0,i*46,W,22);x.fillStyle="#a8743a";x.fillRect(0,252,W,H-252);x.fillStyle="#8a5a2b";x.fillRect(0,252,W,5)},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,g=this.g(f),P=this.parca(f,c),bol=c.d.concat(c.y).some(v=>v),bir=an&&!an.ok?yum((D.el-40)/30):0,ar=6*(1-bir);
    P.forEach((p,s)=>{const nX=c.d.filter(v=>v).length,nY=c.y.filter(v=>v).length,ox=(p.i-nX/2)*ar,oy=(p.j-nY/2)*ar,al=c.al.includes(p.i+"."+p.j),zip=(al&&!an?Math.abs(Math.sin(S.t/12+s))*4*a:0)+(ok&&al?Math.abs(Math.sin(D.okt/8+s))*7*a:0);
      x.save();x.translate(ox+(an&&!an.ok&&!bir?Math.sin(S.t/2+s)*1.5*a:0),oy-zip);for(let q=p.x0;q<p.x1;q++)for(let r=p.y0;r<p.y1;r++){if(this.yok(f,q,r))continue;const X=g.X+q*g.C,Y=g.Y+r*g.C;x.fillStyle=al?"#e08a2e":"#6b3a1c";x.fillRect(X,Y,g.C,g.C);x.fillStyle=al?"#f7b45c":"#8a4d28";x.beginPath();x.roundRect(X+4,Y+4,g.C-8,g.C-8,5);x.fill();x.fillStyle="rgba(255,255,255,.22)";x.beginPath();x.roundRect(X+6,Y+6,g.C-12,6,3);x.fill();x.strokeStyle=al?"#9c5a10":"#4b2510";x.lineWidth=1.6;x.strokeRect(X,Y,g.C,g.C)}x.restore()});
    if(f.yen){const X=g.X+(f.w-f.yen[0])*g.C,Y=g.Y;x.save();x.strokeStyle="rgba(107,58,28,.6)";x.lineWidth=2.4;x.setLineDash([6,5]);x.strokeRect(X+2,Y+2,f.yen[0]*g.C-4,f.yen[1]*g.C-4);x.restore();yaz(x,"yendi",X+f.yen[0]*g.C/2,Y+f.yen[1]*g.C/2,17.5,"#7a4a22","900")}
    // bıçak tutamakları
    if(!an){const tut=(X,Y,on,dik)=>{x.save();x.translate(X,Y);if(!on){const u=Math.sin(S.t/11+X*.05+Y*.05)*2.4*a;dik?x.translate(0,u):x.translate(u,0)}x.fillStyle=on?"#e5281e":"#fff7e0";x.strokeStyle="#7a4a22";x.lineWidth=2;x.beginPath();if(dik){x.moveTo(-9,-14);x.lineTo(9,-14);x.lineTo(0,8)}else{x.moveTo(-14,-9);x.lineTo(-14,9);x.lineTo(8,0)}x.closePath();x.fill();x.stroke();x.restore()};c.d.forEach((v,i)=>tut(g.X+(i+1)*g.C,g.Y-22,v,true));c.y.forEach((v,i)=>tut(g.X-28,g.Y+(i+1)*g.C,v,false))}
    // dino ve isteği
    dn(x,"dino_p",318,252,96,{zip:ok?Math.abs(Math.sin(D.okt/8))*10*a:an?0:sek(S,0,9)*a});const b={x:268,y:10,w:106,h:92};kart(x,b,"",12,{bg:"#fff",line:"#d8cff5"});yaz(x,"tabletin",b.x+53,b.y+19,17.5,"#5b3fd6","900");kesirY(x,f.p_,f.q_,b.x+53,b.y+58,{fs:23});x.save();x.fillStyle="#fff";x.beginPath();x.moveTo(b.x+30,b.y+91);x.lineTo(b.x+34,b.y+110);x.lineTo(b.x+46,b.y+91);x.fill();x.restore();
    if(D.yan)yazK(x,"?",356,150+Math.sin(S.t/9)*3,26,"#d9480f","#fff",5);
    if(ok){ucus(x,"e_2665",248,244,D.okt,3,18);ozet(x,(f.yen?"Bir parça "+P[0].n+" kare, ":P.length+" eş parça, ")+c.al.length+" parça alınır",190,287,19)}else if(!an)hap(x,"Bütün parçalar eş olmalı",170,287,18,"#7a4a22","#fff")},
  uret(r){for(let d=0;d<500;d++){const q1=sec(r,[3,4]),p1=ri(r,1,q1-1),q2=6,p2=sec(r,[1,5,2]),q3=sec(r,[8,12]),p3=sec(r,[3,5,7]),q4=8,p4=sec(r,[3,5]);if(p1===1&&p2===1||p1/q1===p2/q2)continue;
      const T=(w,h,p,q,o)=>TUR(Object.assign({w,h,p_:p,q_:q,t:"Eş parça ve kesir",a:"tablet-"+p+"."+q,ansTxt:o.yen?"Bir parça "+w*h/q+" kare, "+p+" parça alınır":q+" eş parça, "+p+" parça alınır"},o));
      return[T(4,3,p1,q1,{q:"Tableti eş parçalara böl. Sonra dinonun istediği kesir kadar parçaya dokun.",hint:"Payda, bütünün kaç eş parçaya bölüneceğini söyler. Pay, kaç parça alınacağını.",bul:"Eş parçalar, tam pay!"}),
        T(6,4,p2,q2,{q:"Dino daha büyük bir tablet getirdi. Onu da eş parçalara böl, istediği payı ayır.",hint:"Önce kaç eş parça gerektiğine bak. Hem dikey hem yatay bölebilirsin.",bul:"Büyük tablette de payını aldı!"}),
        T(6,4,p3,q3,{q:"Parçalar küçülüyor! Aynı boy tableti yeni kesre göre böl ve payı ayır.",hint:"Tablette 24 kare var. Bir eş parçaya kaç kare düşeceğini bul.",bul:"Küçük parçalarla da oldu!"}),
        T(6,4,p4,q4,{yen:[6,1],q:"Tabletin üst sırası yenmiş. Dinonun payı bütün tablete göre. Kalanı eş parçalara böl, payı ayır.",hint:"Yenen kareler de bütüne dahil. Bir parçanın kaç kare olduğunu bütün tabletten bul.",bul:"Yenen kısmı da hesaba kattın!"})]}throw new Error("tablet yok")},
  denet:f=>f.w*f.h%f.q_?"bölünmüyor":f.yen&&f.p_/f.q_>1-f.yen[0]*f.yen[1]/(f.w*f.h)?"pay büyük":null});
// =====================================================================================
// 4. sınıf 18 Şubat · KESİR PİSTİ (kesirdog), M.4.1.6.1: üç kulvar farklı sayıda eş parçaya ayrılmış; her dino kendi levhasındaki kesre sürüklenir.
// Levhada gidilen değil bitişe KALAN yol yazar (2 Şubat dogru'dan farkı budur); 2. turda üçü yarı yolda buluşur, 4. turda pist iki bütündür. Yanlışta düdük çalmaz, hangi dino olduğu söylenmez.
// =====================================================================================
const KP_R=["dino_r","dino_b","dino_g"],KP_C=["#c92a2a","#1864ab","#2b8a3e"];
yap("kesirdog",{sinif:4,gorev:"Koşucuları doğru çizgiye götür",ad:["Kesir Pisti","🏁"],serit:["#a8d070","#7fb552"],bekle:"Hakem çizgilere bakıyor…",
  ek:{kay(p,S,f,c){const i=S.tut.i,v=clamp(Math.round((p.x-S.tut.dx-this.X0)/(this.X1-this.X0)*f.kul[i].par),0,f.kul[i].par);if(v!==c.v[i]){c.v[i]=v;tin(300+v*25,.04)}},X0:76,X1:362,ky:i=>86+i*80,px(f,i,v){return this.X0+v*(this.X1-this.X0)/f.kul[i].par}},
  bos:f=>({v:f.kul.map(()=>0)}),
  hazir:(f,c)=>c.v.includes(0)?"Önce üç dinoyu da kulvarında sürükle.":null,
  bak(f,c){const ok=c.v.every((v,i)=>v===f.kul[i].cev);return{ok,sure:ok?70:92,yan:"Bayrak kalkmadı, yarış başlamadı. Çizgileri yeniden say."}},
  down(p,S,f,c){for(let i=0;i<3;i++)if(p.y>this.ky(i)-62&&p.y<this.ky(i)+22&&p.x>50){const px=this.px(f,i,c.v[i]);S.tut={i,dx:Math.abs(p.x-px)<30?p.x-px:0};this.kay(p,S,f,c);return}},
  move(p,S,f,c){if(S.tut)this.kay(p,S,f,c)},up(p,S){S.tut=null},
  yon:(f,c)=>c.v.every(v=>!v)?"Dinoyu tut, kulvarında sürükle.":"Her kulvarın parçalarını ayrı say.",
  zemin(x,W,H,f){x.fillStyle="#a5cf72";x.fillRect(0,0,W,H);x.fillStyle="rgba(70,120,40,.3)";for(let i=0;i<40;i++)x.fillRect(8+(i*83)%(W-22),(i*47)%320,5,2);
    f.kul.forEach((k,i)=>{const y=this.ky(i);x.fillStyle="#d9805a";x.fillRect(48,y-22,W-56,42);x.fillStyle="#fff";x.fillRect(48,y-23,W-56,2.4);x.fillRect(48,y+19,W-56,2.4);
      for(let v=0;v<=k.par;v++){const X=this.px(f,i,v),b=v===0||v%k.q===0;x.fillStyle=b?"#fff":"rgba(255,255,255,.85)";x.fillRect(X-(b?2.6:1.4),y-22,b?5.2:2.8,42)}
      yaz(x,"0",this.X0,y+32,17.3,"#1f3d12","900");yaz(x,"1",this.px(f,i,k.q),y+32,17.3,"#1f3d12","900");if(k.par>k.q)yaz(x,"2",this.X1,y+32,17.3,"#1f3d12","900")})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok;
    f.kul.forEach((k,i)=>{const y=this.ky(i),px=this.px(f,i,c.v[i]);const L={x:6,y:y-31,w:41,h:58};kart(x,L,"",12,{bg:"#fffdf2",line:KP_C[i],lw:3});if(k.ym)yaz(x,"yarı",26.5,y-1,17.5,KP_C[i],"900");else if(k.kala){kesirY(x,k.kp,k.q,26.5,y-10,{fs:17.3,tam:k.tam,col:KP_C[i]})}else kesirY(x,k.p,k.q,26.5,y-2,{fs:18,tam:k.tam,col:KP_C[i]});if(k.kala)yaz(x,"kala",26.5,y+17,16.5,KP_C[i],"900");
      x.save();x.fillStyle="rgba(255,255,255,.35)";x.fillRect(px-3,y-22,6,42);x.restore();const tut=S.tut&&S.tut.i===i;dn(x,KP_R[i],px+(D.yan?Math.sin(S.t/3+i)*2:0),y+11,tut?58:50,{sag:true,yur:tut?S.t/3:null,zip:ok?Math.abs(Math.sin(D.okt/7+i))*12*a:an?0:sek(S,i,7)*a});
      if(!c.v[i]&&!an){const u=(S.t%110)/110;x.save();x.globalAlpha=(1-u)*.9;x.strokeStyle="#fff";x.lineWidth=4;x.lineCap="round";for(let q=0;q<3;q++){const X=px+34+q*14+u*10;x.beginPath();x.moveTo(X,y-8);x.lineTo(X+7,y);x.lineTo(X,y+8);x.stroke()}x.restore()}});
    if(an&&an.ok||ok){const u=yum(D.el/30);spr(x,"e_1f3c1",346,20-u*2,34,{rot:Math.sin(S.t/4)*.35*a})}else spr(x,"e_1f3c1",346,20,30,{rot:Math.sin(S.t/22)*.1*a});
    if(ok)ozet(x,f.ansTxt,190,305,17.5)},
  uret(r){for(let d=0;d<4000;d++){const Q=karis(r,[4,5,6,8]).slice(0,3),Y=karis(r,[4,6,8,10]).slice(0,3),B=karis(r,[5,6,8,9,10]).slice(0,3),C=karis(r,[3,4,5]);
      const kal=(q,kp,o)=>Object.assign({q,kp,kala:1,par:q,cev:q-kp,p:q-kp},o||{}),k1=Q.map((q,i)=>kal(q,i===2?2:1)),k3=B.map(q=>kal(q,ri(r,2,q-2)));
      const m0=ri(r,1,C[0]-1),m1=ri(r,1,C[1]-1),m2=ri(r,1,C[2]-1),k4=karis(r,[{q:C[0],kp:C[0]+m0,g:C[0]+m0},{q:C[1],kp:m1,tam:1,g:C[1]+m1},{q:C[2],kp:m2,g:m2}]).map(k=>({q:k.q,kp:k.kp,tam:k.tam,kala:1,par:2*k.q,cev:2*k.q-k.g,p:2*k.q-k.g}));
      const ay=(L,m)=>new Set(L.map(k=>k.cev)).size>=m&&!L.some(k=>k.cev<1);if(!ay(k1,2)||!ay(k3,3)||!ay(k4,3)||k3.filter(k=>k.kp*2===k.q).length||new Set(k3.map(k=>k.kp)).size<2)continue;
      const T=(kul,o)=>TUR(Object.assign({kul,t:"Kesri sayı doğrusunda bulma",a:"pist-"+kul.map(k=>k.cev).join(".")},o)),yz=L=>"kalan "+L.map(k=>(k.tam?k.tam+" tam ":"")+k.kp+"/"+k.q).join(", ");
      return[T(k1,{q:"Levhalar bitişe ne kadar yol kaldığını yazıyor. Dinoları kalan yola göre yerleştir, yarış başlasın.",hint:"Levhada giden değil, kalan yol yazıyor. Saymaya hangi uçtan başlamalısın?",ansTxt:yz(k1),bul:"Yarış başlıyor!"}),
        T(Y.map(q=>({q,p:q/2,par:q,cev:q/2,ym:1})),{q:"Mola yeri her kulvarda yolun tam yarısı. Üç dinoyu da kendi kulvarının ortasına götür.",hint:"Parça sayıları farklı. Her kulvarda iki yanda eşit parça kalmalı.",ansTxt:"Üçü de tam yarı yolda",bul:"Üçü yan yana, mola zamanı!"}),
        T(k3,{q:"Moladan sonra parça sayıları değişti. Kalan yolları yeniden oku, dinoları yerleştir.",hint:"Payda kulvardaki bütün parçalar, pay bitişe kalan parçalar.",ansTxt:yz(k3),bul:"Bitişe az kaldı!"}),
        T(k4,{q:"Pist uzadı, bitiş artık 2'de. Kalan yolda bileşik ve tam sayılı kesir var, dinoları yerleştir.",hint:"1 yazan çizgi bitişe tam 1 bütün uzakta. Kalan yol 1'den çok mu, az mı?",ansTxt:yz(k4),bul:"İki bütünde de doğru yerdeler!"})]}throw new Error("pist yok")},
  denet:f=>f.kul.some(k=>k.cev<1||k.cev>k.par)?"yer":null});
// =====================================================================================
// 4. sınıf 21 Şubat · YUMURTA KESRİ (cokluk), M.4.1.6.3: yumurtaların bir kesri üşüyor; çocuk battaniyeyi tam o kadar yumurtanın üstüne çeker.
// Yumurta sayısı sahnede sayılır; örtülen sayı yazmaz. Yanlışta battaniye kayar. 4. turda önce bir kesir çatlar, kalanın kesri örtülür.
// =====================================================================================
yap("cokluk",{sinif:4,gorev:"Üşüyen yumurtaları battaniyeyle ört",ad:["Yumurta Kesri","🥚"],serit:["#a8d070","#7fb552"],bekle:"Anne dino yumurtaları yokluyor…",silAd:"↩ Topla",
  ek:{U:8,yr(f,i){return{x:36+(i%8)*44,y:92+Math.floor(i/8)*44}},
    ind(f,p){const r=clamp(Math.floor((p.y-92+26)/44),0,Math.ceil(f.n/8)-1),c=clamp(Math.floor((p.x-14)/44),0,7);return clamp(r*8+c+1,0,f.n)}},
  bos:()=>({k:0}),
  hazir:(f,c)=>c.k?null:"Önce battaniyeyi yumurtaların üstüne çek.",
  bak(f,c){const ok=c.k===f.cev;return{ok,sure:ok?84:94,yan:"Battaniye kaydı, sayı tutmadı."}},
  down(p,S,f,c){if(p.y<62||p.y>318)return;if(p.x<16&&p.y<120){c.k=0;return}S.tut=1;c.k=this.ind(f,p);ses("pop")},
  move(p,S,f,c){if(!S.tut||p.y<50)return;const k=this.ind(f,p);if(k!==c.k){c.k=k;tin(280+k*8,.03)}},up(p,S){S.tut=null},
  yon:(f,c)=>c.k?"Kaç yumurta örttün? Kendin say.":"Battaniyeyi ilk yumurtadan başlayarak çek.",
  zemin(x,W,H){manzara(x,W,H,{ufuk:58,gok:["#cfe3f2","#f2f6fb"],tepe:["#d7e3d2","#bcd0b0"],tb:16,yer:["#e6d3a3","#c9ad72"],leke:"rgba(130,95,40,.22)"})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,kay=an&&!an.ok?yum((D.el-34)/34):0;
    // kar taneleri: hava soğuk
    if(f.kar)for(let i=0;i<9;i++){const u=12+((S.t*.5+i*47)%318);spr(x,"e_2744",(i*43+18+Math.sin(S.t/30+i)*10*a)%372,u,13+(i%3)*3,{al:.55})}
    const w={x:96,y:4,w:214,h:52};if(!ok){kart(x,w,"",12,{bg:"#fff",line:"#d8cff5"});if(f.once){yaz(x,"kalanın",w.x+48,w.y+27,17.5,"#22314d","900")}else yaz(x,"hepsinin",w.x+48,w.y+27,17.5,"#22314d","900");kesirY(x,f.p,f.q_,w.x+108,w.y+26,{fs:18,col:"#5b3fd6"});yaz(x,"üşüyor",w.x+165,w.y+27,17.5,"#22314d","900")}
    dn(x,"dino_p",46,58,54,{sag:true,zip:ok?Math.abs(Math.sin(D.okt/8))*6*a:an?0:sek(S,0,4)*a});
    if(f.yav)for(let i=0;i<f.yav;i++)dn(x,["dino_g","dino_o","dino_b"][i%3],190+(i-(f.yav-1)/2)*27,308,25,{sag:i%2===0,zip:Math.max(0,Math.sin(S.t/9+i*1.3))*4*a});
    const n=f.n;
    for(let i=0;i<n;i++){const q=this.yr(f,i),ort=i<c.k&&!kay;let t=ort||ok?0:Math.sin(S.t/2+i*1.7)*1.3*a*(Math.sin(S.t/40+i)>.2?1:0);x.fillStyle="rgba(110,75,30,.3)";x.beginPath();x.ellipse(q.x,q.y+18,16,5,0,0,PI2);x.fill();yumurta(x,q.x+t,q.y+18,33)}
    // battaniye: satır satır kaplar
    if(c.k){const k=c.k,sat=Math.ceil(k/8);x.save();x.globalAlpha=(1-kay)*.93;x.translate(kay*30,kay*90);x.beginPath();for(let r=0;r<sat;r++){const m=r<sat-1?8:k-8*(sat-1),q=this.yr(f,r*8);x.roundRect(q.x-22,q.y-21,m*44,43.5,r===sat-1?[0,9,9,9]:4)}x.fillStyle="#e8590c";x.fill();x.save();x.clip();x.globalAlpha*=.5;x.strokeStyle="#ffd8a8";x.lineWidth=5;for(let i=-6;i<22;i++){x.beginPath();x.moveTo(i*26+Math.sin(S.t/18)*2*a,60);x.lineTo(i*26+120,320);x.stroke()}x.restore();x.strokeStyle="#a33a00";x.lineWidth=2.5;x.stroke();x.restore();
      if(!kay&&!ok){const q=this.yr(f,k-1);x.save();x.fillStyle="#fff";x.strokeStyle="#7c5cff";x.lineWidth=3;x.beginPath();x.arc(q.x+20,q.y+16,8,0,PI2);x.fill();x.stroke();x.restore()}
      if(ok)for(let i=0;i<k;i++){const q=this.yr(f,i),u=yum((D.okt-i*2)/14);if(u>0){x.save();x.globalAlpha=u;spr(x,"hr_egg",q.x,q.y+2-Math.abs(Math.sin(D.okt/9+i*.5))*4*a,33,{yon:"h"});x.restore()}}}
    if(!c.k&&!an){const q=this.yr(f,0),u=(S.t%130)/130;x.save();x.globalAlpha=(1-u)*.8;x.fillStyle="rgba(232,89,12,.45)";x.beginPath();x.roundRect(q.x-22,q.y-21,44+u*130,43,8);x.fill();x.restore();spr(x,"e_1f446",q.x+20+u*130,q.y+24,28)}
    if(ok){ucus(x,"e_2665",350,308,D.okt,3,20);ozet(x,f.ansTxt,214,30,18)}},
  uret(r){for(let d=0;d<4000;d++){const q1=sec(r,[3,4,5]),n1=q1*ri(r,4,7),q2=sec(r,[3,4,5,6]),n2=q2*ri(r,4,8),p2=ri(r,2,q2-1),q3=sec(r,[5,6,8,10]),n3=q3*ri(r,3,6),p3=ri(r,3,q3-2),q0=sec(r,[3,4]),m0=ri(r,9,13)*q0,cat=m0/q0,kal=m0-cat,q4=sec(r,[4,5,6]),p4=ri(r,2,q4-1);
      if(n1<15||n1>24||n1%8===0||n2<24||n2>32||n3<30||n3>40||kal%q4||kal<20||kal>32||q4===q3||q1===q2||q2===q3||n1/q1===n2/q2*p2)continue;const c4=kal/q4*p4;
      const T=(n,p,q_,o)=>TUR(Object.assign({n,p,q_,cev:n/q_*p,t:"Bir çokluğun kesri",a:"ortu-"+n/q_*p,ansTxt:n+" ÷ "+q_+(p>1?" × "+p:"")+" = "+n/q_*p+" yumurta"},o));
      return[T(n1,1,q1,{q:"Yumurtaların bir kısmı üşüyor. Battaniyeyi tam o kadar yumurtanın üstüne çek.",hint:"Bütün yumurtaları say. Payda onları kaç eş gruba ayırıyor?",bul:"Üşüyen yumurtalar ısındı!"}),
        T(n2,p2,q2,{q:"Yuvaya yeni yumurtalar geldi, soğuk arttı. Üşüyenlerin hepsini ört, fazlasını örtme.",hint:"Bir grupta kaç yumurta var? Pay, kaç grubun üşüdüğünü söyler.",bul:"Battaniye tam yetti!"}),
        T(n3,p3,q3,{kar:1,q:"Kar başladı, yumurtalar daha da çoğaldı. Kesre göre üşüyenleri bul ve ört.",hint:"Her sırada 8 yumurta var, saymak kolay. Sonra eş grupları düşün.",bul:"Karda bile sıcacıklar!"}),
        T(kal,p4,q4,{once:1,kar:1,yav:cat,q:m0+" yumurtanın 1/"+q0+"'i çatladı, yavrular çıktı. Kalan yumurtaların levhadaki kesrini ört.",hint:"Yuvada kalan yumurtaları say. Kesri çatlayanlar dahil değil, kalanlar üzerinden hesapla.",bul:"Yavrular da yumurtalar da güvende!"})]}throw new Error("çokluk yok")},
  denet:f=>f.n%f.q_||f.cev!==f.n/f.q_*f.p||f.n>40?"kesir":null});
// =====================================================================================
// 4. sınıf 25 Şubat · KESİR YARIŞI (birim), M.4.1.6.2, 4.1.6.4: pist sisli; dinoların gittiği yol yalnız levhalarında kesirle yazar. Çocuk sıralamayı
// karşılaştırarak bulur, madalyaları takar. Paydaları eşit, birim kesir, kalan yol, bileşik ve tam sayılı. Yanlışta sis kalkmaz.
// =====================================================================================
yap("birim",{sinif:4,gorev:"Sisli yarışın sıralamasını bul",ad:["Kesir Yarışı","🏅"],serit:["#a8d070","#7fb552"],bekle:"Sis kalkıyor mu…",
  ek:{ky:(f,i)=>{const n=f.kos.length,h=232/n;return{x:4,y:8+i*h,w:372,h:h-5}},md(i){return{x:52+i*70,y:248,w:66,h:62}}},
  bos:f=>({m:f.kos.map(()=>null),sec:0}),
  hazir:(f,c)=>c.m.includes(null)?"Önce her dinoya sırasını ver.":null,
  bak(f,c){const ok=c.m.every((s,i)=>s===f.kos[i].s);return{ok,sure:ok?96:94,yan:"Sis kalkmadı, sıralama tutmadı."}},
  down(p,S,f,c){const n=f.kos.length;for(let i=0;i<n;i++)if(hit(p,this.md(i),3)){const j=c.m.indexOf(i);if(j>=0)c.m[j]=null;c.sec=i;ses("pop");return}
    for(let i=0;i<n;i++)if(hit(p,this.ky(f,i))){if(c.m[i]!=null){c.sec=c.m[i];c.m[i]=null;ses("pop");return}if(c.sec==null)return;c.m[i]=c.sec;S.vur={i,t:S.t};let s=null;for(let k=0;k<n;k++)if(!c.m.includes(k)){s=k;break}c.sec=s;ses("pop");return}},
  yon:(f,c)=>c.sec!=null?(c.sec+1)+". olan dinonun kulvarına dokun.":"Madalyaya dokunursan geri alırsın.",
  zemin(x,W,H,f){x.fillStyle="#a5cf72";x.fillRect(0,0,W,H);f.kos.forEach((k,i)=>{const b=this.ky(f,i);x.fillStyle=i%2?"#d9805a":"#cf7450";x.fillRect(b.x,b.y,b.w,b.h);x.fillStyle="#fff";x.fillRect(b.x,b.y-1,b.w,2);x.fillRect(b.x,b.y+b.h-1,b.w,2)});x.fillStyle="#8a5526";x.beginPath();x.roundRect(6,243,368,70,12);x.fill();x.fillStyle="#b87c42";x.beginPath();x.roundRect(9,243,362,66,10);x.fill()},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this,n=f.kos.length,ac=an&&an.ok?yum((D.el-8)/34):0,RN=["dino_r","dino_b","dino_g","dino_p"],MC=[["#ffd43b","#a87400"],["#dee2e6","#6b7280"],["#e8a86b","#8a4b14"],["#c0a7ea","#5b3fd6"]];
    f.kos.forEach((k,i)=>{const b=T.ky(f,i),X0=108,X1=304,gy=b.y+b.h-5,kos=an&&an.ok?yum((D.el-14)/62):0,px=X0+(X1-X0)*(k.d/f.uz)*kos;
      // bitiş ve çizgi
      x.fillStyle="#fff";for(let q=0;q<4;q++){x.fillStyle=q%2?"#222":"#fff";x.fillRect(X1+20,b.y+q*b.h/4,7,b.h/4)}
      if(ac>0){x.save();x.globalAlpha=ac*.85;x.strokeStyle="#ffe8a3";x.lineWidth=5;x.beginPath();x.moveTo(X0,gy-3);x.lineTo(px,gy-3);x.stroke();x.restore();dn(x,RN[i],px,gy,Math.min(44,b.h-6),{sag:true,golge:false,yur:!ok?S.t/3:null,zip:ok?Math.abs(Math.sin(D.okt/7+i))*4*a:0})}
      else spr(x,RN[i],X0+16+Math.sin(S.t/11+i*2)*3*a,gy-b.h/2+4,Math.min(40,b.h-8),{flip:true});
      if(ac<1)for(let q=0;q<5;q++)spr(x,"hr_cloud",158+q*42+Math.sin(S.t/20+q+i*2)*9*a,b.y+b.h/2+(q%2?5:-4),74,{yon:"w",al:1-ac});
      const L={x:b.x+4,y:b.y+2,w:k.kala?82:70,h:b.h-4};kart(x,L,"",12,{bg:"#fffdf2",line:["#c92a2a","#1864ab","#2b8a3e","#7b2cbf"][i],lw:3});kesirY(x,k.p,k.q,L.x+(k.kala?20:35),L.y+L.h/2,{fs:17.3,tam:k.tam});if(k.kala)yaz(x,"kaldı",L.x+55,L.y+L.h/2+1,17.3,"#a34a00","900");
      if(c.m[i]!=null){const s=c.m[i],M=MC[s],v=S.vur&&S.vur.i===i?Math.max(0,1-(S.t-S.vur.t)/9)*8:0,don=an&&!an.ok?yum((D.el-50)/26):0,mx=ara(ok?356:334,T.md(s).x+33,don),my=ara(b.y+b.h/2,279,don);x.save();x.fillStyle=M[0];x.strokeStyle=M[1];x.lineWidth=3;x.beginPath();x.arc(mx,my-v,19,0,PI2);x.fill();x.stroke();x.restore();yaz(x,s+1+".",mx+1,my-v+1,20,"#3b2a14","900")}});
    for(let i=0;i<n;i++){const b=T.md(i),m=orta(b),yok=c.m.includes(i);if(ok||(D.yan&&yok))continue;x.save();x.globalAlpha=yok?.28:1;x.fillStyle="#e5281e";x.beginPath();x.moveTo(m.x-12,b.y+1);x.lineTo(m.x+12,b.y+1);x.lineTo(m.x+5,b.y+20);x.lineTo(m.x-5,b.y+20);x.fill();x.fillStyle=MC[i][0];x.strokeStyle=MC[i][1];x.lineWidth=3;x.beginPath();x.arc(m.x,m.y+8+(yok||an?0:Math.sin(S.t/12+i)*1.6*a),20,0,PI2);x.fill();x.stroke();yaz(x,i+1+".",m.x+1,m.y+9,20,"#3b2a14","900");x.restore();if(c.sec===i&&!an)secHalka(x,S,b)}
    if(ok){ucus(x,"hr_star",346,304,D.okt,3,20);ozet(x,f.ansTxt,190,278,17.5)}},
  uret(r){for(let d=0;d<2000;d++){const q1=sec(r,[7,8,9,10]),P1=karis(r,Array.from({length:q1-1},(_,i)=>i+1)).slice(0,3),Q2=karis(r,[2,3,4,5,6,8,10]).slice(0,4),Q3=karis(r,[3,4,5,6,8,10]).slice(0,4),q4=sec(r,[4,5,6]);
      const k4=karis(r,[{p:ri(r,1,q4-1),q:q4},{p:q4+ri(r,1,q4-2),q:q4},{tam:1,p:ri(r,1,q4-1),q:q4},{p:2*q4-1,q:q4}]);k4.forEach(k=>k.d=(k.tam||0)+k.p/k.q);if(new Set(k4.map(k=>Math.round(k.d*60))).size<4)continue;
      const T=(kos,uz,o)=>{const L=kos.slice().sort((m,n)=>n.d-m.d);kos.forEach(k=>k.s=L.indexOf(k));return TUR(Object.assign({kos,uz,t:"Kesirleri karşılaştırma",a:"yaris-"+kos.map(k=>k.s).join(""),ansTxt:(kos[0].kala?"En az yolu kalan önde: ":"")+L.map(kesT).join(kos[0].kala?", ":" > ")},o))};
      return[T(P1.map(p=>({p,q:q1,d:p/q1})),1,{q:"Pist sisli. Levhada yolun ne kadarını koştukları yazıyor. Sıralamayı bul, madalyaları tak.",hint:"Paydalar eşit, parçalar aynı boyda. Kim daha çok parça koşmuş?",bul:"Sis kalktı, sıralama doğru!"}),
        T(Q2.map(q=>({p:1,q,d:1/q})),1,{q:"Yeni yarışta her dino yolun birim kesri kadar koştu. Dört madalyayı da doğru dinoya tak.",hint:"Yol az parçaya bölünürse bir parça büyük olur.",bul:"En büyük birim kesir önde!"}),
        T(Q3.map(q=>({p:1,q,kala:1,d:1-1/q})),1,{q:"Bu kez levhada bitişe kalan yol yazıyor. Kim önde? Madalyaları ona göre tak.",hint:"Levhada koşulan değil, kalan yol var. Bitişe en yakın kim?",bul:"Kalan yola bakmayı bildin!"}),
        T(k4,2,{q:"Yarış iki tur sürüyor. Bileşik ve tam sayılı kesirleri karşılaştır, madalyaları tak.",hint:"1 turu geçenler hangileri? Paydalar eşit, parçaları karşılaştır.",bul:"İki turluk yarış da çözüldü!"})]}throw new Error("yarış yok")},
  denet:f=>new Set(f.kos.map(k=>Math.round(k.d*2520))).size<f.kos.length||f.kos.some(k=>k.d<=0||k.d>f.uz)?"yarış":null});
// =====================================================================================
// 4. sınıf 28 Şubat · KESİR EŞLEŞTİR (kesires), M.4.1.6.1: müze vitrinlerindeki eş parçalı nesnelerin altına kesir yazısı ve okunuşu takılır.
// 1. tur yalnız yazı, 2. tur yalnız okunuş, 3. tur ikisi birden, 4. turda etiket boyanmayan kısmı anlatır. Yanlışta levhalar düşer, hangisi olduğu söylenmez.
// =====================================================================================
const KE_S=["sıfır","bir","iki","üç","dört","beş","altı","yedi","sekiz","dokuz","on"],KE_D={2:"ikide",3:"üçte",4:"dörtte",5:"beşte",6:"altıda",8:"sekizde",9:"dokuzda",10:"onda"};
yap("kesires",{sinif:4,gorev:"Vitrinlere doğru kesir levhalarını tak",ad:["Kesir Eşleştir","🏛️"],serit:["#c0b7a4","#948a76"],bekle:"Müze müdürü levhaları okuyor…",
  ek:{kay:f=>f.vit.length<3?62:0,vt(i,f){return{x:5+this.kay(f)+i*124.5,y:4,w:121,h:104}},yv(f,k){const t=f.yv[k].t;return{x:11+this.kay(f)+f.yv[k].v*124.5,y:t&&f.cift?163:112,w:109,h:t?40:48}},lv(f,j){return{x:5+(j%3)*124.5,y:210+Math.floor(j/3)*53,w:121,h:50}},
    sekil(x,b,s,t,ok){const cx=b.x+b.w/2,cy=b.y+51,R=41,A=PI2/s.q;for(let k=0;k<s.q;k++){const on=s.bo.includes(k);x.fillStyle=on?s.c:"#fffaf0";x.strokeStyle="#4a3b2a";x.lineWidth=2.2;x.beginPath();
      if(s.tur===0){x.moveTo(cx,cy);x.arc(cx,cy,R,-Math.PI/2+k*A,-Math.PI/2+(k+1)*A);x.closePath()}
      else if(s.tur===1){const sut=s.q>5?Math.ceil(s.q/2):s.q,sat=s.q>5&&s.q%2===0?2:1,m=sat>1?s.q/2:s.q,w=100/m,h=sat>1?34:62;x.rect(cx-50+(k%m)*w,cy-(sat>1?34:31)+Math.floor(k/m)*h,w,h)}
      else{const w=100/s.q;x.roundRect(cx-50+k*w+1,cy-34+Math.sin(t/12+k)*2,w-2,66,5)}
      x.fill();x.stroke()}}},
  bos:f=>({y:f.yv.map(()=>null),sec:null}),
  hazir:(f,c)=>c.y.includes(null)?"Önce bütün boş yerlere levha tak.":null,
  bak(f,c){const ok=c.y.every((j,k)=>{const l=f.lev[j],v=f.vit[f.yv[k].v],p=f.bos_?v.q-v.p:v.p;return l.t===f.yv[k].t&&l.p===p&&l.q===v.q});return{ok,sure:ok?70:94,yan:"Levhalar düştü. Vitrinleri yeniden incele."}},
  down(p,S,f,c){for(let j=0;j<f.lev.length;j++)if(!c.y.includes(j)&&hit(p,this.lv(f,j),1)){c.sec=c.sec===j?null:j;ses("pop");return}
    for(let k=0;k<f.yv.length;k++)if(hit(p,this.yv(f,k),2)){if(c.y[k]!=null){c.sec=c.y[k];c.y[k]=null;ses("pop");return}if(c.sec==null){soyle(S,"Önce alttan bir levha seç.");return}if(f.lev[c.sec].t!==f.yv[k].t){soyle(S,f.yv[k].t?"Buraya okunuş levhası gelir.":"Buraya kesir yazısı gelir.");return}c.y[k]=c.sec;S.vur={k,t:S.t};c.sec=null;ses("pop");return}},
  yon:(f,c)=>c.sec!=null?"Şimdi uygun boş yere dokun.":c.y.some(v=>v!=null)?"Levhaya dokunursan geri alırsın.":"Bir levha seç, vitrinin altına tak.",
  zemin(x,W,H,f){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#d3e2e8");g.addColorStop(1,"#b3c8d1");x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle="#a8743a";x.fillRect(0,207,W,H-207);x.fillStyle="#8a5a2b";x.fillRect(0,205,W,4);f.vit.forEach((v,i)=>{const b=this.vt(i,f);x.fillStyle="#6b4a2b";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,8);x.fill();x.fillStyle="#eaf5fa";x.beginPath();x.roundRect(b.x+4,b.y+4,b.w-8,b.h-10,6);x.fill()})},
  ciz(x,S,f,c,D){const a=D.a,an=D.an,ok=D.ok,T=this,dus=an&&!an.ok?yum((D.el-44)/34):0;
    f.vit.forEach((v,i)=>{const b=T.vt(i,f);T.sekil(x,b,v,S.t*a,ok);const u=((S.t*1.5+i*60)%260)/260*170-30;x.save();x.beginPath();x.roundRect(b.x+4,b.y+4,b.w-8,b.h-10,6);x.clip();x.globalAlpha=.38;x.fillStyle="#fff";x.beginPath();x.moveTo(b.x+u,b.y);x.lineTo(b.x+u+20,b.y);x.lineTo(b.x+u-14,b.y+b.h);x.lineTo(b.x+u-34,b.y+b.h);x.fill();x.restore();if(ok){x.save();x.globalAlpha=.3;x.fillStyle="#ffe066";x.beginPath();x.roundRect(b.x+4,b.y+4,b.w-8,b.h-10,6);x.fill();x.restore()}});
    const lev=(j,q,se)=>{const l=f.lev[j];kart(x,q,"",12,{bg:ok?"#d3f9d8":"#fff7d6",line:se?"#7c5cff":"#a8743a",lw:se?3.6:2.4});if(l.t){const y=KE_D[l.q]+" "+KE_S[l.p],w=yazW(x,y,18,"900");yaz(x,y,q.x+q.w/2,q.y+q.h/2+1,w>q.w-8?17.2:18,"#22314d","900")}else kesirY(x,l.p,l.q,q.x+q.w/2,q.y+q.h/2-1,{fs:17.3})};
    f.yv.forEach((y,k)=>{const b=T.yv(f,k),j=c.y[k];if(j==null||dus>=1){x.save();x.strokeStyle=c.sec!=null&&f.lev[c.sec].t===y.t?"#7c5cff":"#6b7a86";x.lineWidth=2.6;x.setLineDash([7,5]);x.lineDashOffset=-S.t/4*a;x.fillStyle="rgba(255,255,255,.45)";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();x.stroke();x.restore();if(j==null)yaz(x,y.t?"okunuşu":f.bos_?"boyasız":"kesri",b.x+b.w/2,b.y+b.h/2+1,17.5,"#5b6673","800")}
      if(j!=null){const e=T.lv(f,j),v=S.vur&&S.vur.k===k?Math.max(0,1-(S.t-S.vur.t)/9)*10:0;lev(j,{x:ara(b.x,e.x,dus),y:ara(b.y,e.y,dus)-v+(ok?-Math.abs(Math.sin(D.okt/8+k))*3*a:0),w:ara(b.w,e.w,dus),h:ara(b.h,48,dus)},false)}});
    f.lev.forEach((l,j)=>{if(ok||c.y.includes(j))return;const b=T.lv(f,j),se=c.sec===j;lev(j,{x:b.x,y:b.y-(an?0:Math.max(0,Math.sin(S.t/14+j*1.3))*2.4*a),w:b.w,h:48},se)});
    if(!f.cift){dn(x,"dino_p",190+Math.sin(S.t/50)*130*a,205,38,{sag:Math.cos(S.t/50)>0,yur:S.t/5,golge:false,zip:ok?Math.abs(Math.sin(D.okt/8))*6*a:0})}
    if(ok){ucus(x,"hr_star",346,306,D.okt,3,22);ozet(x,f.ansTxt,190,252,19)}},
  uret(r_){const ham=r=>{const R=["#f08c3a","#4dabf7","#69b34c"];for(let d=0;d<3000;d++){const vit=(Q,es)=>karis(r,Q).slice(0,3).map((q,i)=>{const p=ri(r,1,q-1),n=karis(r,Array.from({length:q},(_,k)=>k)).slice(0,p);return{q,p,bo:n,tur:[0,1,2][(i+es)%3],c:R[i]}});
      const V=[vit([4,5,6,8],0),vit([3,5,6,8,9],1),vit([5,6,8,10],2),vit([5,6,8,9],0)];if(V.some((L,t)=>L.some(v=>v.p*2===v.q||(t===3&&(v.p<2||v.q-v.p<1))||(v.tur===2&&v.q>8)||(v.tur===1&&v.q>5&&v.q%2)||(v.p===1&&t>1))||new Set(L.map(v=>v.p+"/"+v.q)).size<3)||V[3].every(v=>v.q-v.p===1))continue;
      const KD=new Set([2,3,4,5,6,8,9,10]),cel=(p,q)=>KD.has(p)&&q<=10&&q>0&&r()<.4?[q,p]:[q-p,q];
      const T=(L,tip,bos_,o)=>{const yv=[],lev=[];const cift=tip.length>1,D=cift&&tip[2]?L.slice(0,2):L;D.forEach((v,i)=>tip.slice(0,2).forEach(t=>{yv.push({v:i,t});lev.push({t,p:bos_?v.q-v.p:v.p,q:v.q})}));const var_=(t,p,q)=>lev.some(l=>l.t===t&&l.p===p&&l.q===q);
        if(!cift)D.forEach(v=>{let[p,q]=cel(v.p,v.q);if(var_(tip[0],p,q)||p===q)[p,q]=[v.p===1?2:v.p-1,v.q];if(!var_(tip[0],p,q))lev.push({t:tip[0],p,q})});else if(tip[2])D.slice(0,1).forEach(v=>[0,1].forEach(t=>{if(!var_(t,v.q-v.p,v.q))lev.push({t,p:v.q-v.p,q:v.q})}));
        const dog=D.map(v=>bos_?{p:v.q-v.p,q:v.q}:v);return TUR(Object.assign({vit:D,yv,lev:karis(r,lev),cift,bos_:bos_?1:0,t:"Kesri okuma ve yazma",a:"levha-"+dog.map(v=>v.p+"."+v.q).join("-"),ansTxt:dog.map(kesT).join(", ")+" takıldı"},o))};
      const F=[T(V[0],[0],0,{q:"Vitrindeki her nesne eş parçalara bölünmüş. Boyalı kısmı anlatan kesri altına tak.",hint:"Payda bütün parçaların sayısı, pay boyalı parçaların sayısıdır.",bul:"Üç vitrin de etiketlendi!"}),
        T(V[1],[1],0,{q:"Yeni vitrinlere kesrin okunuşu takılacak. Boyalı kısmı anlatan okunuşu bul.",hint:"Okurken önce payda söylenir, sonra pay.",bul:"Okunuşların hepsi doğru!"}),
        T(V[2],[0,1,1],0,{q:"İki vitrinde hem kesir hem okunuş eksik. Boyalı kısma göre dördünü de tak.",hint:"Boyalı ve boyasız kısmı karıştırma. Okunuş, kesirle aynı sayıları söylemeli.",bul:"Yazılışı da okunuşu da tamam!"}),
        T(V[3],[0,1],1,{q:"Dikkat, bu kez levhalar boyanmayan kısmı anlatacak. Kesirleri ve okunuşları yerine tak.",hint:"Levha boyasız kısmı anlatıyor. Bütün parçaların sayısı değişti mi?",bul:"Boyanmayan kısmı da bildin!"})];
      if(F.some(f=>f.lev.length!==6||new Set(f.lev.map(l=>l.t+"."+l.p+"."+l.q)).size<6||f.lev.some(l=>l.p<1||l.p>10||l.q<2||!KE_D[l.q])))continue;return F}throw new Error("levha yok")};/* denk kesir (6/8 yanında 3/4) yanıltıcı olur: birlikte çıkmasın */const denk=f=>f.vit.some(v=>{const p=f.bos_?v.q-v.p:v.p;return f.lev.some(l=>l.q!==v.q&&l.p*v.q===p*l.q)});for(let d=0;d<900;d++){const F=ham(r_);if(!F.some(denk))return F}throw new Error("eşleştir yok")},
  denet:f=>f.vit.some(v=>v.p>=v.q||v.bo.length!==v.p)?"kesir":null});
// =====================================================================================
// SON) KAYIT: turlar yalnız oyun açılırken (startPlay sürerken) verilir; gün sırası hesabına girmez.
// Final (5. tur) alttaki katmandan geldiği gibi kalır ve ESKİ motorla çizilir: melez motor tur tur doğru sahneyi açar.
// =====================================================================================
const benim=(g,ds,id)=>{const o=OYUN[id];return !!(o&&!Z.kapali[id]&&subatMi(ds)&&+g===o.sinif)};
const ONB={};
function turlar(ds,id){const g=OYUN[id].sinif,key=ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|sa3"));for(let i=0;i<5;i++)r();const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length!==4)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._sa3=id;f.keepOrder=1;f.lvl=["E","E","N","N"][i]});ONB[key]=JSON.stringify(F)}
  return JSON.parse(ONB[key])}
Z.turlar=turlar;Z.OYUN=OYUN;
let AC=0; // >0: startPlay sürüyor
{const _sp=startPlay;startPlay=function(){AC++;try{return _sp.apply(this,arguments)}finally{AC--}}}
{const _d2=dailyFacts2;dailyFacts2=function(g,ds,id){const F=_d2.apply(this,arguments);if(!AC||!benim(g,ds,id)||!Array.isArray(F)||F.length<5)return F;
  try{const B=turlar(String(ds),id),Y=F.slice();for(let i=0;i<4;i++)Y[i]=B[i];return Y}catch(e){zbErr("tur "+id,e);Z.kapali[id]=1;return F}}}
if(typeof setFor==="function"){const _sf=setFor;setFor=function(m,g){const L=_sf.apply(this,arguments);try{if(+m===2&&Array.isArray(L))L.forEach(x=>{const o=x&&OYUN[x.id];if(o&&o.sinif===+g&&!Z.kapali[x.id]){if(GOREV[x.id])x.task=GOREV[x.id];if(AD[x.id]){x.name=AD[x.id][0];x.ico=AD[x.id][1]}}})}catch(e){}return L}}
Object.keys(OYUN).forEach(id=>{const eski=ENGINES[id];if(typeof eski!=="function")return;
  ENGINES[id]=function(area){
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._sa3===id)}catch(e){}
    if(!bizim)return eski.apply(this,arguments);
    const ctx=this;let acik=null,sil=null,tur=null; // acik: "yeni" | "eski"
    const kapat=()=>{if(sil)try{sil()}catch(e){zbErr("kapat "+id,e)}sil=null;acik=null;area.innerHTML=""};
    const ac=k=>{if(acik===k)return;kapat();if(k==="yeni"){const sp=guvenli(OYUN[id].spec(),id);sil=sbEngine(sp)(area)}else sil=eski.call(ctx,area);acik=k;tur=game.round};
    const melez=f=>{const k=f&&f._sa3===id&&!Z.kapali[id]?"yeni":"eski";
      try{ac(k)}catch(e){if(k!=="yeni")throw e;zbErr("motor "+id,e);Z.kapali[id]=1;
        try{const F=dailyFacts2(store.grade,game.date,id);game.facts=F;f=F[game.i]}catch(_){}ac("eski")}
      const h=!!(tur&&tur._hold);game.round=melez;melez._hold=h;return tur&&tur(f)};
    game.round=melez;return kapat}});
}catch(e){zbErr("katman",e)}
})();
