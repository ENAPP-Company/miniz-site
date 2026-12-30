/* =====================================================================================
   SAYIGO · AJAN 8 KATMANI · tarama_zb8.js (25 Aralık 2026)
   Ocak (2027-01) 4. sınıf: ele alınmamış yedi oyun (mercankesir, dkesir, dalan, hazinek, dboya4, esit, kalan),
   aynı "sepet kartı" motorunu paylaşan üç oyundan ikisinin ayrıştırılması (fenertf, sagla) ve
   pbal1 / pbal2'de ipucu açıkken Tamam'ın ekran dışına taşması. Ayrıntı: ajan8/RAPOR.md.
   Kurallar: tek IIFE, tek global (window.zb8Oyun), hata olursa eski oyun aynen çalışır.
   Sayfaya tarama_zb1..zb7'den SONRA yüklenir; tek başına da yüklenebilir.
   GÜN SIRASI: bu katman gameForDate, setFor ve dailyFacts'e HİÇ dokunmaz. Yeni turlar yalnız startPlay sürerken,
   dailyFacts2'nin sonucuna yazılır (ilk 4 tur; 5. tur, yani final, alttaki katmanlardan geldiği gibi kalır).
   Bu yüzden sayfa açılışında gün sırası yeniden hesaplanmaz ve eşleme değişmez.
   Bu dosya ajan8/parca/*.js parçalarından ajan8/yap.py ile birleştirilir.
   ===================================================================================== */
;(function(){
"use strict";
if(window.zb8Oyun)return; /* dikkat: window.zb8 adı kullanılmaz (<script id="zb8"> etiketiyle çakışır) */
const Z=window.zb8Oyun={surum:"25.12-1",hata:[],kapali:{}};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("zb8 "+yer,e)}catch(_){}};
try{
if(typeof ENGINES==="undefined"||typeof sbEngine!=="function"||typeof dailyFacts2!=="function"||typeof startPlay!=="function")throw new Error("çekirdek bulunamadı");

// =====================================================================================
// 0) ORTAK YARDIMCILAR (zb5'teki yardımcıların kopyası; katman bağımsız çalışsın diye)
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
const BOYA={kirmizi:{h:2},turuncu:{h:26},sari:{h:50,lm:.74,la:.2},yesil:{h:128},turkuaz:{h:181},mavi:{h:216},mor:{h:272},pembe:{h:318,lm:.72,la:.25},gri:{h:0,gri:1},soluk:{h:14,soluk:1}};
const BC={};
function boyali(k,ad){const key=k+"|"+ad;if(BC[key])return BC[key];const im=IM(k),T=BOYA[ad];if(!im||!T)return null;
  try{const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0);const D=x.getImageData(0,0,c.width,c.height),d=D.data;
    for(let i=0;i<d.length;i+=4){if(d[i+3]<6)continue;const q=rgb2hsl(d[i],d[i+1],d[i+2]);let v;
      if(T.gri)v=hsl2rgb(0,0,clamp(q[2]*.5+.42,0,1));else if(T.soluk)v=hsl2rgb(T.h/360,.34,clamp(q[2]*.5+.44,0,1));else v=hsl2rgb(T.h/360,q[1]*(1-Math.abs(2*q[2]-1))>.12?clamp(q[1]*1.15+.1,0,1):q[1]*.5,clamp(q[2]*(T.lm||.92)+(T.la||.03),0,1));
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
function balon(x,bx,cy,t,maxW,yon,fs){if(!t)return;fs=fs||14;x.save();x.font="800 "+fs+"px Nunito, sans-serif";const L=satirlar(x,t,maxW-22).slice(0,3);const bw=Math.min(maxW,Math.max.apply(null,L.map(s=>x.measureText(s).width))+22),lh=Math.max(fs,17)+1,bh=L.length*lh+10;const X=yon==="sag"?bx-bw:bx,y0=cy-bh/2;
  x.fillStyle="#fff";x.strokeStyle="#d8cff5";x.lineWidth=1.5;x.beginPath();x.roundRect(X,y0,bw,bh,12);x.fill();x.stroke();
  x.beginPath();if(yon==="sag"){x.moveTo(X+bw-1,cy-6);x.lineTo(X+bw+9,cy+3);x.lineTo(X+bw-1,cy+5)}else{x.moveTo(X+1,cy-6);x.lineTo(X-9,cy+3);x.lineTo(X+1,cy+5)}x.closePath();x.fillStyle="#fff";x.fill();
  x.fillStyle="#2b2a33";x.textAlign="center";x.textBaseline="middle";L.forEach((s,i)=>x.fillText(s,X+bw/2,y0+5+lh/2+i*lh+1));x.restore()}
function kum(x,W,y,h){x.save();const g=x.createLinearGradient(0,y,0,y+h);g.addColorStop(0,"#f1dca8");g.addColorStop(1,"#d9b97a");x.fillStyle=g;x.fillRect(0,y,W,h);
  x.fillStyle="#f6e6bd";x.beginPath();x.moveTo(0,y+6);for(let px=0;px<=W;px+=48)x.quadraticCurveTo(px+24,y-2,px+48,y+6);x.lineTo(W,y);x.lineTo(0,y);x.closePath();x.fill();
  x.fillStyle="rgba(150,110,60,.28)";[[.62,.74,4],[.7,.84,3],[.86,.6,3.5],[.34,.88,3],[.93,.88,2.5]].forEach(q=>{x.beginPath();x.ellipse(q[0]*W,y+q[1]*h,q[2]*1.6,q[2],0,0,PI2);x.fill()});x.restore()}
const denizBg=(x,W,H,t)=>{try{seaBg(x,W,H,t,false)}catch(e){x.fillStyle="#3a8fc4";x.fillRect(0,0,W,H)}};
// alt şerit: kum + Okti + balon. o: {h, soz, mood, hop, ow, ox}
function serit(x,W,H,o){const h=o.h||54,y=H-h;kum(x,W,y,h);const w=o.ow||54,cx=o.ox||38,gy=H-9;oktiCiz(x,cx,gy,w,{mood:o.mood,hop:o.hop});if(o.soz)balon(x,cx+w*.5+12,y+h*.52,o.soz,W-(cx+w*.5+12)-10)}
// Okti'nin sözü: başarıda okSoz; yanlıştan sonra (kilit açılana kadar ve biraz sonrası) uyarı; yoksa yönerge
const sozSec=(S,ok,okSoz,vars)=>ok?okSoz:(S.msg&&S.t-S.msg.t<(kilitli()?99999:190))?S.msg.m:vars;
// kabarcık (kısa ömürlü parçacık): başarıda sahne hareketlenir
function kabarcik(S,cx,cy,n){S.kb=S.kb||[];for(let i=0;i<(n||6);i++)S.kb.push({x:cx+(Math.random()-.5)*30,y:cy+(Math.random()-.5)*12,r:2+Math.random()*4,v:.6+Math.random()*1.1,t:S.t})}
function kabarcikCiz(x,S){if(!S.kb||!S.kb.length)return;x.save();x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=1.2;S.kb=S.kb.filter(b=>S.t-b.t<90);S.kb.forEach(b=>{const e=S.t-b.t;x.globalAlpha=clamp(1-e/90,0,1);x.beginPath();x.arc(b.x+Math.sin(e/9+b.r)*3,b.y-e*b.v,b.r,0,PI2);x.stroke()});x.restore()}
// ---- bu katmana özgü yardımcılar
// kesir yazısı (alt alta): pay, çizgi, payda
function kesirCiz(x,p,d,cx,cy,fs,col){const w=Math.max(yazW(x,p,fs,"900"),yazW(x,d,fs,"900"))+8;yaz(x,p,cx,cy-fs*.62,fs,col||"#22314d","900");yaz(x,d,cx,cy+fs*.66,fs,col||"#22314d","900");x.save();x.strokeStyle=col||"#22314d";x.lineWidth=Math.max(2,fs/9);x.lineCap="round";x.beginPath();x.moveTo(cx-w/2,cy);x.lineTo(cx+w/2,cy);x.stroke();x.restore()}
// kesrin okunuşuna göre ek: 1/4'i (dörtte biri), 2/3'si (üçte ikisi), 3/4'ü (dörtte üçü)
const PAY_EK={1:"i",2:"si",3:"ü",4:"ü",5:"i",6:"sı",7:"si",8:"i",9:"u"};
const kesirEk=(p,d)=>p+"/"+d+"'"+(PAY_EK[p]||"i");
// konturlu yazı (kurabiye, tekne, harita üstünde okunur)
const yazK=(x,t,cx,cy,fs,col,kon,kal)=>{x.save();x.font="900 "+fs+"px Nunito, sans-serif";x.textAlign="center";x.textBaseline="middle";x.lineJoin="round";x.strokeStyle=kon||"#fff";x.lineWidth=kal||Math.max(3,fs/4);x.strokeText(String(t),cx,cy);x.fillStyle=col||"#22314d";x.fillText(String(t),cx,cy);x.restore()};
// özet şeridi: kesirler alt alta yazılır. L: ["=", [6,8], "+", ...]
function ozetKesir(x,L,cx,cy){const fs=19,W=L.map(q=>Array.isArray(q)?Math.max(yazW(x,q[0],fs,"900"),yazW(x,q[1],fs,"900"))+10:yazW(x,q,fs,"900")+14),top=W.reduce((s,v)=>s+v,0)+24;x.save();x.fillStyle="#1f7a55";x.beginPath();x.roundRect(cx-top/2,cy-27,top,54,16);x.fill();x.restore();let X=cx-top/2+12;L.forEach((q,i)=>{if(Array.isArray(q))kesirCiz(x,q[0],q[1],X+W[i]/2,cy,fs,"#fff");else yaz(x,q,X+W[i]/2,cy+1,fs,"#fff","900");X+=W[i]})}
// tahta tabela: direk zemine iner
function tabela(x,bx,by,bw,bh,gy){x.save();x.fillStyle="#7a4a22";x.fillRect(bx+bw/2-4,by+bh-4,8,gy-by-bh+4);x.fillStyle="#5d3616";x.fillRect(bx+bw/2+1,by+bh-4,3,gy-by-bh+4);x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.roundRect(bx+2,by+3,bw,bh,9);x.fill();x.fillStyle="#e7b878";x.beginPath();x.roundRect(bx,by,bw,bh,9);x.fill();x.strokeStyle="#8a5526";x.lineWidth=2.5;x.stroke();x.fillStyle="#8a5526";[[7,7],[bw-7,7],[7,bh-7],[bw-7,bh-7]].forEach(q=>{x.beginPath();x.arc(bx+q[0],by+q[1],1.8,0,PI2);x.fill()});x.restore()}
// deniz dibine vuran ışık çizgileri (üstten bakışta su altında olduğumuz belli olsun)
function isikCiz(x,W,y0,y1,t){const a=azHareket()?.2:1;x.save();x.strokeStyle="rgba(255,255,255,.3)";x.lineWidth=2.2;x.lineCap="round";for(let i=0;i<7;i++){const y=y0+(y1-y0)*(i+.5)/7;x.beginPath();for(let px=-20;px<=W+20;px+=20){const v=y+Math.sin(px/34+t/40*a+i*1.7)*5;px<0?x.moveTo(px,v):x.lineTo(px,v)}x.stroke()}x.fillStyle="rgba(120,220,255,.07)";x.fillRect(0,y0,W,y1-y0);x.restore()}
// yanlış gösterisi: kilit açılana kadar durur (5. denemeden sonra kilit yoksa kısa süre); sonra sahne çocuğun kurduğu hâle döner
const gosteriBitti=(S,g)=>{if(!g||!g.bitti||S.okT!=null)return false;if(g.yT==null){g.yT=S.t;g.yK=kilitli()}return !kilitli()&&(g.yK||S.t-g.yT>150)};
const nabiz=S=>.78+.22*Math.sin(S.t/7); // dikkat çeken işaretlerin parlaklığı: hiçbir karede kaybolmaz
const yanki=(x,S,fn)=>{x.save();x.globalAlpha*=nabiz(S);fn();x.restore()};
const ara=(a,b,u)=>a+(b-a)*u;
// hazine sandığı (elle çizim: kütüphanede sandık yok): kubbeli kapak, kilit, altın köşebentler; açıkken içi parlar
function sandik(x,cx,by,w,acik,t){const h=w*.5,L=cx-w/2,top=by-h;x.save();x.fillStyle="rgba(40,30,10,.25)";x.beginPath();x.ellipse(cx,by+2,w*.56,w*.08,0,0,PI2);x.fill();
  if(acik){const gl=x.createRadialGradient(cx,top,2,cx,top,w*.85);gl.addColorStop(0,"rgba(255,236,140,"+(.62+.25*Math.sin(t/10))+")");gl.addColorStop(1,"rgba(255,236,140,0)");x.fillStyle=gl;x.beginPath();x.arc(cx,top,w*.85,0,PI2);x.fill();
    x.fillStyle="#5a2c0c";x.beginPath();x.moveTo(L+2,top+2);x.lineTo(L-1,top-h*.6);x.quadraticCurveTo(cx,top-h*1.0,L+w+1,top-h*.6);x.lineTo(L+w-2,top+2);x.closePath();x.fill();x.strokeStyle="#f2b705";x.lineWidth=w*.06;x.stroke();
    for(let k=0;k<4;k++)spr(x,"hr_coin",L+w*(.2+k*.2),top-1-(k%2)*3,w*.24)}
  const g=x.createLinearGradient(0,top,0,by);g.addColorStop(0,"#b5651d");g.addColorStop(1,"#6b3510");x.fillStyle=g;x.beginPath();x.roundRect(L,top,w,h,w*.06);x.fill();
  if(!acik){x.fillStyle="#94501a";x.beginPath();x.moveTo(L,top+1);x.bezierCurveTo(L,top-h*.8,L+w,top-h*.8,L+w,top+1);x.closePath();x.fill();x.strokeStyle="#f2b705";x.lineWidth=w*.06;x.stroke();x.fillStyle="#f2b705";x.fillRect(L+w*.2,top-h*.53,w*.09,h*.53);x.fillRect(L+w*.71,top-h*.53,w*.09,h*.53)}
  x.fillStyle="#f2b705";x.fillRect(L,top,w,h*.16);x.fillRect(L+w*.2,top,w*.09,h);x.fillRect(L+w*.71,top,w*.09,h);[[L,by,1],[L+w,by,-1]].forEach(k=>{x.beginPath();x.moveTo(k[0],k[1]);x.lineTo(k[0]+k[2]*w*.17,k[1]);x.lineTo(k[0],k[1]-h*.34);x.closePath();x.fill()});
  x.fillStyle="#ffe27a";x.strokeStyle="#8a5a00";x.lineWidth=1;x.beginPath();x.roundRect(cx-w*.1,top+h*.06,w*.2,h*.44,3);x.fill();x.stroke();x.fillStyle="#5a2c0c";x.beginPath();x.arc(cx,top+h*.24,w*.04,0,PI2);x.fill();x.fillRect(cx-w*.015,top+h*.24,w*.03,h*.16);x.restore()}
// ---- oyun kaydı: id -> {sinif, uret(r,ds)->5 tur, spec(F)->sbEngine tanımı}
const OYUN={};
const kopya=v=>JSON.parse(JSON.stringify(v));
// sbEngine tanımını güvenli sar: çizim/dokunma hatası oyunu dondurmasın.
// Süre: sbEngine S.t'yi kare başına bir artırır; yavaş telefonda gösteri uzar. Burada S.t gerçek süreye göre düzeltilir
// (saniyede 60; tek karede en çok 6 kare telafi), böylece gemi, su, dişli her cihazda aynı hızda ilerler.
function guvenli(sp,id){const o=Object.assign({},sp);["init","down","move","up","draw"].forEach(k=>{if(typeof sp[k]!=="function")return;o[k]=function(x,S){if(k==="draw"&&S){const n=performance.now();if(S._zn)S.t+=Math.min(100,n-S._zn)/16.667-1;S._zn=n}try{return sp[k].apply(o,arguments)}catch(e){if(!o._hataSay){o._hataSay=1;zbErr(id+"."+k,e)}}}});return o}
// durağan zemini bir kez çizip saklar (tur başında S[ad]=null yapılır)
function zeminOnb(S,ad,x,W,H,ciz){let k=S[ad];const sc=x.getTransform?x.getTransform().a:2;if(!k||k.sc!==sc){const c=document.createElement("canvas");c.width=Math.round(W*sc);c.height=Math.round(H*sc);const y=c.getContext("2d");y.scale(sc,sc);ciz(y);k=S[ad]={c,sc}}x.drawImage(k.c,0,0,W,H)}
const gorev=(id,t,ico)=>{try{if(G[id]){G[id].task=t;if(ico)G[id].ico=ico}}catch(e){}}; // bu kimlikler yalnız Ocak 4. sınıfta kullanılıyor

// =====================================================================================
// 1) MERCAN KESİRLERİ (mercankesir, 1 Ocak): çokluğun kesir kadarı.
//    Eskisi: kutuların içindeki mercanlara tek tek dokun; gruplar hazır çizili, yanlışta yalnız yazı.
//    Yeni: fırtına mercanları soldurdu. Çocuk can simidini çekip ağı daraltır; ağ kendini tekrar ederek bahçeyi eş gruplara
//    böler (bütünden başlar). Sonra gruplara dokunup renk verir. Tamam'da o kesir kadar balık gelir, her biri renkli bir mercana
//    yerleşir: az boyandıysa balık yuvasız kalır, çok boyandıysa renkli mercan boş kalır (hata sahnede).
//    Turlar bağlı: 8 mercanın birim kesri → aynı bahçenin çoğu → bahçeye 4 mercan daha → 3 mercan daha.
// =====================================================================================
const MK={W:380,H:372,GY:204,RY:248,
  cw(f){return Math.min(41,336/f.n)},x0(f){return 190-f.n*this.cw(f)/2},cx(f,i){return this.x0(f)+(i+.5)*this.cw(f)},boy(f){return Math.min(33,this.cw(f)-3)},
  grup(f,S){const L=[];for(let i=0;i<f.n;i+=S.k)L.push({i0:i,i1:Math.min(f.n,i+S.k),tam:i+S.k<=f.n});return L},
  kutu(f,g){const c=this.cw(f),s=this.boy(f);return{x:this.x0(f)+g.i0*c+1.5,y:this.GY-s-14,w:(g.i1-g.i0)*c-3,h:s+24}},
  boyali(f,S){const L=[];this.grup(f,S).forEach((g,i)=>{if(S.on[i])for(let k=g.i0;k<g.i1;k++)L.push(k)});return L},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.k=f.n;S.on={};S.gel=null;S.okT=null;S.tut=false;S.kb=[];S.bas=S.t;
    A.btn("↩ Sıfırla",()=>{if(S.locked||(S.gel&&!S.gel.bitti))return;S.k=f.n;S.on={};S.gel=null});
    A.btn("Tamam",()=>{if(S.locked||(S.gel&&!S.gel.bitti))return;const B=this.boyali(f,S);if(!B.length){soyle(S,S.k===f.n?"Önce ağı daralt, sonra bir gruba renk ver.":"Önce bir gruba dokun, renk ver.");return}const G2=this.grup(f,S);S.gel={t0:S.t,B,bitti:false,neden:B.length===f.cev&&G2.every(g=>g.tam)?null:G2.length!==f.payda||G2.some(g=>!g.tam)?"ag":"renk"}},"")},
  cek(p,S){const f=S.f,k=clamp(Math.round((p.x-this.x0(f))/this.cw(f)),1,f.n);if(k!==S.k){S.k=k;S.on={};S.gel=null;S.msg=null;ses("pop")}},
  down(p,S){const f=S.f;if(S.locked||(S.gel&&!S.gel.bitti))return;
    if(p.y>this.GY+16&&p.y<this.GY+92){S.tut=true;this.cek(p,S);return}
    const L=this.grup(f,S);for(let i=0;i<L.length;i++){if(!hit(p,this.kutu(f,L[i]),2))continue;S.gel=null;
      if(S.k===f.n&&f.n>1){soyle(S,"Burada bütün mercanlar var. Can simidini sola çek.");return}
      if(!L[i].tam){soyle(S,"Bu grup eksik kaldı. Ağı yeniden ayarla.");return}
      S.on[i]=!S.on[i];S.msg=null;S.dok={i,t:S.t};ses("pop");return}},
  move(p,S){if(S.tut)this.cek(p,S)},up(p,S){S.tut=false},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.3:1,GY=this.GY,c=this.cw(f),s=this.boy(f),L=this.grup(f,S),gl=S.gel,x0=this.x0(f);
    if(gosteriBitti(S,gl)){S.gel=null;S.msg=null;return this.draw(x,S,A)}
    if(gl&&!gl.bitti&&S.t-gl.t0>52+(gl.neden?12:gl.B.length*3)){gl.bitti=true;const fk=gl.neden;
      if(!fk){S.okT=S.t;for(let i=0;i<gl.B.length;i++)kabarcik(S,this.cx(f,gl.B[i]),GY-s-8,2);A.done()}
      else{soyle(S,fk==="ag"?"Ağ, mercanları alt sayı kadar eş gruba bölmedi.":"Renklenen gruplar tabeladaki üst sayıya uymuyor.");A.fail()}}
    kum(x,W,GY-16,H-GY+16-40);
    x.strokeStyle="#c9a26a";x.lineWidth=3;[32,72].forEach(q=>{x.beginPath();x.moveTo(q,0);x.lineTo(q,15);x.stroke()});tabela(x,20,12,64,82,90);kesirCiz(x,f.pay,f.payda,52,53,27);
    // yuva arayan balık ve düşündüğü şey
    if(!gl){const px=292+Math.sin(S.t/46)*34*a,sag=Math.cos(S.t/46)>0;[[196,74,3.5],[206,66,5]].forEach(q=>{x.fillStyle="rgba(255,255,255,.9)";x.beginPath();x.arc(q[0]+34,q[1],q[2],0,PI2);x.fill()});
      x.fillStyle="rgba(255,255,255,.92)";x.beginPath();x.roundRect(150,20,74,46,22);x.fill();spr(x,"hr_coral",187,43,30);spr(x,"hr_fish",px,74+Math.sin(S.t/17)*3*a,34,{renk:"mavi",flip:sag})}
    // ağlar (ilk ağı çocuk çeker, öbürleri onun kopyası) ve mercanlar
    L.forEach((g,i)=>{const b=this.kutu(f,g);x.save();x.fillStyle=S.on[i]?"rgba(255,226,120,.42)":g.tam?"rgba(255,255,255,.16)":"rgba(255,146,43,.16)";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,Math.min(12,b.w/3));x.fill();x.restore()});
    const kot=gl&&gl.neden&&S.t-gl.t0>40?gl.neden:null;
    for(let i=0;i<f.n;i++){const gi=Math.floor(i/S.k),renkli=!!S.on[gi],yeni=f.eski&&i>=f.eski?yum((S.t-S.bas-12-(i-f.eski)*7)/22):1,vur=S.dok&&S.dok.i===gi?Math.max(0,1-(S.t-S.dok.t)/16):0,zp=ok&&renkli?-Math.abs(Math.sin((S.t-S.okT)/8+i*.7))*4*a:0;
      if(yeni<=0)continue;sprG(x,"hr_coral",this.cx(f,i),GY+(i%2)*3+zp,s*yeni*(1+vur*.16),{yon:"w",renk:renkli?undefined:"soluk",al:1,rot:Math.sin(S.t/33+i*1.1)*(renkli?.06:.05)*a});}
    L.forEach((g,i)=>{const b=this.kutu(f,g),kt=kot==="ag"||kot==="renk"&&S.on[i];x.save();if(kt)x.translate(Math.sin((S.t-gl.t0)*.8)*Math.max(0,3-(S.t-gl.t0-40)*.05),0);x.strokeStyle=kt?"#ff6b00":S.on[i]?"#ffd43b":g.tam?"#fffbe6":"#ff922b";x.lineWidth=i?2.4:3.4;if(!g.tam)x.setLineDash([5,5]);x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,Math.min(12,b.w/3));x.stroke();x.restore()});
    // can simidi: ağın çekme ucu
    if(!ok){const kx=x0+S.k*c,RY=this.RY;x.save();x.strokeStyle="#a9743c";x.lineWidth=4;x.lineCap="round";x.beginPath();x.moveTo(x0,RY);x.lineTo(kx,RY);x.stroke();x.strokeStyle="rgba(120,80,40,.35)";x.lineWidth=2;x.setLineDash([3,6]);x.beginPath();x.moveTo(kx,RY);x.lineTo(x0+f.n*c,RY);x.stroke();x.setLineDash([]);
      x.strokeStyle="#a9743c";x.lineWidth=3;x.beginPath();x.moveTo(x0,RY);x.lineTo(x0+3,GY+8);x.moveTo(kx,RY);x.lineTo(kx-3,GY+8);x.stroke();
      x.fillStyle="#8a5526";for(let i=1;i<=f.n;i++){x.beginPath();x.arc(x0+i*c,RY,i===S.k?0:1.7,0,PI2);x.fill()}x.restore();
      const sal=!S.tut&&S.k===f.n?Math.sin(S.t/12)*3*a:0;spr(x,"e_1f6df",kx+sal-(S.k===f.n?3:0),RY,36);
      if(S.k===f.n&&!S.tut){yaz(x,"◀",kx-32+sal,RY+1,17,"#7a4a1c","900")}
      hap(x,f.n+" mercan",190,286,14,"#fff7e0","#5b3fd6")}
    else hap(x,f.ozet,W/2,264,16,"#1f7a55","#fff");
    // balıklar: kesir kadar balık gelir, renkli mercanlara yerleşir
    if(gl){const B=gl.neden?[]:gl.B,fs=Math.min(32,c-1);for(let i=0;i<(gl.neden?3:f.cev);i++){const u=yum((S.t-gl.t0-i*3)/40),ev=i<B.length,hx=ev?this.cx(f,B[i]):130+i*62,hy=ev?GY-s-29:104,sx=W+30+i*6,sy=50+(i%4)*16;
        const px=ara(sx,hx,u),py=ara(sy,hy,u)-Math.sin(u*Math.PI)*18+Math.sin(S.t/13+i)*(ev?1.6:3)*a;spr(x,"hr_fish",px+(ok?Math.sin((S.t-S.okT)/9+i)*2:0),py,ev?fs:28,{renk:"mavi",flip:!ev&&gl.bitti&&Math.sin(S.t/20+i)>0});
        if(!ev&&gl.bitti)yaz(x,"?",px,py-24,22,"#ffe066","900")}}
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"Bütün balıklar yuvasında!",gl&&!gl.bitti?"Balıklar yuvasını arıyor…":S.k===f.n?"Can simidini çek, ağ mercanları bölsün.":"Gruplara dokun, mercanlara renk ver."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function mkTur(n,pay,payda,eski,o){const g=n/payda,cev=g*pay;return Object.assign({n,pay,payda,cev,eski,a:"mercan-"+n+"-"+pay+"-"+payda,ozet:n+" ÷ "+payda+" = "+g+(pay>1?",  "+pay+" × "+g+" = "+cev:"")+" mercan",ansTxt:ek(n,"in")+" "+kesirEk(pay,payda)+" "+cev+" mercan",celebMs:2800},o)}
OYUN.mercankesir={sinif:4,uret(r){const d1=sec(r,[4,2]),d3=sec(r,[[2,3],[5,6]]),d4=sec(r,[[3,5],[4,5]]);
    return[mkTur(8,1,d1,0,{t:"Çokluğun birim kesri",q:"Önce can simidini çek, mercanları eş gruplara böl. Sonra gruplara dokun, tabeladaki kadarına renk ver.",hint:"Kesrin alt sayısı, mercanların kaç eş gruba ayrılacağını söyler."}),
      mkTur(8,3,4,0,{t:"Çokluğun kesri",q:"Aynı mercanlara yeni tabela kondu. Ağla eş gruplara böl, tabeladaki kadar mercanı renklendir.",hint:"Alt sayı kaç eş grup, üst sayı kaç grubun renkleneceğini söyler."}),
      mkTur(12,d3[0],d3[1],8,{t:"Çokluğun kesri",q:"4 mercan daha geldi. Şimdi tabeladaki kesir kadarına renk ver.",hint:"12 mercanı, kesrin alt sayısı kadar eş gruba böl."}),
      mkTur(15,d4[0],d4[1],12,{t:"Çokluğun kesri",q:"Mercanlar daha da çoğaldı. Kaç mercan renklenmeli? Tabelaya bak, ağı ayarla.",hint:"15 mercan "+d4[1]+" eş gruba bölününce her grupta kaç mercan olur?"}),
      mkTur(12,3,4,0,{t:"Çokluğun kesri",q:"Tabeladaki kesir kadar mercana renk ver.",hint:"Önce alt sayı kadar eş gruba böl."})]},
  spec:F=>Object.assign({},MK,{bg:denizBg})};
gorev("mercankesir","Mercanları eş gruplara böl, kesir kadarına renk ver");

// =====================================================================================
// 2) DENİZ KESİR TERAZİSİ (dkesir, 16 Ocak): denk kesirler.
//    Eskisi: "+ 1/4" düğmesi, terazi her basışta canlı oynuyordu; dengelenene kadar basmak yetiyordu.
//    Yeni: yengecin kurabiye kutusunun üstünde kesir yazar (içi kapalı). Çocuk tepsideki kurabiye dilimlerinden kaplumbağanın
//    tabağına aynı miktarı dizer. Terazi kilitlidir; Tamam'da kutu açılır, kilit kalkar: paylar eşit değilse ağır kefe iner
//    (hata sahnede), yengecin dilimleri görünür kalır. Dilimler gerçek boyda: denklik gözle görülür.
//    Turlar bağlı: yengecin payı 1/2 → 3/4 → aynı 3/4 başka dilimlerle → 7/8.
// =====================================================================================
const DK={W:380,H:372,GY:210,R:46,PX:190,PY:34,KOL:108,IP:122,
  dilim(x,ax,ay,R,orta,pay,o){o=o||{};const a0=orta-Math.PI*pay,a1=orta+Math.PI*pay;x.save();if(o.al!=null)x.globalAlpha*=o.al;x.beginPath();x.moveTo(ax,ay);x.arc(ax,ay,R,a0,a1);x.closePath();x.fillStyle="#e3ab63";x.fill();
    x.save();x.clip();x.strokeStyle="#b9762f";x.lineWidth=R*.2;x.beginPath();x.arc(ax,ay,R,a0,a1);x.stroke();x.fillStyle="#6b3a16";const n=Math.max(2,Math.round(pay*16));for(let i=0;i<n;i++){const u=(i+.5)/n,q=a0+(a1-a0)*u,d=R*(i%3===0?.38:i%3===1?.66:.52),cx=ax+Math.cos(q)*d,cy=ay+Math.sin(q)*d;if(o.et){const e=R*(pay>=.5?.5:pay>=.25?.6:.78);if(Math.abs(cx-ax-Math.cos(orta)*e)<(pay>=.25?20:14)&&Math.abs(cy-ay-Math.sin(orta)*e)<11)continue}x.beginPath();x.arc(cx,cy,R*.062,0,PI2);x.fill()}x.restore();
    x.strokeStyle="#fff6e3";x.lineWidth=2;x.lineJoin="round";x.beginPath();x.moveTo(ax,ay);x.arc(ax,ay,R,a0,a1);x.closePath();x.stroke();x.restore()},
  etiket(x,ax,ay,R,orta,pay,t){const d=R*(pay>=.5?.5:pay>=.25?.6:.78);yazK(x,t,ax+Math.cos(orta)*d,ay+Math.sin(orta)*d+1,pay>=.25?16:13.4,"#4a2408","#ffe9c4",pay>=.25?4:3)},
  tepsi(f){ // tepsideki yerler: her dilim kendi genişliği kadar
    const g=f.dil.map(d=>d<4?94:d===4?66:38),top=g.reduce((s,v)=>s+v,0),bos=Math.min(12,(346-top)/Math.max(1,g.length-1));let X=190-(top+bos*(g.length-1))/2;return g.map((w,i)=>{const b={x:X,y:228,w,h:78,ax:X+w/2,ay:228+(f.dil[i]===2?62:64)};X+=w+bos;return b})},
  uclar(q){const c=Math.cos(q),s=Math.sin(q);return{sol:{x:this.PX-this.KOL*c,y:this.PY-this.KOL*s},sag:{x:this.PX+this.KOL*c,y:this.PY+this.KOL*s}}},
  aci(f,S){const an=S.an;if(!an)return 0;const e=S.t-an.t0-26;if(e<=0)return 0;const fark=an.sag-f.cev8,h=fark?Math.sign(fark)*7*Math.PI/180:0;return fark?h*(1-Math.exp(-e/13)*Math.cos(e/7)):.05*Math.exp(-e/16)*Math.sin(e/6)},
  merkez(f,S,yan){const u=this.uclar(this.aci(f,S))[yan];return{x:u.x,y:u.y+this.IP-this.R-3}},
  toplam(f,S){return S.tab.reduce((s,i)=>s+8/f.dil[i],0)},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.tab=[];S.an=null;S.okT=null;S.acik=false;S.kb=[];S.par=this.tepsi(f).map(b=>({x:b.ax,y:b.ay+40,m:-Math.PI/2}));
    A.btn("↩ Boşalt",()=>{if(S.locked||(S.an&&!S.an.bitti))return;S.tab=[];S.an=null;S.msg=null});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(!S.tab.length){soyle(S,"Önce tepsiden bir dilim al.");return}S.an={t0:S.t,sag:this.toplam(f,S),bitti:false};S.msg=null},"")},
  down(p,S){const f=S.f;if(S.locked||(S.an&&!S.an.bitti))return;const T=this.tepsi(f);
    for(let i=0;i<T.length;i++){if(S.tab.includes(i)||!hit(p,T[i],3))continue;if(this.toplam(f,S)+8/f.dil[i]>8){soyle(S,"Tabağa bir bütünden fazlası sığmaz.");return}S.tab.push(i);S.an=null;S.msg=null;ses("pop");return}
    const m=this.merkez(f,S,"sag"),d=Math.hypot(p.x-m.x,p.y-m.y);if(S.tab.length&&d<this.R+14){let q=Math.atan2(p.y-m.y,p.x-m.x)+Math.PI/2;if(q<0)q+=PI2;let c=0,sec1=S.tab.length-1;for(let k=0;k<S.tab.length;k++){const w=PI2/f.dil[S.tab[k]];if(q>=c&&q<c+w){sec1=k;break}c+=w}S.tab.splice(sec1,1);S.an=null;S.msg=null;ses("pop")}},
  kefe(x,u,yan,al){const y=u.y+this.IP;x.save();x.strokeStyle="#f3e6c8";x.lineWidth=2;x.beginPath();x.moveTo(u.x,u.y);x.lineTo(u.x-48,y);x.moveTo(u.x,u.y);x.lineTo(u.x+48,y);x.stroke();
    const g=x.createLinearGradient(0,y,0,y+13);g.addColorStop(0,"#fdf1c9");g.addColorStop(1,"#c99a3b");x.fillStyle=g;x.beginPath();x.moveTo(u.x-54,y);x.quadraticCurveTo(u.x,y+25,u.x+54,y);x.closePath();x.fill();x.strokeStyle="#8f6a1f";x.lineWidth=1.6;x.stroke();x.restore()},
  tabak(x,m){x.save();x.fillStyle="rgba(0,0,0,.18)";x.beginPath();x.arc(m.x+1.5,m.y+2,this.R+3,0,PI2);x.fill();x.fillStyle="#ffffff";x.beginPath();x.arc(m.x,m.y,this.R+3,0,PI2);x.fill();x.strokeStyle="#b7c9e2";x.lineWidth=2;x.stroke();x.strokeStyle="rgba(120,150,190,.55)";x.lineWidth=1.4;x.setLineDash([4,4]);x.beginPath();x.arc(m.x,m.y,this.R-2,0,PI2);x.stroke();x.restore()},
  draw(x,S,A){if(gosteriBitti(S,S.an)){S.an=null;S.msg=null}const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,an=S.an,a=azHareket()?.3:1,GY=this.GY,q=this.aci(f,S),U=this.uclar(q);
    if(an&&!an.bitti&&S.t-an.t0>104){an.bitti=true;if(an.sag===f.cev8){S.okT=S.t;kabarcik(S,156,GY-34,5);kabarcik(S,225,GY-34,5);A.done()}
      else{soyle(S,an.sag<f.cev8?"Kaplumbağanın payı az geldi, kefesi yukarı kalktı.":"Kaplumbağanın payı fazla geldi, kefesi aşağı indi.");A.fail()}}
    kum(x,W,GY-10,H-GY+10-40);
    // terazinin ayağı ve kolu
    x.save();x.fillStyle="#6f4a1c";x.beginPath();x.moveTo(166,GY+3);x.quadraticCurveTo(190,GY-20,214,GY+3);x.closePath();x.fill();const gg=x.createLinearGradient(184,0,196,0);gg.addColorStop(0,"#ffe08a");gg.addColorStop(1,"#b98420");x.fillStyle=gg;x.fillRect(185,this.PY,10,GY-this.PY-8);
    x.lineCap="round";x.strokeStyle="#8f6a1f";x.lineWidth=10;x.beginPath();x.moveTo(U.sol.x,U.sol.y);x.lineTo(U.sag.x,U.sag.y);x.stroke();x.strokeStyle="#f4c84f";x.lineWidth=6;x.stroke();x.restore();
    this.kefe(x,U.sol,"sol");this.kefe(x,U.sag,"sag");
    // canlılar: yengeç kendi kefesinin, kaplumbağa kendi kefesinin yanında
    const hop=ok?Math.abs(Math.sin((S.t-S.okT)/7))*7*a:0,uz=an&&an.bitti&&!ok;
    sprG(x,"hr_crab",163+Math.sin(S.t/22)*2*a,GY+6-hop,50,{yon:"w"});sprG(x,"e_1f422",219+Math.sin(S.t/26+2)*2*a,GY+6-hop,50,{yon:"w",flip:true,rot:uz?Math.sin(S.t/5)*.06:0});
    // sol: yengecin tabağı ve kapalı kutusu
    const ms=this.merkez(f,S,"sol"),ac=ok?yum((S.t-S.okT)/22):0;if(ac>0){this.tabak(x,ms);const n=f.cev8/8*f.payda;for(let k=0;k<n;k++)this.dilim(x,ms.x,ms.y,this.R-2,-Math.PI/2+PI2*(k+.5)/f.payda,1/f.payda)}
    if(ac<1){const by=ms.y-30-ac*46;x.save();x.globalAlpha=1-ac;x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.roundRect(ms.x-43,by+3,88,76,10);x.fill();x.fillStyle="#e4573d";x.beginPath();x.roundRect(ms.x-44,by,88,76,10);x.fill();x.strokeStyle="#8f2c18";x.lineWidth=2;x.stroke();x.fillStyle="#fff6e3";x.beginPath();x.roundRect(ms.x-23,by+9,46,60,8);x.fill();x.fillStyle="#b8402a";x.beginPath();x.roundRect(ms.x-48,by-9,96,13,6);x.fill();x.strokeStyle="#8f2c18";x.lineWidth=1.6;x.stroke();x.restore();kesirCiz(x,f.pay,f.payda,ms.x,by+39,22,"rgba(91,46,12,"+(1-ac)+")")}
    else{x.save();x.fillStyle="#fff6e3";x.beginPath();x.roundRect(4,8,34,50,8);x.fill();x.strokeStyle="#8f2c18";x.lineWidth=2;x.stroke();x.restore();kesirCiz(x,f.pay,f.payda,21,33,18,"#5b2e0c")}
    // sağ: kaplumbağanın tabağı
    const md=this.merkez(f,S,"sag");this.tabak(x,md);if(!S.tab.length)yaz(x,"?",md.x,md.y+1,30,"#9db4d3","900");
    // tepsi
    if(!ok){x.save();x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.roundRect(9,226,W-16,88,14);x.fill();x.fillStyle="#9fd3e8";x.beginPath();x.roundRect(8,222,W-16,88,14);x.fill();x.strokeStyle="#5ba3c2";x.lineWidth=2.5;x.stroke();x.fillStyle="rgba(255,255,255,.35)";x.beginPath();x.roundRect(14,227,W-28,78,10);x.fill();x.restore()}
    // dilimler: hedeflerine doğru kayar
    const T=this.tepsi(f);let ac0=0;const hed=f.dil.map((d,i)=>({x:T[i].ax,y:T[i].ay,m:-Math.PI/2}));S.tab.forEach(i=>{const w=PI2/f.dil[i];hed[i]={x:md.x,y:md.y,m:-Math.PI/2+ac0+w/2};ac0+=w});
    f.dil.forEach((d,i)=>{const p=S.par[i],h=hed[i],tb=S.tab.includes(i),v=an?.6:.24;p.x+=(h.x-p.x)*v;p.y+=(h.y-p.y)*v;p.m+=(h.m-p.m)*v;if(ok&&!tb)return;const sal=!tb&&!an?Math.sin(S.t/19+i*1.3)*.03*a:0;this.dilim(x,p.x,p.y,tb?this.R-2:this.R,p.m+sal,1/d,{et:!(tb&&d>4)});if(!(tb&&d>4))this.etiket(x,p.x,p.y,this.R,p.m+sal,1/d,"1/"+d)});
    // kilit: Tamam'a kadar terazi oynamaz
    if(!an)spr(x,"e_1f512",this.PX,this.PY+2,26);else if(S.t-an.t0<26)spr(x,"e_1f513",this.PX,this.PY+2-(S.t-an.t0)*.5,26,{al:clamp(1.4-(S.t-an.t0)/22,0,1)});
    if(ok)ozetKesir(x,this.ozet(f,S),W/2,266);
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"İkisinin payı eşit, terazi dengede!",an&&!an.bitti?"Kilit kalkıyor, terazi oynuyor…":S.tab.length?"İki pay eşit olunca terazi dengede durur.":"Dilimlere dokun, kaplumbağanın tabağına koy."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})},
  ozet(f,S){const say={};S.tab.forEach(i=>say[f.dil[i]]=(say[f.dil[i]]||0)+1);const L=[];Object.keys(say).map(Number).sort((a,b)=>a-b).forEach(d=>{if(L.length)L.push("ile");L.push([say[d],d])});return L.concat(["=",[f.pay,f.payda]])}};
function dkTur(pay,payda,dil,o){return Object.assign({pay,payda,cev8:8*pay/payda,dil,a:"kesir-"+pay+"-"+payda+"-"+dil.join("."),celebMs:2800},o)}
OYUN.dkesir={sinif:4,uret(r){
    return[dkTur(1,2,[4,4,4,4],{t:"Yarım ve çeyrek",q:"Yengecin kutusunda yazan kadar kurabiye var. Kaplumbağaya çeyrek dilimlerle aynı kadar ver.",hint:"Bir yarımın içine kaç çeyrek dilim sığar?",ansTxt:"2/4 = 1/2, paylar eşit"}),
      dkTur(3,4,[8,8,8,8,8,8,8,8],{t:"Çeyrek ve sekizde bir",q:"Yengeç bir çeyrek daha aldı. Tepside sekizde birlik dilimler var, payları eşitle.",hint:"Bir çeyrek, iki tane sekizde bir eder.",ansTxt:"6/8 = 3/4, paylar eşit"}),
      dkTur(3,4,karis(r,[2,8,8,8]),{t:"Denk kesir kurma",q:"Yengecin payı aynı, tepsi değişti. Bu dilimlerden doğru olanlarla aynı miktarı kur.",hint:"Önce yarımı koy. Üç çeyreğe ne kadar kaldı?",ansTxt:"1/2 ile 2/8, birlikte 3/4 kadar"}),
      dkTur(7,8,karis(r,[2,4,4,8,8]),{t:"Denk kesir kurma",q:"Yengeç son bir dilim daha aldı. Kutudaki kesri başka dilimlerle kur, terazi dengelensin.",hint:"Yarım, dört tane sekizde bir eder. Yediye tamamla.",ansTxt:"1/2, 1/4 ve 1/8 birlikte 7/8 kadar"}),
      dkTur(1,2,[4,8,8,8],{t:"Denk kesir kurma",q:"Kaplumbağaya yengecin payı kadar kurabiye ver.",hint:"Bir çeyrek, iki tane sekizde bir eder."})]},
  spec:F=>Object.assign({},DK,{bg:denizBg})};
gorev("dkesir","Kaplumbağaya yengecin payı kadar kurabiye ver");

// =====================================================================================
// 3) MERCAN BAHÇESİ (dalan, 17 Ocak): çevre ve alan.
//    Eskisi: çivili tahtaya lastik; çevre sayacı canlıydı, 8 yazana kadar çekmek yetiyordu; dört turda aynı cümle.
//    Yeni: elde belli sayıda ip parçası ve mercan var (ikisi de sahnede sayılır). Çocuk kumdaki karelerde dikdörtgen bahçe çizer;
//    Tamam'da ip parçaları kenarlara, mercanlar karelere tek tek yerleşir. İp yetmezse açıklık kalır ve yengeç girer, artarsa
//    kenarda kalır; mercan sığmazsa dışarıda kalır (hata sahnede). Sayaç yok, yalnız kenar uzunlukları yazar.
//    Turlar bağlı: aynı ip, bir mercan fazla → ikisi de artar → mercan aynı, ip uzun (ince uzun bahçe).
// =====================================================================================
const DA={W:380,H:372,X0:12,Y0:24,C:44,NX:6,NY:6,
  hucre(p,kis){let c=Math.floor((p.x-this.X0)/this.C),r2=Math.floor((p.y-this.Y0)/this.C);if(kis){c=clamp(c,0,this.NX-1);r2=clamp(r2,0,this.NY-1)}return c<0||r2<0||c>=this.NX||r2>=this.NY?null:{c,r2}},
  dik(S){if(!S.k0)return null;const c0=Math.min(S.k0.c,S.k1.c),c1=Math.max(S.k0.c,S.k1.c),r0=Math.min(S.k0.r2,S.k1.r2),r1=Math.max(S.k0.r2,S.k1.r2);return{c0,c1,r0,r1,w:c1-c0+1,h:r1-r0+1}},
  kenar(d){const L=[],X=this.X0,Y=this.Y0,C=this.C;for(let i=0;i<d.w;i++)L.push([X+(d.c0+i)*C,Y+d.r0*C,1,0]);for(let i=0;i<d.h;i++)L.push([X+(d.c1+1)*C,Y+(d.r0+i)*C,0,1]);for(let i=0;i<d.w;i++)L.push([X+(d.c1+1-i)*C,Y+(d.r1+1)*C,-1,0]);for(let i=0;i<d.h;i++)L.push([X+d.c0*C,Y+(d.r1+1-i)*C,0,-1]);return L},
  ipYer(i){return{x:296+(i%2)*38,y:58+Math.floor(i/2)*11.5}},
  mrYer(i){return{x:307+(i%3)*26,y:190+Math.floor(i/3)*25}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.k0=S.k1=null;S.cek=false;S.ilk=null;S.kur=null;S.okT=null;S.kb=[];S.yx=40;S.yy=296;
    A.btn("↩ Sil",()=>{if(S.locked||(S.kur&&!S.kur.bitti))return;S.k0=S.k1=S.ilk=null;S.kur=null;S.msg=null});
    A.btn("Tamam",()=>{if(S.locked||(S.kur&&!S.kur.bitti))return;const d=this.dik(S);if(!d||(d.w===1&&d.h===1)){soyle(S,"Önce karelerin üstünde bir mercanlık çiz.");return}
      S.ilk=null;S.msg=null;S.kur={t0:S.t,d,e:2*(d.w+d.h),k:d.w*d.h,bitti:false};S.kur.t1=Math.min(f.ip,S.kur.e)*3+16;S.kur.t2=S.kur.t1+Math.min(f.mr,S.kur.k)*3+18},"")},
  down(p,S){if(S.locked||(S.kur&&!S.kur.bitti))return;const h=this.hucre(p);if(!h)return;const d=this.dik(S);S.kur=null;S.msg=null;
    if(S.ilk){S.k0=S.ilk;S.k1=h;S.ilk=null}
    else if(d&&(d.w>1||d.h>1)&&(h.c===d.c0||h.c===d.c1)&&(h.r2===d.r0||h.r2===d.r1)){S.k0={c:h.c===d.c0?d.c1:d.c0,r2:h.r2===d.r0?d.r1:d.r0};S.k1=h} // köşeden tut: karşı köşe sabit
    else{S.k0=S.k1=h}
    S.cek=true;S.oyn=false;ses("pop")},
  move(p,S){if(!S.cek)return;const h=this.hucre(p,true);if(h.c!==S.k1.c||h.r2!==S.k1.r2){S.k1=h;S.oyn=true;ses("pop")}},
  up(p,S){if(!S.cek)return;S.cek=false;const d=this.dik(S);S.ilk=d&&d.w===1&&d.h===1?S.k0:null},
  ipCiz(x,x0,y0,x1,y1){x.save();x.lineCap="round";x.strokeStyle="rgba(0,0,0,.28)";x.lineWidth=8;x.beginPath();x.moveTo(x0+1,y0+2);x.lineTo(x1+1,y1+2);x.stroke();x.strokeStyle="#ff7a1a";x.lineWidth=7;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.lineCap="butt";x.strokeStyle="#fff";x.lineWidth=7;const dx=x1-x0,dy=y1-y0;[[.18,.34],[.62,.78]].forEach(q=>{x.beginPath();x.moveTo(x0+dx*q[0],y0+dy*q[0]);x.lineTo(x0+dx*q[1],y0+dy*q[1]);x.stroke()});x.restore()},
  draw(x,S,A){if(gosteriBitti(S,S.kur)){S.kur=null;S.msg=null}const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,X=this.X0,Y=this.Y0,C=this.C,a=azHareket()?.3:1,d=this.dik(S),kr=S.kur,el=kr?S.t-kr.t0:0;
    if(kr&&!kr.bitti&&el>kr.t2+12){kr.bitti=true;const ip=kr.e-f.ip,mr=kr.k-f.mr;
      if(!ip&&!mr){S.okT=S.t;for(let i=0;i<4;i++)kabarcik(S,X+(d.c0+(i+.5)*d.w/4)*C,Y+d.r0*C,3);A.done()}
      else{const mz=mr<0?"Dışarıda mercan kaldı.":mr>0?"Boş kare kaldı.":"";
        soyle(S,ip>0?(mr?"İp yetmedi, yengeç girdi. "+mz:"Mercanlar sığdı ama ip yetmedi: yengeç girdi!"):ip<0?(mr?"İp arttı. "+mz:"Mercanlar sığdı ama ip arttı."):"İp tam yetti. "+mz);A.fail()}}
    // deniz dibi (üstten bakış) ve bahçe kareleri
    kum(x,W,10,H-10-40);isikCiz(x,W,16,H-54,S.t);x.save();x.fillStyle="rgba(120,80,30,.22)";x.beginPath();x.roundRect(X-6+1,Y-6+3,this.NX*C+12,this.NY*C+12,12);x.fill();x.fillStyle="#fbf0cf";x.beginPath();x.roundRect(X-6,Y-6,this.NX*C+12,this.NY*C+12,12);x.fill();x.strokeStyle="#c79a55";x.lineWidth=2;x.stroke();
    for(let r2=0;r2<this.NY;r2++)for(let c=0;c<this.NX;c++){x.fillStyle=(r2+c)%2?"#f8ecc9":"#efdcab";x.fillRect(X+c*C,Y+r2*C,C,C)}
    x.strokeStyle="rgba(160,115,60,.45)";x.lineWidth=1;for(let c=0;c<=this.NX;c++){x.beginPath();x.moveTo(X+c*C,Y);x.lineTo(X+c*C,Y+this.NY*C);x.stroke()}for(let r2=0;r2<=this.NY;r2++){x.beginPath();x.moveTo(X,Y+r2*C);x.lineTo(X+this.NX*C,Y+r2*C);x.stroke()}x.restore();
    if(!d&&!kr){const u=(S.t%150)/150,cx=X+C*(1.5+3*yum(u*1.6)),cy=Y+C*(1.5+2*yum(u*1.6));x.save();x.globalAlpha=u<.8?.75:(1-u)*3.6;x.fillStyle="rgba(124,92,255,.22)";x.fillRect(X+C,Y+C,cx-X-C,cy-Y-C);x.setLineDash([7,6]);x.strokeStyle="#7c5cff";x.lineWidth=2.5;x.strokeRect(X+C,Y+C,cx-X-C,cy-Y-C);x.restore();spr(x,"e_1f446",cx+8,cy+16,30)}
    // çizilen bahçe: kenarları kesikli, kenar uzunlukları yazılı
    if(d){const bx=X+d.c0*C,by=Y+d.r0*C,bw=d.w*C,bh=d.h*C;x.save();x.fillStyle=ok?"rgba(61,187,138,.3)":"rgba(80,170,220,.3)";x.fillRect(bx,by,bw,bh);
      if(!kr){x.setLineDash([7,6]);x.strokeStyle="#2b6ea5";x.lineWidth=3;x.strokeRect(bx,by,bw,bh)}x.restore();
      }
    // malzeme: ip parçaları ve mercanlar
    if(!ok){x.save();[[24,132],[162,146]].forEach(q=>{x.fillStyle="rgba(120,80,30,.2)";x.beginPath();x.roundRect(288,q[0]+3,88,q[1],12);x.fill();x.fillStyle="rgba(255,255,255,.93)";x.beginPath();x.roundRect(288,q[0],88,q[1],12);x.fill();x.strokeStyle="#c79a55";x.lineWidth=1.6;x.stroke()});x.restore();
      yaz(x,f.ip+" ip",332,40,16,"#a34a00","900");yaz(x,f.mr+" mercan",332,178,14,"#a34a00","900")}
    const K=kr?this.kenar(kr.d):[];
    for(let i=0;i<f.ip;i++){const s=this.ipYer(i),u=kr&&i<K.length?yum((el-i*3)/14):0;if(u<=0){this.ipCiz(x,s.x+2,s.y,s.x+33,s.y);if(kr&&kr.bitti&&!ok&&i>=K.length)yanki(x,S,()=>{x.strokeStyle="#ff3d00";x.lineWidth=2;x.beginPath();x.roundRect(s.x-3,s.y-6,41,12,5);x.stroke()});continue}
      const k=K[i];this.ipCiz(x,ara(s.x+2,k[0]+k[2]*3,u),ara(s.y,k[1]+k[3]*3,u),ara(s.x+33,k[0]+k[2]*(C-3),u),ara(s.y,k[1]+k[3]*(C-3),u))}
    if(kr&&kr.bitti&&K.length>f.ip)yanki(x,S,()=>{x.strokeStyle="#e0002b";x.lineWidth=4;x.setLineDash([4,7]);for(let i=f.ip;i<K.length;i++){const k=K[i];x.beginPath();x.moveTo(k[0],k[1]);x.lineTo(k[0]+k[2]*C,k[1]+k[3]*C);x.stroke()}x.setLineDash([])});
    for(let i=0;i<f.mr;i++){const s=this.mrYer(i),yr=kr&&i<kr.k?yum((el-kr.t1-i*3)/16):0;if(yr<=0){spr(x,"hr_coral",s.x,s.y+8,24,{rot:Math.sin(S.t/30+i)*.03*a});if(kr&&kr.bitti&&!ok&&i>=kr.k)yanki(x,S,()=>{x.strokeStyle="#ff3d00";x.lineWidth=2.4;x.beginPath();x.arc(s.x,s.y+8,13,0,PI2);x.stroke()});continue}
      const gx=X+(kr.d.c0+i%kr.d.w+.5)*C,gy=Y+(kr.d.r0+Math.floor(i/kr.d.w)+.5)*C,zp=ok?-Math.abs(Math.sin((S.t-S.okT)/8+i*.7))*4*a:0;spr(x,"hr_coral",ara(s.x,gx,yr),ara(s.y+8,gy,yr)-Math.sin(yr*Math.PI)*16+zp,ara(24,34,yr))}
    if(kr&&kr.bitti&&!ok&&kr.k>f.mr)yanki(x,S,()=>{for(let i=f.mr;i<kr.k;i++){const gx=X+(kr.d.c0+i%kr.d.w+.5)*C,gy=Y+(kr.d.r0+Math.floor(i/kr.d.w)+.5)*C;yaz(x,"?",gx,gy+1,22,"#ff3d00","900")}});
    // kenar uzunlukları ipin ve mercanların üstünde yazar
    if(d&&!ok){const bx=X+d.c0*C,by=Y+d.r0*C,bw=d.w*C;hap(x,String(d.w),bx+bw/2,Math.max(by-12,14.5),14,"#2b6ea5","#fff");hap(x,String(d.h),bx>X+10?bx-13:Math.min(bx+bw+14,285),by+d.h*C/2,14,"#2b6ea5","#fff")}
    // yengeç: bahçenin çevresinde dolaşır; açıklık bulursa girer
    let hx=X+130+Math.sin(S.t/70)*118*a,hy=302;if(kr&&kr.bitti&&!ok&&K.length>f.ip){const k=K[f.ip],mx=k[0]+k[2]*C/2,my=k[1]+k[3]*C/2;hx=mx-k[3]*C*.55;hy=my+k[2]*C*.55}
    if(ok){hx=332;hy=214}
    const v=kr&&kr.bitti&&!ok?.07:.09;S.yx+=(hx-S.yx)*v;S.yy+=(hy-S.yy)*v;spr(x,"hr_crab",S.yx,S.yy+Math.sin(S.t/5)*1.2*a,36);
    if(ok){const gx=X+(d.c0+d.w/2)*C,gy=Y+d.r0*C;["mavi","sari","mor"].forEach((c,i)=>{const u=yum((S.t-S.okT-i*8)/40),q=(S.t-S.okT)/42+i*2.1;spr(x,"hr_fish",ara(W+30,gx+Math.cos(q)*d.w*C*.42,u),ara(20+i*30,gy+d.h*C/2+Math.sin(q)*d.h*C*.34,u),26,{renk:c,flip:u>=1&&Math.sin(q)<0})})}
    if(ok)hap(x,"çevre "+[d.w,d.h,d.w,d.h].join(" + ")+" = "+f.ip+",  alan "+d.w+" × "+d.h+" = "+f.mr,W/2,303,14,"#1f7a55","#fff");
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"İp tam yetti, her mercan yerinde!",kr&&!kr.bitti?(el<kr.t1?"İpi kenarlara diziyorum…":"Mercanları karelere dikiyorum…"):d?(d.w===1&&d.h===1?"Şimdi parmağını kaydır ya da karşı köşeye dokun.":"İp yeter mi, mercanlar sığar mı?"):"Parmağını karelerde kaydır, mercanlığı çiz."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
OYUN.dalan={sinif:4,uret(r){const T=(ip,mr,o)=>{let en=0,boy=0;for(let h=1;h*h<=mr;h++)if(mr%h===0&&2*(h+mr/h)===ip){boy=h;en=mr/h}return Object.assign({ip,mr,en,boy,t:"Çevre ve alan",a:"bahce-"+ip+"-"+mr,ansTxt:"Çevre "+ip+", alan "+en+" × "+boy+" = "+mr,celebMs:2900},o)};
    const L=r()<.5?[[12,8],[12,9],[14,12],[16,12]]:[[10,4],[10,6],[14,12],[16,12]];
    return[T(L[0][0],L[0][1],{q:"Dikdörtgen bir mercanlık çiz: ipin hepsi kenarlara, mercanların hepsi karelere birer birer yerleşsin.",hint:"Çevre, dört kenarın toplamı kadar ip ister."}),
      T(L[1][0],L[1][1],{q:(L[1][1]-L[0][1]===1?"Bir":"İki")+" mercan daha geldi ama ip aynı kaldı. Mercanlığın şeklini değiştir, hepsi sığsın.",hint:"Aynı iple kısa kenarı uzat, uzun kenarı kısalt."}),
      T(L[2][0],L[2][1],{q:"Yeni ip parçaları ve mercanlar geldi. Hiçbiri artmasın, mercanlıkta boş kare de kalmasın.",hint:"Hangi iki kenarın çarpımı "+L[2][1]+" eder? Sonra çevresine bak."}),
      T(L[3][0],L[3][1],{q:"Mercan sayısı aynı, ip iki parça uzadı. İpin hepsini kullanan yeni mercanlığı çiz.",hint:"Mercanlık incelip uzadıkça aynı kareler daha çok ip ister."}),
      T(14,10,{q:"İpin ve mercanların hepsini kullanan mercanlığı çiz.",hint:"Çevre, dört kenarın toplamıdır."})]},
  spec:F=>Object.assign({},DA,{bg:denizBg})};
gorev("dalan","İpi ve mercanları tam kullanan mercanlığı çiz","🦀");

// =====================================================================================
// 4) HAZİNE HARİTASI (hazinek, 19 Ocak): ritmik sayma ve katlar.
//    Eskisi: suda asılı sayı baloncuklarını yıldız çizecek sırayla birleştir; sıradaki sayı yeşil halkayla gösteriliyordu, harita yoktu.
//    Yeni: gerçek bir hazine haritası. Çocuk parmağını adadan adaya kaydırıp geminin rotasını çizer; her adada sayı kuraldaki kadar
//    artmalı ya da azalmalı. Tamam'da gemi rotayı yelkenle izler: yanlış adada kayaya çarpar, rota son doğru adaya kadar kalır.
//    Turlar bağlı: gemi bir önceki hazinenin adasından sürer; üçüncü tur geri sayarak limana dönüş, dördüncü tur büyük harita.
// =====================================================================================
const HM={W:380,H:372,X0:15,Y0:13,CW:70,CH:62.5,
  mer(i){return{x:this.X0+(i%5+.5)*this.CW,y:this.Y0+(Math.floor(i/5)+.5)*this.CH+10}},
  hucre(p,sik){const c=Math.floor((p.x-this.X0)/this.CW),r2=Math.floor((p.y-this.Y0)/this.CH);if(c<0||r2<0||c>4||r2>3)return-1;const i=r2*5+c;if(sik){const m=this.mer(i);if(Math.abs(p.x-m.x)>this.CW*.4||Math.abs(p.y-m.y+8)>this.CH*.42)return-1}return i},
  komsu(i,j){return Math.abs(i%5-j%5)+Math.abs(Math.floor(i/5)-Math.floor(j/5))===1},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.yol=[f.yol[0]];S.cek=false;S.git=null;S.kotu=[];S.okT=null;S.kb=[];S.zem=S.zem2=null;
    A.btn("↩ Baştan",()=>{if(S.locked||(S.git&&!S.git.bitti))return;S.yol=[f.yol[0]];S.git=null;S.msg=null});
    A.btn("Tamam",()=>{if(S.locked||(S.git&&!S.git.bitti))return;const son=S.yol[S.yol.length-1];if(S.yol.length<2){soyle(S,"Önce gemiden başlayıp rotayı çiz.");return}if(son!==f.yol[f.yol.length-1]){soyle(S,"Rota "+(f.liman?"limana":"hazineye")+" varmadı. Kırmızı işarete kadar çiz.");return}
      S.msg=null;S.kotu=[];let h=-1;for(let k=1;k<S.yol.length;k++)if(f.say[S.yol[k]]!==f.bas+f.adim*k){h=k;break}S.git={t0:S.t,h,son:h<0?S.yol.length-1:h,yol:S.yol.slice(),bitti:false}},"")},
  ekle(i,S){const f=S.f,Y=S.yol,son=Y[Y.length-1],hd=f.yol[f.yol.length-1];if(i<0||i===son)return;if(Y.length>1&&i===Y[Y.length-2]){Y.pop();ses("pop");return}if(Y.includes(i)||son===hd||!this.komsu(i,son))return;Y.push(i);S.msg=null;ses("pop")},
  down(p,S){if(S.locked||(S.git&&!S.git.bitti))return;const i=this.hucre(p);if(i<0)return;S.git=null;S.cek=true;const k=S.yol.indexOf(i);if(k>=0){if(k<S.yol.length-1){S.yol.length=k+1;S.msg=null;ses("pop")}return}
    if(!this.komsu(i,S.yol[S.yol.length-1])){soyle(S,"Rota yan yana adalardan geçer. Son adadan sürdür.");S.cek=false;return}this.ekle(i,S)},
  move(p,S){if(S.cek)this.ekle(this.hucre(p,true),S)},up(p,S){S.cek=false},
  ada(x,m,i,renk,palmsiz){const w=30,h=15;x.save();x.fillStyle="rgba(255,255,255,.55)";x.beginPath();x.ellipse(m.x,m.y+3,w+3.5,h+3,0,0,PI2);x.fill();const g=x.createLinearGradient(0,m.y-h,0,m.y+h);g.addColorStop(0,renk||"#ffeab0");g.addColorStop(1,renk?renk:"#ecc673");x.fillStyle=g;x.beginPath();x.ellipse(m.x,m.y+2,w,h,(i%3-1)*.05,0,PI2);x.fill();x.strokeStyle="#b98a3e";x.lineWidth=1.4;x.stroke();x.restore();
    if(!palmsiz)spr(x,"hr_palm_tree",m.x+(i%2?-24:24),m.y-17,24,{flip:i%2===1})},
  // geminin adadaki yeri: palmiyenin karşı yanında, sayının üstünde
  gemiYer(f,i){const m=this.mer(i);return{x:m.x+(i===f.yol[0]&&f.limanBas||i===f.yol[f.yol.length-1]?-21:i%2?21:-21),y:m.y-24}},
  draw(x,S,A){if(gosteriBitti(S,S.git)){S.git=null;S.kotu=[];S.msg=null}const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,g=S.git,a=azHareket()?.3:1,hd=f.yol[f.yol.length-1],LEG=17;
    let poz=g?Math.min(g.son,(S.t-g.t0)/LEG):0;
    if(g&&!g.bitti&&(S.t-g.t0)/LEG>g.son+(g.h<0?.4:1.1)){g.bitti=true;if(g.h<0){S.okT=S.t;const m=this.mer(hd);kabarcik(S,m.x,m.y-10,8);A.done()}
      else{const on=f.say[g.yol[g.h-1]],bu=f.say[g.yol[g.h]];if(!S.kotu.includes(g.yol[g.h]))S.kotu.push(g.yol[g.h]);soyle(S,"Kayaya çarptı! "+ek(on,"in")+" "+(f.adim>0?Math.abs(f.adim)+" fazlası ":Math.abs(f.adim)+" eksiği ")+bu+" değil.");A.fail()}}
    // harita kâğıdı ve adalar tur başında bir kez çizilir, dalgalar arada kıpırdar
    zeminOnb(S,"zem",x,W,H,y=>{y.save();y.fillStyle="rgba(0,0,0,.25)";y.beginPath();y.roundRect(8,10,W-14,264,10);y.fill();const pg=y.createLinearGradient(0,6,W,270);pg.addColorStop(0,"#f8ebc4");pg.addColorStop(.5,"#f3dfaa");pg.addColorStop(1,"#e8cc8a");y.fillStyle=pg;y.beginPath();y.roundRect(6,6,W-12,264,10);y.fill();y.strokeStyle="#a9793a";y.lineWidth=3;y.stroke();y.fillStyle="#a5dcee";y.beginPath();y.roundRect(14,14,W-28,248,8);y.fill();y.restore()});
    x.save();x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=1.8;x.lineCap="round";for(let k=0;k<22;k++){const px=22+(k*83)%318,py=20+(k*59)%236;x.beginPath();for(let u=0;u<=20;u+=2){const yy=py+Math.sin(u/3.2+S.t/22*a+k)*1.8;u?x.lineTo(px+u,yy):x.moveTo(px+u,yy)}x.stroke()}x.restore();
    const adalar=y=>{for(let i=0;i<20;i++)this.ada(y,this.mer(i),i,null,i===hd||f.limanBas&&i===f.yol[0])};if(IM("hr_palm_tree"))zeminOnb(S,"zem2",x,W,H,adalar);else adalar(x);
    const Y=g&&!g.bitti?g.yol:S.yol;
    for(let i=0;i<20;i++){const k=Y.indexOf(i),gec=g&&k>=0&&k<=poz&&(g.h<0||k<g.h),rk=gec||ok&&k>=0?"#a9e2b8":S.kotu.includes(i)?"#ffb27a":k>=0?"#fff3cf":null;if(rk)this.ada(x,this.mer(i),i,rk,i===hd||f.limanBas&&i===f.yol[0])}
    // rota çizgisi: adaların üstünde, sayıların altında
    x.save();x.lineJoin="round";x.lineCap="round";x.strokeStyle="rgba(120,20,10,.25)";x.lineWidth=9;x.beginPath();Y.forEach((i,k)=>{const m=this.mer(i);k?x.lineTo(m.x,m.y+1):x.moveTo(m.x,m.y+1)});x.stroke();x.strokeStyle=ok?"#1f9d6b":"#d6402b";x.lineWidth=5;x.setLineDash([9,8]);x.stroke();x.restore();
    // sayılar
    for(let i=0;i<20;i++){const m=this.mer(i),k=Y.indexOf(i),gec=g&&k>=0&&k<=poz&&(g.h<0||k<g.h),kt=S.kotu.includes(i),yeni=Y.length>1&&k===Y.length-1&&!g;
      if(yeni){x.save();x.strokeStyle="#d6402b";x.lineWidth=2.6;x.setLineDash([5,4]);x.beginPath();x.ellipse(m.x,m.y+2,34,19,0,0,PI2);x.stroke();x.restore()}
      yazK(x,f.say[i],m.x,m.y+3,17,kt?"#b03a00":gec?"#11633f":"#4a2c08","#fff8e2",4.5);
      if(i===hd&&!f.liman&&!ok){x.save();x.strokeStyle="#d6402b";x.lineWidth=4.5;x.lineCap="round";x.beginPath();x.moveTo(m.x-31,m.y-24);x.lineTo(m.x-15,m.y-10);x.moveTo(m.x-15,m.y-24);x.lineTo(m.x-31,m.y-10);x.stroke();x.restore()}
      if(kt)spr(x,"e_1faa8",m.x+(i%2?22:-22),m.y-17,24)}
    // liman (iskele bayrağı) ya da hazine sandığı
    {const m=this.mer(hd),l=f.liman?hd:f.limanBas?f.yol[0]:-1;if(l>=0){const q=this.mer(l);spr(x,"e_2693",q.x+21,q.y-17,24)}if(!f.liman){if(ok){sandik(x,m.x+9,m.y-8,34,true,S.t);yazK(x,f.say[hd],m.x,m.y+4,17,"#11633f","#fff8e2",4.5)}else sandik(x,m.x+12,m.y-7,24,false,S.t)}}
    // gemi: rotadaki yerinde, gittiği yöne bakar
    {const yl=g?g.yol:S.yol,k0=Math.floor(poz),u=poz-k0,a0=this.gemiYer(f,yl[Math.min(k0,yl.length-1)]),b0=this.gemiYer(f,yl[Math.min(k0+1,yl.length-1)]);let gx=ara(a0.x,b0.x,yum(u)),gy=ara(a0.y,b0.y,yum(u));if(g&&g.bitti&&g.h>0){const m=this.gemiYer(f,g.yol[g.h-1]);gx=m.x;gy=m.y}if(!g){const m=this.gemiYer(f,f.yol[0]);gx=m.x;gy=m.y}
      if(b0.x<a0.x)S.yon=-1;else if(b0.x>a0.x)S.yon=1;const carp=g&&g.h>0&&poz>=g.son&&!g.bitti;spr(x,"hr_sailboat",gx+(carp?Math.sin(S.t/2)*3:0),gy+Math.sin(S.t/16)*2*a,30,{flip:S.yon===-1,rot:(carp?.22:.05*a)*Math.sin(S.t/(carp?3:21))});if(carp)spr(x,"e_1f30a",gx+16,gy+8,22)}
    // kural etiketi, sonunda sayılan dizi
    if(ok)hap(x,f.ansTxt,W/2,293,16,"#1f7a55","#fff");
    else{ // ambar: her ada için eşit bir altın payı; gemi doğru adaya varınca dolar, geri sayarken boşalır
      const n=f.yol.length-1,ar=300/n,u=Math.abs(f.adim),git=g?Math.floor(Math.min(poz,g.h<0?g.son:g.h-1)):0;x.save();x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.roundRect(8,277,W-14,36,10);x.fill();x.fillStyle="#fff7e0";x.beginPath();x.roundRect(6,274,W-12,36,10);x.fill();x.strokeStyle="#a9793a";x.lineWidth=2;x.stroke();x.restore();spr(x,"hr_sailboat",32,291,28,{rot:Math.sin(S.t/19)*.08*a});
      for(let k=0;k<n;k++){const cx=64+ar*(k+.5),var_=f.adim>0?k<git:k<n-git,al=var_?1:.2,sal=var_?Math.sin(S.t/14+k)*1.2*a:0;if(u===10)spr(x,"hr_coin",cx,292+sal,22,{al});else if(u===100){for(let q=0,j=0;j<4;j++)for(let i=0;i<4-j;i++,q++)spr(x,"hr_coin",cx+(i-(3-j)/2)*7.6,302-j*6.4+sal,9.5,{al})}else{x.save();x.globalAlpha*=al;sandik(x,cx,304+sal,26,var_,S.t);x.restore()}}}
    kabarcikCiz(x,S);
    const n=S.yol.length-1,vardi=S.yol[n]===hd;
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,f.liman?"Gemi limana sağ salim döndü!":"Hazineyi bulduk!",g&&!g.bitti?"Yelkenler fora, rotayı izliyoruz…":n<1?"Parmağını gemiden adadan adaya kaydır.":vardi?"Rota çizildi. Gemi bu yoldan gidecek.":"Sıradaki ada hangisi? "+(f.adim>0?"Altın arttıkça sayı büyür.":"Altın azaldıkça sayı küçülür.")),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
// harita üreteci: n adımlık, kendini kesmeyen rota; öbür adalarda dizide olmayan yakın sayılar
function hmYol(r,bas,n,son){for(let d=0;d<4000;d++){const Y=[bas];let i=bas;while(Y.length<=n){const K=karis(r,[i-5,i+5,i%5?i-1:-1,i%5<4?i+1:-1]).filter(j=>j>=0&&j<20&&!Y.includes(j));if(!K.length)break;i=K[0];Y.push(i)}
    if(Y.length!==n+1)continue;const e=Y[n],uz=Math.abs(e%5-bas%5)+Math.abs(Math.floor(e/5)-Math.floor(bas/5));if(uz<2||(son!=null&&e!==son))continue;return Y}throw new Error("rota yok")}
function hmTur(r,yer,bas,adim,n,o){const yol=hmYol(r,yer,n),dizi=yol.map((_,k)=>bas+adim*k),say=Array(20).fill(null);yol.forEach((i,k)=>say[i]=dizi[k]);const u=Math.abs(adim),kul=new Set(dizi),sap=u===10?[1,-1,5,-5,9,-9,20,90]:u===100?[10,-10,50,-50,90,-90,110,-110]:[100,-100,10,-10,900,-900,1100];
  // sapma adaları: sıradaki doğru sayıya yakın, başka basamağı değişmiş sayılar
  for(const i of karis(r,[...Array(20).keys()].filter(j=>say[j]==null))){let v=null;const kom=[i-5,i+5,i%5?i-1:-1,i%5<4?i+1:-1].map(j=>yol.indexOf(j)).filter(k=>k>=0&&k<n);
    for(let d=0;d<300&&v==null;d++){const k=kom.length&&d<200?sec(r,kom)+1:ri(r,1,n),c=dizi[k]+sec(r,sap);if(c>0&&c<9999&&!kul.has(c))v=c}
    if(v==null)throw new Error("ada sayısı yok");kul.add(v);say[i]=v}
  return Object.assign({yol,say,bas,adim,a:"harita-"+bas+"-"+adim+"-"+yol.join("."),t:"Ritmik sayma",celebMs:2900},o)}
(Z.denet=Z.denet||{}).hazinek=f=>f.yol.some((i,k)=>f.say[i]!==f.bas+f.adim*k)?"dizi":new Set(f.say).size!==20?"aynı sayı":Math.max(...f.say)>9999||Math.min(...f.say)<1?"sınır":"";
// Adımlar programdaki gibi yüzer, onar ve biner (MAT.4.1.4: 10000 içinde onar, yüzer, biner). Sayı, gemideki altındır; her tur kaldığı sayıdan sürer.
OYUN.hazinek={sinif:4,uret(r){const n=8,s0=230+10*ri(r,0,5),s1=s0+100*n,s2=s1+10*n,s3=s2-100*n,s4=s3+1000*n;
    const t1=hmTur(r,15+ri(r,0,1),s0,100,n,{limanBas:1,q:"Gemide "+s0+" altın var, her adada 100 altın daha alıyor. Sayıları izle, hazineye var.",hint:"Yüzler basamağı her adımda bir artar. 900'lerden sonra 1000'ler gelir.",ansTxt:s0+", 100'er sayınca "+s1});
    const t2=hmTur(r,t1.yol[n],s1,10,n,{q:"Şimdi her adada yalnız 10 altın alıyor. Kaldığı "+s1+" sayısından sürdür, yeni hazineye var.",hint:"Onlar basamağı her adımda bir artar. 9 onluktan sonra yeni yüzlük gelir.",ansTxt:s1+", 10'ar sayınca "+s2});
    const t3=hmTur(r,t2.yol[n],s2,-100,n,{t:"Geriye ritmik sayma",liman:1,q:"Dönüş yolu: gemi her adada 100 altın bırakıyor. "+s2+" sayısından geri say, limana var.",hint:"Yüzler basamağı her adımda bir azalır. 1000'in altına inince 900'ler gelir.",ansTxt:s2+", 100'er geri sayınca "+s3});
    const t4=hmTur(r,t3.yol[n],s3,1000,n,{limanBas:1,q:"Son yolculuk: her adada 1000 altın alıyor. "+s3+" sayısından başla, büyük hazineyi bul.",hint:"Yalnız binler basamağı değişir, öbür basamaklar aynı kalır.",ansTxt:s3+", 1000'er sayınca "+s4});
    return[t1,t2,t3,t4,hmTur(r,15,300,100,n,{limanBas:1,q:"300 sayısından başla, her adada 100 artır, hazineyi bul.",hint:"Yüzler basamağına bak.",ansTxt:"1100"})]},
  spec:F=>Object.assign({},HM,{bg:denizBg})};
gorev("hazinek","Sayarak rotayı çiz, gemiyi hazineye götür");

// =====================================================================================
// 5) BÖLÜNEBİLME BOYAMA (dboya4, 21 Ocak): kalansız bölünme.
//    Eskisi: 1–100 tablosunda 10 ile 25 kutuya tek tek dokunma; sahne süs, yanlışta yalnız yazı.
//    Yeni: boyama kitabı sayfası. Her parçada bir sayı var; kurala uyan parça boyanır, uymayan beyaz kalır (sayıyla boyama).
//    Tamam'da sayfanın üstünden su geçer: yanlış boya akıp gider (kaç arttığı söylenir), boyasız kalan parça yanıp söner.
//    Resim tam boyanınca hayvan canlanır ve yüzer. Turlar: balık (5) → kaplumbağa (4) → balık iki boya (3 ve 5) →
//    kaplumbağa iki boya üst üste (3 ve 4; ikisine de bölünen yeşile döner). Önce canlanan, sıradaki sayfanın önünden yüzer.
// =====================================================================================
const BY_RENK={turuncu:"#ff8f33",yesil:"#4fc56e",sari:"#ffd83d",mavi:"#4fa9f7"};
const BY_AD={turuncu:"turuncu",yesil:"yeşil",sari:"sarı",mavi:"mavi"};
const BY_SEKIL=(()=>{const eg=(p0,c,p1,n)=>{const L=[];n=n||12;for(let i=0;i<=n;i++){const u=i/n,v=1-u;L.push([v*v*p0[0]+2*v*u*c[0]+u*u*p1[0],v*v*p0[1]+2*v*u*c[1]+u*u*p1[1]])}return L};
  // balık: gövde elipsi taranarak bantlara bölünür
  const cx=158,cy=124,rx=130,ry=74,v=y=>1-((y-cy)/ry)*((y-cy)/ry),eL=y=>cx-rx*Math.sqrt(Math.max(0,v(y))),eR=y=>cx+rx*Math.sqrt(Math.max(0,v(y))),kv=b=>y=>b-12*v(y);
  const tara=(y0,y1,fL,fR)=>{const sol=[],sag=[];for(let y=y0;y<=y1+.01;y+=2){const l=Math.max(fL(y),eL(y)),s=Math.min(fR(y),eR(y));if(s-l>.2){sol.push([l,y]);sag.push([s,y])}}return sol.concat(sag.reverse())};
  const T=cy-ry,D=cy+ry,ust=xx=>cy-ry*Math.sqrt(1-((xx-cx)/rx)*((xx-cx)/rx)),alt=xx=>2*cy-ust(xx),kenarU=(a,b)=>{const L=[];for(let i=0;i<=10;i++){const q=a+(b-a)*i/10;L.push([q,ust(q)])}return L},ay=p=>[p[0],2*cy-p[1]];
  const kU=eg([279,116],[312,86],[346,36]).concat(eg([346,36],[356,86],[326,123]),[[286,123]]);
  const balik=[{p:tara(T,D,eL,kv(92)),n:[62,152]},{p:tara(T,D,kv(92),kv(128)),n:[102,118]},{p:tara(T,cy,kv(128),kv(190)),n:[151,92]},{p:tara(cy,D,kv(128),kv(190)),n:[151,158]},{p:tara(T,D,kv(190),kv(224)),n:[196,126]},{p:tara(T,cy,kv(224),kv(262)),n:[232,96]},{p:tara(cy,D,kv(224),kv(262)),n:[232,154]},{p:tara(T,D,kv(262),eR),n:[265,123]},
    {p:kU,n:[332,84]},{p:kU.map(ay),n:[332,165]},{p:eg([86,62],[98,16],[152,12]).concat(kenarU(156,86)),n:[128,36]},{p:eg([152,12],[212,14],[240,68]).concat(kenarU(240,156)),n:[190,36]},{p:[[118,alt(118)]].concat(eg([118,alt(118)],[142,240],[206,230]),[[218,alt(218)]],kenarU(218,118).map(ay)),n:[168,213]}];
  // kaplumbağa: üstten görünüş, kabuk levhaları
  const kx=184,ky=124,RX=106,RY=84,hx=46,hy=39,ac=k=>Math.PI/3*k,al=(a,b,x0,y0,r1,r2)=>{const L=[],N=b-a>4?40:14;for(let i=0;i<=N;i++){const q=a+(b-a)*i/N;L.push([x0+Math.cos(q)*r1,y0+Math.sin(q)*r2])}return L},ay2=p=>[p[0],2*ky-p[1]];
  const on=eg([128,62],[104,-4],[52,12]).concat(eg([52,12],[66,54],[104,84])),ar=eg([256,58],[290,8],[330,28]).concat(eg([330,28],[318,70],[276,88]));
  const kap=[{p:al(0,PI2,54,ky,33,27),n:[64,125]},{p:on,n:[92,35]},{p:on.map(ay2),n:[92,214]},{p:ar,n:[302,48]},{p:ar.map(ay2),n:[302,201]},{p:al(0,PI2,kx,ky,hx,hy),n:[kx,ky+1]}];
  kap[5].p=[...Array(6)].map((_,k)=>[kx+Math.cos(ac(k))*hx,ky+Math.sin(ac(k))*hy]);
  for(let k=0;k<6;k++){const a=ac(k),b=ac(k+1),m=(a+b)/2;kap.push({p:[[kx+Math.cos(a)*hx,ky+Math.sin(a)*hy]].concat(al(a,b,kx,ky,RX,RY),[[kx+Math.cos(b)*hx,ky+Math.sin(b)*hy]]),n:[kx+Math.cos(m)*RX*.7,ky+Math.sin(m)*RY*.72+1]})}
  return{balik,kap}})();
const BY={W:380,H:372,OX:10,OY:10,
  icinde(P,px,py){let ic=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>py)!==(b[1]>py)&&px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1])+a[0])ic=!ic}return ic},
  kova(f){return f.kural.length===1?[{x:56,y:267,w:268,h:44}]:[{x:10,y:267,w:176,h:44},{x:194,y:267,w:176,h:44}]},
  renk(kural,m,bos){if(!m)return bos||"#ffffff";if(m===3)return BY_RENK.yesil;return BY_RENK[kural[m===1?0:1].c]},
  yol(x,P){x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath()},
  // hayvanı yerel koordinatta çizer: maske → renk; sayi varsa üstüne yazar
  ciz(x,sekil,kural,maske,o){o=o||{};const L=BY_SEKIL[sekil],bos=o.canli?(sekil==="kap"?"#fff0c2":"#ffffff"):"#ffffff";x.save();x.lineJoin="round";
    if(sekil==="kap"){x.fillStyle=this.renk(kural,maske[0],bos);x.beginPath();x.moveTo(286,112);x.lineTo(318,124);x.lineTo(286,136);x.closePath();x.fill();x.strokeStyle="#22314d";x.lineWidth=3;x.stroke()}
    L.forEach((b,i)=>{this.yol(x,b.p);x.fillStyle=this.renk(kural,maske[i],bos);x.fill();x.strokeStyle="#22314d";x.lineWidth=3;x.stroke()});
    const goz=(a,b,r2)=>{x.fillStyle="#fff";x.beginPath();x.arc(a,b,r2,0,PI2);x.fill();x.strokeStyle="#22314d";x.lineWidth=2.4;x.stroke();x.fillStyle="#22314d";x.beginPath();x.arc(a-r2*.25,b,r2*.52,0,PI2);x.fill()};
    if(sekil==="balik"){goz(66,104,11);x.strokeStyle="#22314d";x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(33,136);x.quadraticCurveTo(42,144,50,140);x.stroke()}else{goz(38,112,6.5);goz(38,136,6.5)}
    x.restore()},
  bul(f,p){const L=BY_SEKIL[f.sekil],px=p.x-this.OX,py=p.y-this.OY,sira=[...L.keys()];if(f.sekil==="kap")sira.reverse();for(const i of sira)if(this.icinde(L[i].p,px,py))return i;let en=-1,uz=22;for(const i of sira){const d=Math.hypot(L[i].n[0]-px,L[i].n[1]-py);if(d<uz){uz=d;en=i}}return en},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.m=f.sayi.map(()=>0);S.sec=0;S.su=null;S.eks=[];S.ak=[];S.okT=null;S.kb=[];S.bas=S.t;S.orn1=null;
    A.btn("↩ Temizle",()=>{if(S.locked||(S.su&&!S.su.bitti))return;S.m=f.sayi.map(()=>0);S.su=null;S.eks=[];S.ak=[]});
    A.btn("Tamam",()=>{if(S.locked||(S.su&&!S.su.bitti))return;if(!S.m.some(v=>v)){soyle(S,"Önce kurala uyan parçaları boya.");return}S.msg=null;S.eks=[];S.ak=[];S.orn=null;S.su={t0:S.t,bitti:false}},"")},
  down(p,S){const f=S.f;if(S.locked||(S.su&&!S.su.bitti))return;const K=this.kova(f);for(let i=0;i<K.length;i++)if(hit(p,K[i],2)){if(S.sec!==i){S.sec=i;ses("pop")}return}
    if(p.y>262)return;const i=this.bul(f,p);if(i<0)return;S.m[i]^=1<<S.sec;S.su=null;S.msg=null;S.eks=S.eks.filter(k=>k!==i);S.dok={i,t:S.t};ses("pop")},
  draw(x,S,A){if(gosteriBitti(S,S.su)){S.su=null;S.orn=null;S.eks=[];S.msg=null}const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.3:1,OX=this.OX,OY=this.OY,L=BY_SEKIL[f.sekil],su=S.su,el=su?S.t-su.t0:0;
    if(su&&!su.bitti&&el>66){su.bitti=true;const yan=[],eks=[];f.maske.forEach((m,i)=>{const fz=S.m[i]&~m,ek2=m&~S.m[i];if(fz)yan.push([i,fz]);if(ek2)eks.push([i,ek2])});
      if(!yan.length&&!eks.length){S.okT=S.t;for(let i=0;i<5;i++)kabarcik(S,70+i*60,150,3);A.done()}
      else{const kr=q=>f.kural[q===2?1:0].n;// her yanlışta yeni bir parça gösterilse hepsini boyayıp tek tek silerek geçilirdi: ilk örnek değişmez, 4. yanlıştan sonra yeni örnek gelir
        const HT=yan.concat(eks),ay=S.orn1&&HT.find(z=>z[0]===S.orn1.i),yeni=!S.orn1||game.tries>=3;
        if(!yeni&&!ay){S.orn=S.orn1;S.eks=[];soyle(S,"Uymayan başka parça var. Öteki sayıları da böl, dene.");A.fail();return this.draw(x,S,A)}
        const q=ay||(yan.length?yan:eks)[0],n=f.sayi[q[0]],b=kr(q[1]&1?1:2);S.orn=S.orn1={i:q[0],n,b};soyle(S,yan.includes(q)?"Boya tutmadı! "+ek(n,"i")+" "+ek(b,"er")+" dizdik, artan var.":"Resim tamamlanmadı! "+ek(n,"i")+" "+ek(b,"er")+" dizdik, artan yok.");
        // sayfa çocuğun boyadığı gibi kalır; yalnız bir örnek sayı gösterilir, kaç hata olduğu söylenmez
        S.eks=[q[0]];A.fail()}}
    // sayfa
    x.save();x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(9,8,W-14,254,12);x.fill();x.fillStyle="#fffdf6";x.beginPath();x.roundRect(6,5,W-12,254,12);x.fill();x.strokeStyle="#d7c7a4";x.lineWidth=2;x.stroke();x.fillStyle="#c9b48a";for(let i=0;i<9;i++){x.beginPath();x.arc(24+i*41.5,12,2.6,0,PI2);x.fill()}x.restore();
    if(!ok){x.save();x.translate(OX+Math.sin(S.t/38)*2.2*a,OY+Math.sin(S.t/27)*2.2*a);const vur=S.dok?Math.max(0,1-(S.t-S.dok.t)/14):0;this.ciz(x,f.sekil,f.kural,S.m);
      if(vur>0){this.yol(x,L[S.dok.i].p);x.fillStyle="rgba(255,255,255,"+.55*vur+")";x.fill()}
      S.eks.forEach(i=>yanki(x,S,()=>{this.yol(x,L[i].p);x.strokeStyle="#ff3d00";x.lineWidth=5;x.setLineDash([7,5]);x.stroke()}));
      L.forEach((b,i)=>yazK(x,f.sayi[i],b.n[0],b.n[1],f.sayi[i]>99?15:17,S.eks.includes(i)?"#c22600":"#22314d","rgba(255,255,255,.95)",4.5));
      // akan boya damlaları
      S.ak=S.ak.filter(d=>S.t-d.t<150);S.ak.forEach(d=>{const b=L[d.i],e=S.t-d.t,al=clamp(1.5-e/100,0,1),P=b.p,x0=Math.min.apply(null,P.map(q=>q[0])),x1=Math.max.apply(null,P.map(q=>q[0]));x.save();x.globalAlpha=al;x.strokeStyle=d.r;x.fillStyle=d.r;x.lineCap="round";for(let k=0;k<4;k++){const px=x0+(x1-x0)*(.22+k*.19),hz=1+((k*7+d.i)%4)*.35,uz=Math.min(70,e*hz);let py=b.n[1]+8;x.lineWidth=7-k%2*2;x.beginPath();x.moveTo(px,py);x.lineTo(px,py+uz);x.stroke();x.beginPath();x.arc(px,py+uz,5-k%2,0,PI2);x.fill()}x.restore()});x.restore();
      // su dalgası sayfanın üstünden geçer
      if(su&&!su.bitti){const y=5+254*clamp(el/54,0,1);x.save();x.beginPath();x.roundRect(6,5,W-12,254,12);x.clip();const g=x.createLinearGradient(0,y-70,0,y);g.addColorStop(0,"rgba(90,190,240,0)");g.addColorStop(1,"rgba(90,190,240,.65)");x.fillStyle=g;x.fillRect(6,y-70,W-12,70);x.strokeStyle="rgba(255,255,255,.95)";x.lineWidth=4;x.beginPath();for(let px=6;px<=W-6;px+=8){const yy=y+Math.sin(px/15+S.t/5)*4;px===6?x.moveTo(px,yy):x.lineTo(px,yy)}x.stroke();x.restore()}
      // bir önceki turda canlanan hayvan sayfanın önünden geçip gider
      const ge=S.t-S.bas;if(f.once.length&&ge<120&&!su){const o=f.once[f.once.length-1],u=ge/120;x.save();x.translate(ara(120,-170,u),OY+58+Math.sin(ge/9)*6*a);x.scale(.42,.42);this.ciz(x,o.sekil,o.kural,o.maske,{canli:1});x.restore()}}
    else{ // resim canlandı: sayfa denize döner, hayvan küçülüp yüzer (son turda bütün hayvanlar birlikte)
      const e=S.t-S.okT,su2=yum((e-10)/40);x.save();x.globalAlpha=su2;x.beginPath();x.roundRect(6,5,W-12,254,12);x.clip();const sg=x.createLinearGradient(0,5,0,259);sg.addColorStop(0,"#b8ecff");sg.addColorStop(1,"#4fb0de");x.fillStyle=sg;x.fillRect(6,5,W-12,254);x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=1.6;for(let k=0;k<12;k++){const by2=255-((e*1.1+k*31)%262);x.beginPath();x.arc(24+k*30+Math.sin(e/14+k)*5,by2,2.5+k%3*1.6,0,PI2);x.stroke()}x.restore();
      const H2=[{sekil:f.sekil,kural:f.kural,maske:f.maske}].concat(f.son?f.once.slice().reverse():[]);H2.forEach((o,i)=>{const s0=i?.36:f.son?.38:.56,u=i?yum((e-30-i*10)/40):yum((e-26)/44);if(i&&u<=0)return;const s=i?s0*u:ara(1,s0,u),ph=e/(48+i*7)+i*1.7,gx=f.son?[272,106,272,104][i]:190,gy=f.son?[70,72,190,188][i]:134,mx=gx+Math.sin(ph)*(f.son?24:92)*u*a,my=gy+Math.sin(e/21+i)*7*u,sag=u>=1&&Math.cos(ph)>0;
        x.save();x.translate(ara(190,mx,u),ara(OY+124,my,u));x.rotate(Math.sin(e/6+i)*.035*a);x.scale(sag?-s:s,s);x.translate(-180,-124);this.ciz(x,o.sekil,o.kural,o.maske,{canli:1});x.restore()})}
    // boya kutuları: kural burada yazar
    if(ok){hap(x,f.ozet,W/2,289,14,"#1f7a55","#fff")}
    else if(S.orn&&su&&su.bitti){const{n,b}=S.orn,q=Math.floor(n/b),top=q+(n%b?1:0),dx=Math.min(15,290/top),X0=64;x.save();x.fillStyle="#fffdf6";x.strokeStyle="#f08a24";x.lineWidth=2.5;x.beginPath();x.roundRect(8,264,W-16,50,12);x.fill();x.stroke();x.restore();yaz(x,n,36,290,20,"#22314d","900");const dy=Math.min(9,42/b),kac=clamp(Math.floor((S.t-su.yT||0)*.9),0,n);for(let i=0;i<kac;i++){const s=Math.floor(i/b),art=s>=q;x.fillStyle=art?"#ff6b00":s%2?"#2f80d8":"#1f5fa8";x.beginPath();x.arc(X0+s*dx+(art?4:0),290+(i%b-(b-1)/2)*dy,Math.min(3.6,dx*.38,dy*.42),0,PI2);x.fill()}}
    else this.kova(f).forEach((b,i)=>{const s2=S.sec===i,k=f.kural[i],tek=f.kural.length===1;x.save();x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,12);x.fill();x.fillStyle=s2?"#fffbe8":"#eef2f7";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,12);x.fill();x.strokeStyle=s2?"#7c5cff":"#b9c4d4";x.lineWidth=s2?3.4:2;x.stroke();
      const dx=b.x+25,dy=b.y+25;x.fillStyle=BY_RENK[k.c];x.beginPath();x.moveTo(dx,dy-19);x.bezierCurveTo(dx+5,dy-9,dx+13,dy-3,dx+13,dy+4);x.arc(dx,dy+4,13,0,Math.PI);x.bezierCurveTo(dx-13,dy-3,dx-5,dy-9,dx,dy-19);x.closePath();x.fill();x.strokeStyle="#22314d";x.lineWidth=2;x.stroke();x.restore();
      yaz(x,ek(k.n,"e")+(tek?" kalansız bölünür":" bölünür"),b.x+46,b.y+b.h/2+1,tek?18:17,"#22314d","900","left");if(s2)spr(x,"hr_paintbrush",b.x+b.w-18,b.y+14+Math.sin(S.t/13)*1.5*a,30)});
    kabarcikCiz(x,S);
    const cok=f.kural.length>1;
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,f.son?"Bütün resimler canlandı, yüzüyorlar!":(f.sekil==="balik"?"Balık":"Kaplumbağa")+" canlandı, yüzüyor!",su&&!su.bitti?"Su geçiyor, boyalar sınanıyor…":!S.m.some(v=>v)?(cok?"Boya kutusunu seç, sonra parçalara dokun.":"Kurala uyan parçaya dokun, boyansın."):"Boyalı parçaya yeniden dokunursan boya kalkar."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function byTur(r,sekil,kural,maske,lo2,hi2,once,o){const kul=new Set(),sayi=maske.map((m,i)=>{const dar=sekil==="balik"&&(i===1||i===4||i===7);for(let d=0;d<900;d++){const n=ri(r,lo2,dar?Math.min(hi2,99):hi2);if(kul.has(n)||!kural.every((k,j)=>(n%k.n===0)===!!(m>>j&1)))continue;if(!m&&d<200&&kural.some(k=>k.n===4)&&n%2)continue;kul.add(n);return n}throw new Error("sayı yok")});
  const uy=j=>sayi.filter((n,i)=>maske[i]>>j&1).sort((a,b)=>a-b);return Object.assign({sekil,kural,maske,sayi,once,a:"boya-"+kural.map(k=>k.n).join("-")+"-"+sayi.join("."),ozet:kural.length===1?uy(0).join("  "):sayi.filter((n,i)=>maske[i]===3).length?"ikisine de bölünen: "+sayi.filter((n,i)=>maske[i]===3).sort((a,b)=>a-b).join("  "):ek(kural[0].n,"e")+": "+uy(0).join(" ")+"   "+ek(kural[1].n,"e")+": "+uy(1).join(" "),celebMs:3400},o)}
OYUN.dboya4={sinif:4,uret(r){const K=(n,c)=>({n,c}),k1=[K(5,"turuncu")],k2=[K(4,"yesil")],k3=[K(3,"sari"),K(5,"mavi")],k4=[K(3,"sari"),K(4,"mavi")];
    const m1=[1,0,1,1,0,1,1,0,1,1,1,1,1],m2=[1,1,1,1,1,0,1,0,1,0,1,0],m3=[1,2,1,1,2,1,1,2,0,0,2,2,0],m4=[3,3,3,3,3,1,2,0,2,0,2,0],o=(s,k,m)=>({sekil:s,kural:k,maske:m}),t="Kalansız bölünme";
    return[byTur(r,"balik",k1,m1,12,99,[],{t,q:"Balık canlansın: 5'e kalansız bölünen parçaları turuncuya boya, ötekiler beyaz kalsın.",hint:"5'er ritmik say. Saydığın sayılar 5'e kalansız bölünür.",ansTxt:"5'e kalansız bölünenler boyandı"}),
      byTur(r,"kap",k2,m2,16,99,[o("balik",k1,m1)],{t,q:"Balık yüzdü, sıra kaplumbağada: 4'e kalansız bölünen parçaları yeşile boya.",hint:"4'er ritmik say ya da sayıyı 4'e böl: hiç artmamalı.",ansTxt:"4'e kalansız bölünenler boyandı"}),
      byTur(r,"balik",k3,m3,12,99,[o("balik",k1,m1),o("kap",k2,m2)],{t,q:"3'e kalansız bölünenler sarı, 5'e kalansız bölünenler mavi olsun. Ötekiler beyaz kalsın.",hint:"Önce sarıyı seç, 3'er say. Sonra maviyi seç, 5'er say.",ansTxt:"3'e bölünenler sarı, 5'e bölünenler mavi"}),
      byTur(r,"kap",k4,m4,12,99,[o("balik",k1,m1),o("kap",k2,m2),o("balik",k3,m3)],{t:"Ortak bölünme",son:1,q:"3'e kalansız bölünenlere sarı, 4'e kalansız bölünenlere mavi sür. İkisine de bölünen yeşil olacak.",hint:"Önce sarıyı bitir, sonra maviyi seç. İki boya aynı parçaya sürülebilir.",ansTxt:"Yeşiller hem 3'e hem 4'e bölünüyor"}),
      byTur(r,"balik",[K(6,"mavi")],m1,12,99,[],{t,q:"6'ya kalansız bölünen parçaları maviye boya.",hint:"6'şar ritmik say.",ansTxt:"6'ya kalansız bölünenler boyandı"})]},
  spec:F=>Object.assign({},BY,{bg:denizBg})};
Z.by=BY_SEKIL;
try{G.dboya4.name="Kalansız Bölünenler"}catch(e){}
gorev("dboya4","Kurala uyan parçaları boya, resim canlansın");

// =====================================================================================
// 6) DENİZ EŞİTLİĞİ (esit, 24 Ocak): iki ifadenin eşitliği, eşitliği sağlama.
//    Eskisi: terazi resmi ve dört şık (ya da = / ≠ düğmesi). 16 Ocak'taki kesir terazisiyle aynı sahneydi.
//    Yeni: oyuncak gemi kapısı (iki havuz, arada kapak). Gemi ancak iki havuzun suyu eşit olunca geçer. Havuzların üstünde birer işlem
//    yazar, su o işlemin değeri kadar yüksektir. Çocuk kova seçer: ilk iki turda sağ havuza döker, son iki turda soldan alıp
//    sağa taşır (biri azalırken öbürü artar). Tamam'da su dökülür; eşit değilse kapak açılmaz, iki suyun yüksekliği ve sayısı görünür.
//    Turlar bağlı: soldaki işlem, çocuğun bir önceki turda sağda kurduğu eşitliktir (59 + 13 → 72 …).
// =====================================================================================
const ES={W:380,H:372,DIP:226,UST:58,K:1.78,SOL:[16,180],SAG:[200,364],
  kovaYer(f,i){const n=f.kova.length,ar=Math.min(72,350/n);return{x:190-(n-1)*ar/2+i*ar,y:307}},
  top(f,S){return S.sec.reduce((s,i)=>s+f.kova[i],0)},
  hedef(f,S,dok){const t=dok?this.top(f,S):0;return{l:f.sol.v-(f.tasi?t:0),r:f.sag.v+t}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.sec=[];S.dok=null;S.okT=null;S.kb=[];S.su={l:f.sol.v,r:f.sag.v};S.kp=f.kova.map((_,i)=>{const p=this.kovaYer(f,i);return{x:p.x,y:p.y}});S.bas=S.t;
    A.btn("↩ Boşalt",()=>{if(S.locked||(S.dok&&!S.dok.bitti))return;S.sec=[];S.dok=null;S.msg=null});
    A.btn("Tamam",()=>{if(S.locked||(S.dok&&!S.dok.bitti))return;if(!S.sec.length){soyle(S,f.tasi?"Önce taşınacak kovaları seç.":"Önce dökülecek kovaları seç.");return}S.msg=null;S.dok={t0:S.t,h:this.hedef(f,S,true),bitti:false}},"")},
  down(p,S){const f=S.f;if(S.locked||(S.dok&&!S.dok.bitti))return;for(let i=0;i<f.kova.length;i++){const q=S.kp[i],yr=this.kovaYer(f,i);if(!hit(p,{x:q.x-24,y:q.y-46,w:48,h:52})&&!hit(p,{x:yr.x-27,y:246,w:54,h:70}))continue;const k=S.sec.indexOf(i);if(k>=0)S.sec.splice(k,1);else{if(S.sec.length>=3){soyle(S,"En çok üç kova sığar.");return}S.sec.push(i)}S.dok=null;S.msg=null;ses("pop");return}},
  ifade(x,cx,parca){let fs=20;const W=()=>parca.reduce((s,q)=>s+yazW(x,q.t,fs,"900")+4,0);while(W()>150&&fs>15)fs--;const w=W(),iki=w>152;x.save();x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.roundRect(cx-80,9,162,34,10);x.fill();x.fillStyle="#fffdf5";x.beginPath();x.roundRect(cx-82,6,164,34,10);x.fill();x.strokeStyle="#8aa4c4";x.lineWidth=2;x.stroke();x.restore();if(iki){[parca.slice(0,1),parca.slice(1)].forEach((L,j)=>{let f2=14.4;const g=()=>L.reduce((s,q)=>s+yazW(x,q.t,f2,"900")+4,-4);while(g()>156&&f2>14)f2-=.5;let X=cx-g()/2;L.forEach(q=>{yaz(x,q.t,X,j?32:17,f2,q.c||"#22314d","900","left");X+=yazW(x,q.t,f2,"900")+4})});return}
    let X=cx-w/2;parca.forEach(q=>{yaz(x,q.t,X,24,fs,q.c||"#22314d","900","left");X+=yazW(x,q.t,fs,"900")+4})},
  draw(x,S,A){if(gosteriBitti(S,S.dok)){S.dok=null;S.msg=null}const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,d=S.dok,a=azHareket()?.3:1,DIP=this.DIP,el=d?S.t-d.t0:0,top=this.top(f,S);
    if(d&&!d.bitti&&el>92){d.bitti=true;if(d.h.l===d.h.r){S.okT=S.t;A.done()}else{soyle(S,d.h.r>d.h.l?"Sağ su daha yüksek, kapak açılmadı.":"Sol su daha yüksek, kapak açılmadı.");A.fail()}}
    const hd=d&&el>22?d.h:{l:f.sol.v,r:f.sag.v},hz=d?.085:.13;S.su.l+=(hd.l-S.su.l)*hz;S.su.r+=(hd.r-S.su.r)*hz;if(d&&d.bitti){S.su.l=hd.l;S.su.r=hd.r}
    // gök ve rıhtım
    const gk=x.createLinearGradient(0,0,0,DIP);gk.addColorStop(0,"#d9f1ff");gk.addColorStop(1,"#a9dcf5");x.fillStyle=gk;x.fillRect(0,0,W,H);
    x.fillStyle="#b9c2cc";x.fillRect(0,DIP,W,H-DIP);x.fillStyle="#9aa5b1";for(let r2=0;r2<4;r2++)for(let k=-1;k<9;k++){x.beginPath();x.roundRect(k*46+(r2%2)*23+2,DIP+12+r2*22,42,19,3);x.fill()}x.fillStyle="#d5dbe2";x.fillRect(0,DIP+3,W,8);
    // havuzlar
    [[this.SOL,S.su.l,0],[this.SAG,S.su.r,1]].forEach(q=>{const [b,v,i]=q,y=DIP-v*this.K;x.fillStyle="#eaf1f6";x.fillRect(b[0],this.UST,b[1]-b[0],DIP-this.UST);const g=x.createLinearGradient(0,y,0,DIP);g.addColorStop(0,"#4fb7ea");g.addColorStop(1,"#1d6fa9");x.fillStyle=g;x.beginPath();x.moveTo(b[0],DIP);for(let px=b[0];px<=b[1]+5;px+=6)x.lineTo(Math.min(px,b[1]),y+Math.sin(px/13+S.t/14+i*2)*2.8*a);x.lineTo(b[1],DIP);x.closePath();x.fill();
      x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=2;x.beginPath();for(let px=b[0];px<=b[1]+5;px+=6){const yy=y+Math.sin(px/13+S.t/14+i*2)*2.8*a;px===b[0]?x.moveTo(px,yy):x.lineTo(Math.min(px,b[1]),yy)}x.stroke();
      // ölçek: duvarda onar onar çizgi
      const ox=i?b[1]:b[0],yn=i?-1:1;for(let t2=0;t2<=90;t2+=10){const ty=DIP-t2*this.K;x.strokeStyle="rgba(20,50,90,.65)";x.lineWidth=t2%20?1.3:2;x.beginPath();x.moveTo(ox,ty);x.lineTo(ox+yn*(t2%20?6:10),ty);x.stroke();if(t2%20===0&&t2)yaz(x,t2,ox+yn*22,ty,14,"rgba(20,50,90,.85)","800")}});
    // duvarlar ve kapak
    const duv=(x0,w)=>{x.fillStyle="#8792a0";x.fillRect(x0,this.UST-10,w,DIP-this.UST+16);x.fillStyle="#a9b3bf";x.fillRect(x0-2,this.UST-13,w+4,7)};duv(6,10);duv(364,10);
    if(ok){const y=DIP-S.su.l*this.K,g=x.createLinearGradient(0,y,0,DIP);g.addColorStop(0,"#4fb7ea");g.addColorStop(1,"#1d6fa9");x.fillStyle="#eaf1f6";x.fillRect(180,this.UST,20,DIP-this.UST);x.fillStyle=g;x.fillRect(179,y,22,DIP-y);x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=2;x.beginPath();x.moveTo(179,y+Math.sin(179/13+S.t/14)*2.8*a);x.lineTo(201,y+Math.sin(201/13+S.t/14+2)*2.8*a);x.stroke()}
    const ac=ok?yum((S.t-S.okT)/34):0,ky=this.UST-8-ac*(DIP-this.UST-16);x.save();x.beginPath();x.rect(170,0,40,DIP);x.clip();const kg=x.createLinearGradient(181,0,199,0);kg.addColorStop(0,"#c0392b");kg.addColorStop(.5,"#e8604f");kg.addColorStop(1,"#a93024");x.fillStyle=kg;x.beginPath();x.roundRect(181,ky,18,DIP-this.UST+8,4);x.fill();x.strokeStyle="#6e1d14";x.lineWidth=1.6;x.stroke();x.restore();
    const kotu=d&&d.bitti&&!ok;if(!ok){x.save();x.fillStyle=kotu?"#ff6b00":"#fffdf5";x.beginPath();x.arc(190,150,17,0,PI2);x.fill();x.strokeStyle="#6e1d14";x.lineWidth=2;x.stroke();x.restore();yaz(x,kotu?"≠":"?",190,151,22,kotu?"#fff":"#6e1d14","900")}else{x.save();x.globalAlpha=clamp((S.t-S.okT)/20,0,1);x.fillStyle="#1f9d6b";x.beginPath();x.arc(190,DIP-S.su.l*this.K/2,18,0,PI2);x.fill();x.restore();yaz(x,"=",190,DIP-S.su.l*this.K/2+1,24,"#fff","900")}
    // kalas: seçilen kovalar bunun üstünde durur
    const ta=ok?clamp(1-(S.t-S.okT)/16,0,1):1;if(ta>0){x.save();x.globalAlpha=ta;(f.tasi?[[16,181],[199,364]]:[[199,364]]).forEach(q=>{x.fillStyle="rgba(0,0,0,.18)";x.fillRect(q[0],97,q[1]-q[0],3);x.fillStyle="#c58b4a";x.fillRect(q[0],91,q[1]-q[0],7);x.fillStyle="#8a5526";x.fillRect(q[0],96,q[1]-q[0],2)});x.restore()}
    // gemi: soldaki suda yüzer; su eşitlenince kapaktan geçer
    const gm=f.tasi?72:92,gec=ok?yum((S.t-S.okT-26)/74):0,gl=S.t-S.bas<50?ara(-40,gm,yum((S.t-S.bas)/50)):gm,gx=ara(gl,282,gec),gy=DIP-ara(S.su.l,S.su.r,gec)*this.K;spr(x,"e_1f6a2",gx,gy-(f.tasi?17:22)+Math.sin(S.t/19)*1.6*a,f.tasi?46:60,{yon:"w",flip:true,rot:Math.sin(S.t/23)*.03*a});
    // işlemler: havuzların üstünde; seçilen kovalar turuncu eklenir
    const ekle=(is)=>S.sec.map(i=>({t:is+" "+f.kova[i],c:"#d9480f"}));this.ifade(x,98,[{t:f.sol.t}].concat(f.tasi?ekle("−"):[]));this.ifade(x,282,[{t:f.sag.t}].concat(ekle("+")));
    if(ok){hap(x,String(d.h.l),130,clamp(DIP-S.su.l*this.K+20,70,DIP-10),16,"#fff",ok?"#1f7a55":"#b03a00");hap(x,String(d.h.r),250,clamp(DIP-S.su.r*this.K+20,70,DIP-10),16,"#fff",ok?"#1f7a55":"#b03a00")}
    // kovalar: rıhtımda bekler; seçilince havuzun kenarına çıkar, Tamam'da dökülür
    f.kova.forEach((v,i)=>{const k=S.sec.indexOf(i),yr=this.kovaYer(f,i),n=S.sec.length;let hx=yr.x,hy=yr.y,rot=0,dol=!f.tasi,s2=44,s3=1;
      if(k>=0){const sl=f.tasi&&!(d&&el>16),dar=sl&&n>2;s3=dar?.66:.82;hx=(sl?(dar?137:141):276)+(k-(n-1)/2)*(dar?28:36);hy=93;if(d&&!d.bitti&&el>18+k*7){const u=clamp((el-18-k*7)/12,0,1);rot=u<1?u*1.9:1.9;if(el>58+k*4)rot=1.9*(1-clamp((el-58-k*4)/12,0,1))}if(d&&(el>50||d.bitti))dol=false;else if(f.tasi)dol=!!d&&el>8}
      const p=S.kp[i];p.x+=(hx-p.x)*.2;p.y+=(hy-p.y)*.2;if(rot>1&&d&&!d.bitti){x.save();x.strokeStyle="rgba(70,170,230,.9)";x.lineWidth=9;x.lineCap="round";x.beginPath();x.moveTo(p.x+17,p.y-12);x.lineTo(p.x+18,DIP-S.su.r*this.K);x.stroke();x.restore()}
      if(ok&&(k<0||ta<=0))return;x.save();x.globalAlpha=ok?ta:1;x.translate(p.x,p.y-18);x.rotate(rot);x.scale(s3,s3);if(dol){x.fillStyle="#2f9be0";x.beginPath();x.ellipse(0,-15,15,4.5,0,0,PI2);x.fill()}spr(x,"hr_bucket",0,2,s2);if(dol){x.fillStyle="#39a9ee";x.beginPath();x.ellipse(1,-17,16,4,0,0,PI2);x.fill()}yazK(x,v,1,6,s3<1?14/s3:17,"#12324f","#fff",4.5);x.restore()});
    if(ok)hap(x,f.ozet,W/2,283,f.ozet.length>28?14:15,"#1f7a55","#fff");
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"Su eşitlendi, gemi geçiyor!",d&&!d.bitti?"Kovalar dökülüyor, suya bak…":!S.sec.length?(f.tasi?"Hangi kovalar soldan sağa taşınsın?":"Kovalara dokun, sağ havuza dökülecekleri seç."):"Seçtiğin kovaya dokunursan geri iner."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
// kovalar: toplamı hedefe eşit olan tek seçim bulunsun
function esKova(r,D,n,enAz,yakin){const alt=(K,t)=>{let c=0,sn=null;for(let m=1;m<1<<K.length;m++){let s=0;for(let i=0;i<K.length;i++)if(m>>i&1)s+=K[i];if(s===t){c++;sn=m}}return{c,sn}};
  for(let d=0;d<6000;d++){const p=ri(r,2,D-2),K=enAz===3?(()=>{const q=ri(r,2,Math.max(2,D-p-2));return[p,q,D-p-q]})():[p,D-p];if(K.some(v=>v<2)||new Set(K).size!==K.length)continue;const ek3=yakin.slice();while(K.length<n){const v=ek3.length?ek3.shift():ri(r,3,Math.min(40,D+6));if(v>1&&!K.includes(v)&&v!==D)K.push(v);else if(!ek3.length&&d>5900)break}if(K.length!==n)continue;const s=alt(K,D);if(s.c===1)return karis(r,K)}throw new Error("kova yok")}
function esTur(sol,sag,kova,tasi,D,o){return Object.assign({sol,sag,kova,tasi,D,a:"esit-"+sol.v+"-"+sag.v+"-"+kova.join("."),celebMs:3300},o)}
OYUN.esit={sinif:4,uret(r){
    const p1=sec(r,[[8,9],[7,9],[8,8]]),v1=p1[0]*p1[1],D1=ri(r,11,16),s1=v1-D1,c1=ri(r,18,s1-18);
    const p2=sec(r,[[6,8],[7,6],[5,9],[5,8],[4,9],[6,6],[5,7]].filter(q=>Math.abs(v1-q[0]*q[1]-D1)>=5)),v2=p2[0]*p2[1],D2=v1-v2,p3=sec(r,[[4,9],[5,6],[4,8],[6,6],[5,7],[3,9],[5,5],[3,7]].filter(q=>(v1-q[0]*q[1])%2===0&&v1-q[0]*q[1]>=20)),v3=p3[0]*p3[1],D3=(v1-v3)/2,son3=v1-D3;
    let b4=2,q4=0;for(let k=0;k<400;k++){b4=ri(r,2,4);q4=ri(r,14,son3-18);if((son3-q4)%2===0&&(son3-q4)/2>=9&&(son3-q4)/2!==D3)break}const D4=(son3-q4)/2;
    const k1=esKova(r,D1,5,2,[]),k2=esKova(r,D2,5,2,[]),k3=esKova(r,D3,5,2,[]),k4=esKova(r,D4,5,2,[]),tam=(K,D)=>{for(let m=1;m<32;m++){let s=0;const L=[];K.forEach((v,i)=>{if(m>>i&1){s+=v;L.push(v)}});if(s===D)return L}return[D]};
    const L1=tam(k1,D1),L2=tam(k2,D2),L3=tam(k3,D3),L4=tam(k4,D4),t1=p1.join(" × "),e1=(s1-c1)+" + "+c1;
    return[esTur({t:t1,v:v1},{t:e1,v:s1},k1,0,D1,{t:"Eşitliği sağlama",q:"Oyuncak gemi, iki havuzun suyu eşitse geçer. Sağ havuza dökülecek kovaları seç, suları eşitle.",hint:"İki tarafı ayrı ayrı hesapla, aradaki farkı kovalarla tamamla.",ozet:t1+" = "+e1+" + "+L1.join(" + "),ansTxt:"İki taraf da "+v1+" oldu"}),
      esTur({t:s1+" + "+D1,v:v1},{t:p2.join(" × "),v:v2},k2,0,D2,{t:"Eşitliği sağlama",q:"Gemi ikinci kapağa geldi. Sağ havuz yine alçak: hangi kovalar suyu eşitler?",hint:"Kovaların toplamı, iki tarafın farkı kadar olmalı.",ozet:s1+" + "+D1+" = "+p2.join(" × ")+" + "+L2.join(" + "),ansTxt:"İki taraf da "+v1+" oldu"}),
      esTur({t:v2+" + "+D2,v:v1},{t:p3.join(" × "),v:v3},k3,1,D3,{t:"Eşitliği taşıyarak kurma",q:"Yeni kural: kovadaki su soldan alınır, sağa dökülür. Sol alçalır, sağ yükselir. Suları eşitle.",hint:"Taşınan su farkı iki kat kapatır. Farkın yarısını düşün.",ozet:v1+" − "+D3+" = "+v3+" + "+D3+" = "+son3,ansTxt:"İki taraf da "+son3+" oldu"}),
      esTur({t:v1+" − "+D3,v:son3},{t:q4*b4+" ÷ "+b4,v:q4},k4,1,D4,{t:"Eşitliği taşıyarak kurma",q:"Son kapak: soldan sağa hangi kovaları taşırsan iki havuzun suyu eşit olur?",hint:"Farkın hepsini taşırsan bu kez sağ taraf fazla olur.",ozet:son3+" − "+D4+" = "+q4+" + "+D4+" = "+(son3-D4),ansTxt:"İki taraf da "+(son3-D4)+" oldu"}),
      esTur({t:"6 × 7",v:42},{t:"20 + 9",v:29},[4,9,2,7,10],0,13,{t:"Eşitliği sağlama",q:"Sağ havuza kova dök, iki havuzun suyunu eşitle.",hint:"Aradaki farkı bul.",ozet:"6 × 7 = 20 + 9 + 4 + 9",ansTxt:"İki taraf da 42 oldu"})]},
  spec:F=>Object.assign({},ES,{bg:(x,W,H)=>{x.fillStyle="#d9f1ff";x.fillRect(0,0,W,H)}})};
gorev("esit","İki havuzun suyunu eşitle, gemi geçsin","⛴️");
(Z.denet=Z.denet||{}).esit=f=>{const s=[];for(let m=1;m<1<<f.kova.length;m++){let t=0;f.kova.forEach((v,i)=>{if(m>>i&1)t+=v});if(f.sol.v-(f.tasi?t:0)===f.sag.v+t)s.push(m)}return s.length!==1?"çözüm "+s.length:f.sol.v>90||f.sag.v>f.sol.v?"sınır":""};

// =====================================================================================
// 7) KALAN BALIKLAR (kalan, 31 Ocak): kalanlı bölme.
//    Eskisi: yukarıdan akan sayılı balıkları sepetle yakalama; süre baskısı vardı, sepete dokunmadan doğru balık düşebiliyordu.
//    Yeni: geçit töreni. Sürü (balıkların hepsi görünür) belli sayıda balıktan oluşan sıralara girecek. İlk iki turda çocuk
//    sıraya giremeyecek balıkları mercana gönderir (kalan), son iki turda son sıra dolsun diye mercandan balık çağırır
//    (bölen − kalan). Tamam'da balıklar sıra sıra dizilir: açıkta kalan balık ya da boş yer görünür (hata sahnede).
//    Turlar bağlı: her tur öncekinin sonunda kalan sürüyle başlar.
// =====================================================================================
const sirali=k=>{const s=ek(k,"er");return s+(/a[rR]$/.test(s)?"lı":"li")};
const KB={W:380,H:372,SX:134,SY:174,
  yer(f,j,T){const R=Math.ceil(T/f.k),rh=Math.min(27,250/R),cw=Math.min(28,232/f.k),x0=30+(232-cw*f.k)/2,y0=48+(250-rh*R)/2;return{x:x0+(j%f.k+.5)*cw,y:y0+(Math.floor(j/f.k)+.5)*rh,s:Math.min(25,cw-1.5,rh+1)}},
  suruYer(S,b){const q=b.i*2.39996+S.t*.0016*(azHareket()?.2:1),d=13.4*Math.sqrt(b.i+.6),x=this.SX+Math.cos(q)*d,y=this.SY+Math.sin(q)*d*1.06;return{x:x,y:y+Math.sin(S.t/17+b.i)*1.2,sol:Math.sin(q)>0,s:23}},
  liste(S,yer){return S.b.filter(b=>b.yer===yer)},
  dizi(S){const L=this.liste(S,"suru");return L.filter(b=>!b.sari).concat(L.filter(b=>b.sari))},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.diz=null;S.okT=null;S.kb=[];S.bas=S.t;S.b=[];for(let i=0;i<f.n;i++){S.b.push({i,yer:"suru",sari:0,x:0,y:0});const p=this.suruYer(S,S.b[i]);S.b[i].x=p.x;S.b[i].y=p.y}
    if(f.cagir)for(let i=0;i<9;i++)S.b.push({i:100+i,yer:"mercan",sari:1,x:300+(i%3)*28,y:92+Math.floor(i/3)*34});
    A.btn("↩ Baştan",()=>{if(S.locked||(S.diz&&!S.diz.bitti))return;S.b.forEach(b=>b.yer=b.sari?"mercan":"suru");S.diz=null;S.msg=null});
    A.btn("Tamam",()=>{if(S.locked||(S.diz&&!S.diz.bitti))return;const h=this.hamle(f,S);if(!h){soyle(S,f.cagir?"Önce mercandan balık çağır.":"Önce açıkta kalacak balıkları mercana gönder.");return}const L=this.dizi(S);S.msg=null;S.diz={t0:S.t,T:L.length,h,bitti:false};L.forEach((b,j)=>b.j=j)},"")},
  hamle(f,S){return f.cagir?S.b.filter(b=>b.sari&&b.yer==="suru").length:S.b.filter(b=>b.yer==="mercan").length},
  down(p,S){const f=S.f;if(S.locked||(S.diz&&!S.diz.bitti)||p.y<42||p.y>312)return;const mr=p.x>270,L=S.b.filter(b=>mr?b.yer==="mercan":b.yer==="suru"&&(!f.cagir||b.sari));
    if(!L.length){soyle(S,mr?"Mercanda gönderilecek balık yok.":f.cagir?"Sürüdekiler kalıyor. Mercandaki balıklara dokun.":"");return}
    if(!mr&&!f.cagir&&this.hamle(f,S)>=9){soyle(S,"Mercanda yer kalmadı. Önce iyice hesapla.");return}
    let en=L[0],uz=1e9;L.forEach(b=>{const d=Math.hypot(b.x-p.x,b.y-p.y);if(d<uz){uz=d;en=b}});en.yer=mr?"suru":"mercan";if(en.sari&&mr)en.i2=S.b.filter(b=>b.sari&&b.yer==="suru").length;S.diz=null;S.msg=null;ses("pop")},
  draw(x,S,A){if(gosteriBitti(S,S.diz)){S.diz=null;S.msg=null}const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,z=S.diz,a=azHareket()?.3:1,k=f.k,el=z?S.t-z.t0:0,ML=this.liste(S,"mercan");
    if(z&&!z.bitti&&el>z.T*1.1+40){z.bitti=true;const art=z.T%k;if(z.h===f.cev){S.okT=S.t;A.done()}
      else{soyle(S,!art?"Sıralar doldu ama gereğinden çok balık "+(f.cagir?"geldi.":"döndü."):f.cagir?"Son sıra tam dolmadı, sıra bozuldu.":z.h<f.cev?"Açıkta balık kaldı, sıra bozuldu.":"Çok balık döndü, son sıra dolmadı.");A.fail()}}
    // mercan köşesi
    kum(x,W,300,40);x.save();x.fillStyle="rgba(255,255,255,.14)";x.beginPath();x.roundRect(272,46,102,256,16);x.fill();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=2;x.setLineDash([6,6]);x.stroke();x.restore();
    sprG(x,"hr_coral",300,309,46,{rot:Math.sin(S.t/37)*.03*a});sprG(x,"hr_coral",347,312,56,{rot:Math.sin(S.t/33+1)*.03*a});
    // üst bilgi: sürüdeki balık sayısı ve bir sıranın örneği
    if(!ok){x.save();x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.roundRect(7,8,W-12,33,11);x.fill();x.fillStyle="#fffdf5";x.beginPath();x.roundRect(5,5,W-10,33,11);x.fill();x.restore();yaz(x,f.n+" balık",15,22.5,17,"#1c5fa8","900","left");yaz(x,"her sırada "+k,222,22.5,14,"#a34a00","900","right");
    for(let i=0;i<k;i++){const px=236+i*15.6;x.save();x.strokeStyle="#e08a2e";x.lineWidth=1.8;x.setLineDash([3,2.5]);x.beginPath();x.arc(px,22,6.6,0,PI2);x.stroke();x.restore()}}
    if(ok){x.save();x.fillStyle="#1f7a55";x.beginPath();x.roundRect(5,5,W-10,33,11);x.fill();x.restore();yaz(x,f.ozet,W/2,22.5,17,"#fff","900")}
    // sıralar
    if(z){const R=Math.ceil(z.T/k);for(let r2=0;r2<R;r2++){const p=this.yer(f,r2*k,z.T),q=this.yer(f,r2*k+k-1,z.T),u=clamp((el-r2*k*1.1)/10,0,1);if(u<=0)break;const tam=(r2+1)*k<=z.T;x.save();x.globalAlpha=u;x.fillStyle=tam?"rgba(255,255,255,.22)":"rgba(255,150,60,.35)";x.beginPath();x.roundRect(p.x-p.s/2-3,p.y-p.s/2-.5,q.x-p.x+p.s+6,p.s+1,9);x.fill();x.restore();yaz(x,r2+1,16,p.y+1,14,tam?"#fff":"#ffd8a8","900")}}
    // balıklar
    let mi=0;S.b.forEach(b=>{let hx,hy,s=23,sol=true,hiz=.1;
      if(b.yer==="mercan"){hx=296+(mi%3)*28;hy=94+Math.floor(mi/3)*34+Math.sin(S.t/18+mi)*2.4*a;sol=Math.sin(S.t/50+mi*2)>0;s=25;mi++}
      else if(z&&el>b.j*1.1){const p=this.yer(f,b.j,z.T);hx=p.x+(ok?Math.sin((S.t-S.okT)/9-b.j%k*.5)*2.5*a:0);hy=p.y+(ok?Math.sin((S.t-S.okT)/7+Math.floor(b.j/k)*.8)*2.5*a:0);s=p.s;hiz=.2}
      else{const p=b.sari?this.suruYer(S,{i:f.n+(b.i2||0)}):this.suruYer(S,b);hx=p.x;hy=p.y;sol=p.sol}
      b.x+=(hx-b.x)*hiz;b.y+=(hy-b.y)*hiz;
      spr(x,"hr_fish",b.x,b.y,s,{renk:b.sari?"sari":"mavi",flip:!sol,rot:Math.sin(S.t/8+b.i)*.05*a});});
    // yanlışta bozulan son sıra köpük içinde kalır: hata görünür ama kaç balık arttığı ya da kaç yer kaldığı sayılamaz
    // çağırmada sarıların girdiği sıradan başlar: fazla çağırınca son sıradaki sarılar cevabı göstermesin
    if(z&&!ok&&z.h!==f.cev&&(z.T%k||f.cagir)){const r0=f.cagir?Math.floor(f.n/k):Math.floor(z.T/k),r1=Math.ceil(z.T/k);if(el>r0*k*1.1-10)for(let q=r0;q<r1;q++){const p=this.yer(f,q*k,z.T),x0=p.x-p.s/2,x1=x0+(this.yer(f,q*k+k-1,z.T).x-p.x)+p.s,ad=Math.round((x1-x0)/13),rr=Math.min(13,p.s*.56);x.save();for(const kat of[1,0]){x.fillStyle=kat?"#f08a24":"#f4fbff";for(let i=0;i<=ad;i++){x.beginPath();x.arc(ara(x0,x1,i/ad),p.y+Math.sin(i*2.1+S.t*.09*a)*1.6,rr*(.9+.12*Math.sin(i*1.7))+kat*2,0,PI2);x.fill()}}x.restore();yaz(x,"?",(x0+x1)/2,p.y+1,17,"#d96c0a","900")}}
    const h=this.hamle(f,S);if(h&&!ok)hap(x,(f.cagir?"çağrılan ":"dönen ")+h,323,60,14,"#fff7e0","#a34a00");
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"Sıralar tam, geçit başlasın!",z&&!z.bitti?"Düt! Herkes sıraya…":!h?(f.cagir?"Mercandaki balığa dokun, sürüye katılsın.":"Sürüden balığa dokun, mercana gitsin."):f.cagir?"Sarı balığa dokunursan mercana döner.":"Mercandaki balığa dokunursan sürüye döner."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function kbTur(n,k,cagir,o){const q=Math.floor(n/k),art=n%k,cev=cagir?k-art:art;return Object.assign({n,k,cagir:cagir?1:0,cev,a:"gecit-"+n+"-"+k+"-"+(cagir?"c":"g"),ozet:cagir?n+" + "+cev+" = "+(n+cev)+",  "+(n+cev)+" ÷ "+k+" = "+(q+1)+" sıra":n+" ÷ "+k+" = "+q+",  kalan "+art,ansTxt:cagir?cev+" balık gelince "+(q+1)+" sıra tam doldu":n+" ÷ "+k+" = "+q+", kalan "+art,celebMs:2900},o)}
OYUN.kalan={sinif:4,uret(r){for(let d=0;d<3000;d++){const n1=ri(r,41,48),k1=ri(r,5,6),r1=n1%k1,n2=n1-r1,k2=ri(r,6,8),r2=n2%k2,n3=n2-r2,k3=ri(r,7,9),e3=k3-n3%k3,n4=n3+e3,k4=ri(r,7,9),e4=k4-n4%k4;
      if(r1<2||k2===k1||r2<3||r2===r1||k3===k2||n3%k3===0||e3<2||e3>6||e3===r2||e3===r1||k4===k3||n4%k4===0||e4<4||e4>7||e4===e3||e4===r2||e4===r1||n4+e4>56)continue; // dört turun cevabı ayrı, son tur en çok balık ister
      return[kbTur(n1,k1,0,{t:"Kalanlı bölme",q:n1+" balık geçit töreninde "+sirali(k1)+" sıra olacak. Sıraya giremeyecek balıkları mercana gönder.",hint:ek(k1,"er")+" say. "+ek(n1,"i")+" geçmeden en son hangi sayıya gelirsin?"}),
        kbTur(n2,k2,0,{t:"Kalanlı bölme",q:"Aynı sürü şimdi "+sirali(k2)+" sıra olacak. Açıkta kalacak balıkları bul, mercana gönder.",hint:n2+" içinde kaç tane "+k2+" var? Artanı bul."}),
        kbTur(n3,k3,1,{t:"Kalanı tamamlama",q:"Bu kez kimse dönmesin. "+sirali(k3)+" son sıranın tam dolması için mercandan en az sayıda balık çağır.",hint:"Önce kaç balığın arttığını bul. Bir sırada "+k3+" yer var."}),
        kbTur(n4,k4,1,{t:"Kalanı tamamlama",q:"Son geçit "+sirali(k4)+". Hiç balık açıkta kalmasın, mercandan en az sayıda balık çağır.",hint:ek(n4,"den")+" sonra gelen, "+ek(k4,"in")+" katı olan ilk sayıyı bul."}),
        kbTur(33,5,0,{t:"Kalanlı bölme",q:"Sıraya giremeyecek balıkları mercana gönder.",hint:"5'er say."})]}throw new Error("sürü yok")},
  spec:F=>Object.assign({},KB,{bg:denizBg})};
(Z.denet=Z.denet||{}).kalan=f=>{const c=f.cagir?f.k-f.n%f.k:f.n%f.k;return c!==f.cev||c<2||c>8||f.n+c>56?"kalan "+f.n+"/"+f.k:""};
gorev("kalan","Balıkları tam sıra yap, açıkta kalan olmasın");

// =====================================================================================
// 8) DENİZ FENERİ SORAR (fenertf, 27 Ocak): kalanlı bölme. zb5'teki "sepet kartı" motorundan ayrıldı (madde 18).
//    Yeni: tanınır bir deniz feneri (kırmızı beyaz kule, balkon, camlı ışık odası, kubbe). Her şerit bir kat, her katta eşit
//    sayıda basamak. Okti belli sayıda basamak çıkacak: çocuk varacağı yere bayrak diker (önce kuleden kat, sonra yakın planda
//    basamak). Tamam'da Okti kat kat tırmanır, sahanlıklarda 5, 10, 15 … yazar; bayrak başka yerdeyse bu görünür.
//    Kalan, bölenden küçük olur: basamaklar bitince yeni kata varılır. Turlar bağlı: çık → oradan daha çık → in → yüksek fener.
// =====================================================================================
const FN={W:380,H:398,CX:95,Y0:318,Y1:68,ZX:204,ZY:88,ZW:170,ZH:166,DY:26,
  ok(d){return{x:this.ZX+(d<0?8:91),y:260,w:77,h:42,d}},
  kh(f){return(this.Y0-this.Y1)/f.kat},yar(y){return ara(62,42,(this.Y0-y)/(this.Y0-this.Y1))},
  nokta(f,s){const fl=Math.floor(s/f.b1),j=s-fl*f.b1,y=this.Y0-(fl+j/f.b1)*this.kh(f),u=fl%2?1-j/f.b1:j/f.b1,g=this.yar(y)-12;return{x:this.CX+(-1+2*u)*g,y}},
  yakin(f,fl,j){const n=f.b1,sag=fl%2===0,x0=this.ZX+26,x1=this.ZX+this.ZW-26,u=j/n,yb=this.ZY+this.ZH-40,yt=this.ZY+72;return{x:sag?ara(x0,x1,u):ara(x1,x0,u),y:ara(yb,yt,u),w:(x1-x0)/n}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.fl=null;S.j=0;S.yur=null;S.okT=null;S.kb=[];
    A.btn("↩ Bayrağı al",()=>{if(S.locked||(S.yur&&!S.yur.bitti))return;S.fl=null;S.j=0;S.yur=null;S.msg=null});
    A.btn("Tamam",()=>{if(S.locked||(S.yur&&!S.yur.bitti))return;if(S.fl==null){soyle(S,"Önce kulede bir kata dokun, bayrağı dik.");return}S.msg=null;{const v=S.fl*f.b1+S.j;S.yur={t0:S.t,var_:v,hiz:clamp(150/Math.max(1,Math.abs(v-f.bas)),2.3,7),bitti:false}}},"")},
  sec(p,S){const f=S.f;let en=0,uz=1e9;for(let j=0;j<f.b1;j++){const q=this.yakin(f,S.fl,j),d=Math.abs(q.x-p.x);if(d<uz){uz=d;en=j}}if(en!==S.j){S.j=en;ses("pop")}},
  down(p,S){const f=S.f;if(S.locked||(S.yur&&!S.yur.bitti))return;
    for(const d of[-1,1])if(hit(p,this.ok(d),2)){if(S.fl==null){soyle(S,"Önce kuleden katı seç.");return}const v=S.j+d;if(v<0||v>=f.b1){soyle(S,"Başka kat için kuleye dokun.");return}S.j=v;S.yur=null;S.msg=null;ses("pop");return}
    if(p.x<this.ZX-8&&p.y>this.Y1-8&&p.y<this.Y0+8){const fl=clamp(Math.floor((this.Y0-p.y)/this.kh(f)),0,f.kat-1);S.yur=null;S.msg=null;if(fl!==S.fl){S.fl=fl;S.j=0}S.sur=1;ses("pop");return}
    if(hit(p,{x:this.ZX,y:this.ZY,w:this.ZW,h:this.ZH})){if(S.fl==null){soyle(S,"Önce kuleden katı seç.");return}S.yur=null;S.msg=null;S.sur=2;this.sec(p,S)}},
  move(p,S){const f=S.f;if(S.sur===1){const fl=clamp(Math.floor((this.Y0-p.y)/this.kh(f)),0,f.kat-1);if(fl!==S.fl){S.fl=fl;S.j=0;ses("pop")}}else if(S.sur===2)this.sec(p,S)},
  up(p,S){S.sur=0},
  fener(x,f,S,isik){const CX=this.CX,Y0=this.Y0,Y1=this.Y1,kh=this.kh(f),t=S.t;
    // ışık
    if(isik>0){[[-1,.16],[1,-.1]].forEach(q=>{const a2=Math.sin(t/26)*.12+q[1],g=x.createRadialGradient(CX,46,4,CX,46,210);g.addColorStop(0,"rgba(255,240,150,"+.85*isik+")");g.addColorStop(1,"rgba(255,240,150,0)");x.fillStyle=g;x.beginPath();x.moveTo(CX,46);x.lineTo(CX+q[0]*230*Math.cos(a2-.17),46+230*Math.sin(a2-.17));x.lineTo(CX+q[0]*230*Math.cos(a2+.17),46+230*Math.sin(a2+.17));x.closePath();x.fill()})}
    // kaya ada
    x.save();x.translate(0,this.DY);
    x.fillStyle="#6d6a6f";x.beginPath();x.moveTo(-6,318);x.quadraticCurveTo(4,288,34,290);x.quadraticCurveTo(100,280,168,290);x.quadraticCurveTo(198,292,204,318);x.closePath();x.fill();x.fillStyle="#85828a";x.beginPath();x.moveTo(8,306);x.quadraticCurveTo(24,292,58,296);x.quadraticCurveTo(110,288,160,297);x.quadraticCurveTo(120,302,90,300);x.quadraticCurveTo(40,302,8,306);x.fill();x.restore();
    // kule: her şerit bir kat
    for(let k=0;k<f.kat;k++){const ya=Y0-k*kh,yb=ya-kh,ga=this.yar(ya),gb=this.yar(yb),kir=k%2===0,g=x.createLinearGradient(CX-ga,0,CX+ga,0);if(kir){g.addColorStop(0,"#b3271e");g.addColorStop(.35,"#ef5a4c");g.addColorStop(1,"#a8231b")}else{g.addColorStop(0,"#cfd6df");g.addColorStop(.35,"#ffffff");g.addColorStop(1,"#c3ccd7")}x.fillStyle=g;x.beginPath();x.moveTo(CX-ga,ya);x.lineTo(CX+ga,ya);x.lineTo(CX+gb,yb);x.lineTo(CX-gb,yb);x.closePath();x.fill()}
    x.strokeStyle="#5d1b15";x.lineWidth=2;x.beginPath();x.moveTo(CX-this.yar(Y0),Y0);x.lineTo(CX-this.yar(Y1),Y1);x.lineTo(CX+this.yar(Y1),Y1);x.lineTo(CX+this.yar(Y0),Y0);x.closePath();x.stroke();
    // merdivenler
    for(let k=0;k<f.kat;k++){x.strokeStyle=k%2===0?"rgba(255,255,255,.9)":"rgba(90,40,30,.75)";x.lineWidth=1.7;x.lineJoin="miter";x.beginPath();let on=this.nokta(f,k*f.b1);x.moveTo(on.x,on.y);for(let j=1;j<=f.b1;j++){const u=k%2?1-j/f.b1:j/f.b1,y=Y0-(k+j/f.b1)*kh,g=this.yar(y)-12,nx=CX+(-1+2*u)*g;x.lineTo(on.x,y);x.lineTo(nx,y);on={x:nx,y}}x.stroke()}
    // kapı, balkon, ışık odası, kubbe
    x.fillStyle="#4a2a14";x.beginPath();x.moveTo(CX-10,Y0);x.lineTo(CX-10,Y0-13);x.arc(CX,Y0-13,10,Math.PI,0);x.lineTo(CX+10,Y0);x.closePath();x.fill();x.fillStyle="#f2b705";x.beginPath();x.arc(CX+6,Y0-7,1.6,0,PI2);x.fill();
    x.fillStyle="#39424f";x.beginPath();x.roundRect(CX-54,Y1-7,108,8,3);x.fill();x.strokeStyle="#39424f";x.lineWidth=2;for(let i=0;i<=10;i++){const px=CX-50+i*10;x.beginPath();x.moveTo(px,Y1-7);x.lineTo(px,Y1-18);x.stroke()}x.beginPath();x.moveTo(CX-52,Y1-18);x.lineTo(CX+52,Y1-18);x.stroke();
    x.fillStyle=isik>0?"#fff3a8":"#cfe6f5";x.fillRect(CX-25,30,50,33);if(isik>0){const g=x.createRadialGradient(CX,46,2,CX,46,30);g.addColorStop(0,"rgba(255,220,60,"+isik+")");g.addColorStop(1,"rgba(255,220,60,0)");x.fillStyle=g;x.fillRect(CX-30,20,60,48)}spr(x,"e_1f4a1",CX,48,24,{rot:Math.PI,al:isik>0?1:.55});x.strokeStyle="#39424f";x.lineWidth=2.4;x.strokeRect(CX-25,30,50,33);[-8,8].forEach(d=>{x.beginPath();x.moveTo(CX+d,30);x.lineTo(CX+d,63);x.stroke()});
    x.fillStyle="#c5342a";x.beginPath();x.moveTo(CX-32,31);x.quadraticCurveTo(CX-26,9,CX,7);x.quadraticCurveTo(CX+26,9,CX+32,31);x.closePath();x.fill();x.strokeStyle="#5d1b15";x.lineWidth=2;x.stroke();x.strokeStyle="#39424f";x.lineWidth=2.5;x.beginPath();x.moveTo(CX,8);x.lineTo(CX,1);x.stroke()},
  draw(x,S,A){if(gosteriBitti(S,S.yur)){S.yur=null;S.msg=null}const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,yu=S.yur,a=azHareket()?.3:1,n=f.b1,CX=this.CX;
    const top=Math.abs((yu?yu.var_:f.son)-f.bas),yon=(yu?yu.var_:f.son)>=f.bas?1:-1,git=yu?Math.min(top,(S.t-yu.t0)/yu.hiz):0,su=f.bas+yon*Math.floor(git),sf=f.bas+yon*git,bitis=yu&&git>=top;
    if(yu&&!yu.bitti&&bitis&&(S.t-yu.t0)/yu.hiz>top+16/yu.hiz){yu.bitti=true;const yer=S.fl*n+S.j;if(yer===f.son){S.okT=S.t;kabarcik(S,CX,40,4);A.done()}
      else{soyle(S,yer?"Burası "+yer+". basamak, "+f.son+". basamak değil.":"Burası kapı, daha hiç çıkmadım.");A.fail()}}
    // akşam denizi
    const gk=x.createLinearGradient(0,0,0,300);gk.addColorStop(0,"#33508c");gk.addColorStop(.62,"#8d7fb0");gk.addColorStop(1,"#f6b27d");x.fillStyle=gk;x.fillRect(0,0,W,H);const dg=x.createLinearGradient(0,288,0,346);dg.addColorStop(0,"#2d6fa8");dg.addColorStop(1,"#174873");x.fillStyle=dg;x.fillRect(0,290,W,60);x.strokeStyle="rgba(255,255,255,.4)";x.lineWidth=1.6;for(let k=0;k<9;k++){const px=(k*47+S.t*.5*a)%(W+40)-20,py=274+this.DY+(k%3)*13+Math.sin(S.t/20+k)*2*a;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+9,py-4,px+18,py);x.stroke()}
    const isik=ok?yum((S.t-S.okT)/24):0;this.fener(x,f,S,isik);
    // sahanlık sayıları: geçilen katlarda n'er n'er yazar
    const gor=ok?Math.floor(f.son/n):0; // sahanlık sayıları yalnız doğruda yazar
    for(let k=1;k<=Math.min(gor,f.kat);k++){const y=this.Y0-k*this.kh(f);x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=1.5;x.beginPath();x.moveTo(CX-this.yar(y)-1,y);x.lineTo(CX-this.yar(y)-6,y);x.stroke();yaz(x,k*n,CX-this.yar(y)-8,y+1,14,"#fff","900","right")}
    if(S.fl!=null&&!yu){const y=this.Y0-S.fl*this.kh(f),kh=this.kh(f),g=this.yar(y);x.strokeStyle="#ffe066";x.lineWidth=3.5;const g2=this.yar(y-kh);x.lineJoin="round";x.beginPath();x.moveTo(CX-g-2,y+1);x.lineTo(CX+g+2,y+1);x.lineTo(CX+g2+2,y-kh-1);x.lineTo(CX-g2-2,y-kh-1);x.closePath();x.stroke()}
    for(let k=1;k<f.kat;k++){const y=this.Y0-k*this.kh(f);yaz(x,k+". kat",CX+this.yar(y)+6,y+1,14,"rgba(255,255,255,.95)","800","left")}
    // seçili kat ve bayrak kulede
    if(S.fl!=null){const p=this.nokta(f,S.fl*n+S.j),kotu=yu&&yu.bitti&&!ok;spr(x,"e_1f6a9",p.x+8.5,p.y-11,24);if(kotu)yanki(x,S,()=>{x.strokeStyle="#ff6b00";x.lineWidth=3;x.beginPath();x.arc(p.x+6,p.y-10,17,0,PI2);x.stroke()})}
    // Okti kulede (küçük) — yakın planda büyük görünür
    {const p=this.nokta(f,sf);oktiCiz(x,p.x,p.y+1+Math.sin(S.t/11)*1.5*a,34,{mood:ok?"wow":"happy"})}
    // görev levhası (başarıda özet)
    x.save();x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(this.ZX+2,10,this.ZW,74,12);x.fill();x.fillStyle=ok?"#1f7a55":"#fffdf5";x.beginPath();x.roundRect(this.ZX,6,this.ZW,74,12);x.fill();x.strokeStyle=ok?"#0f5a3c":"#c9b98a";x.lineWidth=1.6;x.stroke();x.restore();
    const lx=this.ZX+this.ZW/2,is=Math.abs(f.son-f.bas)+" basamak "+(f.son<f.bas?"in":f.bas?"daha çık":"çık");if(ok){yaz(x,f.son+" ÷ "+n+" = "+Math.floor(f.son/n),lx,31,21,"#fff","900");yaz(x,"kalan "+f.son%n,lx,57,19,"#fff","900")}
    else{yaz(x,"her katta "+n+" basamak",lx,22,14,"#5d1b15","900");yaz(x,f.bas?"Okti "+f.bas+". basamakta":"Okti kapıda",lx,43,14,"#22314d","800");yaz(x,is,lx,63,is.length>16?14:17,"#c2410c","900")}
    // yakın plan: seçili kat; Okti yürürken onu izler
    const zf=yu?Math.min(f.kat-1,Math.floor(sf/n+(yon<0&&sf%n===0&&sf>0&&!bitis?-.01:0))):S.fl,ZX=this.ZX,ZY=this.ZY,ZW=this.ZW,ZH=this.ZH;x.save();x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(ZX+2,ZY+4,ZW,ZH,12);x.fill();x.fillStyle=zf==null?"rgba(255,253,245,.82)":zf%2===0?"#fbe3df":"#f4f7fb";x.beginPath();x.roundRect(ZX,ZY,ZW,ZH,12);x.fill();x.strokeStyle=zf==null?"#c9b98a":"#ffe066";x.lineWidth=zf==null?1.6:3;x.stroke();x.restore();
    if(zf==null){["Kulede bir kata","dokun, basamağı","burada seç."].forEach((s,i)=>yaz(x,s,ZX+ZW/2,ZY+34+i*20,14,"#5d1b15","800"));spr(x,"e_1f446",ZX+30+Math.sin(S.t/12)*4,ZY+112,34,{rot:-Math.PI/2+Math.sin(S.t/12)*.08})}
    else{const q0=this.yakin(f,zf,0),qn=this.yakin(f,zf,n),d=zf%2===0?1:-1,yb=q0.y;
      x.save();x.beginPath();x.rect(ZX+3,ZY+3,ZW-6,ZH-6);x.clip();x.fillStyle=zf%2===0?"#d8564a":"#aab6c6";x.strokeStyle=zf%2===0?"#8f2c22":"#6d7b8d";x.lineWidth=2;
      x.beginPath();x.moveTo(q0.x-d*40,yb+30);x.lineTo(q0.x-d*40,yb);x.lineTo(q0.x+d*q0.w*.5,yb);for(let j=1;j<=n;j++){const p=this.yakin(f,zf,j);x.lineTo(p.x-d*p.w*.5,p.y);x.lineTo(p.x+d*(j===n?40:p.w*.5),p.y)}x.lineTo(qn.x+d*40,yb+30);x.closePath();x.fill();x.stroke();x.restore();
      for(let j=1;j<n;j++){const p=this.yakin(f,zf,j);yaz(x,j,p.x,p.y+11,14,zf%2===0?"#fff":"#22314d","900")}
      hap(x,zf?zf+". kat":"kapı",clamp(q0.x,ZX+27,ZX+ZW-27),yb+28,14,"#22314d","#fff");if(!yu||sf-zf*n<n-3.5)hap(x,(zf+1)+". kat",clamp(qn.x,ZX+27,ZX+ZW-27),ZY+17,14,"#22314d","#fff");
      if(S.fl===zf){const p=this.yakin(f,zf,S.j);spr(x,"e_1f6a9",p.x+15,p.y-20,42)}
      if(yu||Math.floor(f.bas/n)===zf&&S.fl!=null){const p=this.yakin(f,zf,sf-zf*n);if(sf-zf*n>=-.01)oktiCiz(x,p.x-d*8,p.y+1,32,{mood:ok?"wow":"happy",hop:yu&&!bitis?S.t:ok?S.t-S.okT:0});if(yu)hap(x,String(yon>0?su:Math.ceil(sf)),clamp(p.x,ZX+24,ZX+ZW-24),clamp(p.y-52,ZY+36,ZY+ZH),15,"#1c5fa8","#fff")}}
    if(!ok&&!yu)for(const d of[-1,1]){const b=this.ok(d);x.save();if(S.fl==null)x.globalAlpha=.5;x.fillStyle="#fff7e0";x.strokeStyle="#7c5cff";x.lineWidth=2;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,11);x.fill();x.stroke();yaz(x,d<0?"▼ in":"▲ çık",b.x+b.w/2,b.y+b.h/2+1,16,"#5b3fd6","900");x.restore()}
    if(!ok)spr(x,"e_1f6a2",326+Math.sin(S.t/38)*24*a,318+Math.sin(S.t/17)*2*a,36,{yon:"w",rot:Math.sin(S.t/21)*.06*a});
    if(ok){const u=(S.t-S.okT)/150;spr(x,"e_1f6a2",ara(W+34,250,yum(u)),294+this.DY+Math.sin(S.t/17)*1.5*a,46,{yon:"w",rot:Math.sin(S.t/21)*.03*a})}
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"Bayrak tam yerinde, fener yandı!",yu&&!yu.bitti?(yon>0?"Çıkıyorum, basamakları sayıyorum…":"İniyorum, basamakları sayıyorum…"):S.fl==null?"Kaç kat biter? Kulede o kata dokun.":"Artan basamağı sağda ayarla."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function fnTur(kat,b1,bas,son,enc,o){const q=Math.floor(son/b1),k=son%b1;return Object.assign({kat,b1,bas,son,enc,a:"fener-"+b1+"-"+bas+"-"+son,ozet:son+" ÷ "+b1+" = "+q+", kalan "+k,ansTxt:son+" ÷ "+b1+" = "+q+", kalan "+k,celebMs:3000},o)}
OYUN.fenertf={sinif:4,uret(r){for(let d=0;d<3000;d++){const b1=ri(r,5,6),n1=b1*ri(r,3,4)+ri(r,2,b1-1),e2=ri(r,11,19),n2=n1+e2,e3=ri(r,13,24),n3=n2-e3,b4=ri(r,7,9),n4=b4*ri(r,6,7)+ri(r,2,b4-2);
      if(n2>=8*b1||n2<6*b1||n2%b1===0||n2%b1===n1%b1||n3<b1*2||n3%b1===0||n3%b1===n2%b1||e2%b1===0||e3%b1===0)continue;
      return[fnTur(8,b1,0,n1,0,{t:"Kalanlı bölme",q:"Fenerin her katında "+b1+" basamak var. Okti "+n1+" basamak çıkınca nerede olur? Bayrağı oraya dik.",hint:ek(b1,"er")+" say: kaç kat tam biter, kaç basamak artar?"}),
        fnTur(8,b1,n1,n2,n1,{t:"Kalanlı bölme",q:"Okti oradan "+e2+" basamak daha çıkacak. Yeni yerini bul, bayrağı taşı.",hint:"Önce toplam kaç basamak çıkmış olacağını bul, sonra "+ek(b1,"e")+" böl."}),
        fnTur(8,b1,n2,n3,n2,{t:"Kalanlı bölme",q:"Okti bu kez "+e3+" basamak inecek. Hangi katta, hangi basamakta durur?",hint:"Yerden kaç basamak yukarıda kalır? İçinde kaç tane "+b1+" var?"}),
        fnTur(8,b4,0,n4,0,{t:"Kalan bölenden küçük",q:"Yandaki fenerin her katında "+b4+" basamak var. Okti "+n4+" basamak çıkınca nerede durur?",hint:n4+" içinde kaç tane "+b4+" var? Artan "+ek(b4,"den")+" küçük olmalı."}),
        fnTur(8,6,0,33,0,{t:"Kalanlı bölme",q:"Okti 33 basamak çıkınca nerede olur?",hint:"6'şar say."})]}throw new Error("fener yok")},
  spec:F=>Object.assign({},FN,{bg:(x,W,H)=>{x.fillStyle="#33508c";x.fillRect(0,0,W,H)}})};
Z.denet.fenertf=f=>{const q=Math.floor(f.son/f.b1);return f.son<0||f.son%f.b1===0||q>=f.kat||f.bas>=f.kat*f.b1?"fener "+f.son+"/"+f.b1+" kat "+f.kat:""};
gorev("fenertf","Okti'nin varacağı kata ve basamağa bayrak dik");

// =====================================================================================
// 9) SAĞLAMA MAKİNESİ (sagla, 30 Ocak): bölmede sağlama. zb5'teki "sepet kartı" motorundan ayrıldı (madde 18).
//    Yeni: dişlili inci makinesi. Bölme cümlesindeki yuvalara sayılı dişliler takılır (bölünen ÷ bölen = bölüm kalan …).
//    Tamam'da makine bölmeyi geri çevirir: her dönüşte bir sütun inci (bölen kadar), bölüm kadar sütun, sonunda kalan inciler.
//    Bölünen kadar inci çıkmazsa eksik ya da fazla görünür; kalan bölenden büyükse artan sütun ötekilerden uzun kalır.
//    Turlar bağlı: aynı inciler iki farklı bölenle → sipariş iki katı → biraz daha büyük, üç dişli de çocuğun.
// =====================================================================================
const SG={W:380,H:372,AD:["bölen","bölüm","kalan"],SOZ:["her sütunda","sütun","artan"],
  // siparişin incileri baştan camda yığın durur: üst üste, düzensiz sıra (sütun saymakla cevap çıkmaz)
  yigin(T){for(let s=24;s>14;s-=.5){const L=[],k0=Math.floor(306/s);let n=k0,k=T,j=0;while(k>0&&n>0){for(let i=0;i<Math.min(n,k);i++)L.push({x:190+(i-(n-1)/2)*s,y:244-s/2-j*s*.866});k-=n;n--;j++}if(k<=0&&s+(j-1)*s*.866<=128)return{s,L}}return{s:14,L:[]}},
  kopuk(x,x0,x1,cy,rr,t,sus){const n=Math.max(2,Math.round((x1-x0)/13));x.save();for(const kat of sus!=null?[sus]:[1,0]){x.fillStyle=kat?"#f08a24":"#f4fbff";for(let i=0;i<=n;i++){x.beginPath();x.arc(ara(x0,x1,i/n),cy+Math.sin(i*2.1+t*.09)*3,rr*(.9+.12*Math.sin(i*1.7))+kat*2,0,PI2);x.fill()}}x.restore();if(sus==null)yaz(x,"?",(x0+x1)/2,cy+1,24,"#d96c0a","900")},
  yuva(i){return{x:[122,204,318][i],y:38,r:25}},
  raf(f,i){const n=f.dis.length,ar=Math.min(66,356/n);return{x:190-(n-1)*ar/2+i*ar,y:293}},
  dizen(n,hb){n=Math.max(n,3);let e=null;for(let m=1;m<=3;m++){const pit=Math.min(m*20+9,334/n),s=Math.min(20,140/Math.ceil(hb/m),(pit-(m>1?2.4:3))/m);if(!e||s>e.s+1)e={m,s,pit}}return e},
  deger(f,S,i){return f.sabit[i]!=null?f.sabit[i]:S.y[i]!=null?f.dis[S.y[i]]:null},
  bosYuva(f,S){for(let i=0;i<3;i++)if(this.deger(f,S,i)==null)return i;return-1},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.y=[null,null,null];S.ak=f.sabit.findIndex(v=>v==null);S.cal=null;S.yg=null;S.okT=null;S.kb=[];S.don=0;S.dp=f.dis.map((_,i)=>{const p=this.raf(f,i);return{x:p.x,y:p.y}});
    A.btn("↩ Sök",()=>{if(S.locked||(S.cal&&!S.cal.bitti))return;S.y=[null,null,null];S.ak=this.bosYuva(f,S);S.cal=null;S.msg=null});
    A.btn("Tamam",()=>{if(S.locked||(S.cal&&!S.cal.bitti))return;if(this.bosYuva(f,S)>=0){soyle(S,"Makine eksik dişliyle çalışmaz. Boş yuvayı doldur.");return}
      const b1=this.deger(f,S,0),q1=this.deger(f,S,1),k1=this.deger(f,S,2);S.msg=null;{let rem=f.T;const kol=[];for(let k=0;k<q1;k++){const n=Math.min(b1,rem);kol.push(n);rem-=n}const ka=Math.min(k1,rem);rem-=ka;const tp=b1*q1+k1;S.cal={t0:S.t,b1,q1,k1,kol,ka,rem,top:tp,dogru:tp===f.T&&k1<b1,sure:clamp(110/q1,8,20),bitti:false}}},"")},
  down(p,S){const f=S.f;if(S.locked||(S.cal&&!S.cal.bitti))return;
    for(let i=0;i<3;i++){const q=this.yuva(i);if(Math.hypot(p.x-q.x,p.y-q.y)>q.r+7)continue;if(f.sabit[i]!=null){soyle(S,"Bu dişli makineye sabit. Öteki yuvaları doldur.");return}S.cal=null;S.msg=null;S.ak=i;if(S.y[i]!=null)S.y[i]=null;ses("pop");return}
    for(let i=0;i<f.dis.length;i++){const q=this.raf(f,i);if(S.y.includes(i)||!hit(p,{x:q.x-30,y:q.y-32,w:60,h:62}))continue;S.cal=null;S.msg=null;let h=S.ak;if(h<0||f.sabit[h]!=null||S.y[h]!=null)h=this.bosYuva(f,S);if(h<0){soyle(S,"Yuvalar dolu. Önce bir dişliyi sök.");return}S.y[h]=i;S.ak=this.bosYuva(f,S);ses("pop");return}},
  disli(x,cx,cy,s,v,rot,o){o=o||{};x.save();x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.ellipse(cx+1,cy+s*.06+1,s*.47,s*.47,0,0,PI2);x.fill();x.restore();spr(x,"e_2699",cx,cy,s,{rot});x.save();x.fillStyle=o.sabit?"#ffe8a3":"#fff";x.beginPath();x.arc(cx,cy,s*.27,0,PI2);x.fill();x.strokeStyle=o.sabit?"#b98420":"#7c6cf0";x.lineWidth=2;x.stroke();x.restore();yaz(x,v,cx,cy+1,s*.36,"#22314d","900")},
  inci(x,px,py,s,altin){spr(x,"e_26aa",px,py,s);if(altin){x.save();x.globalAlpha*=.5;x.fillStyle="#ff9d2e";x.beginPath();x.arc(px,py,s*.48,0,PI2);x.fill();x.restore()}},
  draw(x,S,A){if(gosteriBitti(S,S.cal)){S.cal=null;S.msg=null}const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,c=S.cal,a=azHareket()?.3:1,T=f.T,el=c?S.t-c.t0-26:0;
    const bitK=c?c.q1*c.sure+c.k1*2+34:0;
    if(c&&!c.bitti&&el>bitK){c.bitti=true;if(c.top===T&&c.k1<c.b1){S.okT=S.t;kabarcik(S,190,110,6);f.ansTxt=c.b1+" × "+c.q1+" + "+c.k1+" = "+T;A.done()}
      else{soyle(S,c.top<T?"Makine durdu ama inciler bitmedi.":c.top>T?"İnciler yetmedi, dizi yarım kaldı.":"Artan inciler bir sütun daha dolduruyor.");A.fail()}}
    const calis=c&&!c.bitti||ok;S.don+=(calis?.05:.008)*a;
    // makinenin gövdesi: metal panel, cıvatalar, yanlarda dönen dişliler, lamba
    kum(x,W,262,66);
    const dg=x.createLinearGradient(0,0,14,0);dg.addColorStop(0,"#5f7499");dg.addColorStop(.5,"#9fb0cc");dg.addColorStop(1,"#5f7499");[5,361].forEach(px=>{x.save();x.translate(px,0);x.fillStyle=dg;x.fillRect(0,78,14,182);x.strokeStyle="#2f3e5a";x.lineWidth=2;x.strokeRect(0,78,14,182);x.restore()});
    x.fillStyle="rgba(214,240,252,.34)";x.fillRect(19,84,342,164);x.fillStyle="rgba(255,255,255,.28)";x.beginPath();x.moveTo(40,84);x.lineTo(70,84);x.lineTo(34,248);x.lineTo(19,248);x.lineTo(19,180);x.closePath();x.fill();
    x.save();const mg=x.createLinearGradient(0,4,0,84);mg.addColorStop(0,"#7f93b5");mg.addColorStop(.5,"#5f7499");mg.addColorStop(1,"#475a7c");x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(8,8,W-14,80,14);x.fill();x.fillStyle=mg;x.beginPath();x.roundRect(5,4,W-10,80,14);x.fill();x.strokeStyle="#2f3e5a";x.lineWidth=2.5;x.stroke();x.fillStyle="#cfd8e6";[[15,14],[W-15,14],[15,74],[W-15,74]].forEach(q=>{x.beginPath();x.arc(q[0],q[1],3.4,0,PI2);x.fill()});x.restore();
    const lam=ok?"#4ade80":c&&c.bitti?"#ff7a1a":calis||Math.sin(S.t/20)>0?"#ffe066":"#93a3bd";x.save();x.fillStyle=lam;if(ok||c)x.shadowColor=lam,x.shadowBlur=12;x.beginPath();x.arc(359,38,8,0,PI2);x.fill();x.restore();
    yaz(x,T,48,39,26,"#fff","900");yaz(x,"inci",48,65,15,"#fff","800");if(ok){yaz(x,"÷",84,39,22,"#ffe8a3","900");yaz(x,"=",163,39,22,"#ffe8a3","900");yaz(x,"kalan",262,39,17,"#ffe8a3","900")}
    for(let i=0;i<3;i++){const q=this.yuva(i),v=this.deger(f,S,i),akt=!c&&S.ak===i&&v==null;x.save();x.fillStyle="#26334d";x.beginPath();x.arc(q.x,q.y,q.r,0,PI2);x.fill();x.strokeStyle=akt?"#ffe066":"#a9b8d1";x.lineWidth=akt?3.4+Math.sin(S.t/9)*.8:2;if(v==null)x.setLineDash([5,4]);x.stroke();x.restore();if(v==null)yaz(x,"?",q.x,q.y+1,20,"#ffe066","900");else if(f.sabit[i]!=null)this.disli(x,q.x,q.y,50,v,(i%2?-1:1)*S.don,{sabit:1});yaz(x,(ok?this.AD:this.SOZ)[i],q.x,74.5,14,"#fff","800")}
    // inci bölmesi
    const TY=244,TX=22;x.save();const tg=x.createLinearGradient(0,TY,0,TY+24);tg.addColorStop(0,"#8ba0c2");tg.addColorStop(1,"#475a7c");x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(7,TY+4,W-12,23,8);x.fill();x.fillStyle=tg;x.beginPath();x.roundRect(4,TY,W-8,23,8);x.fill();x.strokeStyle="#2f3e5a";x.lineWidth=2;x.stroke();x.restore();
    if(!S.yg)S.yg=this.yigin(T);const yg=S.yg;if(!c||el<0)yg.L.forEach((p,i)=>{const u=c?yum((el+26-(i%9))/17):0;if(u<1)this.inci(x,ara(p.x,190+(p.x-190)*.2,u),ara(p.y+Math.sin(S.t*.07+i*1.3)*1.3*a,94,u),yg.s*(1-.5*u))});
    if(c&&el>=0){const fz=c.rem>0?2:0,N=c.kol.length+(c.k1?1:0),hb=Math.max(c.b1,c.k1),{m,s,pit}=this.dizen(N+fz,hb),x0=190-pit*(N+fz)/2+pit/2,ix=(k,i)=>x0+k*pit+(i%m-(m-1)/2)*s,iy=i=>TY-s*(Math.floor(i/m)+.5),
        tepsi=(k,n)=>{if(m<2)return;const h=Math.ceil(n/m)*s;x.fillStyle="rgba(255,255,255,.34)";x.beginPath();x.roundRect(x0+k*pit-m*s/2-.4,TY-h-2,m*s+.8,h+2,5);x.fill()};
      let kafa=x0,yar=-1;for(let k=0;k<c.q1;k++){const e=el-k*c.sure;if(e<0)break;kafa=x0+k*pit;tepsi(k,c.b1);if(c.kol[k]<c.b1&&yar<0)yar=k;for(let i=0;i<c.kol[k];i++){const u=clamp((e-i*c.sure/c.b1*.7)/9,0,1);if(u<=0)break;const hy=iy(i),zp=ok?-Math.abs(Math.sin((S.t-S.okT)/8+k*.5))*5*a:0;this.inci(x,ix(k,i),ara(98,hy,u*u)+zp,s)}
        if(c.dogru&&e>c.sure*.8)yaz(x,(k+1)*c.b1,x0+k*pit,TY+13,14,"#fff","900")}
      const e2=el-c.q1*c.sure;if(e2>0&&c.k1){kafa=x0+c.q1*pit;if(c.ka<c.k1&&yar<0)yar=c.q1;for(let i=0;i<c.ka;i++){const u=clamp((e2-i*2)/9,0,1);if(u<=0)break;const hy=iy(i),zp=ok?-Math.abs(Math.sin((S.t-S.okT)/8+c.q1*.5))*5*a:0;this.inci(x,ix(c.q1,i),ara(98,hy,u*u)+zp,s,true)}if(c.dogru&&e2>8)yaz(x,"+"+c.k1,kafa,TY+13,14,"#ffd08a","900")}
      // yanlış: dizilmeyen inciler ya da yarım kalan sütunlar köpük içinde kalır; kaç inci olduğu sayılamaz
      if(!c.dogru){if(fz)this.kopuk(x,x0+(N+.1)*pit,x0+(N+.9)*pit,TY-34,24,S.t*a);else if(yar>=0){const x1=x0+(N-1)*pit;{const yk=Math.max(Math.ceil(hb/m)*s,30),nq=Math.max(1,Math.round(yk/26)),r3=clamp(m*s/2+4,17,30),xa=x0+yar*pit,xb=Math.max(x1,xa+1);for(const kt of[1,0])for(let q=0;q<nq;q++)this.kopuk(x,xa,xb,TY-r3+2-(nq>1?q*Math.max(0,Math.min(yk,146)-2*r3+6)/(nq-1):0),r3,S.t*a+q*9,kt);yaz(x,"?",(xa+xb)/2,TY-Math.min(yk,146)/2,28,"#d96c0a","900")}}
        else if(c.bitti)yanki(x,S,()=>{x.strokeStyle="#ff3d00";x.lineWidth=3;x.beginPath();const h=Math.ceil(c.k1/m)*s;x.roundRect(x0+c.q1*pit-m*s/2-s*.12,TY-h-1,m*s+s*.24,h+2,6);x.stroke()})}
      if(!c.bitti){x.fillStyle="#475a7c";x.fillRect(kafa-9,82,18,12);x.fillStyle="#2f3e5a";x.fillRect(kafa-12,92,24,5)}}
    // raf ve dişliler
    if(!ok){x.save();x.fillStyle="#8a5526";x.beginPath();x.roundRect(8,313,W-16,7,3);x.fill();x.restore()}
    else hap(x,c.b1+" × "+c.q1+" + "+c.k1+" = "+T+" inci",W/2,294,18,"#1f7a55","#fff");
    f.dis.forEach((v,i)=>{const k=S.y.indexOf(i),r2=this.raf(f,i),q=k>=0?this.yuva(k):r2,p=S.dp[i];p.x+=(q.x-p.x)*.24;p.y+=(q.y-p.y)*.24;if(ok&&k<0)return;this.disli(x,p.x,p.y,k>=0?50:46,v,k>=0?(k%2?-1:1)*S.don:Math.sin(S.t/24+i)*.22*a)});
    kabarcikCiz(x,S);
    const bs=this.bosYuva(f,S);
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"Sağlama tamam, bütün inciler dizildi!",c&&!c.bitti?"Makine incileri diziyor…":bs<0?"Üç yuva da dolu. Makine diziyi kuracak.":["Bir sütunda kaç inci olsun?","Kaç sütun dolar?","Kaç inci artar?"][bs]+" Dişlisini tak."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
// geçerli takışlar: b × q + k = T ve k < b (b ile q yer değiştirebilir, aynı çözüm sayılır)
function sgCozum(T,dis,sabit){const L=[],n=dis.length;const dene=(i,y,kul)=>{if(i===3){if(y[0]*y[1]+y[2]===T&&y[2]<y[0])L.push(y.slice());return}if(sabit[i]!=null){dene(i+1,y.concat(sabit[i]),kul);return}for(let j=0;j<n;j++)if(!kul.includes(j))dene(i+1,y.concat(dis[j]),kul.concat(j))};dene(0,[],[]);const S0=new Set(L.map(y=>[Math.min(y[0],y[1]),Math.max(y[0],y[1]),y[2]].join("-")));return S0.size}
function sgTur(r,T,b1,q1,k1,sabit,n,yakin,o){for(let d=0;d<900;d++){const K=[];[b1,q1,k1].forEach((v,i)=>{if(sabit[i]==null)K.push(v)});if(new Set(K).size!==K.length)throw new Error("aynı dişli");const Y=yakin.filter(v=>v>0&&v<=12);while(K.length<n){const v=Y.length?Y.shift():ri(r,1,12);if(!K.includes(v))K.push(v)}
    if(sgCozum(T,K,sabit)!==1){if(d>200)yakin=[];continue}return Object.assign({T,dis:karis(r,K),sabit,coz:[b1,q1,k1],a:"sagla-"+T+"-"+b1+"-"+q1+"-"+k1,ansTxt:b1+" × "+q1+" + "+k1+" = "+T,celebMs:3000},o)}throw new Error("dişli yok")}
OYUN.sagla={sinif:4,uret(r){for(let d=0;d<3000;d++){const b1=ri(r,4,6),q1=ri(r,5,8),k1=ri(r,1,b1-1),T=b1*q1+k1,b2=ri(r,3,9),q2=Math.floor(T/b2),k2=T%b2;if(b2===b1||k2<1||q2<3||q2>12||k1===q1||k2===q2||q1-1===k1||k1+b1>12)continue;
      const T3=2*T,k3=ri(r,1,5),C3=[];for(let b=6;b<=12;b++)if((T3-k3)%b===0){const q=(T3-k3)/b;if(q>=6&&q<=12&&q!==b&&Math.min(b,q)<=7)C3.push([b,q])}if(!C3.length||T3>80)continue;const c3=sec(r,C3);
      const T4=T3+ri(r,7,18),C4=[];if(T4>90)continue;for(let b=6;b<=12;b++)for(let q=6;q<=12;q++){const k=T4-b*q;if(b!==q&&Math.min(b,q)<=7&&k>=2&&k<Math.min(b,q))C4.push([b,q,k])}if(!C4.length)continue;const c4=sec(r,C4);
      try{return[sgTur(r,T,b1,q1,k1,[b1,null,null],5,[q1-1,k1+b1,q1+1],{t:"Bölmenin sağlaması",q:"Makine yığındaki incileri "+b1+" incilik sütunlara dizecek. Kaç sütun dolar, kaç inci artar? Dişlileri tak.",hint:ek(b1,"er")+" say, "+ek(T,"i")+" geçmeden dur. Kaç kez saydın, kaç arttı?"}),
          sgTur(r,T,b2,q2,k2,[b2,null,null],5,[q2-1,k2+b2,q2+1],{t:"Bölmenin sağlaması",q:"Aynı inciler bu kez "+b2+" incilik sütunlara dizilecek. Sütun ve artan dişlilerini bul, tak.",hint:"Artan inciler bir sütunu doldurmaz: burada "+ek(b2,"den")+" az olur."}),
          sgTur(r,T3,c3[0],c3[1],k3,[null,null,k3],5,[c3[0]+1,c3[1]-1,c3[1]+1],{t:"Bölen ve bölümü bulma",q:"Sipariş iki katına çıktı, "+k3+" inci artacak. Bir sütunda kaç inci, toplam kaç sütun olsun?",hint:"Önce artanı ayır. Geriye kalan inciler sütunlara tam dizilir."}),
          sgTur(r,T4,c4[0],c4[1],c4[2],[null,null,null],6,[c4[1]-1,c4[0]+1,c4[2]+1],{t:"Bölmenin sağlaması",q:"Son sipariş "+T4+" inci. Üç dişliyi de sen seç: artan inciler bir sütunu doldurmasın.",hint:ek(T4,"e")+" yakın bir çarpım bul, eksik kalanı üçüncü yuvaya tak."}),
          sgTur(r,38,5,7,3,[5,null,null],5,[6,8],{t:"Bölmenin sağlaması",q:"38 inci 5'e bölünmüş. Bölüm ve kalan dişlilerini tak.",hint:"5'er say."})]}catch(e){continue}}throw new Error("sipariş yok")},
  spec:F=>Object.assign({},SG,{bg:denizBg})};
Z.denet.sagla=f=>{const c=sgCozum(f.T,f.dis,f.sabit);const y=f.coz;return c!==1?"çözüm "+c:y[0]*y[1]+y[2]!==f.T||y[2]>=y[0]?"yanlış çözüm":f.T>99||f.dis.some(v=>v<1||v>12)?"sınır":""};
gorev("sagla","Dişlileri tak, makine bölmenin sağlamasını yapsın");

// =====================================================================================
// 10) BALON BALIĞI (pbal1, 1. sınıf 20 Ocak; pbal2, 2. sınıf 15 Ocak): yalnız sahne boyu.
//     Yanlıştan sonra ipucu kutusu açılınca Tamam ekranın altına taşıyordu (360×640'ta 653 ve 684 px). İkisinde de alttaki kum kısaldı,
//     su ve içindekiler (sayı şeridi, balık, Hedef tabelası, uyarı kutusu) Ajan 4'ün kurduğu yerde kaldı.
//     pbal1: kum şeridi zb4'ün boyundan geliyor (YAMA.pbal1.H 356 → 340).
//     pbal2: kum şeridi sayfanın toca2 katmanından geliyor (ext 122 → 68, Okti 106 → 62 birim); tuval boyu açılışta ona göre verilir.
//     (Suyu kısaltmak denendi: "Hamle hakkın bitti" kutusu Hedef tabelasını örtüyordu.)
// =====================================================================================
try{const Y=window.zb4Oyun&&window.zb4Oyun.YAMA;if(Y){if(Y.pbal1&&Y.pbal1.H===356)Y.pbal1.H=340;
  const e0=ENGINES.pbal2,KISA={ext:68,ow:62,ox:44};let ay=null,org=null; // ay: toca2'nin pbal2 ayarı, org: özgün ölçüleri
  if(Y.pbal2&&Y.pbal2.H===270&&typeof e0==="function")ENGINES.pbal2=function(area){
    let ac=false;try{ac=+store.grade===2&&ocakMi(game.date)}catch(e){}
    if(ay)Object.assign(ay,ac?KISA:org);
    if(!ac)return e0.call(this,area);
    const mc=window.makeCanvas;window.makeCanvas=function(a,W,H){return mc(a,W,Math.min(H,270+KISA.ext))};
    let son;try{son=e0.call(this,area)}finally{window.makeCanvas=mc}
    try{if(!ay){const c=area.querySelector("canvas"),o=c&&c.getContext("2d")._toca2;if(o&&o.ext===122){ay=o;org={ext:o.ext,ow:o.ow,ox:o.ox};Object.assign(o,KISA)}}}catch(e){zbErr("pbal2 şerit",e)}
    return son}}}catch(e){zbErr("pbal boyu",e)}

// =====================================================================================
// SON) KAYIT: turlar yalnız oyun açılırken (startPlay sürerken) verilir; gün sırası hesabına girmez
// =====================================================================================
const ocakMi=ds=>String(ds||"").slice(5,7)==="01";
const benim=(g,ds,id)=>{const o=OYUN[id];return !!(o&&!Z.kapali[id]&&ocakMi(ds)&&+g===o.sinif)};
const ONB={};
function turlar(g,ds,id){const key=g+"|"+ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|zb8"));const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length<4)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._zb8=id;f.keepOrder=1;f.lvl=["E","E","N","N","F"][i]});ONB[key]=JSON.stringify(F)}
  return JSON.parse(ONB[key])}
Z.turlar=turlar;Z.OYUN=OYUN;
let AC=0; // >0: startPlay sürüyor
{const _sp=startPlay;startPlay=function(){AC++;try{return _sp.apply(this,arguments)}finally{AC--}}}
{const _d2=dailyFacts2;dailyFacts2=function(g,ds,id){const F=_d2.apply(this,arguments);if(!AC||!benim(g,ds,id))return F;
  try{const B=turlar(+g,String(ds),id),Y=Array.isArray(F)?F.slice():[];for(let i=0;i<4;i++)Y[i]=B[i];
    if(!Y[4]){Y[4]=B[4]||kopya(B[3]);Y[4].fin=true;Y[4].lvl="F"}
    return Y}catch(e){zbErr("tur "+id,e);Z.kapali[id]=1;return F}}}
Object.keys(OYUN).forEach(id=>{const eski=ENGINES[id];if(typeof eski!=="function")return;
  ENGINES[id]=function(area){
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._zb8===id)}catch(e){}
    if(bizim){try{try{if(window.zb2&&window.zb2.BOS_TAMAM)delete window.zb2.BOS_TAMAM[id]}catch(_){} // boş Tamam'ı yeni sahne kendisi karşılar
        const sp=guvenli(OYUN[id].spec(game.facts.filter(f=>f&&f._zb8===id)),id);return sbEngine(sp)(area)}
      catch(e){zbErr("motor "+id,e);Z.kapali[id]=1;try{area.innerHTML="";game.facts=dailyFacts2(store.grade,game.date,id)}catch(_){}}}
    return eski.call(this,area)}});
}catch(e){zbErr("katman",e)}
})();
