/* =====================================================================================
   SAYIGO · tarama_sa2.js · ŞUBAT 2027 YAZAR B (26 Aralık 2026) · tema dinozor. Plan: SUBAT_PLAN2.md. Kanıt: subatB/KANIT.md
   Tek IIFE, tek global (window.sa2Oyun; script kimliği sak2). Hata olursa ya da sa2Oyun.kapali[id]=1 ise eski oyun aynen açılır.
   Gün sırasına (gameForDate, setFor eşlemesi) dokunulmaz. Yeni turlar yalnız startPlay sürerken ilk 4 tura yazılır; 5. tur (final) alttan geldiği gibi kalır.
   Bir ailenin dört sınıfı aynı motoru kullanır. Kaynak: subatB/parca/*.js, derleme subatB/yap.py
   ===================================================================================== */
;(function(){
"use strict";
if(window.sa2Oyun)return; /* dikkat: script kimliği sak2; global adla aynı olmamalı */
const Z=window.sa2Oyun={surum:"25.12-1",hata:[],kapali:{}};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("sa2 "+yer,e)}catch(_){}};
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
// yanlıştan sonra gösterilen sonuç yalnız kilit süresince durur: çocuk sahneye dokunup kilidi açınca bir kez true döner
// (5. yanlıştan sonra sayfa kilit koymaz: o zaman yaklaşık 170 kare sonra true döner, yoksa oyun kilitli kalırdı)
const kilitAc=S=>{const n=S.an;if(!n||!n.bitti)return false;if(n.bt==null)n.bt=S.t;if(kilitli()){n.kg=1;return false}return !!n.kg||S.t-n.bt>170};
// =====================================================================================
// 1) AÇILIŞ HIZI (yöntem: tarama_zb5.js "hiz" bölümü; Şubat'a uyarlandı)
// Neden: sade-final'deki iki sarmalayıcı bir açılışta aynı oyunun üretecini 338 kez çalıştırıyor (cümle çeşitleme 25 gün × final adayı 13).
// Ocak'tan farkı: Şubat'ta final (5. tur) başka günün turundan seçiliyor, yani yoklamaların sonucu KULLANILIYOR. Bu yüzden yoklamalar
// topluca kesilmez: her oyun ve gün için sonucu gerçekten belirleyen günler KAYNAK tablosunda yazılıdır (t_kaynak.py ile bulundu,
// t_hiz.py ile düzeltmesiz sonuçla karşılaştırıldı). O günler ve günün kendisi bir kez üretilir, önbellekten kopyalanır; öbür yoklamalar boş döner.
// Tabloda olmayan durumda (başka yıl) yalnız önbellek çalışır: 338 üretim yerine en çok 28.
// =====================================================================================
const subatMi=ds=>String(ds||"").slice(5,7)==="02";
const HZ=Z.hiz={kapali:false,gun:undefined,say:{uret:0,onb:0,bos:0},KAYNAK:/*KAYNAK*/{"tsub1tren":[[6,7,8],[3,4],[6,7],[9,10,11],[20,21,22],[7,8],[3,4],[9,10],[13,14,15],[23,24,25],[8,12],[26,27,28],[1,2],[1,2,3],[23,24,25],[26,27,28],[10,11],[20,21,22],[1,2,3],[23,24,25],[16,17,18],[26,27,28],[9,10,11],[17,18],[3,4],[8,9,10],[1,2,3],[1,2]],"dtren2":[[10,11,12],[26,27],[14,15],[16,17,18],[21,22],[26,27,28],[20,21,22],[23,24,25],[23,24,25],[13,14,15],[20,21,22],[16,18],[5,6,7],[1,2,3],[20,21,22],[20,21,22],[23,24],[5,6,7],[15,16],[13,14],[23,24,25],[12,13,14],[22,24],[5,6,7],[16,17,18],[5,6,7],[25,26],[5,6,7]],"atas1":[[23,25],[17,18,19],[18,19,22],[13,14,15],[11,12,15],[26,27,28],[23,24],[25,26,27],[23,24,25],[25,26,27],[26,27,28],[18,19],[26,27,28],[26,27,28],[26,27],[27,28],[20,21,22],[21,22],[10,12,13],[3,4],[26,27,28],[23,24],[22,24,25],[5,6,7],[5,6,7],[10,14],[10,13,14],[10,11,14]],"atas2":[[7,8],[6,7,8],[23,24,25],[16,17,18],[13,14,15],[13,14,15],[26,27,28],[17,18,19],[23,24,25],[11,12],[10,12],[16,18],[12,14],[26,27,28],[26,27],[20,21,22],[5,6],[21,22],[8,9,10],[26,27],[8,9,10],[23,24],[1,2],[8,9,10],[3,4],[12,13,14],[1,2,3],[22,24]],"tsub1rota":[[21],[22],[4,8],[9],[15],[11],[8,9],[15],[16,18],[17],[18],[17],[17],[8],[9],[8],[27],[10],[13],[2],[15],[15,16,24],[27],[16],[2,26],[11,23,27],[15,24,28],[15]],"arota2":[[2,3,6],[4,5,6,7],[4,5,8],[5,6,9],[6,7,10],[7,8,16],[9,10,21,22],[9,10,23],[8,10,24],[11,19,20],[13,15,21,22],[4,13,14],[14,15,18],[11,15,16],[16,17,20],[17,20,21],[18,19,22],[21,27,28],[11,20,21],[21,22,25],[13,22,23],[23,24,27],[5,24,25],[1,23,25],[7,26,27],[3,27,28],[14,26,28],[1,2,5]],"fkart1":[[10,11,12],[10,11,12],[27,28],[9,10,11],[11,12],[13,14,15],[10,11,12],[14,15],[20,21],[26,27],[17,18],[16,18],[9,10],[20,21],[5,6,7],[26,27,28],[26,27,28],[5,6,7],[5,6,7],[23,24,25],[23,24,25],[2,3,4],[26,27,28],[5,6,7],[13,14],[2,3,4],[19,20,21],[5,6,7]],"tsub1kaya":[[5,9],[4,9],[7,9],[5,9],[6,10],[7,16],[8,12],[9,13],[11,16],[11,16,22],[12,16],[17,19],[17,19],[17,21,22],[17,19],[17,18,19],[18,19],[28],[1],[4,9],[3],[4],[4,9,10],[1],[4,9],[7,9,10],[4,9],[7,9]],"tsub1fpar":[[16],[12],[8],[14],[9],[16],[17],[13],[14],[15],[16],[22],[18],[24],[17],[15],[22],[17],[16],[17],[26],[27],[10],[6],[2],[15],[19],[17]],"yayr1":[[21],[24],[5],[21],[2,6,16],[16],[12],[13],[19],[20],[3],[4],[18],[19],[12],[26],[9],[25],[6],[17],[3],[27],[28],[3],[22],[8],[1],[7]],"dhik1":[[26],[12],[28],[11],[27],[28],[22],[10],[14],[2],[8],[19],[18],[1],[2],[26],[22],[10],[1],[2],[26],[14],[28],[1],[2],[13],[3],[4]],"dgun1":[[21],[27],[25],[6],[7],[11],[27],[13],[6],[22],[16],[16],[23],[19],[7],[21],[22],[25],[24],[19],[3],[27],[7],[3],[2],[20],[9],[7]],"fkart2":[[10,11,12],[3,4],[9,10],[20,21],[1,2],[26,27,28],[10,11,12],[5,6,7],[23,24,25],[13,14],[26,27,28],[2,3,4],[6,7],[23,24,25],[21,22],[20,22],[1,2,3],[26,27,28],[23,24,25],[23,24,25],[12,13,14],[9,10,11],[26,27,28],[8,9,10],[19,21],[12,13,14],[12,13,14],[5,6,7]],"kaya2":[[5,6,7],[5,6,7],[23,27],[22,23,24],[10,13,14],[10,11,12],[11,12,15],[23,24,27],[22,23,24],[13,14,15],[16,17,18],[20,21,22],[23,24,27],[22,23,24],[23,24,25],[20,21,22],[20,21,22],[23,24,27],[22,23,24],[23,24,25],[2,3,4],[20,26,27],[5,6,7],[1,2,3],[2,3,4],[2,3,4],[2,3,4],[5,6,7]],"fpar2":[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],"yayr2":[[11],[12],[18],[14],[2],[21],[17],[23],[16],[2],[16],[22],[5],[1],[20],[21],[27],[28],[24],[7],[26],[4],[10],[1],[17],[3],[4],[5]],"dhik2":[[11],[12],[10],[16],[10],[18],[27],[13],[11],[15],[8],[17],[23],[1],[17],[21],[4],[10],[26],[12],[18],[21],[28],[21],[2],[3],[11],[20]],"dgun2":[[16],[9],[18],[14],[9],[3],[9],[15],[14],[4],[8],[19],[18],[16],[12],[23],[9],[25],[16],[12],[8],[16],[15],[16],[2],[13],[14],[27]],"fpar3":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,[22],null,null,null,null,null,null,null,null,null,null,null],"fpar4":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,[24],null,null,null,null,null,null,null,null,null]}/*SON*/};
// Bu katmanın oyunları ve sınıfları sabit: sayfa açılışında takvim hesaplanmaz
const HZ_ID={"tsub1tren":1,"dtren2":2,"tsub3tren":3,"dtren4":4,"atas1":1,"atas2":2,"atas3":3,"atas4":4,"tsub1rota":1,"arota2":2,"arota3":3,"arota4":4,"fkart1":1,"fkart2":2,"fkart3":3,"fkart4":4,"tsub1kaya":1,"kaya2":2,"tsub3kaya":3,"kaya4":4,"tsub1fpar":1,"fpar2":2,"fpar3":3,"fpar4":4,"yayr1":1,"yayr2":2,"yayr3":3,"yayr4":4,"dhik1":1,"dhik2":2,"dhik3":3,"dhik4":4,"dgun1":1,"dgun2":2,"dgun3":3,"dgun4":4};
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
// 1) DİNO TRENİ (dört sınıfın ortak motoru): eşit artan ya da eşit azalan yükler. Örnek: dtren2 (2. sınıf 7 Şubat), MAT.2.1.4–2.1.5.
//    Amaç: yavru dino, trenin son vagonuna yalnız basamaklar eşitse zıplayarak varır. Çocuk boş vagonu kutu ve tek yumurtayla yükler.
//    Tamam'da örtüler açılır, yükler basamak olur. Boş vagonun basamağı buharın içinde kalır: doğruysa buhar dağılır ve dino geçer,
//    yanlışsa dino geri kayar. Az mı çok mu olduğu söylenmez ve görünmez; kilit açılınca vagonlar boşalır.
//    Birden çok boş vagonda yanlış hangisi olursa olsun dino İLK boş vagonda geri kayar. Azalan trende dino ilk basamağa merdivenle çıkar.
//    Turlar bağlı: bir trenin uç vagonu sonraki trende uçta kalır.
//    Basamak yüksekliği dört turda aynı ölçektedir (f.en, f.olc): aynı yük her turda aynı boyda görünür.
//    f: {v:[5 yük], bos:[boş vagonlar], adim (azalan trende eksi), P (kesirde payda), brm:[[değer, ad1, ad2, resim, en çok, aralık, boy, etiket], ...]}
// =====================================================================================
// kek (yalnız 4. sınıf): bir tepsi kek 4 sıra × 5 = 20 eş kare dilim. s: dilimin boyu, sut × sat dilim; ilk "dolu" dilim renkli, gerisi soluk
function kekCiz(x,X,Y,s,sut,sat,dolu){x.save();for(let k=0;k<sut*sat;k++){const a=X+(k%sut)*s,b=Y+Math.floor(k/sut)*s,d=k<dolu;x.globalAlpha=d?1:.3;x.fillStyle="#b06a2c";x.fillRect(a,b,s,s);x.fillStyle="#f7d79a";x.fillRect(a+s*.07,b+s*.05,s*.86,s*.72);x.fillStyle="#fff6e6";x.beginPath();x.arc(a+s*.5,b+s*.42,s*.27,0,PI2);x.fill();x.fillStyle="#d92f45";x.beginPath();x.arc(a+s*.5,b+s*.4,s*.17,0,PI2);x.fill();x.globalAlpha=d?1:.45;x.strokeStyle="#7a4418";x.lineWidth=Math.max(.8,s*.06);x.strokeRect(a,b,s,s)}x.restore()}
const TR={W:380,H:372,RY:176,SH:16,bg(){},
  vx(i){return 81+i*60},
  yukY(f,i){return 14+(f.v[i]-f.en)*f.olc},
  deg:(f,q)=>q.reduce((s,n,i)=>s+n*f.brm[i][0],0),
  sat(f,i){const h=f.brm.length>2?35:52;return{x:8,y:201+i*h,w:232,h}},
  dug(f,i){const h=f.brm.length>2?38:56;return{x:247,y:196+i*(h+(h>40?5:3)),w:129,h}},
  bosla:f=>f.bos.map(()=>f.brm.map(()=>0)),
  // bir yük: kutu, sepet, yumurta ya da tepsi kekinin dilimleri
  yuk(x,f,i,cx,cy){const b=f.brm[i];if(b[3]==="kek"){kekCiz(x,cx-b[0]*10,cy-10,20,b[0],1,b[0],1);return}
    spr(x,b[3],cx,cy,b[6]);if(b[7])yazK(x,b[7],cx,cy+4,17.3,"#fff","#7a451a",4)},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.yuk=this.bosla(f);S.sec=0;S.an=null;S.okT=null;S.bas=S.t;S.zem=null;S.zip=[];S.kb=[];
    A.btn("↩ Boşalt",()=>{if(S.locked||S.an)return;S.yuk[S.sec]=f.brm.map(()=>0);S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;const b=S.yuk.findIndex(q=>!this.deg(f,q));if(b>=0){S.sec=b;soyle(S,S.yuk.some(q=>this.deg(f,q))?"Öbür boş vagonları da yükle.":"Önce boş vagonu yükle.");return}
      S.msg=null;const y=f.bos.findIndex((i,j)=>this.deg(f,S.yuk[j])!==f.v[i]);S.an={t0:S.t,yan:y<0?-1:f.bos[0],n:y<0?5:f.bos[0],bitti:false,son:-1}},"")},
  down(p,S){if(S.locked||S.an)return;const f=S.f,q=S.yuk[S.sec],dk=()=>{S.msg=null;ipucuKapat();ses("pop")};
    for(let j=0;j<f.bos.length;j++)if(hit(p,{x:this.vx(f.bos[j])-3,y:106,w:60,h:84})){S.sec=j;dk();return}
    for(let i=0;i<f.brm.length;i++){if(hit(p,this.dug(f,i),1)){if(q[i]>=f.brm[i][4]){soyle(S,"Bu sırada yer kalmadı.");return}q[i]++;S.zip.push({b:i,t:S.t});dk();return}if(q[i]&&hit(p,this.sat(f,i))){q[i]--;dk();return}}},
  zemin(x,W,H,f){manzara(x,W,H,{ufuk:150,gok:["#a9dcf5","#eaf6ea"],tepe:["#a9cf86","#8fbf6a"],tb:24,yer:["#a5cf72","#86b957"]});
    x.fillStyle="#b7a58a";x.fillRect(0,172,W,14);x.fillStyle="#7a5230";for(let i=0;i<27;i++)x.fillRect(i*15,175,8,10);x.fillStyle="#6b7280";x.fillRect(0,174,W,4);x.fillStyle="#b9c0ca";x.fillRect(0,174,W,1.4);
    x.fillStyle="rgba(60,40,15,.25)";x.beginPath();x.roundRect(6,199,236,117,12);x.fill();x.fillStyle="#b5773a";x.beginPath();x.roundRect(5,195,236,117,12);x.fill();x.strokeStyle="#7a451a";x.lineWidth=2.5;x.stroke();x.fillStyle="#f0d3a0";x.beginPath();x.roundRect(11,201,224,105,8);x.fill();x.strokeStyle="rgba(140,90,40,.35)";x.lineWidth=1.4;for(let i=1;i<f.brm.length;i++){const y=this.sat(f,i).y;x.beginPath();x.moveTo(12,y);x.lineTo(234,y);x.stroke()}},
  buhar(x,cx,cy,t,al,b){if(al<=0)return;x.save();x.globalAlpha*=al;[[0,0,21],[-15,7,14],[15,6,15],[-8,-14,14],[10,-13,13]].forEach((q,i)=>{const g=x.createRadialGradient(cx+q[0]*b,cy+q[1]*b-4,2,cx+q[0]*b,cy+q[1]*b,q[2]*b);g.addColorStop(0,"#fff");g.addColorStop(1,"#dbe6f3");x.fillStyle=g;x.beginPath();x.arc(cx+q[0]*b+Math.sin(t/11+i)*1.6,cy+q[1]*b+Math.cos(t/13+i)*1.4,q[2]*b,0,PI2);x.fill()});x.restore()},
  sayi(x,f,n,cx,cy,col){if(!f.P){yaz(x,n,cx,cy,20,col,"900");return}yaz(x,n+"/"+f.P,cx,cy,18,col,"900")},
  draw(x,S,A){const f=S.f;if(S.an&&S.an.bitti&&S.okT==null&&kilitAc(S)){S.an=null;S.msg=null;S.yuk=this.bosla(f);S.sec=0}
    const W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.3:1,an=S.an,el=an?S.t-an.t0:0,KT=26,ZT=24,RY=this.RY,z=ok?S.t-S.okT:0;
    if(an&&!an.bitti&&el>KT+an.n*ZT+(an.yan<0?14:44)){an.bitti=true;if(an.yan<0){S.okT=S.t;bitir(S,A)}else{soyle(S,"Basamaklar eşit değil, dino geçemedi.");A.fail()}}
    zeminOnb(S,"zem",x,W,H,y=>this.zemin(y,W,H,f));
    if(ok)[75,200,330].forEach(q=>{const px=(q+z*a)%440-30;sprG(x,"e_1f333",px,152,40,{yon:"h",al:.8*yum(z/30)*clamp((px+20)/30,0,1)})}); // tren yola çıkınca ağaçlar geriye akar
    spr(x,"hr_cloud",150+95*Math.sin(S.t/300),24,46,{al:.85});if(f.P){x.save();x.fillStyle="#8d99a8";x.beginPath();x.roundRect(5,5,58,48,6);x.fill();x.restore();kekCiz(x,9,9,10,5,4,20);yaz(x,"1 tepsi",37,63,17.3,"#5a3510","900")} // bütün kek görünür
    x.save();x.translate((1-yum((S.t-S.bas)/34))*300,0);
    for(let k=0;k<4;k++){const u=((S.t/(ok?26:50)+k/4)%1);x.save();x.globalAlpha=.75*(1-u);x.fillStyle="#fff";x.beginPath();x.arc(22+u*26,112-u*38,5+u*9,0,PI2);x.fill();x.restore()}
    sprG(x,"e_1f682",39,RY+3+(ok?Math.sin(S.t/2)*.7*a:0),72,{yon:"w"});
    const kal=an?yum(el/KT):0,gec=i=>an&&el>KT+i*ZT-6; // gec: dino i. vagona zıplamaya başladı
    f.v.forEach((v0,i)=>{const j=f.bos.indexOf(i),X=this.vx(i),b=j>=0,dolu=!b||this.deg(f,S.yuk[j])>0,sec=b&&S.sec===j&&!an,dy=Math.sin(S.t/13+i*1.4)*.8*a+(ok?Math.sin(S.t/2+i)*.9*a:0),acl=!b||(gec(i)&&i<an.n); // acl: basamağı görünür
      if(kal>0&&acl){const h=this.yukY(f,i)*(b?yum((el-KT-i*ZT+6)/9):kal),g=x.createLinearGradient(X,0,X+48,0);g.addColorStop(0,"#ffd08a");g.addColorStop(1,"#e59a3f");x.fillStyle=g;x.beginPath();x.roundRect(X+3,136-h+dy,48,h+6,4);x.fill();x.strokeStyle="#8a4b12";x.lineWidth=1.6;x.stroke();x.save();x.strokeStyle="rgba(138,75,18,.5)";x.lineWidth=1.3;for(let q=h-Math.abs(f.adim)*f.olc;q>8;q-=Math.abs(f.adim)*f.olc){x.beginPath();x.moveTo(X+4,136-q+dy);x.lineTo(X+50,136-q+dy);x.stroke()}x.restore()}
      if(kal<1&&dolu){x.save();x.globalAlpha=1-kal;x.fillStyle="#5f86c9";x.beginPath();x.moveTo(X+1,140+dy);x.quadraticCurveTo(X+4,114+dy,X+27,114+dy);x.quadraticCurveTo(X+50,114+dy,X+53,140+dy);x.closePath();x.fill();x.strokeStyle="#3d5f9b";x.lineWidth=1.8;x.stroke();x.restore()}
      x.fillStyle="#3b3f4a";x.fillRect(X-7,162+dy,8,4);[13,41].forEach(w=>{x.fillStyle="#3b3f4a";x.beginPath();x.arc(X+w,169,7.5,0,PI2);x.fill();x.fillStyle="#c3c9d3";x.beginPath();x.arc(X+w,169,3,0,PI2);x.fill()});
      x.fillStyle=b?(dolu?"#7c5cff":"#fff7e0"):"#d9534f";x.beginPath();x.roundRect(X,136+dy,54,28,6);x.fill();x.strokeStyle=sec?"#ffb300":b?"#5b3fd6":"#9b2c28";x.lineWidth=sec?3.6:2;if(b&&!dolu)x.setLineDash([5,4]);x.stroke();x.setLineDash([]);
      if(!b||ok)this.sayi(x,f,v0,X+27,151+dy,"#fff");else yaz(x,dolu?"yüklü":"?",X+27,151+dy,dolu?17.3:21,dolu?"#fff":"#7c5cff","900");
      if(sec){x.fillStyle="#7c5cff";const yy=108+Math.sin(S.t/9)*3*a;x.beginPath();x.moveTo(X+17,yy-11);x.lineTo(X+37,yy-11);x.lineTo(X+27,yy+1);x.closePath();x.fill()}});
    if(an&&f.adim<0){const yy=136-this.yukY(f,0)*kal;x.save();x.globalAlpha=kal;x.strokeStyle="#7a4a20";x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(66,140);x.lineTo(66,yy);x.moveTo(80,140);x.lineTo(80,yy);for(let y=134;y>yy+3;y-=9){x.moveTo(66,y);x.lineTo(80,y)}x.stroke();x.restore()}
    // yavru dino: vagondan vagona zıplar
    {let dx=60,dyy=128,hz=0,rot=0;const U=i=>136-this.yukY(f,i),t=el-KT;if(an&&t>0){const k=Math.min(an.n,Math.floor(t/ZT)),u=clamp((t-k*ZT)/ZT,0,1),x0=k?this.vx(k-1)+27:60,y0=k?U(k-1):128;
        if(an.yan>=0&&k>=an.n){const w=clamp((t-an.n*ZT)/38,0,1),X=this.vx(an.yan)+27;if(w<.4){const q=yum(w/.4);dx=ara(x0,X-8,q);dyy=y0-Math.sin(q*Math.PI*.6)*20}else{const q=yum((w-.4)/.6);dx=ara(X-8,x0,q);dyy=ara(y0-19,y0,q);rot=-Math.sin(q*Math.PI)*.5}}
        else if(k>=an.n){dx=this.vx(4)+27;dyy=U(4);hz=Math.abs(Math.sin(S.t/7))*(ok?8:3)*a}
        else if(k===0&&f.adim<0){const w=clamp(u/.6,0,1),w2=yum((u-.6)/.4);dx=ara(ara(x0,70,Math.min(1,w*3)),this.vx(0)+27,w2);dyy=ara(y0,U(0),w)-Math.sin(w2*Math.PI)*9;if(an.son<0&&u>.8){an.son=0;tin(420)}}
        else{const w=yum(u/.75);dx=ara(x0,this.vx(k)+27,w);dyy=ara(y0,U(k),w)-Math.sin(w*Math.PI)*17;if(an.son<k&&u>.7){an.son=k;tin(420+k*70)}}}
      else hz=Math.max(0,Math.sin(S.t/12))*6*a;
      dn(x,"dino_g",dx,dyy,38,{sag:true,golge:false,zip:hz,rot})}
    // boş vagonun buharı: dino oraya gelene kadar basamağı örter; yanlışta dağılmaz
    if(an)f.bos.forEach(i=>{const g=i<an.n?1-yum((el-KT-i*ZT+8)/12):1;this.buhar(x,this.vx(i)+27,116,S.t,kal*g,i===an.yan&&el>KT+an.n*ZT?1.12:1)});
    x.restore();
    // yükleme kasası: seçili boş vagonun yükü
    const q=S.yuk[S.sec],nb=f.brm.length;if(!ok){const s=S.zip[S.zip.length-1];f.brm.forEach((b,i)=>{const r=this.sat(f,i);for(let k=0;k<q[i];k++)this.yuk(x,f,i,b[3]==="kek"&&!i?66+(k%2)*108:14+b[5]*(k+.5),r.y+r.h/2+1+(b[3]==="kek"&&!i?Math.floor(k/2)*24-12:0)-(s&&s.b===i&&k===q[i]-1&&S.t-s.t<9?(9-S.t+s.t)*1.6:0)-(i===nb-1?Math.max(0,Math.sin(S.t/14-k*.6))*2*a:0))});
      if(!this.deg(f,q))yaz(x,"boş vagon",123,this.sat(f,0).y+(nb>2?18:26),18,"#8f6330","800")}
    else{ozet(x,"her vagon "+Math.abs(f.adim)+(f.P?"/"+f.P:"")+(f.adim>0?" fazla":" eksik"),123,232,20);ucus(x,"e_2665",123,298,z,3,22)}
    f.brm.forEach((d,i)=>{const b=this.dug(f,i),m=b.y+b.h/2;kutuCiz(x,b,"",14,{bg:"#fffaf0",line:"#7c5cff",al:an?.55:1});x.save();if(an)x.globalAlpha=.55;const e=f.brm[i],es=e[6];if(e[3]==="kek")kekCiz(x,b.x+5,m-18+Math.sin(S.t/12+i)*1.2*a,9,5,4,e[0]);else{e[6]=Math.min(es,b.h-8);const et=e[7];e[7]=null;this.yuk(x,f,i,b.x+24,m+Math.sin(S.t/12+i)*1.5*a);e[6]=es;e[7]=et}if(nb>2)yaz(x,d[1],b.x+84,m+1,17.3,"#5b3fd6","900");else{yaz(x,d[1],b.x+84,m-10,17.3,"#5b3fd6","900");yaz(x,d[2],b.x+84,m+10,17.3,"#5b3fd6","900")}x.restore()});
    yerSerit(x,W,H,{h:54,ow:51,soz:sozSec(S,ok,f.okSoz,an&&!an.bitti?"Örtüler açıldı, dino zıplıyor…":this.deg(f,q)?"Fazla koyduğuna dokun, insin.":f.soz),mood:ok?"wow":"happy",hop:z})}};
// tur: baştaki yük, adım, boş vagonlar
const TR_B={iki:[[10,"10'luk","kutu","hr_package",6,37.5,37,"10"],[1,"tek","yumurta","hr_egg",10,21.6,29]],uc:[[100,"100'lük","kutu","hr_package",6,37,35,"100"],[10,"10'luk","sepet","hr_basket",9,24.5,25],[1,"tek","yumurta","hr_egg",9,24.5,26]],
  kes:P=>[[5,"5/"+P,"sıra","kek",4,54,34],[1,"1/"+P,"dilim","kek",10,21.8,34]]};
const trTur=(bas,adim,bos,o)=>{const v=[0,1,2,3,4].map(i=>bas+i*adim),P=o.P,y=n=>P?n+"/"+P:n;return Object.assign({v,bos,adim,brm:TR_B.iki,soz:"Kutuya ya da yumurtaya dokun.",okSoz:o.no===3?"Bütün vagonlar tamam, tren yola çıktı!":adim<0?"Dino eşit basamaklardan aşağı indi!":bos.includes(0)?"Baştaki vagon tamam, dino yine geçti!":o.no?"Yeni basamaklar da eşit oldu!":"Basamaklar eşit, dino sona vardı!",a:"tren-"+v.join("-")+"_"+bos.join(""),ansTxt:"her vagon "+y(Math.abs(adim))+(adim>0?" fazla: ":" eksik: ")+v.map(y).join(", "),celebMs:3600},o)};
const trKom=(v,bos)=>[0,1,2,3].find(i=>!bos.includes(i)&&!bos.includes(i+1)); // yan yana ilk iki dolu vagon
// dört turu ortak ölçekle tamamlar
const trOlc=F=>{const L=[].concat(...F.map(f=>f.v)),en=Math.min(...L),bk=Math.max(...L);F.forEach(f=>{f.en=en;f.olc=66/(bk-en)});return F};
const trDenet=(f,i,F,sinir)=>{for(let k=1;k<5;k++)if(f.v[k]-f.v[k-1]!==f.adim)return"adım";if(5-f.bos.length<2)return"kural bulunmaz";if(!sinir(f))return"sınıf sınırı";if(Math.abs(f.adim)*f.olc<3.6)return"basamak küçük";
  for(const k of f.bos){let n=f.v[k];for(const b of f.brm){const c=Math.min(b[4],Math.floor(n/b[0]));n-=c*b[0]}if(n)return"yük sığmaz"}if(i&&![F[i-1].v[4],F[i-1].v[0]].some(q=>q===f.v[0]||q===f.v[4]))return"zincir";if(i<3&&trKom(f.v,f.bos)==null)return"komşu yok";return null};
const trGec=(v,k,y)=>y?y(v[k])+" ile "+y(v[k+1]):ek(v[k],"den")+" "+ek(v[k+1],"e")+" geçerken";
// 2. sınıf: 5'er artan → 4'er azalan → 3'er artan, baştaki vagon boş (geri düşünme) → 4'er artan, yan yana iki boş, dolu iki vagon arasında üç adım.
OYUN.dtren2={sinif:2,spec:()=>Object.assign({},TR),
  uret(r){const B=[20,40,12,12],D=[5,-4,3,4],b1=sec(r,[[1],[2],[3]]),G=[b1,sec(r,[[1],[2],[3]].filter(b=>b[0]!==b1[0])),[0],[1,2,4]];
    return trOlc([0,1,2,3].map(no=>{const v=[0,1,2,3,4].map(i=>B[no]+i*D[no]),bos=G[no],k=trKom(v,bos);
      return trTur(B[no],D[no],bos,{no,t:"Örüntü: "+ek(Math.abs(D[no]),"er")+(D[no]<0?" geriye sayma":" sayma"),
        q:["Yumurtalar vagondan vagona eşit artıyor. Boş vagonu yükle, dino sona varsın.","Son vagon başa geçti. Bu trende yumurtalar eşit eşit azalıyor, boş vagonu yükle.","24 yumurtalı vagon sonda kaldı, yumurtalar yine artıyor. Baştaki vagonu yükle.","Baştaki vagon yerinde kaldı, artış değişti. Üç boş vagonu da yükle."][no],
        hint:["Yan yana iki dolu vagona bak. Yumurta kaç artmış?","Yan yana iki dolu vagonda kaç yumurta eksilmiş?","Önce dolu vagonlara bak. Baştaki vagon onlardan önce geliyor.","Dolu iki vagonun arasına iki boş vagon girmiş. Kaç kez artmış?"][no]})}))},
  denet:(f,i,F)=>trDenet(f,i,F,f=>{const s=Math.abs(f.adim);return f.v.every(v=>v%s===0&&v>0)&&Math.max(...f.v)<=({2:20,3:30,4:40,5:100})[s]})};
GOREV.dtren2="Boş vagonu yükle, basamaklar eşit olsun";
// 1. sınıf (11 Şubat, MAT.1.1.5): birer artan → ikişer artan → birer azalan → ikişer artan, baştaki iki vagon boş. 20 içinde.
OYUN.tsub1tren={sinif:1,spec:()=>Object.assign({},TR),
  uret(r){const s=sec(r,[4,6,8]),B=[s,s+4,s+12,s],D=[1,2,-1,2],b1=sec(r,[[2],[3]]),b2=sec(r,[[2],[3]].filter(b=>b[0]!==b1[0])),G=[b1,b2,sec(r,[[2],[3]]),[0,1]];
    return trOlc([0,1,2,3].map(no=>{const v=[0,1,2,3,4].map(i=>B[no]+i*D[no]),bos=G[no],k=trKom(v,bos);
      return trTur(B[no],D[no],bos,{no,t:["Birer ileri sayma","İkişer ileri sayma","Birer geriye sayma","İkişer geriye düşünme"][no],
        q:["Yumurtalar vagondan vagona eşit artıyor. Boş vagonu yükle, dino sona varsın.","Son vagon başa geçti, artış büyüdü. Boş vagonu yükle.","Bu trende yumurtalar azalıyor. Boş vagonu yükle, dino aşağı insin.","Son trende baştaki iki vagon boş. Artışı bul, ikisini de yükle."][no],
        hint:["Yan yana iki dolu vagona bak. Kaç yumurta artmış?","Bu kez yumurtalar birer mi, ikişer mi artıyor?","Dolu vagonların sayılarını sırayla söyle. İleri mi, geri mi?","Dolu vagonlara bak. Boş vagonlar onlardan önce mi, sonra mı?"][no]})}))},
  denet:(f,i,F)=>trDenet(f,i,F,f=>f.v.every(v=>v>0&&v<=20)&&(Math.abs(f.adim)===1||f.v.every(v=>v%2===0)))};
GOREV.tsub1tren="Boş vagonu yükle, basamaklar eşit olsun";AD.tsub1tren=["Dino Treni","🚂"];
// 3. sınıf (7 Şubat, 1000'e kadar): 100'lük kutu, 10'luk sepet, tek yumurta. Artan → azalan → baştaki boş → üç adımlık boşluk (iki basamaklı ÷ 3).
OYUN.tsub3tren={sinif:3,spec:()=>Object.assign({},TR),
  uret(r){const T=ri(r,2,4)*100,a=sec(r,[25,30,35]),b=sec(r,[15,20].filter(q=>q!==a)),B=[T,T+4*a],c=sec(r,[40,45]),D=[a,-b,c],e=T+4*a-4*b,s=e-4*c,d=sec(r,[24,26,28,32]);B.push(s,s);D.push(d);
    const b1=sec(r,[[2],[3]]),G=[b1,sec(r,[[1],[2],[3]].filter(q=>q[0]!==b1[0])),[0],[1,2,4]];
    return trOlc([0,1,2,3].map(no=>{const v=[0,1,2,3,4].map(i=>B[no]+i*D[no]),bos=G[no],k=trKom(v,bos);
      return trTur(B[no],D[no],bos,{no,brm:TR_B.uc,soz:"Kutu, sepet ya da yumurtaya dokun.",t:"Sayı örüntüsü: "+Math.abs(D[no])+(D[no]<0?" azalan":" artan"),
        q:["Yumurtalar vagondan vagona eşit artıyor. Boş vagonu yükle, dino sona varsın.","Son vagon başa geçti. Bu trende yumurtalar eşit eşit azalıyor, boş vagonu yükle.",v[4]+" yumurtalı vagon sonda kaldı, yumurtalar yine artıyor. Baştaki vagonu yükle.","Baştaki vagon yerinde kaldı, artış değişti. Üç boş vagonu da yükle."][no],
        hint:["Yan yana iki dolu vagona bak. Yumurta kaç artmış?","Yan yana iki dolu vagonda kaç yumurta eksilmiş?","Önce dolu vagonlara bak. Baştaki vagon onlardan önce geliyor.",ek(v[0],"den")+" "+ek(v[3],"e")+" kaç eşit adımda varılmış?"][no]})}))},
  denet:(f,i,F)=>trDenet(f,i,F,f=>f.v.every(v=>v>30&&v<=1000)&&(i<3||f.adim*3<100))};
GOREV.tsub3tren="Boş vagonu yükle, basamaklar eşit olsun";AD.tsub3tren=["Dino Treni","🚂"];
// 4. sınıf (11 Şubat, M.4.1.7.1): paydaları eşit kesirler; yük, 20 eş dilime kesilmiş tepsi keklerinin dilimleri (1 sıra = 5/20).
OYUN.dtren4={sinif:4,spec:()=>Object.assign({},TR),
  uret(r){const P=20,s=ri(r,2,4),B=[s,s+12],D=[3,-2,1,4],b1=sec(r,[[2],[3]]),G=[b1,sec(r,[[1],[2],[3]].filter(q=>q[0]!==b1[0])),[0],[1,2,4]],y=n=>n+"/"+P;
    B[2]=B[1]+4*D[1]-4;B[3]=B[2];
    return trOlc([0,1,2,3].map(no=>{const v=[0,1,2,3,4].map(i=>B[no]+i*D[no]),bos=G[no],k=trKom(v,bos);
      return trTur(B[no],D[no],bos,{no,P,brm:TR_B.kes(P),soz:"Sıraya ya da tek dilime dokun.",t:"Paydaları eşit kesirlerle "+(D[no]<0?"çıkarma":"toplama"),
        q:["Vagonlarda kek dilimleri var, hep aynı kesir artıyor. Boş vagonu yükle, dino sona varsın.","Son vagon başa geçti. Bu trende kesirler eşit eşit azalıyor, boş vagonu yükle.",y(v[4])+" yüklü vagon sonda kaldı, kesirler yine artıyor. Baştaki vagonu yükle.","Baştaki vagon yerinde kaldı, artış değişti. Üç boş vagonu da yükle."][no],
        hint:["Paydalar hep aynı. Yan yana iki dolu vagonda pay nasıl değişmiş?","Yan yana iki dolu vagona bak. Pay kaç eksilmiş?","Önce dolu vagonlara bak. Baştaki vagon onlardan önce geliyor.",y(v[0])+" ile "+y(v[3])+" arasında kaç eşit adım var?"][no]})}))},
  denet:(f,i,F)=>trDenet(f,i,F,f=>f.v.every(v=>v>0&&v<=f.P))};
GOREV.dtren4="Boş vagonu yükle, basamaklar eşit olsun";AD.dtren4=["Dino Treni","🚂"];
// =====================================================================================
// 2) AYNI TAŞLI KULELER (dört sınıfın ortak motoru): iki yanın eşitliği. Örnek: atas2 (2. sınıf 8 Şubat), MAT.2.2.6.
//    Amaç: dino bir kuleden öbürüne geçecek; köprü yalnız kuleler eşitse düz durur. Çocuk eksik taşı tezgâhta istediği boyda keser.
//    Tamam'da taş buluta iner, köprü uzanır: eşitse bulut açılır, değilse köprü sallanır, dino geri döner. Az mı çok mu olduğu söylenmez ve
//    görünmez; kilit açılınca taş kalkar. Turlar bağlı: dinonun vardığı kule sonraki turun sol kulesidir. 4. turda iki eş taş gerekir.
//    f: {sol, sag:[{v}|{p:[a,b]}], cev, kac, max (tezgâh), boy (kalın çizgi aralığı), kat (birimin boyu), P (kesirde payda)}
// =====================================================================================
const kuD=t=>t.p?t.p[0]*t.p[1]:t.v,kuT=L=>L.reduce((s,t)=>s+kuD(t),0);
const KU={W:380,H:372,GY:212,LX:82,RX:262,TW:86,TX:55,TB:270,bg(){},
  h(f,t){return kuD(t)*f.kat},yz:(f,n)=>f.P?n+"/"+f.P:String(n),
  tas(x,f,cx,y,h,t,renk,o){o=o||{};const w=this.TW,g=x.createLinearGradient(cx-w/2,0,cx+w/2,0),R=[["#c9b893","#a3916b"],["#b9c4cf","#8d9aa8"],["#d9b08c","#b3835a"],["#b7c79c","#8aa06a"],["#c8b3d6","#9a80ae"]][renk%5];g.addColorStop(0,R[0]);g.addColorStop(1,R[1]);x.save();x.fillStyle=g;x.beginPath();x.roundRect(cx-w/2,y,w,h,5);x.fill();x.strokeStyle="#5f5442";x.lineWidth=2;x.stroke();
    if(t.p){x.strokeStyle="rgba(70,55,35,.55)";x.lineWidth=1.3;for(let i=1;i<t.p[0];i++){x.beginPath();x.moveTo(cx-w/2,y+h*i/t.p[0]);x.lineTo(cx+w/2,y+h*i/t.p[0]);x.stroke()}}x.restore();
    if(h>13)yazK(x,t.p?t.p[0]+" × "+t.p[1]:this.yz(f,t.v),cx,y+h/2+1,18,"#3b2a14","rgba(255,250,235,.9)",4)},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kes=0;S.cek=false;S.an=null;S.okT=null;S.zem=null;S.bas=S.t;S.toz=[];
    A.btn("↩ Baştan",()=>{if(S.locked||S.an)return;S.kes=0;S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(!S.kes){soyle(S,"Önce testereyi kaydır, bir taş kes.");return}S.msg=null;S.cek=false;S.an={t0:S.t,v:S.kes,fark:S.kes!==f.cev,bitti:false,son:0}},"")},
  kur(S,px){const U=this.TB/S.f.max,n=S.f.snap||1,v=clamp(Math.round((px-this.TX)/U/n)*n,0,S.f.max);if(v!==S.kes){S.kes=v;if(v)S.toz.push({x:this.TX+v*U,t:S.t,v:Math.random()*2-1});if(v%(S.f.boy/2)===0)tin(300+v/S.f.max*300,.04)}},
  down(p,S){if(S.locked||S.an||p.y<218||p.y>318)return;ipucuKapat();S.msg=null;if(p.x<50){if(!S.kes){soyle(S,"Testere cetvelin başında.");return}S.kes--;ses("pop");return}if(p.x>330){if(S.kes>=S.f.max){soyle(S,"Cetvel burada bitiyor.");return}S.kes++;ses("pop");return}S.cek=true;this.kur(S,p.x)},
  move(p,S){if(S.cek)this.kur(S,p.x)},up(p,S){S.cek=false},
  zemin(x,W,H){manzara(x,W,H,{ufuk:176,gok:["#9fd4f2","#eaf6ea"],tepe:["#a9cf86","#8fbf6a"],tb:30,yer:["#a5cf72","#7fb552"],leke:"rgba(60,100,40,.2)"});
    x.fillStyle="rgba(40,60,20,.25)";[this.LX,this.RX].forEach(c=>{x.beginPath();x.ellipse(c,this.GY+1,58,6,0,0,PI2);x.fill()});
    x.fillStyle="#8a5526";x.beginPath();x.roundRect(3,221,374,95,12);x.fill();x.fillStyle="#b87c42";x.beginPath();x.roundRect(6,221,368,90,10);x.fill();x.strokeStyle="rgba(90,50,20,.3)";x.lineWidth=1.5;[244,306].forEach(y=>{x.beginPath();x.moveTo(8,y);x.lineTo(372,y);x.stroke()})},
  // 3. sınıf (f.kapi): kuleler müze kapısının iki sütunu. Kapı taşı halatla iner; sütunlar eşitse düz oturur, kapı açılır.
  muze(x,S,f,ok,an,el,a){const L=this.LX+this.TW/2,R=this.RX-this.TW/2,GY=this.GY,w=R-L,u=an&&!an.fark?yum((el-104)/34):0,h=Math.min(84,kuT(f.sol)*f.kat-9),o=h/84;x.save();x.fillStyle="#efe2c4";x.fillRect(L,GY-h-8,w,h+8);x.fillStyle="#3c4a63";x.fillRect(L+6,GY-h,w-12,h);
    spr(x,"bone",(L+R)/2,GY-46*o,40*o,{rot:.78});x.fillStyle="#8d99a8";x.fillRect((L+R)/2-18,GY-20,36,20);
    const k=(w-12)/2*(1-u);[[L+6,1],[R-6-k,0]].forEach(q=>{x.fillStyle="#9b5c2a";x.fillRect(q[0],GY-h,k,h);x.strokeStyle="#5d3616";x.lineWidth=2;x.strokeRect(q[0],GY-h,k,h);if(k>14){x.strokeRect(q[0]+6,GY-h+8*o,k-12,28*o);x.strokeRect(q[0]+6,GY-h+44*o,k-12,30*o);x.fillStyle="#ffd43b";x.beginPath();x.arc(q[1]?q[0]+k-4:q[0]+4,GY-44*o,2.6,0,PI2);x.fill()}});x.restore();
    const z=ok?S.t-S.okT:0;dn(x,"dino_b",ok?ara(150,L+w*.22,yum(z/20)):150+Math.sin(S.t/50)*10*a,GY,34,{sag:ok||Math.cos(S.t/50)>0,zip:ok?Math.abs(Math.sin(z/7))*8*a:Math.max(0,Math.sin(S.t/12))*5*a})},
  lento(x,S,f,ok,an,el,a,solY,bil,n){const X0=this.LX-40,X1=this.RX+40,cx=(X0+X1)/2,H=24,UST=28,in0=an?an.fark?yum((el-64)/26)*(1-yum((el-134)/30)):yum((el-64)/26):0,y=ara(UST+Math.sin(S.t/20)*2.5*a,solY-H,in0),don=an&&an.fark&&in0>.9?Math.sin(S.t/5)*.028:(1-in0)*Math.sin(S.t/26)*.02*a;
    x.save();x.translate(cx,y+H/2);x.rotate(don);x.strokeStyle="#7a5a34";x.lineWidth=2.4;[-70,70].forEach(d=>{x.beginPath();x.moveTo(d,-H/2);x.lineTo(d*.8,-y-20);x.stroke()});const g=x.createLinearGradient(0,-H/2,0,H/2);g.addColorStop(0,"#f1e6cf");g.addColorStop(1,"#c3ae86");x.fillStyle=g;x.strokeStyle="#5f5442";x.lineWidth=2.2;x.beginPath();x.roundRect(-(X1-X0)/2,-H/2,X1-X0,H,4);x.fill();x.stroke();yaz(x,"Dino Müzesi",0,1.5,18,"#5a3510","900");x.restore();
    if(an&&an.fark){const kp=yum((el-64)/22);x.save();x.globalAlpha=kp;[[-34,0,46],[0,-4,52],[34,2,46]].forEach((q,i)=>spr(x,"hr_cloud",this.RX+q[0]+Math.sin(S.t/20+i*2)*2*a,solY+q[1],q[2],{yon:"w"}));x.restore();if(kp>0)yazK(x,n>1?"? + ?":"?",this.RX,bil-37,26,"#5b3fd6","#fff",6)}
    if(ok)ucus(x,"e_2665",350,120,S.t-S.okT,3,21)},
  draw(x,S,A){if(S.an&&S.an.bitti&&S.okT==null&&kilitAc(S)){S.an=null;S.msg=null;S.kes=0}const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.3:1,an=S.an,el=an?S.t-an.t0:0,GY=this.GY,n=f.kac||1;
    if(an&&!an.bitti&&el>168){an.bitti=true;if(!an.fark){S.okT=S.t;bitir(S,A)}else{soyle(S,f.kapi?"Kapı taşı eğri durdu, yukarı kalktı.":"Köprü eğri, dino geri döndü.");A.fail()}}
    zeminOnb(S,"zem",x,W,H,y=>this.zemin(y,W,H));spr(x,"hr_cloud",185+100*Math.sin(S.t/150),24,52,{al:.8});
    if(f.kapi)this.muze(x,S,f,ok,an,el,a);
    // sol kule
    let y=GY;const giris=yum((S.t-S.bas-10)/26);f.sol.forEach((t,i)=>{const h=this.h(f,t),dus=t.yeni?(1-giris)*-160:0;y-=h;this.tas(x,f,this.LX,y+dus,h,t,t.renk)});const solY=y;
    // sağ kule: bilinen taşlar; eksik taş tezgâhtan iner
    y=GY;f.sag.forEach(t=>{const h=this.h(f,t);y-=h;this.tas(x,f,this.RX,y,h,t,t.renk)});const bil=y,uc=an?yum(el/34):0;let sagY=bil;
    // kesilen taş buluta iner; bulut yalnız kuleler eşitse açılır (yanlışta az mı çok mu olduğu görünmez)
    if(an){const dog=!an.fark,h=an.v*f.kat,yk=dog?1:clamp((52-el)/14,0,1);if(yk>0){x.save();x.globalAlpha=yk;for(let i=0;i<n;i++)this.tas(x,f,this.RX,ara(250,dog?bil-(i+1)*h:bil-20,uc)-Math.sin(uc*Math.PI)*46,h,{v:an.v},f.renk);x.restore()}sagY=dog?bil-n*h:solY;if(uc>=1&&!an.son){an.son=1;tin(260,.12)}}
    // hedef: karşı kulenin üstünde bulut, içinde eksik taş
    const ac=an&&!an.fark?yum((el-36)/26):0;if(ac<1){const cy=bil-41;x.save();x.globalAlpha=1-ac;for(let yy=cy-34;yy>solY-4;yy-=30)[-20,20].forEach((q,i)=>spr(x,"hr_cloud",this.RX+q+Math.sin(S.t/24+i*2+yy)*3*a+Math.sign(q)*ac*60,yy,62,{yon:"w"}));[[-34,6,58],[34,6,58],[0,-12,76],[0,14,70]].forEach((q,i)=>spr(x,"hr_cloud",this.RX+q[0]+(q[0]?Math.sign(q[0]):0)*ac*60+Math.sin(S.t/22+i*2)*4.5*a,cy+q[1],q[2],{yon:"w"}));x.restore();if(!an||an.fark&&el<64)yazK(x,n>1?"? + ?":"?",this.RX,cy+4+Math.sin(S.t/12)*2*a,26,"#5b3fd6","#fff",6)}
    // köprü
    const X0=this.LX+this.TW/2,X1=this.RX-this.TW/2,kp=an?yum((el-64)/22):0;if(f.kapi)this.lento(x,S,f,ok,an,el,a,solY,bil,n);else{if(kp>0){const x1=ara(X0,X1,kp),y1=ara(solY,sagY,kp)+(an.fark?Math.sin(S.t/5)*7*kp:0);x.save();x.lineCap="round";x.strokeStyle="#6b3d14";x.lineWidth=10;x.beginPath();x.moveTo(X0-12,solY-3);x.lineTo(x1+12*kp,y1-3);x.stroke();x.strokeStyle="#d99a52";x.lineWidth=6;x.beginPath();x.moveTo(X0-12,solY-4);x.lineTo(x1+12*kp,y1-4);x.stroke();x.restore()}
    if(!kp){const sl=Math.sin(S.t/23)*2*a;x.save();x.translate(X0-6,solY-3);x.rotate(-1.36+sl*.012);[[10,"#6b3d14"],[6,"#d99a52"]].forEach(q=>{x.strokeStyle=q[1];x.lineWidth=q[0];x.lineCap="round";x.beginPath();x.moveTo(0,0);x.lineTo(46,0);x.stroke()});x.restore()} // kapalı köprü
    if(kp>0&&an.fark){x.save();x.globalAlpha=kp;[[0,0,42],[24,-6,48],[20,14,44]].forEach((q,i)=>spr(x,"hr_cloud",X1+q[0]+Math.sin(S.t/20+i*2)*2*a,solY+q[1],q[2],{yon:"w"}));x.restore();yazK(x,n>1?"? + ?":"?",this.RX+(n>1?6:0),bil-37,26,"#5b3fd6","#fff",6)} // yanlışta köprünün ucu bulutta kalır
    // dino: yürür; köprü eğriyse yarı yoldan kayarak döner
    {const h=40,kd=an&&an.fark,u=an?clamp((el-92)/62,0,1):0;let px=this.LX,py=solY,rot=0,zip=Math.max(0,Math.sin(S.t/13))*7*a,sag=true;if(an&&u>0){const v=kd?(u<.55?u/.55*.5:.5-(u-.55)/.45*.5):u;px=ara(this.LX,this.RX,yum(v));const k=clamp((px-X0)/(X1-X0),0,1);py=ara(solY,sagY,k)-(px>X0-8&&px<X1+8?7:0);zip=0;rot=kd&&u>.4&&u<1?Math.sin(S.t/2)*.14:Math.sin(S.t/4)*.04;if(kd&&u>=.55)sag=false}
      if(ok){px=this.RX;py=sagY;zip=Math.abs(Math.sin((S.t-S.okT)/7))*7*a}dn(x,"dino_b",px,py,h,{sag,golge:false,zip,rot});if(ok)ucus(x,"e_2665",this.RX+40,Math.max(64,sagY-10),S.t-S.okT,3,21)}}
    // tezgâh: taş, ölçü çizgileri, testere
    const TX=this.TX,U=this.TB/f.max,v=ok||an?0:S.kes;if(!ok){x.save();x.fillStyle="#ddd2b8";x.beginPath();x.roundRect(TX,251,this.TB,30,4);x.fill();if(v){x.fillStyle="#c8b3d6";x.beginPath();x.roundRect(TX,251,v*U,30,4);x.fill()}x.strokeStyle="#5f5442";x.lineWidth=2;x.beginPath();x.roundRect(TX,251,this.TB,30,4);x.stroke();x.strokeStyle="#4a3b2a";const by=f.boy||10,yr=by/2;for(let i=0;i<=f.max;i+=f.snap||1){x.lineWidth=i%by?1.1:2.4;x.beginPath();x.moveTo(TX+i*U,281);x.lineTo(TX+i*U,281-(i%by?i%yr?6:10:15));x.stroke()}x.restore();for(let i=0;i<=f.max;i+=by)yaz(x,f.P&&i===0?"0":f.P&&i===f.max?"1":this.yz(f,i),TX+i*U,296,17.3,"#fff7e0","900");
      const sx=TX+v*U;x.save();x.fillStyle="#cfd6de";x.strokeStyle="#4b5563";x.lineWidth=1.6;x.beginPath();x.moveTo(sx-1,284);for(let i=0;i<7;i++){x.lineTo(sx+4,280-i*5);x.lineTo(sx,277.5-i*5)}x.lineTo(sx+9,246);x.lineTo(sx+9,284);x.closePath();x.fill();x.stroke();x.restore();
      S.toz=S.toz.filter(p=>S.t-p.t<22);S.toz.forEach(p=>{const u=(S.t-p.t)/22;x.save();x.globalAlpha=1-u;x.fillStyle="#fff7e0";x.beginPath();x.arc(p.x+p.v*u*16,272+u*u*20,2.3,0,PI2);x.fill();x.restore()});
      if(!an){hap(x,v?this.yz(f,v):"kaydır",clamp(sx,86,300),234,18,"#5b3fd6","#fff");if(!v){const e=yum((S.t%120)/80);spr(x,"e_1f446",sx+18+e*90,272,28,{al:.9})}}
      [["−",6],["+",333]].forEach(q=>{kutuCiz(x,{x:q[1],y:242,w:43,h:46},q[0],24,{bg:"#fffaf0",line:"#7c5cff"})})}
    else{ozet(x,f.ansTxt,190,268,20)}
    yerSerit(x,W,H,{h:54,ow:51,soz:sozSec(S,ok,f.okSoz,an&&!an.bitti?f.kapi?"Kapı taşı sütunların üstüne iniyor…":"Taş yerine iniyor, köprü uzanıyor…":v?"Artı uzatır, eksi kısaltır.":"Testereyi kaydır, taşı kes."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
const kuY=(n,o)=>o.P?n+"/"+o.P:n;
const kuTur=(no,sol,sag,cev,o)=>Object.assign({no,sol,sag,cev,renk:(no+3)%5,max:50,boy:10,kat:2.2,okSoz:(o.kac?"İki eş taş tam oturdu!":["Kuleler eşit, köprü dümdüz!","Dino yeni kuleye geçti!",sag.length>1?"Üçüncü taş kuleyi tamamladı!":"Taban sağlam, köprü yine düz!"][no]),t:"Eşitlik: iki yan aynı değerde",a:"kule-"+[...sol,...sag].map(kuD).join(".")+"-"+cev,ansTxt:sol.map(q=>kuY(kuD(q),o)).join(" + ")+" = "+sag.map(kuD).concat(Array(o.kac||1).fill(cev)).map(n=>kuY(n,o)).join(" + "),celebMs:3400},o);
const kuDenet=(f,i,F)=>{if(kuT(f.sol)!==kuT(f.sag)+f.cev*(f.kac||1))return"eşit değil";if(f.cev>=f.max||f.cev<1)return"tezgâh";if([f.cev,...[...f.sol,...f.sag].filter(t=>!t.p).map(kuD)].some(n=>n*f.kat<17))return"taş ince";if(kuT(f.sol)*f.kat>140)return"kule yüksek";if([...f.sol,...f.sag].some(t=>kuD(t)===f.cev))return"cevap taşta yazıyor";if(i&&kuD(f.sol[0])!==kuT(F[i-1].sol))return"zincir";if(F.some((g,j)=>j<i&&g.cev===f.cev))return"aynı cevap";return null};
OYUN.atas2={sinif:2,spec:()=>Object.assign({},KU),
  uret(r){for(let d=0;d<9000;d++){const a=sec(r,[20,30]),b=ri(r,11,17),T1=a+b,s1=ri(r,12,25),c1=T1-s1,e2=ri(r,11,16),T2=T1+e2,s2=ri(r,18,34),c2=T2-s2,p3=sec(r,[[4,5],[3,5],[5,4],[5,5]]),c3=T2-p3[0]*p3[1],c4=ri(r,8,10),s4=T2-2*c4;
      const F=[kuTur(0,[{v:a,renk:0},{v:b,renk:1}],[{v:s1,renk:3}],c1,{q:"Kuleler eşit olursa köprü düz durur. Eksik taşı doğru boyda kes.",hint:"Sol kule toplam kaç? Karşı kule ona eşit olmalı."}),
        kuTur(1,[{v:T1,renk:2},{v:e2,renk:3,yeni:1}],[{v:s2,renk:1}],c2,{q:"Dino karşıya geçti, kulesine yeni taş kondu. Karşıdaki eksik taşı kes.",hint:"Sol kulenin boyu değişti. Yeni boyu kaç?"}),
        kuTur(2,[{v:T2,renk:4}],[{p:p3,renk:3}],c3,{q:"Yeni kulenin tabanı "+p3[0]+" sıra "+ek(p3[1],"lik")+" taş. Üstüne gelecek taşı kes.",hint:"Tabandaki taşlar birlikte kaç?"}),
        kuTur(3,[{v:T2,renk:1}],[{v:s4,renk:0}],c4,{kac:2,q:"Bu kuleye iki eş taş gerekiyor. Birinin boyunu bul ve kes.",hint:"İki eş taş birlikte ne kadar yer dolduracak?"})];
      if(c1<11||c2<11||c3<11||Math.abs(c1-c2)<4||T1===T2||s1===b||F.some((f,i)=>kuDenet(f,i,F)))continue;return F}
    throw new Error("kule yok")},
  denet:(f,i,F)=>kuDenet(f,i,F)||(kuT(f.sol)>100||[...f.sol,...f.sag].some(t=>t.p&&t.p.some(q=>q>5))||(f.kac===2&&f.cev*2>20)?"sınıf sınırı":null)};
GOREV.atas2="Eksik taşı kes, köprü düz dursun";AD.atas2=["Aynı Taşlı Kuleler","🌉"];
// 1. sınıf (12 Şubat, MAT.1.2.3): toplam en çok 20, cetvel 0–20, bir birim 6 boy
OYUN.atas1={sinif:1,spec:()=>Object.assign({},KU),
  uret(r){const O={max:20,boy:5,kat:6.4};for(let d=0;d<9000;d++){const a=ri(r,5,8),b=ri(r,3,6),T1=a+b,s1=ri(r,4,9),c1=T1-s1,e=ri(r,3,5),T2=T1+e,s2=ri(r,8,11),c2=T2-s2,x1=ri(r,4,7),x2=ri(r,3,5),c3=T2-x1-x2,c4=ri(r,3,5),s4=T2-2*c4;
      const F=[kuTur(0,[{v:a,renk:0},{v:b,renk:1}],[{v:s1,renk:3}],c1,{...O,q:"Kuleler eşit olursa köprü düz durur. Eksik taşı doğru boyda kes.",hint:"Sol kule toplam kaç? Karşı kule ona eşit olmalı."}),
        kuTur(1,[{v:T1,renk:2},{v:e,renk:3,yeni:1}],[{v:s2,renk:1}],c2,{...O,q:"Dino karşıya geçti, kulesine yeni taş kondu. Karşıdaki eksik taşı kes.",hint:"Sol kuleye yeni taş geldi. Şimdi boyu kaç?"}),
        kuTur(2,[{v:T2,renk:4}],[{v:x1,renk:3},{v:x2,renk:0}],c3,{...O,q:"Yeni kulede iki taş hazır. Üstüne gelecek üçüncü taşı kes.",hint:"Karşıdaki iki taş birlikte kaç? Sol kuleyle karşılaştır."}),
        kuTur(3,[{v:T2,renk:1}],[{v:s4,renk:2}],c4,{...O,kac:2,q:"Bu kuleye iki eş taş gerekiyor. Birinin boyunu bul ve kes.",hint:"İki eş taş birlikte kaç olmalı?"})];
      if(a===b||T1>15||T2>20||c1===c2||c2===c3||c3===c4||F.some((f,i)=>kuDenet(f,i,F)))continue;return F}
    throw new Error("kule1 yok")},
  denet:(f,i,F)=>kuDenet(f,i,F)||(kuT(f.sol)>20?"sınıf sınırı":null)};
GOREV.atas1="Eksik taşı kes, köprü düz dursun";AD.atas1=["Aynı Taşlı Kuleler","🌉"];
// 3. sınıf (8 Şubat, MAT.3.2.8): 1000 içinde; testere onar onar kayar, artı ve eksi birer birer
OYUN.atas3={sinif:3,spec:()=>Object.assign({},KU),
  uret(r){const O={max:400,boy:100,snap:10,kat:.23,kapi:1};for(let d=0;d<20000;d++){const a=ri(r,12,20)*10,b=ri(r,76,118),T1=a+b,s1=ri(r,90,160),c1=T1-s1,e=ri(r,76,120),T2=T1+e,s2=ri(r,120,230),c2=T2-s2,p=[ri(r,3,6),sec(r,[25,30,35,40,45])],c3=T2-p[0]*p[1],c4=ri(r,76,98),s4=T2-2*c4;
      const F=[kuTur(0,[{v:a,renk:0},{v:b,renk:1}],[{v:s1,renk:3}],c1,{...O,q:"Müze kapısının taşı, sütunlar eşitse düz oturur. Sağ sütunun eksik taşını kes.",okSoz:"Kapı taşı düz oturdu, müze açıldı!",hint:"Sol sütun toplam kaç? Sağ sütun ona eşit olmalı."}),
        kuTur(1,[{v:T1,renk:2},{v:e,renk:3,yeni:1}],[{v:s2,renk:1}],c2,{...O,q:"Kapı yükselecek, sol sütuna yeni taş kondu. Sağdaki eksik taşı kes.",okSoz:"Yüksek kapı da hazır!",hint:"Sol sütunun boyu değişti. Yeni boyu kaç?"}),
        kuTur(2,[{v:T2,renk:4}],[{p,renk:3}],c3,{...O,q:"İkinci kapıda sağ sütunun tabanı "+p[0]+" sıra "+ek(p[1],"lik")+" taş. Üstüne gelecek taşı kes.",okSoz:"İkinci kapı da dümdüz!",hint:"Tabandaki taşlar birlikte kaç?"}),
        kuTur(3,[{v:T2,renk:1}],[{v:s4,renk:0}],c4,{...O,kac:2,q:"Son kapının sağ sütununa iki eş taş gerekiyor. Birinin boyunu bul ve kes.",okSoz:"İki eş taş tam oturdu, son kapı açıldı!",hint:"İki eş taş birlikte ne kadar yer dolduracak?"})];
      if([c1,c2,c3].some(c=>c<80||c%10===0)||c4%10===0||p[0]*p[1]*O.kat<20||F.some((f,i)=>kuDenet(f,i,F)))continue;return F}
    throw new Error("kule3 yok")},
  denet:(f,i,F)=>kuDenet(f,i,F)||(kuT(f.sol)>1000?"sınıf sınırı":null)};
GOREV.atas3="Eksik taşı kes, kapı taşı düz otursun";AD.atas3=["Müze Kapısı","🏛️"];
// 4. sınıf (12 Şubat, M.4.1.7.1): paydaları eşit kesirler; tezgâh 1 bütün, 20 eş parça
OYUN.atas4={sinif:4,spec:()=>Object.assign({},KU),
  uret(r){const P=20,O={P,max:20,boy:5,kat:6.6,t:"Paydaları eşit kesirlerle eşitlik"},y=n=>n+"/"+P;for(let d=0;d<20000;d++){const a=ri(r,4,8),b=ri(r,3,7),T1=a+b,s1=ri(r,3,9),c1=T1-s1,e=ri(r,3,6),T2=T1+e,s2=ri(r,4,11),c2=T2-s2,x1=ri(r,3,7),x2=ri(r,3,6),c3=T2-x1-x2,c4=ri(r,3,6),s4=T2-2*c4;
      const F=[kuTur(0,[{v:a,renk:0},{v:b,renk:1}],[{v:s1,renk:3}],c1,{...O,q:"Kuleler eşit olursa köprü düz durur. Eksik taşı doğru kesirde kes.",hint:"Paydalar aynı. Sol kule toplam kaç yirmide bir?"}),
        kuTur(1,[{v:T1,renk:2},{v:e,renk:3,yeni:1}],[{v:s2,renk:1}],c2,{...O,q:"Dino karşıya geçti, kulesine yeni taş kondu. Karşıdaki eksik taşı kes.",hint:"Sol kulenin boyu değişti. Yeni kesri kaç?"}),
        kuTur(2,[{v:T2,renk:4}],[{v:x1,renk:3},{v:x2,renk:0}],c3,{...O,q:"Yeni kulede iki taş hazır. Üstüne gelecek üçüncü taşı kes.",hint:"Karşıdaki iki taş birlikte kaç yirmide bir?"}),
        kuTur(3,[{v:T2,renk:1}],[{v:s4,renk:2}],c4,{...O,kac:2,q:"Bu kuleye iki eş taş gerekiyor. Birinin kesrini bul ve kes.",hint:"İki eş taş birlikte ne kadar yer dolduracak?"})];
      if(a===b||T1<9||T2<14||T2>19||new Set([c1,c2,c3,c4]).size<4||F.some((f,i)=>kuDenet(f,i,F)))continue;return F}
    throw new Error("kule4 yok")},
  denet:(f,i,F)=>kuDenet(f,i,F)||(kuT(f.sol)>f.P?"sınıf sınırı":null)};
GOREV.atas4="Eksik taşı kes, köprü düz dursun";AD.atas4=["Aynı Taşlı Kuleler","🌉"];
// =====================================================================================
// 3) AYAK İZİ ROTASI (ortak motor): iz sürme. Örnek: arota2 (2. sınıf 10 Şubat), tekrarlı yönerge MAT.2.3.6, örüntü MAT.2.1.5.
//    Ocak'taki Balığın Yolu ve Posta Gemisi'nden farkı: ok kartı, yönerge ya da hedef verilmez. Çocuk görünen ayak izlerinden tekrar eden adımları
//    kendisi çıkarır, yağmurun sildiği izleri karelere basar. Tamam'da anne dino izi koklayarak yürür: iz aynı adımları tekrarlıyorsa çalıya varır,
//    yavru çıkar; tekrarlamıyorsa anne izi tanımaz, geri döner (hangi izin yanlış olduğu söylenmez), kilit açılınca basılan izler silinir.
//    Turlar bağlı: anne yavruyu bulduğu çalıdan sıradaki izi sürer, bulunan yavrular yuvalara yerleşir (sırası 2 → 3 → 3, ortası silik → 4, iki yeri silik).
//    f: {yol:[kare...] (0: başlangıç, son: çalı), gor:[görünen sıra noları], blok:[yönler], cali:[boş çalılar], no}
// =====================================================================================
const RT_Y=[[1,0,"sağa"],[0,1,"aşağı"],[-1,0,"sola"],[0,-1,"yukarı"]],RT_YV=["dino_b","dino_r","dino_o","dino_p"];
const RT={W:380,H:372,X0:6,Y0:5,C:46,N:8,M:6,bg(){},
  mz(k){return{x:this.X0+(k%8+.5)*this.C,y:this.Y0+(Math.floor(k/8)+.5)*this.C}},
  hucre(p){const c=Math.floor((p.x-this.X0)/this.C),s=Math.floor((p.y-this.Y0)/this.C);return c<0||s<0||c>7||s>5?-1:s*8+c},
  yon(a,b){const d=b-a;return d===1?0:d===8?1:d===-1?2:3},
  komsu(a,b){const dx=Math.abs(a%8-b%8),dy=Math.abs(Math.floor(a/8)-Math.floor(b/8));return dx+dy===1},
  eksik:f=>f.yol.map((_,i)=>i).filter(i=>i&&i<f.yol.length-1&&!f.gor.includes(i)).map(i=>f.yol[i]),
  // yağmur bulutunun yeri: izlerin, çalıların ve annenin olmadığı 3 × 2 karelik boşluk (hiçbirinin üstüne binmesin)
  bosYer(f){const D=f.yol.concat(f.cali);let en=null;for(const [w,h] of [[3,2],[2,2],[2,1]]){for(let s=0;s<=6-h;s++)for(let c=0;c<=8-w;c++){let ok=true;for(let i=0;i<w;i++)for(let j=0;j<h;j++)if(D.includes((s+j)*8+c+i))ok=false;if(ok&&!en)en={x:this.X0+(c+w/2)*this.C,y:this.Y0+(s+h/2)*this.C,g:w===3?26:12}}if(en)return en}return{x:330,y:28,g:8}},
  dolu(f,k){return k===f.yol[0]||f.gor.some(i=>f.yol[i]===k)},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.iz=[];S.sc=null;S.an=null;S.okT=null;S.zem=null;S.bas=S.t;S.cek=false;S.blt=this.bosYer(f);
    A.btn("↩ İzleri sil",()=>{if(S.locked||S.an)return;S.iz=[];S.sc=null;S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(!S.iz.length){soyle(S,"Önce boş karelere ayak izi bas.");return}S.msg=null;S.cek=false;const son=f.yol[f.yol.length-1],E=this.eksik(f),ok=E.length===S.iz.length&&E.every(k=>S.iz.some(q=>q.k===k))&&(S.sc==null||S.sc===son);
      const ilk=[0];for(let i=1;f.gor.includes(i);i++)ilk.push(i);S.an={t0:S.t,ok,L:ok?f.yol.slice(0,-1):ilk.map(i=>f.yol[i]),bitti:false,son:0}},"")},
  bas_(S,k){const f=S.f;if(k<0||this.dolu(f,k))return false;const C=[f.yol[f.yol.length-1]].concat(f.cali);if(C.includes(k)){S.sc=S.sc===k?null:k;return true}if(S.iz.some(q=>q.k===k))return false;S.iz.push({k,t:S.t});return true},
  down(p,S){if(S.locked||S.an)return;const k=this.hucre(p);if(k<0)return;S.msg=null;const j=S.iz.findIndex(q=>q.k===k);if(j>=0){S.iz.splice(j,1);ipucuKapat();ses("pop");return}
    if(this.dolu(S.f,k)){soyle(S,"Burada iz var. Boş kareye bas.");return}if(this.bas_(S,k)){ipucuKapat();ses("pop");S.cek=true}},
  move(p,S){if(!S.cek||S.locked||S.an)return;const k=this.hucre(p),f=S.f;if(k<0||f.yol[f.yol.length-1]===k||f.cali.includes(k))return;if(this.bas_(S,k))ses("pop")},
  up(p,S){S.cek=false},
  // basılan izlerin yönü basma sırasına değil yola bağlıdır: anneden (ve boşluktan sonraki görünen izden) yürünerek bulunur; yürüyüşe bağlanmayan iz yönsüzdür
  yonler(f,S){const an=S.iz.map(q=>q.k).join();if(S.yk&&S.yk.an===an)return S.yk.Y;const P=S.iz.map(q=>q.k),Y={},G={};f.gor.forEach(i=>{G[f.yol[i]]={i,d:this.yon(f.yol[i-1],f.yol[i])}});let g=0;while(f.gor.includes(g+1))g++;
    const yuru=bas=>{let en={n:0,s:-1,L:[]},say=0;const kul=new Set([bas]),L=[],git=(k,n,s)=>{if(say++>4000)return;if(n>en.n||n===en.n&&s>en.s)en={n,s,L:L.slice()};for(let q=0;q<4;q++){const c=k%8+RT_Y[q][0],r=Math.floor(k/8)+RT_Y[q][1],y=r*8+c;if(c<0||r<0||c>7||r>5||kul.has(y))continue;const iz=P.includes(y)&&Y[y]==null;if(!iz&&!(G[y]&&G[y].d===q&&G[y].i>g))continue;kul.add(y);L.push([y,q,iz]);git(y,n+(iz?1:0),s+(this.yon(f.yol[Math.max(0,f.yol.indexOf(y)-1)],y)===q&&f.yol.includes(y)?1:0));L.pop();kul.delete(y)}};git(bas,0,0);en.L.forEach(e=>{if(e[2])Y[e[0]]=e[1]})};
    yuru(f.yol[g]);f.gor.filter(i=>i>g).sort((a,b)=>b-a).forEach(i=>yuru(f.yol[i]));S.yk={an,Y};return Y},
  // dino ayak izi (yerdeki iz: elle çizim): arkada geniş, dolgun taban; önde üç kısa, kalın, yuvarlak parmak. yon: yürüdüğü taraf
  izCiz(x,cx,cy,yon,s,col,al){x.save();x.translate(cx,cy);x.rotate(yon*Math.PI/2);if(al!=null)x.globalAlpha*=al;x.fillStyle=col;x.beginPath();x.ellipse(-s*.24,0,s*.2,s*.17,0,0,PI2);x.fill();
    [[.32,-.36,-.62],[.5,0,0],[.32,.36,.62]].forEach(q=>{const X=s*q[0],Y=s*q[1],a=Math.atan2(Y,X+s*.24),n=s*.12;x.beginPath();x.moveTo(-s*.24-Math.sin(a)*n*-1,-Math.cos(a)*n);x.quadraticCurveTo(X*.45+Math.sin(a)*n*1.35,Y*.55-Math.cos(a)*n*1.35,X,Y);x.quadraticCurveTo(X*.45-Math.sin(a)*n*1.35,Y*.55+Math.cos(a)*n*1.35,-s*.24-Math.sin(a)*n,Math.cos(a)*n);x.closePath();x.fill()});x.restore()},
  zemin(x,W,H){x.fillStyle="#a9d173";x.fillRect(0,0,W,H);x.fillStyle="#c79f5c";x.beginPath();x.roundRect(2,1,376,284,10);x.fill();for(let k=0;k<48;k++){const m=this.mz(k),h=this.C/2-1;x.fillStyle=(k%8+Math.floor(k/8))%2?"#f6e2b4":"#eed59f";x.beginPath();x.roundRect(m.x-h,m.y-h,h*2,h*2,6);x.fill()}},
  draw(x,S,A){const f=S.f;if(S.an&&S.an.bitti&&S.okT==null&&kilitAc(S)){S.an=null;S.msg=null;S.iz=[];S.sc=null}
    const W=A.W,H=A.H,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.3:1,an=S.an,el=an?S.t-an.t0:0,T=an&&an.ok?13:15,n=an?an.L.length-1:0,son=f.yol[f.yol.length-1];
    if(an&&!an.bitti&&el>n*T+(an.ok?10:62)){an.bitti=true;if(an.ok){S.okT=S.t;bitir(S,A)}else{soyle(S,"Anne bu izi tanımadı. Sıraya bak.");A.fail()}}
    zeminOnb(S,"zem",x,W,H,y=>this.zemin(y,W,H));
    // görünen izler, sonra çocuğun bastıkları
    // açılışta izler yürüyüş sırasıyla, anneden başlayarak belirir; iz basılana kadar arada bir aynı sırayla hafifçe zıplar (yürüyüş yönü görünür)
    const at=S.t-S.bas,dv=at>330&&!an&&!S.iz.length?at%330:at;f.gor.forEach((i,j)=>{const m=this.mz(f.yol[i]),u=clamp((dv-1-j*11)/11,0,1),ac=at<330;if(ac&&u<=0)return;this.izCiz(x,m.x,m.y,this.yon(f.yol[i-1],f.yol[i]),36*(ac?1.4-.4*yum(u):1+.18*Math.sin(u*Math.PI)*a),"#6b4320",ac?Math.min(1,u*2):1)});
    const Yn=ok?null:this.yonler(f,S);S.iz.forEach(q=>{const m=this.mz(q.k),u=clamp((S.t-q.t)/8,0,1),j=f.yol.indexOf(q.k),yn=ok?this.yon(f.yol[j-1],q.k):Yn[q.k],bz=36*(1.35-.35*u),al=ok||!an?1:.85;x.save();x.strokeStyle="rgba(124,92,255,.55)";x.lineWidth=2;x.beginPath();x.roundRect(m.x-20,m.y-20,40,40,7);x.stroke();
      if(yn==null){x.globalAlpha*=al;x.fillStyle="#5b3fd6";x.beginPath();x.arc(m.x,m.y,bz*.3,0,PI2);x.fill()}x.restore();if(yn!=null)this.izCiz(x,m.x,m.y,yn,bz,ok?"#1f7a55":"#5b3fd6",al)});
    // başlangıç karesi
    {const m=this.mz(f.yol[0]);x.save();x.fillStyle="rgba(255,255,255,.55)";x.strokeStyle="#8a5a22";x.lineWidth=2;x.setLineDash([5,4]);x.beginPath();x.roundRect(m.x-20,m.y-20,40,40,8);x.fill();x.stroke();x.restore()}
    // çalılar: birinde yavru saklı
    [son].concat(f.cali).forEach((k,i)=>{const m=this.mz(k),sl=Math.sin(S.t/14+k)*.09*a+(ok&&!i?Math.sin(S.t/3)*.1*Math.max(0,1-z/40):0);golge(x,m.x,m.y+18,40);if(S.sc===k&&!ok){x.save();x.strokeStyle="#7c5cff";x.lineWidth=3;x.beginPath();x.roundRect(m.x-21,m.y-21,42,42,8);x.stroke();x.restore()}
      sprG(x,"e_1f33f",m.x-9,m.y+20,34,{rot:sl-.25});sprG(x,"e_1f33f",m.x+9,m.y+20,34,{rot:sl+.25,flip:true});sprG(x,"e_1f33f",m.x,m.y+20,40,{rot:sl})});
    if(ok){const m=this.mz(son),u=yum((z-50)/36),X=ara(m.x,62+f.no*85,u),Y=ara(m.y+19,308,u)-Math.sin(u*Math.PI)*40;S.yv=[X,Y,u]} // yavru çalıdan çıkar, sonra yuvasına zıplar
    // anne dino: izi koklayarak yürür
    {let k=an?Math.min(n,Math.floor(el/T)):0,u=an&&k<n?clamp(el/T-k,0,1):0;if(an&&k>an.son){an.son=k;tin(330+k*28,.05)}const p0=this.mz(an?an.L[k]:f.yol[0]),p1=an&&k<n?this.mz(an.L[k+1]):p0;let X=ara(p0.x,p1.x,u),Y=ara(p0.y,p1.y,u);if(p1.x!==p0.x)S.yn=p1.x>p0.x;else if(S.yn==null)S.yn=p0.x<190;
      const dur=an&&!an.ok&&k>=n,e=el-n*T;if(dur&&!an.bitti)X+=Math.sin(e/4)*3*a;
      dn(x,"hr_sauropod",X,Y+18-(an&&k<n?Math.abs(Math.sin(u*Math.PI))*4:0),42,{sag:!!S.yn,zip:ok?Math.abs(Math.sin(z/8+1))*5*a:an?0:Math.max(0,Math.sin(S.t/12))*7*a,rot:dur?Math.sin(e/5)*.05*a:an&&k<n?.06*(S.yn?1:-1):0});
      if(dur)yazK(x,"?",X+(X>330?-26:26),clamp(Y-24,16,280),26,"#c2410c","#fff",5);if(ok)ucus(x,"e_2665",clamp(X,40,340),Math.max(66,Y-24),z,3,22)}
    // yağmur bulutu haritanın üstünde gezer
    if(!ok){const cx=S.blt.x+Math.cos(S.t/45)*S.blt.g*a,cy=S.blt.y-10+Math.sin(S.t/60)*3*a;x.save();x.globalAlpha=.75;x.strokeStyle="#4f9be0";x.lineWidth=3;x.lineCap="round";for(let i=0;i<6;i++){const u=((S.t/24+i*.37)%1),px=cx-24+i*10;x.beginPath();x.moveTo(px,cy+12+u*22);x.lineTo(px-2,cy+18+u*22);x.stroke()}x.restore();spr(x,"hr_cloud",cx,cy,58,{al:.85})}
    // yuvalar: bulunan yavrular
    for(let i=0;i<4;i++){const cx=62+i*85,cy=303;yuva(x,cx,cy,50);if(i<f.no)dn(x,RT_YV[i],cx,cy+5,30,{golge:false,sag:i%2===0,zip:Math.max(0,Math.sin(S.t/13+i*1.7))*3*a})}
    
    if(ok&&S.yv)dn(x,RT_YV[f.no],S.yv[0],S.yv[1],33,{golge:false,zip:S.yv[2]>0&&S.yv[2]<1?0:Math.abs(Math.sin(z/7))*7*a,sag:S.yv[0]<190});
    yerSerit(x,W,H,{h:50,ow:47,soz:sozSec(S,ok,f.bul,an&&!an.bitti?"Anne izleri koklayarak yürüyor…":S.iz.length?"Bastığın ize dokunursan silinir.":"Boş kareye dokun, ayak izi bas."),mood:ok?"wow":"happy",hop:z})}};
// adım listesinden yol; haritadan taşarsa ya da kendine değerse yok
function rtYol(bas,A){const Y=[bas];let c=bas%8,s=Math.floor(bas/8);for(const v of A){c+=RT_Y[v][0];s+=RT_Y[v][1];if(c<0||s<0||c>7||s>5)return null;const q=s*8+c;if(Y.includes(q))return null;Y.push(q)}return Y}
const rtAdim=(B,p)=>p.buyu?[0,1,2].reduce((L,i)=>L.concat(Array(i+1).fill(B[0]),[B[1]]),[]):Array.from({length:B.length*p.k},(_,i)=>B[i%B.length]);
// boşluğu kurala bakmadan en kısa yoldan bağlamanın kaç yolu var (azsa sınanarak geçilir)
const rtKisa=(A,gor)=>{const n=[0,0,0,0];let g=0;while(gor.includes(g+1))g++;for(let i=g;i<A.length&&(i===g||!gor.includes(i));i++)n[A[i]]++;const F=m=>m<2?1:m*F(m-1),x=Math.abs(n[0]-n[2]),y=Math.abs(n[1]-n[3]);return F(x+y)/F(x)/F(y)};
const rtDenet=(f,i,F)=>{const n=f.blok.length,Y=rtYol(f.yol[0],f.adm);if(!Y||Y.join()!==f.yol.join())return"yol";if(RT.eksik(f).length<2)return"az eksik";let g=0;while(f.gor.includes(g+1))g++;if(g<(f.buyu?5:n+1))return"kural görünmüyor";if(!f.cali.length&&rtKisa(f.adm,f.gor)<8)return"boşluk kolay";
  for(const c of f.cali)if(f.yol.includes(c)||RT.komsu(c,f.yol[f.yol.length-2]))return"boş çalı";if(i&&F[i-1].yol[F[i-1].yol.length-1]!==f.yol[0])return"zincir";return null};
// P: tur başına {n: blok boyu, k: tekrar, gor, c: boş çalı, buyu}; M: metinler
function rtUret(r,P,M){for(let d=0;d<4000;d++){let bas=ri(r,0,47);const F=[],kul=new Set();for(let no=0;no<4;no++){const p=P[no];let ol=null;for(let q=0;q<200&&!ol;q++){const B=Array.from({length:p.n},()=>ri(r,0,3)),ad=p.n===2?B.join():B.slice().sort().join();if(new Set(B).size<2||B.some((v,j)=>(v+2)%4===B[(j+1)%p.n])||kul.has(ad+p.n))continue;if(B.some((_,s)=>s&&B.every((v,j)=>v===B[(j+s)%p.n])))continue;const A=rtAdim(B,p);if(!p.c&&rtKisa(A,p.gor)<8)continue;const Y=rtYol(bas,A);if(Y)ol={B,A,Y,ad}}
      if(!ol)break;const {B,A,Y}=ol,son=Y[Y.length-1],bsk=new Set();if(!p.buyu)for(let q=2;q<=6;q++){if(q===p.n||q>Math.max(...p.gor)||p.gor.some(v=>A[v-1]!==A[(v-1)%q]))continue;let c=bas%8,e=Math.floor(bas/8);for(let v=0;v<16;v++){const z=A[v%q];c+=RT_Y[z][0];e+=RT_Y[z][1];if(c<0||e<0||c>7||e>5)break;if(v>=p.gor.length)bsk.add(e*8+c)}}const ad=karis(r,Array.from({length:48},(_,k)=>k)).filter(k=>!Y.includes(k)&&!bsk.has(k)&&!RT.komsu(k,Y[Y.length-2])&&!RT.komsu(k,son)&&Math.abs(k%8-son%8)+Math.abs(Math.floor(k/8)-Math.floor(son/8))<=4),cali=[];for(const k of ad){if(cali.length>=p.c)break;if(!cali.some(e=>RT.komsu(e,k)))cali.push(k)}if(cali.length<p.c)break;
      kul.add(ol.ad+p.n);F.push({no,yol:Y,adm:A,gor:p.gor,blok:B,cali,buyu:p.buyu,t:p.buyu?"Büyüyen adım örüntüsü":"Tekrar eden adımlar",a:"iz-"+bas+"-"+A.join(""),ansTxt:p.buyu?"1, 2, 3 kare "+RT_Y[B[0]][2]+", aralarda 1 kare "+RT_Y[B[1]][2]:"tekrar eden adımlar: "+B.map(v=>RT_Y[v][2]).join(", "),celebMs:3600,bul:["İlk yavru çalıdan çıktı!","İkinci yavru da bulundu!","Üçüncü yavru da burada!","Dört yavru da yuvasında!"][no],q:M[no][0],hint:M[no][1]});bas=son}
    if(F.length===4&&F.every((f,i)=>!rtDenet(f,i,F)))return F}
  throw new Error("rota yok")}
const RT_1="Yavru dino hep aynı adımları tekrarladı. Yağmurun sildiği izleri tamamla, yavruyu bul.",RT_G="Tekrar eden adımları bul, silinen izleri tamamla";
OYUN.arota2={sinif:2,spec:()=>Object.assign({},RT),denet:rtDenet,uret:r=>rtUret(r,[{n:2,k:4,gor:[1,2,3,4],c:2},{n:3,k:3,gor:[1,2,3,4,5],c:2},{n:3,k:3,gor:[1,2,3,4],c:0},{n:4,k:3,gor:[1,2,3,4,5,8],c:1}],
  [[RT_1,"Anneden başla, her adımın yönünü söyle. Hangi sıra tekrar ediyor?"],["İkinci yavru üç adımı tekrarlıyor. Silinen izleri bas, çalısını bul.","Adımların yönünü sesli söyle. Aynı sözler nerede yeniden başlıyor?"],
   ["Bu yavrunun çalısı belli, izleri silinmiş. Aynı adımlarla çalıya ulaş.","Kısa yol tutmaz. Yavru hangi adımları tekrarlıyordu?"],["Son yavru dört adımı tekrarlıyor. İki yerde silinen izleri bas.","İzleri parmağınla gez. Hangi iz ilk izle aynı yöne bakıyor?"]])};
GOREV.arota2=RT_G;
// 1. sınıf (15 Şubat): önce iki, sonra üç adımlık sıra; en çok 9 iz
OYUN.tsub1rota={sinif:1,spec:()=>Object.assign({},RT),denet:rtDenet,uret:r=>rtUret(r,[{n:2,k:3,gor:[1,2,3],c:1},{n:2,k:4,gor:[1,2,3,4],c:1},{n:2,k:4,gor:[1,2,3,6],c:1},{n:3,k:3,gor:[1,2,3,4,5,6],c:2}],
  [[RT_1,"Anneden başla, yönleri söyle: önce ne yana, sonra ne yana?"],["İkinci yavru daha uzağa gitmiş. Silinen izleri bas, çalısını bul.","Adımların yönünü sesli söyle. Hangi sözler tekrar ediyor?"],
   ["Bu yavrunun izleri iki yerde silinmiş. Aynı adımlarla hepsini tamamla.","Boşluğun önündeki ve arkasındaki izlere bak."],["Son yavru üç adımı tekrarlıyor. Silinen izleri bas, çalısını bul.","Bu kez iki değil, üç adım tekrar ediyor. Parmağınla izle."]])};
GOREV.tsub1rota=RT_G;AD.tsub1rota=["Ayak İzi Rotası","👣"];
// 3. sınıf (2 Şubat, MAT.3.2.5): dört ve beş adımlık sıra, büyüyen örüntü
OYUN.arota3={sinif:3,spec:()=>Object.assign({},RT),denet:rtDenet,uret:r=>rtUret(r,[{n:3,k:3,gor:[1,2,3,4],c:2},{n:4,k:3,gor:[1,2,3,4,5,9],c:1},{n:2,buyu:1,gor:[1,2,3,4,5],c:2},{n:5,k:2,gor:[1,2,3,4,5,6],c:3}],
  [[RT_1,"Anneden başla, her adımın yönünü söyle. Kaç adımda bir sıra başa dönüyor?"],["İkinci yavru dört adımı tekrarlıyor ama izleri iki yerde silinmiş. Boşlukları aynı sırayla doldur.","Adımların yönünü baştan söyle. Aynı sözler nerede yeniden başlıyor?"],
   ["Bu yavru tekrar etmiyor: aynı yöne her seferinde bir kare fazla gidiyor. İzleri tamamla.","Dönüşlerin arasındaki kareleri say. Sayılar nasıl değişiyor?"],["Son yavru aynı beş adımı iki kez yürümüş. İkinci yürüyüşün izlerini tamamla.","İlk beş adımın yönünü sırayla söyle. Sonra ne gelir?"]])};
GOREV.arota3="Adımların kuralını bul, silinen izleri tamamla";AD.arota3=["Ayak İzi Rotası","👣"];
// ---- 4. sınıf (1 Şubat, M.4.1.7.1): yol 1 bütün, eş karelere ayrılmış. Kartlar yavrunun yürüdüğü kesirleri yazar (ileri, geri); çocuk durduğu kareye iz basar.
//    Yanlışta anne o kareye gider, yavruyu bulamaz ve döner (yakın ya da uzak denmez). Turlar bağlı: anne önceki durağın üstünden başlar.
const KY=Object.assign({},RT,{
  yol(P){const u=P===12?[7,5]:[6,4],L=[];for(let c=0;c<u[0];c++)L.push(8+c);L.push(16+u[0]-1);for(let i=0;i<u[1];i++)L.push(24+u[0]-1-i);return L},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.sc=null;S.an=null;S.okT=null;S.zem=null;S.bas=S.t;S.Y=this.yol(f.P);
    A.btn("↩ İzi sil",()=>{if(S.locked||S.an)return;S.sc=null;S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(S.sc==null){soyle(S,"Önce yolda bir kareye iz bas.");return}S.msg=null;S.an={t0:S.t,ok:S.sc===f.cev,bitti:false,son:0}},"")},
  down(p,S){if(S.locked||S.an)return;const k=S.Y.indexOf(this.hucre(p));if(k<0||!k&&f_bas(S)){soyle(S,"İzi yolun karelerine bas.");return}if(k===f_bas(S)){soyle(S,"Burada anne duruyor. Başka kareye bas.");return}S.sc=S.sc===k?null:k;S.sT=S.t;S.msg=null;ipucuKapat();ses("pop")},
  move(){},up(){},
  zemin(x,W,H,f){x.fillStyle="#a9d173";x.fillRect(0,0,W,H);x.fillStyle="rgba(70,110,40,.25)";for(let i=0;i<34;i++){x.beginPath();x.ellipse((i*89+20)%W,8+(i*53)%280,3,1.6,0,0,PI2);x.fill()}const Y=this.yol(f.P);
    // başlangıç (0): yolun dışında yuvarlak taş; yolda tam P kare kalır
    {const m=this.mz(Y[0]);x.fillStyle="rgba(50,70,25,.35)";x.beginPath();x.ellipse(m.x-1,m.y+17,20,9,0,0,PI2);x.fill();const g=x.createLinearGradient(0,m.y,0,m.y+24);g.addColorStop(0,"#c3ccd4");g.addColorStop(1,"#8b97a3");x.fillStyle=g;x.strokeStyle="#64707c";x.lineWidth=2;x.beginPath();x.ellipse(m.x-1,m.y+13,19,9,0,0,PI2);x.fill();x.stroke()}
    Y.slice(1).forEach(k=>{const m=this.mz(k);x.fillStyle="#c79f5c";x.beginPath();x.roundRect(m.x-25,m.y-25,50,50,8);x.fill()});Y.slice(1).forEach((k,i)=>{const m=this.mz(k),h=22;x.fillStyle=i%2?"#f6e2b4":"#eed59f";x.beginPath();x.roundRect(m.x-h,m.y-h,h*2,h*2,6);x.fill()});
    const a=this.mz(Y[0]),b=this.mz(Y[f.P]);yaz(x,"0",a.x,a.y-34,19,"#3f5f1f","900");yaz(x,"1 bütün",b.x-62,b.y+1,18,"#3f5f1f","900")},
  kart(f,i){const n=f.kr.length,w=n>2?116:140;return{x:190-(n*w+(n-1)*8)/2+i*(w+8),y:195,w,h:72}},
  draw(x,S,A){const f=S.f;if(S.an&&S.an.bitti&&S.okT==null&&kilitAc(S)){S.an=null;S.msg=null;S.sc=null}
    const W=A.W,H=A.H,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.3:1,an=S.an,el=an?S.t-an.t0:0,b0=f.bas,D=an?S.sc-b0:0,n=Math.abs(D),T=9,Y=S.Y;
    if(an&&!an.bitti&&el>n*T+(an.ok?8:50)){an.bitti=true;if(an.ok){S.okT=S.t;bitir(S,A)}else{soyle(S,"Yavru burada değil. Kartları yeniden oku.");A.fail()}}
    zeminOnb(S,"zem",x,W,H,y=>this.zemin(y,W,H,f));
    {const m=this.mz(Y[f.P]);bayrak(x,m.x+13,m.y+18,34,S.t)}
    if(f.son!=null){const m=this.mz(Y[f.son]);sprG(x,"e_1f33c",m.x,m.y+17,32,{rot:Math.sin(S.t/14)*.12*a})}
    if(S.sc!=null){const m=this.mz(Y[S.sc]),u=clamp((S.t-S.sT)/8,0,1),j=S.sc>0?this.yon(Y[S.sc-1],Y[S.sc]):0;x.save();x.strokeStyle=ok?"#1f7a55":"#7c5cff";x.lineWidth=3;x.beginPath();x.roundRect(m.x-21,m.y-21,42,42,7);x.stroke();x.restore();this.izCiz(x,m.x,m.y,j,36*(1.35-.35*u),ok?"#1f7a55":"#5b3fd6")}
    // anne yolda yürür; yanlışta boş karede durup döner
    {let k=b0,u=0;if(an){const s=Math.min(n,el/T),d=!an.ok&&el>n*T+34&&!an.bitti?0:0;k=b0+Math.sign(D)*Math.floor(s)+d;u=s-Math.floor(s);if(Math.floor(s)>an.son){an.son=Math.floor(s);tin(330+an.son*26,.05)}}const p=this.mz(Y[k]),q=this.mz(Y[clamp(k+(u>0?Math.sign(D):0),0,f.P)]),X=ara(p.x,q.x,u),G=ara(p.y,q.y,u)+19;if(q.x!==p.x)S.yn=q.x>p.x;else if(S.yn==null)S.yn=k<=(f.P===12?7:6);const dur=an&&!an.ok&&el>=n*T;
      dn(x,"hr_sauropod",X+(dur?Math.sin(S.t/4)*2*a:0),G,42,{sag:!!S.yn,zip:ok?Math.abs(Math.sin(z/8+1))*5*a:an?0:Math.max(0,Math.sin(S.t/12))*7*a});if(dur)yazK(x,"?",X+26,G-42,26,"#c2410c","#fff",5);if(ok)ucus(x,"e_2665",clamp(X,40,340),Math.max(62,G-42),z,3,22)}
    // yürüyüş kartları
    f.kr.forEach((c,i)=>{const b=this.kart(f,i),g=c<0;x.save();x.fillStyle="rgba(40,30,10,.28)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,12);x.fill();x.fillStyle="#fffaf0";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,12);x.fill();x.strokeStyle=ok?"#1f7a55":g?"#d9480f":"#c79a55";x.lineWidth=ok?3.5:2.2;x.stroke();x.restore();yaz(x,i+1,b.x+15,b.y+15,17.3,"#9a7a45","900");
      const X=b.x+36,M=b.y+37+Math.sin(S.t/16+i)*1.4*a;if(c==null)yaz(x,"?",X,M,30,"#7c5cff","900");else{const v=Math.abs(c),w=yazW(x,Math.max(v,f.P),21,"900")+8;yaz(x,v,X,M-14,21,"#22314d","900");yaz(x,f.P,X,M+15,21,"#22314d","900");x.save();x.strokeStyle="#22314d";x.lineWidth=2.4;x.beginPath();x.moveTo(X-w/2,M);x.lineTo(X+w/2,M);x.stroke();x.restore()}
      yaz(x,g?"geri":"ileri",b.x+(b.w>120?96:82),b.y+37,19,g?"#c2410c":"#1f7a55","900")});
    for(let i=0;i<4;i++){const cx=62+i*85,cy=303;yuva(x,cx,cy,50);if(i<f.no)dn(x,RT_YV[i],cx,cy+5,30,{golge:false,sag:i%2===0,zip:Math.max(0,Math.sin(S.t/13+i*1.7))*3*a})}
    if(ok){const m=this.mz(Y[f.cev]),u=yum((z-40)/36),X=ara(m.x+(m.x>300?-22:22),62+f.no*85,u),G=ara(m.y+19,308,u)-Math.sin(u*Math.PI)*30;dn(x,RT_YV[f.no],X,G,33,{golge:false,zip:u>0&&u<1?0:Math.abs(Math.sin(z/7))*7*a,sag:X<190})}
    yerSerit(x,W,H,{h:50,ow:47,soz:sozSec(S,ok,["İlk yavru bulundu!","İkinci yavru da bulundu!","Üçüncü yavru da burada!","Dört yavru da yuvasında!"][f.no],an&&!an.bitti?"Anne ize doğru yürüyor…":S.sc!=null?"İze dokunursan silinir.":f.soz),mood:ok?"wow":"happy",hop:z})}});
const f_bas=S=>S.f.bas;
function bayrak(x,cx,gy,h,t){x.save();x.strokeStyle="#6b3d14";x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(cx,gy);x.lineTo(cx,gy-h);x.stroke();const s=Math.sin(t/11)*2;x.fillStyle="#e4573d";x.beginPath();x.moveTo(cx,gy-h);x.quadraticCurveTo(cx-10,gy-h-3+s,cx-19,gy-h+6+s);x.quadraticCurveTo(cx-9,gy-h+9+s,cx,gy-h+13);x.closePath();x.fill();x.restore()}
OYUN.arota4={sinif:4,spec:()=>Object.assign({},KY),
  denet(f,i,F){const s=f.kr.map((c,j)=>c==null?f.cev-(f.bas+f.kr.slice(0,j).reduce((p,q)=>p+q,0)):c);let v=f.bas,ara=[];for(const c of s){v+=c;ara.push(v);if(v<0||v>f.P)return"yoldan çıkıyor"}if(f.son!=null){if(v!==f.son||Math.max(...ara)!==f.cev)return"ters düşünme"}else if(v!==f.cev)return"toplam";if(f.cev===f.bas)return"yerinde";if(f.kr.some(c=>c!=null&&Math.abs(c)===f.cev))return"kart cevabı yazıyor";if(i&&F[i-1].dur!==f.bas)return"zincir";return null},
  uret(r){for(let d=0;d<5000;d++){const P=sec(r,[10,12]),a=ri(r,2,4),b=ri(r,2,5),c1=a+b,g=ri(r,2,4),e=ri(r,1,3),c2=c1+g-e-0,h=ri(r,1,3),i1=ri(r,2,5),k=ri(r,1,3),c3=c2-h+i1-k,m=ri(r,2,4),nn=ri(r,2,4),w=ri(r,2,4),tp=c3+m+nn,sn=tp-w,y=n=>n+"/"+P;
      if(a===b||c1>7||g===e||c2>P-1||c2<3||c2===c1||c3<2||c3>5||c3===c2||h===k&&i1===h||tp>P||tp<P-3||sn===c3)continue;
      const T="Paydaları eşit kesirlerle toplama, çıkarma",z=(no,bas,kr,cev,dur,q,hint,ans,o)=>Object.assign({no,P,bas,kr,cev,dur,t:T,a:"yol-"+P+"-"+bas+"-"+kr.join("."),soz:"Yolda bir kareye dokun, iz bas.",ansTxt:ans,celebMs:3600,q,hint},o);
      const F=[z(0,0,[a,b],c1,c1,"Bu yol 1 bütün, "+P+" eş kareye bölünmüş. Yavru taştan başladı, kartlardaki kadar yürüdü. Durduğu kareye iz bas.","Yolda her kare 1/"+P+". Taştan sonraki ilk kareden saymaya başla.",y(a)+" + "+y(b)+" = "+y(c1)),
        z(1,c1,[g,-e],c2,c2,"İkinci yavru annenin yanından ileri gitti, sonra biraz geri döndü. Durduğu kareye iz bas.","Anne "+y(c1)+" noktasında. Kartları yolda parmağınla izle.",y(c1)+" + "+y(g)+" − "+y(e)+" = "+y(c2)),
        z(2,c2,[-h,i1,-k],c3,c3,"Üçüncü yavrunun üç kartı var. Kartları sırayla uygula, durduğu kareyi bul.","Geri kartında hangi yöne gidilir? Kartları sırayla izle.",y(c2)+" − "+y(h)+" + "+y(i1)+" − "+y(k)+" = "+y(c3)),
        z(3,c3,[m,null,-w],tp,sn,"Bir kart silinmiş. Son yavru çiçekte durdu. Geri dönmeden önce vardığı en uzak kareye iz bas.","Yavru çiçeğe geri dönerek gelmiş. Nereden dönmüş olabilir?",y(sn)+" + "+y(w)+" = "+y(tp),{son:sn})];
      if(F.some((f,i)=>this.denet(f,i,F)))continue;return F}
    throw new Error("rota4 yok")}};
GOREV.arota4="Kesir kartlarını izle, yavrunun durduğu kareyi bul";AD.arota4=["Ayak İzi Rotası","👣"];
// =====================================================================================
// ORTAK İSKELET (4–9. aileler): Tamam, boş uyarısı, gösteri, yanlıştan sonra başa dönme (kilit olmasa da), başarı. Aile yalnız kur, bos, dogru, sure, dok, ciz verir.
// =====================================================================================
function mot(o){return Object.assign({W:380,H:372,geri:"↩ Baştan",
  bg(){},init(f,S,A){A.c.noTheme=true;S.msg=null;S.an=null;S.okT=null;S.zem=null;S.bas=S.t;S.yl=0;this.kur(f,S);
    A.btn(this.geri,()=>{if(S.locked||S.an)return;this.kur(f,S);S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;const m=this.bos(f,S);if(m){soyle(S,m);return}S.msg=null;S.an={t0:S.t,ok:this.dogru(f,S),bitti:false,son:0}},"")},
  down(p,S){if(S.locked||S.an)return;const r=this.dok(p,S.f,S);if(typeof r==="string"){soyle(S,r);return}if(r){S.msg=null;ipucuKapat();ses("pop")}},
  draw(x,S,A){const f=S.f;if(S.an&&S.an.bitti&&S.okT==null&&kilitAc(S)){S.an=null;S.msg=null;this.kur(f,S)}
    const an=S.an,el=an?S.t-an.t0:0;if(an&&!an.bitti&&el>=this.sure(f,S,an.ok)){an.bitti=true;if(an.ok){S.okT=S.t;bitir(S,A)}else{soyle(S,f.yan||this.yan);A.fail()}}
    const ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.3:1,W=A.W,H=A.H;zeminOnb(S,"zem",x,W,H,y=>this.zemin(y,W,H,f));this.ciz(x,S,{f,W,H,ok,z,an,el,a,T:S.t});
    yerSerit(x,W,H,{h:54,ow:51,soz:sozSec(S,ok,f.okSoz,an&&!an.bitti?this.oyn:f.soz),mood:ok?"wow":"happy",hop:z})}},o)}
const kesT=(n,P)=>P?n+"/"+P:String(n);
// alt alta kesir ya da tek sayı
function sayiCiz(x,n,P,cx,cy,fs,col){if(!P){yaz(x,n,cx,cy,fs,col,"900");return}const u=Math.max(17.3,fs*.82),w=Math.max(yazW(x,n,u,"900"),yazW(x,P,u,"900"))+6;yaz(x,n,cx,cy-u*.6,u,col,"900");yaz(x,P,cx,cy+u*.68,u,col,"900");x.save();x.strokeStyle=col;x.lineWidth=2.2;x.beginPath();x.moveTo(cx-w/2,cy+.5);x.lineTo(cx+w/2,cy+.5);x.stroke();x.restore()}
const sahra=(x,W,H,u)=>manzara(x,W,H,{ufuk:u,gok:["#ffe3b0","#fff6e0"],tepe:["#e9b978","#d99f5a"],tb:22,yer:["#f0d29a","#d9ab63"],leke:"rgba(140,95,40,.25)"});
const cayir=(x,W,H,u)=>manzara(x,W,H,{ufuk:u,gok:["#a9dcf5","#eaf6ea"],tepe:["#a9cf86","#8fbf6a"],tb:24,yer:["#a5cf72","#7fb552"],leke:"rgba(60,100,40,.2)"});
const FT=(id,no,o)=>Object.assign({no,celebMs:3400},o);
// =====================================================================================
// 4) FOSİL KARTLARI (dört sınıf): kemik kartlarını ikişer ikişer müze kutularına koy; iki kartın toplamı (3. sınıfta çarpımı) kutunun sayısı olunca dino canlanır.
//    Artan kart var. Tamam'da bütün kapaklar kapanır; yanlışta hepsi birden açılıp boşalır, hangi kutunun tutmadığı söylenmez. Turlar bağlı: artan kart sonraki tura kalır.
//    f: {kut:[{e: yazı, v}], kart:[sayı], op:"+"|"×", P}
// =====================================================================================
const FK_D=["dino_g","dino_r","dino_b"];
const FK=mot({yan:"Fosiller birleşmedi. Kartları yeniden dene.",oyn:"Kapaklar kapandı, kemikler birleşiyor…",
  kur(f,S){S.y=f.kart.map(()=>null);S.sec=null;const T=f.kart.map((_,i)=>this.yer(f,i));S.p=S.p&&S.p.length===T.length?S.p:T.map(q=>({x:q.x,y:q.y+30}))},
  yer(f,i){const n=f.kart.length,s=n>6?4:3,r=Math.floor(i/s),k=Math.min(s,n-r*s),w=s===4?84:96;return{x:190+(i%s-(k-1)/2)*(w+6),y:204+r*76,w,h:68}},
  kutu(f,j){const n=f.kut.length,w=(366-(n-1)*8)/n;return{x:7+j*(w+8),y:40,w,h:118}},
  slot(f,j,s){const b=this.kutu(f,j),d=Math.min(27,b.w*.21);return{x:b.x+b.w/2+(s?d+1:-d-1),y:b.y+66,w:2*d-1,h:64}},
  bos(f,S){for(let j=0;j<f.kut.length;j++)if(S.y.filter(v=>v===j).length<2)return S.y.every(v=>v==null)?"Önce bir karta, sonra kutuya dokun.":"Her kutuya iki kart koy.";return null},
  dogru:(f,S)=>f.kut.every((k,j)=>{const L=f.kart.filter((_,i)=>S.y[i]===j);return (f.op==="×"?L[0]*L[1]:L[0]+L[1])===k.v}),
  sure:(f,S,ok)=>ok?60:84,
  dok(p,f,S){for(let i=0;i<f.kart.length;i++){const q=S.p[i],b={x:q.x-24,y:q.y-32,w:48,h:64};if(S.y[i]==null&&hit(p,b,8)){S.sec=S.sec===i?null:i;return true}}
    for(let j=0;j<f.kut.length;j++)if(hit(p,this.kutu(f,j),2)){const L=f.kart.map((_,i)=>i).filter(i=>S.y[i]===j);if(S.sec!=null){if(L.length>1)return"Bu kutu dolu. Bir kartı geri al.";S.y[S.sec]=j;S.sec=null;return true}if(!L.length)return"Önce bir karta dokun.";const g=L.length>1&&p.x>this.kutu(f,j).x+this.kutu(f,j).w/2?1:0;S.y[L[g]]=null;return true}
    return false},
  zemin(x,W,H){let g=x.createLinearGradient(0,0,0,170);g.addColorStop(0,"#f7ecd6");g.addColorStop(1,"#ead6b0");x.fillStyle=g;x.fillRect(0,0,W,170);x.fillStyle="#a8703a";x.fillRect(0,158,W,12);x.fillStyle="#7a4a20";x.fillRect(0,168,W,4);g=x.createLinearGradient(0,172,0,H);g.addColorStop(0,"#e6c68c");g.addColorStop(1,"#c99b57");x.fillStyle=g;x.fillRect(0,172,W,H-172)},
  ciz(x,S,{f,W,ok,z,an,el,a,T}){const kp=an?ok?0:an.ok?yum(el/18):yum(el/18)*(1-yum((el-62)/14)):0,sal=an&&!an.bitti&&el>20&&el<62?Math.sin(T*1.1)*2.4*a:0;
    f.kut.forEach((k,j)=>{const b=this.kutu(f,j),X=b.x+sal;x.fillStyle="rgba(70,40,10,.25)";x.beginPath();x.roundRect(X+2,b.y+4,b.w,b.h,10);x.fill();x.fillStyle="#b97a3f";x.beginPath();x.roundRect(X,b.y,b.w,b.h,10);x.fill();x.strokeStyle=ok?"#1f7a55":"#7a451a";x.lineWidth=2.6;x.stroke();x.fillStyle="#6d3f1a";x.beginPath();x.roundRect(X+6,b.y+30,b.w-12,b.h-37,7);x.fill();
      for(let s=0;s<2;s++){const q=this.slot(f,j,s);x.save();x.setLineDash([5,4]);x.strokeStyle="rgba(255,240,210,.75)";x.lineWidth=1.8;x.beginPath();x.roundRect(q.x-q.w/2+sal,q.y-30,q.w,60,7);x.stroke();x.restore()}
      yaz(x,k.e,X+b.w/2,b.y+16,k.e.length>6?18:21,"#fff7e0","900")});
    // kartlar
    const say={};f.kart.forEach((v,i)=>{const j=S.y[i];let h=this.yer(f,i);if(j!=null){const s=say[j]||0;say[j]=s+1;h=this.slot(f,j,s)}if(an&&!an.ok&&el>66)h=this.yer(f,i);const p=S.p[i],yv=j!=null&&!(an&&!an.ok&&el>66);p.x+=(h.x-p.x)*.28;p.y+=(h.y-p.y)*.28;if(ok&&j!=null)return;const sec=S.sec===i,w=yv?Math.min(50,h.w-2):f.kart.length>6?66:72,hh=60,zp=sec?-5-Math.abs(Math.sin(T/10))*3*a:j==null&&!an?Math.sin(T/17+i*1.3)*2*a:0,X=p.x-w/2+(yv?sal:0),Y=p.y-hh/2+zp;
      x.fillStyle="rgba(60,35,10,.28)";x.beginPath();x.roundRect(X+1,Y+3,w,hh,8);x.fill();x.fillStyle="#fffaf0";x.beginPath();x.roundRect(X,Y,w,hh,8);x.fill();x.strokeStyle=sec?"#7c5cff":"#c79a55";x.lineWidth=sec?3.6:2;x.stroke();if(!f.P){spr(x,"bone",p.x,Y+16,26,{rot:.78});yaz(x,v,p.x,Y+41,22,"#3b2a14","900")}else sayiCiz(x,v,f.P,p.x,Y+31,22,"#3b2a14")});
    // kapaklar
    if(kp>0)f.kut.forEach((k,j)=>{const b=this.kutu(f,j),h=(b.h-34)*kp;x.fillStyle="#8a5426";x.beginPath();x.roundRect(b.x+4+sal,b.y+28,b.w-8,h+3,6);x.fill();x.strokeStyle="#5a3312";x.lineWidth=2;x.stroke();if(kp>.8)spr(x,"bone",b.x+b.w/2+sal,b.y+72,44,{rot:.78,al:(kp-.8)*5})});
    if(ok){f.kut.forEach((k,j)=>{const b=this.kutu(f,j);dn(x,FK_D[j],b.x+b.w/2,b.y+b.h-9,58*yum(z/16),{golge:false,sag:j%2===0,zip:Math.abs(Math.sin(z/8+j))*7*a});ucus(x,"e_2665",b.x+b.w*.8,b.y+78,z+j*13,2,18)});}
    else f.kut.forEach((k,j)=>{const b=this.kutu(f,j),s=silu(FK_D[j],"#a8845a"),sl=1+Math.sin(T/16+j*2)*.05*a+(sal?.04*Math.sin(T):0);if(s){const h=36*sl;x.save();x.globalAlpha=.75;x.translate(b.x+b.w/2,42);if(j%2===0)x.scale(-1,1);const q=sprOlc(FK_D[j],h,{yon:"h"});if(q)x.drawImage(s,-(q.b.x+q.b.w/2)*q.iw*q.sc,-(q.b.y+q.b.h)*q.ih*q.sc,q.iw*q.sc,q.ih*q.sc);x.restore()}})}});
// tek çözüm: kartların kutulara (sıra önemsiz) dağılımı değer olarak bir tane
function fkSay(kut,kart,op){let s=0;const kul=kart.map(()=>0),git=j=>{if(s>1)return;if(j===kut.length){s++;return}for(let i=0;i<kart.length;i++)if(!kul[i])for(let k=i+1;k<kart.length;k++)if(!kul[k]&&(op==="×"?kart[i]*kart[k]:kart[i]+kart[k])===kut[j].v){kul[i]=kul[k]=1;git(j+1);kul[i]=kul[k]=0}};git(0);return s}
const fkDenet=(f,i,F)=>{if(new Set(f.kart).size!==f.kart.length)return"eş kart";if(fkSay(f.kut,f.kart,f.op)!==1)return"tek çözüm değil";if(f.kut.some(k=>f.kart.includes(k.v)))return"kutunun sayısı kartta";if(i&&!F[i-1].art.some(v=>f.kart.includes(v)))return"zincir";return null};
// hav: kart havuzu, kutuYaz(v,r): yazı ya da null, sar(v): uygun kutu değeri mi
function fkUret(r,o,M){for(let d=0;d<30000;d++){let art=[];const F=[],NB=[2,2,3,3],EK=[1,2,1,2];for(let no=0;no<4;no++){const kart=art.slice(0,EK[no]>1&&no>1?2:1),kut=[];const hv=karis(r,o.hav.filter(v=>!kart.includes(v)));let tut=true;
        while(kut.length<NB[no]&&tut){const p=kut.length===0&&art.length?art[0]:hv.pop();const q=hv.find(v=>v!==p&&!kart.includes(v)&&(()=>{const t=o.op==="×"?p*v:p+v;return !kut.some(k=>k.v===t)&&o.sar(t,no)})());if(p==null||q==null){tut=false;break}hv.splice(hv.indexOf(q),1);if(!kart.includes(p))kart.push(p);kart.push(q);const t=o.op==="×"?p*q:p+q;kut.push({v:t,e:o.yazi(t,r)})}
        const ek=[];while(kart.length<NB[no]*2+EK[no]&&hv.length){kart.push(hv.pop())}if(!tut||kart.length!==NB[no]*2+EK[no]){break}
        const L=karis(r,kart),f=FT("",no,{kut:karis(r,kut),kart:L,op:o.op,P:o.P,t:o.t,a:"fosil-"+kut.map(k=>k.v).join(".")+"-"+L.join("."),okSoz:["İki dino canlandı!","Yeni dinolar da uyandı!","Üç dino birden canlandı!","Müzenin bütün dinoları uyandı!"][no],soz:"Karta dokun, sonra kutusuna dokun.",q:M[no][0],hint:M[no][1]});
        // çözüm: artanları bul
        const kul=new Set();let coz=[];const git=(j,U)=>{if(coz.length)return;if(j===f.kut.length){coz=U.slice();return}for(let i=0;i<L.length;i++)for(let k=i+1;k<L.length;k++)if(!U.flat().includes(i)&&!U.flat().includes(k)&&(o.op==="×"?L[i]*L[k]:L[i]+L[k])===f.kut[j].v)git(j+1,U.concat([[i,k]]))};git(0,[]);if(!coz.length)break;
        f.art=L.filter((_,i)=>!coz.flat().includes(i));f.ansTxt=coz.map((c,j)=>kesT(L[c[0]],o.P)+" "+o.op+" "+kesT(L[c[1]],o.P)+" = "+f.kut[j].e).join(", ");if(fkDenet(f,no,F.concat([f])))break;F.push(f);art=f.art}
      if(F.length===4)return F}
  throw new Error("fosil kart yok")}
const FK_S=op=>[["Müze kutusuna iki kemik koy: "+op+" kutudaki sayı olsun, dino canlansın.",""],["Artan kemik burada kaldı. İki yeni kutuyu doldur, iki kemik artacak.",""],["Şimdi üç kutu var. Her kutuya "+op+" tutan iki kemik koy.",""],["Son üç kutu. İki kemik artacak, hangilerinin kalacağını düşün.",""]];
const fkM=(op,h)=>FK_S(op).map((m,i)=>[m[0],h[i]]);
OYUN.fkart1={sinif:1,spec:()=>Object.assign({},FK),denet:fkDenet,uret:r=>fkUret(r,{op:"+",hav:[1,2,3,4,5,6,7,8,9,10],sar:(t,no)=>t>=(no?9:7)&&t<=(no?18:14),yazi:t=>String(t),t:"Toplamı verilen iki sayı"},fkM("toplamları",["Bir kart seç. Kutudaki sayıya varmak için kaç eksik?","Büyük sayılı kutudan başla. Hangi iki kemik o kadar eder?","Bir kemik iki kutuya da uyabilir. Öbür kutuları da dene.","Önce en büyük kemiğin eşini ara."]))};
OYUN.fkart2={sinif:2,spec:()=>Object.assign({},FK),denet:fkDenet,uret:r=>{const C={};for(let a=2;a<=5;a++)for(let b=2;b<=10;b++)(C[a*b]=C[a*b]||[]).push([b,a]);return fkUret(r,{op:"+",hav:[2,3,4,5,6,7,8,9,11,12,13,14,15,16,17,18,19,21],sar:(t,no)=>!!C[t]&&t>=10&&t<=(no>1?40:30),yazi:(t,r)=>{const c=sec(r,C[t]);return c[0]+" × "+c[1]},t:"Çarpımı iki sayının toplamı olarak yazma"},[["Kutudaki çarpmayı bul. İki kemiğin toplamı o sayı olsun, dino canlansın.","Kutudaki çarpma kaç eder? Bir kart seç, eksiğini düşün."],["Artan kemik burada kaldı. İki yeni kutuyu doldur, iki kemik artacak.","Kutuların sonucunu aklında tut. Büyük olandan başla."],["Şimdi üç kutu var. Her kutuya toplamı tutan iki kemik koy.","Bir kemik iki kutuya da uyabilir. Öbür kutuları da dene."],["Son üç kutu. İki kemik artacak, hangilerinin kalacağını düşün.","Önce en büyük kemiğin eşini ara."]])}};
OYUN.fkart3={sinif:3,spec:()=>Object.assign({},FK),denet:fkDenet,uret:r=>fkUret(r,{op:"×",hav:[2,3,4,5,6,7,8,9,10],sar:(t,no)=>t>=(no>1?18:12)&&t<=90&&[2,3,4,5,6,7,8,9].filter(a=>t%a===0&&t/a<=10&&t/a>=a).length>=(no?1:1),yazi:t=>String(t),t:"Çarpımı verilen iki sayı"},fkM("çarpımları",["Kutudaki sayı hangi iki kemiğin çarpımı olabilir? Çarpım tablosunu düşün.","Büyük sayılı kutudan başla. O sayı kaç kere kaç eder?","Bir kemik iki kutuya da uyabilir. Öbür kutuları da dene.","Önce tek bir çift bulunabilen kutuyu doldur."]))};
OYUN.fkart4={sinif:4,spec:()=>Object.assign({},FK),denet:fkDenet,uret:r=>{const P=sec(r,[15,16,18]);return fkUret(r,{op:"+",P,hav:Array.from({length:P-2},(_,i)=>i+1),sar:(t,no)=>t>=P*.45&&t<=P,yazi:t=>t===P?"1 bütün":t+"/"+P,t:"Paydaları eşit kesirlerle toplama"},[["Müze kutusuna iki kemik koy: kesirlerin toplamı kutudaki kadar olsun, dino canlansın.","Paydalar aynı. İki pay toplanınca kutudaki pay çıkmalı."],["Artan kemik burada kaldı. İki yeni kutuyu doldur, iki kemik artacak.","Paydalar aynı kalır. Bir kart seç: pay kaç eksik?"],["Şimdi üç kutu var. Her kutuya toplamı tutan iki kemik koy.","Bir kemik iki kutuya da uyabilir. Öbür kutuları da dene."],["Son üç kutu. İki kemik artacak, hangilerinin kalacağını düşün.","Önce en büyük kesrin eşini ara."]])}};
[1,2,3,4].forEach(g=>{GOREV["fkart"+g]="Kemikleri eşleştir, müzedeki dinoları canlandır";AD["fkart"+g]=["Fosil Kartları","🦴"]});
// =====================================================================================
// 5) AĞAÇ ARKASI (dört sınıf): ağaçların arkasında kaç dino saklı? Çocuk tahmin tahtasına dino koyar. 1. sınıf: saklananların sayısı levhada, çocuk görünenlerle birlikte bütün sürüyü kurar (Ocak mask1'in tersi); 2: görünen ayaklardan (4'er, 2'şer);
//    3: baş ve ayak sayısından iki tür; 4: sürünün kesri kadar dino saklanır. Tamam'da doğruysa saklananlar çıkar (4. sınıfta saklanır); yanlışta yapraklar kıpırdar, kimse çıkmaz.
//    f: {tip:"suru"|"ayak"|"bas"|"kesir", tur:[resimler], cev:[sayılar], gor: görünen, sur: sürü, ayak:[...], yazi: tabela}
// =====================================================================================
const aaR=k=>k==="hr_t_rex"?"turuncu":undefined; // T-Rex turuncu: ayaklarının rengiyle aynı
const AA=mot({geri:"↩ Boşalt",yan:"Kimse çıkmadı, sayı tutmadı. Yeniden düşün.",oyn:"Yapraklar kıpırdıyor…",
  kur(f,S){S.n=f.cev.map(()=>0);S.is=[]},cap:f=>f.tip==="suru"?20:f.cev.length>1?9:f.tip==="kesir"?16:12,
  dug(f,i){if(f.tip==="suru")return{x:262,y:206+i*55,w:112,h:51};const n=f.cev.length;return{x:262,y:n>1?212+i*53:222,w:112,h:n>1?48:84}},
  sira(f,i){const n=f.cev.length;return{x:8,y:n>1?210+i*53:212,w:248,h:n>1?50:102}},
  yer(f,i,k){if(f.tip==="suru"){const c=k%10;return{x:24+c*23.2+(c>4?8:0),y:k<10?253:300}}const b=this.sira(f,i),s=f.cev.length>1?9:f.tip==="kesir"?8:6,g=(b.w-10)/s;return{x:b.x+5+(k%s+.5)*g,y:b.y+(f.cev.length>1?b.h-5:47+Math.floor(k/s)*49)}},
  bos:(f,S)=>S.n.every(v=>!v)?"Önce tahtaya dino koy.":null,
  dogru:(f,S)=>f.cev.every((v,i)=>v===S.n[i]),sure:(f,S,ok)=>ok?46:70,
  dok(p,f,S){if(f.tip==="suru"&&hit(p,this.dug(f,1),1)){if(S.n[0]+5>20)return"Beş dinoya yer kalmadı.";S.n[0]+=5;S.zt=S.t;S.zi=0;return true}for(let i=0;i<f.cev.length;i++){if(hit(p,this.dug(f,i),2)){if(S.n[i]>=this.cap(f))return"Tahtada yer kalmadı.";S.n[i]++;S.zt=S.t;S.zi=i;return true}if(hit(p,this.sira(f,i))&&S.n[i]){S.n[i]--;return true}}
    if(f.isa&&p.y>146&&p.y<206){let en=null;this.ayakX(f).forEach((X,k)=>{const d=Math.abs(X-p.x);if(d<14&&(!en||d<en[0]))en=[d,k]});if(en){const j=S.is.indexOf(en[1]);if(j>=0)S.is.splice(j,1);else S.is.push(en[1]);return true}}return false},
  // işaretlenebilen ayaklar (yalnız f.isa, tek grup): ayakların yeri
  ayakX(f){const n=f.ayak[0].n,g=(360-20)/n;return Array.from({length:n},(_,k)=>20+(k+.5)*g)},
  zemin(x,W,H,f){cayir(x,W,H,112);x.fillStyle="rgba(60,40,15,.25)";x.beginPath();x.roundRect(6,210,252,106,10);x.fill();x.fillStyle="#b5773a";x.beginPath();x.roundRect(4,206,254,108,10);x.fill();x.strokeStyle="#7a451a";x.lineWidth=2.4;x.stroke();x.fillStyle="#f3dcae";x.beginPath();x.roundRect(9,211,244,98,7);x.fill();if(f.cev.length>1){x.strokeStyle="rgba(140,90,40,.4)";x.beginPath();x.moveTo(10,261);x.lineTo(252,261);x.stroke()}},
  // çalı duvarı ve ağaçlar: arkasını gizler. x0..x1 arası
  duvar(x,x0,x1,gy,sl,T,a){const n=Math.max(2,Math.round((x1-x0)/52));for(let i=0;i<n;i++){const X=x0+(i+.5)*(x1-x0)/n;sprG(x,"e_1f333",X+Math.sin(T/21+i)*1.4*a+(sl?Math.sin(T*.9+i)*2.6:0),gy-13,100,{yon:"h"})}for(let i=0;i<=n;i++){const X=x0+i*(x1-x0)/n;x.fillStyle=i%2?"#4f9a45":"#5cab4f";x.beginPath();x.ellipse(X+(sl?Math.sin(T+i)*2:0),gy-36,30,27,0,0,PI2);x.fill()}for(let i=0;i<n;i++){const X=x0+(i+.5)*(x1-x0)/n;x.fillStyle="#6cba5b";x.beginPath();x.ellipse(X+(sl?Math.sin(T+i+1)*2:0),gy-29,28,22,0,0,PI2);x.fill()}},
  bacak(x,X,gy,k){x.fillStyle=k==null?"#41665a":k?"#e07a2c":"#2fa36b";x.beginPath();x.roundRect(X-4.5,gy-22,9,20,4);x.fill();x.beginPath();x.ellipse(X-1.5,gy-3,7,4.2,0,0,PI2);x.fill()},
  ciz(x,S,{f,W,ok,z,an,el,a,T}){const sl=an&&!an.bitti||ok&&z<30,GY=190;
    if(f.tip==="suru"||f.tip==="kesir"){const n=f.tip==="suru"?f.gor:f.sur,s=f.tip==="suru"?Math.min(5,Math.ceil(n/2)):Math.ceil(n/2),gen=f.tip==="suru"?196:206,X0=232+(f.tip==="kesir"?16:0),cik=ok?yum((z-10)/40):0;
        const sak=f.tip==="suru"?f.sak.reduce((s,v)=>s+v,0):f.cev[0];for(let r=1;r>=0;r--)for(let c=0;c<s;c++){const k=r*s+c;if(k>=n)continue;const g=gen/s,X=8+(c+.5)*g+(r?0:Math.min(8,g*.2)),Y=GY-4-(1-r)*36,gid=f.tip==="kesir"&&ok&&k>=n-sak,u=gid?yum((z-6-(k%s)*3)/34):0;dn(x,f.renk[k%f.renk.length],ara(X,310,u),Y+(u?-6*u:0),Math.min(40,g*1.15),{sag:true,zip:gid&&u<1?Math.abs(Math.sin(z/5))*6*a:Math.max(0,Math.sin(T/13+k*1.9))*4*a,golge:Y>150,al:gid?1-Math.max(0,(u-.8)*5):1})}
        const cikan=()=>{for(let k=0;k<sak;k++){const u=yum((z-k*5)/30);dn(x,f.renk[(k+1)%f.renk.length],ara(306,214+(k%5)*36+(k>4?16:0),u),GY+6-(k>4?0:26)+(k>4?10:0),34,{zip:Math.abs(Math.sin(z/7+k))*6*a})}};
        if(f.tip==="suru"){const m=f.sak.length,w=(W-4-X0)/m;f.sak.forEach((v,i)=>{const x0=X0+i*w,gy=GY-(ok?14*yum(z/20):0);this.duvar(x,x0+(i?18:0),x0+w-(i<m-1?18:0),gy,sl,T+i*9,a)});f.sak.forEach((v,i)=>{const x0=X0+i*w,ly=ok?96:GY-62;x.fillStyle="#7a4a22";x.fillRect(x0+w/2-3,ly+28,6,GY-ly-34);kart(x,{x:x0+w/2-33,y:ly,w:66,h:32},"",12,{bg:"#fff7e0",line:"#a8703a",lw:2.4});yaz(x,v+(ok&&z>28?" geldi":" saklı"),x0+w/2,ly+17,17.3,"#5a3510","900")});if(ok)cikan()}
        else this.duvar(x,X0,W-4,GY,sl,T,a)}
    else{const L=f.ayak||[],top=L.reduce((s,q)=>s+q.n,0);const N=L.length||1,ens=L.map(q=>(W-20-26*N)*q.n/(top||1)+26),bs=L.map((_,i)=>10+ens.slice(0,i).reduce((p,v)=>p+v,0));
        if(ok){let j=0;f.cev.forEach((n,i)=>{for(let k=0;k<n;k++,j++){const t=f.cev.reduce((s,v)=>s+v,0),g=(W-24)/t;dn(x,f.tur[i],12+(j+.5)*g,GY+4,Math.min(62,g*1.25),{renk:aaR(f.tur[i]),sag:j%2===0,zip:Math.abs(Math.sin(z/8+j))*7*a})}});if(z<24){x.save();x.globalAlpha=1-z/24;this.duvar(x,8,W-8,GY-6,1,T,a);x.restore()}}
        else{L.forEach((q,i)=>{const x0=bs[i],w=ens[i]-(N>1?6:0),g=(w-20)/q.n;for(let k=0;k<q.n;k++)this.bacak(x,x0+10+(k+.5)*g+Math.sin(T/15+k*2.1)*.9*a,GY+8,f.basi?null:f.tur[q.tr]==="hr_t_rex")});if(f.isa)this.ayakX(f).forEach((X,k)=>{if(!S.is.includes(k))return;x.fillStyle="#ffd43b";x.strokeStyle="#7a4a00";x.lineWidth=1.8;x.beginPath();x.roundRect(X-6,GY-14,12,22,5);x.fill();x.stroke()});if(N>1)L.forEach((q,i)=>this.duvar(x,bs[i]+6,bs[i]+ens[i]-14,GY-10,sl,T+i*9,a));else this.duvar(x,8,W-8,GY-10,sl,T,a);
          if(f.basi)for(let k=0;k<f.basi;k++){const X=30+(k+.5)*(W-60)/f.basi;x.fillStyle="#24443a";[-6,6].forEach(d=>{x.fillStyle="#fff";x.beginPath();x.ellipse(X+d,GY-62,5,(T+k*37)%170<7?1:6,0,0,PI2);x.fill();x.fillStyle="#22314d";x.beginPath();x.arc(X+d+Math.sin(T/30+k)*1.5,GY-61,(T+k*37)%170<7?.5:2.6,0,PI2);x.fill()})}}}
    if(f.yazi){const w=Math.max(96,yazW(x,f.yazi,19,"900")+26);kart(x,{x:8,y:8,w,h:34},"",12,{bg:"#fff7e0",line:"#a8703a",lw:2.4});yaz(x,f.yazi,8+w/2,26,19,"#5a3510","900")}
    f.cev.forEach((_,i)=>{for(let k=0;k<S.n[i];k++){const q=this.yer(f,i,k),yn=S.zi===i&&k===S.n[i]-1&&T-S.zt<10;dn(x,f.tur[i],q.x,q.y+2,f.tip==="suru"?25:f.cev.length>1?36:f.tip==="kesir"?33:40,{renk:aaR(f.tur[i]),golge:false,sag:true,zip:yn?(10-T+S.zt)*1.4:ok?Math.abs(Math.sin(z/8+k))*4*a:Math.max(0,Math.sin(T/14+k*1.4))*2*a})}if(f.tip==="suru"){[1,5].forEach((v,j)=>{const b=this.dug(f,j);kutuCiz(x,b,"",14,{bg:"#fffaf0",line:"#7c5cff",al:an?.55:1});x.save();if(an)x.globalAlpha=.55;for(let k=0;k<v;k++)dn(x,f.tur[0],b.x+(v>1?17+(k%3)*17+(k>2?8:0):33),b.y+(v>1?k>2?47:25:44),v>1?19:36,{golge:false,sag:true});yaz(x,"+ "+v,b.x+85,b.y+b.h/2+1,23,"#5b3fd6","900");x.restore()});return}const b=this.dug(f,i);kutuCiz(x,b,"",14,{bg:"#fffaf0",line:"#7c5cff",al:an?.55:1});x.save();if(an)x.globalAlpha=.55;dn(x,f.tur[i],b.x+34,b.y+b.h/2+(f.cev.length>1?19:25),f.cev.length>1?38:50,{renk:aaR(f.tur[i]),golge:false,sag:true});yaz(x,"+ 1",b.x+80,b.y+b.h/2+1,23,"#5b3fd6","900");x.restore()});
    if(!S.n.some(Boolean)&&!an)yaz(x,f.tip==="suru"?"sürü tahtası":"tahmin tahtası",130,f.cev.length>1?236:262,18,"#8f6330","800");if(ok)ucus(x,"e_2665",190,96,z,4,22)}});
const aaDenet=(f,i,F)=>{const c=AA.cap(f);if(f.cev.some(v=>v<1||v>c))return"tahta";if(f.tip==="suru"&&(f.gor+f.sak.reduce((s,v)=>s+v,0)!==f.cev[0]||f.cev[0]!==f.sur))return"sürü";if(f.ayak&&!f.basi&&f.ayak.some(q=>q.n!==f.cev[q.tr]*(f.tur[q.tr]==="hr_t_rex"?2:4)))return"ayak";if(f.basi&&(f.cev[0]+f.cev[1]!==f.basi||f.ayak[0].n!==4*f.cev[0]+2*f.cev[1]))return"baş";if(i&&F.some((g,j)=>j<i&&g.cev.join()===f.cev.join()))return"aynı cevap";return null};
const aaT=(no,o)=>FT("",no,Object.assign({renk:["dino_r","dino_b","dino_o","dino_p"],tur:["dino_g"],soz:"Tahtaya dino koy, dokunursan gider.",okSoz:["Hepsi ağacın arkasından çıktı!","Bu kez de herkesi buldun!","Saklananların hepsi göründü!","Saklambaç bitti, sürü tamam!"][no]},o));
const AA_D=(u,r)=>{for(let d=0;d<3000;d++){const F=u(r);if(F&&F.length===4&&F.every((f,i)=>!aaDenet(f,i,F)))return F}throw new Error("ağaç yok")};
OYUN.tsub1kaya={sinif:1,spec:()=>Object.assign({},AA),denet:aaDenet,uret:r=>AA_D(r=>{const g=[ri(r,4,6),ri(r,5,7),ri(r,4,7),ri(r,7,9)],s=[[ri(r,2,3)],[ri(r,4,5)],[ri(r,3,4),ri(r,2,4)],[ri(r,3,5),ri(r,2,5)]],n=g.map((v,i)=>v+s[i].reduce((a,b)=>a+b,0));if(n.some((v,i)=>i&&(v<=n[i-1]||v>18))||g.some((v,i)=>i&&v===g[i-1])||s[3][0]===s[3][1]||s[2].join()===s[3].join())return null;
    return n.map((v,no)=>aaT(no,{tip:"suru",sur:v,gor:g[no],sak:s[no],cev:[v],t:"Toplama: bütün sürü",a:"butun-"+g[no]+"-"+s[no].join("-"),ansTxt:g[no]+" görünen, "+s[no].join(" ve ")+" saklanan, sürü "+v+" dino",yan:"Sürü toplanmadı, sayı tutmadı. Yeniden düşün.",okSoz:["Bütün sürü bir araya geldi!","Yeni gelenler de sürüde!","İki yerden de çıktılar!","Saklambaç bitti, sürü tamam!"][no],
      q:["Saklambaç bitti, sürü toplanıyor. Görünen ve saklanan bütün dinoları tahtaya koy.","Sürüye yeni dinolar katıldı. Şimdi bütün sürü kaç dino?","Bu kez iki yerde saklandılar. Bütün sürüyü tahtaya koy.","Son saklambaçta herkes oynadı. Görünenlerle saklananlar birlikte kaç dino?"][no],
      hint:["Levhada kaç dinonun saklandığı yazıyor. Görünenlerden saymaya devam et.","Görünenleri say. Levhadaki kadar dino daha gelecek.","İki levhaya da bak. Görünenleri unutma.","Önce iki levhadaki sayıları topla. Sonra görünenleri ekle."][no]}))},r)};
OYUN.kaya2={sinif:2,spec:()=>Object.assign({},AA),denet:aaDenet,uret:r=>AA_D(r=>{const a=ri(r,2,3),b=ri(r,4,7),c=a+ri(r,1,2),d1=ri(r,2,3),d2=ri(r,3,5),U="hr_sauropod",R="hr_t_rex";if(c>5)return null;const Q=(no,tur,cev,q,h,o)=>aaT(no,Object.assign({tip:"ayak",tur,cev,ayak:cev.map((n,i)=>({n:n*(tur[i]===R?2:4),tr:i})),t:"Ayaklardan dino sayısı",a:"ayak-"+tur.map((k,i)=>k.slice(3,5)+cev[i]).join("-"),ansTxt:cev.map((n,i)=>n*(tur[i]===R?2:4)+" ayak, "+n+" dino").join("; "),q,hint:h},o));
    return[Q(0,[U],[a],"Saklambaçta uzun boyunluları bul, yalnız ayakları görünüyor. Tahtaya o kadar dino koy.","Bir uzun boyunlunun kaç ayağı var? Ayakları ona göre grupla."),Q(1,[R],[b],"Şimdi iki ayaklı T-Rex'ler saklandı. Ayaklarına bak, kaç T-Rex var?","Bir T-Rex'in kaç ayağı var? Bu kez gruplar daha küçük."),
      Q(2,[U],[c],"Uzun boyunlular geri geldi, bu kez daha kalabalıklar. Kaç dino saklanıyor?","Saydığın ayaklara dokun, sararsınlar. Hangi ayaklar aynı dinonun?",{isa:1,soz:"Ayaklara dokunup işaretleyebilirsin."}),Q(3,[U,R],[d1,d2],"Solda uzun boyunlular, sağda T-Rex'ler var. İkisini de tahtaya koy.","İki yandaki dinoların ayak sayısı aynı değil. Her yana ayrı bak.")]},r)};
OYUN.tsub3kaya={sinif:3,spec:()=>Object.assign({},AA),denet:aaDenet,uret:r=>AA_D(r=>{const U="hr_sauropod",R="hr_t_rex",a=ri(r,4,6),t2=ri(r,2,4),u2=ri(r,3,5),u3=ri(r,2,4),t3=ri(r,2,4),u4=ri(r,3,5),t4=ri(r,2,5),ay=(u,t)=>4*u+2*t;if(u3===t3||u3+t3>7||u4+t4>9||u4+t4<=u3+t3||u4===t4)return null;const T="Çarpma ile iki adımlı problem";
    return[aaT(0,{tip:"ayak",tur:[U],cev:[a],ayak:[{n:4*a,tr:0}],yazi:4*a+" ayak",t:T,a:"b0-"+a,ansTxt:a+" × 4 = "+4*a+" ayak",q:"Saklambaçta uzun boyunluları bul, ayakları görünüyor. Tahtaya saklanan kadar dino koy.",hint:"Bir uzun boyunlunun 4 ayağı var. Bu ayaklar kaç dinoya yeter?"}),
      aaT(1,{tip:"bas",tur:[U,R],cev:[u2,t2],basi:u2+t2,ayak:[{n:ay(u2,t2),tr:0}],yazi:ay(u2,t2)+" ayak, "+t2+" T-Rex",t:T,a:"b1-"+u2+t2,ansTxt:u2+" × 4 + "+t2+" × 2 = "+ay(u2,t2),q:"Tabelada bütün ayaklar ve T-Rex sayısı yazıyor. T-Rex'leri ve uzun boyunluları tahtaya koy.",hint:"T-Rex'lerin kaç ayağı var? Geriye kimin ayakları kalır?"}),
      aaT(2,{tip:"bas",tur:[U,R],cev:[u3,t3],basi:u3+t3,ayak:[{n:ay(u3,t3),tr:0}],yazi:u3+t3+" baş, "+ay(u3,t3)+" ayak",t:T,a:"b2-"+u3+t3,ansTxt:u3+" × 4 + "+t3+" × 2 = "+ay(u3,t3),q:"Bu kez yalnız baş ve ayak sayısı belli. Kaçı uzun boyunlu, kaçı T-Rex?",hint:"Hepsi T-Rex olsaydı kaç ayak görürdün? Fazla ayaklar kimin?"}),
      aaT(3,{tip:"bas",tur:[U,R],cev:[u4,t4],basi:u4+t4,ayak:[{n:ay(u4,t4),tr:0}],yazi:u4+t4+" baş, "+ay(u4,t4)+" ayak",t:T,a:"b3-"+u4+t4,ansTxt:u4+" × 4 + "+t4+" × 2 = "+ay(u4,t4),q:"Sürü kalabalıklaştı. Baş ve ayak sayısına uyan dinoları tahtaya koy.",hint:"Bir tahmin yap, ayaklarını hesapla. Tabelayla karşılaştır."})]},r)};
OYUN.kaya4={sinif:4,spec:()=>Object.assign({},AA),denet:(f,i,F)=>aaDenet(f,i,F)||(f.sur*f.pay/f.payda!==f.cev[0]?"kesir":f.cev[0]*2===f.sur?"yarım":null),uret:r=>AA_D(r=>{const K=[sec(r,[[12,1,3],[12,1,4],[10,1,5]]),sec(r,[[15,2,5],[14,2,7],[15,2,3]]),sec(r,[[16,3,8],[16,3,4],[18,2,9]]),sec(r,[[20,3,5],[20,3,10],[20,2,5]])];if(K.some(k=>k[0]*k[1]/k[2]>12))return null;
    return K.map((k,no)=>{const [n,p,d]=k,c=n*p/d,y=no?n-K[no-1][0]:0;return aaT(no,{tip:"kesir",sur:n,pay:p,payda:d,cev:[c],yazi:n+" dino",t:"Bir çokluğun kesri",a:"kes-"+n+"-"+p+"-"+d,ansTxt:n+" ÷ "+d+" = "+n/d+(p>1?", "+n/d+" × "+p+" = "+c:""),okSoz:["Doğru sayıda dino saklandı!","Onlar da ağacın arkasına girdi!","Saklananlar tam olması gerektiği kadar!","Saklambaç harika geçti!"][no],soz:"Tahtaya saklanacak kadar dino koy.",yan:"Dinolar yerinden kalkmadı, sayı tutmadı.",
      q:["Saklambaç başlıyor, sürünün "+p+"/"+d+" kadarı ağaçların arkasına saklanacak. Tahtaya o kadar dino koy.",y+" dino daha geldi. Şimdi sürünün "+p+"/"+d+" kadarı saklanacak, kaç dino?","Sürüye "+y+" dino katıldı. "+p+"/"+d+" kadarı saklanacak, tahtaya koy.","Sürü "+n+" dino oldu. Son oyunda "+p+"/"+d+" kadarı saklanacak, tahtaya o kadar dino koy."][no],
      hint:["Paydaya bak: sürü kaç eş gruba ayrılacak?","Bir grup kaç dino? Paya bak, kaç grup saklanacak?","Payda kaç gruba ayıracağını, pay kaç grup alacağını söyler.","Sürü büyüdü. Şimdi bir grupta kaç dino var?"][no]})})},r)};
["tsub1kaya","kaya2","tsub3kaya","kaya4"].forEach(k=>{GOREV[k]="Ağaçların arkasında kaç dino saklı, bul";AD[k]=["Ağaç Arkası","🌳"]});GOREV.tsub1kaya="Görünen ve saklanan dinoları birlikte say";
// =====================================================================================
// 6) FOSİL PARÇALA (dört sınıf): taşın bölmelerinde kaç fosil olduğu yazar. Çocuk çekici iki bölmenin arasına koyar; her parçadaki fosil toplamı altındaki sandığın istediği kadar olmalı.
//    1. sınıf: verilen toplam; 2: iki, üç, dört eş parça; 3: büyük sayılar ve çarpımlı sandık; 4: taşın kesri kadar. Tamam'da taş kırılır, parçalar sandıklara iner; yanlışta hepsi geri birleşir,
//    hangi sandığın tutmadığı söylenmez. Turlar bağlı: son bölme sonraki taşın başında durur.
//    f: {bol:[sayılar], san:[{e: yazı, v}]}
// =====================================================================================
const FP=mot({geri:"↩ Çekiçleri al",yan:"Sandıklar kapanmadı, taş yine birleşti.",oyn:"Taş kırılıyor, parçalar sandıklara iniyor…",
  kur(f,S){S.k=[]},g:f=>346/f.bol.length,
  bos:(f,S)=>!S.k.length?"Önce iki bölmenin arasına dokun.":S.k.length<f.san.length-1?f.san.length+" sandık var, bir çekiç daha koy.":null,
  par(f,S){const K=[0].concat(S.k.slice().sort((a,b)=>a-b),[f.bol.length]);return K.slice(1).map((e,i)=>[K[i],e])},
  dogru(f,S){return this.par(f,S).every((q,i)=>f.san[i]&&f.bol.slice(q[0],q[1]).reduce((s,v)=>s+v,0)===f.san[i].v)},
  sure:(f,S,ok)=>ok?74:112,
  dok(p,f,S){if(p.y<44||p.y>176)return false;const g=this.g(f),k=Math.round((p.x-17)/g);if(k<1||k>=f.bol.length||Math.abs(p.x-17-k*g)>Math.min(24,g*.5))return"İki bölmenin arasına dokun.";const j=S.k.indexOf(k);if(j>=0){S.k.splice(j,1);return true}if(S.k.length>=f.san.length-1)return"Çekiç kalmadı. Birine dokunup geri al.";S.k.push(k);S.kt=S.t;return true},
  zemin(x,W,H){sahra(x,W,H,40);x.fillStyle="rgba(110,70,25,.25)";x.beginPath();x.ellipse(190,172,186,9,0,0,PI2);x.fill()},
  san(f,i){const n=f.san.length,w=(366-(n-1)*8)/n;return{x:7+i*(w+8),y:226,w,h:86}},
  // bölmedeki fosiller gerçek sayıda: en iyi sığan satır × sütun
  fosil(x,n,tur,cx,cy,w,h){let en=null;for(let s=1;s<=n;s++){const r=Math.ceil(n/s),b=Math.min(w/s,h/r,20);if(!en||b>en.b+.01)en={b,s,r}}const {b,s,r}=en;for(let k=0;k<n;k++){const q=Math.floor(k/s),m=q===r-1?n-q*s:s;spr(x,tur?"hr_spiral_shell":"bone",cx+(k%s-(m-1)/2)*b,cy+(q-(r-1)/2)*b,b*.88,{})}},
  ciz(x,S,{f,W,ok,z,an,el,a,T}){const g=this.g(f),P=an&&(an.ok||el<110)?this.par(f,S):[[0,f.bol.length]],in0=an?an.ok||el<84?yum((el-22)/34):1-yum((el-84)/20):0,ay=an?an.ok||el<96?yum(el/16):1-yum((el-98)/12):0,Y0=70,YH=92;
    f.san.forEach((s,i)=>{const b=this.san(f,i),kp=ok?yum(z/14):0;x.fillStyle="rgba(60,35,10,.25)";x.beginPath();x.roundRect(b.x+2,b.y+4,b.w,b.h,9);x.fill();x.fillStyle="#6d3f1a";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();x.fillStyle="#b97a3f";x.beginPath();x.roundRect(b.x,b.y+40,b.w,b.h-40,9);x.fill();x.strokeStyle=ok?"#1f7a55":"#7a451a";x.lineWidth=2.5;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.stroke();
      if(s.p)sayiCiz(x,s.p[0],s.p[1],b.x+b.w/2,b.y+63,20,"#fff7e0");else yaz(x,s.e,b.x+b.w/2,b.y+64,s.e.length>6?18:23,"#fff7e0","900")});
    P.forEach((q,i)=>{const b=this.san(f,Math.min(i,f.san.length-1)),n=q[1]-q[0],w0=n*g,X0=17+q[0]*g+(i-(P.length-1)/2)*8*ay,sc=ara(1,Math.min(.62,(b.w-12)/w0,.5),in0),X=ara(X0,b.x+b.w/2-w0*sc/2,in0),Y=ara(Y0,b.y+2,in0)+(an&&el<16?Math.sin(T*1.3)*1.6:0)-Math.sin(in0*Math.PI)*8;if(ok&&z>16)return;
      x.save();x.translate(X,Y);x.scale(sc,sc);x.fillStyle="rgba(70,45,15,.3)";x.beginPath();x.roundRect(2,5,w0-2,YH,12);x.fill();const gr=x.createLinearGradient(0,0,0,YH);gr.addColorStop(0,"#d6c3a0");gr.addColorStop(1,"#a58c63");x.fillStyle=gr;x.beginPath();x.roundRect(1,0,w0-2,YH,12);x.fill();x.strokeStyle="#6f5a38";x.lineWidth=2.4;x.stroke();
      for(let k=q[0];k<q[1];k++){const c=(k-q[0]+.5)*g;if(k>q[0]){x.save();x.setLineDash([5,5]);x.strokeStyle="rgba(80,60,30,.55)";x.lineWidth=2;x.beginPath();x.moveTo((k-q[0])*g,6);x.lineTo((k-q[0])*g,YH-6);x.stroke();x.restore()}this.fosil(x,f.bol[k],k%2,c,28+Math.sin(T/18+k)*1.4*a,g-7,42);yaz(x,f.bol[k],c,68,Math.min(25,g*.56<17.3?17.3:g*.56),"#33230c","900")}x.restore()});
    if(!an)S.k.forEach(k=>{const X=17+k*g,u=clamp((T-S.kt)/8,0,1);x.strokeStyle="#2b1c08";x.lineWidth=3.4;x.lineJoin="round";x.beginPath();x.moveTo(X,Y0+2);[[4,18],[-4,38],[4,58],[-3,76],[0,90]].forEach(q=>x.lineTo(X+q[0],Y0+q[1]));x.stroke();spr(x,"e_1f528",X+9,Y0-15-(1-u)*14+Math.sin(T/12+k)*1.5*a,32,{rot:-.5*(1-u)})});
    dn(x,"dino_b",an?ok?W/2:344:344-Math.abs(Math.sin(T/60))*24*a,216,46,{sag:!an&&Math.cos(T/60)<0,zip:ok?Math.abs(Math.sin(z/7))*12*a:Math.max(0,Math.sin(T/9))*4*a});
    if(ok){f.san.forEach((s,i)=>{const b=this.san(f,i),u=yum((z-14)/16),y=b.y+3-(1-u)*26-Math.abs(Math.sin(z/9+i))*2*a;x.save();x.globalAlpha=u;x.fillStyle="#e7b878";x.strokeStyle="#7a451a";x.lineWidth=2.4;x.beginPath();x.roundRect(b.x-1,y,b.w+2,36,8);x.fill();x.stroke();yaz(x,s.v+(b.w>84?" fosil":""),b.x+b.w/2,y+19,20,"#4a2a10","900");x.restore()});ozet(x,f.oz,190,112,f.oz.length>28?18:20);ucus(x,"e_2665",246,200,z,3,20)}}});
// taşı sayılara bakmadan, göz kararı kesmek: parçaların bölme sayıları (hemen hemen) eşit ya da sandıktaki kesirle orantılı mı?
const fpGoz=f=>{const n=f.bol.length,m=f.san.length,T=f.san.reduce((s,q)=>s+q.v,0),K=[];let s=0,j=0,h=0;f.bol.forEach((v,k)=>{s+=v;if(s===f.san[j].v&&j<m-1){K.push(k+1);s=0;j++}});const L=K.concat([n]).map((v,q)=>v-(q?K[q-1]:0)),yak=(v,q)=>v>=Math.floor(q+1e-9)&&v<=Math.ceil(q-1e-9);
  if(Math.max(...L)-Math.min(...L)<=1||K.every((v,q)=>yak(v,(q+1)*n/m)))return true;return !!f.san[0].p&&K.every((v,q)=>Math.abs(v-(h+=f.san[q].v)/T*n)<=.5+1e-9)};
const fpDenet=(f,i,F)=>{const t=f.san.reduce((s,q)=>s+q.v,0),b=f.bol.reduce((s,v)=>s+v,0);if(t!==b)return"toplam";let s=0,j=0;const K=[];for(let k=0;k<f.bol.length;k++){s+=f.bol[k];if(s===f.san[j].v){j++;s=0;if(j<f.san.length)K.push(k+1)}else if(s>f.san[j].v)return"kesilmez"}if(j!==f.san.length)return"kesilmez";if(f.bol.length%2===0&&K.length===1&&K[0]*2===f.bol.length)return"tam orta";if(i===F.length-1&&F.filter(fpGoz).length>1)return"göz kararı";if(K.length>1){const U=K.concat([f.bol.length]).map((v,q)=>v-(q?K[q-1]:0));if(U.every(u=>u===U[0]))return"hep aynı aralık"}if(f.bol.length>9)return"çok bölme";if(i&&F[i-1].bol.slice(-F[i-1].sonn).some((v,k)=>f.bol[k]!==v))return"zincir";return null};
// parçayı bölmelere ayırır; bas: öndeki hazır bölmeler
function fpBol(r,v,n,en,bas){for(let d=0;d<300;d++){const L=(bas||[]).slice();let k=v-L.reduce((s,q)=>s+q,0);while(L.length<n-1&&k>0){const q=ri(r,en[0],en[1]);L.push(q);k-=q}if(k>=en[0]&&k<=en[1]&&L.length===n-1){L.push(k);return L}if(k===0&&L.length===n)return L}return null}
// T: tur başına {san:[{e,v,p}], n:[bölme sayıları], en:[küçük,büyük]}
function fpKur(r,uret,M){for(let d=0;d<6000;d++){const F=[];let son=null;for(let no=0;no<4;no++){const t=uret(no,r,son?son.reduce((s,v)=>s+v,0):0);if(!t)break;const L=[];let tut=true;t.san.forEach((s,i)=>{if(!tut)return;const q=fpBol(r,s.v,t.n[i]+(i===0&&son?Math.max(0,son.length+1-t.n[i]):0),t.en,i===0?son:null);if(!q)tut=false;else L.push(q)});if(!tut)break;
      const bol=[].concat(...L),f=FT("",no,{bol,san:t.san,sonn:1,t:t.t,oz:t.oz||t.san.map(s=>s.v).join(" + ")+" = "+bol.reduce((s,v)=>s+v,0),a:"tas-"+bol.join(".")+"-"+t.san.map(s=>s.v).join("."),okSoz:["Sandıklar doldu, fosiller güvende!","Parçalar tam yerine oturdu!","Bütün sandıklar kapandı!","Müzeye gidecek fosiller hazır!"][no],soz:"İki bölmenin arasına çekiç koy.",q:M[no][0],hint:M[no][1]});f.ansTxt=t.cvp||f.oz;if(fpDenet(f,no,F.concat([f])))break;F.push(f);son=L[L.length-1].slice(-1)}if(F.length===4)return F}throw new Error("taş yok")}
const FP4=[[2,1,3,2],[2,3,1,2],[3,2,1,2],[3,1,2,2],[2,3,2,1]];
const fpE=v=>({e:String(v),v});
OYUN.tsub1fpar={sinif:1,spec:()=>Object.assign({},FP),denet:fpDenet,uret:r=>fpKur(r,(no,r,s)=>{if(no===0)return{san:[fpE(ri(r,8,10)),fpE(ri(r,5,7))],n:sec(r,[[5,2],[2,4],[4,2],[4,3]]),en:[1,6],t:"Sayıyı iki parçaya ayırma"};if(no===1)return{san:[fpE(Math.max(s+2,ri(r,7,10))),fpE(ri(r,7,9))],n:sec(r,[[4,2],[5,3],[3,5],[2,4],[5,2]]),en:[1,6],t:"Sayıyı iki parçaya ayırma"};if(no===2){const e=ri(r,5,6);if(e<=s)return null;return{san:[fpE(e),fpE(e),fpE(e)],n:sec(r,[[3,2,2],[2,3,2],[2,2,3],[3,1,3],[1,4,2],[4,1,3],[4,2,2],[2,4,1],[1,3,3]]),en:[1,6],t:"Üç eş parça"}}const a=Math.max(s+1,ri(r,6,8)),b=ri(r,4,6),c=ri(r,3,5);return a+b+c>20||a===b||b===c||a===c?null:{san:[fpE(a),fpE(b),fpE(c)],n:sec(r,[[3,2,3],[3,3,2],[2,3,3],[4,2,2],[2,4,2],[4,1,3],[3,1,4],[2,1,3]]),en:[1,6],t:"Sayıyı üç parçaya ayırma"}},
  [["Taşı ikiye kır. Her parçadaki fosiller altındaki sandığın sayısı kadar olsun.","İlk sandığa baştaki hangi bölmeler tam uyar?"],["Kalan bölmeye yeni bölmeler eklendi. Taşı sandıklara göre yine ikiye kır.","Sandıkların sayısı değişti. İlk sandık şimdi kaç fosil istiyor?"],["Bu kez üç sandık da aynı sayıda fosil istiyor. İki çekiç koy, taşı kır.","Sandıkların istediği sayı aynı, bölme sayısı ayrı olabilir."],["Son taşta her sandık başka sayı istiyor. Her parça kendi sandığına uysun.","Her sandığa ayrı bak. Ortadaki parça nerede başlıyor?"]])};
OYUN.fpar2={sinif:2,spec:()=>Object.assign({},FP),denet:fpDenet,uret:r=>fpKur(r,(no,r,s)=>{const [k,L]=[[2,[7,8,9,10]],[3,[5,6]],[4,[4,5]],[5,[4]]][no],v=sec(r,L.filter(v=>v>s));if(!v)return null;return{san:Array.from({length:k},()=>({e:"eş",v})),n:[sec(r,[[2,4],[4,2],[2,5],[5,2]]),sec(r,[[4,1,3],[1,3,2],[2,4,1],[1,4,2],[3,1,4]]),sec(r,FP4),sec(r,[[3,1,1,3,1],[2,3,1,2,1],[3,1,2,1,2],[2,1,1,3,2],[2,3,1,1,2],[4,1,1,2,1]])][no],en:[1,no>1?5:6],t:"Eşit paylaştırma",oz:k*v+" ÷ "+k+" = "+v}},
  [["Taşı ikiye kır, iki sandığa da aynı sayıda fosil düşsün.","Taşta toplam kaç fosil var? İki sandık bunu eşit paylaşacak."],["Kalan bölmeye yeni bölmeler eklendi. Bu kez üç sandığa eşit ayır.","Üç sandık eşit alacak. Birine kaç fosil düşer?"],["Dört sandık geldi. Fosilleri dört sandığa eşit paylaştır.","Bir sandığa kaç fosil düşeceğini bulunca çekiçlerin yeri belli olur."],["Son taşta beş sandık var. Her birine aynı sayıda fosil gitsin.","Beş sandık eşit alacak. Bölmelere değil, sayılara bak."]])};
OYUN.fpar3={sinif:3,spec:()=>Object.assign({},FP),denet:fpDenet,uret:r=>fpKur(r,(no,r,s)=>{if(no===2){const A=karis(r,[[4,9],[5,8],[6,7],[3,12],[6,8],[7,7]].filter(q=>q[0]*q[1]>s+3)),B=karis(r,[[3,8],[4,7],[5,6],[3,9]]);if(!A.length)return null;const c=ri(r,18,26),y=q=>({e:q[0]+" × "+q[1],v:q[0]*q[1]});return{san:[y(A[0]),y(B[0]),{e:"kalan",v:c}],n:sec(r,[[3,2,2],[4,2,1],[2,4,1],[2,1,3],[4,1,2]]),en:[4,24],t:"Çarpma ve toplama",oz:A[0][0]*A[0][1]+" + "+B[0][0]*B[0][1]+" + "+c}}const k=[2,3,0,4][no],v=ri(r,...[[28,46],[24,32],0,[21,24]][no]);if(v<=s+3)return null;return{san:Array.from({length:k},()=>({e:"eş",v})),n:[sec(r,[[2,4],[4,2],[2,5],[5,2]]),sec(r,[[3,2,2],[4,1,2],[1,4,2],[2,4,1],[1,3,2]]),0,sec(r,FP4)][no],en:[4,24],t:"Eşit parçalara bölme",oz:k*v+" ÷ "+k+" = "+v}},
  [["Taşı ikiye kır, iki sandığa da aynı sayıda fosil düşsün.","Taşta toplam kaç fosil var? İki sandık bunu eşit paylaşacak."],["Kalan bölmeye yeni bölmeler eklendi. Üç sandığa eşit ayır, iki çekiç koy.","Üç sandık eşit alacak. Birine kaç fosil düşer?"],["Bu sandıkların üstünde çarpma yazıyor. İlk ikisini doldur, kalan son sandığa gitsin.","Sandıkların üstündeki çarpmalar kaç fosil ediyor?"],["Son taş dört sandığa eşit ayrılacak. Üç çekici doğru yerlere koy.","Bir sandığın payını bulunca çekiçlerin yeri belli olur."]])};
OYUN.fpar4={sinif:4,spec:()=>Object.assign({},FP),denet:fpDenet,uret:r=>fpKur(r,(no,r,s)=>{const K=[[[1,3],[2,3]],[[3,4],[1,4]],[[2,5],[2,5],[1,5]],[[3,8],[1,8],[4,8]]][no],d=K[0][1],b=ri(r,...[[6,9],[6,10],[7,12],[8,12]][no]);if(K[0][0]*b<=s+2)return null;const t=d*b;return{san:K.map(q=>({e:q[0]+"/"+d,p:q,v:q[0]*b})),n:sec(r,[[[4,2],[5,2],[2,4],[3,4]],[[2,4],[2,3],[4,2],[3,4],[5,2]],[[2,4,2],[4,2,2],[2,4,1],[1,4,2],[2,3,3],[3,1,3]],[[2,1,5],[3,2,2],[5,1,2],[4,1,3],[2,3,3]]][no]),en:[1,20],t:"Bir çokluğun kesri",oz:t+" fosilin 1/"+d+" kadarı "+b,cvp:K.map(q=>q[0]+"/"+d+" kadarı "+q[0]*b).filter((v,i,L)=>L.indexOf(v)===i).join(", ")}},
  [["Sandıklarda taştaki bütün fosillerin kaçta kaçını istedikleri yazıyor. Taşı ona göre kır.","Taşta toplam kaç fosil var? Payda kaç eş gruba ayıracağını söyler."],["Kalan bölmeye yeni bölmeler eklendi. Sandıkların kesirleri değişti, taşı yeniden kır.","Bütün fosillerin dörtte biri kaç? Sandıkların paylarına bak."],["Üç sandık var. İki çekiç koy, her parça kendi kesri kadar olsun.","Pay, kaç tane beşte bir istendiğini söyler. Beşte bir kaç fosil?"],["Son taş sekizde birlerle paylaşılacak. Her sandığın payını bul, çekiçleri koy.","Sekizde bir kaç fosil eder? Her sandığa ayrı bak."]])};
["tsub1fpar","fpar2","fpar3","fpar4"].forEach(k=>{GOREV[k]="Taşı doğru yerden kır, sandıkları doldur";AD[k]=["Fosil Parçala","⛏️"]});
// =====================================================================================
// 7) YOL AYRIMI (dört sınıf): dino sayısıyla yola çıkar, her ayrımda seçilen köprünün işlemi uygulanır; sonunda kapının sayısı tutmalı.
//    Çocuk her ayrımda bir köprü seçer (2–3 ayrım × 2–3 köprü, tek doğru birleşim). Ara sonuç gösterilmez; yanlışta kapı açılmaz, dino döner, seçimler silinir. Turlar bağlı: varılan sayı yeni başlangıç.
//    f: {bas, hed, ay:[[{o,n}...]...], cev:[...], P}
// =====================================================================================
const yaUy=(v,q)=>q.o==="+"?v+q.n:q.o==="−"?v-q.n:q.o==="×"?v*q.n:v/q.n;
const YA=mot({geri:"↩ Baştan",yan:"Kapı açılmadı. Köprüleri yeniden seç.",oyn:"Dino seçtiğin köprülerden geçiyor…",
  kur(f,S){S.s=f.ay.map(()=>null)},
  kol(f,i){const n=f.ay.length;return n===2?120+i*106:100+i*79},
  kop(f,i,j){const m=f.ay[i].length,w=f.ay.length===2?92:73;return{x:this.kol(f,i)-w/2,y:(m===3?28:58)+j*(m===3?88:120),w,h:62}},
  bos:(f,S)=>S.s.every(v=>v==null)?"Önce bir köprü seç.":S.s.some(v=>v==null)?"Her ayrımda bir köprü seç.":null,
  dogru:(f,S)=>S.s.reduce((v,j,i)=>yaUy(v,f.ay[i][j]),f.bas)===f.hed,
  sure:(f,S,ok)=>f.ay.length*34+(ok?44:88),
  dok(p,f,S){for(let i=0;i<f.ay.length;i++)for(let j=0;j<f.ay[i].length;j++)if(hit(p,this.kop(f,i,j),4)){S.s[i]=S.s[i]===j?null:j;return true}return false},
  zemin(x,W,H,f){x.fillStyle="#9ccc68";x.fillRect(0,0,W,H);for(let i=0;i<40;i++){x.fillStyle=i%2?"rgba(80,130,50,.28)":"rgba(255,255,255,.18)";x.beginPath();x.ellipse((i*83+14)%W,(i*47+9)%312,4,2,0,0,PI2);x.fill()}
    // her ayrımın altından akan dere
    f.ay.forEach((_,i)=>{const X=this.kol(f,i),g=x.createLinearGradient(X-17,0,X+17,0);g.addColorStop(0,"#5db8e8");g.addColorStop(.5,"#8fd4f4");g.addColorStop(1,"#5db8e8");x.fillStyle=g;x.beginPath();x.moveTo(X-17,0);for(let y=0;y<=320;y+=16)x.lineTo(X-17+Math.sin(y/30+i)*4,y);for(let y=320;y>=0;y-=16)x.lineTo(X+17+Math.sin(y/30+i)*4,y);x.closePath();x.fill()})},
  ciz(x,S,{f,W,ok,z,an,el,a,T}){const n=f.ay.length,M=147,ST={x:34,y:M},KP={x:n===2?330:338,y:M},P=[ST];
    // akan dere: su çizgileri aşağı kayar
    x.save();x.beginPath();x.rect(0,0,W,320);x.clip();x.lineCap="round";f.ay.forEach((_,i)=>{const X=this.kol(f,i);for(let k=0;k<30;k++){const y=((k*11.4+T*(.55+(k%3)*.12)*a)%342)-12,dx=[-10,1,10][k%3]+Math.sin(y/30+i)*4;x.strokeStyle=k%2?"rgba(255,255,255,.85)":"rgba(38,130,190,.6)";x.lineWidth=3.4;x.beginPath();x.moveTo(X+dx,y);x.quadraticCurveTo(X+dx+3,y+5,X+dx,y+11);x.stroke()}});x.restore();
    // patikalar
    x.save();x.lineCap="round";const hat=(p,q,c,w)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(p.x,p.y);x.bezierCurveTo((p.x+q.x)/2,p.y,(p.x+q.x)/2,q.y,q.x,q.y);x.stroke()},ara_=i=>i===0?{x:ST.x+18,y:M}:i===n?{x:KP.x-18,y:M}:{x:(this.kol(f,i-1)+this.kol(f,i))/2,y:M};
    f.ay.forEach((L,i)=>L.forEach((q,j)=>{const b=this.kop(f,i,j),y=b.y+31;[["#b98d4e",13],["#ecd29a",9]].forEach(c=>{hat(ara_(i),{x:b.x+3,y},c[0],c[1]);hat({x:b.x+b.w-3,y},ara_(i+1),c[0],c[1])})}));x.restore();
    for(let i=1;i<n;i++){const q=ara_(i);x.fillStyle="#ecd29a";x.strokeStyle="#b98d4e";x.lineWidth=2;x.beginPath();x.arc(q.x,q.y,9,0,PI2);x.fill();x.stroke()}
    // köprüler
    f.ay.forEach((L,i)=>L.forEach((q,j)=>{const b=this.kop(f,i,j),s=S.s[i]===j;x.fillStyle="rgba(40,40,10,.25)";x.beginPath();x.roundRect(b.x+1,b.y+4,b.w,b.h,10);x.fill();x.fillStyle=s?"#efe6ff":"#d9a066";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,10);x.fill();x.strokeStyle=s?ok?"#1f7a55":"#7c5cff":"#8a5426";x.lineWidth=s?4:2.4;x.stroke();if(!s){x.strokeStyle="rgba(110,60,20,.35)";x.lineWidth=1.4;for(let k=1;k<6;k++){x.beginPath();x.moveTo(b.x+b.w*k/6,b.y+4);x.lineTo(b.x+b.w*k/6,b.y+b.h-4);x.stroke()}}
      const cx=b.x+b.w/2,cy=b.y+31+(s&&!an?Math.sin(T/9)*1.5*a:0);if(f.P){yazK(x,q.o,cx-17,cy,26,"#3b2408",s?"#efe6ff":"#f0c894",4);sayiCiz(x,q.n,f.P,cx+12,cy,22,"#3b2408")}else yazK(x,q.o+" "+q.n,cx,cy+1,q.n>99?21:24,"#3b2408",s?"#efe6ff":"#f0c894",4)}));
    // kapı: arkasında yuva
    {const u=ok?yum(z/20):0;x.fillStyle="#7a5a34";x.fillRect(KP.x-22,M-58,7,76);x.fillRect(KP.x+22,M-58,7,76);sprG(x,"hr_nest_with_eggs",KP.x+3,M+17,34);x.save();x.globalAlpha=1-u*.8;x.fillStyle="#a8703a";x.beginPath();x.roundRect(KP.x-19,M-30-u*34+(an&&!an.ok&&an.bitti?Math.sin(T)*1:0),43,48,4);x.fill();x.strokeStyle="#6b3d14";x.lineWidth=2;x.stroke();x.restore();kart(x,{x:KP.x-25,y:M-98,w:56,h:f.P?48:38},"",12,{bg:"#fff7e0",line:"#a8703a",lw:2.6});if(f.P)sayiCiz(x,f.hed,f.P,KP.x+3,M-74,21,"#c2410c");else yaz(x,f.hed,KP.x+3,M-78,f.hed>99?21:24,"#c2410c","900")}
    // dino
    {const dur=[ST];S.s.forEach((j,i)=>{if(j==null)return;const b=this.kop(f,i,j);dur.push({x:b.x+b.w/2,y:b.y+38});dur.push(ara_(i+1))});let X=ST.x,Y=ST.y,sag=true,yr=0;if(an){const m=dur.length-1,s=clamp(el/17,0,m),g=!an.ok&&el>m*17+34?clamp((el-m*17-34)/44,0,1):0,q=g?m*(1-yum(g)):s,k=Math.min(m-1,Math.floor(q)),u=yum(q-k);X=ara(dur[k].x,dur[k+1].x,u);Y=ara(dur[k].y,dur[k+1].y,u);sag=!g;yr=1;if(k>an.son&&!g){an.son=k;tin(360+k*40)}if(ok){X=KP.x-14;Y=M+10-Math.abs(Math.sin(z/7))*8*a}}
      dn(x,"dino_b",X,Y+18,42,{sag,zip:yr?Math.abs(Math.sin(T/5))*3*a:Math.max(0,Math.sin(T/11))*5*a});if(!an){kart(x,{x:4,y:M-74,w:n===3?53:56,h:f.P?48:38},"",12,{bg:"#e9f3ff",line:"#2f6fb5",lw:2.6});if(f.P)sayiCiz(x,f.bas,f.P,n===3?30:32,M-50,21,"#1f4f8a");else yaz(x,f.bas,n===3?30:32,M-54,f.bas>99?21:24,"#1f4f8a","900")}}
    if(ok){ozet(x,f.ansTxt,190,298,f.ansTxt.length>30?18:20);ucus(x,"e_2665",KP.x+2,M+72,z,3,20)}}});
const yaHep=f=>{let L=[[f.bas,[]]];f.ay.forEach(A=>{L=[].concat(...L.map(q=>A.map((o,j)=>[yaUy(q[0],o),q[1].concat(j)])))});return L};
const yaDenet=(f,i,F)=>{const L=yaHep(f),D=L.filter(q=>q[0]===f.hed);if(D.length!==1||D[0][1].join()!==f.cev.join())return"tek yol değil";if(new Set(L.map(q=>q[0])).size<L.length*.5)return"sonuçlar aynı";if(f.hed===f.bas)return"yerinde";if(i&&F[i-1].hed!==f.bas)return"zincir";return null};
// AY: tur başına ayrım genişlikleri; ops(no,ayrım,r) -> {o,n}; uyg(v,no): ara değer geçerli mi
function yaUret(r,o,M){for(let d=0;d<9000;d++){let bas=o.bas(r);const P=o.P?sec(r,o.P):0,F=[];for(let no=0;no<4;no++){let iyi=null;for(let k=0;k<60&&!iyi;k++){const ay=o.AY[no].map((m,i)=>{const L=[];for(let g=0;L.length<m&&g<30;g++){const q=o.ops(no,i,r,P);if(!L.some(e=>e.o===q.o&&e.n===q.n))L.push(q)}return L});let tut=ay.every((L,i)=>L.length===o.AY[no][i]),V=[bas];ay.forEach(L=>{if(!tut)return;const Y=[];V.forEach(v=>L.forEach(q=>{const y=yaUy(v,q);if(!Number.isInteger(y)||!o.uyg(y,no,P)||(q.o==="×"&&!o.car(v,q.n))||(q.o==="÷"&&!o.bol(v,q.n)))tut=false;Y.push(y)}));V=Y});if(!tut)continue;const T=yaHep({bas,ay}),A=karis(r,T).find(q=>T.filter(e=>e[0]===q[0]).length===1&&q[0]!==bas&&o.hed(q[0],no,P));if(!A)continue;
          const f=FT("",no,{bas,hed:A[0],ay,cev:A[1],P,t:o.t,a:"yol-"+bas+"-"+ay.map(L=>L.map(q=>q.o+q.n).join("")).join("_")+"-"+A[0],okSoz:["Kapı açıldı, dino geçti!","İkinci kapı da açıldı!","Doğru köprüler, yola devam!","Dino yuvasına vardı!"][no],soz:"Her ayrımda bir köprüye dokun.",q:M[no][0].replace("{b}",kesT(bas,P)),hint:M[no][1]});f.ansTxt=kesT(bas,P)+A[1].map((j,i)=>(o.ok?" → ":" ")+ay[i][j].o+" "+kesT(ay[i][j].n,P)).join("")+(o.ok?" → ":" = ")+kesT(A[0],P);if(!yaDenet(f,no,F.concat([f])))iyi=f}
        if(!iyi)break;F.push(iyi);bas=iyi.hed}if(F.length===4)return F}throw new Error("yol yok")}
const YA_M=k=>[["Dino {b} ile yola çıktı. Köprüleri seç, kapıya vardığında kapıdaki "+k+" tutsun.","Kapıya bak: dinonunkinden büyük mü, küçük mü? Köprüleri ona göre dene."],["Kapı açıldı, yol sürüyor. Yeni kapı için doğru köprüleri seç.","Bir köprü seç, sonucu aklında tut. İkinci köprüyle kapıya ulaşabiliyor musun?"],["Bu yolda üç ayrım var. Her birinde bir köprü seç, kapıyı aç.","Üçüncü köprüden önce dinonun sayısı kaç olabilir?"],["Son yol! Üç köprüyü seç, dino yuvasına varsın.","Kapıdan geriye bak. Son köprüye hangi sayıyla girmek gerekir?"]];
const yaO=(o,n)=>({o,n});
OYUN.yayr1={sinif:1,spec:()=>Object.assign({},YA),denet:yaDenet,uret:r=>yaUret(r,{t:"Art arda toplama ve çıkarma",bas:r=>ri(r,5,9),AY:[[3,3],[3,3],[2,3,2],[3,3,2]],ops:(no,i,r)=>yaO(r()<.55?"+":"−",ri(r,1,no?6:5)),uyg:v=>v>=0&&v<=20,hed:v=>v>2,car:()=>0,bol:()=>0},YA_M("sayı"))};
OYUN.yayr2={sinif:2,spec:()=>Object.assign({},YA),denet:yaDenet,uret:r=>yaUret(r,{ok:1,t:"Art arda dört işlem",bas:r=>sec(r,[4,6,8]),AY:[[3,3],[3,3],[2,3,3],[3,3,2]],ops:(no,i,r)=>i===0||(i===2&&no>1&&0)?(r()<.75?yaO("×",ri(r,2,5)):yaO("÷",2)):yaO(r()<.5?"+":"−",ri(r,2,no>1?15:10)),uyg:v=>v>=1&&v<=100,hed:(v,no)=>v>=3&&(no<3?v<=10&&v%2===0:v<=60),car:(v,n)=>n<=5&&v<=10,bol:(v,n)=>v<=20&&n<=5},YA_M("sayı"))};
OYUN.yayr3={sinif:3,spec:()=>Object.assign({},YA),denet:yaDenet,uret:r=>yaUret(r,{ok:1,t:"Art arda dört işlem",bas:r=>sec(r,[12,18,24,36]),AY:[[3,3],[3,3],[2,3,3],[3,3,3]],ops:(no,i,r)=>i===0?(r()<.5?yaO("×",ri(r,2,6)):yaO("÷",sec(r,[2,3,4,6]))):i===1&&no>1&&r()<.4?yaO("×",ri(r,2,4)):yaO(r()<.5?"+":"−",ri(r,4,no?48:30)),uyg:v=>v>=1&&v<=600,hed:(v,no)=>v>=12&&(no<3?v<=96&&v%6===0:v<=600),car:(v,n)=>v<100||n<10,bol:(v,n)=>v<100&&n<10},YA_M("sayı"))};
OYUN.yayr4={sinif:4,spec:()=>Object.assign({},YA),denet:yaDenet,uret:r=>yaUret(r,{t:"Paydaları eşit kesirlerle toplama, çıkarma",P:[12,15,16],bas:r=>ri(r,3,6),AY:[[3,3],[3,3],[2,3,2],[3,3,2]],ops:(no,i,r)=>yaO(r()<.55?"+":"−",ri(r,1,no?6:5)),uyg:(v,no,P)=>v>=0&&v<=P,hed:v=>v>1,car:()=>0,bol:()=>0},YA_M("kesir"))};
[1,2,3,4].forEach(g=>{GOREV["yayr"+g]="Köprüleri seç, dinoyu kapıya ulaştır";AD["yayr"+g]=["Yol Ayrımı","🌉"]});
AD.yayr1[1]=AD.yayr2[1]=AD.yayr3[1]=AD.yayr4[1]="🛤️";
// =====================================================================================
// 8) DİNO HİKÂYESİ (dört sınıf): film şeridi. Kareler hikâyeyi gösterir (önce, olay, sonra); bir karenin sayısı silinmiş, bilinmeyen yer turdan tura değişir.
//    Silinen olay karesinde geldi mi gitti mi de seçilir. Tamam'da film oynar: hikâye tutmuyorsa film takılır, silinen kare boşalır; neyin yanlış olduğu söylenmez.
//    f: {kar:[{ad, res, v, bil, tur:"+"|"−"|null}], dug:[eklenen miktarlar], P, en: en büyük}
// =====================================================================================
const DH=mot({geri:"↩ Sıfırla",yan:"Film takıldı, hikâye tutmadı.",oyn:"Film oynuyor…",
  kur(f,S){S.v=0;S.y=null},bi:f=>f.kar.findIndex(k=>!k.bil),
  kare(f,i){const n=f.kar.length,w=(368-(n-1)*6)/n;return{x:6+i*(w+6),y:24,w,h:140}},
  olay(f){return f.kar[this.bi(f)].sec},
  tb(i){return{x:14+i*92,y:190,w:86,h:52}},
  db(f,i){const n=f.dug.length,s=this.olay(f),alt=s&&n>2,X=alt?92:s?200:150,W0=374-X,w=(W0-(n-1)*6)/n;return{x:X+i*(w+6),y:alt?246:s?190:204,w,h:alt?48:s?52:56}},
  bos(f,S){if(!S.v)return"Önce silinen karenin sayısını yaz.";if(this.olay(f)&&!S.y)return"Geldi mi, gitti mi? Birini seç.";return null},
  dogru(f,S){const k=f.kar[this.bi(f)];return S.v===k.v&&(!k.sec||S.y===k.tur)},
  sure:(f,S,ok)=>f.kar.length*20+(ok?10:34),
  dok(p,f,S){for(let i=0;i<f.dug.length;i++)if(hit(p,this.db(f,i),1)){const v=S.v+f.dug[i];if(v<0)return"Sayı zaten sıfır.";if(v>f.en)return"Bu kadar çok olmaz.";S.v=v;S.vt=S.t;return true}if(this.olay(f))for(let i=0;i<2;i++)if(hit(p,this.tb(i),2)){S.y=i?"−":"+";return true}return false},
  zemin(x,W,H){let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#39406b");g.addColorStop(1,"#5a6399");x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle="#1d2140";x.fillRect(0,4,W,178);x.fillStyle="#f5f1e6";for(let i=0;i<20;i++){x.beginPath();x.roundRect(4+i*19.2,8,11,10,2.5);x.fill();x.beginPath();x.roundRect(4+i*19.2,168,11,10,2.5);x.fill()}},
  nesne(x,k,n,b,f,T,a,i){const cx=b.x+b.w/2,g0=b.y+b.h-46; // karedeki resim: küçük sayılar tek tek, büyükler tek nesneyle
    if(f.P){const R=Math.min(30,b.w*.32);x.save();x.translate(cx,b.y+56+Math.sin(T/13+i*1.3)*2.4*a);x.fillStyle="#fff";x.beginPath();x.arc(0,0,R+3,0,PI2);x.fill();for(let q=0;q<f.P;q++){const a0=-Math.PI/2+q*PI2/f.P;x.beginPath();x.moveTo(0,0);x.arc(0,0,R,a0,a0+PI2/f.P);x.closePath();x.fillStyle=q<n?"#e3ab63":"#efe9dc";x.fill();x.strokeStyle="#8a5a2a";x.lineWidth=1.1;x.stroke()}x.restore();return}
    if(n<=50&&k.res==="hr_egg"){if(n>20){for(let q=0;q<n;q++)yumurta(x,b.x+5+(q%10+.5)*(b.w-10)/10,g0-(Math.ceil(n/10)-1-Math.floor(q/10))*12.5-Math.max(0,Math.sin(T/15+q*.7))*1.2*a,11.5);return}const s=n>10?5:Math.min(5,Math.max(1,Math.ceil(n/2))),r=Math.ceil(n/s),w=Math.min(20,(b.w-10)/s),ad=r>3?15.5:19;for(let q=0;q<n;q++)yumurta(x,cx+(q%s-(Math.min(s,n-Math.floor(q/s)*s)-1)/2)*w,g0-(r-1-Math.floor(q/s))*ad-Math.max(0,Math.sin(T/15+q*.7+i))*2*a,Math.min(r>3?17:21,w*1.15));return}
    if(n<=(k.res==="hr_basket"&&!k.tur0?0:25)){const s=n>9?5:n>4?3:n>1?2:1,r=Math.ceil(n/s),w=Math.min(34,(b.w-8)/s),h=Math.min(w*.98,70/r);for(let q=0;q<n;q++){const m=Math.min(s,n-Math.floor(q/s)*s);if(k.res==="yuva")yuva(x,cx+(q%s-(m-1)/2)*w,b.y+66+(Math.floor(q/s)-(r-1)/2)*Math.min(26,78/r)+Math.sin(T/15+q*.7+i)*1.8*a,Math.min(w,34)*.96);else spr(x,k.res,cx+(q%s-(m-1)/2)*w,b.y+63+(Math.floor(q/s)-(r-1)/2)*h+Math.sin(T/15+q*.7+i)*(n>25?.8:1.8)*a,Math.min(w,h)*(n>25?1.05:.98))}return}
    const Y=n>100?[4,3,2,1]:n>40?[3,2,1]:[3,2],B=k.res==="hr_basket"?"hr_red_apple":k.res;let q=0;Y.forEach((m,j)=>{for(let u=0;u<m;u++,q++)spr(x,B,cx+(u-(m-1)/2)*16.5,g0-6-j*13+Math.sin(T/15+q*.7+i)*1.5*a,18.5)})},
  ciz(x,S,{f,W,ok,z,an,el,a,T}){const bi=this.bi(f),oy=an&&!an.bitti?Math.floor(el/20):-1,tak=an&&!an.ok&&el>=f.kar.length*20;
    f.kar.forEach((k,i)=>{const b=Object.assign({},this.kare(f,i)),s=i===bi,v=s?S.v:k.v,t=s&&k.sec?S.y:k.tur;if(oy===i)b.y-=4;if(tak&&!an.bitti)b.x+=Math.sin(T*1.2+i)*2.5*a;const g=x.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,t==="−"?"#ffe3d6":t==="+"?"#dff3df":"#fdf3d9");g.addColorStop(1,"#fff");x.fillStyle=g;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,8);x.fill();x.strokeStyle=ok?"#2fbf83":oy===i?"#ffd43b":s?"#a58cff":"#c9c2ae";x.lineWidth=ok||oy===i||s?4:2;if(s&&!ok&&!an)x.setLineDash([7,5]);x.stroke();x.setLineDash([]);
      let fs=18;while(fs>17.3&&yazW(x,k.ad,fs,"900")>b.w-6)fs-=.2;yaz(x,s&&k.sec?S.y?S.y==="+"?"geldi":"gitti":"ne oldu?":k.ad,b.x+b.w/2,b.y+15,fs,"#4a3b1a","900");
      if(s&&!v&&!ok)yaz(x,"?",b.x+b.w/2,b.y+66+Math.sin(T/12)*3*a,42,"#7c5cff","900");else this.nesne(x,k,v,b,f,T,a,i);
      const cy=b.y+b.h-(f.P?24:20),is=t?t+" ":"";if(!(s&&!v&&!ok)){if(f.P){if(t)yaz(x,t,b.x+b.w/2-24,cy,24,"#22314d","900");sayiCiz(x,v,f.P,b.x+b.w/2+(t?6:0),cy-1,21,s?"#5b3fd6":"#22314d")}else yaz(x,is+(k.on||"")+v,b.x+b.w/2,cy,v>99?21:24,s?"#5b3fd6":"#22314d","900")}});
    // sayı düğmeleri
    if(!ok){if(this.olay(f))["geldi","gitti"].forEach((t,i)=>{const s=S.y===(i?"−":"+");kutuCiz(x,this.tb(i),t,20,{bg:s?"#7c5cff":"#fffaf0",line:"#7c5cff",col:s?"#fff":"#5b3fd6",al:an?.55:1})});
      else{kart(x,{x:14,y:200,w:122,h:62},"",12,{bg:"#fffaf0",line:"#a58cff",lw:2.6});if(!S.v)yaz(x,"?",75,232,34,"#7c5cff","900");else sayiCiz(x,S.v,f.P,75,f.P?230:232,f.P?28:34,"#5b3fd6")}
      f.dug.forEach((d,i)=>kutuCiz(x,this.db(f,i),(d>0?"+":"−")+Math.abs(d),f.dug.length>3?18:22,{bg:"#fffaf0",line:"#7c5cff",col:"#5b3fd6",al:an?.55:1}))}
    else{ozet(x,f.ansTxt,190,214,f.ansTxt.length>28?18:21);ucus(x,"e_2665",246,292,z,3,20)}
    // hikâyenin kahramanı film makinesinin yanında
    dn(x,"hr_sauropod",ok?190:an?60:44+Math.sin(T/40)*16*a,313,ok?56:38,{sag:true,zip:ok?Math.abs(Math.sin(z/7))*9*a:Math.max(0,Math.sin(T/10))*4*a})}});
const dhSon=f=>{const K=f.kar;if(K[0].tur0==="c"){let v=K[0].v*K[1].v;for(let i=2;i<K.length-1;i++)v+=K[i].tur==="+"?K[i].v:-K[i].v;return v===K[K.length-1].v}let v=K[0].v;for(let i=1;i<K.length-1;i++)v+=K[i].tur==="+"?K[i].v:-K[i].v;return v===K[K.length-1].v};
const dhDenet=(f,i,F)=>{const B=f.kar.filter(k=>!k.bil);if(B.length!==1)return"bilinmeyen";if(!dhSon(f))return"hikâye tutmuyor";if(f.kar.some(k=>k.v<1))return"sıfır";if(B[0].v>f.en)return"sınır";if(f.kar.some(k=>k.bil&&k.v===B[0].v))return"cevap karede yazıyor";if(i&&f.zin!==false&&!F[i-1].kar.some(k=>k.v===f.kar[0].v)&&F[i-1].kar[F[i-1].kar.length-1].v!==f.kar[f.kar.length-1].v)return"zincir";return null};
const dhK=(ad,v,o)=>Object.assign({ad,v,bil:1,tur:null,res:"hr_egg"},o),dhB={bil:0};
const dhT=(no,kar,o)=>{const y=k=>kesT(k.v,o.P),c=kar[0].tur0==="c",L=c?y(kar[0])+" × "+y(kar[1]):y(kar[0]);return FT("",no,Object.assign({kar,a:"film-"+kar.map(k=>(k.tur||"")+k.v+(k.bil?"":"?")).join("_"),ansTxt:L+kar.slice(c?2:1,-1).map(k=>" "+k.tur+" "+y(k)).join("")+" = "+y(kar[kar.length-1]),okSoz:["Film tamam, hikâye tuttu!","İkinci film de oynadı!","Hikâyenin her karesi doğru!","Son film de bitti, alkış!"][no],soz:"Düğmelerle silinen sayıyı yaz."},o))};
const dhU=(u,ad)=>r=>{for(let d=0;d<8000;d++){const F=u(r);if(F&&F.every((f,i)=>!dhDenet(f,i,F)))return F}throw new Error(ad+" yok")};
OYUN.dhik1={sinif:1,spec:()=>Object.assign({},DH),denet:(f,i,F)=>dhDenet(f,i,F)||(f.kar.some(k=>k.v>20)?"sınıf sınırı":null),uret:dhU(r=>{const a=ri(r,5,9),b=ri(r,3,6),c=a+b,d=ri(r,3,7),e=c-d,g=ri(r,3,7),h=ri(r,2,5),k=e+g-h,m=ri(r,2,5),n=k-m;if(c>15||e<3||e+g>18||n<3||k<4||new Set([c,d,k,n]).size<4)return null;const o={dug:[-1,1],en:20,t:"Toplama ve çıkarma hikâyeleri"};
  return[dhT(0,[dhK("önce",a),dhK("geldi",b,{tur:"+"}),dhK("sonra",c,dhB)],{...o,q:"Anne dino yuvaya yumurta getirdi. Son karede kaç yumurta olmalı?",hint:"Yuvada önce kaç yumurta vardı? Sonra ne oldu?"}),
    dhT(1,[dhK("önce",c),dhK("olay",d,{tur:"−",sec:1,bil:0}),dhK("sonra",e)],{...o,q:"Filmin ortası silinmiş. Yuvada ne oldu, kaç yumurta geldi ya da gitti?",hint:"İlk ve son kareye bak. Yumurtalar çoğaldı mı, azaldı mı?"}),
    dhT(2,[dhK("önce",e),dhK("geldi",g,{tur:"+"}),dhK("gitti",h,{tur:"−"}),dhK("sonra",k,dhB)],{...o,q:"Önce yumurta geldi, sonra birkaçı çatlayıp gitti. Sonunda kaç yumurta kaldı?",hint:"Filmi kare kare izle. Yumurtalar her karede nasıl değişiyor?"}),
    dhT(3,[dhK("önce",n,dhB),dhK("geldi",m,{tur:"+"}),dhK("sonra",k)],{...o,q:"Bu filmin başı silinmiş, sonu aynı. Başta yuvada kaç yumurta vardı?",hint:"Yeni yumurtalar gelmeseydi yuvada kaç yumurta olurdu?"})]},"hik1")};
const dhC=(a,b,t,o)=>[dhK("yuva",a,{tur0:"c",res:"yuva"}),dhK("her birinde",b,{}),dhK("hepsi",t,{})].map((k,i)=>i===o?Object.assign(k,{bil:0}):k);
OYUN.dhik2={sinif:2,spec:()=>Object.assign({},DH),denet:(f,i,F)=>dhDenet(f,i,F)||(f.kar.some(k=>k.v>50)?"sınıf sınırı":null),uret:dhU(r=>{const a=ri(r,3,5),b=ri(r,3,6),b2=ri(r,2,5),c3=ri(r,2,5),a3=ri(r,3,6),b4=ri(r,3,6),e=ri(r,3,9);if(b>5||b4>5||a*b2>20||b2===b||a3*c3>20||c3===b2||a3===a||a===b||a===b2||a3===c3||a3===b4||a3===b2)return null;const o={dug:[-1,1,10],en:50,t:"Çarpma ve bölme hikâyeleri",zin:false},O4=dhC(a3,b4,a3*b4).slice(0,2).concat([dhK("geldi",e,{tur:"+"}),dhK("hepsi",a3*b4+e,dhB)]);O4[1].ad="her biri";
  return[dhT(0,dhC(a,b,a*b,2),{...o,q:"Her yuvada aynı sayıda yumurta var. Son karede hepsi kaç yumurta eder?",hint:"Kaç yuva var? Birinde kaç yumurta duruyor?"}),
    dhT(1,dhC(a,b2,a*b2,1),{...o,q:"Aynı yuvalara bu kez başka yumurtalar eşit paylaştırıldı. Her yuvaya kaç düştü?",hint:"Her yuvada eşit yumurta olmalı. Bir yuvada kaç tane olabilir?"}),
    dhT(2,dhC(a3,c3,a3*c3,0),{...o,q:"Bu filmde yuva sayısı silinmiş. Yumurtalar kaç yuvaya konmuş?",hint:"Bir yuvaya kaç yumurta konmuş? Hepsi kaç yuva doldurur?"}),
    dhT(3,O4,{...o,q:"Aynı yuvalara yeni yumurtalar kondu, sonra anne birkaç tane daha getirdi. Hepsi kaç?",hint:"Yeni gelenlerden önce yuvalarda kaç yumurta vardı?"})]},"hik2")};
OYUN.dhik3={sinif:3,spec:()=>Object.assign({},DH),denet:(f,i,F)=>dhDenet(f,i,F)||(f.kar.some(k=>k.v>1000)?"sınıf sınırı":null),uret:dhU(r=>{const a=ri(r,140,280),b=ri(r,60,180),c=ri(r,40,150),d=a+b-c,e=ri(r,70,160),g=d-e,y=ri(r,4,9),h=ri(r,12,25),k=ri(r,20,60),y2=ri(r,3,7),h2=ri(r,12,24),k2=ri(r,20,60);if(y2*h2>99||new Set([d,e,y*h+k,h2]).size<4||g<60||e===g||y===y2||(y*h+k)>400)return null;const s=y*h+k,o={dug:[-1,1,10,100],en:600,t:"İki adımlı problemler"},R={res:"hr_basket"};
  return[dhT(0,[dhK("önce",a,R),dhK("geldi",b,{tur:"+",...R}),dhK("gitti",c,{tur:"−",...R}),dhK("sonra",d,{bil:0,...R})],{...o,q:"Dino pazarında sepetlere elma geldi, sonra bir kısmı satıldı. Son karede kaç elma kaldı?",hint:"Pazarda önce ne oldu, sonra ne oldu? Kareleri sırayla anlat."}),
    dhT(1,[dhK("önce",d,R),dhK("olay",e,{tur:"−",sec:1,bil:0,...R}),dhK("sonra",g,R)],{...o,q:"Ertesi gün pazarda ne oldu? Elma geldi mi, gitti mi, kaç tane?",hint:"İlk ve son kareyi karşılaştır. Elmalar çoğaldı mı, azaldı mı?"}),
    dhT(2,[dhK("sepet",y,{tur0:"c",...R}),dhK("her biri",h,{res:"hr_red_apple"}),dhK("geldi",k,{tur:"+",res:"hr_red_apple"}),dhK("hepsi",s,{bil:0,res:"hr_red_apple"})],{...o,zin:false,q:"Aynı pazarda her sepete eşit elma kondu, sonra biraz daha elma geldi. Hepsi kaç elma?",hint:"Yeni elmalar gelmeden önce sepetlerde kaç elma vardı?"}),
    dhT(3,[dhK("sepet",y2,{tur0:"c",...R}),dhK("her biri",h2,{bil:0,res:"hr_red_apple"}),dhK("geldi",k2,{tur:"+",res:"hr_red_apple"}),dhK("hepsi",y2*h2+k2,{res:"hr_red_apple"})],{...o,zin:false,q:"Son filmde bir sepette kaç elma olduğu silinmiş. Filmi geriye sararak bul.",hint:"Yeni elmalar gelmeseydi sepetlerde toplam kaç elma olurdu?"})]},"hik3")};
OYUN.dhik4={sinif:4,spec:()=>Object.assign({},DH),denet:(f,i,F)=>dhDenet(f,i,F)||(f.kar.some(k=>k.v>f.P)?"sınıf sınırı":null),uret:dhU(r=>{const P=sec(r,[10,12]),a=ri(r,2,5),b=ri(r,2,5),c=a+b,d=ri(r,2,5),e=c-d,g=ri(r,3,6),h=ri(r,1,4),k=e+g-h,m=ri(r,2,4),w=ri(r,1,3),n=k-m+w;if(a===b||c>P||e<2||e+g>P||k<3||n<2||n>P||n+m>P||new Set([c,d,k,n]).size<4)return null;const o={P,dug:[-1,1],en:P,t:"Paydaları eşit kesirlerle problemler",soz:"Artı ve eksiyle dilimleri değiştir."},R={res:""};
  return[dhT(0,[dhK("önce",a,R),dhK("geldi",b,{tur:"+"}),dhK("sonra",c,dhB)],{...o,q:"Tepside pastanın bir kısmı vardı, fırından yeni dilimler geldi. Son karede pastanın kaçta kaçı var?",hint:"Pasta kaç eş dilim? Tepside şimdi kaç dilim var?"}),
    dhT(1,[dhK("önce",c),dhK("olay",d,{tur:"−",sec:1,bil:0}),dhK("sonra",e)],{...o,q:"Filmin ortası silinmiş. Tepsiye dilim mi geldi, gitti mi? Pastanın kaçta kaçı?",hint:"İlk ve son kareyi karşılaştır. Dilimler çoğaldı mı, azaldı mı?"}),
    dhT(2,[dhK("önce",e),dhK("geldi",g,{tur:"+"}),dhK("gitti",h,{tur:"−"}),dhK("sonra",k,dhB)],{...o,q:"Önce yeni dilimler geldi, sonra dinolar bir kısmını yedi. Pastanın kaçta kaçı kaldı?",hint:"Filmi kare kare izle. Dilimler her karede nasıl değişiyor?"}),
    dhT(3,[dhK("önce",n,dhB),dhK("geldi",m,{tur:"+"}),dhK("gitti",w,{tur:"−"}),dhK("sonra",k)],{...o,q:"Bu filmin başı silinmiş, sonu aynı. Başta tepside pastanın kaçta kaçı vardı?",hint:"Filmi sondan başa izlesen dilimler nasıl değişirdi?"})]},"hik4")};
[1,2,3,4].forEach(g=>{GOREV["dhik"+g]="Filmin silinen karesini tamamla";AD["dhik"+g]=["Dino Hikâyesi","🎞️"]});
// =====================================================================================
// 9) DİNO GÜNLÜĞÜ (dört sınıf): 1. sınıfta numaralı taş yolu (takvim yok), 2–4'te Şubat takvimi. Çocuk günlükte anlatılan günlere ayak izi basar.
//    2: hafta ve her k günde bir; 3: hafta ile gün, iki dinonun aynı gün buluşması; 4: ayın kesri. Tamam'da dino günleri gezer; yanlışta günlük kapanır, izler silinir, hangi günün yanlış olduğu söylenmez.
//    f: {tk: takvim mi, n: kare sayısı, bas: dinonun yeri, cev:[günler], kay:[{r: resim, y: yazı}]}
// =====================================================================================
const DG=mot({geri:"↩ İzleri sil",yan:"Günlük tutmadı. Yeniden say.",oyn:"Dino günlüğü okuyarak yürüyor…",
  kur(f,S){S.g=[]},
  kr(f,d){if(!f.tk){const c=(d-1)%5,s=Math.floor((d-1)/5),k=s%2?4-c:c;return{x:42+k*74,y:36+s*54}}return{x:26+((d-1)%7)*54.6,y:52+Math.floor((d-1)/7)*44}},
  bos:(f,S)=>!S.g.length?(f.tk?"Önce takvimde bir güne dokun.":"Önce bir taşa dokun."):null,
  dogru:(f,S)=>S.g.length===f.cev.length&&f.cev.every(d=>S.g.includes(d)),
  sure:(f,S,ok)=>20+S.g.length*22+(ok?6:46),
  dok(p,f,S){for(let d=1;d<=f.n;d++){const q=this.kr(f,d),w=f.tk?27:36,h=f.tk?22:26;if(Math.abs(p.x-q.x)<=w&&Math.abs(p.y-q.y)<=h){if(d===f.bas)return f.tk?"Burası başlangıç günü.":"Dino bu taşta duruyor.";const j=S.g.indexOf(d);if(j>=0)S.g.splice(j,1);else{if(f.cev.length===1)S.g=[d];else if(S.g.length>=8)return"Çok iz oldu. Birine dokunup sil.";else S.g.push(d);S.gt=S.t}return true}}return false},
  zemin(x,W,H,f){if(!f.tk){x.fillStyle="#7cc6ea";x.fillRect(0,0,W,H);x.strokeStyle="rgba(255,255,255,.5)";x.lineWidth=2;for(let i=0;i<22;i++){const X=(i*71)%W,Y=10+(i*43)%220;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+6,Y-5,X+12,Y);x.stroke()}x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=5;x.setLineDash([3,9]);x.lineCap="round";x.beginPath();for(let d=1;d<=f.n;d++){const q=this.kr(f,d);d>1?x.lineTo(q.x,q.y):x.moveTo(q.x,q.y)}x.stroke();x.setLineDash([]);
        for(let d=1;d<=f.n;d++){const q=this.kr(f,d);x.fillStyle="rgba(20,70,110,.3)";x.beginPath();x.ellipse(q.x+1,q.y+5,31,20,0,0,PI2);x.fill();const g=x.createLinearGradient(0,q.y-20,0,q.y+20);g.addColorStop(0,"#e9dfc9");g.addColorStop(1,"#b7a57f");x.fillStyle=g;x.beginPath();x.ellipse(q.x,q.y,31,20,0,0,PI2);x.fill();x.strokeStyle="#7d6b47";x.lineWidth=2;x.stroke()}}
    else{x.fillStyle="#e8d3a6";x.fillRect(0,0,W,H);x.fillStyle="#fffdf6";x.beginPath();x.roundRect(3,3,374,206,9);x.fill();x.strokeStyle="#b98d4e";x.lineWidth=2.5;x.stroke();x.fillStyle="#d9534f";x.beginPath();x.roundRect(3,3,374,25,9);x.fill();["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"].forEach((g,i)=>yaz(x,g,26+i*54.6,16.5,17.3,"#fff","900"));for(let d=1;d<=28;d++){const q=this.kr(f,d);x.fillStyle=(d-1)%7>4?"#fdeee4":"#f5f1e4";x.beginPath();x.roundRect(Math.max(6,q.x-25.5),q.y-20.5,Math.min(374,q.x+25.5)-Math.max(6,q.x-25.5),41,6);x.fill();x.strokeStyle="#dccfae";x.lineWidth=1.2;x.stroke()}}
    x.fillStyle="#8a5426";x.beginPath();x.roundRect(6,f.tk?216:246,368,f.tk?100:70,10);x.fill();x.fillStyle="#fff7e0";x.beginPath();x.roundRect(11,f.tk?220:250,358,f.tk?90:60,7);x.fill()},
  ciz(x,S,{f,W,ok,z,an,el,a,T}){if(!f.tk){x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=2.6;x.lineCap="round";for(let i=0;i<20;i++){const X=((i*97+T*.55*a)%(W+30))-15,Y=[9,63,117,171,227][i%5]+Math.sin(T/18+i)*2;x.beginPath();x.moveTo(X-9,Y);x.quadraticCurveTo(X-4,Y-6,X,Y);x.quadraticCurveTo(X+4,Y+5,X+9,Y);x.stroke()}}const L=S.g.slice().sort((p,q)=>p-q),sira=f.ters?L.reverse():L,w=f.tk?25:33;
    if(!an&&!ok){const q=this.kr(f,f.bas||1);x.save();x.globalAlpha=.1+.75*(.5+.5*Math.sin(T/9));x.fillStyle="#ffa826";x.beginPath();if(f.tk)x.roundRect(Math.max(6,q.x-25.5),q.y-20.5,Math.min(374,q.x+25.5)-Math.max(6,q.x-25.5),41,6);else x.ellipse(q.x,q.y,31,20,0,0,PI2);x.fill();x.restore()}
    for(let d=1;d<=f.n;d++){const q=this.kr(f,d),s=S.g.includes(d);if(s){const u=clamp((T-S.gt)/8,0,1);x.fillStyle=ok?"rgba(47,191,131,.35)":"rgba(124,92,255,.25)";x.strokeStyle=ok?"#1f7a55":"#7c5cff";x.lineWidth=3;x.beginPath();if(f.tk)x.roundRect(Math.max(6,q.x-25.5),q.y-20.5,Math.min(374,q.x+25.5)-Math.max(6,q.x-25.5),41,6);else x.ellipse(q.x,q.y,31,20,0,0,PI2);x.fill();x.stroke();if(!(ok&&(!f.tk||f.res)&&!f.gel))RT.izCiz(x,q.x+(f.tk?13:15),q.y+1,0,19*(1.3-.3*u),ok?"#1f7a55":"#5b3fd6")}
      const kal=f.son&&f.son.includes(d);if(kal){x.strokeStyle="#e8890c";x.lineWidth=3;x.beginPath();x.roundRect(q.x-24,q.y-19,48,38,6);x.stroke()}yaz(x,d,q.x-(s||d===(f.bas||1)?(f.tk?13:16):0),q.y+1,f.tk&&(s||d===(f.bas||1))?18:20,"#33230c","900")}
    // günlük kaydı
    {const y0=f.tk?220:250,h=f.tk?90:60,n=f.kay.length,g=358/n;if(ok){x.save();x.font="900 18px Nunito, sans-serif";const L=satirlar(x,f.ansTxt,f.res?228:270),X=f.res?198:180;x.restore();if(f.res)spr(x,f.res,48,y0+h/2-Math.abs(Math.sin(z/9))*5*a,44*yum(z/12));L.forEach((s,j)=>yaz(x,s,X,y0+h/2+1+(j-(L.length-1)/2)*23,18,"#1f7a55","900"))}else f.kay.forEach((k,i)=>{const cx=11+(i+.5)*g;if(i){x.strokeStyle="#e0c58c";x.lineWidth=2;x.beginPath();x.moveTo(11+i*g,y0+8);x.lineTo(11+i*g,y0+h-8);x.stroke()}const L2=k.y.split("|"),r=f.tk?26:20;if(k.r&&f.tk){if(k.d)dn(x,k.r,cx,y0+42,34,{golge:false,sag:true,zip:Math.max(0,Math.sin(T/10+i))*8*a});else spr(x,k.r,cx,y0+23+Math.sin(T/11+i*1.4)*4.2*a,32,{rot:Math.sin(T/13+i)*.2*a})}else if(k.r)spr(x,k.r,cx-g/2+24,y0+30+Math.sin(T/15+i)*1.5*a,30,{flip:!!k.f});
        const X=f.tk?cx:k.r?cx+16:cx;L2.forEach((s,j)=>{let fs=18;while(fs>17.3&&yazW(x,s,fs,"900")>g-6)fs-=.2;yaz(x,s,X,(f.tk?y0+56:y0+(L2.length>1?20:30))+j*(f.tk?20:21),fs,"#5a3510","900")})})}
    // dino
    {const D=f.gel?L.concat(f.bas):[f.bas||0].concat(sira),yer=d=>this.kr(f,d||1);let X,Y,sag=true,yu=0;if(an){const m=D.length-1,s=clamp((el-8)/22,0,m),k=Math.min(m-1,Math.floor(s)),u=yum(s-k),p=yer(D[k]),q=yer(D[k+1]);X=ara(p.x,q.x,u)+(f.tk?12:15);Y=ara(p.y,q.y,u)-Math.sin(u*Math.PI)*16;sag=q.x>=p.x;yu=1;if(k>an.son&&s>k){an.son=k;tin(380+k*40)}if(!an.ok&&s>=m){X+=Math.sin(T/3)*3*a}}else{const q=yer(f.bas);X=q.x+(f.tk?12:15);Y=q.y}
      if(X!=null){X=Math.min(X,f.tk?359:353);const zp=i=>ok?Math.abs(Math.sin(z/7+i))*7*a:yu?0:Math.max(0,Math.sin(T/9+i))*8*a,o={sag,golge:false};if(f.dn2)dn(x,f.dn2,X-6,Y+19,19,{...o,zip:zp(1.4)});dn(x,f.dn||"hr_sauropod",X+(f.dn2?7:0),Y+(f.tk?19:14),f.tk?(f.dn2?19:27):35,{...o,zip:zp(0)})}}
    if(ok){f.cev.forEach((d,i)=>{if(i===(f.ters?0:f.cev.length-1)||!f.res)return;const q=this.kr(f,d);spr(x,f.res,q.x+(f.tk?12:15),q.y-Math.abs(Math.sin(z/8+i))*4*a,22,{al:yum(z/12)})});ucus(x,"e_2665",330,f.tk?300:306,z,3,16)}}});
const dgDenet=(f,i,F)=>{if(!f.cev.length||f.cev.some(d=>d<1||d>f.n||d===f.bas))return"gün";if(new Set(f.cev).size!==f.cev.length)return"yineleme";if(f.cev.length>8)return"çok iz";if(i&&F.some((g,j)=>j<i&&g.cev.join()===f.cev.join()))return"aynı cevap";return null};
const GUNAD=["Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi","Pazar"],dgG=d=>d+"\u00A0Şubat\u00A0"+GUNAD[(d-1)%7];
const dgT=(no,cev,kay,q,hint,ans,o)=>FT("",no,Object.assign({tk:1,n:28,cev,kay,q,hint,ansTxt:ans,t:"Takvimde gün ve hafta",a:"gun-"+cev.join(".")+"-"+(o&&o.bas||0),okSoz:["Günlüğün ilk sayfası tamam!","İkinci sayfa da doldu!","Günler tam tuttu!","Günlük bitti, aferin!"][no],soz:cev.length>1?"Günlere dokun, iz bas.":"Takvimde bir güne dokun."},o));
const dgU=(u,ad)=>r=>{for(let d=0;d<5000;d++){const F=u(r);if(F&&F.every((f,i)=>!dgDenet(f,i,F)))return F}throw new Error(ad+" yok")};
OYUN.dgun1={sinif:1,spec:()=>Object.assign({},DG),denet:(f,i,F)=>dgDenet(f,i,F)||(f.n>20||f.tk?"sınıf sınırı":null),uret:dgU(r=>{const b=ri(r,3,7),a=ri(r,4,7),c=b+a,m=ri(r,11,17),g=ri(r,4,7),e=m-g,h=ri(r,13,20),L=[8,6,4,2].map(q=>h-q),b4=ri(r,9,16),g2=ri(r,5,7),i1=ri(r,3,4),w=b4-g2+i1;if(new Set([b,m,h,b4]).size<4||new Set([c,e,w]).size<3||m===c||g===a||b4-g2<1)return null;const o={tk:0,n:20,soz:"Bir taşa dokun, iz bas.",t:"İleri ve geri sayma"};
  return[dgT(0,[c],[{r:"hr_sauropod",f:1,y:a+" taş ileri"}],"Dino taş yolunda. Günlükte yazdığı kadar ilerlesin, varacağı taşa iz bas.","Dinonun durduğu taşı sayma. Bir sonraki taşa bir de.",b+" taşından "+a+" ileri: "+c,{...o,bas:b}),
    dgT(1,[e],[{r:"hr_sauropod",f:1,y:g+" taş ilerledi,|buraya geldi"}],"Yeni gün! Dino ilerleyip bu taşa geldi. Yürümeye hangi taştan başlamıştı?","Dino buraya gelmeden önce daha geride miydi, ileride miydi?",e+" taşından "+g+" ileri: "+m,{...o,bas:m,gel:1}),
    dgT(2,L,[{r:"hr_sauropod",f:1,y:"ikişer zıpladı,|buraya geldi"}],"Dino ikişer zıplayarak buraya geldi. Buradan önce konduğu dört taşa iz bas.","Her zıplayışta dino bir taşın üstünden atlar. Geriye doğru düşün.",L.join(", ")+", "+h,{...o,bas:h,gel:1,soz:"Konduğu dört taşa iz bas.",okSoz:"Zıplayışlar tam tuttu!"}),
    dgT(3,[w],[{r:"hr_sauropod",y:"önce|"+g2+" geri"},{r:"hr_sauropod",f:1,y:"sonra|"+i1+" ileri"}],"Son sayfada iki yürüyüş var. İkisini sırayla yap, durduğu taşı bul.","İki yürüyüşün yönü aynı mı? Günlüğe yeniden bak.",b4+" taşından "+g2+" geri, "+i1+" ileri: "+w,{...o,bas:b4})]},"gün1")};
OYUN.dgun2={sinif:2,spec:()=>Object.assign({},DG),denet:dgDenet,uret:dgU(r=>{const b=ri(r,2,6),c=b+14,h=ri(r,1,2),e=c-7,k=ri(r,3,5),b3=ri(r,1,4),L=[1,2,3,4].map(q=>b3+q*k),g=ri(r,2,5),b4=ri(r,3,9),w=b4+7+g;if(L[3]>28||w===c||w===e||b3===e)return null;
  return[dgT(0,[c],[{r:"hr_seedling",y:b+" Şubat|tohum ekti"},{r:"hr_tear_off_calendar",y:"2 hafta|sonra"},{r:"hr_blossom",y:"çiçek|açtı"}],"Dino tohum ekti, 2 hafta sonra çiçek açtı. Çiçeğin açtığı güne iz bas.","Bir hafta kaç gün? Takvimde bir hafta sonrası nerede durur?","2 hafta 14 gün: "+dgG(c),{bas:b,res:"hr_blossom"}),
    dgT(1,[e],[{r:"hr_bucket",y:"1 hafta|önce"},{r:"hr_blossom",y:c+" Şubat|çiçek"}],"Dino çiçeği açmadan 1 hafta önce sulamıştı. Hangi gün suladı?","Sulama çiçekten önce mi, sonra mı? Takvimde ona göre git.","1 hafta önce: "+dgG(e),{bas:c,ters:1,res:"hr_bucket"}),
    dgT(2,L,[{r:"hr_water_wave",y:b3+" Şubat|ilk yüzüş"},{r:"hr_tear_off_calendar",y:"her "+k+"|günde bir"},{r:"hr_sauropod",d:1,y:"4 kez|daha"}],"Dino her "+k+" günde bir yüzüyor. Sonraki dört yüzüşünün günlerine iz bas.","İlk yüzüş gününü sayma. Saymaya ertesi günden başla.",[b3].concat(L).join(", ")+" Şubat",{bas:b3,res:"hr_water_wave"}),
    dgT(3,[w],[{r:"hr_nest_with_eggs",y:b4+" Şubat|yumurta"},{r:"hr_tear_off_calendar",y:"1 hafta|"+g+" gün"},{r:"hr_sauropod",d:1,y:"yavru|çıktı"}],"Yumurtadan 1 hafta "+g+" gün sonra yavru çıktı. Hangi gün çıktı?","Bir hafta kaç gün eder? Üstüne birkaç gün daha var.","7 + "+g+" gün sonra: "+dgG(w),{bas:b4,res:"hr_sauropod"})]},"gün2")};
OYUN.dgun3={sinif:3,spec:()=>Object.assign({},DG),denet:dgDenet,uret:dgU(r=>{const b=ri(r,1,5),g=ri(r,2,5),c=b+14+g,k=ri(r,3,6),b2=ri(r,1,3),L=[1,2,3,4].map(q=>b2+q*k),[p,q]=sec(r,[[2,3],[3,4],[2,5],[4,6]]),O=[],b3=1;for(let d=2;d<=28;d++)if((d-1)%p===0&&(d-1)%q===0)O.push(d);const s=ri(r,15,19),d4=ri(r,24,28),w=d4-s;if(L[3]>28||w<1||w===b||O.length>6)return null;const DD=n=>n+" günde|bir";
  return[dgT(0,[c],[{r:"hr_backpack",y:b+" Şubat|yola çıktı"},{r:"hr_tear_off_calendar",y:"2 hafta|"+g+" gün"},{r:"hr_house",y:"eve|döndü"}],"Dino yolculuğa çıktı, 2 hafta "+g+" gün sonra döndü. Döndüğü güne iz bas.","İki hafta kaç gün? Takvimde haftalar alt alta duruyor.","14 + "+g+" gün sonra: "+dgG(c),{bas:b,res:"hr_house"}),
    dgT(1,L,[{r:"hr_water_wave",y:b2+" Şubat|ilk yüzüş"},{r:"hr_tear_off_calendar",y:"her "+k+"|günde bir"},{r:"dino_b",d:1,y:"4 kez|daha"}],"Mavi dino her "+k+" günde bir yüzüyor. Sonraki dört yüzüşünün günlerine iz bas.","İlk günü sayma. Her yüzüş bir öncekinden "+k+" gün sonra.",[b2].concat(L).join(", ")+" Şubat",{bas:b2,dn:"dino_b",res:"hr_water_wave"}),
    dgT(2,O,[{r:"dino_b",d:1,y:"mavi, "+p+"|günde bir"},{r:"dino_r",d:1,y:"kırmızı, "+q+"|günde bir"},{r:"hr_water_wave",y:"1 Şubat|birlikte"}],"İki dino 1 Şubat'ta birlikte yüzdü. Şubat'ta yine birlikte yüzecekleri bütün günlere iz bas.","Mavi dinonun yüzdüğü günleri bul. Kırmızı hangilerinde onunla?","Birlikte: 1, "+O.join(", ")+" Şubat",{bas:b3,dn:"dino_r",dn2:"dino_b",res:"hr_water_wave",soz:"Ortak günlerin hepsine iz bas."}),
    dgT(3,[w],[{r:"hr_backpack",y:"yola çıktığı|gün?"},{r:"hr_tear_off_calendar",y:s+" gün|sürdü"},{r:"hr_house",y:d4+" Şubat|döndü"}],"Dino "+d4+" Şubat'ta döndü. Yolculuk "+s+" gün sürmüştü. Yola çıktığı günü bul.","Yola çıkış dönüşten önce. "+s+" günde kaç hafta var?",d4+" − "+s+" = "+w+", yani "+dgG(w),{bas:d4,ters:1,res:"hr_backpack"})]},"gün3")};
OYUN.dgun4={sinif:4,spec:()=>Object.assign({},DG),denet:dgDenet,uret:dgU(r=>{const [p1,d1]=sec(r,[[1,4],[2,7],[1,2]]),[p2,d2]=sec(r,[[3,7],[3,4],[5,7],[9,14]]),a=28*p1/d1,b=28*p2/d2,[p3,d3]=sec(r,[[1,2],[1,3],[2,3],[1,4]]),kal=28-b,c=b+kal*p3/d3,[p4,p5]=sec(r,[[2,3],[1,4],[3,2],[4,1]]),e=4*(p4+p5)+1;if(!Number.isInteger(c)||c===b||new Set([a,b,c,e]).size<4||p1/d1===p2/d2)return null;const T={t:"Bir çokluğun kesri",bas:0};
  return[dgT(0,[a],[{r:"hr_tear_off_calendar",y:"Şubat|28 gün"},{r:"hr_tent",y:"ayın "+p1+"/"+d1+"|kadarı"},{r:"hr_sauropod",d:1,y:"son kamp|günü?"}],"Dino 1 Şubat'ta kampa başladı, ayın "+p1+"/"+d1+" kadarında kaldı. Kampın son gününe iz bas.","Paydaya bak: 28 gün kaç eş parçaya ayrılıyor? 1 Şubat ilk gün.","28 günün "+p1+"/"+d1+" kadarı "+a+" gün: "+dgG(a),{...T,res:"hr_tent"}),
    dgT(1,[b],[{r:"hr_tear_off_calendar",y:"Şubat|28 gün"},{r:"hr_water_wave",y:"ayın "+p2+"/"+d2+"|kadarı"},{r:"dino_r",d:1,y:"son yüzme|günü?"}],"Kırmızı dino 1 Şubat'tan başlayıp ayın "+p2+"/"+d2+" kadarında her gün yüzdü. Son yüzdüğü gün?","Ayın 1/"+d2+" kadarı kaç gün? Pay kaç parça olduğunu söyler.","28 günün "+p2+"/"+d2+" kadarı "+b+" gün: "+dgG(b),{...T,dn:"dino_r",res:"hr_water_wave"}),
    dgT(2,[c],[{r:"hr_water_wave",y:b+" Şubat'ta|bitti"},{r:"hr_tear_off_calendar",y:"kalanın "+p3+"/"+d3+"|kadarı"},{r:"hr_books",y:"son okuma|günü?"}],"Kırmızı dino yüzmeyi bitirince ayın kalan günlerinin "+p3+"/"+d3+" kadarında kitap okudu. Son okuduğu gün?",b+" Şubat'tan sonra kaç gün kaldı? Kesir yalnız o günler için.",kal+" günün "+p3+"/"+d3+" kadarı "+kal*p3/d3+" gün: "+dgG(c),{t:T.t,bas:b,dn:"dino_r",res:"hr_books"}),
    dgT(3,[e],[{r:"hr_tent",y:"ayın "+p4+"/7|kadarı kamp"},{r:"hr_backpack",y:"ayın "+p5+"/7|kadarı gezi"},{r:"hr_house",y:"evdeki|ilk gün?"}],"Dino 1 Şubat'tan başlayıp önce kamp, hemen ardından gezi yaptı. Eve döndüğü ilk güne iz bas.","Kamp ve gezi birlikte ayın kaçta kaçı? Dino ertesi gün evde.","28 günün "+(p4+p5)+"/7 kadarı "+(e-1)+" gün, ertesi gün "+dgG(e),{...T,res:"hr_house"})]},"gün4")};
[1,2,3,4].forEach(g=>{GOREV["dgun"+g]=g===1?"Taşları say, dinonun durduğu yeri bul":"Takvimde günleri bul, iz bas";AD["dgun"+g]=["Dino Günlüğü",g===1?"👣":"📅"]});
// =====================================================================================
// SON) KAYIT: turlar yalnız oyun açılırken (startPlay sürerken) verilir; gün sırası hesabına girmez.
// Final (5. tur) alttaki katmandan geldiği gibi kalır ve ESKİ motorla çizilir: melez motor tur tur doğru sahneyi açar.
// =====================================================================================
const benim=(g,ds,id)=>{const o=OYUN[id];return !!(o&&!Z.kapali[id]&&subatMi(ds)&&+g===o.sinif)};
const ONB={};
function turlar(ds,id){const g=OYUN[id].sinif,key=ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|sa2"));for(let i=0;i<5;i++)r();const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length!==4)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._sa2=id;f.keepOrder=1;f.lvl=["E","E","N","N"][i]});ONB[key]=JSON.stringify(F)}
  return JSON.parse(ONB[key])}
Z.turlar=turlar;Z.OYUN=OYUN;
let AC=0; // >0: startPlay sürüyor
{const _sp=startPlay;startPlay=function(){AC++;try{return _sp.apply(this,arguments)}finally{AC--}}}
{const _d2=dailyFacts2;dailyFacts2=function(g,ds,id){const F=_d2.apply(this,arguments);if(!AC||!benim(g,ds,id)||!Array.isArray(F)||F.length<5)return F;
  try{const B=turlar(String(ds),id),Y=F.slice();for(let i=0;i<4;i++)Y[i]=B[i];return Y}catch(e){zbErr("tur "+id,e);Z.kapali[id]=1;return F}}}
if(typeof setFor==="function"){const _sf=setFor;setFor=function(m,g){const L=_sf.apply(this,arguments);try{if(+m===2&&Array.isArray(L))L.forEach(x=>{const o=x&&OYUN[x.id];if(o&&o.sinif===+g&&!Z.kapali[x.id]){if(GOREV[x.id])x.task=GOREV[x.id];if(AD[x.id]){x.name=AD[x.id][0];x.ico=AD[x.id][1]}}})}catch(e){}return L}}
Object.keys(OYUN).forEach(id=>{const eski=ENGINES[id];if(typeof eski!=="function")return;
  ENGINES[id]=function(area){
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._sa2===id)}catch(e){}
    if(!bizim)return eski.apply(this,arguments);
    const ctx=this;let acik=null,sil=null,tur=null; // acik: "yeni" | "eski"
    const kapat=()=>{if(sil)try{sil()}catch(e){zbErr("kapat "+id,e)}sil=null;acik=null;area.innerHTML=""};
    const ac=k=>{if(acik===k)return;kapat();if(k==="yeni"){const sp=guvenli(OYUN[id].spec(),id);sil=sbEngine(sp)(area)}else sil=eski.call(ctx,area);acik=k;tur=game.round};
    const melez=f=>{const k=f&&f._sa2===id&&!Z.kapali[id]?"yeni":"eski";
      try{ac(k)}catch(e){if(k!=="yeni")throw e;zbErr("motor "+id,e);Z.kapali[id]=1;
        try{const F=dailyFacts2(store.grade,game.date,id);game.facts=F;f=F[game.i]}catch(_){}ac("eski")}
      const h=!!(tur&&tur._hold);game.round=melez;melez._hold=h;return tur&&tur(f)};
    game.round=melez;return kapat}});
}catch(e){zbErr("katman",e)}
})();
