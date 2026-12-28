/* =====================================================================================
   SAYIGO · ŞUBAT YAZAR A KATMANI · tarama_sa1.js (26 Aralık 2026)
   Şubat 2027, tema dinozor. Her aile TEK motor, dört sınıf. Plan: SUBAT_PLAN2.md. Teslim: SUBAT_TESLIM.md.
   Kurallar: tek IIFE, tek global (window.sa1Oyun), hata olursa eski oyun aynen açılır; sa1Oyun.kapali[id]=1 eski oyunu açar.
   Gün sırasına dokunulmaz: yeni turlar yalnız startPlay sürerken dailyFacts2'nin sonucuna yazılır (ilk 4 tur). 5. tur (final) aynen kalır.
   Bu dosya subatA/parca/*.js parçalarından subatA/yap.py ile birleştirilir.
   ===================================================================================== */
;(function(){
"use strict";
if(window.sa1Oyun)return; /* dikkat: script kimliği sak1; global adla aynı olmamalı */
const Z=window.sa1Oyun={surum:"26.12-1",hata:[],kapali:{}};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("sa1 "+yer,e)}catch(_){}};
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
const BOYA={kirmizi:{h:2},turuncu:{h:26},sari:{h:50,lm:.74,la:.2},yesil:{h:128},turkuaz:{h:181},mavi:{h:216},mor:{h:272},pembe:{h:318,lm:.72,la:.25},gri:{h:0,gri:1},tas:{h:36,sk:.42,lm:.62,la:.3},tasm:{h:214,sk:.95,lm:.66,la:.26}};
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
function balon(x,bx,cy,t,maxW,yon,fs){if(!t)return;fs=Math.max(17.2,fs||0);/* 15,5: sayfanın en küçük punto yaması (17,2) yazıyı sıkıştırmadan büyütür */x.save();x.font="800 "+fs+"px Nunito, sans-serif";const L=satirlar(x,t,maxW-22).slice(0,3);const bw=Math.min(maxW,Math.max.apply(null,L.map(s=>x.measureText(s).width))+22),lh=Math.max(fs,17)+1,bh=L.length*lh+10;const X=yon==="sag"?bx-bw:bx,y0=cy-bh/2;
  x.fillStyle="#fff";x.strokeStyle="#d8cff5";x.lineWidth=1.5;x.beginPath();x.roundRect(X,y0,bw,bh,12);x.fill();x.stroke();
  x.beginPath();if(yon==="sag"){x.moveTo(X+bw-1,cy-6);x.lineTo(X+bw+9,cy+3);x.lineTo(X+bw-1,cy+5)}else{x.moveTo(X+1,cy-6);x.lineTo(X-9,cy+3);x.lineTo(X+1,cy+5)}x.closePath();x.fillStyle="#fff";x.fill();
  x.fillStyle="#2b2a33";x.textAlign="center";x.textBaseline="middle";L.forEach((s,i)=>x.fillText(s,X+bw/2,y0+5+lh/2+i*lh+1));x.restore()}
function kum(x,W,y,h){x.save();const g=x.createLinearGradient(0,y,0,y+h);g.addColorStop(0,"#f1dca8");g.addColorStop(1,"#d9b97a");x.fillStyle=g;x.fillRect(0,y,W,h);
  x.fillStyle="#f6e6bd";x.beginPath();x.moveTo(0,y+6);for(let px=0;px<=W;px+=48)x.quadraticCurveTo(px+24,y-2,px+48,y+6);x.lineTo(W,y);x.lineTo(0,y);x.closePath();x.fill();
  x.fillStyle="rgba(150,110,60,.28)";[[.62,.74,4],[.7,.84,3],[.86,.6,3.5],[.34,.88,3],[.93,.88,2.5]].forEach(q=>{x.beginPath();x.ellipse(q[0]*W,y+q[1]*h,q[2]*1.6,q[2],0,0,PI2);x.fill()});x.restore()}
// alt şerit: kum + Okti + balon. o: {h, soz, mood, hop, ow, ox}
const YER={ahsap:["#c08e58","#93622f","#e0b47c"],tas:["#b9b3a6","#8d8678","#d8d3c8"],cimen:["#9ccb63","#6fa544","#bfe08a"],magara:["#8a7f78","#5f5650","#aba098"],kaya:["#b98a55","#8f6334","#d9b07c"]};
function serit(x,W,H,o){const h=o.h||54,y=H-h;if(o.yer){const c=YER[o.yer],g=x.createLinearGradient(0,y,0,H);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);x.fillStyle=g;x.fillRect(0,y,W,h);x.fillStyle=c[2];x.fillRect(0,y,W,3.5)}else kum(x,W,y,h);const w=o.ow||54,cx=o.ox||38,gy=H-9;oktiCiz(x,cx,gy,w,{mood:o.mood,hop:o.hop});if(o.soz)balon(x,cx+w*.5+12,y+h*.52,o.soz,W-(cx+w*.5+12)-10)}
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
// Yanlıştan sonra sahne kapanır: kilit açılınca fn(true) (soru yenilenir). 5. yanlıştan sonra sayfa cevabı söyler ve kilit KURMAZ:
// 170 kare sonra ya da ilk dokunuşta fn(false) çalışır (aynı soru, temiz sahne); oyun hiç kilitlenmez.
// Sayfa cevabı söyledikten sonra (5. yanlış ve sonrası) soru hiç değişmez: yazan cevap ekrandaki soruya ait kalır.
const cevapYazdi=()=>{try{return !!(game&&game.tries>=5)}catch(e){return false}};
const kapanis=(S,fn)=>{if(S.locked||!S.an||!S.an.bitti){S._kl=0;S._kb=0;return}if(kilitli()){S._kl=1;S._kb=0;return}if(S._kl){S._kl=0;fn(!cevapYazdi());return}S._kb=S._kb||S.t;if(S.t-S._kb>170){S._kb=0;fn(false)}};
const kilitVardi=S=>{const v=!!S._kl&&!cevapYazdi();S._kl=0;S._kb=0;return v};
const gorev=(id,t,ico)=>{try{if(G[id]){G[id].task=t;if(ico)G[id].ico=ico}}catch(e){}};
// üst üste kesir (4. sınıf): pay, çizgi, payda. o: {col, kon}
function kesirYaz(x,p,q,cx,cy,fs,col,kon){x.save();const w=Math.max(yazW(x,p,fs,"900"),yazW(x,q,fs,"900"))+5;x.lineCap="round";if(kon){yazK(x,p,cx,cy-fs*.6,fs,col,kon,5);yazK(x,q,cx,cy+fs*.66,fs,col,kon,5);x.strokeStyle=kon;x.lineWidth=7;x.beginPath();x.moveTo(cx-w/2,cy);x.lineTo(cx+w/2,cy);x.stroke()}else{yaz(x,p,cx,cy-fs*.6,fs,col,"900");yaz(x,q,cx,cy+fs*.66,fs,col,"900")}x.strokeStyle=col;x.lineWidth=2.6;x.beginPath();x.moveTo(cx-w/2,cy);x.lineTo(cx+w/2,cy);x.stroke();if(kon){yaz(x,p,cx,cy-fs*.6,fs,col,"900");yaz(x,q,cx,cy+fs*.66,fs,col,"900")}x.restore();return w}
// ---- aile üreteci ve yenileme: kur(r,id,k,once) k. turu verir (once: önceki turun verisi). Yanlıştan sonra aynı tur başka sayılarla kurulur, sonraki turlar ona bağlanır.
function aileDevam(kur,r,id,k,once){const F=[];for(;k<4;k++){let f=null;for(let d=0;d<30&&!f;d++)f=kur(r,id,k,once);if(!f)return null;F.push(f);once=f}return F}
const aileUret=(kur,id)=>r=>{for(let d=0;d<600;d++){const F=aileDevam(kur,r,id,0,null);if(F&&new Set(F.map(f=>f.ansTxt)).size===4)return F}throw new Error(id+" kurulamadı")};
function aileYenile(kur,f,id){const r=Math.random,k=f.no,G_=game&&game.facts,on=k&&G_?G_[k-1]:null,t0=performance.now();for(let d=0;d<800&&performance.now()-t0<140;d++){const y=kur(r,id,k,on);if(!y||y.ansTxt===f.ansTxt||y.anh&&y.anh===f.anh)continue;const F=k<3?aileDevam(kur,r,id,k+1,y):[];if(!F)continue;Object.assign(f,y);if(G_){if(G_[k]&&G_[k]!==f&&G_[k]._sa1===f._sa1)Object.assign(G_[k],kopya(y));F.forEach((q,i)=>{const g=G_[k+1+i];if(g&&g._sa1===f._sa1)Object.assign(g,q)})}return true}return false}
// =====================================================================================
// 0b) ŞUBAT SAHNESİ: gök, tepe, yer şeridi, dino, uzayan boyun, yumurta, yuva, gölge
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
const kilitAc=S=>{if(kilitli()){S._kl=1;return false}if(S._kl){S._kl=0;return true}return false};
// ---- 1. sınıf katmanından: gölge resim, ayak izi, ağzı açılan T-Rex
function siluCiz(x,k,cx,gy,h,col,sag){const c=silu(k,col),b=vbb(k);if(!c||!b)return;const sc=h/(b.h*c.height);x.save();x.translate(cx,gy);if(sag)x.scale(-1,1);x.drawImage(c,-(b.x+b.w/2)*c.width*sc,-(b.y+b.h)*c.height*sc,c.width*sc,c.height*sc);x.restore()}
function izYolu(x){x.beginPath();x.ellipse(0,5,6.4,6.6,0,0,PI2);[[-7.2,-4,-.5],[0,-7.5,0],[7.2,-4,.5]].forEach(q=>{x.moveTo(q[0]+3.4,q[1]);x.ellipse(q[0],q[1],3.5,7,q[2],0,PI2)})}
function iz(x,cx,cy,s,aci,o){x.save();x.translate(cx,cy);x.rotate(aci+Math.PI/2);x.scale(s/26,s/26);if(o.al!=null)x.globalAlpha*=o.al;izYolu(x);if(o.hale){x.strokeStyle=o.hale;x.lineWidth=4.5;x.lineJoin="round";x.stroke()}x.fillStyle=o.dol;x.fill();x.restore()}
function trex(x,cx,gy,h,ac,o){o=o||{};const im=IM("hr_t_rex"),b=vbb("hr_t_rex");if(!im||!b)return;const k=im.naturalWidth/256,sc=h/(b.h*256),ox=(b.x+b.w/2)*256,oy=(b.y+b.h/2)*256,w=b.w*256*sc;if(o.golge!==false)golge(x,cx,gy,w);
  try{if(window._OR&&!window._ORx)window._OR.push(["hr_t_rex",Math.round(h)])}catch(e){}
  x.save();x.translate(cx,gy-h/2-(o.zip||0));if(o.sag)x.scale(-1,1);x.rotate((o.sag?-1:1)*(o.rot||0)+(o.yur!=null?Math.sin(o.yur)*.05:0));x.scale(sc,sc);x.translate(-ox,-oy);
  const im2=ac>.35&&IM("hr_t_rex_acik");x.drawImage(im2||im,0,0,256,256);
  x.restore()}
// =====================================================================================
// 1) AÇILIŞ HIZI (yöntem: tarama_zb5.js "hiz" bölümü; Şubat'a uyarlandı)
// Neden: sade-final'deki iki sarmalayıcı bir açılışta aynı oyunun üretecini 338 kez çalıştırıyor (cümle çeşitleme 25 gün × final adayı 13).
// Ocak'tan farkı: Şubat'ta final (5. tur) başka günün turundan seçiliyor, yani yoklamaların sonucu KULLANILIYOR. Bu yüzden yoklamalar
// topluca kesilmez: her oyun ve gün için sonucu gerçekten belirleyen günler KAYNAK tablosunda yazılıdır (t_kaynak.py ile bulundu,
// t_hiz.py ile düzeltmesiz sonuçla karşılaştırıldı). O günler ve günün kendisi bir kez üretilir, önbellekten kopyalanır; öbür yoklamalar boş döner.
// Tabloda olmayan durumda (başka yıl) yalnız önbellek çalışır: 338 üretim yerine en çok 28.
// =====================================================================================
const subatMi=ds=>String(ds||"").slice(5,7)==="02";
const HZ=Z.hiz={kapali:false,gun:undefined,say:{uret:0,onb:0,bos:0},KAYNAK:/*KAYNAK*/{"tsub1kres":[null, null, null, null, null, null, null, [], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],"otab2":[null, null, null, null, [], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],"otab3":[null, null, null, null, [], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],"otab4":[null, null, null, null, null, null, null, [13], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],"kimd1":[null, null, null, null, null, null, null, null, [], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],"kimd2":[null, null, null, null, null, [], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],"kimd3":[null, null, null, null, null, [], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],"kimd4":[null, null, null, null, null, null, null, null, [], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],"tsub1ucg":[null, null, null, null, null, null, [], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],"ucgen2":[null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, [], null, null, null, null, null, null, null],"ucgen3":[null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, [23], null, null, null, null, null, null, null, null, null, null],"ucgen4":[null, null, null, null, null, null, [], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],"tkal1":[[16,17,18],[20,21,22],[20,21,22],[17,18,19],[10,11,12],[9,10],[20,21,22],[13,14,15],[13,14,15],[3,4],[13,14,15],[17,18,19],[5,6,7],[5,6,7],[12,13,14],[12,13],[9,10,11],[26,27,28],[5,6,7],[8,9],[26,27,28],[5,6],[26,27,28],[9,10,11],[16,17,18],[8,9,10],[19,20,21],[16,17]],"trex1":[[10,11,12],[6,7,8],[23,24,25],[9,10,11],[1,2],[16,17,18],[26,27,28],[5,6,7],[20,21],[1,2,3],[20,21,22],[17,18,19],[16,17],[17,18],[23,24,25],[9,10],[9,10,11],[26,27,28],[15,16],[23,24,25],[8,9,10],[1,2,3,4],[5,6,7],[5,6,7],[26,27,28],[16,17,18],[19,20,21],[25,26,27]],"boys1":[[6,7,8],[6,7,8],[6,7,8],[9,10,11],[10,11,12],[10,11,12],[10,11,12],[13,14,15],[13,14,15],[13,14,15],[17,18],[16,18],[17,19],[17,18],[20,21,22],[20,21,22],[20,21,22],[24,25],[26,27,28],[25,26,27],[26,27,28],[26,27,28],[26,27,28],[1,2,3],[2,3,4],[2,3,4],[2,3,4],[5,6,7]],"tsub1graf":[[11],[9],[10],[9],[17],[10],[17],[10],[21],[20],[21],[24],[18],[19],[20],[26],[9],[10],[6],[12],[10],[27],[27],[16],[7],[8],[24],[5]],"tsub1vitr":[[10,11,12],[9,10,11],[13,14,15],[16,17,18],[13,14,15],[16,17,18],[18,21,22],[24,25],[10,11],[26,27],[8,12],[9,10,11],[12,14],[3,4,5,6],[20,21,22],[18,19,20,21],[13,14],[12,13,14],[3,4,5,6],[3,4,7],[4,5],[9,10,11],[4,5,6],[1,2,3],[9,10,11],[8,9,10],[12,13,14],[12,13,14]],"kement1":[[5,6,7],[16,17,18],[4,5,8],[23,24,25],[10,11,12],[17,18],[26,27,28],[12,13,14],[17,18,19],[16,17],[16,17,18],[20,21,22],[23,24,25],[23,24,25],[16,17],[17,18],[26,27,28],[26,27,28],[1,2,3],[5,6,7],[26,27,28],[23,24],[26,27,28],[5,6,7],[16,17,18],[16,17,18],[23,24],[5,6,7]],"trex2":[[6,7,8],[10,11,12],[20,21,22],[9,10,11],[13,14,15],[26,27,28],[26,27,28],[17,18,19],[17,18,19],[2,3,4],[13,14,15],[8,9],[5,6,7],[10,11],[20,21,22],[12,13],[15,16],[26,27,28],[9,10,11],[23,24,25],[26,27,28],[20,21],[16,17],[16,17,18],[2,3,4],[8,9,10],[1,2,3],[6,7]],"boys2":[[6,7,8],[6,7,8],[6,7,8],[9,10,11],[10,11,12],[10,11,12],[10,11,12],[13,14,15],[13,14,15],[13,14,15],[16,17,18],[17,18,19],[17,18,19],[17,18,19],[20,21,22],[20,21,22],[20,21,22],[23,24,25],[23,24,25],[23,24,25],[26,27,28],[26,27,28],[26,27,28],[1,2,3],[2,3,4],[2,3,4],[2,3,4],[5,6,7]],"tkal2":[[13,14,15],[10,11,12],[6,7,8],[10,11],[13,14,15],[17,18],[5,6],[9,10],[17,18,19],[13,14,15],[26,27,28],[10,11],[14,15],[5,6,7],[8,9],[20,21,22],[26,27,28],[26,27,28],[15,16],[23,24,25],[9,10],[26,27,28],[24,25],[1,2,3],[12,13,14],[19,20],[5,6],[9,10,11]],"graf2":[[7,8],[7],[28],[26],[20],[3],[12],[23],[24],[12,19,20],[8],[18,19],[18],[26],[27],[15],[9],[20],[1],[6,7,13],[13],[9],[5],[6],[2],[3],[1,4,5],[5]],"vitr2":[[21],[3,7],[4,18],[5,24],[15],[8,18],[8,14],[9,18],[11],[2,11],[12,16],[13,17,22],[14,17],[19],[16,25],[17,22,26],[15,16],[15,22],[11,20],[25],[3],[23,27],[15,24],[15,17,21],[17],[3,28],[4,28],[17]],"kement2":[[11],[12],[8],[14],[10],[11],[17],[13],[14],[15],[16],[17],[18],[6],[20],[21],[27],[23],[6],[25],[3],[27],[28],[6],[2],[3],[4],[10]]}/*SON*/};
const HZ_ID={}; // kayıt bölümünde yalnız bu katmanın oyunlarıyla dolar: id -> sınıf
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
  if(hzAsil||HZ.kapali||+g!==HZ_ID[id]||!subatMi(ds))return _d2.apply(this,arguments);
  hzAsil={g:+g,ds:String(ds),id,gun:hzKaynak(ds,id)};try{return _d2.apply(this,arguments)}finally{hzAsil=null}}}
// =====================================================================================
// A) T-REX AĞZI AİLESİ (trex1–4): iki miktarı karşılaştırma. Dört sınıf TEK motor (TR).
//    T-Rex kayalıkta kat kat tırmanır. Her katta iki havuz vardır; çocuk balığı çok olan yanı seçer, dört kat birlikte Tamam'la denenir.
//    Yanlışta T-Rex aç kalır, yere iner ve ÇIKTIĞI KATLARIN HEPSİNE yeni balık gelir: tersini seçerek ya da kat kat deneyerek geçilemez.
//    Balıklar işlemin kendisi gibi dizilir: 3 × 4 üç sıra dörderli; 20 ÷ 4 dört eşit sıra, T-Rex birini yer, ötekiler soluk.
//    Yan: {v: değer, t: yazı, r: sıra, c: sıradaki balık, bol: bölme}. Tek kalıp (hep sol, büyük yazılı sayı, işlemli yan, sayıların toplamı) hiçbir turda dört katı birden tutmaz.
// =====================================================================================
const trAd=k=>k.map(q=>q.t).sort().join("|");
const trBuyuk=k=>k[0].v>k[1].v?0:1;
const trS=t=>t.match(/\d+/g).map(Number);
// düşünmeden seçme kuralları: -1 = kararsız (iki yan eş)
const TR_KAL=[k=>0,k=>1,k=>{const u=Math.max(...trS(k[0].t)),w=Math.max(...trS(k[1].t));return u>w?0:u<w?1:-1},k=>{const s=q=>trS(q.t).reduce((a,b)=>a+b,0),u=s(k[0]),w=s(k[1]);return u>w?0:u<w?1:-1},k=>!!k[0].r===!!k[1].r?-1:k[0].r?0:1,k=>!!k[0].r===!!k[1].r?-1:k[0].r?1:0,k=>{const u=trS(k[0].t)[0],w=trS(k[1].t)[0];return u>w?0:u<w?1:-1},k=>{const u=Math.max(...trS(k[0].t)),w=Math.max(...trS(k[1].t));return u<w?0:u>w?1:-1},k=>{const s=q=>trS(q.t).reduce((a,b)=>a+b,0),u=s(k[0]),w=s(k[1]);return u<w?0:u>w?1:-1}];
const trKalip=(K,kal)=>TR_KAL.some((f,j)=>{if(kal&&!kal.includes(j))return false;const V=K.map(f);return V.filter(v=>v>=0).length>1&&V.every((v,i)=>v<0?j===4||j===5:v===trBuyuk(K[i]))});
const TR={W:380,H:376,KY:312,KP:76,
  kat(i){return this.KY-i*this.KP},
  oyuk(i,s){return{x:s?232:8,y:this.kat(i)-64,w:140,h:62}},
  boy(f,yenen){return 39+(f.sira*4+yenen)*1.9},
  buyuk:k=>k[0].v>k[1].v?0:1,
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.sec=f.kat.map(()=>null);S.an=null;S.okT=null;S.acik=0;S.zem=null;S.bas=S.t;S.yeni=null;S.inis=null;
    A.btn("↩ Baştan",()=>{if(S.locked||(S.an&&!S.an.bitti))return;this.kapat(S);S.sec=f.kat.map(()=>null);S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;const b=S.sec.indexOf(null);if(b>=0){soyle(S,(b?(b+1)+". katta":"En altta")+" T-Rex nereye gitsin? Bir "+(f.acik?f.kesir?"tepsiye":"havuza":"kayaya")+" dokun.");return}S.msg=null;S.inis=null;S.yeni=null;S.acik=0;const y=f.kat.findIndex((k,i)=>S.sec[i]!==this.buyuk(k));S.an={t0:S.t,y,bitti:false,isir:-1}},"")},
  // yanlıştan sonra: T-Rex iner, kayalar kapanır, çıktığı bütün katlara yeni balıklar gelir
  kapat(S,yn){if(yn==null)yn=kilitVardi(S);const an=S.an;S.an=null;S.acik=0;if(!an||!an.bitti||an.y<0)return;const f=S.f,y=an.y;S.inis={t0:S.t,y};S.msg=null;if(!yn){S.sec=f.kat.map(()=>null);return}let K=null;
    for(let d=0;d<60;d++){K=f.kat.map((k,i)=>{if(i>y)return k;const L=f.yed[i].filter(q=>trAd(q)!==trAd(k));let q=L[Math.floor(Math.random()*L.length)]||k;if(Math.random()<.5)q=[q[1],q[0]];return q});if(!trKalip(K,f.kal)&&new Set(K.map(trAd)).size===K.length)break}
    f.kat=K;S.sec=f.kat.map(()=>null);S.yeni={y,t:S.t};f.ansTxt=this.yazi(f);try{const g=game.facts[game.i];if(g&&g!==f&&g.a===f.a)g.ansTxt=f.ansTxt}catch(e){}S.msg=null},
  yazi(f){return f.kat.map(k=>{const q=k[trBuyuk(k)];return q.tur==="kesir"?q.t:q.v}).join(", ")+": hep çok olanı yedi"},
  down(p,S){if(S.locked||(S.an&&!S.an.bitti))return;const f=S.f;if(S.an)this.kapat(S);for(let i=0;i<f.kat.length;i++)for(let s=0;s<2;s++)if(hit(p,this.oyuk(i,s),5)){if(S.sec[i]===s)return;S.msg=null;S.sec[i]=s;ses("pop");ipucuKapat();return}
    if(p.y<318)soyle(S,f.sira===3&&!f.kesir&&f.kat.some(k=>k.some(q=>q.bol))?"Daha çok yiyeceği kayaya dokun.":(f.kesir?"Böreği":"Balığı")+" çok olan "+(f.acik?f.kesir?"tepsiye":"havuza":"kayaya")+" dokun.")},
  zemin(x,W,H,f){const g=x.createLinearGradient(0,0,0,322);g.addColorStop(0,["#cdeaf4","#bfe0f0","#aed3ec","#9cc6ea"][f.sira]);g.addColorStop(1,"#f6ecd2");x.fillStyle=g;x.fillRect(0,0,W,322);
    // kayalık: katmanlı duvar ve her katta çıkıntı
    const kaya=(pts,c)=>{x.fillStyle=c;x.beginPath();pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fill()};
    kaya([[0,8],[34,0],[150,4],[158,40],[152,90],[160,150],[153,220],[160,322],[0,322]],"#c79a66");kaya([[380,8],[346,0],[230,4],[222,40],[228,90],[220,150],[227,220],[220,322],[380,322]],"#c79a66");
    x.strokeStyle="rgba(120,80,40,.28)";x.lineWidth=2;[[0,30,152,24],[0,104,156,98],[0,178,156,184],[0,256,156,250],[228,26,380,34],[224,100,380,108],[224,182,380,176],[224,250,380,258]].forEach(q=>{x.beginPath();x.moveTo(q[0],q[1]);x.quadraticCurveTo((q[0]+q[2])/2,(q[1]+q[3])/2+5,q[2],q[3]);x.stroke()});
    for(let i=0;i<f.kat.length;i++){const y=this.kat(i);x.fillStyle="#8f6334";x.beginPath();x.roundRect(4,y,148,10,4);x.roundRect(228,y,148,10,4);x.fill();x.fillStyle="#a97843";x.beginPath();x.roundRect(4,y,148,4,3);x.roundRect(228,y,148,4,3);x.fill();
      // orta basamak
      x.fillStyle="rgba(70,45,15,.25)";x.beginPath();x.ellipse(190,y+12,36,4,0,0,PI2);x.fill();x.fillStyle="#8f6334";x.beginPath();x.roundRect(156,y,68,11,5);x.fill();x.fillStyle="#b98a55";x.beginPath();x.roundRect(156,y,68,4.5,3);x.fill();
      // kayaya oyulmuş havuz: içi su
      for(let s=0;s<2;s++){const b=this.oyuk(i,s),gs=x.createLinearGradient(0,b.y,0,b.y+b.h);(f.kesir?["#fff3d6","#f3d9a8","#c89a5c"]:["#d9f3fb","#a5dcef","#4ba3c9"]).forEach((c,n)=>gs.addColorStop([0,.16,1][n],c));x.fillStyle=gs;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h+2,[20,20,5,5]);x.fill();x.strokeStyle="#7a5430";x.lineWidth=2.5;x.stroke()}}
    if(f.sira===0){x.fillStyle="#8cc05a";x.fillRect(0,this.KY+8,W,14)}},
  // balıklar işlemdeki gibi sıra sıra; T-Rex'e yakın yandan ve alttan başlar
  dizi(k){return{r:k.r||Math.ceil(k.v/5),c:k.c||5}},
  ye(k){return k.tur==="kesir"?k.k:k.v}, // T-Rex kaç parça yer
  // 100'e kadar sayılar: onluk ağlar ve tek balıklar
  onluk(x,b,k,oran,S,s,gir,a){const T=Math.floor(k.v/10),O=k.v%10,top=T+O,git=Math.round(oran*top),X=(q,ax)=>s?b.x+15+q*ax:b.x+b.w-15-q*ax,kay=(1-gir)*(s?1:-1)*170;for(let i=git;i<top;i++){if(i<O){const y=b.y+b.h-8;spr(x,"hr_fish",X(i,13.6)+kay+Math.sin(S.t/15+i*1.7)*1.4*a,y+Math.sin(S.t/11+i*2.3)*1.2*a,14.5,{yon:"w",flip:!s,renk:"turuncu"})}else{const j=i-O,cx=X(j%5,25.5)+kay+Math.sin(S.t/17+j)*1.2*a,cy=b.y+b.h-(O?T>5?25:28:14)-Math.floor(j/5)*(O?19:25)+(O&&j>4?-1:0)+Math.sin(S.t/13+j*2)*1*a;x.save();x.fillStyle="#ffe2b8";x.strokeStyle="#b4571a";x.lineWidth=2;x.beginPath();x.arc(cx,cy,12,0,PI2);x.fill();x.stroke();x.strokeStyle="rgba(180,87,26,.35)";x.lineWidth=1.2;x.beginPath();x.moveTo(cx-10,cy-5);x.lineTo(cx+10,cy-5);x.moveTo(cx-10,cy+6);x.lineTo(cx+10,cy+6);x.stroke();x.restore();yaz(x,"10",cx,cy+1,17.2,"#7a2e05","900")}}},
  // kesir: hep aynı boyda börek tepsisi, n eş dilim, k tanesi dolu
  borek(x,b,k,yen,s,gir){const X=b.x+9+(1-gir)*(s?1:-1)*170,w=b.w-18,Y=b.y+22,h=32,d=w/k.n;x.save();x.fillStyle="#8d949c";x.beginPath();x.roundRect(X-4,Y-4,w+8,h+8,6);x.fill();x.fillStyle="#5d646c";x.fillRect(X,Y,w,h);for(let i=0;i<k.n;i++){const j=s?i:k.n-1-i,q=X+j*d;if(i<k.k&&i<k.k-yen){const g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,"#f6c667");g.addColorStop(1,"#d98d2b");x.fillStyle=g;x.fillRect(q+.8,Y+1,d-1.6,h-2);x.fillStyle="rgba(140,75,15,.45)";for(let m=0;m<3;m++)x.fillRect(q+d*(.2+m*.25),Y+6+m*7,Math.min(5,d*.2),3)}x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=1;x.strokeRect(q,Y,d,h)}x.restore()},
  balikYer(b,k,i,s){const D=this.dizi(k),ax=Math.min(21.5,122/D.c),ay=[0,14.5,14.5,14.5,12,8.3][D.r]||8.3,q=i%D.c,r=Math.floor(i/D.c);return{x:s?b.x+13+q*ax:b.x+b.w-13-q*ax,y:b.y+b.h-7.5-r*ay}},
  balik(x,b,k,yen,fark,S,s,gir,a){if(k.tur==="kesir")return this.borek(x,b,k,yen,s,gir);if(k.tur==="on")return this.onluk(x,b,k,yen/k.v,S,s,gir,a);const D=this.dizi(k),top=k.bol?D.r*D.c:k.v,w=Math.min(D.r>4?13:D.r>3?18:20.5,122/D.c*1.02);for(let i=0;i<top;i++){const pay=!k.bol||i<D.c;if(pay&&i>=k.v-yen)continue;const q=this.balikYer(b,k,i,s),o=pay&&fark!=null&&i>=fark,g=(1-gir)*(s?1:-1)*(150+i*5);if(o)yanki(x,S,()=>{x.fillStyle="#ffd43b";x.beginPath();x.roundRect(q.x-11,q.y-7,22,14,6);x.fill()});spr(x,"hr_fish",q.x+g+Math.sin(S.t/15+i*1.7)*1.6*a,q.y+Math.sin(S.t/11+i*2.3)*1.5*a,w,{yon:"w",flip:!s,renk:k.p&&i>=k.p?"mavi":"turuncu",al:pay?1:.28,rot:Math.sin(S.t/9+i*1.9)*.13*a})}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,a=azHareket()?.4:1,K=f.kat.length;kapanis(S,y=>this.kapat(S,y));
    zeminOnb(S,"zem",x,W,H,y=>this.zemin(y,W,H,f));
    // T-Rex'in yeri: kaçıncı katta, hangi evrede
    const an=S.an,D=92;let L=0,u=0,yen=0,tx=190,ty=this.kat(0),sag=S.sec[0]!==0,rot=0,zip=0,bitenKat=0,h=this.boy(f,0);
    if(an){const e=S.t-an.t0,son=an.y<0?K*D-16:an.y*D+62;const ee=Math.min(e,son);L=Math.min(K-1,Math.floor(ee/D));u=ee-L*D;const s=S.sec[L],v=this.ye(f.kat[L][s]),hx=s?218:162,yanlis=an.y===L;sag=s===1;bitenKat=L;S.acik=Math.max(S.acik,L+(u>2?1:0));ty=this.kat(L);
      const git=yum((u-18)/14),don=yanlis?yum((u-44)/14):yum((u-64)/10),yu=yanlis?0:yum((u-76)/16);tx=190+(hx-190)*git*(1-don);
      if(!yanlis){yen=Math.round(clamp((u-34)/28,0,1)*v);if(u>34&&u<62){rot=(sag?1:-1)*(.06+Math.abs(Math.sin(u/3.2))*.08);if(yen>an.isir+2||u>60&&an.isir!==99){an.isir=u>60?99:yen;try{beep(180+(yen%4)*40,.05,"square",.03)}catch(_){}}}if(u<30)an.isir=-1}
      else if(u>32)rot=Math.sin(u/3)*.12*(1-don); // yanlışta eşiğe döner: havuzdaki balıklar sayılabilsin
      h=this.boy(f,L+(yanlis?0:clamp((u-34)/28,0,1)));if(yu>0&&L<K-1){ty=this.kat(L)+(this.kat(L+1)-this.kat(L))*yu;zip=Math.sin(yu*Math.PI)*12;sag=S.sec[L+1]===1}
      if(!an.bitti&&e>=son){an.bitti=true;if(an.y<0){S.okT=S.t;A.done()}else{const k=f.kat[an.y],az=Math.min(k[0].v,k[1].v),cok=Math.max(k[0].v,k[1].v);soyle(S,k.some(q=>q.bol)?"T-Rex doymadı, öbür yanda daha çok yiyecekti!":"T-Rex doymadı, öbür yanda daha çok "+(f.kesir?"börek":"balık")+" varmış!");A.fail()}}}
    else if(S.inis){const w=(S.t-S.inis.t0)/26;if(w>=1)S.inis=null;else ty=ara(this.kat(S.inis.y),this.kat(0),yum(w))}
    const ok=S.locked&&S.okT!=null;
    if(ok){h=ara(h,Math.min(h*1.08,71),yum((S.t-S.okT)/30));zip=Math.abs(Math.sin((S.t-S.okT)/9))*3.5*a}
    else if(!an&&!S.inis){zip=Math.abs(Math.sin(S.t/9))*5*a;tx+=Math.sin(S.t/38)*7*a;if(S.sec[0]==null)sag=Math.cos(S.t/38)>0}
    // havuzlar ve kayalar
    f.kat.map((k,i)=>[k,i]).reverse().forEach(([k,i])=>{const gelen=S.yeni&&i<=S.yeni.y?yum((S.t-S.yeni.t-i*6)/32):1,acil=an&&i===L?yum(u/16):i<S.acik?1:f.acik?1:0;[0,1].forEach(s=>{const b=this.oyuk(i,s),sec=S.sec[i]===s,yendi=an&&sec&&(i<L||ok?this.ye(k[s]):i===L?yen:0)||0,yanlisKat=an&&an.bitti&&!ok&&i===an.y;
        x.save();x.beginPath();x.roundRect(b.x,b.y,b.w,b.h+2,[20,20,5,5]);x.clip();if(acil>0)this.balik(x,b,k[s],yendi,yanlisKat&&!k[s].tur&&k[s].v>k[1-s].v?k[1-s].v:null,S,s,f.acik?gelen:1,a);
        if(acil<1){const dx=(s?1:-1)*(acil+1-gelen)*150;spr(x,"hr_rock",b.x+b.w/2+dx,b.y+b.h/2+2,64,{yon:"h",sx:2.05,rot:(s?1:-1)*(acil+1-gelen)*.25})}x.restore();
        const yx=b.x+b.w/2,yy=b.y+b.h/2;if(acil<.5&&gelen>.6)k[s].tur==="kesir"&&k[s].n>1?kesirYaz(x,k[s].k,k[s].n,yx,yy+2,23,"#2b2118","#fff"):yazK(x,k[s].t,yx,yy+4,k[s].t.length>2?25:32,"#2b2118","#fff",6);
        if(sec){x.save();x.strokeStyle="#ff7a1a";x.lineWidth=4;x.beginPath();x.roundRect(b.x-1,b.y-1,b.w+2,b.h+4,[21,21,6,6]);x.stroke();x.restore()}
        if(acil>=.5){const T=k[s].t+(/[+×÷]/.test(k[s].t)&&an?" = "+k[s].v:""),g=yazW(x,T,17.2)/2+9,cok=yanlisKat&&k[s].v>k[1-s].v;hap(x,T,s?b.x+b.w-g+4:b.x+g-4,k[s].tur==="on"&&k[s].v>60&&k[s].v%10?b.y-3:b.y+4,17.2,cok?"#c96f00":"#fff7e0",cok?"#fff":"#3b2a14")}});
      // ortadaki yön oku (T-Rex o katta değilse)
      if(!(i===L&&!ok)&&!(ok&&i===K-1)&&!(S.inis&&Math.abs(ty-this.kat(i))<50)){const y=this.kat(i)-30,s=S.sec[i];if(s==null)yazK(x,"?",190,y+Math.sin(S.t/11+i)*2,24,"#fff","#a06a2c",5);else{x.save();x.translate(190,y);if(!s)x.scale(-1,1);x.fillStyle=an&&i<bitenKat||ok?"#3dbb8a":"#ff7a1a";x.strokeStyle="#fff";x.lineWidth=3;x.lineJoin="round";x.beginPath();x.moveTo(-16,-6);x.lineTo(3,-6);x.lineTo(3,-15);x.lineTo(18,0);x.lineTo(3,15);x.lineTo(3,6);x.lineTo(-16,6);x.closePath();x.stroke();x.fill();x.restore()}}});
    {let ac=0;if(an&&!an.bitti){const cig=an.y!==L&&u>32&&u<62;ac=cig?.25+.75*Math.abs(Math.sin(u/3.2)):u>20&&u<=32?yum((u-20)/12):0}else if(!an&&S.sec[0]!=null)ac=.55+.12*Math.sin(S.t/14);else if(ok)ac=.35+.35*Math.abs(Math.sin((S.t-S.okT)/9));if(ok&&f.sira===3)sprG(x,"hr_triangular_flag",sag?161:220,ty-43*yum((S.t-S.okT)/20),24*yum((S.t-S.okT)/20)+3,{});trex(x,tx,ty+1,h,ac,{sag,rot:sag?rot:-rot,zip,yur:an&&!an.bitti&&!(u>30&&u<64)?S.t/3:!an?S.t/4:null})}
    if(an&&an.bitti&&!ok)yazK(x,"?",an.y===K-1?(S.sec[an.y]?168:212):190,Math.max(16,ty-h-10)+Math.sin(S.t/9)*2,20,"#d9480f","#fff",4);
    if(!an&&!S.inis&&S.sec[0]==null&&!ok&&h<50)yazK(x,"?",190,ty-h-9+Math.sin(S.t/11)*2,20,"#fff","#a06a2c",4);
    if(ok){ // kalpler başın arkasındaki boşlukta, sırtın ve kuyruğun üstünde yükselir: ağzı, yüzü, bayrağı ve etiketleri örtmez
      const t=S.t-S.okT,yn=sag?-1:1;(f.sira<3?[[7,.6,0],[25,.86,.5]]:[[7,.6,0]]).forEach(q=>{const y0=this.kat(K-1)-q[1]*h-11,u=(t/70+q[2])%1;if(y0>8)spr(x,"e_2665",190+yn*q[0]+Math.sin(t/12+q[2]*6),ara(y0,8,u),12.5,{al:Math.min(1,t/8,u*6,(1-u)*3)})})}
    const bos=S.sec.indexOf(null)>=0,yeniSoz=S.yeni&&bos&&S.sec.every(v=>v==null)?f.kesir?"Tepsilere yeni börek geldi. Yeniden seç.":"Havuzlara yeni balıklar geldi. Yeniden seç.":null;
    serit(x,W,H,{h:54,ow:54,yer:f.sira?"kaya":"cimen",soz:sozSec(S,ok,f.bul,an&&!an.bitti?(f.acik?"T-Rex yiyor, büyüyor…":"Kayalar açılıyor, T-Rex yiyor…"):yeniSoz||(bos?f.yon:"Tamam'a bas, T-Rex tırmansın.")),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
// ---- yanlar
const trN=v=>({v,t:String(v)}),trC=(p,q)=>({v:p*q,t:p+" × "+q,r:p,c:q}),trB=(n,d)=>({v:n/d,t:n+" ÷ "+d,r:d,c:n/d,bol:1});
const trTur=(i,kat,yed,o)=>{const f=Object.assign({sira:i,kat,yed,a:"trex-"+i+"-"+kat.map(k=>k.map(q=>q.t).join("/")).join("|"),celebMs:3000},o);f.ansTxt=TR.yazi(f);return f};
// G: dört katın üreteci (r ile [yan, yan] verir), Y: yedek üreteçleri; az–çok: iki yan arasındaki fark
function trKur(r,G,Y,az,cok,kal,en){const uy=k=>{const e=Math.abs(k[0].v-k[1].v);return e>=az&&e<=cok&&!(en&&(k[0].v>en||k[1].v>en))},kr=k=>r()<.5?k:[k[1],k[0]];
  for(let d=0;d<300;d++){const L=G.map(g=>kr(g()));if(!L.every(uy)||L.filter(k=>trBuyuk(k)===0).length!==2||new Set(L.map(trAd)).size<4||trKalip(L,kal))continue;
    const yed=Y.map(g=>{const S=[],gor=new Set(L.map(trAd));for(let n=0;n<400&&S.length<7;n++){const k=g();if(!uy(k)||gor.has(trAd(k)))continue;gor.add(trAd(k));S.push(k)}return S});if(yed.some(S=>S.length<5))continue;return{L,yed}}return null}
// 2. sınıf (2 Şubat): çarpım ≤ 24, bölünen ≤ 20 (MAT.2.2.4). Sembol yok, "çok" sözü var.
OYUN.trex2={sinif:2,uret(r){const C=[],B=[];for(let p=2;p<=5;p++)for(let q=2;q<=5;q++)C.push(trC(p,q));for(let d=2;d<=5;d++)for(let q=2;q<=6;q++)if(d*q<=20&&d*q>=8)B.push(trB(d*q,d));
    const son=t=>{const k=t.L[3];return Math.max(k[0].v,k[1].v)},c=()=>sec(r,C),b=()=>sec(r,B),yakin=(q,m)=>[q,trN(q.v+sec(r,[-3,-2,-1,1,2,3].filter(e=>q.v+e>1&&Math.abs(e)<=m)))];
    for(let d=0;d<3000;d++){const g1=()=>[c(),c()],C1=C.filter(q=>q.r<4),g0=()=>[sec(r,C1),sec(r,C1)],T1=trKur(r,[g0,g0,g0,g0],[g0,g0,g0,g0],2,6);if(!T1)continue;const s1=son(T1);
      const C2=C.filter(q=>q.v!==s1&&Math.abs(q.v-s1)<4),g2=()=>yakin(c(),3);if(!C2.length)continue;const T2=trKur(r,[()=>[trN(s1),sec(r,C2)],g2,g2,g2],[g2,g2,g2,g2],1,3);if(!T2)continue;const s2=son(T2);
      const C3=C.filter(q=>q.v===s2);if(!C3.length)continue;const g3=()=>{for(let i=0;i<60;i++){const k=g1(),[p,q]=k.map(z=>[z.r,z.c].sort());if((p[0]-q[0])*(p[1]-q[1])<0)return k}return g1()}, /* tek bakışta belli olmasın: bir çarpan büyükken öbürü küçük */
        T3=trKur(r,[()=>[sec(r,C3),c()],g3,g3,g3],[g1,g3,g3,g3],1,4);if(!T3)continue;const s3=son(T3),B4=B.filter(q=>q.v*q.r===s3);if(!B4.length)continue;
      const kC=C.filter(q=>q.v<=8),g4=()=>[b(),b()],g5=()=>[b(),sec(r,kC)],T4=trKur(r,[()=>[sec(r,B4),b()],()=>yakin(b(),2),g5,g4],[g4,()=>yakin(b(),2),g5,g4],1,3);if(!T4)continue;
      return[trTur(0,T1.L,T1.yed,{acik:1,t:"Çarpımları karşılaştırma",q:"T-Rex ağzını çok balığa açar. Her katta balığı çok olan havuza dokun.",hint:"Önce sıraları say, sonra bir sıradaki balıkları. Sıra sıra topla.",yon:"Hangi havuzda balık çok? Ona dokun.",bul:"T-Rex doydu, büyüdü!"}),
        trTur(1,T2.L,T2.yed,{acik:0,t:"Çarpım ve sayı",q:"Kayalar kapandı! Çarpımı bul, her katta balığı çok olan kayaya dokun.",hint:"Çarpmayı toplamaya çevir: aynı sayıyı art arda topla, sonra öbür kayaya bak.",yon:"Çarpımı bul. Çok olan hangi kaya?",bul:"Yine en çoğunu yedi!"}),
        trTur(2,T3.L,T3.yed,{acik:0,t:"Çarpımları karşılaştırma",q:"Şimdi iki kayada da çarpma var. İkisini de bul, çok olana dokun.",hint:"Büyük yazılan sayı seni şaşırtmasın. Önce iki çarpımı da bul.",yon:"İki çarpımı karşılaştır.",bul:"T-Rex kocaman oldu!"}),
        trTur(3,T4.L,T4.yed,{acik:0,t:"Bölme ve çarpma",q:"T-Rex bölmede yalnız bir sırayı yer. Her katta çok yiyeceği yana dokun.",hint:"Bölmede balıkları eşit sıralara ayır. Bir sırada kaç balık var?",yon:"Hesapla, sonra çok olana dokun.",bul:"T-Rex tepeye ulaştı!"})]}throw new Error("kaya yok")},
  spec:()=>Object.assign({},TR,{bg:()=>{}})};
const trDenet=(f,i,F)=>f.kat.concat(...f.yed).some(k=>k[0].v===k[1].v||k.some(q=>q.v<1||q.v!==Math.round(q.v)))?"sayı":i&&!f.kat[0].some(k=>i===3?k.v*k.r===Math.max(...F[2].kat[3].map(q=>q.v)):k.v===Math.max(...F[i-1].kat[3].map(q=>q.v)))?"zincir":f.kat.filter(k=>k[0].v>k[1].v).length!==2?"yön":trKalip(f.kat)?"kalıp":f.yed.some(Y=>Y.length<5)?"yedek":"";
(Z.denet=Z.denet||{}).trex2=(f,i,F)=>trDenet(f,i,F)||(f.kat.concat(...f.yed).some(k=>k.some(q=>q.v>27||q.bol&&q.v*q.r>20||q.r&&!q.bol&&q.r>5))?"sınır":"");
gorev("trex2","Balığı çok olan yanı seç, T-Rex büyüsün","🦖");
// ---- 1. sınıf (3 Şubat): 20 içinde sayı ve toplam (MAT.1.1.4, MAT.1.2.1). 1–2. turda büyük sayıyı seçmek işin kendisidir (kal: yalnız hep sol, hep sağ yasak)
const TR_K1=[0,1,2,4,5,6]; // sayıları toplamak bu turların kendisidir
const trT=(p,q)=>({v:p+q,t:p+" + "+q,p});
const trSon=t=>{const k=t.L[3];return k[0].v>k[1].v?k[0]:k[1]};
OYUN.trex1={sinif:1,uret(r){const i=(a,b)=>ri(r,a,b),e=(...L)=>sec(r,L);for(let d=0;d<4000;d++){
    const G1=[()=>[trN(i(2,5)),trN(i(7,10))],()=>[trN(i(5,9)),trN(i(11,14))],()=>[trN(i(6,11)),trN(i(14,17))],()=>[trN(i(11,14)),trN(i(16,18))]],T1=trKur(r,G1,G1,3,8,[0,1]);if(!T1)continue;const s1=trSon(T1).v;
    const g2=()=>{const v=i(9,19);return[trN(v),trN(v+e(-2,-1,1,2))]},ilk=v=>()=>[trN(v),trN(v+e(-3,-2,-1,1,2))],T2=trKur(r,[ilk(s1),g2,g2,()=>[trN(i(8,10)),trN(i(9,12))]],[g2,g2,g2,()=>[trN(i(8,11)),trN(i(8,12))]],1,3,[0,1],20);if(!T2)continue;const s2=trSon(T2).v;if(s2<9||s2>12)continue;
    const g3=()=>{const p=i(3,8),q=i(2,7),v=p+q;return[trT(p,q),trN(v+e(-3,-2,-1,1,2,3))]},T3=trKur(r,[()=>{const m=i(2,s2-3);return[trT(m,s2-m),trN(s2+e(-2,-1,1,2))]},g3,g3,()=>{const g=i(2,4);return[trT(10,g),trN(10+g+e(-1,1,2))]}],[g3,g3,g3,g3],1,3,TR_K1,20);if(!T3)continue;const s3=trSon(T3).v;if(s3>16)continue;
    const g4=()=>{const p=i(5,9),q=i(3,9),a=i(5,9),b=i(3,9);return[trT(p,q),trT(a,b)]},T4=trKur(r,[()=>{const m=i(2,5);return[trT(s3-m,m),trN(s3+e(-2,-1,1,2))]},g3,g4,g4],[g3,g3,g4,g4],1,4,TR_K1,20);if(!T4)continue;
    return[trTur(0,T1.L,T1.yed,{acik:1,kal:[0,1],t:"Sayı karşılaştırma",q:"T-Rex ağzını çok balığa açar. Her katta balığı çok olan havuza dokun.",hint:"Balıklar beşer beşer dizili. Sırası çok olanın balığı da çoktur.",yon:"Hangi havuzda balık çok? Ona dokun.",bul:"T-Rex doydu, büyüdü!"}),
      trTur(1,T2.L,T2.yed,{acik:0,kal:[0,1],t:"Sayı karşılaştırma",q:"Kayalar kapandı! Her katta arkasında daha çok balık olan kayaya dokun.",hint:"Sayarken sonra gelen sayı daha büyüktür. Hangisi daha geç gelir?",yon:"Sayılara bak. Çok olan hangi kaya?",bul:"Yine en çoğunu yedi!"}),
      trTur(2,T3.L,T3.yed,{acik:0,kal:TR_K1,t:"Toplam ve sayı",q:"Bazı kayalarda toplama var. Topla, sonra çok olan kayaya dokun.",hint:"Önce toplamı bul. Sonra öbür kayadaki sayıyla karşılaştır.",yon:"Toplamı bul. Çok olan hangi kaya?",bul:"T-Rex kocaman oldu!"}),
      trTur(3,T4.L,T4.yed,{acik:0,kal:TR_K1,t:"Toplamları karşılaştırma",q:"T-Rex tepeye çıkıyor. Her katta toplamları bul, çok olana dokun.",hint:"10'a tamamlayarak topla. İki kayada da toplama varsa ikisini de bul.",yon:"Topla, sonra çok olana dokun.",bul:"T-Rex tepeye ulaştı!"})]}throw new Error("kaya yok")},
  spec:()=>Object.assign({},TR,{bg:()=>{}})};
const trOrtak=(f,i,F)=>f.kat.concat(...f.yed).some(k=>Math.abs(k[0].v-k[1].v)<1e-9)?"eşit yan":f.kat.filter(k=>k[0].v>k[1].v).length!==2?"yön":trKalip(f.kat,f.kal)?"kalıp":f.yed.some(Y=>Y.length<5)?"yedek":"";
const trZin=(f,i,F)=>i?((s,b)=>f.kat[0].some(k=>Math.abs((k.bol?k.v*k.r:k.v)-s)<1e-9)?"":"zincir")(Math.max(...F[i-1].kat[3].map(q=>q.v))):"";
Z.denet.trex1=(f,i,F)=>trOrtak(f,i,F)||trZin(f,i,F)||(f.kat.concat(...f.yed).some(k=>k.some(q=>q.v>20||q.v<1))?"sınır":"");
gorev("trex1","Balığı çok olan yanı seç, T-Rex büyüsün","🦖");
// ---- 3. sınıf (1 Şubat): 100 içinde çarpma ve iki basamaklı ÷ bir basamaklı (MAT.3.2.3)
const trO=o=>Object.assign(o,{tur:"on"});
OYUN.trex3={sinif:3,uret(r){const C=[],B=[];for(let p=2;p<=9;p++)for(let q=3;q<=9;q++)if(p*q>=12)C.push(trO(trC(p,q)));for(let d=2;d<=6;d++)for(let q=11;q<=48;q++)if(d*q<=99&&d*q%10)B.push(trO(trB(d*q,d)));
    const c=()=>sec(r,C),b=()=>sec(r,B),n=v=>trO(trN(v)),yak=(q,L)=>[q,n(Math.max(2,q.v+sec(r,L)*(r()<.5?-1:1)))],nd=(az,cok)=>{for(let i=0;i<200;i++){const k=[c(),c()],[p,q]=k.map(z=>[z.r,z.c].sort((a,b)=>a-b));if((p[0]-q[0])*(p[1]-q[1])<0&&Math.abs(k[0].v-k[1].v)<=cok&&Math.abs(k[0].v-k[1].v)>=az)return k}return[c(),c()]};
    for(let d=0;d<3000;d++){const g1=()=>yak(trO(trC(ri(r,2,9),10)),[2,3,4,5,6,7]),T1=trKur(r,[g1,g1,g1,g1],[g1,g1,g1,g1],2,7,[0,1,2,3,4,5]);if(!T1)continue;const s1=trSon(T1).v,C2=C.filter(q=>q.v!==s1&&Math.abs(q.v-s1)<6);if(!C2.length)continue;
      const g2=()=>yak(c(),[1,2,3,4,5]),T2=trKur(r,[()=>[n(s1),sec(r,C2)],g2,g2,g2],[g2,g2,g2,g2],1,5,[0,1,2,3,4,5]);if(!T2)continue;const s2=trSon(T2).v,C3=C.filter(q=>q.v===s2);if(!C3.length)continue;
      const g3=()=>nd(1,8),T3=trKur(r,[()=>[sec(r,C3),c()],g3,g3,g3],[g3,g3,g3,g3],1,8);if(!T3)continue;const s3=trSon(T3).v,B4=B.filter(q=>q.v*q.r===s3);if(!B4.length)continue;
      const kc=C.filter(q=>q.v<50),g4=()=>[b(),b()],g5=()=>[b(),sec(r,kc)],g6=()=>yak(b(),[1,2,3,4]),T4=trKur(r,[()=>[sec(r,B4),r()<.5?b():sec(r,kc)],g6,g5,g4],[g4,g6,g5,g4],1,6);if(!T4)continue;
      return[trTur(0,T1.L,T1.yed,{acik:0,kal:[0,1,2,3,4,5],t:"10 ile çarpma",q:"T-Rex ağzını çok balığa açar. Çarpımı bul, her katta çok olan kayaya dokun.",hint:"Bir sayıyı 10 ile çarpınca o kadar onluk olur. Önce onlukları karşılaştır.",yon:"Çarpımı bul. Çok olan hangi kaya?",bul:"T-Rex doydu, büyüdü!"}),
        trTur(1,T2.L,T2.yed,{acik:0,kal:[0,1,2,3,4,5],t:"Çarpım ve sayı",q:"Bir üst kayalık! Çarpımı bul, öbür kayadaki sayıyla karşılaştır.",hint:"Çarpımı bilmiyorsan yakın bir çarpımdan başla, üstüne ekle.",yon:"Çarpımı bul. Çok olan hangi kaya?",bul:"Yine en çoğunu yedi!"}),
        trTur(2,T3.L,T3.yed,{acik:0,t:"Çarpımları karşılaştırma",q:"Şimdi iki kayada da çarpma var. İkisini de bul, çok olana dokun.",hint:"Çarpanların büyüklüğü yanıltabilir. Önce iki çarpımı da bul.",yon:"İki çarpımı karşılaştır.",bul:"T-Rex kocaman oldu!"}),
        trTur(3,T4.L,T4.yed,{acik:0,t:"Bölme ve çarpma",q:"T-Rex tepeye çıkıyor. Bölmelere dikkat et, her katta çok olana dokun.",hint:"Bölünen sayı büyük diye sonuç büyük olmaz. Önce böl, sonra karşılaştır.",yon:"Hesapla, sonra çok olana dokun.",bul:"T-Rex tepeye ulaştı!"})]}throw new Error("kaya yok")},
  spec:()=>Object.assign({},TR,{bg:()=>{}})};
Z.denet.trex3=(f,i,F)=>trOrtak(f,i,F)||trZin(f,i,F)||(f.kat.concat(...f.yed).some(k=>k.some(q=>q.v>100||q.v!==Math.round(q.v)||q.bol&&(q.v*q.r>99||q.r>9)))?"sınır":"");
gorev("trex3","Balığı çok olan yanı seç, T-Rex büyüsün","🦖");
// ---- 4. sınıf (4 Şubat): birim kesirler, paydaları eşit kesirler, bütün (M.4.1.6.2, M.4.1.6.4); payda en çok 12
const trK=(k,n)=>({v:k/n,t:n>1?k+"/"+n:"1 bütün",tur:"kesir",k,n});
OYUN.trex4={sinif:4,uret(r){const i=(a,b)=>ri(r,a,b),bir=(a,b,f)=>()=>{const p=i(a,b);let q;do q=i(a,b);while(q===p||Math.abs(p-q)>f);return[trK(1,p),trK(1,q)]},es=()=>{const n=i(5,12),p=i(1,n-1);let q;do q=i(1,n-1);while(q===p||Math.abs(p-q)>3);return[trK(p,n),trK(q,n)]},but=()=>{const n=i(3,12);return[trK(1,1),trK(n-1,n)]};
    for(let d=0;d<4000;d++){const g1=bir(2,8,6),T1=trKur(r,[g1,g1,g1,g1],[g1,g1,g1,g1],.04,.5,[0,1]);if(!T1)continue;const s1=trSon(T1),g2=bir(2,12,3),T2=trKur(r,[()=>{let q;do q=i(2,12);while(q===s1.n||Math.abs(q-s1.n)>3);return[trK(1,s1.n),trK(1,q)]},g2,g2,g2],[g2,g2,g2,g2],.005,.5,[0,1]);if(!T2)continue;const s2=trSon(T2);if(s2.n<4)continue;
      const T3=trKur(r,[()=>[trK(1,s2.n),trK(i(2,Math.min(4,s2.n-1)),s2.n)],es,g2,es],[es,es,g2,es],.005,.7,[0,1,2,3,7,8]);if(!T3)continue;const s3=trSon(T3);if(s3.n<4||s3.k<2)continue;
      const T4=trKur(r,[()=>{let q;do q=i(1,s3.n-1);while(q===s3.k);return[trK(s3.k,s3.n),trK(q,s3.n)]},g2,but,()=>r()<.5?es():g2()],[es,g2,but,g2],.005,.7,[0,1,2,3,7,8]);if(!T4)continue;
      return[trTur(0,T1.L,T1.yed,{kesir:1,acik:1,kal:[0,1],t:"Birim kesirler",q:"T-Rex böreği çok olan yanı yer. Tepsiler eş büyüklükte, çok olana dokun.",hint:"Tepsi az dilime bölününce her dilim büyük olur.",yon:"Hangi tepside börek çok? Ona dokun.",bul:"T-Rex doydu, büyüdü!"}),
        trTur(1,T2.L,T2.yed,{kesir:1,acik:0,kal:[0,1],t:"Birim kesirler",q:"Kayalar kapandı! Her katta böreği çok olan kayaya dokun.",hint:"Payları 1 olan kesirlerde paydaya bak: tepsi kaç eş dilime bölünmüş?",yon:"Kesirlere bak. Çok olan hangi kaya?",bul:"Yine en çoğunu yedi!"}),
        trTur(2,T3.L,T3.yed,{kesir:1,acik:0,kal:[0,1,2,3,7,8],t:"Paydaları eşit kesirler",q:"Bazı katlarda paydalar eşit, bazılarında paylar. Çok olan kayaya dokun.",hint:"Paydalar eşitse dilimler aynı boydadır: kaç dilim olduğuna bak.",yon:"Önce paydalara, sonra paylara bak.",bul:"T-Rex kocaman oldu!"}),
        trTur(3,T4.L,T4.yed,{kesir:1,acik:0,kal:[0,1,2,3,7,8],t:"Kesirler ve bütün",q:"T-Rex tepeye çıkıyor. Bir katta bütün tepsi de var, çok olana dokun.",hint:"Paydalar eşitse payı büyük olan, paylar eşitse paydası küçük olan çoktur.",yon:"Karşılaştır, sonra çok olana dokun.",bul:"T-Rex tepeye ulaştı!"})]}throw new Error("kaya yok")},
  spec:()=>Object.assign({},TR,{bg:()=>{}})};
Z.denet.trex4=(f,i,F)=>trOrtak(f,i,F)||trZin(f,i,F)||(f.kat.concat(...f.yed).some(k=>k.some(q=>q.n>12||q.k>q.n)||!(k[0].n===k[1].n||k[0].k===1&&k[1].k===1||k.some(q=>q.n===1)))?"sınır":"");
gorev("trex4","Böreği çok olan yanı seç, T-Rex büyüsün","🦖");
// =====================================================================================
// B) BOY SIRASI AİLESİ (boys1–4): boyu işlemle bulunan dinoları kısadan uzuna sıralama. Dört sınıf TEK motor (BY).
//    Dinolar yanardağı izlemek için kuyruğa girer; önde uzun biri olursa arkadaki göremez. Yeni gelenler çömelmiş durur.
//    Tamam'da önden arkaya boyunlar çubuk çubuk uzar; önü kapalı ilk dino "Göremiyorum!" der, gösteri orada durur.
//    Yanlışta yeniler gider, YERİNE BAŞKA İKİ DİNO gelir (sıradakiler kalır): yer değiştire değiştire geçilemez.
//    Sonraki turlar o anki kuyruktan yeniden kurulur, turlar hep bağlı kalır. Kartta tek çubuk çizilir: iki kartın boyu gözle karşılaştırılamaz.
// =====================================================================================
const BY_R=[["hr_sauropod"],["dino_b"],["dino_o"],["dino_p"],["dino_r"],["hr_sauropod","sari"]],BY_AD=["yeşil","mavi","turuncu","mor","kırmızı","sarı"];
const BY={W:380,H:372,GY:201,M:9.3,X0:82,
  govde(h){return 34+1.6*h*this.M/9.3},
  kutu(i){return{x:7+i*184.5,y:226,w:181,h:85}},
  ara2(n){return Math.min(64,262/Math.max(1,n))},
  hedef(S,d){const L=S.sira,c=S.cek,n0=L.filter(e=>!(c&&c.d===e)),bos=c&&c.y<this.GY+14?this.yer(S,c.x):-1,n=n0.length+(bos>=0?1:0),w=this.ara2(n);let i=n0.indexOf(d);if(bos>=0&&i>=bos)i++;return this.X0+(i+.5)*w},
  yer(S,px){const c=S.cek,L=S.sira.filter(e=>!(c&&c.d===e)),w=this.ara2(L.length+1);return clamp(Math.round((px-this.X0)/w-.5),0,L.length)},
  h(S,d){ // şu anki boyu (metre) ve dizilmiş çubuk sayısı
    if(!d.p)return{m:d.h,c:0};const an=S.an,q=an&&an.adim.find(z=>z.d===d);if(!q||S.t<an.t0+q.bas)return{m:0,c:0};const L=d.p.ad,u=(S.t-an.t0-q.bas)/13,c=Math.min(L.length,Math.floor(u)),top=n=>L.slice(0,n).reduce((a,b)=>a+b,0);return{m:Math.max(top(c)+(c<L.length?L[c]*yum((u-c)*1.5):0),.01),c:Math.min(L.length,Math.floor(u+.4))}},
  // önden arkaya: yeni dino boynunu uzatır, sonra bakış çizgisi çizilir; ilk kapalı dinoda durulur
  gosteri(S){const D=S.sira.slice(),L=[];let t=4,dur=-1;for(let i=0;i<D.length;i++){const d=D[i],bas=t;if(d.p)t+=d.p.ad.length*13+8;const ciz=t;t+=13;let kap=-1;for(let j=i-1;j>=0;j--)if(D[j].h>d.h){kap=j;break}L.push({d,i,bas,ciz,kap});if(kap>=0){dur=i;break}}return{t0:S.t,D,adim:L,dur,sure:t+12,bitti:false,son:-1}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.cek=null;S.sec=null;S.an=null;S.okT=null;S.zem=null;S.bas=S.t;this.M=f.M||9.3;this.ciz=f.ciz;this.bir=f.birim==null?" m":f.birim;S.gel=S.t-99;S.degis=0;S.px={};S.sira=f.dur.map(d=>Object.assign({},d));S.yeni=f.yeni.map((d,i)=>Object.assign({kt:i},d));const O=f.once||f.dur;O.forEach((d,i)=>S.px[d.no]=this.X0+(i+.5)*this.ara2(O.length));S.giden=O.filter(d=>!f.dur.some(e=>e.no===d.no)).map(d=>({d,x:S.px[d.no]}));
    A.btn("↩ Baştan",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);ses("pop");return}S.sira=S.sira.filter(d=>!d.p);S.sec=null;S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;const k=S.yeni.filter(d=>!S.sira.includes(d)).length;if(k){soyle(S,k===1?"Bir dino hâlâ bekliyor. Onu da sıraya koy.":"Önce yeni gelenleri sıraya koy.");return}
      if(S.an){this.yenile(S);return}S.msg=null;S.sec=null;S.an=this.gosteri(S)},"")},
  // yanlıştan sonra: yeniler gider, başka iki dino gelir; kalan turlar bu kuyruktan sürer
  yenile(S,y){if(y==null)y=kilitVardi(S);const f=S.f;S.an=null;S.msg=null;S.sec=null;S.cek=null;S.sira=S.sira.filter(d=>!d.p);try{y=!!(y&&f.yenile&&byYenile(f))}catch(e){y=false;zbErr("boy yenile",e)}if(y)S.sira=f.dur.map(d=>Object.assign({},d));S.yeni=f.yeni.map((d,i)=>Object.assign({kt:i},d));S.gel=S.t;S.degis=y?1:0},
  koy(S,d,i){S.sira=S.sira.filter(e=>e!==d);S.sira.splice(i,0,d);S.sec=null;S.an=null;S.msg=null;ses("pop")},
  down(p,S){if(S.locked||(S.an&&!S.an.bitti))return;const f=S.f;ipucuKapat();if(S.an){this.yenile(S);return}
    for(let i=0;i<S.yeni.length;i++){const d=S.yeni[i];if(!S.sira.includes(d)&&hit(p,this.kutu(i))){S.an=null;S.cek={d,x:p.x,y:p.y,x0:p.x,y0:p.y,kt:1};S.msg=null;return}}
    if(p.y<this.GY+16&&p.x>this.X0-22){const L=S.sira,w=this.ara2(L.length);let en=null,uz=1e9;L.forEach(d=>{const q=Math.abs((S.px[d.no]||0)-p.x);if(q<uz){uz=q;en=d}});
      if(S.sec){this.koy(S,S.sec,clamp(Math.round((p.x-this.X0)/w),0,L.length));return} /* en yakın ok */
      if(en&&uz<w*.6){if(en.p){S.an=null;S.cek={d:en,x:p.x,y:p.y,x0:p.x,y0:p.y,kt:0};S.msg=null}else soyle(S,"O dino yerinde duruyor. Yeni gelenleri taşı.")}}},
  move(p,S){if(S.cek){S.cek.x=p.x;S.cek.y=p.y}},
  up(p,S){const c=S.cek;if(!c)return;const uz=Math.hypot(c.x-c.x0,c.y-c.y0);
    if(uz<9){S.cek=null;if(c.kt){S.sec=S.sec===c.d?null:c.d;ses("pop")}else{S.sira=S.sira.filter(e=>e!==c.d);ses("pop")}return}
    if(c.y<this.GY+14){const i=this.yer(S,c.x);S.cek=null;this.koy(S,c.d,i);S.px[c.d.no]=c.x}else{S.cek=null;S.sira=S.sira.filter(e=>e!==c.d);ses("pop")}},
  etk(x,t,cx,cy,fs,bg){const w=yazW(x,t,fs,"900")+8;x.save();x.fillStyle=bg;x.beginPath();x.roundRect(cx-w/2,cy-10.5,w,21,9);x.fill();x.restore();yaz(x,t,cx,cy+.8,fs,"#fff","900")},
  zemin(x,W,H){manzara(x,W,H,{ufuk:168,gok:["#2a2f63","#e58a5a"],tepe:["#6a4a78","#7c5a5a"],tb:20,yer:["#a7b765","#7f9a4b"],leke:"rgba(50,70,30,.25)"});
    x.fillStyle="#fff";for(let i=0;i<26;i++){const px=(i*71+23)%W,py=(i*37)%92+4;x.globalAlpha=.35+.5*((i*7)%5)/5;x.beginPath();x.arc(px,py,.8+(i%3)*.35,0,PI2);x.fill()}x.globalAlpha=1;
    // metre çizgileri (ölçü aleti)
    (this.ciz||[5,10,15]).forEach(m=>{const y=this.GY-m*this.M;x.save();x.strokeStyle="rgba(255,255,255,.38)";x.lineWidth=1.3;x.setLineDash([3,5]);x.beginPath();x.moveTo(92,y);x.lineTo(340,y);x.stroke();x.restore();yaz(x,m+this.bir,378,y,17.2,"rgba(255,255,255,.92)","800","right")});
    sprG(x,"hr_volcano",42,this.GY+2,84,{yon:"w"})},
  dino(x,d,cx,gy,m,o){const R=BY_R[d.renk],yan=m<=0,s=yan?50:this.govde(m),bas=yan?36:Math.max(s*.69,m*this.M);return uzunDino(x,R[0],cx,gy,s,bas+(o&&o.sal||0),Object.assign({renk:R[1]},o||{}))},
  // kart: çubuklar hep aynı boyda çizilir, boyu yalnız sayı söyler. k: {ust, alt, cub:[yazı], art, kesir:[pay,payda]}
  kartYazi(x,d,b,u){x.save();x.globalAlpha*=u;const k=d.p.kart;yaz(x,k.ust,b.x+64,b.y+(k.kesir?22:27),17.2,"#5b3fd6","900","left");if(k.alt)yaz(x,k.alt,b.x+10,b.y+70,17.2,"#5a4028","800","left");
    if(k.kesir){kesirYaz(x,k.kesir[0],k.kesir[1],b.x+84,b.y+60,17.2,"#a3200d");yaz(x,"kadarı",b.x+102,b.y+61,17.2,"#5a4028","800","left")}
    const C=k.cub||[];C.forEach((t,i)=>{const w=60,X=k.alt?b.x+78:b.x+b.w/2-(C.length*w+(C.length-1)*22)/2+i*(w+22),g=x.createLinearGradient(0,b.y+59,0,b.y+80);g.addColorStop(0,"#ffd08a");g.addColorStop(1,"#e59a3c");x.fillStyle=g;x.beginPath();x.roundRect(X,b.y+59,w,21,5);x.fill();x.strokeStyle="#8a4b12";x.lineWidth=1.6;x.stroke();yaz(x,t,X+w/2,b.y+70.5,17.2,"#5a2c08","900");if(i)yaz(x,"+",X-11,b.y+70,18,"#5b3fd6","900")});x.restore()},
  // balon gökte, altındaki bütün başların üstünde durur; ince kuyruğu göremeyen dinonun başına iner
  gokBalon(x,S,an,g,t){const w=yazW(x,t,17.2,"800")+24,h=28,bx=g.basX+4,cx=clamp(bx,82+w/2,(this.M<3?321:334)-w/2);let ust=1e9;S.sira.forEach(d=>{const m=this.h(S,d).m,s=m<=0?50:this.govde(m),X=S.px[d.no];if(X+s*.5<cx-w/2-3||X-s*.45>cx+w/2+3)return;ust=Math.min(ust,this.GY-(m<=0?36:Math.max(s*.69,m*this.M)))});
    const y=Math.max(3,Math.min(ust,g.basY-4)-h-15),uc=Math.max(y+h+5,g.basY-6),k=clamp(bx,cx-w/2+16,cx+w/2-16);x.save();x.fillStyle="#fff";x.shadowColor="rgba(40,20,60,.35)";x.shadowBlur=4;x.shadowOffsetY=1.5;x.beginPath();x.roundRect(cx-w/2,y,w,h,13);x.fill();x.shadowColor="transparent";x.beginPath();x.moveTo(k-7,y+h-1);x.lineTo(k+7,y+h-1);x.lineTo(bx,uc);x.closePath();x.fill();x.restore();yaz(x,t,cx,y+h/2+.8,17.2,"#2b2118","800")},
  draw(x,S,A){kapanis(S,y=>this.yenile(S,y));const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.3:1,an=S.an,el=an?S.t-an.t0:0,GY=this.GY,n=S.sira.length;
    if(an&&!an.bitti&&el>an.sure){an.bitti=true;if(an.dur<0){S.okT=S.t;A.done()}else{soyle(S,"Öndeki uzun, arkadaki göremiyor!");A.fail()}}
    zeminOnb(S,"zem",x,W,H,y=>this.zemin(y,W,H));
    // yanardağ gösterisi: kıvılcımlar (doğruda büyür)
    {const g=ok?44:12,gc=ok?72:30;for(let i=0;i<g;i++){const u=((S.t*(.7+(i%4)*.13)+i*17)%70)/70,yon=((i*37)%19-9)/9;x.save();x.globalAlpha=Math.min(1,(1-u)*2.4);x.fillStyle=["#ffd43b","#ff922b","#ff6b6b"][i%3];x.beginPath();x.arc(44+yon*gc*.62*u,GY-71-Math.sin(u*Math.PI*.8)*gc,ok?4:2.7,0,PI2);x.fill();x.restore()}}
    const goz=[];
    // önceki turdan gidenler: kalkıp uzaklaşır
    if(S.giden.length&&S.t-S.bas<64)S.giden.forEach((q,i)=>{const u=(S.t-S.bas-i*8)/50;if(u<1)this.dino(x,q.d,q.x+Math.max(0,u)*26,GY,q.d.h,{sag:u>0,al:1-Math.max(0,u),zip:u>0?Math.abs(Math.sin(u*14))*4*a:0})});
    // kuyruk: yerler yumuşakça açılır
    S.sira.forEach(d=>{if(S.cek&&S.cek.d===d)return;const h=this.hedef(S,d);if(S.px[d.no]==null)S.px[d.no]=h;S.px[d.no]+=(h-S.px[d.no])*.22});
    if(S.cek&&S.cek.y<GY+14){const i=this.yer(S,S.cek.x),w=this.ara2(S.sira.filter(e=>e!==S.cek.d).length+1),cx=this.X0+(i+.5)*w;x.save();x.strokeStyle="#ffe066";x.lineWidth=3;x.setLineDash([6,5]);x.beginPath();x.roundRect(cx-w/2+4,GY-46,w-8,50,10);x.stroke();x.restore()}
    S.sira.forEach((d,i)=>{if(S.cek&&S.cek.d===d)return;const q=this.h(S,d),cx=S.px[d.no],zp=ok?Math.abs(Math.sin((S.t-S.okT)/8+i*.8))*5*a:0;goz[i]=this.dino(x,d,cx,GY,q.m,{zip:zp,sal:Math.sin(S.t/15+i*1.9)*(an||ok?1.2:q.m?6.5:4)*a});goz[i].cx=cx;goz[i].m=q.m;
      if(an&&!an.bitti&&d.p&&q.c>0){const t=d.p.ad.slice(0,q.c).reduce((a,b)=>a+b,0);if(an["c"+d.no]!==q.c){an["c"+d.no]=q.c;tin(360+t*this.M*2.8)}if(an.dur<0)hap(x,t+this.bir,clamp(cx+6,110,345),goz[i].basY-16,17.2,"#fff7e0","#7a3f00")}});
    if(an)an.adim.forEach(z=>{const u=clamp((el-z.ciz)/12,0,1),i=z.i,d=z.d,k=z.kap;if(u<=0||!goz[i])return;const y=GY-d.h*this.M+this.govde(d.h)*.075,x0=S.px[d.no]-this.govde(d.h)*.42,x1=k>=0?S.px[an.D[k].no]-this.govde(an.D[k].h)*.16:80-Math.max(0,(d.h*this.M-52)*.42),xe=ara(x0,x1,yum(u));x.save();x.strokeStyle=k>=0?"#ff4d4d":"#8dfcc0";x.lineWidth=2.8;x.setLineDash([7,4]);x.lineDashOffset=S.t*.8;x.beginPath();x.moveTo(x0,y);x.lineTo(xe,y);x.stroke();x.setLineDash([]);if(k>=0&&u>=1){x.fillStyle="#ff4d4d";x.beginPath();x.arc(x1+2,y,6+Math.sin(S.t/6)*1.2*a,0,PI2);x.fill();x.strokeStyle="#fff";x.lineWidth=1.8;x.stroke()}x.restore();if(an.son<i&&u>=1){an.son=i;if(k<0)tin(500+i*60);else try{sfx.bad()}catch(e){}}});
    // ayak altı etiketleri: bilinen boy ya da çubuk işlemi
    S.sira.forEach((d,i)=>{if(S.cek&&S.cek.d===d)return;const cx=S.px[d.no],q=an&&an.adim.find(z=>z.d===d),bil=!d.p||(an&&an.dur<0&&q&&el>q.ciz-6);this.etk(x,bil?d.h+(n>4&&this.M<3?"":this.bir):n>4&&this.M<3?"?":d.p.et||byYazi(d.p),cx,GY+13,17.2,bil?(ok?"#1f7a55":"#4a3b2a"):"#5b3fd6")});
    if(S.sec&&!S.cek){const w=this.ara2(n+1);for(let i=0;i<=n;i++){const w0=this.ara2(n),gx=this.X0+i*w0,y=GY-58+Math.sin(S.t/8)*3*a;x.save();x.fillStyle="#ffe066";x.strokeStyle="#7a3f00";x.lineWidth=1.6;x.beginPath();x.moveTo(gx-8,y);x.lineTo(gx+8,y);x.lineTo(gx,y+13);x.closePath();x.fill();x.stroke();x.restore()}}
    // bekleyen dinolar: kart, ölçü çubukları
    S.yeni.forEach((d,i)=>{const b=this.kutu(i),yerinde=!S.sira.includes(d)&&!(S.cek&&S.cek.d===d),sc=S.sec===d;x.save();x.fillStyle="rgba(40,30,10,.28)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,13);x.fill();x.fillStyle=yerinde?"#fff8e6":"#efe6cc";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,13);x.fill();x.strokeStyle=sc?"#7c5cff":"#c79a55";x.lineWidth=sc?4:2;x.stroke();x.restore();
      if(yerinde)this.dino(x,d,b.x+34,b.y+54,0,{sal:Math.sin(S.t/14+i*2)*3*a,zip:sc?Math.abs(Math.sin(S.t/8))*4*a:Math.max(0,Math.sin(S.t/19+i*2.4)-.55)*9*a});else{x.save();x.strokeStyle="rgba(150,110,50,.6)";x.lineWidth=2;x.setLineDash([5,5]);x.beginPath();x.roundRect(b.x+9,b.y+8,46,44,9);x.stroke();x.restore()}
      this.kartYazi(x,d,b,yum((S.t-S.gel-i*6)/20))});
    if(!S.sec&&!S.cek&&!an&&n===f.dur.length&&(S.t%140)<100){const e=yum((S.t%140)/80),b=this.kutu(0);spr(x,"e_1f446",b.x+43,b.y+47+Math.abs(Math.sin(e*Math.PI*2))*-9,28,{al:.92})}
    if(S.cek)this.dino(x,S.cek.d,S.cek.x+8,S.cek.y+20,0,{golge:false,rot:0});
    if(an&&an.bitti&&!ok&&an.dur>=0){const g=goz[an.dur];if(g)this.gokBalon(x,S,an,g,"Göremiyorum!")}
    if(ok)ozet(x,"kısadan uzuna: "+S.sira.map(d=>d.h).join(", "),S.sira.length>4?212:226,20,17.2);
    yerSerit(x,W,H,{h:54,ow:51,renk:["#9db05c","#738c43"],soz:sozSec(S,ok,["Kısa önde, uzun arkada: herkes görüyor!","Yeni gelenler de görüyor!","Beş dino sıralandı, önü kapalı kimse yok!","Yanardağ gösterisi tamam!"][f.no],an&&!an.bitti?"Herkes sırayla ayağa kalkıyor…":S.sec?"Şimdi sırada gireceği araya dokun.":n===f.dur.length?(S.degis?"Göremeyenler gitti, iki dino daha geldi.":"Boylarını hesapla, sıraya sürükle."):n<f.dur.length+f.yeni.length?"Öbür dino nereye girmeli?":"Önde kısa, arkada uzun mu? Hesapla."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
const byYazi=p=>p.yazi;
// kart türleri: çarpma, toplama, bölme, kesir kadarı. ad: boynun uzama adımları, k: karşılaştırma için iki sayı, v: boy
const byC=(a,b)=>({ad:Array(a).fill(b),v:a*b,yazi:a+" × "+b,k:[a,b],kart:{ust:"boyu "+a+" çubuk",alt:"her biri",cub:[b+" m"]}});
const byT=(a,b)=>({ad:[a,b],v:a+b,yazi:a+" + "+b,k:[Math.max(a,b),Math.min(a,b)],kart:{ust:"iki çubuk",cub:[a+" küp",b+" küp"]}});
const byB=(n,d)=>({ad:[n/d],v:n/d,yazi:n+" ÷ "+d,k:[n,-d],kart:{ust:n+" m kütük",alt:d+" eş parçadan biri"}});
const byK=(n,p,q)=>({ad:Array(p).fill(n/q),v:n*p/q,yazi:n+":"+p+"/"+q,et:"?",k:[n,p/q],kart:{ust:n+" metrenin",kesir:[p,q]}});
const byBelli=K=>(K[0].k[0]-K[1].k[0])*(K[0].k[1]-K[1].k[1])>=0; // bakar bakmaz belli: bir kartta iki sayı da büyük
const bySira=L=>L.slice().sort((a,b)=>a.h-b.h),byBil=L=>L.map(e=>Object.assign({},e,{p:null}));
// sınıf ayarı: P(r)->işlem çiftleri, v(p)->boy, bas(r)->ilk iki boy, adim[k]: {say: kalan dino, tut: yenilerden kaçı kalır, enaz: en küçük fark, kos(g,h): iki yeninin araları}, yazi[k](Y)->{q,hint}
const BYS={};
let byNo=0;const byDino=(r,h,p,L)=>({no:++byNo,h,p:p||null,renk:sec(r,[0,1,2,3,4,5].filter(c=>!L.some(e=>e.renk===c)))});
// L'ye iki yeni dino: boylar ayrı, araları koşula uygun; kul: kullanılmış işlemler
function byEkle(r,B,k,L,kul){const A=B.adim[k],T=B.P(r,k);for(let d=0;d<260;d++){const i1=ri(r,0,T.length-1),i2=ri(r,0,T.length-1);if(i1===i2)continue;const K=[T[i1],T[i2]],h=K.map(p=>p.v);if(h[0]===h[1]||K.some(p=>kul.includes(byYazi(p)))||byBelli(K))continue;if(h.some(q=>L.some(e=>Math.abs(e.h-q)<A.enaz))||Math.abs(h[0]-h[1])<Math.max(1,A.enaz))continue;const g=h.map(q=>L.filter(e=>e.h<q).length);if(!A.kos(g,h))continue;const Y=[];K.forEach(p=>Y.push(byDino(r,p.v,p,L.concat(Y))));return Y}return null}
// bir turun verisi; f.kuy: turu yeniden kurmak için gereken her şey burada (JSON)
function byTur(id,k,D,Y,O){const B=BYS[id],c=bySira(D.concat(Y));return Object.assign({by:id,no:k,yenile:1,once:O?byBil(O):null,dur:bySira(D),yeni:Y,cev:c.map(e=>e.h),a:"kuyruk-"+k+"-"+c.map(e=>e.h).join("-"),ansTxt:"Kısadan uzuna: "+c.map(e=>e.h).join(", ")+(B.ad||" metre"),celebMs:3400},B.gor,B.yazi[k](Y))}
// k. turdan sonrakiler: önceki kuyruk (O) ve son yeniler (Y)
function byDevam(r,id,k,O,Y,kul){const B=BYS[id],F=[];for(;k<4;k++){const A=B.adim[k];let f=null;for(let d=0;d<40&&!f;d++){const tut=karis(r,Y).slice(0,A.tut),K=karis(r,O.filter(e=>!tut.some(t=>t.no===e.no))).slice(0,O.length-A.say).map(e=>e.no),D=byBil(O.filter(e=>!K.includes(e.no))),Y2=byEkle(r,B,k,D,kul);if(Y2)f=byTur(id,k,D,Y2,O)}if(!f)return null;F.push(f);Y=f.yeni;O=bySira(f.dur.concat(Y));kul=kul.concat(Y.map(d=>byYazi(d.p)))}return F}
function byUret(id){return function(r){const B=BYS[id];for(let d=0;d<600;d++){byNo=0;const D=[];B.bas(r).forEach(h=>D.push(byDino(r,h,null,D)));const Y=byEkle(r,B,0,D,[]);if(!Y)continue;const f=byTur(id,0,D,Y,null),R=byDevam(r,id,1,bySira(D.concat(Y)),Y,Y.map(q=>byYazi(q.p)));if(R)return[f].concat(R)}throw new Error("kuyruk yok")}}
// yanlıştan sonra: aynı kuyruğa başka iki dino; sonraki turlar da yeniden bağlanır
function byYenile(f){const r=Math.random,k=f.no,es=f.yeni.map(d=>byYazi(d.p));byNo+=50;const ar=Y=>Y.map(q=>f.dur.filter(e=>e.h<q.h).length).join(),ga=ar(f.yeni);const t0=performance.now();for(let d=0;d<2500&&performance.now()-t0<200;d++){const Du=d<40||!f.once?f.dur:byBil(bySira(karis(r,f.once).slice(0,f.dur.length))),Y=byEkle(r,BYS[f.by],k,Du,d<25?es:[]);if(!Y||d<25&&ar(Y)===ga)continue;const O=bySira(Du.concat(Y));if(O.map(e=>e.h).join()===f.cev.join())continue;const R=k<3?byDevam(r,f.by,k+1,O,Y,(d<10?es:[]).concat(Y.map(q=>byYazi(q.p)))):[];if(!R)continue;const y=byTur(f.by,k,Du,Y,f.once);const F=game&&game.facts;Object.assign(f,y);if(F){if(F[k]&&F[k]!==f&&F[k].by===f.by)Object.assign(F[k],kopya(y));R.forEach((q,i)=>{const g=F[k+1+i];if(g&&g.by===f.by)Object.assign(g,q)})}return true}return false}
// 2. sınıf (3 Şubat): boy = çubuk sayısı × bir çubuk, çarpanlar 2–5 (MAT.2.2.4)
BYS.boys2={P:()=>[[2,2],[2,3],[3,2],[2,4],[4,2],[3,3],[2,5],[5,2],[3,4],[4,3],[3,5],[5,3],[4,4]].map(p=>byC(p[0],p[1])),bas:r=>sec(r,[[7,13],[8,13],[7,11],[9,14]]),
  adim:[{enaz:2,kos:g=>g[0]!==g[1]&&g.includes(1)},{say:2,tut:1,enaz:1,kos:g=>g[0]!==g[1]},{say:3,tut:2,enaz:1,kos:g=>g[0]!==g[1]&&(g.includes(1)||g.includes(2))},{say:3,tut:2,enaz:1,kos:(g,h)=>g[0]===g[1]&&g[0]>0&&Math.abs(h[0]-h[1])<=3}],
  yazi:[Y=>({t:"Çarpma ile uzunluk ve sıralama",q:"Herkes yanardağı görsün: kısa öne, uzun arkaya. Yeni dinoları sıraya koy.",hint:"Çubukları uç uca ekle: "+Y[0].p.k[0]+" tane "+Y[0].p.k[1]+" metre kaç metre eder?"}),
    Y=>({t:"Çarpma ile uzunluk ve sıralama",q:"İki dino gitti, iki dino geldi. Boylarını bul, doğru araya koy.",hint:"Çubukları birer birer ekle: "+Y[0].p.k[1]+", "+2*Y[0].p.k[1]+" diye say. Sonra sıradaki boylara bak."}),
    Y=>({t:"Çarpma ile uzunluk ve sıralama",q:"Gösteri sürüyor, sıra uzadı. Yeni gelenler kimsenin önünü kapatmasın.",hint:"Her dinonun önündeki ondan kısa, arkasındaki uzun olmalı."}),
    Y=>({t:"Çarpma ile uzunluk ve sıralama",q:"Son iki dinonun boyu birbirine yakın. Dikkatle hesapla, sıraya koy.",hint:"İkisi de aynı araya giriyor. Önce hangisinin kısa olduğunu bul."})]};
OYUN.boys2={sinif:2,uret:byUret("boys2"),spec:()=>Object.assign({},BY,{bg:()=>{}})};
const byDenet=(Z.denet=Z.denet||{}).boys2=(f,i,F)=>{if(i&&f.once.map(d=>d.h).join()!==F[i-1].cev.join())return"önceki kuyruk";const L=f.dur.concat(f.yeni),H=L.map(d=>d.h);if(new Set(H).size!==H.length)return"eşit boy";if(L.length>5)return"kalabalık";if(new Set(L.map(d=>d.renk)).size!==L.length)return"aynı renk";if(f.yeni.some(d=>d.p.v!==d.h||d.p.ad.reduce((a,b)=>a+b,0)!==d.h||d.h>(BYS[f.by].en||16)))return"boy";if(i){const o=F[i-1].cev;if(f.dur.some(d=>!o.includes(d.h)))return"zincir"}return""};
gorev("boys2","Kısa öne, uzun arkaya: herkes görsün","📏");
// ---- 1. sınıf (4 Şubat): boy = iki çubuğun toplamı, en çok 20 (MAT.1.2.1)
const BY_ADIM=(e,yak)=>[{enaz:e[0],kos:g=>g[0]!==g[1]&&g.includes(1)},{say:2,tut:1,enaz:e[1],kos:g=>g[0]!==g[1]},{say:3,tut:2,enaz:e[2],kos:g=>g[0]!==g[1]&&(g.includes(1)||g.includes(2))},{say:3,tut:2,enaz:e[3],kos:(g,h)=>g[0]===g[1]&&g[0]>0&&Math.abs(h[0]-h[1])<=yak}];
BYS.boys1={en:20,ad:" küp",gor:{M:7.5,ciz:[5,10,15,20],birim:""},P:(r,k)=>{const L=[];for(let a=1;a<=9;a++)for(let b=1;b<=9;b++)if(a!==b&&a+b>=3&&(k?a+b<=17:a+b<=10||a+b>12))L.push(byT(a,b));return L},bas:r=>sec(r,[[6,12],[7,12],[8,12],[7,13]]),adim:BY_ADIM([2,1,1,1],2),
  yazi:[Y=>({t:"Toplama ile boy sıralama",q:"Herkes yanardağı görsün: kısa öne, uzun arkaya. Yeni dinoları sıraya koy.",hint:"İki çubuğu uç uca ekle: "+Y[0].p.ad[0]+" küpten sonra "+Y[0].p.ad[1]+" küp daha say."}),
    Y=>({t:"Toplama ile boy sıralama",q:"İki dino gitti, iki dino geldi. Boylarını bul, doğru araya koy.",hint:"Büyük çubuktan başla, küçüğü üstüne say. Sonra sıradaki boylara bak."}),
    Y=>({t:"Toplama ile boy sıralama",q:"Gösteri sürüyor, sıra uzadı. Yeni gelenler kimsenin önünü kapatmasın.",hint:"Önce iki çubuğu topla. Önündeki kısa, arkasındaki uzun olsun."}),
    Y=>({t:"Toplama ile boy sıralama",q:"Son iki dinonun boyu birbirine yakın. Dikkatle hesapla, sıraya koy.",hint:"İkisi de aynı araya giriyor. Önce hangisinin kısa olduğunu bul."})]};
// ---- 3. sınıf (3 Şubat): 100 içinde çarpma ve iki basamaklı ÷ bir basamaklı (MAT.3.2.3)
BYS.boys3={en:98,ad:" santimetre",gor:{birim:" cm",M:1.5,ciz:[25,50,75,100]},P:(r,k)=>{const L=[];if(k!==1)for(let a=2;a<=6;a++)for(let b=7;b<=24;b++)if(b!==10&&a*b>=16&&a*b<=96)L.push(byC(a,b));if(k)for(let d=2;d<=6;d++)for(let q=11;q<=48;q++)if(q*d<=98&&q*d>=42)for(let z=0;z<(k===1?1:3);z++)L.push(byB(q*d,d));L.forEach(p=>{const c=p.kart;if(c.cub)c.cub=c.cub.map(z=>z.replace(" m"," cm"));c.ust=c.ust.replace(" m kütük"," cm kütük")});return L},bas:r=>sec(r,[[34,64],[32,66],[36,68],[30,62]]),
  adim:[BY_ADIM([8,0,0,0],0)[0],{say:2,tut:1,enaz:4,kos:g=>g[0]!==g[1]},BY_ADIM([0,0,4,0],0)[2],BY_ADIM([0,0,0,2],7)[3]],
  yazi:[Y=>({t:"Çarpma ile boy sıralama",q:"Herkes yanardağı görsün: kısa öne, uzun arkaya. Yeni dinoları sıraya koy.",hint:"Çubuğu onluk ve birlik olarak ayır, ikisini de "+Y[0].p.k[0]+" ile çarp, topla."}),
    Y=>({t:"Bölme ile boy sıralama",q:"Yeni dinoların boyu kütüğün bir parçası kadar. Böl, doğru araya koy.",hint:Y[0].p.k[0]+" santimetreyi "+-Y[0].p.k[1]+" eş parçaya böl. Bir parça dinonun boyudur."}),
    Y=>({t:"Çarpma ve bölme ile sıralama",q:"Sıra uzadı. Kartları oku, çarp ya da böl. Kimsenin önü kapanmasın.",hint:"Çubuklar uç uca eklenir: çarp. Kütük eş parçalara ayrılır: böl."}),
    Y=>({t:"Çarpma ve bölme ile sıralama",q:"Son iki dinonun boyu birbirine yakın. Dikkatle hesapla, sıraya koy.",hint:"İkisi de aynı araya giriyor. Önce hangisinin kısa olduğunu bul."})]};
// ---- 4. sınıf (5 Şubat): bir uzunluğun kesir kadarı (M.4.1.6.3)
BYS.boys4={en:24,gor:{M:6.2,ciz:[5,10,15,20]},P:(r,k)=>{const L=[],Q=k<2?[[1,2],[1,3],[1,4],[1,5],[1,6]]:[[1,3],[1,4],[1,5],[2,3],[3,4],[2,5],[3,5]];Q.forEach(([p,q])=>{for(let u=2;u<=20;u++)if(u*p>=3&&u*p<=24&&u*q<=(k<2?60:48)&&u*q>=8)L.push(byK(u*q,p,q))});return L},bas:r=>sec(r,[[7,15],[6,14],[8,17],[6,16]]),adim:BY_ADIM([2,1,1,1],3),
  yazi:[Y=>({t:"Uzunluğun kesir kadarı",q:"Herkes yanardağı görsün: kısa öne, uzun arkaya. Yeni dinoları sıraya koy.",hint:Y[0].p.k[0]+" metreyi "+Y[0].p.kart.kesir[1]+" eş parçaya böl. Bir parça kaç metre?"}),
    Y=>({t:"Uzunluğun kesir kadarı",q:"İki dino gitti, iki dino geldi. Kesir kadarını bul, doğru araya koy.",hint:"Payda kaç eş parça olduğunu, pay kaç parça alındığını söyler."}),
    Y=>({t:"Uzunluğun kesir kadarı",q:"Sıra uzadı. Yeni gelenler kimsenin önünü kapatmasın.",hint:"Önce paydaya böl, bir parçayı bul. Sonra pay kadar parçayı topla."}),
    Y=>({t:"Uzunluğun kesir kadarı",q:"Son iki dinonun boyu birbirine yakın. Dikkatle hesapla, sıraya koy.",hint:"İkisi de aynı araya giriyor. Önce hangisinin kısa olduğunu bul."})]};
[1,3,4].forEach(g=>{const id="boys"+g;OYUN[id]={sinif:g,uret:byUret(id),spec:()=>Object.assign({},BY,{bg:()=>{}})};Z.denet[id]=byDenet;gorev(id,"Kısa öne, uzun arkaya: herkes görsün","📏")});
// ID: boys1 boys3 boys4
// =====================================================================================
// C) TAŞ KALEM AİLESİ (tkal1–4): eksik işlem işareti. Dört sınıf TEK motor (TK).
//    Yavru dino mağarada, dört taş kapının arkasında. Kapının üstündeki iki tablette işaret silinmiş. Çocuk taş kalemle işareti
//    çizgi çizgi kazır (yatay, dikey, iki çapraz, iki nokta). Tamam'da kazınan işlem çakıllarla oynar: toplama ekler, çıkarma geri alır,
//    çarpma öbek öbek getirir, bölme paylaştırır. Delikler tam dolarsa kapı iner; boş delik ya da düşen çakıl hatayı gösterir.
//    Yanlışta tabletlerin yazısı değişir (iki yeni işlem): işaretleri sırayla deneyerek geçilemez. Sonraki kapılar yeni sayıdan sürer.
//    Son kapıda aradaki sayı da silinmiştir: iki işaret birlikte aranır, yalnız bir çift delikleri doldurur.
// =====================================================================================
const TK_OK={"+":["h","v"],"−":["h"],"×":["d1","d2"],"÷":["h","n"]};
const tkIsaret=c=>{const s=["h","v","d1","d2","n"].filter(k=>c[k]).join();for(const o in TK_OK)if(["h","v","d1","d2","n"].filter(k=>TK_OK[o].includes(k)).join()===s)return o;return null};
const tkSonuc=(o,m,n)=>o==="+"?m+n:o==="−"?m-n:o==="×"?m*n:m%n?null:m/n;
const tkBas=v=>[Math.floor(v/100),Math.floor(v/10)%10,v%10],tkFs=(v,fs)=>v>99?21:23,tkAra=(a,b)=>{const L=[];for(;a<b;a++)L.push(a);return L};
const tkHane=(v,i)=>{const B=tkBas(v);for(let b=0;b<3;b++){if(i<B[b])return[b,i];i-=B[b]}return[2,0]};
const tkYaz=f=>{const y=v=>f.payda?v+"/"+f.payda:v,L=f.den;return y(L[0].s1)+L.map(e=>" "+e.op+" "+y(e.s2)).join("")+" = "+y(L[L.length-1].c)};
const TK={W:380,H:372,GY:177,LX:78,LY:248,
  px(f,k){return f.den.length===1?238:k?284:96},
  isr(f,c){const o=tkIsaret(c);return o&&f.ops&&!f.ops.includes(o)?null:o},
  say(x,f,v,X,y,fs){if(f.payda)kesirYaz(x,v,f.payda,X,y,17.2,"#3b2a14");else yaz(x,v,X,y,fs,"#3b2a14","900")},
  tepsi(f,i){return{x:this.px(f,0)+(i%5-2)*20,y:104+Math.floor(i/5)*17}},
  // sıra tablet: bütün işaretler tek yığında, soldan sağa oynar; yığın tepside büyür küçülür, sonunda deliklere geçer
  planDizi(f,I){const P=[],Y=[],yig=[],q=k=>this.konum(f,k),cap=f.payda||20,ad=f.payda?"dilim":"çakıl",c=f.den[f.den.length-1].c,x0=this.px(f,0);let t=0,neden="",son=0;
    const gel=(n,kx,ton)=>{for(let i=0;i<n;i++){const j=yig.length,yr=j>=cap,D=yr?{x:x0-50+(j-cap)%6*17,y:this.GY-3-Math.floor((j-cap)/6)*8}:this.tepsi(f,j),o={ton,yer:yr?1:0,x:D.x,y:D.y,d:[[t+i*4,kx,35],[t+i*4+18,D.x,D.y]]};P.push(o);yig.push(o)}t+=n*4+22;Y.push([t,yig.length,x0])};
    gel(f.den[0].s1,q(0).m,0);
    for(let k=0;k<f.den.length&&!neden;k++){const n=f.den[k].s2,kx=q(k).n;if(I[k]==="+"){gel(n,kx,(k+1)%2);if(yig.length>cap)neden=f.payda?"Bir bütün doldu, dilimler taştı.":"Tepsi doldu, çakıllar taştı."}
      else{const g=Math.min(n,yig.length);if(n>yig.length)neden=ek(yig.length,"den")+" "+n+" çıkmaz.";for(let i=0;i<g;i++){const o=yig.pop();o.d.push([t+i*5,o.x,o.y],[t+i*5+18,kx,35]);o.git=t+i*5+18}t+=g*5+22;Y.push([t,yig.length,x0])}}
    son=yig.length;if(!neden&&!son)neden="Tepside hiç "+ad+" kalmadı.";
    if(!neden){yig.forEach((o,i)=>{const D=i<c?this.delik(f,0,i):{x:this.px(f,1)-78+((i-c)*17+((i-c)*7)%11)%94,y:this.GY-3-Math.floor((i-c)/6)*8,yer:1};o.d.push([t+i*4,o.x,o.y],[t+i*4+20,D.x,D.y]);o.yer=D.yer});t+=son*4+26;Y.push([t,son,342])}
    return{P,Y,sure:t,son,neden,tep:!!neden,dogru:!neden&&son===c}},
  // büyük sayılar: iki sayı işaretin üstünde birleşir, sonuç yüzlük, onluk, birlik çakıl olarak yuvalara iner
  planOn(f,k,o,gelen){const e=f.den[k],tep=f.gizli&&k===0,m=gelen==null?e.s1:gelen,n=e.s2,q=this.konum(f,k),kx=gelen==null?q.m:this.px(f,0)+20,ky=gelen==null?q.y:120,P=[],Y=[],v=tkSonuc(o,m,n);let t=0,neden="",son=-1;
    const git=(w,x,y)=>{let i=0;tkBas(w).forEach((d,b)=>{for(let j=0;j<d;j++,i++)P.push({ton:2-b,k:.8,d:[[t+i*3,x,y],[t+i*3+18,q.o,q.y]],git:t+i*3+18})});return i*3+16};
    Y.push([0,m]);t=Math.max(git(m,kx,ky),git(n,q.n,q.y));
    if(v==null)neden=m+" çakıl "+n+" eşit öbeğe bölünmüyor.";else if(v<0)neden=ek(m,"den")+" "+n+" çıkmaz.";else if(v===0)neden="Hiç çakıl kalmadı.";else if(v>999)neden="Çakıllar 1000'e ulaştı, kapıya sığmadı.";
    const ek2=[];if(!neden){son=v;let i=0,h=0;const c=tep?null:tkBas(e.c),V=tkBas(v);V.forEach((d,b)=>{for(let j=0;j<d;j++,i++){const yr=!tep&&j>=c[b],D=tep?{x:this.px(f,0)+(j-(d-1)/2)*Math.min(20,84/Math.max(1,d-1)),y:102+b*21}:yr?{x:this.px(f,k)-72+(h++*17)%100,y:this.GY-4}:{x:this.px(f,k)-27+j*21.5,y:104+b*21};P.push({ton:2-b,yer:yr?1:0,d:[[t+i*4,q.o,q.y],[t+i*4+20,D.x,D.y]]})}if(c)for(let j=d;j<c[b];j++)ek2.push({x:this.px(f,k)-27+j*21.5,y:104+b*21})});t+=i*4+28;Y.push([t,v])}
    return{o,P,Y,sure:t+10,son,neden,tep,eksik:ek2,dogru:tep?!neden:v===e.c}},
  gozDelik(f){return f.den.length===1?{x:88,y:123,r:29}:{x:190,y:122,r:22}},
  delik(f,k,i){if(f.dizi)k=f.den.length-1;if(f.onluk){const[b,j]=tkHane(f.den[k].c,i);return{x:this.px(f,k)-27+j*21.5,y:104+b*21,b}}const c=f.payda||f.den[k].c,R=Math.ceil(c/5),r2=Math.floor(i/5),kac=r2===R-1?c-(R-1)*5:5;return{x:this.px(f,k)+(i%5-(kac-1)/2)*21.5,y:121+(r2-(R-1)/2)*21.5}},
  tab(f,k){if(f.dizi)return{x:8,y:5,w:364,h:57};const w=f.den.length===1?230:180;return{x:(f.den.length===1?190:this.px(f,k))-w/2,y:5,w,h:57}},
  konum(f,k){if(f.dizi){const K=f.den.length,x0=190-(92+K*78)/2;return{m:x0+17,o:x0+56+k*78,n:x0+95+k*78,es:x0+45+K*78,c:x0+74+K*78,y:35,g:1}}if(f.onluk){const b=this.tab(f,k);return{m:b.x+22,o:b.x+61,n:b.x+98,es:b.x+122,c:b.x+154,y:b.y+30,g:.9}}const b=this.tab(f,k),e=f.den[k],g=f.den.length===1?1.22:1;return{m:b.x+b.w*.125,o:b.x+b.w*.355,n:b.x+b.w*.555,es:b.x+b.w*.69,c:b.x+b.w*.857,y:b.y+30,g}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.cz=f.den.map(()=>({}));S.ak=0;S.an=null;S.okT=null;S.zem=null;S.yol=null;S.toz=[];S.bas=S.t;S.degis=null;
    A.btn("↩ Sil",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);ses("pop");return}S.cz[S.ak]={};S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);return}const I=S.cz.map(c=>this.isr(f,c)),b=S.cz.findIndex(c=>!Object.values(c).some(Boolean)),h=I.findIndex(v=>!v);
      if(b>=0){S.ak=b;soyle(S,f.den.length>1&&S.cz.some(c=>Object.values(c).some(Boolean))?"Öbür işaret de eksik. Onu da kazı.":"Önce taşa bir işaret kazı.");return}
      if(h>=0){S.ak=h;soyle(S,f.ops?"Bu artı ya da eksi olmadı. Sil, yeniden kazı.":"Bu bir işaret olmadı. Sil, yeniden kazı.");return}
      S.msg=null;const E=[],bas=[0];if(f.dizi){const p=this.planDizi(f,I);E.push(p);bas.push(p.sure+10)}else for(let k=0;k<f.den.length;k++){const p=this.plan(f,k,I[k],f.gizli&&k?E[0].son:null);E.push(p);bas.push(bas[k]+p.sure+10);if(!p.dogru)break}S.an={t0:S.t,E,bas,bitti:false,son:E.map(()=>-1)}},"")},
  // yanlıştan sonra: tabletlere yeni işlem yazılır, sonraki kapılar bu sayıdan sürer
  yenile(S,y){if(y==null)y=kilitVardi(S);const f=S.f;S.an=null;S.msg=null;S.ak=0;S.yol=null;try{y=!!(y&&f.tk&&tkYenile(f))}catch(e){y=false;zbErr("tablet yenile",e)}S.cz=f.den.map(()=>({}));S.zem=null;S.degis=y?S.t:null},
  // kazınan işlemin çakıl planı: her çakıl [t,x,y] duraklarından geçer
  plan(f,k,o,gelen){if(f.onluk)return this.planOn(f,k,o,gelen);const e=f.den[k],tep=f.gizli&&k===0,m=gelen==null?e.s1:gelen,n=e.s2,q0=this.konum(f,k),q=gelen==null?q0:Object.assign({},q0,{m:this.px(f,0)+20,my:128}),P=[],Y=[],c=tep?99:e.c,D=i=>tep?{x:this.px(f,0)+(i%5-2)*20,y:104+Math.floor(i/5)*17}:i<c?this.delik(f,k,i):{x:o==="÷"&&m>30?this.px(f,k)+(n===2?-38:Math.min(34,31*n-108))+((i-c)*17+((i-c)*7)%11)%Math.max(14,n===2?76:148-31*n):this.px(f,k)+((i-c)*17+((i-c)*7)%11)%94-78,y:this.GY-3-Math.floor((i-c)/6)*8,yer:1};let t=0,son=0,neden="";const topl=o==="+"?m+n:o==="−"?m:o==="×"?m*n:Math.floor(m/n),cap=tep?topl>30?20:null:topl>c+14?c+14:null;
    const uc=(i,kay,t0,ton)=>{const cok=cap!=null&&i>=cap,d=D(cok?tep?i%20:c+(i-c)%14:i),p={ton,d:[[t0,kay,kay===q.m&&q.my||q.y],[t0+18,d.x,d.y]],yer:d.yer};if(cok)p.git=t0+18;P.push(p)};
    if(o==="+"){for(let i=0;i<m;i++)uc(i,q.m,t+i*4,0);t+=m*4+20;Y.push([t,m]);for(let i=0;i<n;i++)uc(m+i,q.n,t+i*4,1);t+=n*4+20;son=m+n;Y.push([t,son])}
    else if(o==="−"){for(let i=0;i<m;i++)uc(i,q.m,t+i*3,0);t+=m*3+22;Y.push([t,m]);const g=Math.min(m,n);for(let i=0;i<g;i++){const p=P[m-1-i];p.d.push([t+i*5,p.d[1][1],p.d[1][2]],[t+i*5+18,q.n,q.y]);p.git=t+i*5+18}t+=g*5+22;son=m-g;if(n>m)neden=ek(m,"den")+" "+n+" çıkmaz.";Y.push([t,son])}
    else if(o==="×"){const top=m*n,sn=Math.min(top,44);for(let g=0;g<m;g++){for(let j=0;j<n;j++){const i=g*n+j;if(i<sn)uc(i,q.n,t+j*2,g%2)}t+=m>30?3:n*2+16;Y.push([t,(g+1)*n])}t+=8;son=top}
    else{const pay=Math.floor(m/n),kb=[];for(let g=1;g<n;g++)kb.push({x:this.px(f,k)-(n===2?66:78)+(g-1)*Math.min(31,124/Math.max(1,n-2)),y:this.GY-9});const an2=m%n;for(let i=0;i<m;i++){const g=i%n,j=Math.floor(i/n);if(g===0)uc(j,q.m,t+i*4,0);else{const b=kb[g-1],cok=m>30&&j>=6,p={ton:1,k:.72,d:[[t+i*4,q.m,q.my||q.y],[t+i*4+18,b.x+(j%2?5:-5),b.y-4-Math.floor((cok?j%6:j)/2)*6]]};if(cok)p.git=t+i*4+18;P.push(p)}}t+=m*4+24;son=an2?-1:pay;if(an2)neden=m+" çakıl "+n+" eşit öbeğe bölünmüyor.";Y.push([t,an2?0:pay]);return{o,P,Y,sure:t,son,neden,kase:kb,kn:m>30&&!an2?pay:0,cap,capX:this.px(f,k),tep,dogru:tep?!an2:son===c}}
    return{o,P,Y,sure:t,son,neden,cap,capX:this.px(f,k),tep,dogru:tep?!neden&&son>0:son===c}},
  cizgi:{h:[-42,0,42,0],v:[0,-42,0,42],d1:[-31,-31,31,31],d2:[-31,31,31,-31]},
  down(p,S){if(S.locked||(S.an&&!S.an.bitti))return;const f=S.f;ipucuKapat();if(S.an){this.yenile(S);return}
    for(let k=0;k<f.den.length;k++)if(f.dizi?p.y<66&&Math.abs(p.x-this.konum(f,k).o)<23:hit(p,this.tab(f,k),2)){if(S.ak!==k)ses("pop");S.ak=k;S.an=null;S.msg=null;return}
    if(Math.abs(p.x-this.LX)<70&&Math.abs(p.y-this.LY)<70){S.an=null;S.msg=null;S.yol=[{x:p.x,y:p.y}]}},
  move(p,S){if(!S.yol)return;S.yol.push({x:p.x,y:p.y});if(S.yol.length>60)S.yol.shift();if(S.t%2<1)S.toz.push({x:p.x,y:p.y,t:S.t,v:Math.random()*2-1})},
  up(p,S){const L=S.yol;if(!L)return;S.yol=null;const A0=L[0],B0=L[L.length-1],dx=B0.x-A0.x,dy=B0.y-A0.y,c=S.cz[S.ak],rx=(A0.x-this.LX)/1.18,ry=(A0.y-this.LY)/1.18;let k=null,tik=false;
    if(Math.hypot(dx,dy)>=22)k=Math.abs(dy)<.42*Math.abs(dx)?"h":Math.abs(dx)<.42*Math.abs(dy)?"v":dx*dy>0?"d1":"d2";
    else{tik=true;if(Math.abs(rx)<19&&Math.abs(ry)>7&&Math.abs(ry)<49&&!c.v)k="n";else{let uz=15;for(const z in this.cizgi){const q=this.cizgi[z],t=clamp((rx*q[2]+ry*q[3])/(q[2]*q[2]+q[3]*q[3]),-1,1),d=Math.hypot(rx-t*q[2],ry-t*q[3]);if(Math.hypot(rx,ry)>15&&d<uz){uz=d;k=z}}}}
    if(k&&S.f.ops&&k!=="h"&&k!=="v"){soyle(S,"Çizgiyi yatay ya da dikey çek.");return}
    if(!k){soyle(S,"Parmağınla taşın üstünde bir çizgi çek.");return}
    c[k]=tik?!c[k]:true;ses("pop");for(let i=0;i<8;i++)S.toz.push({x:this.LX+(Math.random()-.5)*70,y:this.LY+(Math.random()-.5)*50,t:S.t,v:Math.random()*2-1})},
  kazi(x,cx,cy,k,c,soluk,iki){x.save();x.translate(cx,cy);x.scale(k,k);x.lineCap="round";const ciz=(q)=>{x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[2],q[3]);x.stroke()};
    if(soluk){x.strokeStyle="rgba(70,55,30,.2)";x.lineWidth=7;for(const z in this.cizgi)if(!iki||z.length===1)ciz(this.cizgi[z]);x.fillStyle="rgba(70,55,30,.2)";(iki?[]:[-24,24]).forEach(y=>{x.beginPath();x.arc(0,y,7.5,0,PI2);x.fill()})}
    const kat=(col,w,oy)=>{x.strokeStyle=col;x.fillStyle=col;x.lineWidth=w;x.save();x.translate(0,oy);for(const z in this.cizgi)if(c[z])ciz(this.cizgi[z]);if(c.n)[-24,24].forEach(y=>{x.beginPath();x.arc(0,y,w*.62,0,PI2);x.fill()});x.restore()};
    kat("rgba(255,255,255,.75)",13,2);kat("#3b2a14",12,0);x.restore()},
  cakil(x,cx,cy,ton,k){const w=9.6*(k||1);x.save();x.fillStyle="rgba(30,20,5,.3)";x.beginPath();x.ellipse(cx+.6,cy+2,w,w*.86,0,0,PI2);x.fill();const g=x.createRadialGradient(cx-w*.35,cy-w*.4,1,cx,cy,w*1.1);g.addColorStop(0,ton===2?"#efdcff":ton?"#ffe3a3":"#d9f0ff");g.addColorStop(1,ton===2?"#8a55c8":ton?"#e08a2e":"#4f8fc0");x.fillStyle=g;x.beginPath();x.ellipse(cx,cy,w,w*.88,0,0,PI2);x.fill();x.strokeStyle=ton===2?"#5b2f94":ton?"#a85a12":"#2f6690";x.lineWidth=1.2;x.stroke();x.restore()},
  dilim(x,cx,cy,ton,w){x.save();x.translate(cx,cy);const g=x.createLinearGradient(0,-8,0,8);g.addColorStop(0,ton?"#ffe3a3":"#d9f0ff");g.addColorStop(1,ton?"#e08a2e":"#4f8fc0");x.fillStyle=g;x.beginPath();x.roundRect(-9.4,-(w||8),18.8,(w||8)*2,4);x.fill();x.strokeStyle=ton?"#a85a12":"#2f6690";x.lineWidth=1.3;x.stroke();x.restore()},
  zemin(x,W,H){let g=x.createLinearGradient(0,0,0,this.GY);g.addColorStop(0,"#5d4a3c");g.addColorStop(1,"#7a6350");x.fillStyle=g;x.fillRect(0,0,W,this.GY+4);
    x.fillStyle="rgba(40,28,18,.28)";[[20,30,60],[330,20,70],[150,90,90],[260,130,60],[40,130,70],[360,110,50]].forEach((q,i)=>{x.beginPath();x.ellipse(q[0],q[1],q[2],q[2]*.42,i*.7,0,PI2);x.fill()});
    // kapı boşluğu: karanlık geçit
    x.fillStyle="#241a12";x.beginPath();x.moveTo(8,this.GY);x.lineTo(12,84);x.quadraticCurveTo(14,68,34,67);x.lineTo(346,67);x.quadraticCurveTo(366,68,368,84);x.lineTo(372,this.GY);x.closePath();x.fill();
    g=x.createLinearGradient(0,this.GY,0,H);g.addColorStop(0,"#b98e5c");g.addColorStop(1,"#8f6a40");x.fillStyle=g;x.fillRect(0,this.GY,W,H-this.GY);x.fillStyle="rgba(70,45,20,.25)";for(let i=0;i<24;i++){x.beginPath();x.ellipse((i*97+20)%W,this.GY+12+(i*53)%120,3+i%3,1.6,0,0,PI2);x.fill()}},
  kapi(x,f,S,dy){const Y=69,H2=this.GY-Y;x.save();x.beginPath();x.rect(0,Y-3,380,H2+3);x.clip();x.translate(0,dy);const g=x.createLinearGradient(0,Y,0,Y+H2);g.addColorStop(0,"#b7ab98");g.addColorStop(1,"#94876f");x.fillStyle=g;x.beginPath();x.roundRect(14,Y,352,H2+20,16);x.fill();x.strokeStyle="#5f5442";x.lineWidth=2.5;x.stroke();x.strokeStyle="rgba(70,60,45,.35)";x.lineWidth=1.6;[[30,92,52,86,60,100],[336,150,322,160,334,170],[186,74,192,90,186,104]].forEach(q=>{if(f.den.length===1&&q[0]===186)return;x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[2],q[3]);x.lineTo(q[4],q[5]);x.stroke()});
    {const q=this.gozDelik(f),no=f.no,h=[30,46,66,92][no],b=sprBoy("dino_p",h,{yon:"h"}),sal=Math.sin(S.t/19)*4,yk=no<2;x.save();x.beginPath();x.arc(q.x,q.y,q.r,0,PI2);x.fillStyle="#2a1f16";x.fill();x.clip();const g2=x.createRadialGradient(q.x,q.y,2,q.x,q.y,q.r);g2.addColorStop(0,"rgba(255,210,130,.55)");g2.addColorStop(1,"rgba(255,210,130,.1)");x.fillStyle=g2;x.fillRect(q.x-q.r,q.y-q.r,q.r*2,q.r*2);if(yk)dn(x,"dino_p",q.x+sal,q.y+h*.5+2,h*.92,{golge:false,zip:Math.abs(Math.sin(S.t/11))*4});else dn(x,"dino_p",q.x+b.w*.33+sal,q.y+h*.86+Math.sin(S.t/13)*2.5,h,{golge:false});x.restore();x.save();x.strokeStyle="#5f5442";x.lineWidth=5;x.beginPath();x.arc(q.x,q.y,q.r+1,0,PI2);x.stroke();x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=1.4;x.beginPath();x.arc(q.x,q.y,q.r+3.5,.4,Math.PI-.4);x.stroke();x.restore()}
    if(f.gizli){const cx=this.px(f,0);x.fillStyle="rgba(40,28,15,.3)";x.beginPath();x.roundRect(cx-56,93,114,68,12);x.fill();x.fillStyle="#a8692f";x.beginPath();x.roundRect(cx-57,90,114,68,12);x.fill();x.strokeStyle="#6b3d14";x.lineWidth=2.4;x.stroke();x.fillStyle="#c98d4f";x.beginPath();x.roundRect(cx-51,95,102,58,9);x.fill();if(f.payda)for(let i=0;i<f.payda;i++){const d=this.tepsi(f,i);x.strokeStyle="rgba(90,50,15,.75)";x.lineWidth=1.3;x.beginPath();x.roundRect(d.x-9.4,d.y-8,18.8,16,4);x.stroke()}if(!S.an)yazK(x,"?",cx,125+Math.sin(S.t/12)*2,30,"#fff7e0","#7a451a",5)}
    f.den.forEach((e,k)=>{if(f.gizli&&k<f.den.length-1)return;if(f.onluk)["100","10","1"].forEach((t,b)=>{if(tkBas(e.c)[b])yaz(x,t,this.px(f,k)-42,104.5+b*21,17.2,["#4a2380","#7a3c06","#1f4f78"][b],"900","right")});
      if(f.payda){for(let i=0;i<f.payda;i++){const d=this.delik(f,k,i),bos=i<e.c;x.fillStyle=bos?"#4d4231":"#c9bda6";x.beginPath();x.roundRect(d.x-10,d.y-10,20,20,4);x.fill();x.strokeStyle=bos?"rgba(255,255,255,.4)":"#8b7d64";x.lineWidth=1.3;x.stroke()}return}
      for(let i=0;i<(f.onluk?tkBas(e.c).reduce((a,b)=>a+b,0):e.c);i++){const d=this.delik(f,k,i);x.fillStyle="#4d4231";x.beginPath();x.arc(d.x,d.y,10,0,PI2);x.fill();x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=1.3;x.beginPath();x.arc(d.x,d.y+.8,10,.3,Math.PI-.3);x.stroke()}});x.restore()},
  draw(x,S,A){kapanis(S,y=>this.yenile(S,y));const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.3:1,an=S.an,el=an?S.t-an.t0:0,GY=this.GY,no=f.no,K=f.den.length;
    if(an&&!an.bitti&&el>an.bas[an.E.length]+6){an.bitti=true;const y=an.E.findIndex(p=>!p.dogru);if(y<0){S.okT=S.t;A.done()}else{S.ak=y;const p=an.E[y],e=f.dizi?f.den[f.den.length-1]:f.den[y];soyle(S,p.neden||(p.tep?"Tepsiye hiç çakıl gelmedi.":f.payda?p.son<e.c?"Dilimler yetmedi, boş yuva kaldı.":"Dilimler yuvalara sığmadı, yere düştü.":p.son<e.c?"Çakıllar yetmedi, boş delik kaldı.":"Çakıllar deliklere sığmadı, yere düştü."));A.fail()}}
    zeminOnb(S,"zem",x,W,H,y=>this.zemin(y,W,H));
    const in2=ok?yum((S.t-S.okT-8)/46):0;
    // geçidin içi: yavrunun gölgesi her kapıda yaklaşır; son kapıda kendisi çıkar
    const YH=[26,40,58,64][no],yz=Math.abs(Math.sin(S.t/13))*5*a;
    if(in2>.05){const g=x.createRadialGradient(190,130,6,190,130,120);g.addColorStop(0,"rgba(255,214,130,"+.8*in2+")");g.addColorStop(1,"rgba(255,214,130,0)");x.fillStyle=g;x.fillRect(12,68,356,GY-68);if(no<3){const by=GY-4-(3-no)*5;dn(x,"dino_p",190,by,YH,{golge:false,al:in2,sag:Math.sin(S.t/40)>0,zip:yz});const kb2=Math.max(23,YH*.6);[[-.55,.02],[.5,.04],[0,.1]].forEach((q,i)=>sprG(x,"hr_rock",190+q[0]*YH*.95,by+4+q[1]*YH,kb2,{yon:"w",al:in2,flip:i===1}))}}
    if(in2<1)this.kapi(x,f,S,in2*118+(ok&&in2<1?Math.sin(S.t*1.7)*1.2*a:0));
    // tabletler: sayılar ve işaret boşluğu
    f.den.forEach((e,k)=>{const b=this.tab(f,k),q=this.konum(f,k),sec=S.ak===k&&!ok&&K>1,kot=an&&an.bitti&&!ok&&an.E[f.dizi?0:k]&&!an.E[f.dizi?0:k].dogru;if(!f.dizi||!k){x.save();x.fillStyle="rgba(20,12,5,.35)";x.beginPath();x.roundRect(b.x+1,b.y+4,b.w,b.h,12);x.fill();const g=x.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,"#efe4cc");g.addColorStop(1,"#d6c6a2");x.fillStyle=g;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,12);x.fill();x.strokeStyle=kot?"#ff6b00":ok?"#1f7a55":sec?"#7c5cff":"#7d6b49";x.lineWidth=kot||sec&&!f.dizi||ok?4:2.4;if(f.dizi&&!kot&&!ok)x.strokeStyle="#7d6b49";x.stroke();x.restore()}
      const fs=27*q.g;const sil=X=>{x.save();x.fillStyle="#b9a77e";x.beginPath();x.ellipse(X,q.y,17,16,0,0,PI2);x.fill();x.strokeStyle="rgba(90,70,35,.55)";x.lineWidth=1.8;for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(X-12+Math.abs(i)*2,q.y+i*5+3);x.lineTo(X+12-Math.abs(i)*2,q.y+i*5-3);x.stroke()}x.restore()};if(f.dizi){if(!k)this.say(x,f,e.s1,q.m,q.y,fs);this.say(x,f,e.s2,q.n,q.y,fs);if(k===K-1){yaz(x,"=",q.es,q.y-1,fs*.9,"#3b2a14","900");this.say(x,f,e.c,q.c,q.y,fs)}}else{if(f.gizli&&k===1&&!ok)sil(q.m);else yaz(x,e.s1,q.m,q.y,f.onluk?tkFs(e.s1,fs):fs,"#3b2a14","900");yaz(x,e.s2,q.n,q.y,f.onluk?tkFs(e.s2,fs):fs,"#3b2a14","900");yaz(x,"=",q.es,q.y-1,fs*.9,"#3b2a14","900");if(f.gizli&&k===0&&!ok)sil(q.c);else yaz(x,e.c,q.c,q.y,f.onluk?tkFs(e.c,fs):fs,"#3b2a14","900")}
      const r3=18.5*q.g,dolu=Object.values(S.cz[k]).some(Boolean);x.save();x.fillStyle=dolu?"#c9b68c":"#fff7e0";x.beginPath();x.roundRect(q.o-r3,q.y-r3,r3*2,r3*2,8);x.fill();x.strokeStyle=S.ak===k&&!ok?"#7c5cff":"#7d6b49";x.lineWidth=S.ak===k&&!ok?3:2;if(!dolu)x.setLineDash([5,4]);x.stroke();x.restore();if(dolu)this.kazi(x,q.o,q.y,q.g*.34,S.cz[k]);else yaz(x,"?",q.o,q.y+1,22*q.g,"#7c5cff","900")});
    // çakıllar
    if(an&&!ok||ok&&in2<1){const dy=ok?in2*118:0;x.save();if(ok){x.beginPath();x.rect(0,0,W,GY);x.clip()}an.E.forEach((p,k)=>{const t=el-an.bas[k];(p.kase||[]).forEach(b=>{if(t<-4)return;x.fillStyle="#8a5a2c";x.beginPath();x.moveTo(b.x-15,b.y-6);x.quadraticCurveTo(b.x,b.y+13,b.x+15,b.y-6);x.closePath();x.fill();x.strokeStyle="#5d3616";x.lineWidth=1.5;x.stroke()});
        p.P.forEach(c=>{const d=c.d;if(t<d[0][0]||(c.git&&t>c.git))return;let X=d[d.length-1][1],Y=d[d.length-1][2];for(let i=0;i<d.length-1;i++)if(t>=d[i][0]&&t<d[i+1][0]){const u=yum((t-d[i][0])/(d[i+1][0]-d[i][0])),ay=Math.hypot(d[i+1][1]-d[i][1],d[i+1][2]-d[i][2])>4;X=ara(d[i][1],d[i+1][1],u);Y=ara(d[i][2],d[i+1][2],u)-(ay?Math.sin(u*Math.PI)*14:0);break}if(f.payda)this.dilim(x,X,Y+(c.yer?0:dy),c.ton);else this.cakil(x,X,Y+(c.yer?0:dy),c.ton,c.k)});
        const y=p.Y.filter(z=>t>=z[0]-4).length-1;if(!ok&&y>=0){const fz=p.cap!=null?p.Y[y][1]-p.cap:0;if(fz>0)hap(x,"+"+fz,p.capX+(p.tep?0:p.kn?70:44),GY-(p.tep?5:9),17.2,"#e8590c","#fff");}if(y>=0&&y!==an.son[k]&&!an.bitti){an.son[k]=y;tin(420+y*70)}
        if(y>=0&&!ok){const b=this.px(f,k),son=an.bitti||t>=p.sure,yl=son&&!p.dogru;if(an.E.every(z=>z.dogru))hap(x,p.Y[y][1]+(f.payda?" dilim":" çakıl"),p.Y[y][2]!=null?Math.min(p.Y[y][2],332):b+(K===1?92:p.tep?0:f.onluk?38:58),p.tep||p.Y[y][2]===96?GY-10:GY-14+(f.onluk?4:0),17.2,yl?"#e8590c":son&&!p.tep?"#1f7a55":"#3b2a14","#fff")}
        if(an.bitti&&!p.dogru&&!ok&&!p.tep)for(const d of p.eksik||tkAra(Math.max(0,p.son),f.den[f.dizi?K-1:k].c).map(i=>this.delik(f,k,i))){x.save();x.globalAlpha=nabiz(S);x.strokeStyle="#ffd43b";x.lineWidth=3;x.beginPath();x.arc(d.x,d.y,10,0,PI2);x.stroke();x.restore()}});x.restore()}
    // kapı numarası
    if(in2<.5)hap(x,no+1+". kapı",K===1?88:190,82,17.2,"#4d4231","#fff");
    // kazı taşı
    {const cx=this.LX,cy=this.LY,s=64;x.save();x.fillStyle="rgba(40,25,10,.35)";x.beginPath();x.roundRect(cx-s+2,cy-s+5,s*2,s*2,20);x.fill();const g=x.createLinearGradient(0,cy-s,0,cy+s);g.addColorStop(0,"#e4d8bd");g.addColorStop(1,"#c2b089");x.fillStyle=g;x.beginPath();x.roundRect(cx-s,cy-s,s*2,s*2,20);x.fill();x.strokeStyle="#7c5cff";x.lineWidth=ok?0.01:3;x.stroke();x.restore();this.kazi(x,cx,cy,1.18,S.cz[S.ak],!ok,f.ops);
      if(S.yol&&S.yol.length>1){x.save();x.strokeStyle="rgba(59,42,20,.55)";x.lineWidth=9;x.lineCap="round";x.lineJoin="round";x.beginPath();S.yol.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.stroke();x.restore()}
      S.toz=S.toz.filter(p=>S.t-p.t<26);S.toz.forEach(p=>{const u=(S.t-p.t)/26;x.save();x.globalAlpha=1-u;x.fillStyle="#f6ecd2";x.beginPath();x.arc(p.x+p.v*u*18,p.y+u*u*26,2.2,0,PI2);x.fill();x.restore()});
      // taş kalem: parmağın ucunda; başta yatay çizgiyi gösterir
      let kx=cx+58,ky=cy+50;const bos=!Object.values(S.cz[S.ak]).some(Boolean);if(S.yol){const p=S.yol[S.yol.length-1];kx=p.x;ky=p.y}else if(bos&&!an&&!ok){const e=yum((S.t%110)/60);kx=ara(cx-46,cx+46,e);ky=cy;x.save();x.globalAlpha=.4;x.strokeStyle="#7c5cff";x.lineWidth=8;x.lineCap="round";x.beginPath();x.moveTo(cx-46,cy);x.lineTo(kx,cy);x.stroke();x.restore()}
      x.save();x.translate(kx,ky);x.rotate(-.72);const g2=x.createLinearGradient(0,-8,0,8);g2.addColorStop(0,"#9aa4b2");g2.addColorStop(1,"#5b6472");x.fillStyle=g2;x.strokeStyle="#39404b";x.lineWidth=1.6;x.beginPath();x.moveTo(0,0);x.lineTo(13,-7);x.lineTo(44,-9);x.lineTo(50,0);x.lineTo(43,8);x.lineTo(12,6);x.closePath();x.fill();x.stroke();x.strokeStyle="rgba(255,255,255,.5)";x.beginPath();x.moveTo(12,-3);x.lineTo(42,-5);x.stroke();x.fillStyle="#c9ced6";x.beginPath();x.moveTo(0,0);x.lineTo(13,-7);x.lineTo(12,6);x.closePath();x.fill();x.fillStyle="#8a5526";[24,31].forEach(q=>{x.beginPath();x.roundRect(q,-9.6,4.6,18.4,2);x.fill()});x.restore()}
    // anne ve (son kapıda) yavru
    const uz=an&&an.bitti&&!ok;uzunDino(x,"dino_p",325,310,108,(uz?74:98)+Math.sin(S.t/(ok?7:19))*(ok?5:7)*a,{zip:ok?Math.abs(Math.sin((S.t-S.okT)/8))*6*a:0});
    if(ok&&no===3){const u=yum((S.t-S.okT-40)/40);if(u>0){dn(x,"dino_p",ara(190,232,u),ara(GY-2,310,u),ara(46,58,u),{sag:true,zip:Math.abs(Math.sin((S.t-S.okT)/7))*7*a});if(u>=1)ucus(x,"e_2665",322,188,S.t-S.okT-80,2,21)}}
    else if(!ok&&!an)balon(x,268,212,["Yavrum içeride!","Sesini duydum!","Çok yaklaştık!","Son kapı!"][no],132,"sag",17.2);
    if(ok&&f.dizi)ozet(x,tkYaz(f),f.payda?190:no===3?190:216,f.payda?82:no===3?196:206,17.2);else if(ok)f.den.forEach((e,k)=>ozet(x,e.s1+" "+e.op+" "+e.s2+" = "+e.c,K===1?212:203,K===1?226:200+k*32-(no===3?6:0),17));
    yerSerit(x,W,H,{h:54,ow:51,renk:["#a47d4e","#7d5b35"],soz:sozSec(S,ok,["Kapı açıldı, yavru daha yakında!","Bir kapı daha açıldı!","Geriye son kapı kaldı!","Yavru annesine kavuştu!"][no],an&&!an.bitti?f.payda?"Dilimler yuvalara yerleşiyor…":"Çakıllar deliklere yerleşiyor…":!Object.values(S.cz[S.ak]).some(Boolean)?(S.degis!=null&&S.cz.every(c=>!Object.values(c).some(Boolean))?(f.dizi?"Tabletin":"Tabletlerin")+" yazısı değişti! Yeniden bul.":"Taş kalemi sürükle, çizgi kazı."):this.isr(f,S.cz[S.ak])?(K>1&&S.cz.some(c=>!this.isr(f,c))?f.dizi?"Şimdi boş kutuya dokun.":"Şimdi öbür tablete dokun.":f.payda?"Yuvalar tam dolar mı? Hesapla.":"Delikler tam dolar mı? Hesapla."):"Çizgiler henüz bir işaret olmadı."),mood:ok?"wow":uz?"sad":"happy",hop:ok?S.t-S.okT:0})}};
const TK_OP=["+","−","×","÷"];
// sınıf ayarı: op: işaretler, en: en büyük sayı, n(o): ikinci sayının aralığı, bas(r): ilk sayı, cift[k]: kapıdaki iki işaretin seçenekleri, yazi[k](den)
const TKS={};
// m'den başlayan tek işlem; yalnız bir işaret tutar
function tkAdim(r,B,m,o){const L=[],[a,b]=B.nler?[0,0]:B.n(o);for(const n of B.nler?B.nler(o,m):tkAra(a,b+1)){const c=tkSonuc(o,m,n);if(c==null||c<2||c>B.en)continue;if(B.op.filter(z=>tkSonuc(z,m,n)===c).length>1)continue;L.push({s1:m,s2:n,c,op:o})}return L.length?sec(r,L):null}
const tkAd=e=>e.s1+e.op+e.s2;
function tkCoz(B,D){let k=0;B.op.forEach(o1=>{const v=tkSonuc(o1,D[0].s1,D[0].s2);if(v==null||v<1)return;B.op.forEach(o2=>{if(tkSonuc(o2,v,D[1].s2)===D[1].c)k++})});return k}
// k. kapı: m sayısından süren iki işlem; kul: günün kullanılmış işlemleri
function tkKapi(r,B,k,m,kul){if(B.kac)return tkKapiDizi(r,B,k,m,kul);const giz=k>=(B.giz==null?3:B.giz);for(let d=0;d<120;d++){const P=sec(r,B.cift[k]),e=tkAdim(r,B,m,P[0]);if(!e)continue;const g=tkAdim(r,B,e.c,P[1]);if(!g||g.c<B.az||g.c===m||kul.includes(tkAd(e))||kul.includes(tkAd(g)))continue;if(giz&&(g.c<4||tkCoz(B,[e,g])!==1))continue;if(B.uy&&!B.uy(e,g,giz))continue;return[e,g]}return null}
const tkTur=(id,k,den)=>Object.assign({tk:id,no:k,den,a:"kapi-"+k+"-"+den.map(tkAd).join("|"),ansTxt:den.map(e=>e.s1+" "+e.op+" "+e.s2+" = "+e.c).join(" ve "),celebMs:k===3?4400:3400},k>=(TKS[id].giz==null?3:TKS[id].giz)?{gizli:1}:null,TKS[id].onluk?{onluk:1}:null,TKS[id].kac?{dizi:1,gizli:1,ops:["+","−"],payda:TKS[id].d,ansTxt:tkYaz({den,payda:TKS[id].d})}:null,TKS[id].yazi[k](den));
function tkDevam(r,id,k,m,kul){const F=[];for(;k<4;k++){const D=tkKapi(r,TKS[id],k,m,kul);if(!D)return null;F.push(tkTur(id,k,D));kul=kul.concat(D.map(tkAd));m=D[D.length-1].c}return F}
// "büyüdüyse hep şu, küçüldüyse hep bu" kuralı en çok bir kapıda tutsun: kapıların istediği kurallar birbiriyle çelişir
const tkYon=D=>{const q={};for(const e of D){const y=e.op==="+"||e.op==="×"?"b":"k";if(q[y]&&q[y]!==e.op)return null;q[y]=e.op}return q};
const tkKural=F=>{const Q=F.map(f=>tkYon(f.den));for(let i=0;i<4;i++)for(let j=0;j<i;j++)if(Q[i]&&Q[j]&&!(Q[i].b&&Q[j].b&&Q[i].b!==Q[j].b||Q[i].k&&Q[j].k&&Q[i].k!==Q[j].k))return false;return true};
const tkUret=id=>function(r){const B=TKS[id];for(let d=0;d<3000;d++){if(B.paydalar)B.d=sec(r,B.paydalar);const F=tkDevam(r,id,0,B.bas(r),[]);if(F&&(B.kac?tkDizKural(F):tkKural(F)))return F}throw new Error("kapı yok")};
// tek sıra tablet: kac[k] işaret; bütün artı/eksi dizilişlerinden yalnız biri sonucu verir
function tkDizCoz(m,N,c,en){let k=0;for(let q=0;q<1<<N.length;q++){let v=m,ok=1;N.forEach((n,i)=>{v+=q>>i&1?n:-n;if(v<1||v>en)ok=0});if(ok&&v===c)k++}return k}
function tkKapiDizi(r,B,k,m,kul){const en=B.d||B.en[k],K=B.kac[k],[a,b]=B.n(k,en);for(let d=0;d<60;d++){let v=m;const D=[],N=[];for(let i=0;i<K;i++){const o=r()<.5?"+":"−",n=ri(r,a,b),c=o==="+"?v+n:v-n;if(c<1||c>en||N.includes(n)||c===m)break;D.push({s1:v,s2:n,c,op:o});N.push(n);v=c}if(D.length<K||v<3||v===en||N.includes(v)||kul.includes(tkAd(D[0]))||tkDizCoz(m,N,v,1e9)!==1)continue;return D}return null}
// "hep artı", "hep eksi", "bir artı bir eksi" gibi ezberler en çok bir kapıda tutar
const tkDizTip=D=>{const q=D.map(e=>e.op).join("");return["+++","−−−","+−+","−+−"].map(z=>z.slice(0,q.length)===q)},tkDizKural=F=>[0,1,2,3].every(i=>F.filter(f=>tkDizTip(f.den)[i]).length<2)&&new Set(F.map(f=>f.den.map(e=>e.op).join(""))).size===F.length;
function tkYenile(f){const r=Math.random,B=TKS[f.tk],k=f.no,es=f.den.map(tkAd);if(f.payda)B.d=f.payda;const t0=performance.now();for(let d=0;d<1500&&performance.now()-t0<140;d++){const D=tkKapi(r,B,k,k?f.den[0].s1:B.bas(r),es);if(!D)continue;const F=k<3?tkDevam(r,f.tk,k+1,D[D.length-1].c,(d<200?es:[]).concat(D.map(tkAd))):[];if(!F)continue;const y=tkTur(f.tk,k,D),G_=game&&game.facts;Object.assign(f,y);if(G_){if(G_[k]&&G_[k]!==f&&G_[k].tk===f.tk)Object.assign(G_[k],kopya(y));F.forEach((q,i)=>{const g=G_[k+1+i];if(g&&g.tk===f.tk)Object.assign(g,q)})}return true}return false}
// 2. sınıf (4 Şubat): dört işlem 20 içinde; çarpan ve bölen 2–5 (MAT.2.2.4, MAT.2.2.6)
TKS.tkal2={op:TK_OP,en:20,az:3,n:o=>o==="×"||o==="÷"?[2,5]:o==="+"?[3,9]:[2,9],bas:r=>ri(r,2,4),cift:[[["+","×"],["×","+"],["×","−"],["+","−"]],[["−","×"],["+","−"],["×","−"],["−","+"]],[["÷","×"],["÷","+"],["−","÷"],["+","÷"],["×","÷"]],[["÷","×"],["×","−"],["÷","+"],["−","÷"],["×","÷"],["−","+"],["+","−"]]],
  yazi:[()=>({t:"Eksik işaret",q:"Yavru mağarada kaldı. Eksik iki işareti taşa kazı, kapı açılsın.",hint:"Delikleri say. İki sayıdan o kadar çakılı hangi işaretle yaparsın?"}),
    ()=>({t:"Eksik işaret",q:"Arkada bir kapı daha var. İki işareti de kazı, delikler dolsun.",hint:"Sonuç ilk sayıdan küçükse çakıllar azalmış, büyükse çoğalmış demektir."}),
    ()=>({t:"Eksik işaret: bölme de var",q:"Bu kapıda çakıllar eşit paylaşılıyor da olabilir. Eksik iki işareti bul.",hint:"Sonuç küçükse çıkarmayı da bölmeyi de hesapla. Hangisi deliklere uyuyor?"}),
    D=>({t:"Eksik işaretler ve sayı",q:"Son kapıda aradaki sayı da silinmiş. İki işareti bul, delikler tam dolsun.",hint:"Sondan başla: "+D[1].c+" çakıl çıksın diye tepside kaç çakıl olmalı?"})]};
OYUN.tkal2={sinif:2,uret:tkUret("tkal2"),spec:()=>Object.assign({},TK,{bg:()=>{}})};
(Z.denet=Z.denet||{}).tkal2=(f,i,F)=>{if(i===3&&!tkKural(F))return"yön kuralı";for(const e of f.den){if(tkSonuc(e.op,e.s1,e.s2)!==e.c)return"işlem";if(["+","−","×","÷"].filter(z=>tkSonuc(z,e.s1,e.s2)===e.c).length!==1)return"iki işaret";if(e.c>20||e.s1>20||e.c<2)return"sayı "+e.s1+"→"+e.c}if(f.gizli){let c=0;["+","−","×","÷"].forEach(o1=>{const v=tkSonuc(o1,f.den[0].s1,f.den[0].s2);if(v==null||v<1)return;["+","−","×","÷"].forEach(o2=>{if(tkSonuc(o2,v,f.den[1].s2)===f.den[1].c)c++})});if(c!==1)return"gizli çözüm "+c}if(f.den[1]&&f.den[1].s1!==f.den[0].c)return"zincir";if(i&&f.den[0].s1!==F[i-1].den[F[i-1].den.length-1].c)return"zincir";return""};
gorev("tkal2","Eksik işareti kazı, kapı açılsın","🪨");
// 1. sınıf (5 Şubat): yalnız artı ve eksi, 20 içinde (MAT.1.2.1); işaretler hep birlikte aranır
TKS.tkal1={op:["+","−"],en:[12,15,20,20],kac:[2,2,2,3],n:k=>[[1,5],[2,7],[3,9],[2,7]][k],bas:r=>ri(r,4,8),
  yazi:[D=>({t:"Eksik işaretler: artı mı, eksi mi?",q:"Yavru mağarada kaldı. Eksik iki işareti taşa kazı, kapı açılsın.",hint:"Soldan başla. Çakıllar çoğalsın mı, azalsın mı? Sonunda "+D[D.length-1].c+" çakıl olmalı."}),
    D=>({t:"Eksik işaretler: artı mı, eksi mi?",q:"Arkada bir kapı daha var. Yeni işaretleri bul, delikler tam dolsun.",hint:"Bir işaret seç, ilk iki sayıyı hesapla. Sonra "+D[D.length-1].c+" olur mu diye bak."}),
    D=>({t:"Eksik işaretler: artı mı, eksi mi?",q:"Yavrunun sesi yakından geliyor. Sayılar büyüdü, iki işareti de bul.",hint:"Sondan başla: "+D[D.length-1].c+" olmadan hemen önce tepside kaç çakıl olabilir?"}),
    ()=>({t:"Üç eksik işaret",q:"Son kapıda üç işaret silinmiş. Üçünü de bul, yavru annesine kavuşsun.",hint:"Önce hepsi çoğalsaydı kaç olurdu, onu bul. Sonra hangileri azaltmış, dene."})]};
// 3. sınıf (4 Şubat): 1000'e kadar dört işlem; çakıllar yüzlük, onluk, birlik (MAT.3.2.1–3.2.3)
TKS.tkal3={op:TK_OP,en:999,az:12,giz:1,onluk:1,nler:(o,m)=>o==="×"?m>10&&m<100?[2,3,4,5,6,7,8,9,10].filter(n=>m*n<1000):[]:o==="÷"?m>23&&m<100?[2,3,4,5,6,7,8,9].filter(n=>m%n===0&&m/n>9):[]:o==="+"?tkAra(4,10).concat(tkAra(15,99),[110,120,150,200,210,250,300]):tkAra(4,10).concat(tkAra(15,99),[110,120,150,200,210,250,300,400]).filter(n=>m-n>10),
  uy:(e,g,giz)=>[giz?null:e,g].every(q=>!q||tkBas(q.c).every(d=>d<6)),bas:r=>ri(r,12,48),cift:[[["+","×"],["×","−"],["−","×"],["×","+"]],[["−","÷"],["÷","+"],["÷","×"],["×","−"],["+","÷"],["−","×"],["−","+"]],[["÷","×"],["×","−"],["−","÷"],["−","×"],["÷","−"]],[["÷","×"],["−","×"],["×","−"],["÷","+"],["×","+"],["−","÷"]]],
  yazi:[()=>({t:"Eksik işaret: 1000'e kadar",q:"Yavru mağarada kaldı. Eksik iki işareti taşa kazı, kapı açılsın.",hint:"Yuvalara bak: kaç yüzlük, onluk, birlik var? Sayı ne kadar değişmiş, hesapla."}),
    D=>({t:"Eksik işaretler ve sayı",q:"Aradaki sayı da silinmiş. İki işareti bul, çakıllar yuvalara tam dolsun.",hint:"Sondan başla: "+D[1].c+" çıkması için tepside hangi sayı olabilir?"}),
    ()=>({t:"Eksik işaretler ve sayı",q:"Bir kapı daha! İki işareti kazı; yüzlük, onluk ve birlik yuvaları dolsun.",hint:"İlk tablette bir işaret dene, çıkan sayıyı ikinci tablete taşı. Sonuç tutuyor mu?"}),
    ()=>({t:"Eksik işaretler ve sayı",q:"Son kapı! Yavru hemen arkada. İki işareti bul, annesine kavuşsun.",hint:"Önce yaklaşık düşün: hangi işaret seni sonuca yaklaştırır? Sonra tam hesapla."})]};
// 4. sınıf (6 Şubat): paydaları eşit kesirlerle toplama ve çıkarma (M.4.1.6)
TKS.tkal4={op:["+","−"],paydalar:[12,14,15,16,18,20],kac:[2,2,3,3],n:(k,d)=>[[1,Math.min(7,d-6)],[2,8],[2,8],[2,9]][k],bas:r=>ri(r,4,8),
  yazi:[()=>({t:"Eşit paydalı kesirlerde işaret",q:"Yavru mağarada kaldı. İki işareti kazı, dilimler yuvalara dolsun.",hint:"Paydalar eşit, dilimler aynı boyda. Paylarla hesap yap, soldan başla."}),
    D=>({t:"Eşit paydalı kesirlerde işaret",q:"Arkada bir kapı daha var. Yeni işaretleri bul, yuvalar tam dolsun.",hint:"Her dilim bütünün 1/"+TKS.tkal4.d+" kadarı. Tepside sonunda "+D[D.length-1].c+" dilim olmalı."}),
    ()=>({t:"Kesirlerde üç eksik işaret",q:"Bu kapıda üç işaret silinmiş. Hepsini bul, dilimler yuvalara tam otursun.",hint:"Bütün paylar eklenseydi kaç dilim olurdu? Fazlası için hangi dilimler gitmeli?"}),
    ()=>({t:"Kesirlerde üç eksik işaret",q:"Son kapı! Yavru hemen arkada. Üç işareti de bul, annesine kavuşsun.",hint:"Sondan başla: son işaretten önceki pay kaç olabilir? İki yolu da dene."})]};
Z.denet.tkal1=Z.denet.tkal4=(f,i,F)=>{const L=f.den,en=f.payda||20;for(const e of L)if((e.op==="+"?e.s1+e.s2:e.s1-e.s2)!==e.c||e.c<1||e.c>en)return"işlem";if(tkDizCoz(L[0].s1,L.map(e=>e.s2),L[L.length-1].c,1e9)!==1)return"çok çözüm";if(i&&(L[0].s1!==F[i-1].den[F[i-1].den.length-1].c||f.payda!==F[0].payda))return"zincir";if(i===3&&!tkDizKural(F))return"ezber";return""};
Z.denet.tkal3=(f,i,F)=>{for(const e of f.den){if(tkSonuc(e.op,e.s1,e.s2)!==e.c||e.c>999||e.c<2)return"işlem";if(e.op==="×"&&(e.s1>99||e.s2>10)||e.op==="÷"&&(e.s1>99||e.s2>9))return"sınır"}if(f.gizli&&tkCoz(TKS.tkal3,f.den)!==1)return"çok çözüm";if(f.den[1].s1!==f.den[0].c||i&&f.den[0].s1!==F[i-1].den[1].c)return"zincir";if(i===3&&!tkKural(F))return"yön kuralı";return""};
[1,3,4].forEach(g=>{const id="tkal"+g;OYUN[id]={sinif:g,uret:tkUret(id),spec:()=>Object.assign({},TK,{bg:()=>{}})};gorev(id,"Eksik işareti kazı, kapı açılsın","🪨")});
// ID: tkal1 tkal3 tkal4
// =====================================================================================
// E) GÖZLEM GRAFİĞİ AİLESİ (tsub1graf, graf2, graf3, graf4): eksik grafiği tamamlama. Dört sınıf TEK motor (GR).
//    Dinolar yemeğe gelecek; pano kaç dino geleceğini gösteren grafiktir. Bir ya da iki satır boştur, altındaki ipucu o satırı öbür
//    satırlara bağlar. Çocuk satırı elmayla (2–4: sepetle, çubukla) doldurur. Tamam'da o renkte dinolar gelir, her biri payını alır:
//    elma yetmezse dino aç kalır, çoksa elma artar. Yanlıştan sonra ipucu ve satırlar değişir.
//    1: bir elma bir dino. 2: bir sepet 2 dino. 3: bir sepet 5 dino. 4: çubuk grafiği, bir aralık 10 dino, kesir kadarı.
// =====================================================================================
const GRR={mavi:["maviden","mavinin"],"kırmızı":["kırmızıdan","kırmızının"],"sarı":["sarıdan","sarının"],mor:["mordan","morun"],"yeşil":["yeşilden","yeşilin"]};
const GR_R={mavi:["dino_b"],"kırmızı":["dino_r"],"sarı":["hr_sauropod","sari"],mor:["dino_p"],"yeşil":["dino_g"]};
const grBuy=s=>({m:"M",k:"K",s:"S",y:"Y"})[s[0]]+s.slice(1);
// ipucu: {t, r: boş satırın rengi, i, j: bağlı renkler, n, p, q}
const grSoz=c=>{const A=grBuy(c.r);switch(c.t){case"say":return A+" dinolar "+c.n+" tane.";case"cok":return A+", "+GRR[c.i][0]+" "+c.n+" dino çok.";case"az":return A+", "+GRR[c.i][0]+" "+c.n+" dino az.";case"top":return A+", "+c.i+" ile "+GRR[c.j][1]+" toplamı.";case"hep":return"Bütün dinolar "+c.n+" tane.";case"kat":return A+", "+GRR[c.i][1]+" "+c.n+" katı.";case"yari":return A+", "+GRR[c.i][1]+" yarısı kadar.";case"kes":return A+", "+GRR[c.i][1]+" "+c.p+"/"+c.q+" kadarı."}};
const GR={W:380,H:372,BX:52,HU:31.6,
  sh(f){return f.sat.length>3?39:47},Y0(f){return f.olc>1?33:12},
  huc(f,i,c){return{x:this.BX+c*this.HU+(c>4?5:0),y:this.Y0(f)+i*this.sh(f)+2,w:this.HU,h:this.sh(f)-4}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.n=f.sat.map(q=>q.bos?0:q.u);S.an=null;S.okT=null;S.zem=null;S.bas=S.t;S.degis=null;S.pop=f.sat.map(()=>-99);
    A.btn("↩ Boşalt",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);ses("pop");return}S.n=f.sat.map(q=>q.bos?0:q.u);S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);return}const bs=f.ip.map(c=>f.sat.findIndex(q=>q.r===c.r)).filter(i=>i>=0&&f.sat[i].bos&&!S.n[i]),b=bs.length?bs[0]:f.sat.findIndex((q,i)=>q.bos&&!S.n[i]);if(b>=0){soyle(S,grBuy(f.sat[b].r)+" dinoların satırı boş. Önce onu doldur.");return}
      S.msg=null;const L=[];let t=6,dur=-1;for(let i=0;i<f.sat.length&&dur<0;i++)if(f.sat[i].bos){const m=Math.max(f.sat[i].u,S.n[i]);L.push({i,bas:t,sure:m*7+58});t+=m*7+62;if(S.n[i]!==f.sat[i].u)dur=L.length-1}S.an={t0:S.t,L,dur,top:t,bitti:false,son:-1}},"")},
  yenile(S,y){if(y==null)y=kilitVardi(S);const f=S.f;S.an=null;S.msg=null;try{y=!!(y&&aileYenile(grKur,f,f.gr))}catch(e){y=false;zbErr("grafik yenile",e)}S.n=f.sat.map(q=>q.bos?0:q.u);S.zem=null;S.degis=y?S.t:null},
  down(p,S){if(S.locked||(S.an&&!S.an.bitti))return;const f=S.f;ipucuKapat();if(S.an){this.yenile(S);return}
    for(let i=0;i<f.sat.length;i++){const a=this.huc(f,i,0),b=this.huc(f,i,9);if(p.y<a.y-2||p.y>a.y+a.h+2)continue;if(!f.sat[i].bos){soyle(S,grBuy(f.sat[i].r)+" satırı hazır. Boş satırı doldur.");return}let c=0;for(let k=0;k<10;k++)if(p.x>=this.huc(f,i,k).x)c=k+1;if(p.x<a.x-8)c=0;else c=Math.max(1,c);S.n[i]=S.n[i]===c?c-1:c;S.pop[i]=S.t;S.msg=null;tin(330+S.n[i]*28);S.sur=i;return}},
  move(p,S){if(S.sur==null)return;const f=S.f;let c=0;for(let k=0;k<10;k++)if(p.x>=this.huc(f,S.sur,k).x+3)c=k+1;if(S.x0==null){S.x0=p.x;return}if(Math.abs(p.x-S.x0)<14)return;if(c!==S.n[S.sur]){S.n[S.sur]=c;S.pop[S.sur]=S.t}},
  up(p,S){S.sur=null;S.x0=null},
  nesne(x,f,cx,cy,s,al){if(f.olc===1)spr(x,"hr_red_apple",cx,cy,s,{al});else{spr(x,"hr_red_apple",cx,cy-s*.22,s*.55,{al});spr(x,"hr_basket",cx,cy+s*.06,s,{al})}},
  zemin(x,W,H,f){manzara(x,W,H,{ufuk:222,gok:["#c9e8f4","#eaf5dc"],tepe:["#a8cf8a","#93c272"],tb:16,yer:["#b9d983","#8fbe5c"],leke:"rgba(70,110,40,.2)"});const h=f.sat.length*this.sh(f)+this.Y0(f)+(f.olc===10?17:0);
    x.fillStyle="#7a4a22";x.fillRect(30,h,9,238-h);x.fillRect(341,h,9,238-h);x.fillStyle="rgba(50,30,10,.28)";x.beginPath();x.roundRect(5,6,372,h,13);x.fill();x.fillStyle="#fffaf0";x.beginPath();x.roundRect(4,3,372,h,13);x.fill();x.strokeStyle="#8a5526";x.lineWidth=3;x.stroke();
    if(f.olc>1){const t=f.olc===10?"bir kare 10 dino":"bir sepet "+f.olc+" dinoya yeter",w=yazW(x,t,17.2,"900");if(f.olc!==10)this.nesne(x,f,190-w/2-15,18,23);else{x.fillStyle="#e59a3c";x.fillRect(190-w/2-24,10,16,16)}yaz(x,t,190+4,19,17.2,"#5b3fd6","900")}
    f.sat.forEach((q,i)=>{for(let c=0;c<10;c++){const b=this.huc(f,i,c);x.fillStyle=q.bos?"#fff":"#f4ead2";x.strokeStyle=q.bos?"#b9a8f5":"#dccba4";x.lineWidth=1.4;x.beginPath();x.roundRect(b.x+1,b.y+1,b.w-2,b.h-2,6);x.fill();x.stroke()}});
    if(f.olc===10)for(let c=1;c<10;c+=2){const b=this.huc(f,f.sat.length-1,c);yaz(x,(c+1)*10,Math.min(b.x+b.w-4,355),b.y+b.h+11,17.2,"#6b4a22","800")}},
  draw(x,S,A){kapanis(S,y=>this.yenile(S,y));const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.3:1,an=S.an,el=an?S.t-an.t0:0;
    if(an&&!an.bitti&&el>an.top-4){an.bitti=true;if(an.dur<0){S.okT=S.t;A.done()}else{const z=an.L[an.dur],ad=f.olc===1?"elma":f.olc===10?"yemek":"sepet";soyle(S,S.n[z.i]<f.sat[z.i].u?(f.olc===10?"Yemek":f.olc===1?"Elma":"Sepet")+" yetmedi, aç kalan dino var.":"Dinolar doydu ama "+ad+" arttı.");A.fail()}}
    zeminOnb(S,"zem",x,W,H,y=>this.zemin(y,W,H,f));
    const z=an&&!ok?an.L.find(q=>el<q.bas+q.sure+4)||an.L[an.L.length-1]:null;
    f.sat.forEach((q,i)=>{const b0=this.huc(f,i,0),R=GR_R[q.r],h=Math.min(29,b0.h-6);dn(x,R[0],28,b0.y+b0.h-2,h,{renk:R[1],golge:false,sag:true,zip:Math.max(0,Math.sin(S.t/(ok?7:15)+i*1.7))*4*a});
      if(q.bos&&!S.n[i]&&!an)for(let k=0;k<1;k++){x.save();x.globalAlpha=nabiz(S);yazK(x,"?",this.huc(f,i,Math.floor(S.t/16)%10).x+this.HU/2,b0.y+b0.h/2+1,22,"#7c5cff","#fff",4);x.restore()}
      for(let c=0;c<S.n[i];c++){const b=this.huc(f,i,c);if(z&&z.i===i&&c<f.sat[i].u&&el>z.bas+22+c*7)continue;const pp=c===S.n[i]-1?Math.max(0,1-(S.t-S.pop[i])/12):0;if(f.olc===10){x.fillStyle=q.bos?"#7c5cff":"#e59a3c";x.fillRect(b.x+(c%10?0:1),b.y+4,b.w+(c===4&&c<S.n[i]-1?5:0)-(c===S.n[i]-1?1:0),b.h-8);if(c<S.n[i]-1&&c===Math.floor(S.t/10+i*3)%12){x.fillStyle="rgba(255,255,255,.18)";x.fillRect(b.x,b.y+4,b.w,b.h-8)}x.fillStyle="rgba(255,255,255,.4)";x.fillRect(b.x+b.w-1.6,b.y+4,1.6,b.h-8)}else this.nesne(x,f,b.x+b.w/2,b.y+b.h/2+Math.sin(S.t/13+c*.9+i)*1.1*a,25+pp*7)}});
    // ipuçları (boş satır sırasıyla)
    const top=f.sat.length*this.sh(f)+this.Y0(f)+(f.olc===10?17:0)+8;if(!an||ok){(ok?f.ip.slice(0,1):f.ip).forEach((c,k)=>{const y=top+(f.olc===10?13:15)+k*(f.olc===10?27:29),q=f.sat.find(z=>z.r===c.r),t=ok?f.ansTxt:grSoz(c),w=yazW(x,t,17.2,"800")+20;x.save();x.fillStyle=ok?"#d9f5e3":"#fff7e0";x.strokeStyle="#c79a55";x.lineWidth=2;x.beginPath();x.roundRect(190-w/2,y-13,w,26,10);x.fill();x.stroke();x.restore();yaz(x,t,190,y+1,17.2,"#4a2c10","800")})}
    // gelen dinolar
    if(z){const q=f.sat[z.i],R=GR_R[q.r],e=el-z.bas,n=q.u,m=S.n[z.i],Y=296;for(let c=0;c<n;c++){const u=yum((e-c*4)/20);if(u<=0)continue;const cx=ara(410,20+c*37.5,u),ye=e>30+c*7&&c<m,ac=an.bitti&&c>=m;dn(x,R[0],cx,Y,29,{renk:R[1],yur:u<1?S.t/3:null,zip:ye?Math.max(0,Math.sin((e-30-c*7)/5))*5*a:0,rot:ac?Math.sin(S.t/4)*.07:0});if(f.olc>1)yazK(x,String(f.olc),cx,Y-42,18,"#5b3fd6","#fff",5);if(ac)yazK(x,"?",cx,Y-(f.olc>1?63:46)+Math.sin(S.t/9)*2,19,"#d9480f","#fff",4)}
      for(let c=0;c<m;c++){const u=yum((e-22-c*7)/16);if(u<=0||c>=n)continue;const b=this.huc(f,z.i,c);if(u<1)this.nesne(x,f,ara(b.x+b.w/2,16+c*37.5,u),ara(b.y+b.h/2,Y-12,u)-Math.sin(u*Math.PI)*10,24);if(an.son<c+z.i*20&&u>.9){an.son=c+z.i*20;tin(400+c*30)}}
      if(an.bitti&&m>n)for(let c=n;c<m;c++){const b=this.huc(f,z.i,c);x.save();x.globalAlpha=nabiz(S);x.strokeStyle="#ff6b00";x.lineWidth=3;x.beginPath();x.roundRect(b.x+1,b.y+1,b.w-2,b.h-2,6);x.stroke();x.restore()}}
    else{const L=f.sat.filter(q=>!q.bos||ok),h=f.sat.length>3?(f.olc===10&&!ok?33:40):46,d=364/L.length;L.forEach((q,i)=>{const R=GR_R[q.r],w=S.t/40+i*2.2,cx=8+d*(i+.5)+(ok?-14:Math.sin(w)*Math.min(26,d*.2)*a);dn(x,R[0],cx,ok?299:312-(i%2)*2,h,{renk:R[1],sag:ok||Math.cos(w)>0,zip:Math.abs(Math.sin(S.t/(ok?7:11)+i))*(ok?6:5)*a})});
      if(ok){const u=yum((S.t-S.okT)/18);x.save();x.globalAlpha=u;x.fillStyle="rgba(50,70,20,.25)";x.beginPath();x.roundRect(8,301,364,19,6);x.fill();x.fillStyle="#fff";x.beginPath();x.roundRect(8,298,364,19,6);x.fill();x.save();x.clip();x.fillStyle="#e8636b";for(let k=0;k<13;k++)x.fillRect(8+k*30,298,15,19);x.restore();x.restore();L.forEach((q,i)=>this.nesne(x,f.olc===10?{olc:5}:f,8+d*(i+.5)+22,ara(270,297,u),27,u))}}
    yerSerit(x,W,H,{h:54,ow:51,soz:sozSec(S,ok,["Herkes doydu, tam yetti!","Yine tam yetti!","İki satır da doğru!","Her renk sofrada, hepsi doydu!"][f.no],an&&!an.bitti?"Dinolar yemeğe geliyor…":S.degis!=null&&f.sat.every((q,i)=>!q.bos||!S.n[i])?"İpucu değişti. Grafiği yeniden doldur.":f.sat.some((q,i)=>q.bos&&!S.n[i])?"Boş satırda bir kareye dokun, oraya kadar dolsun.":"Hazırsan Tamam'a bas."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
// sınıf ayarı: olc, tip[k]: boş satırların ipucu türleri, sat[k]: satır sayısı
const GRS={},grRen=Object.keys(GRR);
function grKur(r,id,k,once){const B=GRS[id],n=B.sat[k],T=sec(r,B.tip[k]),kal=once?once.sat.map(q=>({r:q.r,u:q.u})):[],bn=n-T.length;
  // önceki turda bulunan satır yerinde kalır
  let S0=once?[kal.find((q,i)=>once.sat[i].bos)].concat(karis(r,kal.filter((q,i)=>!once.sat[i].bos))):[];S0=S0.slice(0,once?Math.min(bn,2):0);const ren=karis(r,grRen.filter(c=>!S0.some(q=>q.r===c)));while(S0.length<bn)S0.push({r:ren.pop(),u:ri(r,B.az||2,B.cok||9)});
  const ip=[],L=S0.slice();for(const t of T){const c={t,r:ren.pop()},i=sec(r,L),o=B.olc;c.i=i.r;let u=0;if(t==="say"){u=ri(r,4,9);c.n=u*o}else if(t==="cok"){const d=ri(r,2,5);u=i.u+d;c.n=d*o}else if(t==="az"){const d=ri(r,2,5);u=i.u-d;c.n=d*o}else if(t==="top"){const j=sec(r,L.filter(q=>q!==i));if(!j)return null;c.j=j.r;u=i.u+j.u}else if(t==="kat"){c.n=ri(r,2,B.kat||4);u=i.u*c.n}else if(t==="yari"){if(i.u%2)return null;u=i.u/2}else if(t==="kes"){[c.p,c.q]=sec(r,B.kes[k]);u=i.u*c.p/c.q}else{u=ri(r,2,9);c.n=(L.reduce((a,q)=>a+q.u,0)+u)*o}
    if(u<2||u>10||u%1)return null;if(L.some(q=>q.u===u))return null;ip.push(c);L.push({r:c.r,u,bos:1})}
  if(B.top&&L.reduce((a,q)=>a+q.u,0)*B.olc>B.top)return null;const S=karis(r,L).map(q=>({r:q.r,u:q.u,bos:q.bos?1:0})),cv=ip.map(c=>{const q=S.find(z=>z.r===c.r);return grBuy(c.r)+" "+q.u*B.olc});
  return Object.assign({gr:id,no:k,olc:B.olc,sat:S,ip,a:"graf-"+k+"-"+S.map(q=>q.u).join("-"),ansTxt:cv.join(", ")+(" dino"),celebMs:3400},B.yazi[k](ip))}
const grIp=c=>{switch(c.t){case"say":return"Sepetleri tek tek sayma: her sepet kaç dino? "+ek(c.n,"e")+" kadar ritmik say.";case"cok":return"Önce "+c.i+" satırını oku. Boş satır ondan uzun olmalı.";case"az":return"Önce "+c.i+" satırını oku. Boş satır ondan kısa olmalı.";case"top":return"Önce "+c.i+" ile "+c.j+" satırlarını oku, sonra topla.";case"kat":return"Önce "+c.i+" satırını oku. O kadarı "+c.n+" kez yan yana gelsin.";case"yari":return"Önce "+c.i+" satırını oku, iki eş parçaya ayır.";case"kes":return"Önce "+c.i+" satırını oku, "+c.q+" eş parçaya böl. "+c.p+" parça al.";default:return"Önce öbür satırları topla. Bütün dinolara ulaşmak için kaç eksik?"}};
// 1. sınıf (6 Şubat): nesne grafiği, bir nesne bir dino, 20 içinde (MAT.1.4.1, MAT.1.2.1)
GRS.tsub1graf={olc:1,cok:8,top:20,sat:[3,3,4,4],tip:[[["cok"],["az"]],[["top"]],[["az","top"],["cok","az"]],[["cok","hep"],["az","hep"]]],
  yazi:[ip=>({t:"Nesne grafiği: çok ve az",q:"Dinolar yemeğe gelecek. Boş satıra her dino için bir elma koy.",hint:grIp(ip[0])}),ip=>({t:"Nesne grafiği: birlikte",q:"Yeni dinolar geliyor. İpucunu oku, boş satırı elmayla doldur.",hint:grIp(ip[0])}),ip=>({t:"Nesne grafiği: iki boş satır",q:"İki satır boş kaldı. İpuçlarını sırayla oku, ikisini de doldur.",hint:"İlk ipucundaki satırı doldur. "+(ip[1].t==="top"?"İkincisinde iki satırı birlikte say.":"Sonra ikinci ipucuna geç.")}),ip=>({t:"Nesne grafiği: hepsi kaç?",q:"Bütün dinolar sofraya geliyor. İki boş satırı da doldur.",hint:"Dolu satırları birlikte say. Hepsi "+ip[1].n+" olsun diye son satıra kaç gerekir?"})]};
// 2. sınıf (20 Şubat): şekil grafiği, bir şekil 2 veri (MAT.2.4.1)
GRS.graf2={olc:2,cok:8,kat:3,sat:[3,3,4,4],tip:[[["say"]],[["cok"],["az"]],[["az","top"],["cok","top"]],[["kat","hep"]]],
  yazi:[ip=>({t:"Şekil grafiği: bir şekil 2",q:"Bir sepet 2 dinoya yetiyor. Boş satıra tam yetecek kadar sepet koy.",hint:grIp(ip[0])}),ip=>({t:"Şekil grafiği: çok ve az",q:"Yeni dinolar geliyor. İpucundaki dino sayısını sepete çevir, satırı doldur.",hint:"Önce "+ip[0].i+" dinoların sayısını bul: sepetleri ikişer say."}),ip=>({t:"Şekil grafiği: iki boş satır",q:"İki satır boş kaldı. İpuçlarını sırayla oku, sepetleri yerleştir.",hint:"İpucundaki sayı dino sayısıdır, sepet değil. 2 dino bir sepet eder."}),ip=>({t:"Şekil grafiği: hepsi kaç?",q:"Bütün dinolar sofraya geliyor. İki boş satırı da sepetle doldur.",hint:"Dolu satırlardaki dinoları topla. Hepsi "+ip[1].n+" olsun diye kaç dino eksik?"})]};
// 3. sınıf (20 Şubat): şekil grafiği, bir şekil 5 veri (MAT.3.4.1)
GRS.graf3={olc:5,cok:9,kat:5,sat:[3,3,4,4],tip:[[["cok"],["az"]],[["kat"],["yari"]],[["yari","top"],["kat","az"]],[["kat","hep"],["yari","hep"]]],
  yazi:[ip=>({t:"Şekil grafiği: bir şekil 5",q:"Bir sepet 5 dinoya yetiyor. İpucuna bak, boş satırı sepetle doldur.",hint:"Önce "+ip[0].i+" dinoların sayısını bul: sepetleri beşer say."}),ip=>({t:"Şekil grafiği: kat ve yarım",q:"Yeni dinolar geliyor. İpucunu hesapla, boş satırı sepetle doldur.",hint:grIp(ip[0])}),ip=>({t:"Şekil grafiği: iki boş satır",q:"İki satır boş kaldı. İkinci ipucu birincisine bağlı olabilir, sırayla çöz.",hint:"Önce ilk ipucunun satırını doldur. Dino sayısını hesapla, 5 dino bir sepet eder."}),ip=>({t:"Şekil grafiği: hepsi kaç?",q:"Bütün dinolar sofraya geliyor. İki boş satırı da sepetle doldur.",hint:"Dolu satırlardaki dinoları topla, "+ek(ip[1].n,"den")+" çıkar. Kalan kaç sepet eder?"})]};
// 4. sınıf (23 Şubat): sütun grafiği ve çokluğun kesri (M.4.4.1.1, M.4.1.6.3)
GRS.graf4={olc:10,cok:10,sat:[3,3,4,4],kes:[[[1,2],[1,3],[1,4],[1,5]],[[2,3],[3,4],[2,5],[3,5],[4,5]],[[2,3],[3,4],[3,5],[1,3],[1,4],[5,6],[3,8],[5,8]],[[2,3],[3,4],[2,5],[5,6],[3,8],[7,8]]],tip:[[["kes"]],[["kes"]],[["kes","top"],["kes","cok"]],[["kes","hep"]]],
  yazi:[ip=>({t:"Grafikten kesir kadarı",q:"Dinolar yemeğe gelecek. İpucunu hesapla, boş çubuğu doğru uzunlukta çiz.",hint:grIp(ip[0])}),ip=>({t:"Grafikten kesir kadarı",q:"Yeni dinolar geliyor. Pay da büyüdü, boş çubuğu doğru uzunlukta çiz.",hint:"Önce "+ip[0].i+" çubuğunu oku, paydaya böl. Sonra pay kadar parça al."}),ip=>({t:"Kesir kadarı, iki adım",q:"İki çubuk eksik kaldı. İkinci ipucu birincisine bağlı olabilir, sırayla çöz.",hint:"Önce kesirli ipucunu hesapla, o çubuğu çiz. Sonra ikinci ipucuna geç."}),ip=>({t:"Kesir kadarı ve toplam",q:"Bütün dinolar sofraya geliyor. Eksik iki çubuğu da çiz.",hint:"Kesirli satırı bul, dolu satırlarla topla. "+ek(ip[1].n,"e")+" ulaşmak için kaç dino eksik?"})]};
[["tsub1graf",1],["graf2",2],["graf3",3],["graf4",4]].forEach(([id,g])=>{OYUN[id]={sinif:g,uret:aileUret(grKur,id),spec:()=>Object.assign({},GR,{bg:()=>{}})};gorev(id,"Boş satırı doldur, bütün dinolar doysun");
  (Z.denet=Z.denet||{})[id]=(f,i,F)=>{const V={};f.sat.forEach(q=>{if(!q.bos)V[q.r]=q.u*f.olc});for(const c of f.ip){let v;if(c.t==="say")v=c.n;else if(c.t==="cok")v=V[c.i]+c.n;else if(c.t==="az")v=V[c.i]-c.n;else if(c.t==="top")v=V[c.i]+V[c.j];else if(c.t==="kat")v=V[c.i]*c.n;else if(c.t==="yari")v=V[c.i]/2;else if(c.t==="kes")v=V[c.i]*c.p/c.q;else v=c.n-Object.values(V).reduce((a,b)=>a+b,0);if(v!==f.sat.find(q=>q.r===c.r).u*f.olc)return"ipucu "+c.t;V[c.r]=v;if(grSoz(c).length>40)return"uzun"}
    if(g===1&&Object.values(V).reduce((a,b)=>a+b,0)>20)return"20 sınırı";if(i&&!f.sat.some(q=>!q.bos&&F[i-1].sat.some(z=>z.bos&&z.r===q.r&&z.u===q.u)))return"zincir";return""}});
// ID: tsub1graf graf2 graf3 graf4
// =====================================================================================
// H) MÜZE VİTRİNİ AİLESİ (tsub1vitr, vitr2, tsub3vitr, vitr4): vitrini doldurma. Dört sınıf TEK motor (VI).
//    Vitrinin tepesinde kaç lamba varsa o kadar fosil gerekir: açılışta her lamba bir fosili aydınlatır. Bazı raflar perdelidir.
//    Çocuk kolu çeker; kolun bağlı olduğu HER rafa birer fosil iner (perdeli raflara da). Kaç kez çekeceğini hesaplar.
//    1: perdeli raftaki sayının üstüne ekleme. 2: eşit raflar (çarpma, bölme). 3: her rafın iki bölmesi var. 4: iki kol, kesir kadarı (levhada).
//    Yanlışta boş lamba ya da karanlıkta kalan fosil görünür; sergi başka sayılarla yeniden kurulur.
// =====================================================================================
const VI_N={yum:["hr_egg","yumurta"],kabuk:["hr_spiral_shell","kabuk"],kemik:["e_1f9b4","kemik"]};
// raf: {n: hazır duran, kol: hangi kol (null: hiçbiri), tur, per: perdeli, de: bölme sayısı}
const VI={W:380,H:372,
  rk(f){const n=f.raf.length,y=f.iki||f.lam>24?56:30;return{y,h:(206-y)/n}}, // vitrinin üst bandı: lambalar (ve levha)
  yer(f,i,c,d){const R=this.rk(f),q=f.raf[i],iki=q.de===2,s=Math.min(iki?20:27,R.h-10),X=iki?(d?206:29)+c*20:46+c*(f.iki?30.5:31.5);return{x:X,y:R.y+R.h*(i+1)-6,s}},
  kolK(f,k){const n=f.kol.length;return{x:n===1?83:10+k*214,y:222,w:n===1?214:146,h:88}},
  enp(f,k){return Math.min(10,...f.raf.filter(q=>q.kol===k).map(q=>(q.de===2?8:10)-q.n))},
  lamba(f){const n=f.lam,L=[];if(n<=24){const g=Math.floor((n-1)/5),d=Math.min(16,(338-g*8)/n),w=(n-1)*d+g*8;for(let i=0;i<n;i++)L.push({x:190-w/2+i*d+Math.floor(i/5)*8,y:f.iki?14:15,r:Math.min(6.4,d*.42)})}else for(let i=0;i<n;i++){const r=Math.floor(i/40),m=Math.min(40,n-r*40),w=(m-1)*8+Math.floor((m-1)/10)*7,c=i-r*40;L.push({x:190-w/2+c*8+Math.floor(c/10)*7,y:(n>40?9:14)+r*11,r:3.5})}return L},
  adet(f,S,i){const q=f.raf[i];return q.n+(q.kol!=null?S.p[q.kol]:0)},
  top(f,S){return f.raf.reduce((a,q,i)=>a+this.adet(f,S,i)*(q.de||1),0)},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.p=f.kol.map(()=>0);S.an=null;S.okT=null;S.zem=null;S.bas=S.t;S.degis=null;S.in=f.kol.map(()=>-99);
    A.btn("↩ Boşalt",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);ses("pop");return}S.p=f.kol.map(()=>0);S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);return}const b=S.p.findIndex(v=>!v);if(b>=0){soyle(S,f.kol.length>1&&S.p.some(Boolean)?"Öbür kolu da çek, o fosil eksik.":"Önce kolu çek, raflara fosil insin.");return}
      S.msg=null;const d=S.p.every((v,k)=>v===f.kol[k].p),t=this.top(f,S);S.an={t0:S.t,ok:d,n:t,top:34+Math.min(t,f.lam)*(f.lam>40?1.2:f.lam>20?2.2:4)+44,bitti:false,son:-1}},"")},
  yenile(S,y){if(y==null)y=kilitVardi(S);const f=S.f;S.an=null;S.msg=null;try{y=!!(y&&aileYenile(viKur,f,f.vi))}catch(e){y=false;zbErr("vitrin yenile",e)}S.p=f.kol.map(()=>0);S.zem=null;S.degis=y?S.t:null},
  down(p,S){if(S.locked||(S.an&&!S.an.bitti))return;const f=S.f;ipucuKapat();if(S.an){this.yenile(S);return}
    for(let k=0;k<f.kol.length;k++){const b=this.kolK(f,k);if(!hit(p,b,3))continue;if(p.x>b.x+b.w-52){if(S.p[k]){S.p[k]--;S.msg=null;ses("pop")}return}if(S.p[k]>=this.enp(f,k)){soyle(S,"Raflar doldu, daha fazlası sığmaz.");return}S.p[k]++;S.in[k]=S.t;S.msg=null;tin(330+S.p[k]*25);return}
    if(p.y<212)soyle(S,"Fosiller kolla iner. Aşağıdaki kolu çek.")},
  zemin(x,W,H,f){let g=x.createLinearGradient(0,0,0,212);g.addColorStop(0,"#5a4a78");g.addColorStop(1,"#7f6c9e");x.fillStyle=g;x.fillRect(0,0,W,212);g=x.createLinearGradient(0,212,0,H);g.addColorStop(0,"#d9b98a");g.addColorStop(1,"#b58f5c");x.fillStyle=g;x.fillRect(0,212,W,H-212);x.strokeStyle="rgba(110,70,30,.25)";x.lineWidth=1.3;for(let i=1;i<5;i++){x.beginPath();x.moveTo(0,212+i*24);x.lineTo(W,212+i*24);x.stroke()}
    x.fillStyle="#6b431c";x.beginPath();x.roundRect(8,2,364,210,9);x.fill();const R=this.rk(f);g=x.createLinearGradient(0,28,0,208);g.addColorStop(0,"#6d95b0");g.addColorStop(1,"#4f7892");x.fillStyle=g;x.fillRect(16,R.y-2,348,210-R.y);f.raf.forEach((q,i)=>{const y=R.y+R.h*(i+1);x.fillStyle="#a8763e";x.fillRect(16,y-6,348,7);x.fillStyle="#cf9b5c";x.fillRect(16,y-6,348,2.4);if(q.de===2){x.fillStyle="#a8763e";x.fillRect(186,y-R.h+1,8,R.h-6);x.fillStyle="#cf9b5c";x.fillRect(186,y-R.h+1,2.6,R.h-6)}})},
  fosil(x,t,cx,gy,s,al){sprG(x,VI_N[t][0],cx,gy,s,{al})},
  draw(x,S,A){kapanis(S,y=>this.yenile(S,y));const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.3:1,an=S.an,el=an?S.t-an.t0:0;
    if(an&&!an.bitti&&el>an.top){an.bitti=true;if(an.ok){S.okT=S.t;A.done()}else{soyle(S,an.n<f.lam?"Fosil yetmedi, boşa yanan lamba var.":an.n>f.lam?"Lamba yetmedi, karanlıkta kalan fosil var.":"Toplam tuttu ama fosiller levhaya uymadı.");A.fail()}}
    zeminOnb(S,"zem",x,W,H,y=>this.zemin(y,W,H,f));const R=this.rk(f),ac=an?yum(el/26):0,hz=f.lam>40?1.2:f.lam>20?2.2:4,yanan=an?Math.max(0,Math.floor((el-34)/hz)):0;let sayac=0;
    f.raf.forEach((q,i)=>{const n=this.adet(f,S,i),kac=q.n+" "+VI_N[q.tur][1],y1=R.y+R.h*(i+1),y0=y1-R.h,gor=!q.per||ac>0,inen=q.kol!=null&&S.t-S.in[q.kol]<16?1-yum((S.t-S.in[q.kol])/16):0;
      if(gor){for(let d=(q.de||1)-1;d>=0;d--){for(let c=0;c<n;c++){const p=this.yer(f,i,c,d),isik=an?sayac+c+d*n<yanan&&sayac+c+d*n<f.lam:true,kar=an&&an.bitti&&!ok&&sayac+c+d*n>=f.lam;if(isik&&an){x.save();x.globalAlpha=.75;const g=x.createRadialGradient(p.x,p.y-p.s/2,2,p.x,p.y-p.s/2,p.s*.85);g.addColorStop(0,"#ffe96b");g.addColorStop(1,"rgba(255,240,140,0)");x.fillStyle=g;x.fillRect(p.x-p.s,p.y-p.s*1.4,p.s*2,p.s*1.9);x.restore()}
          this.fosil(x,q.tur,p.x+(ok||!an?Math.sin(S.t/16+c*1.1+i)*(f.iki?1.8:1.2)*a:0),p.y-(c===n-1?inen*(R.h-p.s-7):0),p.s,an&&!isik?.4:1);if(kar&&c===n-1&&p.x<336)yazK(x,"?",p.x+p.s*.5+7,p.y-p.s*.5,18,"#d9480f","#fff",4)}}}
      sayac+=n*(q.de||1);
      if(q.per&&ac<1){const w=348*(1-ac);x.save();x.beginPath();x.rect(16,y0+1,348,R.h-7);x.clip();const g=x.createLinearGradient(16,0,16+w,0);g.addColorStop(0,"#b03a5b");g.addColorStop(.5,"#d1567a");g.addColorStop(1,"#a83453");x.fillStyle=g;x.fillRect(16,y0+1,w,R.h-7);x.strokeStyle="rgba(80,10,35,.35)";x.lineWidth=2;for(let c=0;c<12;c++){const X=16+(c+.5)*w/12+Math.sin(S.t/26+c+i)*1.6*a;x.beginPath();x.moveTo(X,y0);x.lineTo(X+2,y1-7);x.stroke()}x.restore();if(ac<.3){const t=q.n?(q.de===2?"her bölmede "+kac:kac+(q.kol!=null?" hazır":"")):"buraya da iner";yazK(x,t,190,y0+R.h/2-3,17.2,"#5b1230","#fff",5)}}
    });
    // lambalar
    this.lamba(f).forEach((q,i)=>{const yn=ok||an&&i<yanan&&i<an.n,bosL=an&&an.bitti&&!ok&&i>=an.n;x.fillStyle=yn?"#ffe066":bosL?"#ff7a1a":"#efeaf7";x.beginPath();x.arc(q.x,q.y,q.r+(bosL?Math.sin(S.t/6)*.9:ok?Math.sin(S.t/7+i)*.5*a:0),0,PI2);x.fill();if(q.r>4){x.strokeStyle="#3d2a14";x.lineWidth=1.3;x.stroke()}if(yn&&an&&an.son<i){an.son=i;if(i%(f.lam>24?4:2)===0)tin(360+(i%30)*14)}});
    if(f.iki||f.lam>24)hap(x,f.iki?f.lev:f.lam+" lamba var",190,f.iki?40:41,17.2,"#fff3b0","#4a2c10");
    // kollar
    if(!ok)f.kol.forEach((k,i)=>{const b=this.kolK(f,i),u=S.t-S.in[i]<14?Math.sin((S.t-S.in[i])/14*Math.PI):0,sl=!S.p[i]&&!an?Math.max(0,Math.sin(S.t/12+i*2.4))*.5*a:0;x.save();x.fillStyle="rgba(50,30,10,.28)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,13);x.fill();x.fillStyle="#fff8e6";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,13);x.fill();x.strokeStyle="#8a5526";x.lineWidth=2.4;x.stroke();
      // kol mili
      x.fillStyle="#7b8492";x.beginPath();x.roundRect(b.x+9,b.y+58,42,18,6);x.fill();x.translate(b.x+30,b.y+62);x.rotate(-.55+(u+sl)*1.05);x.strokeStyle="#4b5361";x.lineWidth=7;x.lineCap="round";x.beginPath();x.moveTo(0,0);x.lineTo(0,-42);x.stroke();x.fillStyle="#e03b3b";x.beginPath();x.arc(0,-44,10,0,PI2);x.fill();x.fillStyle="rgba(255,255,255,.55)";x.beginPath();x.arc(-3,-47,3,0,PI2);x.fill();x.restore();
      const iki=f.kol.length>1,X=b.x+(iki?78:110);this.fosil(x,k.tur,X,b.y+(iki?68:46)+Math.sin(S.t/10+i*2)*3*a,28);yaz(x,k.yazi||"her rafa 1",iki?b.x+b.w-46:X,b.y+(iki?16:70),17.2,"#5b3fd6","900");
      // geri al
      x.save();x.globalAlpha=S.p[i]?1:.35;x.fillStyle="#7c5cff";x.beginPath();x.roundRect(b.x+b.w-46,b.y+(f.kol.length>1?34:24),38,40,11);x.fill();x.strokeStyle="#fff";x.lineWidth=5;x.lineCap="round";x.beginPath();{const Y=b.y+(f.kol.length>1?54:44);x.moveTo(b.x+b.w-35,Y);x.lineTo(b.x+b.w-19,Y)};x.stroke();x.restore()});
    if(ok){const t=S.t-S.okT;[["dino_o",50],["dino_r",128],["dino_p",252],["dino_b",330]].forEach((q,i)=>dn(x,q[0],q[1],312,46,{sag:i<2,zip:Math.abs(Math.sin(t/7+i))*8*a}));ozet(x,f.oz,190,234,17.2)}
    else (f.kol.length===1?[["dino_o",42],["dino_b",338]]:[["dino_o",190]]).forEach((q,i)=>dn(x,q[0],q[1]+Math.sin(S.t/36+i*2)*7*a,309,44,{sag:f.kol.length>1?Math.cos(S.t/36)>0:!i,zip:Math.max(0,Math.sin(S.t/13+i*2))*(f.kol.length>1?9:6)*a}));
    yerSerit(x,W,H,{h:54,ow:51,renk:["#a87a44","#8a5f30"],soz:sozSec(S,ok,["Her fosil ışıkta, müze açıldı!","Lambalar yine tam yetti!","Karanlıkta fosil kalmadı!","Bütün sergi hazır!"][f.no],an&&!an.bitti?"Perdeler açılıyor, lambalar yanıyor…":S.degis!=null&&!S.p.some(Boolean)?"Sergi değişti. Yeniden hesapla.":!S.p.some(Boolean)?f.lvs:"Lambaya yetti mi? Hesapla, sonra Tamam'a bas."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
const VIS={};
function viKur(r,id,k,once){const f=VIS[id](r,k,once);return f&&f.lam&&Object.assign({vi:id,no:k,celebMs:3600},f)}
const viR=(tur,n,kol,per,de)=>({tur,n,kol,per:per?1:0,de:de||1});
// 1. sınıf (10 Şubat): perdeli rafın üstüne sayma, 20 içinde (MAT.1.2.1)
VIS.tsub1vitr=(r,k,once)=>{const o=once?once.lam:0;let raf,p,n,q,hint,a=ri(r,3,8),b=ri(r,2,6);
  if(k===0){p=ri(r,2,5);n=a+p;if(n>12)return null;raf=[viR("yum",a,null,1),viR("yum",0,0)];q="Müze açılıyor! Her lambaya bir yumurta gerek. Alt rafa kolla yumurta indir.";hint=ek(a,"den")+" sonra saymaya devam et. Lamba sayısına gelince dur."}
  else if(k===1){a=o;if(a>10)return null;p=ri(r,3,8);n=a+p;if(n<12)return null;raf=[viR("yum",a,null,1),viR("yum",0,0)];q="Vitrine yeni lambalar takıldı. Üstteki yumurtalar hazır, eksiği indir.";hint="Kaç lamba var, kaç yumurta hazır? Aradaki farkı bul."}
  else if(k===2){p=ri(r,3,6);n=a+b+p;if(n<13||n>18||a===b)return null;raf=[viR("yum",a,null,1),viR("yum",b,null,1),viR("yum",0,0)];q="Şimdi iki raf perdeli. Bütün lambalara yetecek kadar yumurta indir.";hint="Önce iki perdenin arkasındaki yumurtaları topla. Sonra lambalara ulaş."}
  else{p=ri(r,3,6);n=a+2*p;if(n<14||n>20)return null;raf=[viR("yum",a,null,1),viR("yum",0,0,1),viR("yum",0,0)];q="Kol artık iki rafa birden indiriyor. Biri perdeli, lambalar tam yetsin.";hint="Önce kaç yumurta eksik, onu bul. Eksikler iki rafa eşit gidecek."}
  if(once&&n===o)return null;return{lam:n,raf,kol:[{tur:"yum",p,yazi:k===3?"iki rafa 1'er":"rafa 1"}],lvs:"Lambaları say, kolu çek.",a:"vitrin1-"+k+"-"+n+"-"+p,ansTxt:k===3?n+" lamba için kol "+p+" kez çekilir":n+" lamba için "+p+" yumurta indirilir",oz:raf.map(q=>q.n+(q.kol!=null?p:0)).join(" + ")+" = "+n,t:"İki grubu birlikte sayma",q,hint}};
// 2. sınıf (22 Şubat): eşit raflar (MAT.2.2.4: çarpan 1–5, bölünen 20'ye kadar)
VIS.vitr2=(r,k,once)=>{let m,p,n,raf,q,hint,h=0;if(k===0){m=ri(r,2,3);p=ri(r,3,6)}else if(k===1){m=ri(r,4,5);p=ri(r,2,4)}else if(k===2){m=ri(r,2,4);p=ri(r,2,6);h=ri(r,3,8)}else{m=ri(r,3,4);p=ri(r,2,4);h=ri(r,2,3)}
  if(k===3){n=m*(p+h);if(n>24||m*p>20)return null;raf=[];for(let i=0;i<m;i++)raf.push(viR("kabuk",h,0,i?1:0));q="Her rafta aynı sayıda kabuk hazır. Kolu çek, lambalar tam yetsin.";hint="Önce bütün raflardaki hazır kabukları bul. Eksik kalanı raflara paylaştır."}
  else{n=m*p+h;if(m*p>20||n>24)return null;raf=h?[viR("kabuk",h,null,1)]:[];for(let i=0;i<m;i++)raf.push(viR("kabuk",0,0,i<m-1?1:0));q=["Müze açılıyor! Kol her rafa bir kabuk indiriyor. Her lambaya bir kabuk gerek.","Bu vitrinde daha çok raf var. Kolu kaç kez çekmelisin?","Üst rafta kabuklar hazır. Öbür raflar eşit dolsun, lambalar yetsin."][k];hint=["Kol bir kez çekilince "+m+" kabuk iner. "+ek(m,"er")+" say, lambalara ulaş.",n+" kabuk "+m+" rafa eşit paylaşılacak. Bir rafa kaç düşer?","Lambalardan hazır kabukları çıkar. Kalanı "+m+" rafa eşit paylaştır."][k]}
  if(once&&n===once.lam)return null;return{lam:n,raf,kol:[{tur:"kabuk",p,yazi:"her rafa 1"}],lvs:"Lambaları say, kolu çek.",a:"vitrin2-"+k+"-"+n+"-"+m,ansTxt:n+" lamba için kol "+p+" kez çekilir",oz:k===3?m+" × "+(p+h)+" = "+n:m+" × "+p+" = "+m*p+(h?", "+m*p+" + "+h+" = "+n:""),t:"Eşit raflar: çarpma ve bölme",q,hint}};
// 3. sınıf (13 Şubat): raf × ön ve arka sıra (MAT.3.2.3)
VIS.tsub3vitr=(r,k,once)=>{let m,p,n,raf=[],q,hint,h=0,de=2;if(k===0){m=ri(r,2,4);p=ri(r,3,8)}else if(k===1){m=ri(r,3,4);p=ri(r,4,8);h=ri(r,4,9)}else if(k===2){m=ri(r,3,4);p=ri(r,3,6);h=ri(r,2,4)}else{m=ri(r,2,3);p=ri(r,3,6);h=ri(r,2,4)}
  if(p+(k>1?h:0)===8)return null; // kolu sonuna kadar çekmek hiçbir turda tutmasın
  if(k===3){const e=ri(r,5,9);n=e+m*2*(p+h);raf=[viR("kabuk",e,null,1)];for(let i=0;i<m;i++)raf.push(viR("kabuk",h,0,i<m-1?1:0,2));q="Üst raf hazır, öbür raflarda da biraz kabuk var. Kolu çek, lambalar tam yetsin.";hint="Önce hazır kabukların hepsini bul. Eksik kalanı "+m*2+" bölmeye paylaştır."}
  else if(k===2){n=m*2*(p+h);for(let i=0;i<m;i++)raf.push(viR("kabuk",h,0,i<m-1?1:0,2));q="Her bölmede aynı sayıda kabuk hazır. Kolu çek, bütün lambalara yetsin.";hint="Vitrinde "+m+" raf, her rafta 2 bölme var. Bir bölmede kaç kabuk olmalı?"}
  else{n=m*2*p+h;if(h)raf.push(viR("kabuk",h,null,1));for(let i=0;i<m;i++)raf.push(viR("kabuk",0,0,i<m-1?1:0,2));q=k?"Üst rafta kabuklar hazır. Öbür bölmeler eşit dolsun, lambalar tam yetsin.":"Müze açılıyor! Kol her bölmeye bir kabuk indiriyor. Her lambaya bir kabuk gerek.";hint=k?"Lambalardan hazır kabukları çıkar. Kalanı "+m*2+" bölmeye paylaştır.":"Bir çekişte kaç kabuk iniyor? "+m+" raf, her rafta 2 bölme var."}
  if(n>80||n<25||k>1&&p+h>8||once&&n===once.lam)return null;return{lam:n,raf,kol:[{tur:"kabuk",p,yazi:"hepsine 1"}],lvs:"Kol kaç kez çekilmeli? Hesapla.",a:"vitrin3-"+k+"-"+n+"-"+m,ansTxt:n+" lamba için kol "+p+" kez çekilir",oz:(z=>{const c=m*2*z,e=n-c;return m*2+" × "+z+" = "+c+(e?", "+c+" + "+e+" = "+n:"")})(k>1?p+h:p),t:"Raflarda iki bölme: çarpma ve bölme",q,hint}};
// 4. sınıf (10 Şubat): çokluğun kesir kadarı (M.4.1.6.3)
VIS.vitr4=(r,k,once)=>{const T=sec(r,k<2?[8,10,12,15,16]:[12,15,16,18,20,24]),Q=[2,3,4,5,6,8].filter(q=>T%q===0),q1=sec(r,Q),p1=k?ri(r,k>1?2:1,q1-1):1;if(p1>=q1||[2,3].some(z=>p1%z===0&&q1%z===0))return null;const A=T*p1/q1,e=k===1?ri(r,2,4):0;let B=T-A-e,h=0,C=0,q2,p2,raf,q,hint,ky,by;
  if(k===2){q2=sec(r,Q.filter(z=>z!==q1));if(!q2)return null;p2=1;B=T/q2;h=T-A-B;if(h<1||h>9)return null}if(k===3){h=ri(r,1,4);q2=q1;B=T-A;if(A-h<2)return null}
  const pa=k===3?A-h:A;if(pa<2||pa>10||B<2||B>10||A>10||pa===B&&k<2)return null;
  raf=[viR("kemik",k===3?h:0,0),viR("yum",0,1)];if(k===1)raf.push(viR("kabuk",e,null,1));if(k===2)raf.push(viR("kabuk",h,null,1));
  const ks=p1+"/"+q1,lev=ks+" kadarı kemik, "+(k===2?"1/"+q2+" kadarı yumurta":"kalanı yumurta");q=["Müze açılıyor! Levhayı oku. Her lambaya bir fosil gelecek kadar kolları çek.","Yeni levha geldi, kabuklar hazır. Kemik ve yumurtayı levhaya göre indir.","Levhada şimdi iki kesir var. Kabuklar hazır, öbür fosilleri kesirlerine göre indir.","Kemiklerin birkaçı zaten rafta. Eksik kemikleri ve yumurtaları levhaya göre indir."][k];
  hint=["Lamba sayısı bütün fosillerdir. "+q1+" eş gruba ayır, bir grup kemik.","Önce kemikleri bul: bütün fosiller "+q1+" eş gruba ayrılır, "+p1+" grup kemik.","Her kesri lamba sayısından ayrı ayrı hesapla: önce paydaya böl.","Kaç kemik gerektiğini bul, hazır kemikleri çıkar. Kalan lambalar yumurtanın."][k];
  if(once&&(T===once.lam&&once.ks===ks))return null;return{iki:1,ks,lev:k===1?ks+" kadarı kemik, "+e+" kabuk, kalanı yumurta":lev,lam:T,raf,kol:[{tur:"kemik",p:pa,yazi:"kemik"},{tur:"yum",p:B,yazi:"yumurta"}],lvs:"Lambaları say, kesri hesapla.",a:"vitrin4-"+k+"-"+T+"-"+ks,ansTxt:T+" fosilin "+ks+" kadarı "+A+" kemik"+(k===3?", "+h+" tanesi hazır":"")+", "+B+" yumurta",oz:ek(T,"in")+" "+ks+" kadarı "+A+" kemik",t:"Çokluğun kesir kadarı",q,hint}};
[["tsub1vitr",1],["vitr2",2],["tsub3vitr",3],["vitr4",4]].forEach(([id,g])=>{OYUN[id]={sinif:g,uret:aileUret(viKur,id),spec:()=>Object.assign({},VI,{bg:()=>{}})};gorev(id,"Kolu çek, her lambaya bir fosil düşsün");
  (Z.denet=Z.denet||{})[id]=(f,i,F)=>{const S={p:f.kol.map(k=>k.p)};if(VI.top(f,S)!==f.lam)return"toplam";if(f.raf.some((q,j)=>VI.adet(f,S,j)>(q.de===2?8:10)))return"raf taşar";if(f.lam>[0,20,24,80,24][g]||f.kol.some(k=>k.p<2||k.p>10||k.p%1))return"sınır";return""}});
// ID: tsub1vitr vitr2 tsub3vitr vitr4
// =====================================================================================
// I) YUMURTA KEMENT AİLESİ (kement1–4): yumurtaları iple gruplama. Dört sınıf TEK motor (KE).
//    Fırtına geliyor, yumurtalar yuvaya taşınacak. Çocuk parmağıyla yumurtaların çevresine ip çizer (ya da üstlerinden geçer): bir kement.
//    Tamam'da her dino bir kementi çeker; doğruysa hepsi yuvaya varır.
//    1: ikişerli kementlerle istenen sayıda yumurta. 2: eşit paylaşma. 3: kalanlı paylaşma. 4: yumurtaların kesir kadarı.
//    Yanlışta ipler çözülür, yumurta ve dino sayısı değişir.
// =====================================================================================
const KE_RK=["#e0483e","#2f7fd1","#8a45c9","#e08a1e","#1f9a6a","#d1408a","#6b7a1c","#2aa5b8","#9a5a2c","#5361d6"];
const KE={W:380,H:372,
  yerler(f){if(f._yer)return f._yer;const n=f.n,C=n>24?7:n>15?6:5,R=Math.ceil(n/C),w=364/C,h=Math.min(44,172/R),y0=50+(172-R*h)/2,L=[];for(let i=0;i<n;i++){const row=Math.floor(i/C),son=row===R-1?n-row*C:C,s=f.toh*31+i*17;L.push({x:8+w*(i%C+.5+(C-son)/2)+((s*7)%13-6)*(C>6?.45:.9),y:y0+h*(row+.5)+((s*5)%9-4)*(R>4?.3:.8)})}Object.defineProperty(f,"_yer",{value:L,enumerable:false,configurable:true,writable:true});return L},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.ip=[];S.yol=null;S.an=null;S.okT=null;S.son=null;S.zem=null;S.bas=S.t;S.degis=null;f._yer=null;
    A.btn("↩ Çöz",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);ses("pop");return}S.ip.pop();S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);return}if(!S.ip.length){soyle(S,"Önce yumurtalara ip çiz.");return}
      S.msg=null;const d=this.neden(f,S);S.an={t0:S.t,ok:!d,ned:d,top:46+S.ip.length*9,bitti:false,son:-1}},"")},
  neden(f,S){const K=S.ip.map(q=>q.L.length),top=K.reduce((a,b)=>a+b,0),es=K.every(v=>v===K[0]);if(f.boy)return K.some(v=>v!==f.boy)?"Kementlerde "+ek(f.boy,"er")+" yumurta olmalıydı.":top===f.tasi?"":f.ke!=="kement1"?"Açıkta yumurta kaldı.":top<f.tasi?"Levhadakinden az yumurta kementledin.":"Levhadakinden fazla yumurta kementledin.";if(K.length>f.din)return"Her dino bir kement çeker. Sahipsiz kement kaldı.";if(K.length<f.din)return"Kementi olmayan dino kaldı.";
    if(!es)return"Kementler eşit olmadı, ipler dolaştı.";if(top===f.tasi)return"";return f.anne?"Anneye levhadaki kadar yumurta kalmadı.":f.kalan!=null?top<f.tasi?"Bir tur daha dağıtılacak kadar yumurta kaldı.":"Bu paylaşma olmadı.":f.kes?"Taşınan yumurta kesre uymadı.":top<f.tasi?"Açıkta yumurta kaldı.":"Yuvaya fazla yumurta geldi."},
  yenile(S,y){if(y==null)y=kilitVardi(S);const f=S.f;S.an=null;S.msg=null;S.yol=null;try{y=!!(y&&aileYenile(keKur,f,f.ke))}catch(e){y=false;zbErr("kement yenile",e)}f._yer=null;S.ip=[];S.degis=y?S.t:null},
  down(p,S){if(S.locked||(S.an&&!S.an.bitti))return;ipucuKapat();if(S.an){this.yenile(S);return}if(p.y<232)S.yol=[{x:p.x,y:p.y}]},
  move(p,S){if(!S.yol)return;const q=S.yol[S.yol.length-1];if(Math.hypot(p.x-q.x,p.y-q.y)>3)S.yol.push({x:p.x,y:clamp(p.y,32,236)});if(S.yol.length>420)S.yol.shift()},
  up(p,S){const Y=S.yol,f=S.f;if(!Y)return;S.yol=null;const E=this.yerler(f),bag=S.ip.flatMap(q=>q.L);let uz=0;for(let i=1;i<Y.length;i++)uz+=Math.hypot(Y[i].x-Y[i-1].x,Y[i].y-Y[i-1].y);
    if(uz<14){const i=E.findIndex(e=>Math.hypot(e.x-p.x,e.y-p.y)<22);if(i>=0&&bag.includes(i)){S.ip=S.ip.filter(q=>!q.L.includes(i));ses("pop");return}soyle(S,i>=0?"Parmağını kaldırmadan çevresine ip çiz.":"Yumurtaların çevresine ip çiz.");return}
    const A0=Y[0],B0=Y[Y.length-1],kap=uz>90&&Math.hypot(A0.x-B0.x,A0.y-B0.y)<Math.max(34,uz*.16);let L=[];
    if(kap){const ic=e=>{let c=false;for(let i=0,j=Y.length-1;i<Y.length;j=i++){const a=Y[i],b=Y[j];if((a.y>e.y)!==(b.y>e.y)&&e.x<(b.x-a.x)*(e.y-a.y)/(b.y-a.y)+a.x)c=!c}return c};E.forEach((e,i)=>{if(ic(e))L.push(i)})}
    {const de=e=>{for(let i=1;i<Y.length;i++){const a=Y[i-1],b=Y[i],dx=b.x-a.x,dy=b.y-a.y,t=clamp(((e.x-a.x)*dx+(e.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);if(Math.hypot(e.x-a.x-t*dx,e.y-a.y-t*dy)<11)return true}return false};const D=[];E.forEach((e,i)=>{if(de(e))D.push(i)});if(D.length>L.length)L=[...new Set(L.concat(D))]} // ip kendine yaklaşsa da üstünden geçtiği yumurtalar kemente girer
    L=L.filter(i=>!bag.includes(i));if(!L.length){soyle(S,"İpin içinde boşta yumurta yok. Yeniden çiz.");return}
    if(S.ip.length>=KE_RK.length){soyle(S,"Bu kadar kement yeter. Birini çöz.");return}const rk=KE_RK.findIndex((c,i)=>!S.ip.some(q=>q.r===i));S.ip.push({L,r:rk,t:S.t});S.msg=null;tin(340+S.ip.length*40)},
  // bitiş: 1. sınıfta tek büyük yuva (ikişerli sütunlar), öbürlerinde her kementin kendi yuvası; kalan yumurtalar üstte (4. turda annenin önünde) dizilir
  son(f,S){const D=S.ip.length,E=[],Y=[],art=[];let g=f.anne?292:372;
    if(f.ke==="kement1"){const v=(f.yuvada||0)/2,C=v+D,d=Math.min(34,300/C);S.ip.forEach((q,z)=>q.L.forEach((i,h)=>E[i]={x:190+(v+z-(C-1)/2)*d,y:h?198:160,s:29}));Y.push({x:190,y:165,w:Math.max(200,C*d+74),oy:.62*Math.max(200,C*d+74)>140?140/(.62*Math.max(200,C*d+74)):1});this.haz=[];for(let i=0;i<v*2;i++)this.haz.push({x:190+((i>>1)-(C-1)/2)*d,y:i%2?198:160})}
    else{const C=D<=4?D:Math.ceil(D/2),R=Math.ceil(D/C),w=Math.min(88,(g-8)/C-5);S.ip.forEach((q,z)=>{const r=Math.floor(z/C),k=r===R-1?D-r*C:C,cx=g/2+4+(z%C-(k-1)/2)*(w+5),cy=R>1?126+r*66:152,n=q.L.length,u=n>3?2:1,e=w*.31;Y.push({x:cx,y:cy,w,oy:1});q.L.forEach((i,h)=>{const sr=u>1&&h>=Math.ceil(n/2)?1:0,m=u>1?(sr?n-Math.ceil(n/2):Math.ceil(n/2)):n,j=sr?h-Math.ceil(n/2):h;E[i]={x:cx+(j-(m-1)/2)*w*.25,y:cy+(u>1?(sr?e*.95:e*.12):e*.5),s:e}})})}
    this.yerler(f).forEach((e,i)=>{if(!E[i])art.push(i)});const m=Math.min(14,art.length);art.forEach((i,h)=>{const r=Math.floor(h/14),k=Math.min(14,art.length-r*14);E[i]=f.anne?{x:334+(h-(art.length-1)/2)*22,y:232,s:24}:{x:190+(h-r*14-(k-1)/2)*26,y:66+r*25,s:23}});return{E,Y}},
  zemin(x,W,H){manzara(x,W,H,{ufuk:34,gok:["#8fa6c4","#c8d6e2"],tepe:["#8aa57a","#7f9c68"],tb:12,yer:["#d9c08a","#c2a066"],leke:"rgba(120,80,30,.18)"});x.fillStyle="#a7c46c";x.beginPath();x.moveTo(0,240);for(let px=0;px<=W;px+=38)x.quadraticCurveTo(px+19,231,px+38,240);x.lineTo(W,H);x.lineTo(0,H);x.closePath();x.fill()},
  ipCiz(x,P,renk,s){ // aynı kementteki yumurtaları saran ip: en yakın komşudan bağlanır
    if(!P.length)return;const B=[],K=[0],G=P.map((_,i)=>i).slice(1);while(G.length){let en=[1e9];K.forEach(a=>G.forEach(b=>{const d=Math.hypot(P[a].x-P[b].x,P[a].y-P[b].y);if(d<en[0])en=[d,a,b]}));K.push(en[2]);G.splice(G.indexOf(en[2]),1);B.push([en[1],en[2]])}
    const kat=(w,c)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap="round";x.lineJoin="round";x.beginPath();P.forEach(p=>{x.moveTo(p.x,p.y);x.lineTo(p.x+.1,p.y)});B.forEach(b=>{x.moveTo(P[b[0]].x,P[b[0]].y);x.lineTo(P[b[1]].x,P[b[1]].y)});x.stroke()};x.save();kat(s+9,renk);kat(s+2,"#f3e3b8");x.restore()},
  draw(x,S,A){kapanis(S,y=>this.yenile(S,y));const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.3:1,an=S.an,el=an?S.t-an.t0:0;
    if(an&&!an.bitti&&el>an.top){an.bitti=true;if(an.ok){S.okT=S.t;A.done()}else{soyle(S,an.ned);A.fail()}}
    zeminOnb(S,"zem",x,W,H,y=>this.zemin(y,W,H));
    // rüzgâr bulutları
    for(let i=0;i<3;i++){const X=((S.t*.35+i*150)%460)-40;spr(x,"hr_cloud",X,15+i%2*5,34,{yon:"w",al:.85})}
    const E=this.yerler(f),s=f.n>24?25:f.n>15?28:32,ot=ok?S.t-S.okT:0,yv=f.ke==="kement1",D=yv?4:f.din,dg=Math.min(62,(f.anne||yv?290:356)/Math.max(D,1)),dx=i=>(f.anne?158:yv&&!ok?222:190)+(i-(D-1)/2)*dg,SN=ok?(S.son||(S.son=this.son(f,S))):null,coz=an&&an.bitti&&!ok;
    const gc=z=>ok?yum((ot-Math.max(0,z)*4)/46):0;
    const yer=(i,z)=>{const e=E[i];let X=e.x,Y=e.y+s*.48,q=s;if(z>=0&&an&&!ok)X+=Math.sin(S.t/(coz?5:2)+z)*(coz?2.2:1.5)*a;if(ok){const c=gc(z),h=SN.E[i];X=ara(X,h.x,c);Y=ara(Y,h.y,c);q=ara(q,h.s,c)}return{x:X,y:Y,s:q}};
    const yvC=(q,al)=>{x.save();x.translate(q.x,q.y);x.scale(1,q.oy||1);yuva(x,0,0,q.w,{al});x.restore()};
    if(yv){const c=ok?yum(ot/30):0,q=ok?SN.Y[0]:{x:0,y:0,w:0,oy:1};yvC({x:ara(44,q.x,c),y:ara(290,q.y,c),w:ara(72,q.w,c),oy:ara(1,q.oy,c)},1);const g=f.yuvada||0;for(let i=0;i<g;i++){const bx=44+((i>>1)-(g/2-1)/2)*15,by=i%2?303:289,h=ok?this.haz[i]:{x:0,y:0};yumurta(x,ara(bx,h.x,c),ara(by,h.y,c),ara(18,29,c),{golge:false})}}
    else if(ok)SN.Y.forEach(q=>yvC(q,yum(ot/20)));
    S.ip.forEach((q,z)=>{const P=q.L.map(i=>{const p=yer(i,z);return{x:p.x,y:p.y-p.s*.48}}),c=gc(z);if(ok&&!yv&&c>.8)return;x.save();if(coz)x.globalAlpha=.4;this.ipCiz(x,P,KE_RK[q.r],ok?ara(s*.86,yv?16:14,c):s*.86);x.restore()});
    if(f.anne){const c=ok?yum(ot/40):0;dn(x,"hr_sauropod",ara(345,334,c),ara(313,206,c),(ok?64:58)+Math.sin(S.t/21)*2*a,{zip:ok?Math.abs(Math.sin(S.t/9))*4*a:0})}
    // yumurtalar
    E.forEach((e,i)=>{const z=S.ip.findIndex(q=>q.L.includes(i)),p=yer(i,z);if(coz&&z<0&&f.kalan==null&&!f.kes&&!f.boy&&!f.anne){x.save();x.globalAlpha=nabiz(S);x.strokeStyle="#ff6b00";x.lineWidth=3;x.beginPath();x.ellipse(p.x,p.y-p.s*.48,p.s*.5,p.s*.6,0,0,PI2);x.stroke();x.restore()}yumurta(x,p.x,p.y,p.s,{rot:(z<0?Math.sin(S.t/12+i*1.7)*.1:ok?Math.sin(S.t/9+i)*.05:0)*a})});
    if(S.yol&&S.yol.length>1){x.save();x.strokeStyle="#7a4a1e";x.lineWidth=6;x.lineCap="round";x.lineJoin="round";x.beginPath();S.yol.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.stroke();x.strokeStyle="#e8c078";x.lineWidth=3;x.stroke();x.restore()}
    // dinolar: her biri bir kement çeker
    for(let i=0;i<D;i++){const R=BY_R[i%5],u=an&&!an.bitti&&i<S.ip.length,bosta=!yv&&an&&an.bitti&&!ok&&i>=S.ip.length;const h=D>6?33:40;dn(x,R[0],dx(i)+(u?Math.sin(S.t/2+i)*2:0),312,h,{renk:R[1],sag:i<D/2,zip:Math.max(0,Math.sin(S.t/(ok?6:13)+i*1.4))*(ok?7:5)*a});if(bosta)yazK(x,"?",dx(i)+(i<D/2?-15:15),279,18,"#d9480f","#fff",4)}
    if(!ok&&f.lev){const w=yazW(x,f.lev,17.2,"900")+24;x.save();x.fillStyle="#fbeccb";x.strokeStyle="#8a5526";x.lineWidth=2.4;x.beginPath();x.roundRect(190-w/2,236,w,26,10);x.fill();x.stroke();x.restore();yaz(x,f.lev,190,250,17.2,"#4a2c10","900")}
    // el: ilk kementi gösterir
    if(!S.ip.length&&!S.yol&&!an&&S.t-S.bas>30&&(S.t%170)<120){const e=(S.t%170)/120*PI2,p=E[0],q=E[1],cx=(p.x+q.x)/2,cy=(p.y+q.y)/2,rx=Math.abs(p.x-q.x)/2+22,X=t=>cx+Math.cos(t-1.6)*rx,Y=t=>cy+Math.sin(t-1.6)*24;x.save();x.strokeStyle="rgba(122,74,30,.75)";x.lineWidth=4;x.setLineDash([7,5]);x.beginPath();for(let t=0;t<=e;t+=.15)t?x.lineTo(X(t),Y(t)):x.moveTo(X(t),Y(t));x.stroke();x.restore();spr(x,"e_1f446",X(e)+4,Y(e)+13,27,{al:.95})}
    if(ok){ozet(x,f.oz,f.anne?150:190,250,17.2)}
    yerSerit(x,W,H,{h:54,ow:51,soz:sozSec(S,ok,(yv?["Yumurtalar yuvaya taşındı!","Yuvaya tam yetti!","Dinolar çok iyi çekti!","Yuva doldu!"]:[f.din===1?"Kesir kadarı yuvada!":"Her yuvada eşit yumurta var!",f.kalan!=null?"En az yumurta arttı!":"Paylaşma tam oldu!","Dinolar çok iyi çekti!",f.anne?"Anneye de tam kaldı!":"Kementler tam oldu!"])[f.no],an&&!an.bitti?"Dinolar kementleri çekiyor…":S.degis!=null&&!S.ip.length?"İpler çözüldü, sayılar değişti. Yeniden hesapla.":!S.ip.length?"Parmağınla yumurtaların çevresine ip çiz.":"Çözmek için kemente dokun."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
const KES={};
function keKur(r,id,k,once){const f=KES[id](r,k,once);return f&&Object.assign({ke:id,no:k,toh:ri(r,1,99),celebMs:3600},f)}
// 1. sınıf (14 Şubat): ikişer sayma, 20'ye kadar (MAT.1.1.5)
KES.kement1=(r,k,once)=>{const t=[ri(r,3,4),ri(r,4,6),ri(r,5,8),ri(r,6,8)][k]*2,n=t+[ri(r,2,3),ri(r,2,5),ri(r,2,4),ri(r,2,4)][k];if(n>20||once&&k<3&&t<=once.tasi)return null;let g=0,lev=t+" yumurta taşınacak";if(k===3){g=ri(r,2,3)*2;if(t-g<6)return null;lev=g+" yumurta yuvada, "+t+" olacak"}const c=t-g;
  return{n:k===3?Math.min(20,c+ri(r,2,4)):n,yuvada:g,boy:2,din:c/2,tasi:c,lev,a:"kement1-"+k+"-"+n+"-"+t+"-"+g,ansTxt:c+" yumurta, ikişerli "+c/2+" kement",oz:k===3?g+" + "+c+" = "+t+" yumurta":c/2+" kement, "+c+" yumurta",t:"İkişer sayma",q:["Fırtına geliyor! Levhadaki kadar yumurtayı ikişer ikişer kementle, dinolar yuvaya çeksin.","Yeni levha daha çok yumurta istiyor. Levhadaki kadarını yine ikişerli kementle.","Yük arttı! Levhadaki kadar yumurtayı ikişerli kementle.","Yuvada biraz yumurta var. Eksikleri ikişerli kementle, yuva dolsun."][k],hint:["Her kementte 2 yumurta olsun. İkişer sayarak levhadaki sayıya ulaş.","Her yeni kementte 2 artır. Fazla yumurtalar yerinde kalsın.","Levhadaki sayıda kaç tane 2 var? O kadar kement yap.","Yuvadaki sayıdan başla, ikişer ikişer ileri say."][k]}};
// 2. sınıf (17 Şubat): eşit paylaşma ve gruplama, 20'ye kadar (MAT.2.2.4)
KES.kement2=(r,k,once)=>{const L=[];for(let d=2;d<=5;d++)for(let b=2;b<=6;b++)if(d*b<=20&&d*b>=8)L.push([d,b]);const[d,b]=sec(r,L),n=d*b;if(once&&(n===once.n||d===once.din&&k<3))return null;
  if(k===0&&b>5)return null;if(k===0)return{n,din:d,boy:b,tasi:n,lev:"her kementte "+b+" yumurta",a:"kement2-0-"+n+"-"+b,ansTxt:n+" ÷ "+b+" = "+d+" kement",oz:n+" ÷ "+b+" = "+d,t:"Eşit gruplama",q:"Fırtına geliyor! Yumurtaları levhadaki gibi eşit kementle, dinolar çeksin.",hint:"Bir kemente "+b+" yumurta al. Sonra yenisine başla, açıkta yumurta kalmasın."};
  if(k===3){const e=ri(r,1,3),n2=n+e;if(d*b<10||n2>22)return null;return{n:n2,din:d,tasi:n,anne:1,boy:0,lev:e+" yumurta anneye kalacak",a:"kement2-3-"+n2+"-"+d,ansTxt:n2+" − "+e+" = "+n+", "+n+" ÷ "+d+" = "+b,oz:n2+" − "+e+" = "+n+", "+n+" ÷ "+d+" = "+b,t:"Çıkarma ve eşit paylaşma",q:"Anne birkaç yumurtayı kendi alacak. Kalanını dinolara eşit kementle.",hint:"Önce annenin yumurtalarını ayır. Kalanı "+d+" dinoya eşit paylaştır."}}
  return{n,din:d,tasi:n,boy:0,lev:n+" yumurta, "+d+" dino",a:"kement2-"+k+"-"+n+"-"+d,ansTxt:n+" ÷ "+d+" = "+b+", her kementte "+b,oz:n+" ÷ "+d+" = "+b,t:"Eşit paylaşma",q:k===1?"Şimdi her dino bir kement çekecek. Yumurtaları eşit paylaştır.":"Yeni yumurtalar, başka sayıda dino. Kementler yine eşit olsun.",hint:k===1?"Kaç dino var? Yumurtaları birer birer dağıtmayı düşün: herkese kaç düşer?":ek(d,"er")+" say: "+n+" sayısına kaç adımda varırsın?"}};
// 3. sınıf (19 Şubat): kalanlı bölme (MAT.3.2.3)
KES.kement3=(r,k,once)=>{const d=ri(r,k?4:3,[4,6,7,8][k]),b=ri(r,2,[4,5,6,5][k]),e=ri(r,k===0?1:2,d-1),n=d*b+e;if(n<[10,14,19,22][k]||n>[17,24,29,32][k]||e<1||once&&(n<=once.n||d===once.din))return null;
  return{n,din:d,tasi:n-e,kalan:e,boy:0,lev:d+" dino, eşit kement",a:"kement3-"+k+"-"+n+"-"+d,ansTxt:n+" ÷ "+d+": her kementte "+b+", "+e+" yumurta artar",oz:"her kementte "+b+", artan "+e,t:"Kalanlı bölme",q:["Fırtına geliyor! Dinolara eşit kementle, taşınamayan en az olsun.","Şimdi daha çok dino var. Eşit kementler yap, artan olabildiğince az olsun.","Yumurtalar çoğaldı. Eşit kementlerle en çok yumurtayı taşı.","Son yük en büyüğü! Kementler eşit olsun, artan dino sayısından az kalsın."][k],hint:["Dinolara birer birer dağıt. Herkese yetmeyen son yumurtalar artar.",ek(d,"in")+" katlarını say. "+ek(n,"i")+" geçmeyen en büyük kat hangisi?","Kaç dino var? Artan yumurta dino sayısından az olmalı.",n+" yumurtayı "+d+" eşit gruba böl. Bir grupta kaç yumurta olur?"][k]}};
// 4. sınıf (20 Şubat): çokluğun kesir kadarı (M.4.1.6.3)
KES.kement4=(r,k,once)=>{const n=sec(r,[[12,15,16],[12,15,18,20],[18,20,24],[20,24,28,30]][k]),q=sec(r,[3,4,5,6,7,8].filter(z=>n%z===0&&n/z>1&&n/z<7));if(!q)return null;const p=ri(r,2,q-1);if(p<1||[2,3].some(z=>p%z===0&&q%z===0)||p>7)return null;const b=n/q,ks=p+"/"+q;if(once&&(n<=once.n||k===1&&p*b<=once.tasi))return null;
  if(k===3){const c=q-p;if(c<2||c===p)return null;return{n,din:c,tasi:c*b,kes:ks,boy:0,lev:ks+" kadarı burada kalacak",a:"kement4-3-"+n+"-"+ks,ansTxt:ek(n,"in")+" "+ks+" kadarı "+p*b+" kalır, "+c+" kementte "+b+"'"+ek(b,"er").split("'")[1]+" yumurta",oz:c+" kement, "+c*b+" yumurta taşındı",t:"Kesir kadarı ve kalanı",q:"Dikkat! Levha kalacak yumurtaları söylüyor. Gerisini dinolara eşit kementle.",hint:"Önce kalacak yumurtaları hesapla. Taşınacakları "+c+" dinoya eşit paylaştır."}}
  if(p<2&&k)return null;return{n,din:p,tasi:p*b,kes:ks,boy:0,lev:"yumurtaların "+ks+" kadarı",a:"kement4-"+k+"-"+n+"-"+ks,ansTxt:ek(n,"in")+" "+ks+" kadarı "+p*b+": "+p+" kement, her birinde "+b,oz:ek(n,"in")+" "+ks+" kadarı "+p*b,t:"Çokluğun kesir kadarı",q:["Fırtına geliyor! Levhadaki kesir kadar yumurtayı dinolara eşit kementle.","Yeni yumurtalar geldi. Levhadaki kesir kadarını dinolara eşit kementle.","Yumurtalar çoğaldı. Kesir kadarını bul, dinolara eşit kementlerle paylaştır."][k],hint:["Bütün yumurtaları say, "+q+" eş gruba ayır. Bir grup kaç yumurta?","Önce paydaya böl: bir eş grubu bul. Sonra pay kadar kement yap.","Bir kement bütünün 1/"+q+" kadarı. Kaç yumurta eder?"][k]}};
[1,2,3,4].forEach(g=>{const id="kement"+g;OYUN[id]={sinif:g,uret:aileUret(keKur,id),spec:()=>Object.assign({},KE,{bg:()=>{}})};gorev(id,"Yumurtaları doğru kementle, yuvaya taşınsın");
  (Z.denet=Z.denet||{})[id]=(f,i,F)=>{if(f.tasi%f.din||f.tasi>f.n||f.din<1||f.din>10)return"paylaşma";if(f.boy&&f.tasi!==f.boy*f.din)return"boy";if(f.n>[0,20,22,32,30][g])return"sınır "+f.n;const E=KE.yerler(f);for(let a=0;a<E.length;a++)for(let b=0;b<a;b++)if(Math.hypot(E[a].x-E[b].x,E[a].y-E[b].y)<30)return"yakın yumurta";if(f.lev.length>32)return"uzun levha";return""}});
// ID: kement1 kement2 kement3 kement4
// =====================================================================================
// D) DİNO KREŞİ AİLESİ (tsub1kres, otab2, otab3, otab4): uyku saati. Dört sınıf TEK motor (OT).
//    Tablonun her gözü bir oda; soldaki ve üstteki yazı odada kaç yatak olduğunu söyler, kapılar kapalıdır. Çocuk yavru grubunu
//    tam sığacağı odaya gönderir. Tamam'da oda açılır, yavrular yataklara yerleşir: yatak yetmezse yavru ayakta, çoksa yatak boş kalır.
//    1: solda + sağda yatak. 2 ve 3: sıra × sıradaki yatak. 4: odadaki yatakların kesir kadarı boş.
//    Turlar bağlı: yatanlar uyur, kreş büyür; 3. turda aynı sayıda yatağı olan oda doludur, 4. turda başlık silinmiştir.
//    Yanlıştan sonra yeni gruplar gelir (odaları tek tek deneyerek geçilemez).
// =====================================================================================
const otSig=(f,i,j)=>{const a=f.sat[i],b=f.sut[j];return f.tip==="top"?a+b:f.tip==="kesir"?a*b[0]/b[1]:a*b},otHiz=n=>n>24?1.7:n>14?2.5:3.4;
const otGiz=(f,t,i)=>!!f.gizli&&f.gizli.some(g=>g[0]===t&&g[1]===i);
const otIslem=(f,i,j)=>{const a=f.sat[i],b=f.sut[j],v=otSig(f,i,j);return f.tip==="top"?a+" + "+b+" = "+v:f.tip==="kesir"?ek(a,"in")+" "+b[0]+"/"+b[1]+" kadarı "+v:a+" × "+b+" = "+v};
const otOdaSoz=(f,i,j)=>{const a=f.sat[i],b=f.sut[j];return f.tip==="top"?"solda "+a+", sağda "+b+" yatak":f.tip==="kesir"?a+" yatak, "+b[1]+" eş sıra, "+b[0]+" sıra boş":a+" sıra, her sırada "+b+" yatak"};
const OT_R=["dino_b","dino_r","dino_g","dino_o","dino_p"];
const OT={W:380,H:372,X:72,Y:37,G:304,B:163,
  olc(nr,nc){return{w:this.G/nc,h:this.B/nr}},
  oda(f,S,i,j){const n=this.olc(f.sat.length,f.sut.length),u=f.onceki?yum((S.t-S.bas)/36):1;if(u>=1)return{x:this.X+j*n.w,y:this.Y+i*n.h,w:n.w,h:n.h,al:1};const o=this.olc(f.onceki[0],f.onceki[1]),y=i>=f.onceki[0]||j>=f.onceki[1];return{x:this.X+j*ara(o.w,n.w,u),y:this.Y+i*ara(o.h,n.h,u),w:ara(o.w,n.w,u),h:ara(o.h,n.h,u),al:y?u:1}},
  kart(f,k){const n=f.grup.length,w=(366-(n-1)*6)/n;return{x:7+k*(w+6),y:207,w,h:107}},
  yavruYer(b,n,i){const c=Math.max(4,Math.floor((b.w-16)/21));let j=0,k=i;while(k>=c-(j%2)){k-=c-(j%2);j++}const R=(()=>{let r2=0,m=n;while(m>0){m-=c-(r2%2);r2++}return r2})(),ad=Math.min(21,74/R);return{x:b.x+b.w/2+(k-(c-(j%2)-1)/2)*21,y:b.y+52+(74-R*ad)/2+j*ad-(R>3?2:R<3?6:0)}},
  init(f,S,A){A.c.noTheme=true;this.Y=f.tip==="kesir"?51:37;this.B=200-this.Y;S.msg=null;S.yer=f.grup.map(()=>null);S.sec=null;S.cek=null;S.an=null;S.okT=null;S.zem=null;S.bas=S.t;S.hat=null;S.kos=[];
    A.btn("↩ Boşalt",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);ses("pop");return}S.yer=f.grup.map(()=>null);S.sec=null;S.msg=null;S.hat=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);return}const k=S.yer.filter(v=>!v).length;if(k){soyle(S,k===f.grup.length?"Önce grupları odalara gönder.":"Bir grup hâlâ bekliyor. Ona da oda bul.");return}
      S.msg=null;S.sec=null;S.hat=null;const L=[];let t=6,dur=-1;for(let q=0;q<f.grup.length;q++){const[i,j]=S.yer[q],yt=otSig(f,i,j),n=f.grup[q].n,s=14+Math.min(n,yt)*otHiz(yt)+f.sat.length*7+(n===yt?26:20);L.push({q,i,j,bas:t,sure:s});t+=s+8;if(n!==yt){dur=q;break}}S.an={t0:S.t,L,dur,top:t,bitti:false,son:0}},"")},
  yenile(S,y){if(y==null)y=kilitVardi(S);const f=S.f;S.an=null;S.msg=null;S.hat=null;S.sec=null;S.cek=null;S.kos=[];try{y=!!(y&&otYenile(f))}catch(e){y=false;zbErr("kreş yenile",e)}S.yer=f.grup.map(()=>null);S.degis=y?S.t:null;if(y)try{$("#q").textContent=f.q}catch(e){}},
  odaBul(f,S,p){for(let i=0;i<f.sat.length;i++)for(let j=0;j<f.sut.length;j++)if(hit(p,this.oda(f,S,i,j)))return[i,j];return null},
  gonder(S,k,o){const f=S.f,d=f.dolu.find(q=>q.i===o[0]&&q.j===o[1]);if(d){soyle(S,"Bu odada "+d.n+" yavru uyuyor. Boş bir oda seç.");return false}S.yer.forEach((v,z)=>{if(v&&v[0]===o[0]&&v[1]===o[1])S.yer[z]=null});S.yer[k]=o;S.kos.push({k,t:S.t});S.sec=null;S.msg=null;if(S.hat===k)S.hat=null;ses("pop");return true},
  down(p,S){if(S.locked||(S.an&&!S.an.bitti))return;const f=S.f;ipucuKapat();if(S.an){this.yenile(S);return}
    for(let k=0;k<f.grup.length;k++)if(!S.yer[k]&&hit(p,this.kart(f,k))){S.cek={k,x:p.x,y:p.y,x0:p.x,y0:p.y};S.msg=null;return}
    const o=this.odaBul(f,S,p);if(!o)return;const k=S.yer.findIndex(v=>v&&v[0]===o[0]&&v[1]===o[1]);
    if(k>=0&&S.sec==null){S.yer[k]=null;S.sec=k;if(S.hat===k)S.hat=null;S.msg=null;ses("pop");return}
    if(S.sec==null){const b=S.yer.map((v,z)=>v?-1:z).filter(z=>z>=0);if(b.length===1)S.sec=b[0];else{const d=f.dolu.find(q=>q.i===o[0]&&q.j===o[1]);soyle(S,d?"Bu odada "+d.n+" yavru uyuyor.":b.length?"Önce bir gruba dokun, sonra odaya.":"Bütün gruplar odalarda. Hazırsan Tamam'a bas.");return}}
    this.gonder(S,S.sec,o)},
  move(p,S){if(S.cek){S.cek.x=p.x;S.cek.y=p.y}},
  up(p,S){const c=S.cek;if(!c)return;S.cek=null;if(Math.hypot(c.x-c.x0,c.y-c.y0)<10){S.sec=S.sec===c.k?null:c.k;ses("pop");return}const o=this.odaBul(S.f,S,c);if(o)this.gonder(S,c.k,o)},
  zemin(x,W,H){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#f3dcb4");g.addColorStop(1,"#e2c28c");x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle="#b98a4f";x.fillRect(0,203,W,H-203);x.strokeStyle="rgba(110,70,30,.35)";x.lineWidth=1.4;for(let i=0;i<5;i++){x.beginPath();x.moveTo(0,226+i*24);x.lineTo(W,226+i*24);x.stroke()}for(let i=0;i<14;i++){const y=203+(i%5)*24;x.beginPath();x.moveTo((i*83+30)%W,y);x.lineTo((i*83+30)%W,y+24);x.stroke()}},
  yatak(x,cx,cy,w,al){spr(x,"e_1f6cf",cx,cy,w,{yon:"w",al})},
  // yatakların yerleri: P alanına sığan düzen. top: solda a, sağda b yatak. carp: a sıra, b sütun. kesir: payda kadar eş sıra, yalnız pay kadar sıra boş
  duzen(P,f,i,j){const a=f.sat[i],b=f.sut[j],L=[];let cw,ch;if(f.tip==="top"){const R=P.h<90?2:3,c1=Math.ceil(a/R),c2=Math.ceil(b/R),C=c1+c2+.8;cw=Math.min(P.mx,P.w/C);ch=Math.min(cw*.8,P.h/R);const x0=P.x+P.w/2-C*cw/2+cw/2,y0=P.y+P.h/2-(R-1)*ch/2;for(let k=0;k<a;k++)L.push({x:x0+Math.floor(k/R)*cw,y:y0+k%R*ch});for(let k=0;k<b;k++)L.push({x:x0+(c1+.8+Math.floor(k/R))*cw,y:y0+k%R*ch});return{L,cw,ch,dolu:[],orta:x0+(c1-.5+.4)*cw}}
    const r2=f.tip==="kesir"?b[1]:a,c=f.tip==="kesir"?a/b[1]:b,bs=f.tip==="kesir"?b[0]:a,D=[];cw=Math.min(P.mx,P.w/c);ch=Math.min(cw*.82,P.h/r2);const x0=P.x+P.w/2-(c-1)*cw/2,y0=P.y+P.h/2-(r2-1)*ch/2;for(let p=0;p<r2;p++)for(let q=0;q<c;q++)(p<bs?L:D).push({x:x0+q*cw,y:y0+p*ch});return{L,cw,ch,dolu:D,c,r2}},
  // bir gözdeki örnek açık oda (yalnız 1. turda, hiçbir gruba uymayan oda)
  acikOda(x,b,f,i,j){x.save();x.fillStyle="#fff3d6";x.beginPath();x.roundRect(b.x+5,b.y+5,b.w-10,b.h-10,8);x.fill();x.restore();const d=this.duzen({x:b.x+9,y:b.y+8,w:b.w-18,h:b.h-16,mx:38},f,i,j),w=Math.min(d.cw*.9,d.ch*1.35);d.dolu.forEach(p=>{this.yatak(x,p.x,p.y,w);dn(x,"dino_g",p.x+w*.1,p.y,Math.max(11,w*.55),{golge:false})});d.L.forEach(p=>this.yatak(x,p.x,p.y,w))},
  gosterim(x,f,S,z,a){const an=S.an,t=S.t-an.t0-z.bas,ac=yum(t/12),g=f.grup[z.q],yt=otSig(f,z.i,z.j),b0=this.oda(f,S,z.i,z.j),P={x:ara(b0.x,4,ac),y:ara(b0.y,3,ac),w:ara(b0.w,372,ac),h:ara(b0.h,199,ac)};
    x.save();x.fillStyle="rgba(40,25,10,.35)";x.beginPath();x.roundRect(P.x+1,P.y+4,P.w,P.h,16);x.fill();const gr=x.createLinearGradient(0,P.y,0,P.y+P.h);gr.addColorStop(0,"#fff6e0");gr.addColorStop(1,"#f0d9aa");x.fillStyle=gr;x.beginPath();x.roundRect(P.x,P.y,P.w,P.h,16);x.fill();x.strokeStyle="#8a5526";x.lineWidth=3.5;x.stroke();x.restore();if(ac<1)return;
    const cok=(f.tip==="kesir"?f.sut[z.j][1]:f.sat[z.i])>3&&f.tip!=="top",dz=this.duzen({x:14,y:(f.tip==="kesir"?41:34)+(cok?8:0),w:f.tip==="top"?300:290,h:(f.tip==="kesir"?152:158)-(cok?8:0),mx:58},f,z.i,z.j),bw=Math.min(dz.cw*.84,dz.ch*(dz.r2>4?1.12:1.3)),L=dz.L,c=dz.c||1,hz=otHiz(yt);
    hap(x,otOdaSoz(f,z.i,z.j),168,19,17.2,"#8a5526","#fff");if(dz.orta){x.strokeStyle="rgba(138,85,38,.5)";x.lineWidth=2;x.beginPath();x.moveTo(dz.orta,44);x.lineTo(dz.orta,186);x.stroke()}
    dz.dolu.forEach((p,i)=>{this.yatak(x,p.x,p.y,bw);dn(x,"dino_g",p.x+bw*.1,p.y,Math.max(dz.r2>4?13:15,Math.min(27,bw*.56)),{golge:false,sy:1+Math.sin(S.t/20+i)*.05*a})});L.forEach(p=>this.yatak(x,p.x,p.y,bw));
    const vr=i=>14+i*hz+(dz.c?Math.floor(i/c)*7:0),H2=Math.max(dz.r2>4?15:yt>30?16:20,Math.min(27,bw*.56));let say=0;
    for(let i=0;i<g.n;i++){const tas=i>=yt,s={x:348,y:196};if(!tas){const u=yum((t-vr(i)+12)/12);if(u<=0)continue;if(u>=1)say=i+1;const p=L[i];dn(x,g.k,ara(s.x,p.x+bw*.1,u),ara(s.y,p.y,u)-Math.sin(u*Math.PI)*18,H2,{golge:false})}
      else{const u=yum((t-vr(yt-1)-(i-yt)*2)/14);if(u<=0)continue;const q=i-yt;if(q>=6)continue;dn(x,g.k,326+(q%2)*24,92+Math.floor(q/2)*32+Math.sin(S.t/4+q)*1.6*a,24,{golge:false,al:u})}
    if(g.n-yt>6&&t>vr(yt-1)+30)hap(x,"+"+(g.n-yt-6),339,182,17.2,"#d9480f","#fff")}
    if(t>z.sure-16||an.bitti){if(g.n<yt){x.save();x.globalAlpha=nabiz(S);x.strokeStyle="#ff6b00";x.lineWidth=4;x.beginPath();x.roundRect(8,34,310,160,14);x.stroke();x.restore()}
      if(g.n>yt){x.save();x.globalAlpha=nabiz(S);x.strokeStyle="#ff6b00";x.lineWidth=3;x.beginPath();x.roundRect(311,60,56,106,10);x.stroke();x.restore()}}
    if(g.n===yt&&dz.c)for(let i=0;i<L.length/c;i++){const m=(i+1)*c;if(say<m)continue;const p=L[i*c+c-1],X=Math.min(p.x+bw/2+12,346);x.save();x.fillStyle="#22314d";x.beginPath();x.arc(X,p.y,12.5,0,PI2);x.fill();x.strokeStyle="#fff";x.lineWidth=2;x.stroke();x.restore();yaz(x,m,X,p.y+1,17.2,"#fff","900")}
    const sy=Math.min(say,g.n);if(sy>an.son){an.son=sy;if(sy%Math.max(2,c)===0||sy===g.n)tin(380+sy*14)}},
  draw(x,S,A){kapanis(S,y=>this.yenile(S,y));const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.3:1,an=S.an,el=an?S.t-an.t0:0;
    if(an&&!an.bitti&&el>an.top-8){an.bitti=true;if(an.dur<0){S.okT=S.t;A.done()}else{const z=an.L[an.dur],g=f.grup[z.q].n,yt=otSig(f,z.i,z.j);soyle(S,g>yt?"Yatak yetmedi, ayakta kalan yavrular var.":"Boş yatak kaldı, bu oda gruba uymadı.");A.fail()}}
    zeminOnb(S,"zem",x,W,H,y=>this.zemin(y,W,H));
    const z0=an&&!ok?(an.L.find(q=>el>=q.bas&&el<q.bas+q.sure+8)||(an.bitti?an.L[an.L.length-1]:null)):null,kapli=z0&&S.t-an.t0-z0.bas>=12;
    // başlıklar
    if(!kapli){const hd=(b,t1,t2,gz)=>{x.save();x.fillStyle="rgba(60,35,10,.25)";x.beginPath();x.roundRect(b.x+1,b.y+2.5,b.w,b.h,9);x.fill();x.fillStyle=gz?"#fff":"#8a5526";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();x.strokeStyle=gz?"#ff6b00":"#5d3616";x.lineWidth=gz?3:1.6;if(gz)x.setLineDash([5,4]);x.stroke();x.restore();if(Array.isArray(t1)){yaz(x,"boş",b.x+b.w/2-17,b.y+b.h/2+1,17.2,gz?"#c2410c":"#fff","900");kesirYaz(x,gz?"?":t1[0],gz?"?":t1[1],b.x+b.w/2+20,b.y+b.h/2,17.2,gz?"#c2410c":"#fff")}else yaz(x,t1,b.x+b.w/2,b.y+b.h/2+1,17.2,gz?"#c2410c":"#fff","900")};
    for(let j=0;j<f.sut.length;j++){const b=this.oda(f,S,0,j),gz=otGiz(f,"sut",j);x.save();x.globalAlpha=b.al;hd({x:b.x+3,y:5,w:b.w-6,h:this.Y-8},f.tip==="kesir"?f.sut[j]:(f.tip==="top"?"sağda ":"sırada ")+(gz&&!ok?"?":f.sut[j]),0,gz&&!ok);x.restore()}
    if(f.tip==="kesir"&&!ok)yaz(x,"yatak",37,28,17.2,"#5d3616","900");
    for(let i=0;i<f.sat.length;i++){const b=this.oda(f,S,i,0),gz=otGiz(f,"sat",i);x.save();x.globalAlpha=b.al;hd({x:3,y:b.y+3,w:67,h:b.h-6},f.tip==="top"?"solda "+(gz&&!ok?"?":f.sat[i]):(gz&&!ok?"?":f.sat[i])+(f.tip==="kesir"?"":" sıra"),0,gz&&!ok);x.restore()}
    // odalar
    for(let i=0;i<f.sat.length;i++)for(let j=0;j<f.sut.length;j++){const b=this.oda(f,S,i,j),d=f.dolu.find(q=>q.i===i&&q.j===j),k=S.yer.findIndex(v=>v&&v[0]===i&&v[1]===j),us=S.cek&&!d&&hit(S.cek,b),kot=k>=0&&false,orn=f.ornek&&f.ornek[0]===i&&f.ornek[1]===j&&k<0;x.save();x.globalAlpha=b.al;x.fillStyle=(i+j)%2?"#fbe7bd":"#f6dca6";x.beginPath();x.roundRect(b.x+2,b.y+2,b.w-4,b.h-4,10);x.fill();x.strokeStyle=us?"#7c5cff":kot?"#ff6b00":k>=0?(ok?"#1f7a55":"#7c5cff"):"#c79a55";x.lineWidth=us||kot||k>=0?3.6:1.8;x.stroke();
      if(orn)this.acikOda(x,b,f,i,j);else{const g=d||(k>=0?f.grup[k]:null),dh=Math.min(b.h-9,58),dx=g?b.x+dh*.29+8:b.x+b.w/2;sprG(x,"hr_door",dx,b.y+b.h-4,dh,{yon:"h"});
        if(g){const uy=d||ok,cx=dx+dh*.29+(b.w-dh*.58-14)/2+3,kosu=k>=0?S.kos.find(e=>e.k===k&&S.t-e.t<16):null;if(!kosu){const h=Math.min(27,b.h*.42);dn(x,g.k,cx-(uy?6:0),b.y+b.h-6,h,{golge:false,sag:false,zip:uy?0:Math.max(0,Math.sin(S.t/9+i+j))*4*a,sy:uy?1+Math.sin(S.t/20+i*2+j)*.05*a:1});yazK(x,g.n,cx,b.y+Math.max(13,b.h*.25),18,ok&&!d?"#1f7a55":"#5a2c08","#fff",4);if(uy)for(let q=0;q<2;q++){const u=((S.t/54+q*.5+i*.3+j*.2)%1);yazK(x,"z",cx+9+u*17,b.y+b.h-18-u*20,15.5+u*3,"#5b3fd6","rgba(255,255,255,"+(1-u)+")",3)}}}}
      x.restore()}
    }
    // bekleyen gruplar
    f.grup.forEach((g,k)=>{const b=this.kart(f,k),v=S.yer[k],cek=S.cek&&S.cek.k===k,sc=S.sec===k;x.save();x.fillStyle="rgba(50,30,10,.3)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,14);x.fill();x.fillStyle=v?"#e8d3a6":"#fffaf0";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,14);x.fill();x.strokeStyle=sc?"#7c5cff":"#c79a55";x.lineWidth=sc?4:2;x.stroke();x.restore();
      if(v){yaz(x,ok?"uyudu":"odaya gitti",b.x+b.w/2,b.y+b.h/2-(ok?(f.tip==="kesir"?34:14):0),17.2,"#8a6a3c","800");return}hap(x,g.n+" yavru",b.x+b.w/2,b.y+16,17.2,"#5b3fd6","#fff");if(cek)return;
      if(g.n>20){const o=Math.floor(g.n/10),bl=g.n%10,sl=Math.sin(S.t/14)*2*a;for(let i=0;i<o;i++){const X=b.x+b.w/2+(i%3-(Math.min(3,o-Math.floor(i/3)*3)-1)/2)*42-(bl?24:0),Y=b.y+(o>3?66:84)+Math.floor(i/3)*36;dn(x,g.k,X-7,Y-14+sl*(i%2?1:-1),20,{golge:false});dn(x,g.k,X+8,Y-14-sl*(i%2?1:-1),20,{golge:false});sprG(x,"hr_basket",X,Y+4,30,{yon:"h"});yazK(x,10,X,Y-6,17.2,"#5a2c08","#fff",4)}for(let i=0;i<bl;i++)dn(x,g.k,b.x+b.w-46+(i%2)*21,b.y+(bl>4?53:54)+Math.floor(i/2)*(bl>8?12:bl>6?15:18),19,{golge:false,zip:Math.max(0,Math.sin(S.t/10+i*1.7))*3*a});return}
      for(let i=0;i<g.n;i++){const p=this.yavruYer(b,g.n,i);dn(x,g.k,p.x,p.y,20,{golge:false,sag:Math.sin(S.t/50+i*2.1+k)>0,zip:Math.max(0,Math.sin(S.t/(sc?5:10)+i*1.7))*(sc?5:4)*a})}});
    // sürüklenen ya da odaya koşan grup
    const surU=(k,cx,cy)=>{const g=f.grup[k],n=Math.min(g.n,9);for(let i=0;i<n;i++)dn(x,g.k,cx+(i%3-1)*17,cy+Math.floor(i/3)*14,20,{golge:false,zip:Math.abs(Math.sin(S.t/3+i))*4*a});hap(x,g.n+" yavru",cx,cy-32,17.2,"#5b3fd6","#fff")};
    S.kos=S.kos.filter(e=>S.t-e.t<16);S.kos.forEach(e=>{const v=S.yer[e.k];if(!v)return;const u=yum((S.t-e.t)/16),b=this.kart(f,e.k),d=this.oda(f,S,v[0],v[1]);surU(e.k,ara(b.x+b.w/2,d.x+d.w/2,u),ara(b.y+50,d.y+d.h*.7,u))});
    if(S.cek)surU(S.cek.k,S.cek.x,S.cek.y+6);
    if(!an&&!S.cek&&S.sec==null&&!S.yer.some(Boolean)&&S.t-S.bas>40&&(S.t%150)<100){const e=yum((S.t%150)/80),b=this.kart(f,0);spr(x,"e_1f446",b.x+b.w/2+68,ara(b.y+76,this.Y+this.B-10,e),29,{al:.92})}
    // oda gösterisi
    if(z0)this.gosterim(x,f,S,z0,a);
    if(ok){const u=yum((S.t-S.okT)/40);x.save();x.globalCompositeOperation="multiply";const c1=Math.round(255-u*92),c2=Math.round(255-u*82),c3=Math.round(255-u*14);x.fillStyle="rgb("+c1+","+c2+","+c3+")";x.fillRect(0,0,W,203);x.restore();spr(x,"hr_crescent_moon",37,20,27,{al:u,rot:Math.sin(S.t/30)*.08*a});f.grup.forEach((g,k)=>{const v=S.yer[k],b=this.kart(f,k),M=f.tip==="kesir"?otIslem(f,v[0],v[1]).replace(/ (\d+)$/,"|$1 yatak").split("|"):[otIslem(f,v[0],v[1])];M.forEach((s,q)=>ozet(x,s,b.x+b.w/2,b.y+b.h/2+(M.length>1?-3+q*31:18),17.2))})}
    yerSerit(x,W,H,{h:54,ow:51,renk:["#a87a44","#8a5f30"],soz:sozSec(S,ok,["Hepsi yatağında, iyi uykular!","Yeni odalar da doldu!","Aynı sayıda yatak, başka oda!","Bütün kreş uyudu!"][f.no],an&&!an.bitti?"Yavrular yataklara yerleşiyor…":S.degis!=null&&!S.yer.some(Boolean)&&S.sec==null?"Yeni gruplar geldi. Odalarını bul.":S.sec!=null?"Şimdi bu gruba uygun odaya dokun.":S.yer.every(Boolean)?"Hazırsan Tamam'a bas.":"Bir grubu tut, tam sığacağı odaya sürükle."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
const OTS={};const OT_B=[[2,2],[2,3],[3,3],[3,3]];
const otBos=(nr,nc,dolu)=>{const L=[];for(let i=0;i<nr;i++)for(let j=0;j<nc;j++)if(!dolu.some(q=>q.i===i&&q.j===j))L.push([i,j]);return L};
// k. tur: dolu odalara göre iki boş oda seçer; sığaları boş odalar içinde tek olmalı
function otTur(r,id,k,sat,sut,dolu,no,eski){const B=OTS[id],[nr,nc]=OT_B[k],o={tip:B.tip,sat:sat.slice(0,nr),sut:sut.slice(0,nc)},v=z=>otSig(o,z[0],z[1]),L=otBos(nr,nc,dolu);
  for(let d=0;d<60;d++){const K=karis(r,L).slice(0,2);if(v(K[0])===v(K[1])||K.some(z=>L.filter(q=>v(q)===v(z)).length!==1))continue;if(eski&&eski===K.map(v).join())continue;
    if(k===0&&!K.every(z=>v(z)>=B.bas[0]&&v(z)<=B.bas[1]))continue;if(k===1&&!K.some(z=>z[1]===2))continue;if(k===2&&!K.some(z=>z[0]===2&&dolu.some(q=>q.n===v(z))))continue;
    const f=Object.assign(o,{ot:id,no:k,fk:no,dolu:dolu.map(q=>Object.assign({},q)),cev:K,grup:K.map((z,i)=>({n:v(z),k:OT_R[(no+i)%5]}))});
    if(k===0)f.ornek=L.filter(z=>!K.includes(z)).filter(z=>o.tip==="kesir"?o.sat[z[0]]<=12&&o.sut[z[1]][1]<=4:v(z)<=(o.tip==="top"?10:12)&&(o.tip==="top"||o.sat[z[0]]<=4)).sort((p,q)=>v(p)-v(q))[0];else f.onceki=OT_B[k-1];
    if(k===3){const ad=[];["sat","sut"].forEach(t=>{const E=t==="sat"?0:1,A=[...new Set(K.map(z=>z[E]))].filter(i=>dolu.some(q=>(E?q.j:q.i)===i));if(A.length)ad.push([t,sec(r,A)])});if(!ad.length)continue;f.gizli=B.iki&&ad.length===2?ad:[sec(r,ad)];
      // silinen başlık, öbür başlığı yazılı dolu bir odadan bulunur
      const kay=f.gizli.map(g=>dolu.find(q=>g[0]==="sat"?q.i===g[1]&&!otGiz(f,"sut",q.j):q.j===g[1]&&!otGiz(f,"sat",q.i)));if(kay.some(q=>!q))continue;if(B.gz&&!B.gz(f))continue;f.kay=kay}
    const iz=k===2&&v(K.find(z=>z[0]===2&&dolu.some(q=>q.n===v(z))));
    return Object.assign(f,{a:"kres-"+k+"-"+f.grup.map(g=>g.n).join("-"),ansTxt:K.map(z=>otIslem(f,z[0],z[1])).join(" ve "),celebMs:3400},B.yazi[k](f,iz))}return null}
const otEkle=(dolu,f)=>dolu.concat(f.cev.map((z,q)=>({i:z[0],j:z[1],n:f.grup[q].n,k:f.grup[q].k})));
function otDevam(r,id,k,sat,sut,dolu,no){const F=[];for(;k<4;k++){let f=null;for(let d=0;d<8&&!f;d++)f=otTur(r,id,k,sat,sut,dolu,no);if(!f)return null;F.push(f);dolu=otEkle(dolu,f);no+=2}return F}
const otUret=id=>r=>{const B=OTS[id];for(let d=0;d<20000;d++){const[sat,sut]=B.kur(r);const F=otDevam(r,id,0,sat,sut,[],0);if(F&&F.every(f=>f.grup.every(g=>g.n<=B.en&&g.n>1)))return F}throw new Error("kreş yok")};
function otYenile(f){const r=Math.random,id=f.ot,B=OTS[id],k=f.no,G_=game&&game.facts,es=f.cev.map(z=>otSig(f,z[0],z[1])).join();let sat=f.sat,sut=f.sut;const S3=G_&&G_[3]&&G_[3].ot===id?G_[3]:null;if(S3){sat=S3.sat;sut=S3.sut}
  for(let d=0;d<600;d++){if(k===0)[sat,sut]=B.kur(r);const y=otTur(r,id,k,sat,sut,f.dolu,f.fk,d<400?es:null);if(!y||y.grup.some(g=>g.n>B.en||g.n<2))continue;const F=k<3?otDevam(r,id,k+1,sat,sut,otEkle(f.dolu,y),f.fk+2):[];if(!F||F.some(q=>q.grup.some(g=>g.n>B.en||g.n<2)))continue;delete f.onceki;const on=y.onceki;Object.assign(f,y);if(on)delete f.onceki;
    if(G_){if(G_[k]&&G_[k]!==f&&G_[k].ot===id)Object.assign(G_[k],kopya(y));F.forEach((q,i)=>{const g=G_[k+1+i];if(g&&g.ot===id)Object.assign(g,q)})}return true}return false}
const otGizSoz=(f,fn)=>{const g=f.gizli[0],q=f.kay[0];return fn(g[0],q,g[0]==="sat"?f.sut[q.j]:f.sat[q.i])};
// 1. sınıf (8 Şubat): toplama, 20 içinde (MAT.1.2.1)
OTS.tsub1kres={tip:"top",en:18,bas:[5,12],kur:r=>[karis(r,[2,3,4,5,6,7,8,9]).slice(0,3),karis(r,[2,3,4,5,6,7,8,9]).slice(0,3)],
  yazi:[()=>({t:"Toplama ile yatak bulma",q:"Uyku vakti! Her grubu yatakların tam yettiği odaya gönder.",hint:"Odanın solunda ve sağında yatak var. İki sayıyı birlikte say."}),
    ()=>({t:"Toplama ile yatak bulma",q:"Kreşe yeni odalar eklendi. İki yeni gruba da tam sığan odayı bul.",hint:"Boş odalara tek tek bak: soldaki sayıya üstteki sayıyı ekle."}),
    (f,n)=>({t:"Aynı toplam, başka oda",q:n+" yataklı oda doldu. Yatak sayısı ona eşit olan başka odayı ara.",hint:"Aynı toplam başka sayılarla da çıkar. Boş odaları tek tek topla."}),
    f=>({t:"Silinen sayı",q:"Bir levhanın sayısı silinmiş. Uyuyanlara bakıp bul, son grupları yatır.",hint:otGizSoz(f,(t,q,o)=>"Aynı sıradaki odada "+q.n+" yavru uyuyor. Bir yanda "+o+" yatak var. Öbür yanda kaç?")})]};
// 2. sınıf (5 Şubat): sıra × sıradaki yatak, çarpanlar 2–5 (MAT.2.2.4)
const otCarpYazi=[()=>({t:"Çarpma: sıra × yatak",q:"Uyku vakti! Her grubu yatakların tam yettiği odaya gönder.",hint:"Solda kaç sıra olduğu, üstte bir sırada kaç yatak olduğu yazıyor."}),
    ()=>({t:"Çarpma: sıra × yatak",q:"Kreşe yeni odalar eklendi. İki yeni gruba da tam sığan odayı bul.",hint:"Boş odaların yataklarını hesapla: sıra sayısı kadar kez sıradaki yatak."}),
    (f,n)=>({t:"Çarpma: aynı sonuç",q:n+" yataklı oda doldu. Yatak sayısı ona eşit olan başka odayı ara.",hint:"Sıra ile sıradaki yatak yer değiştirse de toplam yatak değişmez."}),
    f=>({t:"Çarpma: silinen çarpan",q:"Bir başlığın sayısı silinmiş. Uyuyanlara bakıp bul, son grupları yatır.",hint:otGizSoz(f,(t,q,o)=>t==="sut"?"Silinen sütunda "+q.n+" yavru "+o+" sıraya yatmış. Her sırada kaç yavru var?":"Silinen sırada "+q.n+" yavru uyuyor, her sırada "+o+" yatak var. Kaç sıra?")})];
OTS.otab2={tip:"carp",en:20,bas:[6,12],kur:r=>[sec(r,[[2,3,4],[3,2,4]]),sec(r,[[2,5,4],[2,5,3],[2,4,5],[2,4,3],[3,2,5],[3,2,4],[4,2,5],[5,2,4]])],yazi:otCarpYazi};
// 3. sınıf (5 Şubat): çarpım tablosu, iki başlık birden silinir (MAT.3.2.3)
OTS.otab3={tip:"carp",en:54,iki:1,bas:[18,48],kur:r=>[karis(r,[3,4,5,6]).slice(0,3),karis(r,[4,5,6,7,8,9]).slice(0,3)],
  yazi:[otCarpYazi[0],otCarpYazi[1],(f,n)=>Object.assign(otCarpYazi[2](f,n),{hint:"Aynı sonucu veren başka bir çarpma ara. Boş odaları tek tek çarp."}),
    f=>({t:"Çarpma ve bölme: silinen çarpan",q:f.gizli.length>1?"İki sayı birden silinmiş. Uyuyanlara bakıp bul, son grupları yatır.":"Bir başlığın sayısı silinmiş. Uyuyanlara bakıp bul, son grupları yatır.",hint:otGizSoz(f,(t,q,o)=>t==="sut"?"Silinen sütunda "+q.n+" yavru "+o+" eşit sıraya yatmış. Bölerek bir sırayı bul.":"Silinen sırada "+q.n+" yavru uyuyor, her sırada "+o+" yatak var. Bölerek bul.")})]};
// 4. sınıf (8 Şubat): bir çokluğun kesir kadarı (M.4.1.6.3)
OTS.otab4={tip:"kesir",en:20,bas:[3,12],kur:r=>[karis(r,[12,24,36,48]).slice(0,3),karis(r,[[1,2],[1,3],[1,4],[1,6]]).slice(0,2).concat([sec(r,[[2,3],[3,4],[5,6]])])],gz:f=>f.gizli[0][0]==="sat",
  yazi:[()=>({t:"Çokluğun kesir kadarı",q:"Kesir, odadaki boş yatakları söylüyor. Her grubu tam sığdığı odaya gönder.",hint:"Payda, yatakların kaç eş sıraya dizildiğini söyler. Pay kaç sıranın boş olduğunu."}),
    ()=>({t:"Çokluğun kesir kadarı",q:"Kreşe yeni odalar eklendi. İki yeni gruba da tam sığan odayı bul.",hint:"Önce paydaya böl, bir eş sırayı bul. Pay kaçsa o kadar sıra al."}),
    (f,n)=>({t:"Çokluğun kesir kadarı",q:n+" boş yataklı oda doldu. Boş yatağı ona eşit olan başka odayı ara.",hint:"Büyük odanın küçük parçası, küçük odanın büyük parçasına eşit olabilir."}),
    f=>({t:"Kesir kadarından bütüne",q:"Bir odanın yatak sayısı silinmiş. Uyuyanlara bakıp bul, son grupları yatır.",hint:(()=>{const q=f.kay[0],b=f.sut[q.j];return"Silinen odada "+q.n+" yavru uyuyor, bu "+b[0]+"/"+b[1]+" kadarı. Bir eş sırada kaç yavru var?"})()})]};
[["tsub1kres",1],["otab2",2],["otab3",3],["otab4",4]].forEach(([id,g])=>{OYUN[id]={sinif:g,uret:otUret(id),spec:()=>Object.assign({},OT,{bg:()=>{}})};gorev(id,"Her grubu tam sığacağı odaya yatır","🛏️");
  (Z.denet=Z.denet||{})[id]=(f,i,F)=>{const L=otBos(f.sat.length,f.sut.length,f.dolu);for(const g of f.grup){if(L.filter(z=>otSig(f,z[0],z[1])===g.n).length!==1)return"oda";if(g.n>OTS[id].en||g.n<2||g.n%1)return"sayı"}if(f.dolu.length!==i*2)return"zincir";if(i&&F[i-1].grup.some(g=>!f.dolu.some(q=>q.n===g.n)))return"zincir2";return""}});
// ID: tsub1kres otab2 otab3 otab4

// =====================================================================================
// G) KİM BU DİNO? AİLESİ (kimd1–4): ipucunu seçen çocuk. Dört sınıf TEK motor (KD).
//    Yavru ailesini arıyor; aranan dino sürüde yıldızlı durur. Alttaki dinoların boynunda sayı, üstte ipucu kartları var. Çocuk, sürüde yalnız
//    yıldızlıyı ayakta bırakacak ipuçlarını seçer (1, 2, 2, 2 kart). Tamam'da kartlar sırayla okunur, uymayan dinolar oturur: yıldızlı da
//    oturursa ya da yanında başkası kalırsa olmaz. Ocak'taki "uymayanı ayır, kalanı bul" işinin tersi: cevap belli, onu ayıran bilgi aranır.
//    Yanlıştan sonra sürü ve kartlar değişir: kartları tek tek deneyerek geçilemez.
// =====================================================================================
const KD_R={mavi:["dino_b"],kırmızı:["dino_r"],sarı:["hr_sauropod","sari"],mor:["dino_p"],yeşil:["dino_g"]};
const kdDeg=c=>c.o==="+"?c.a+c.b:c.o==="−"?c.a-c.b:c.o==="×"?c.a*c.b:c.a/c.b;
const kdUy=(c,d)=>{const v=d.v,K=Array.isArray(v);switch(c.k){case"renk":return c.r.includes(d.renk);case"buyuk":return v>kdDeg(c);case"kucuk":return v<kdDeg(c);case"say":return v%c.n===0;case"saymaz":return v%c.n!==0;
  case"payda":return c.q.includes(v[1]);case"bkucuk":return v[0]<v[1];case"bbuyuk":return v[0]>v[1];case"pay":return v[0]>c.n;case"birim":return v[0]===1;case"degil":return v[0]!==1;case"eksik":return v[1]-v[0]>0&&v[1]-v[0]<c.n}return false};
const kdIs=c=>c.a+"\u00A0"+c.o+"\u00A0";
const kdYaz=c=>{switch(c.k){case"renk":return"Rengi "+c.r[0]+" ya da "+c.r[1]+".";case"buyuk":return"Sayısı "+kdIs(c)+ek(c.b,"den")+" büyük.";case"kucuk":return"Sayısı "+kdIs(c)+ek(c.b,"den")+" küçük.";case"say":return c.kat?"Sayısı "+ek(c.n,"in")+" katı.":ek(c.n,"er")+" sayınca söylenir.";case"saymaz":return c.kat?"Sayısı "+ek(c.n,"in")+" katı değil.":ek(c.n,"er")+" sayınca söylenmez.";
  case"payda":return"Paydası "+c.q[0]+" ya da "+c.q[1]+".";case"bkucuk":return"1 bütünden küçük.";case"bbuyuk":return"1 bütünden büyük.";case"pay":return"Payı "+ek(c.n,"den")+" büyük.";case"birim":return"Birim kesir.";case"degil":return"Birim kesir değil.";case"eksik":return"1 bütüne "+c.n+" dilimden az kaldı."}};
const KD_KAC=[1,2,2,2];
const KD={W:380,H:372,
  krt(f,i){const n=f.krt.length,tek=n===3&&i===2;return{x:tek?97:4+(i%2)*188,y:4+Math.floor(i/2)*48,w:184,h:45}},
  yer(f,i){const n=f.suru.length,C=n>6?4:3,w=372/C,r2=Math.floor(i/C),son=n-r2*C<C?n-r2*C:C;return{x:4+(C-son)*w/2+(i%C)*w,y:103+r2*93,w,h:93}},
  aile:[[364,24],[342,34],[320,34],[298,30],[276,34]],
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.sec=[];S.ot=f.suru.map(()=>0);S.an=null;S.okT=null;S.zem=null;S.bas=S.t;
    A.btn("↩ Kaldır",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);ses("pop");return}S.sec=[];S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);return}const k=KD_KAC[f.no];if(S.sec.length<k){soyle(S,k===1?"Önce bir ipucu seç.":S.sec.length?"Bir ipucu daha seç.":"Önce iki ipucu seç.");return}
      S.msg=null;const K=S.sec.map(j=>f.krt[j]),dus=f.suru.map(d=>K.findIndex(c=>!kdUy(c,d))),yil=dus[f.ai]>=0,kal=dus.filter(v=>v<0).length;S.an={t0:S.t,dus,ok:!yil&&kal===1,yil,n:k,bitti:false,son:-1}},"")},
  yenile(S,y){if(y==null)y=kilitVardi(S);const f=S.f;S.an=null;S.msg=null;try{y=!!(y&&kdYenile(f))}catch(e){y=false;zbErr("sürü yenile",e)}S.sec=[];S.ot=f.suru.map(()=>0);S.degis=y?S.t:null;if(y)S.bas=S.t},
  down(p,S){if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){ipucuKapat();this.yenile(S);return}const f=S.f;for(let i=0;i<f.krt.length;i++)if(hit(p,this.krt(f,i))){const j=S.sec.indexOf(i),k=KD_KAC[f.no];ipucuKapat();S.msg=null;if(j>=0)S.sec.splice(j,1);else if(k===1)S.sec=[i];else if(S.sec.length>=k){soyle(S,"En çok iki ipucu. Birini kaldır.");return}else S.sec.push(i);ses("pop");return}
    for(let i=0;i<f.suru.length;i++)if(hit(p,this.yer(f,i))){soyle(S,"Dinoya değil, ipucuna dokun.");return}},
  zemin(x,W,H){manzara(x,W,H,{ufuk:92,gok:["#bfe3f2","#eef4da"],tepe:["#a9cf86","#93c46e"],tb:22,yer:["#b7d982","#8cbf5a"],leke:"rgba(70,110,40,.2)"})},
  draw(x,S,A){kapanis(S,y=>this.yenile(S,y));const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.3:1,an=S.an,el=an?S.t-an.t0:0,T=46;
    if(an&&!an.bitti&&el>an.n*T+30){an.bitti=true;if(an.ok){S.okT=S.t;A.done()}else{soyle(S,an.yil?"Yıldızlı dino da oturdu.":"Başkaları da kaldı.");A.fail()}}
    zeminOnb(S,"zem",x,W,H,y=>this.zemin(y,W,H));
    // ipucu kartları
    f.krt.forEach((c,i)=>{const b=this.krt(f,i),j=S.sec.indexOf(i),se=j>=0,go=an&&se&&el>j*T;if(go&&an.son<j){an.son=j;tin(480+j*90)}const yy=b.y+(go&&!an.bitti&&el<(j+1)*T?-Math.abs(Math.sin(el/7))*3*a:0);
      x.save();x.fillStyle="rgba(50,30,10,.25)";x.beginPath();x.roundRect(b.x+1,yy+3,b.w,b.h,10);x.fill();x.fillStyle=ok&&se?"#dff6e4":se?"#efe9ff":"#fffaf0";x.beginPath();x.roundRect(b.x,yy,b.w,b.h,10);x.fill();x.strokeStyle=ok&&se?"#1f7a55":se?"#7c5cff":"#c79a55";x.lineWidth=se?3.6:2;x.stroke();x.restore();
      const M=kdSat(x,kdYaz(c),b.w-14);M.forEach((s,q)=>yaz(x,s,b.x+b.w/2,yy+b.h/2+1+(q-(M.length-1)/2)*19,17.2,"#4a2c10","800"))});
    // sürü: kart okununca uymayan oturur
    f.suru.forEach((d,i)=>{const b=this.yer(f,i),R=KD_R[d.renk],yil=i===f.ai,ks=Array.isArray(d.v),dt=an&&an.dus[i]>=0&&el>an.dus[i]*T+16,yeni=d.yeni&&S.t-S.bas<40?1-yum((S.t-S.bas)/36):0;S.ot[i]+=((dt?1:0)-S.ot[i])*.2;const o=S.ot[i],h=ks?46:52;let cx=b.x+b.w/2+(an?0:Math.sin(S.t/38+i*2.3)*5*a)+yeni*200,gy=b.y+(ks?53:62);
      if(ok&&yil){const u=yum((S.t-S.okT-6)/40),p=this.aile[f.aile.length+1];if(u>=1)return;dn(x,R[0],ara(cx,p[0],u),ara(gy,315,u),ara(h,f.ah,u),{renk:R[1],sag:true,yur:S.t/3,golge:false,zip:Math.abs(Math.sin(S.t/5))*5*a});return}
      if(yil&&!dt){const g=x.createRadialGradient(cx,gy-h*.45,6,cx,gy-h*.45,46);g.addColorStop(0,"rgba(255,236,130,.95)");g.addColorStop(1,"rgba(255,236,130,0)");x.save();x.globalAlpha=.6+.35*Math.sin(S.t/10);x.fillStyle=g;x.fillRect(cx-48,gy-h*.45-48,96,96);x.restore()}
      x.save();if(o>.02){x.beginPath();x.rect(b.x-8,b.y-14,b.w+16,gy-b.y+14);x.clip()}dn(x,R[0],cx,gy+o*15,h,{renk:R[1],sag:yil?true:Math.sin(S.t/38+i*2.3+1.2)>0,al:1-o*.5,golge:o<.3,zip:Math.max(0,Math.sin(S.t/17+i*1.9)-.6)*7*(1-o)*a});x.restore();
      if(yil)spr(x,"hr_star",cx-19,gy-h+11+o*14+Math.sin(S.t/9)*2*a,21,{rot:Math.sin(S.t/16)*.2*a});
      const g=dt,kal=an&&an.bitti&&!ok&&(yil?dt:!dt);x.save();x.globalAlpha=g&&!kal?.6:1;x.fillStyle="#fff";x.beginPath();x.roundRect(cx-21,gy+(ks?1:2),42,ks?41:25,8);x.fill();x.strokeStyle=kal?"#ff6b00":yil?"#e0a100":"#8a5526";x.lineWidth=kal||yil?3.4:2;x.stroke();x.restore();if(ks)kesirYaz(x,d.v[0],d.v[1],cx,gy+22,17.2,g?"#8b7a66":"#3b2a14");else yaz(x,d.v,cx,gy+15.5,19,g?"#8b7a66":"#3b2a14","900")});
    yerSerit(x,W,H,{h:54,ow:51,soz:sozSec(S,ok,f.bul,an&&!an.bitti?"İpuçları okunuyor…":S.degis!=null&&!S.sec.length?"Sürü değişti.":KD_KAC[f.no]===1?"Bir ipucu seç.":"İki ipucu seç."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0});
    // aile: yavru ve bulunanlar sağ altta
    f.aile.concat(ok&&S.t-S.okT>46?[{renk:f.suru[f.ai].renk,h:f.ah}]:[]).forEach((q,i)=>{const p=this.aile[i+1],R=KD_R[q.renk];dn(x,R[0],p[0],366,q.h,{renk:R[1],sag:false,golge:false,zip:Math.max(0,Math.sin(S.t/(ok?7:15)+i*2))*(ok?5:2.5)*a})});
    dn(x,"dino_o",this.aile[0][0]-4,367,21,{sag:false,golge:false,zip:Math.max(0,Math.sin(S.t/(ok?6:10)))*4*a});
    if(ok&&S.t-S.okT>46)ucus(x,"e_2665",f.suru.length>6?283:252,332,S.t-S.okT,2,16)}};
const kdSat=(x,t,w)=>{if(yazW(x,t,17.2,"800")<=w)return[t];const K=t.split(" ");let en=null;for(let i=1;i<K.length;i++){const p=K.slice(0,i).join(" "),q=K.slice(i).join(" "),m=Math.max(yazW(x,p,17.2,"800"),yazW(x,q,17.2,"800"));if(!en||m<en.m)en={m,L:[p,q]}}return en.L};
const KDS={},KD_N=[5,6,7,8],KD_AILE=[["anne",32,"Yavru annesini buldu!"],["baba",33,"Babası da geldi!"],["abla",27,"Ablası da geldi!"],["dede",32,"Aile bir arada!"]];
const kdAd=d=>Array.isArray(d.v)?d.v.join("/"):String(d.v);
const kdRenk=r=>karis(r,Object.keys(KD_R)).slice(0,2);
const kdAlt=(n,k)=>{const L=[];if(k===1)for(let i=0;i<n;i++)L.push([i]);else for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)L.push([i,j]);return L};
const kdKalan=(L,K)=>L.filter(q=>K.every(c=>kdUy(c,q)));
// no. tur: sürüden biri yıldızlı; kartlardan yalnız BİR seçim (1 ya da 2 kart) onu tek başına bırakır, seçilen her kart gereklidir
function kdTur(r,id,no,suru,aile,eski){const B=KDS[id],RN=Object.keys(KD_R),k=KD_KAC[no],kn=k===1?3:4,TP=[...new Set(B.tip[no].flat())];for(let t=0;t<6000;t++){const L=suru.map(q=>({v:q.v,renk:q.renk})),kul=new Set(L.map(kdAd));aile.forEach(q=>kul.add(kdAd(q)));if(eski)kul.add(eski);
    for(let g=0;L.length<KD_N[no]&&g<200;g++){const v=B.v(r,no),q={v};if(kul.has(kdAd(q)))continue;kul.add(kdAd(q));L.push({v,renk:sec(r,RN.filter(z=>L.filter(e=>e.renk===z).length<2)),yeni:no>0})}if(L.length<KD_N[no])continue;
    const h=sec(r,L),K=[],met=new Set();for(let g=0;K.length<kn&&g<60;g++){const c=B.ip[sec(r,TP)](r,no);if(!c)continue;const m=kdYaz(c);if(met.has(m))continue;if(c.o){const D=kdDeg(c);if(D>B.en||D<2||L.some(q=>q.v===D)||!L.some(q=>Math.abs(q.v-D)<=B.yak))continue}
      if((c.k==="say"||c.k==="saymaz")&&B.kap&&L.some(q=>q.v%c.n===0&&q.v>B.kap(c.n)))continue;if(K.filter(e=>e.k===c.k).length>1)continue;const n=kdKalan(L,[c]).length;if(n===0||n===L.length)continue;met.add(m);K.push(c)}
    if(K.length<kn)continue;const D=kdAlt(kn,k).filter(z=>{const U=kdKalan(L,z.map(i=>K[i]));return U.length===1&&U[0]===h});if(D.length!==1)continue;
    const uy=K.filter(c=>kdUy(c,h)).length;if(uy!==(k===1?2:3))continue;if(k===2&&K.some(c=>{const U=kdKalan(L,[c]);return U.length===1&&U[0]===h}))continue;if(no===0&&!K.some(c=>c.o||c.k==="payda"))continue;if(!D[0].some(i=>K[i].k!=="renk"))continue;
    const S2=karis(r,L),KK=karis(r,K),dog=D[0].map(i=>KK.indexOf(K[i])),kim=KD_AILE[no];return{kd:id,no,suru:S2,krt:KK,dog,ai:S2.indexOf(h),aile:aile.map(q=>({renk:q.renk,h:q.h,v:q.v})),ah:kim[1],bul:kim[2],t:B.t[no>1?1:0],a:"dino-"+kdAd(h)+"-"+dog.join("."),ansTxt:D[0].map(i=>kdYaz(K[i])).join(" "),celebMs:3600,hint:["Yıldızlı dinoya uymayan ipucunu ele. Kalanlar başka hangi dinolara da uyuyor?","Önce babasına uymayan ipucunu ele. Hangi ikili öbürlerinin hepsini oturtur?","Her ipucunu yıldızlı dinoda dene. Uymayan kart işe yaramaz.","Tek ipucu yetmiyorsa ayakta kimler kalıyor? İkincisi onları oturtmalı."][no],
      q:["Yıldızlı dino annesi. Yalnız o ayakta kalsın diye bir ipucu seç.","Şimdi babası yıldızlı. İki ipucu seç, yalnız babası ayakta kalsın.","Ablası yıldızlı. Hangi iki ipucu birlikte yalnız onu ayakta bırakır?","Dedesi yıldızlı, sürü kalabalık. Yalnız onu ayakta bırakan iki ipucunu bul."][no]}}return null}
const kdSon=f=>{const h=f.suru[f.ai];return{suru:f.suru.filter(q=>q!==h),aile:f.aile.concat([{renk:h.renk,h:f.ah,v:h.v}])}};
function kdDevam(r,id,no,suru,aile){const F=[];for(;no<4;no++){const f=kdTur(r,id,no,suru,aile);if(!f)return null;F.push(f);({suru,aile}=kdSon(f))}return F}
const kdUret=id=>r=>{for(let d=0;d<60;d++){const F=kdDevam(r,id,0,[],[]);if(F&&new Set(F.map(f=>f.ai)).size>1)return F}throw new Error("sürü yok")};
// yanlıştan sonra: aranan dino sürüden ayrılır, yerine yenileri gelir, ipuçları değişir
function kdYenile(f){const r=Math.random,id=f.kd,k=f.no,h=f.suru[f.ai],kal=karis(r,f.suru.filter(q=>q!==h)).slice(0,Math.max(0,KD_N[k]-2)),G_=game&&game.facts;for(let d=0;d<20;d++){const y=kdTur(r,id,k,k?kal:kal.slice(0,2),f.aile,kdAd(h));if(!y||y.ansTxt===f.ansTxt&&d<16)continue;const z=kdSon(y),F=k<3?kdDevam(r,id,k+1,z.suru,z.aile):[];if(!F)continue;y.suru.forEach(q=>{q.yeni=!kal.some(e=>kdAd(e)===kdAd(q))});Object.assign(f,y);if(G_){if(G_[k]&&G_[k]!==f&&G_[k].kd===id)Object.assign(G_[k],kopya(y));F.forEach((q,i)=>{const g=G_[k+1+i];if(g&&g.kd===id)Object.assign(g,q)})}return true}return false}
// 1. sınıf (9 Şubat): toplama ve çıkarma sonucuyla karşılaştırma, 20 içinde (MAT.1.2.1)
const kdTC=(r,k,no)=>{if(r()<.55){const a=ri(r,2,9),b=ri(r,2,9);return{k,o:"+",a,b}}const a=ri(r,8,18),b=ri(r,2,9);return{k,o:"−",a,b}};
KDS.kimd1={en:18,kap:()=>20,yak:2,v:r=>ri(r,1,20),t:["Toplama ve çıkarma","Toplama, çıkarma, ritmik sayma"],ip:{renk:r=>({k:"renk",r:kdRenk(r)}),buyuk:(r,no)=>kdTC(r,"buyuk",no),kucuk:(r,no)=>kdTC(r,"kucuk",no),say:r=>({k:"say",n:sec(r,[2,2,5])})},
  tip:[[["renk","buyuk"],["renk","kucuk"]],[["kucuk","renk"],["buyuk","renk"]],[["buyuk","kucuk","renk"]],[["buyuk","kucuk","say"]]]};
// 2. sınıf (6 Şubat): çarpma 1–5, bölme 20 içinde, ritmik sayma (MAT.2.2.4)
KDS.kimd2={en:40,yak:3,v:(r,no)=>ri(r,2,no===0?30:no===2?28:40),kap:n=>({2:20,3:30,4:40})[n]||50,t:["Çarpma ve ritmik sayma","Çarpma, bölme, ritmik sayma"],
  ip:{renk:r=>({k:"renk",r:kdRenk(r)}),buyuk:r=>({k:"buyuk",o:"×",a:ri(r,2,9),b:ri(r,2,5)}),kucuk:r=>({k:"kucuk",o:"×",a:ri(r,2,9),b:ri(r,2,5)}),bol:r=>{const b=ri(r,2,5),c=ri(r,3,Math.floor(20/b));return{k:"buyuk",o:"÷",a:b*c,b}},say:r=>({k:"say",n:sec(r,[2,3,4,5])}),saymaz:r=>({k:"saymaz",n:sec(r,[5,10])})},
  tip:[[["renk","buyuk"],["renk","kucuk"]],[["renk","kucuk","say"],["renk","buyuk","say"]],[["bol","saymaz","renk"]],[["buyuk","kucuk","say"]]]};
// 3. sınıf (6 Şubat): çarpım tablosu, iki basamaklı ÷ bir basamaklı, kat (MAT.3.2.3)
KDS.kimd3={en:90,yak:4,v:(r,no)=>ri(r,no===2?8:12,no===2?60:96),t:["Çarpma ve kat","Çarpma, bölme ve kat"],
  ip:{renk:r=>({k:"renk",r:kdRenk(r)}),buyuk:r=>({k:"buyuk",o:"×",a:ri(r,3,9),b:ri(r,4,9)}),kucuk:r=>({k:"kucuk",o:"×",a:ri(r,4,9),b:ri(r,6,9)}),bol:r=>{const b=ri(r,2,6),c=ri(r,11,Math.floor(96/b));return{k:"buyuk",o:"÷",a:b*c,b}},bolk:r=>{const b=ri(r,2,4),c=ri(r,14,Math.floor(98/b));return{k:"kucuk",o:"÷",a:b*c,b}},say:r=>({k:"say",kat:1,n:sec(r,[3,4,6,7,8])}),saymaz:r=>({k:"saymaz",kat:1,n:sec(r,[2,3,4,5])})},
  tip:[[["renk","buyuk"],["renk","kucuk"]],[["kucuk","say","renk"],["buyuk","say","renk"]],[["bol","saymaz","kucuk"],["bol","say"],["bolk","saymaz","renk"]],[["buyuk","kucuk","say"],["bol","kucuk","say"]]]};
// 4. sınıf (9 Şubat): birim, basit ve bileşik kesir, bütüne eksik dilim (M.4.1.6.1)
KDS.kimd4={v:(r,no)=>{const q=sec(r,no<1?[3,4,5,6,8]:[4,5,6,8,9,10,12]);let p=r()<.2?1:ri(r,2,q+(r()<.35?5:0));if(p===q)p--;return[p,q]},t:["Pay, payda ve bütün","Basit ve bileşik kesir"],
  ip:{renk:r=>({k:"renk",r:kdRenk(r)}),payda:(r,no)=>({k:"payda",q:karis(r,no?[4,5,6,8,9,10,12]:[3,4,5,6,8]).slice(0,2).sort((a,b)=>a-b)}),bkucuk:()=>({k:"bkucuk"}),bbuyuk:()=>({k:"bbuyuk"}),pay:r=>({k:"pay",n:ri(r,2,6)}),degil:()=>({k:"degil"}),birim:()=>({k:"birim"}),eksik:r=>({k:"eksik",n:ri(r,3,5)})},
  tip:[[["payda","pay"],["birim","payda"]],[["bbuyuk","payda"],["bbuyuk","pay","renk"]],[["degil","bkucuk","payda"],["bkucuk","pay","payda"]],[["eksik","payda","renk"],["eksik","degil","pay"],["eksik","pay","renk"]]]};
[1,2,3,4].forEach(g=>{const id="kimd"+g;OYUN[id]={sinif:g,uret:kdUret(id),spec:()=>Object.assign({},KD,{bg:()=>{}})};gorev(id,"İpucunu seç, yalnız yıldızlı dino kalsın");
  (Z.denet=Z.denet||{})[id]=(f,i,F)=>{const k=KD_KAC[f.no],D=kdAlt(f.krt.length,k).filter(z=>{const U=kdKalan(f.suru,z.map(i=>f.krt[i]));return U.length===1&&U[0]===f.suru[f.ai]});if(D.length!==1||D[0].join()!==f.dog.slice().sort((a,b)=>a-b).join())return"çözüm "+D.length;for(const c of f.krt){if(c.o==="÷"&&(c.a%c.b||g===2&&c.a>20||c.a>99))return"bölme sınırı";if(c.o==="×"&&g===2&&c.b>5)return"çarpma sınırı";if(g===1&&c.o&&(kdDeg(c)>20||c.a>20))return"20 sınırı"}
    if(i){const o=F[i-1];if(o.suru.filter((d,j)=>j!==o.ai).some(d=>!f.suru.some(e=>kdAd(e)===kdAd(d)&&e.renk===d.renk)))return"zincir"}return""}});
// ID: kimd1 kimd2 kimd3 kimd4

// =====================================================================================
// F) KAÇ ÜÇGEN? AİLESİ (tsub1ucg, ucgen2, ucgen3, ucgen4): taş duvarda geçit açma. Dört sınıf TEK motor (UC).
//    Dino pikniğe gidiyor, önünde dört duvar var. Duvardan doğru üçgen taşlar kalkarsa geçit açılır.
//    1 (sec): şekiller karışık, üçgenlerin hepsine dokunur (eğri kenarlı, dört köşeli, açık uçlu benzerleri var).
//    2 ve 3 (dort): duvar eş üçgenlerden örülü; eşit sıralı bir geçit çizilir: sıra × sıradaki taş (3: her karoda 2 ya da 4 üçgen).
//    4 (kes): büyük şekil eş üçgenlere bölünmüş; duvarın kesir kadarı kaldırılır.
//    Yanlışta taşlar yerine döner, duvar başka sayılarla yeniden örülür.
// =====================================================================================
const UC_R=[["#ffb36b","#d9742a"],["#8fd0f5","#3f86bd"],["#c9a6f2","#8453c4"],["#9be08a","#4c9a3f"],["#ff9d9d","#c94848"],["#ffe07a","#c99a1c"]];
// şekiller: birim çemberde köşeler; e: eğri kenarlı, a: açık uçlu, d: daire
const UC_S={u1:{k:[[0,-1],[.9,.72],[-.9,.72]],u:1},u2:{k:[[-.9,-.75],[.9,.75],[-.9,.75]],u:1},u3:{k:[[.15,-1],[.55,.85],[-.55,.85]],u:1},u4:{k:[[-.35,-.62],[1,.6],[-1,.6]],u:1},u5:{k:[[-1,-.35],[1,-.6],[.25,.75]],u:1},
  kare:{k:[[-.75,-.75],[.75,-.75],[.75,.75],[-.75,.75]]},dik:{k:[[-1,-.55],[1,-.55],[1,.55],[-1,.55]]},daire:{d:1},yamuk:{k:[[-.45,-.75],[.45,-.75],[.95,.75],[-.95,.75]]},bes:{k:[[0,-1],[.95,-.3],[.6,.82],[-.6,.82],[-.95,-.3]]},egri:{k:[[0,-1],[.9,.75],[-.9,.75]],e:1},ok:{k:[[0,-1],[.9,.8],[0,.3],[-.9,.8]]},kes:{k:[[-.22,-.8],[.22,-.8],[.95,.75],[-.95,.75]]}};
const UC={W:380,H:372,GY:208,
  taslar(f){ // duvardaki üçgen taşlar: {k: köşeler, m: merkez, i, j}
    if(f._tas)return f._tas;const L=[];if(f.mod==="dort"){const B=this.izg(f);for(let i=0;i<B.R;i++)for(let j=0;j<B.C;j++){const x0=B.x+j*B.w,y1=B.y+B.h*(B.R-i),y0=y1-B.h,xm=x0+B.w/2,ym=(y0+y1)/2,kir=(f.kirik||[]).some(q=>q[0]===i&&q[1]===j);const ek=k=>L.push({k,i,j,kir,m:[k.reduce((a,p)=>a+p[0],0)/3,k.reduce((a,p)=>a+p[1],0)/3]});
        if(f.kt===1)ek([[xm,y0+4],[x0+B.w-3,y1-3],[x0+3,y1-3]]);else if(f.kt===2){ek([[x0,y0],[x0+B.w,y1],[x0,y1]]);ek([[x0,y0],[x0+B.w,y0],[x0+B.w,y1]])}else{ek([[x0,y1],[xm,ym],[x0+B.w,y1]]);ek([[x0+B.w,y1],[xm,ym],[x0+B.w,y0]]);ek([[x0+B.w,y0],[xm,ym],[x0,y0]]);ek([[x0,y0],[xm,ym],[x0,y1]])}}}
    else if(f.mod==="kes"){const n=f.fig.n,uc=f.fig.t==="U",R=n,h=uc?188/n:176/n,w=uc?Math.min(66,h*1.24)*1:Math.min(62,340/(f.fig.m+.5)),y0=this.GY-R*h-4;for(let i=0;i<R;i++){const ky=y0+i*h,ay=ky+h;if(uc){const xs=190-i*w/2;for(let j=0;j<=i;j++)L.push({k:[[xs+j*w,ky],[xs+j*w+w/2,ay],[xs+j*w-w/2,ay]]});for(let j=0;j<i;j++)L.push({k:[[xs+j*w,ky],[xs+(j+1)*w,ky],[xs+j*w+w/2,ay]]})}
        else{const X=190-(f.fig.m*w+(R-1)*w/2+w/2)/2+(R-1-i)*w/2;for(let j=0;j<f.fig.m;j++){L.push({k:[[X+j*w+w/2,ky],[X+(j+1)*w,ay],[X+j*w,ay]]});L.push({k:[[X+j*w+w/2,ky],[X+(j+1)*w+w/2,ky],[X+(j+1)*w,ay]]})}}}L.forEach(t=>t.m=[t.k.reduce((a,p)=>a+p[0],0)/3,t.k.reduce((a,p)=>a+p[1],0)/3])}
    Object.defineProperty(f,"_tas",{value:L,enumerable:false,configurable:true,writable:true});return L},
  izg(f){const R=f.R,C=f.C,w=f.kt===1?49:f.kt===2?41:38,h=f.kt===1?40:w;return{R,C,w,h,x:190-C*w/2,y:this.GY-R*h-1}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.an=null;S.okT=null;S.zem=null;S.bas=S.t;S.degis=null;f._tas=null;this.bos(S);
    A.btn("↩ Geri koy",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);ses("pop");return}this.bos(S);S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){this.yenile(S);return}if(f.mod==="dort"?!S.dk:!Object.values(S.sec).some(Boolean)){soyle(S,f.mod==="dort"?"Önce geçidi çiz: duvarda bir taşa dokun.":"Önce kalkacak taşlara dokun.");return}
      S.msg=null;const d=this.dogru(f,S),n=f.mod==="dort"?S.dk[0]*9+30:Object.values(S.sec).filter(Boolean).length*5+34;S.an={t0:S.t,ok:d,top:n+60,ac:n,bitti:false,son:-1}},"")},
  bos(S){S.sec={};S.dk=null},
  dogru(f,S){if(f.mod==="sec")return f.sek.every((q,i)=>!!UC_S[q.s].u===!!S.sec[i]);if(f.mod==="kes")return Object.values(S.sec).filter(Boolean).length===f.kalk;const[r,c]=S.dk;return r===f.sr&&this.say(f,S.dk)===f.n},
  say(f,dk){return this.taslar(f).filter(t=>t.i<dk[0]&&t.j<dk[1]&&!t.kir).length},
  yenile(S,y){if(y==null)y=kilitVardi(S);const f=S.f;S.an=null;S.msg=null;try{y=!!(y&&aileYenile(ucKur,f,f.uc))}catch(e){y=false;zbErr("duvar yenile",e)}f._tas=null;this.bos(S);S.zem=null;S.degis=y?S.t:null},
  sek(f,i){const q=f.sek[i];return{x:q.x,y:q.y,s:q.z}},
  down(p,S){if(S.locked||(S.an&&!S.an.bitti))return;const f=S.f;ipucuKapat();if(S.an){this.yenile(S);return}
    if(f.mod==="sec"){let en=-1,uz=30;f.sek.forEach((q,i)=>{const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<uz){uz=d;en=i}});if(en>=0){S.sec[en]=!S.sec[en];S.msg=null;ses("pop")}return}
    if(f.mod==="kes"){let en=-1,uz=30;this.taslar(f).forEach((t,i)=>{const d=Math.hypot(p.x-t.m[0],p.y-t.m[1]);if(d<uz){uz=d;en=i}});if(en>=0){S.sec[en]=!S.sec[en];S.msg=null;ses("pop")}return}
    this.cek(p,S,1)},
  cek(p,S,ilk){const f=S.f,B=this.izg(f);if(p.y>B.y+B.R*B.h+14||p.y<B.y-20)return;const c=clamp(Math.floor((p.x-B.x)/B.w)+1,1,B.C),r=clamp(B.R-Math.floor((p.y-B.y)/B.h),1,B.R);if(S.dk&&S.dk[0]===r&&S.dk[1]===c)return;S.dk=[r,c];S.msg=null;if(ilk)S.tut=1;tin(300+r*c*9)},
  move(p,S){if(S.tut)this.cek(p,S)},up(p,S){S.tut=0},
  tasCiz(x,k,ri2,o){o=o||{};const[c1,c2]=UC_R[ri2%6];x.save();if(o.al!=null)x.globalAlpha*=o.al;if(o.dx||o.dy)x.translate(o.dx||0,o.dy||0);const mx=k.reduce((a,p)=>a+p[0],0)/k.length,my=k.reduce((a,p)=>a+p[1],0)/k.length,g=x.createLinearGradient(0,Math.min(...k.map(p=>p[1])),0,Math.max(...k.map(p=>p[1])));g.addColorStop(0,c1);g.addColorStop(1,c2);const yol=s=>{x.beginPath();k.forEach((p,i)=>{const X=mx+(p[0]-mx)*s,Y=my+(p[1]-my)*s;if(!i)x.moveTo(X,Y);else x.lineTo(X,Y)});x.closePath()};if(o.egri){x.beginPath();x.moveTo(k[0][0],k[0][1]);for(let i=1;i<=3;i++){const p=k[i%3],q=k[i-1],ox=(p[0]+q[0])/2-mx,oy=(p[1]+q[1])/2-my;x.quadraticCurveTo((p[0]+q[0])/2+ox*.75,(p[1]+q[1])/2+oy*.75,p[0],p[1])}x.closePath()}else yol(.95);x.lineJoin="miter";x.fillStyle=g;x.fill();x.strokeStyle=o.cer||"rgba(60,35,10,.65)";x.lineWidth=o.cer?4:1.8;x.stroke();if(!o.egri){yol(.6);x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=1.4;x.stroke()}x.restore()},
  zemin(x,W,H,f){manzara(x,W,H,{ufuk:150,gok:["#bfe5f5","#eef6dc"],tepe:["#a9cf86","#93c46e"],tb:20,yer:["#b9d983","#8fbe5c"],leke:"rgba(70,110,40,.2)"});
    x.fillStyle="#6a5138";x.beginPath();if(f.mod==="kes"){x.fillStyle="rgba(80,55,30,.0)"}x.roundRect(2,2,376,this.GY,8);x.fill();if(f.mod!=="kes"){const g=x.createLinearGradient(0,0,0,this.GY);g.addColorStop(0,"#a98a66");g.addColorStop(1,"#836443");x.fillStyle=g;x.beginPath();x.roundRect(4,4,372,this.GY-4,8);x.fill();x.fillStyle="rgba(60,40,20,.18)";for(let i=0;i<34;i++){x.beginPath();x.ellipse((i*83+17)%366+7,(i*47+13)%194+8,5+i%4,3,0,0,PI2);x.fill()}}},
  draw(x,S,A){kapanis(S,y=>this.yenile(S,y));const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.3:1,an=S.an,el=an?S.t-an.t0:0,GY=this.GY,no=f.no;
    if(an&&!an.bitti&&el>an.top){an.bitti=true;if(an.ok){S.okT=S.t;A.done()}else{soyle(S,f.mod==="sec"?"Geçit açılmadı. Üçgenler tam seçilmemiş.":f.mod==="kes"?"Taş sayısı kesre uymadı, geçit kapandı.":this.say(f,S.dk)===f.n?"Taş sayısı tuttu ama sıra sayısı tutmadı.":"Taş sayısı tutmadı, geçit kapandı.");A.fail()}}
    zeminOnb(S,"zem",x,W,H,y=>this.zemin(y,W,H,f));
    if(f.mod==="sec"){if(ok){const u=yum((S.t-S.okT-14)/30),h2=150*u;x.fillStyle="#5b4128";x.beginPath();x.roundRect(134,GY-h2-6,112,h2+6,[56,56,0,0]);x.fill();x.fillStyle="#d9f3c4";x.beginPath();x.roundRect(141,GY-h2,98,h2,[49,49,0,0]);x.fill()}
      f.sek.forEach((q,i)=>{const D=UC_S[q.s],sc=S.sec[i],sal=sc?Math.sin(S.t/4+i)*1.6*a:Math.sin(S.t/22+i*1.3)*.8*a,k=(D.k||[]).map(p=>{const c=Math.cos(q.d),s=Math.sin(q.d);return[q.x+(p[0]*c-p[1]*s)*q.z+sal,q.y+(p[0]*s+p[1]*c)*q.z]});
        let dy=0,al=1;if(ok&&D.u){const u=clamp((S.t-S.okT-i*3)/26,0,1);dy=u*u*190;al=1-u}else if(ok)al=1-(Math.abs(q.x-190)<60+q.z&&q.y>30?1:.75)*yum((S.t-S.okT-8)/22);else if(an&&!an.bitti&&sc)dy=Math.abs(Math.sin(el/4))*-3;
        if(D.d){x.save();x.globalAlpha*=al;const[c1,c2]=UC_R[q.c],g=x.createLinearGradient(0,q.y-q.z,0,q.y+q.z);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.beginPath();x.arc(q.x+sal,q.y+dy,q.z*.8,0,PI2);x.fill();x.strokeStyle=sc?"#7c5cff":"rgba(60,35,10,.65)";x.lineWidth=sc?4:1.8;x.stroke();x.restore()}else this.tasCiz(x,k,q.c,{egri:D.e,cer:sc?"#7c5cff":null,dy,al});
        if(sc&&!ok){x.save();x.fillStyle="#7c5cff";x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.arc(q.x+q.z*.62,q.y-q.z*.62,8,0,PI2);x.fill();x.stroke();x.beginPath();x.moveTo(q.x+q.z*.62-3.5,q.y-q.z*.62);x.lineTo(q.x+q.z*.62-1,q.y-q.z*.62+3);x.lineTo(q.x+q.z*.62+4,q.y-q.z*.62-3);x.stroke();x.restore()}})}
    else{const T=this.taslar(f),B=f.mod==="dort"?this.izg(f):null;if(f.mod==="dort"&&S.dk){x.fillStyle=ok?"#d9f3c4":"#3a2a1a";x.fillRect(B.x,B.y+B.h*(B.R-S.dk[0]),B.w*S.dk[1],B.h*S.dk[0])}
      const kk=f.mod==="kes"&&ok?yum((S.t-S.okT-6)/34):0;x.save();let sn=0,kn=0;const yerde=(k,n)=>{let r2=0,m=n;while(m>=9-r2){m-=9-r2;r2++}const X=26+r2*11.5+m*23,Y=GY-2-r2*19,H2=[[X,Y-19],[X+11,Y],[X-11,Y]];return k.map((p,z)=>[ara(p[0],H2[z][0],kk),ara(p[1],H2[z][1],kk)])};T.forEach((t,i)=>{const sc=f.mod==="dort"?S.dk&&t.i<S.dk[0]&&t.j<S.dk[1]:S.sec[i];const rn=f.mod==="dort"?(f.kt===1?t.i%2*2+t.j%2:(t.i+t.j)%2*2+(i%f.kt)%2):i%2?1:0;
        if(t.kir&&ok&&sc)return;if(t.kir){x.save();x.fillStyle="rgba(45,30,15,.55)";x.beginPath();t.k.forEach((p,z)=>z?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill();x.strokeStyle="rgba(240,220,180,.55)";x.lineWidth=1.5;x.setLineDash([4,4]);x.stroke();x.restore();return}
        if(sc){const s=f.mod==="dort"?t.i*9+t.j:sn++*5,u=an?clamp((el-s)/20,0,1):0;if(an&&!an.bitti||ok){if(u>=1)return;this.tasCiz(x,t.k,rn,{dy:u*u*70,al:1-u});return}this.tasCiz(x,t.k,rn,{cer:"#7c5cff",dy:Math.sin(S.t/5+i)*1*a});return}this.tasCiz(x,kk?yerde(t.k,kn++):t.k,rn,{dy:kk?0:Math.sin(S.t/24+i*.8)*.5*a})});x.restore();
      if(f.mod==="dort"&&S.dk){const h2=B.h*S.dk[0],w2=B.w*S.dk[1];x.save();x.strokeStyle=ok?"#1f7a55":an&&an.bitti?"#ff6b00":"#ffe066";x.lineWidth=4;if(!an)x.setLineDash([9,6]);x.lineDashOffset=-S.t*.4;x.strokeRect(B.x,B.y+B.h*B.R-h2,w2,h2);x.restore();
        if(an){let top=0;for(let i=0;i<S.dk[0];i++){top=this.say(f,[i+1,S.dk[1]]);if(el<i*9+26)break;if(an.son<i){an.son=i;tin(400+i*60)}const X=B.x+w2+15>358?B.x+w2-21:B.x+w2+15,Y=B.y+B.h*(B.R-i-.5);x.fillStyle="#22314d";x.beginPath();x.roundRect(X-14,Y-12,28,24,8);x.fill();x.strokeStyle="#fff";x.lineWidth=1.8;x.stroke();yaz(x,top,X,Y+1,17.2,"#fff","900")}}}
      if(!an&&f.mod==="dort"&&!S.dk&&(S.t%150)<110){const e=yum((S.t%150)/90);spr(x,"e_1f446",ara(B.x+18,B.x+B.w*2.5,e),ara(B.y+B.R*B.h-6,B.y+(B.R-1.4)*B.h,e),29,{al:.95})}}
    // görev levhası
    if(f.lev&&!ok){const L=f.lev,w=Math.max(...L.map(t=>yazW(x,t,17.2,"900")))+26,h=L.length*21+10;x.save();x.fillStyle="rgba(50,30,10,.28)";x.beginPath();x.roundRect(191-w/2+58,219,w,h,10);x.fill();x.fillStyle="#fbeccb";x.beginPath();x.roundRect(190-w/2+58,216,w,h,10);x.fill();x.strokeStyle="#8a5526";x.lineWidth=2.4;x.stroke();x.restore();L.forEach((t,i)=>yaz(x,t,248,232+i*21,17.2,"#4a2c10","900"))}
    // dino: bekler, doğruda geçidin içinden geçer
    {const u=ok?clamp((S.t-S.okT-34)/70,0,1):0,ks=f.mod==="kes",cx=ara(56,ks?300:f.mod==="dort"&&S.dk?Math.min(320,this.izg(f).x+this.izg(f).w*S.dk[1]/2):190,yum(Math.min(1,u*(ks?1:1.6)))),gy=ks?ara(309,GY-2,yum((u-.5)/.5)):ara(309,GY-2,yum((u-.35)/.6)),h=ks?ara(74,60,yum((u-.5)/.5)):ara(74,f.mod==="dort"&&S.dk?clamp(this.izg(f).h*S.dk[0]*.82,32,74):66,yum((u-.35)/.6)),tak=an&&an.bitti&&!ok;dn(x,"dino_g",cx+(tak?Math.sin(S.t/3)*2:Math.sin(S.t/30)*4*a),gy,h,{sag:true,yur:u>0&&u<1?S.t/3:null,zip:u>0&&u<1?0:Math.max(0,Math.sin(S.t/(ok?7:13)))*6*a});if(tak)yazK(x,"?",92,232+Math.sin(S.t/9)*2,22,"#d9480f","#fff",4)}
    // kaçıncı duvar
    for(let i=0;i<4;i++){const X=318+i*17;x.fillStyle=i<no||ok&&i===no?"#1f7a55":i===no?"#7c5cff":"rgba(255,255,255,.85)";x.strokeStyle="#5b4a2a";x.lineWidth=1.4;x.beginPath();x.moveTo(X,293);x.lineTo(X+7.5,306);x.lineTo(X-7.5,306);x.closePath();x.fill();x.stroke()}
    if(ok){if(S.t-S.okT>(f.mod==="kes"?100:84))ozet(x,f.oz,f.mod==="kes"?150:214,238,17.2);if(no===3){spr(x,"hr_basket",338,270,40);ucus(x,"e_2665",348,S.t-S.okT>84?282:262,S.t-S.okT,2,16)}}
    yerSerit(x,W,H,{h:54,ow:51,soz:sozSec(S,ok,["Geçit açıldı!","İkinci duvar da açıldı!","Piknik yeri göründü!","Dino pikniğe ulaştı!"][no],an&&!an.bitti?"Taşlar kalkıyor…":S.degis!=null&&!S.dk&&!Object.values(S.sec).some(Boolean)?"Duvar yeniden örüldü. Bir daha bak.":f.mod==="sec"?"Üçgen taşlara dokun, sonra Tamam'a bas.":f.mod==="kes"?"Taşlara dokunarak seç, sonra Tamam'a bas.":S.dk?"Kaç üçgen oldu? Hesapla.":"Sol alttan başlayan bir geçit çiz."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
const UCS={};
function ucKur(r,id,k,once){const f=UCS[id](r,k,once);return f&&Object.assign({uc:id,no:k,celebMs:4200},f)}
// 1. sınıf (7 Şubat): üçgeni ayırt etme ve sayma (MAT.1.3.5)
const UC1=[{n:[3,4],c:["kare","daire","dik"],top:9},{n:[4,5],c:["kare","dik","daire","yamuk","bes"],top:11},{n:[5,6],c:["yamuk","egri","kare","ok","daire"],top:12},{n:[6,7],c:["kes","egri","ok","yamuk","bes"],top:14}];
UCS.tsub1ucg=(r,k)=>{const B=UC1[k],n=ri(r,B.n[0],B.n[1]),L=[],U=k?["u1","u2","u3","u4","u5"]:["u1","u1","u2"];for(let i=0;i<n;i++)L.push(U[(i+ri(r,0,4))%U.length]);for(let i=n;i<B.top;i++)L.push(B.c[(i-n)%B.c.length]);const M=karis(r,L),C=B.top>12?5:B.top>9?4:3,R=Math.ceil(B.top/C),w=368/C,h=196/R;
  const sek=M.map((s,i)=>{const row=Math.floor(i/C),son=row===R-1?B.top-row*C:C;return{s,x:Math.round(6+w*(i%C+.5+(C-son)/2)+ri(r,-6,6)*(C<5?1:.4)),y:Math.round(8+h*(row+.5)+ri(r,-2,2)),z:Math.min(27,h/2-4),d:k&&UC_S[s].k?ri(r,k>1?-12:-5,k>1?12:5)/10*(["kare","dik"].includes(s)?.6:1):0,c:ri(r,0,5)}});
  if(k===0&&new Set(M).size<4)return null;return{mod:"sec",sek,a:"ucg-"+k+"-"+M.join(""),anh:sek.map(q=>q.s+q.x).join(),ansTxt:n+" üçgen var",oz:n+" üçgen",t:"Üçgeni tanıma",q:["Dino pikniğe gidecek. Duvardaki bütün üçgenlere dokun, geçit açılsın.","İkinci duvarda üçgenler dönmüş. Hepsini bul, geçit açılsın.","Bu duvarda üçgene benzeyenler var. Yalnız gerçek üçgenleri seç.","Son duvar! Bütün üçgenleri seç, dino pikniğe ulaşsın."][k],hint:["Üçgenin üç köşesi, üç kenarı vardır. Köşeleri parmağınla say.","Şekil dönse de köşe sayısı değişmez. Üç köşesi olanları ara.","Üçgenin kenarları düzdür. Kenarı eğri olanlara dikkat et.","Tepesi kesik olanın dört köşesi vardır. Her şekilde köşeleri say."][k]}};
// 2. sınıf (21 Şubat): eşit sıralar, çarpma (MAT.2.2.4). YAPILACAK: 2. ve 3. turda toplam en çok 20 (bölme sınırı)
UCS.ucgen2=(r,k,once)=>{const R=5,C=7;let sr,c,n,lev,kirik=[],q,hint;
  if(k===0){sr=ri(r,2,4);c=ri(r,3,5);n=sr*c;lev=["bir sırada "+c+" üçgen",sr+" eşit sıra"];q="Dino pikniğe gidecek. Levhadaki kadar üçgeni kaldır, geçit açılsın.";hint="Geçit sol alttan başlar. Sıraları aşağıdan yukarı, taşları soldan sağa say."}
  else if(k===1){const kt2=sec(r,[1,2,.5]);n=once.n*kt2;if(n%1||n>20||n<6)return null;sr=sec(r,[2,3,4,5].filter(z=>(kt2!==1||z!==once.sr)&&n%z===0&&n/z<=5&&n/z>1));if(!sr)return null;c=n/sr;lev=["önceki "+once.n+" üçgendi","şimdi "+(kt2===1?"de "+n:kt2===2?"iki katı":"yarısı")+", "+sr+" sıra"];q="İkinci geçit öncekine bağlı. Kaç üçgen kalkacağını bul, geçidi çiz.";hint="Önce kaç üçgen kalkacağını bul. Sıraların hepsinde aynı sayıda üçgen olmalı."}
  else if(k===2){sr=ri(r,2,5);c=ri(r,3,5);n=sr*c;const e=n-once.n;if(e<2||e>9||n>20)return null;lev=["önceki "+once.n+" üçgendi","şimdi "+e+" fazla, "+sr+" sıra"];q="Bu geçit öncekinden büyük olacak. Farkı ekle, sıra sayısına göre çiz.";hint="Önce toplam kaç üçgen kalkacağını bul. Sonra "+ek(sr,"er")+" sayarak bir sırayı ara."}
  else{sr=ri(r,3,5);c=ri(r,4,5);const m=ri(r,1,3);n=sr*c-m;const Y=[];for(let i=0;i<sr;i++)for(let j=0;j<Math.min(c,3);j++)Y.push([i,j]);kirik=karis(r,Y).slice(0,m);if(n===once.n)return null;const tut=[];for(let z=1;z<=C;z++)if(sr*z-kirik.filter(p=>p[1]<z).length===n)tut.push(z);if(tut.length!==1)return null;lev=[n+" üçgen kalkacak",sr+" sıra"];q="Son duvarda bazı üçgenler düşmüş. Kalan üçgenleri sayarak geçidi çiz.";hint="Düşen üçgenleri de yerindeymiş gibi say. Toplam kaç yer gerekir?"}
  return{mod:"dort",kt:1,R,C,sr,n,kirik,lev,a:"duvar2-"+k+"-"+sr+"-"+n,ansTxt:sr+" sıra, her sırada "+c+(kirik.length?" yer: "+sr*c+" − "+kirik.length+" = "+n:": "+sr+" × "+c+" = "+n),oz:sr+" × "+c+(kirik.length?" − "+kirik.length:"")+" = "+n+" üçgen",t:"Eşit sıralar ve çarpma",q,hint}};
// 3. sınıf (18 Şubat): karolardaki üçgenleri çarparak sayma (MAT.3.2.3). YAPILACAK: üçgen sayısı en çok 99
UCS.ucgen3=(r,k,once)=>{const kt=k?4:2,R=k?5:5,C=k?9:8;let sr,c,n,lev,q,hint,kirik=[];
  if(k===0){sr=ri(r,2,5);c=ri(r,3,8);n=sr*c*2;lev=[n+" üçgen, "+sr+" sıra"];q="Dino pikniğe gidecek. Her karo 2 üçgen. Levhaya uyan geçidi çiz.";hint="Bir karoda 2 üçgen var. Levhadaki üçgenler kaç karo eder?"}
  else if(k===1){sr=ri(r,3,5);c=ri(r,4,8);n=sr*c*4;if(n===once.n||n>99)return null;lev=[n+" üçgen, "+sr+" sıra"];q="Bu duvarda her karo 4 eş üçgenden oluşuyor. Levhadaki geçidi çiz.";hint="Bir karoda 4 üçgen var. "+n+" üçgen kaç karo eder?"}
  else if(k===2){sr=ri(r,2,5);c=ri(r,3,9);n=sr*c*4;const e=n-once.n;if(!e||n>99||Math.abs(e)>40)return null;lev=["önceki "+once.n+" üçgendi","şimdi "+Math.abs(e)+(e>0?" fazla, ":" az, ")+sr+" sıra"];q="Yeni geçidin üçgen sayısı önceki geçide bağlı. Hesapla, geçidi çiz.";hint="Önce bu duvardan kaç üçgen kalkacağını bul. Bu kaç karo eder?"}
  else{sr=ri(r,3,5);c=ri(r,5,9);const m=ri(r,1,3),Y=[];for(let i=0;i<sr;i++)for(let j=0;j<Math.min(c,4);j++)Y.push([i,j]);kirik=karis(r,Y).slice(0,m);n=(sr*c-m)*4;if(n===once.n||n>99)return null;const tut=[];for(let z=1;z<=C;z++)if((sr*z-kirik.filter(p=>p[1]<z).length)*4===n)tut.push(z);if(tut.length!==1)return null;lev=[n+" üçgen kalkacak",sr+" sıra"];q="Son duvarda bazı karolar düşmüş. Levhadaki üçgenlere uyan geçidi çiz.";hint="Levhadaki sayı kaç karo eder? Geçidin içindeki düşen karoları unutma."}
  return{mod:"dort",kt,R,C,sr,n,kirik,lev,a:"duvar3-"+k+"-"+sr+"-"+n,ansTxt:kirik.length?sr*c+" − "+kirik.length+" = "+(sr*c-kirik.length)+" karo,  "+(sr*c-kirik.length)+" × 4 = "+n+" üçgen":sr+" sıra, her sırada "+c+" karo: "+n+" üçgen",oz:kirik.length?sr*c+" − "+kirik.length+" karo, "+n+" üçgen":sr+" × "+c+" × "+kt+" = "+n+" üçgen",t:"Karolardaki üçgenler: çarpma ve bölme",q,hint}};
// 4. sınıf (7 Şubat): eş üçgenlere bölünmüş bütünün kesri (M.4.1.6.1, M.4.1.6.3)
const UC4=[[{t:"U",n:3,s:9}],[{t:"P",n:2,m:3,s:12},{t:"P",n:2,m:4,s:16}],[{t:"U",n:4,s:16},{t:"P",n:3,m:3,s:18}],[{t:"P",n:2,m:5,s:20},{t:"P",n:3,m:4,s:24}]];
UCS.ucgen4=(r,k)=>{const F=sec(r,UC4[k]),N=F.s;let p,q;if(k===0){q=N;p=ri(r,3,7);if(p%3===0)return null}else if(k===1){q=sec(r,[3,4,6,8].filter(z=>N%z===0));p=1}else{q=sec(r,[3,4,5,6,8].filter(z=>N%z===0));p=ri(r,2,q-1);if([2,3].some(z=>p%z===0&&q%z===0))return null}const parca=N*p/q,kalk=k===3?N-parca:parca;if(kalk<2||kalk>14||k===3&&(kalk===parca||p===1))return null;const ks=p+"/"+q;
  return{mod:"kes",fig:F,kalk,ks,a:"duvar4-"+k+"-"+N+"-"+ks,ansTxt:k===3?ek(N,"in")+" "+ks+" kadarı "+parca+" kalır, "+kalk+" üçgen kalkar":ek(N,"in")+" "+ks+" kadarı "+kalk+" üçgen",oz:kalk+" üçgen kalktı",lev:k===3?["duvarın "+ks+" kadarı","yerinde kalacak"]:["duvarın "+ks+" kadarı","kalkacak"],t:"Eş üçgenlerle kesir",q:["Dino pikniğe gidecek. Üçgenler eş, levhadaki kesir kadarını kaldır.","İkinci duvarın payı 1. Levhadaki kesir kadar üçgeni kaldır.","Bu duvarda pay da büyüdü. Levhadaki kesir kadar üçgeni kaldır.","Dikkat! Levha kalacak üçgenleri söylüyor. Gerisini kaldır, dino geçsin."][k],hint:["Payda bütün üçgenlerin sayısı. Pay kaç tanesinin kalkacağını söyler.","Bütün üçgenleri say, "+q+" eş gruba ayır. Bir grup kaç üçgen?","Payda, üçgenlerin kaç eş gruba ayrıldığını söyler. Pay kaç grubun kalkacağını.","Levhadaki kesir kalkacakları değil, kalacakları söylüyor. Kalacak kaç üçgen var?"][k]}};
[["tsub1ucg",1],["ucgen2",2],["ucgen3",3],["ucgen4",4]].forEach(([id,g])=>{OYUN[id]={sinif:g,uret:aileUret(ucKur,id),spec:()=>Object.assign({},UC,{bg:()=>{}})};gorev(id,"Doğru üçgenleri kaldır, dino geçsin");
  (Z.denet=Z.denet||{})[id]=(f,i,F)=>{if(f.mod==="sec"){const n=f.sek.filter(q=>UC_S[q.s].u).length;if(n+" üçgen var"!==f.ansTxt)return"sayı";for(let a=0;a<f.sek.length;a++){const q=f.sek[a];if(q.x-q.z<2||q.x+q.z>378||q.y-q.z<2||q.y+q.z>208)return"taşma";for(let b=0;b<a;b++)if(Math.hypot(q.x-f.sek[b].x,q.y-f.sek[b].y)<q.z*1.85)return"üst üste"}}
    else if(f.mod==="dort"){let n=0;for(let c=1;c<=f.C;c++)if(UC.say(f,[f.sr,c])===f.n)n++;if(n!==1)return"çözüm "+n;if(g===2&&(i&&i<3?f.n>20:f.n>50)||g===3&&f.n>99)return"sınır"}else if(f.kalk%1||UC.taslar(f).length!==f.fig.s)return"kesir "+UC.taslar(f).length;return""}});
// ID: tsub1ucg ucgen2 ucgen3 ucgen4

// =====================================================================================
// SON) KAYIT: turlar yalnız oyun açılırken (startPlay sürerken) verilir; gün sırası hesabına girmez.
// Final (5. tur) alttaki katmandan geldiği gibi kalır ve ESKİ motorla çizilir: melez motor tur tur doğru sahneyi açar.
// =====================================================================================
const benim=(g,ds,id)=>{const o=OYUN[id];return !!(o&&!Z.kapali[id]&&subatMi(ds)&&+g===o.sinif)};
const ONB={};
function turlar(ds,id){const key=ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+OYUN[id].sinif+"|"+id+"|sa1"));const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length!==4)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._sa1=id;f.keepOrder=1;f.lvl=["E","E","N","N"][i]});ONB[key]=JSON.stringify(F)}
  return JSON.parse(ONB[key])}
Z.turlar=turlar;Z.OYUN=OYUN;Object.keys(OYUN).forEach(id=>{HZ_ID[id]=OYUN[id].sinif});
let AC=0; // >0: startPlay sürüyor
{const _sp=startPlay;startPlay=function(){AC++;try{return _sp.apply(this,arguments)}finally{AC--}}}
{const _d2=dailyFacts2;dailyFacts2=function(g,ds,id){const F=_d2.apply(this,arguments);if(!AC||!benim(g,ds,id)||!Array.isArray(F)||F.length<5)return F;
  try{const B=turlar(String(ds),id),Y=F.slice();for(let i=0;i<4;i++)Y[i]=B[i];return Y}catch(e){zbErr("tur "+id,e);Z.kapali[id]=1;return F}}}
Object.keys(OYUN).forEach(id=>{const eski=ENGINES[id];if(typeof eski!=="function")return;
  ENGINES[id]=function(area){
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._sa1===id)}catch(e){}
    if(!bizim)return eski.apply(this,arguments);
    const ctx=this;let acik=null,sil=null,tur=null; // acik: "yeni" | "eski"
    const kapat=()=>{if(sil)try{sil()}catch(e){zbErr("kapat "+id,e)}sil=null;acik=null;area.innerHTML=""};
    const ac=k=>{if(acik===k)return;kapat();if(k==="yeni"){const sp=guvenli(OYUN[id].spec(),id);sil=sbEngine(sp)(area)}else sil=eski.call(ctx,area);acik=k;tur=game.round};
    const melez=f=>{const k=f&&f._sa1===id&&!Z.kapali[id]?"yeni":"eski";
      try{ac(k)}catch(e){if(k!=="yeni")throw e;zbErr("motor "+id,e);Z.kapali[id]=1;
        // yeni sahne açılamadı: günün eski turlarına dön
        try{const F=dailyFacts2(store.grade,game.date,id);game.facts=F;f=F[game.i]}catch(_){}ac("eski")}
      const h=!!(tur&&tur._hold);game.round=melez;melez._hold=h;return tur&&tur(f)};
    game.round=melez;return kapat}});
}catch(e){zbErr("katman",e)}
})();
