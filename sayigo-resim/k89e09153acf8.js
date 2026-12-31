/* =====================================================================================
   SAYIGO · DÜZELTİCİ KATMANI 3 · tarama_zb16.js (25 Aralık 2026)
   Ocak 2027: Ahtapot Aileleri (aile2-4) ve Sayı Üçgeni (aile) yeniden yazıldı. Kanıt: duzelt/KANIT16.md
   Tek IIFE, tek global (window.zb16Oyun). window.zb16Oyun.kapali[id] doluysa o oyun ESKİ hâliyle açılır.
   Katmanlardan SONRA yüklenir; başka oyuna, gün sırasına ve 5. tura dokunmaz. Turlar yalnız startPlay sürerken yazılır.
   duzelt/z16/*.js parçalarından duzelt/yap16.py ile birleştirilir: düzeltme parçada yapılır.
   ===================================================================================== */
;(function(){
"use strict";
if(window.zb16Oyun)return; /* dikkat: window.zb16 adı kullanılmaz (<script id="zb16"> etiketiyle çakışır) */
const Z=window.zb16Oyun={surum:"25.12-16",hata:[],kapali:{},hepAcik:false};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("zb16 "+yer,e)}catch(_){}};
try{
if(typeof ENGINES==="undefined"||typeof sbEngine!=="function"||typeof dailyFacts2!=="function"||typeof startPlay!=="function")throw new Error("çekirdek bulunamadı");

// =====================================================================================
// 0) ORTAK YARDIMCILAR (zb7 yardımcılarının kopyası; katman bağımsız çalışsın diye)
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

// =====================================================================================
// 0b) KUŞBAKIŞI DENİZ: su yüzeyi, ada, pusula, üstten görünen tekne (denetim: tekne su altında duramaz)
// =====================================================================================
const YV=[[0,-1],[1,0],[0,1],[-1,0]]; // 0 yukarı (kuzey), 1 sağ (doğu), 2 aşağı (güney), 3 sol (batı)
const YH={U:0,R:1,D:2,L:3};
const mod4=v=>((v%4)+4)%4;
// yukarıdan bakılan deniz: kayan dalga çizgileri
function kusBg(x,W,H,t){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#5ccdf0");g.addColorStop(.55,"#37aee1");g.addColorStop(1,"#2596d1");x.fillStyle=g;x.fillRect(0,0,W,H);
  const a=azHareket()?0:1;x.save();x.lineCap="round";x.lineWidth=2.2;for(let j=0;j<9;j++)for(let i=-1;i<6;i++){const X=i*80+(j%2)*40+Math.sin(t/64+j*1.3)*8*a,Y=16+j*38+Math.sin(t/42+i*2+j)*2.2*a,al=.17+.1*Math.sin(t/36*a+i*1.7+j*2.3);
    x.strokeStyle="rgba(255,255,255,"+al.toFixed(3)+")";x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+6,Y+5,X+12,Y);x.quadraticCurveTo(X+18,Y+5,X+24,Y);x.stroke()}x.restore()}
// kum ada: sığ su, köpük, kum. o: {cim, uyari}
function ada(x,cx,cy,rx,ry,se,t,o){o=o||{};const n=1+(azHareket()?0:Math.sin(t/32+se)*.02);
  const yol=(k,dy)=>{x.beginPath();for(let i=0;i<=36;i++){const q=i/36*PI2,r=k*(1+.06*Math.sin(3*q+se)+.04*Math.sin(5*q+se*2.3)),X=cx+Math.cos(q)*rx*r,Y=cy+(dy||0)+Math.sin(q)*ry*r;if(i)x.lineTo(X,Y);else x.moveTo(X,Y)}x.closePath()};
  x.save();yol(1.36*n);x.fillStyle="rgba(170,245,240,.32)";x.fill();yol(1.16*n);x.fillStyle="rgba(240,255,255,.78)";x.fill();yol(1.02,2.5);x.fillStyle="#c99f5e";x.fill();
  yol(1);const g=x.createLinearGradient(0,cy-ry,0,cy+ry);g.addColorStop(0,"#fdeec6");g.addColorStop(1,"#e8c98a");x.fillStyle=g;x.fill();
  if(o.cim){yol(.62);x.fillStyle="#a6d977";x.fill()}
  if(o.uyari){yol(1.16);x.strokeStyle="rgba(255,122,26,"+(.55+.45*Math.sin(t/8))+")";x.lineWidth=3.5;x.stroke()}x.restore()}
// yüzen pusula: pirinç kasa, beyaz kadran, kırmızı uçlu ibre (kırmızı uç aci yönünü gösterir). o: {halka, al}
function pusulaCiz(x,cx,cy,R,aci,o){o=o||{};x.save();if(o.al!=null)x.globalAlpha*=o.al;
  x.fillStyle="rgba(8,60,100,.25)";x.beginPath();x.arc(cx+1,cy+3,R+1,0,PI2);x.fill();
  if(o.halka){x.strokeStyle=o.halka;x.lineWidth=4.5;x.beginPath();x.arc(cx,cy,R+3,0,PI2);x.stroke()}
  const g=x.createLinearGradient(cx-R,cy-R,cx+R,cy+R);g.addColorStop(0,"#ffe390");g.addColorStop(.5,"#e2a833");g.addColorStop(1,"#a96c14");x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,PI2);x.fill();
  x.fillStyle="#fffdf4";x.beginPath();x.arc(cx,cy,R*.8,0,PI2);x.fill();x.strokeStyle="#b98a3a";x.lineWidth=1.4;x.beginPath();for(let k=0;k<4;k++){const q=k*Math.PI/2;x.moveTo(cx+Math.sin(q)*R*.64,cy-Math.cos(q)*R*.64);x.lineTo(cx+Math.sin(q)*R*.78,cy-Math.cos(q)*R*.78)}x.stroke();
  x.translate(cx,cy);x.rotate(aci);x.fillStyle="#e5323b";x.beginPath();x.moveTo(0,-R*.74);x.lineTo(R*.24,0);x.lineTo(-R*.24,0);x.closePath();x.fill();x.fillStyle="#8d99b0";x.beginPath();x.moveTo(0,R*.6);x.lineTo(R*.2,0);x.lineTo(-R*.2,0);x.closePath();x.fill();
  x.fillStyle="#5c3a12";x.beginPath();x.arc(0,0,R*.13,0,PI2);x.fill();x.restore()}
// üstten görünen tekne, burnu aci yönünde (0 = yukarı). L: boy. o: {dis:[koyu,açık], ic, iz (0..1), lamba, top (su topu)}
function tekneYol(x){x.beginPath();x.moveTo(0,-30);x.bezierCurveTo(11,-22,15,-9,15,5);x.lineTo(14,23);x.quadraticCurveTo(13,28,8,28);x.lineTo(-8,28);x.quadraticCurveTo(-13,28,-14,23);x.lineTo(-15,5);x.bezierCurveTo(-15,-9,-11,-22,0,-30);x.closePath()}
function tekneUst(x,cx,cy,aci,L,o){o=o||{};const k=L/58,dis=o.dis||["#c62f3a","#ff7466"];x.save();x.translate(cx,cy);
  x.save();x.translate(2,4);x.rotate(aci);x.scale(k*1.03,k*1.03);tekneYol(x);x.fillStyle="rgba(6,50,90,.3)";x.fill();x.restore();
  x.rotate(aci);x.scale(k,k);
  if(o.iz){x.save();x.strokeStyle="rgba(255,255,255,"+(.75*o.iz)+")";x.lineCap="round";[[7,3.2],[14,2.4],[21,1.6]].forEach((q,i)=>{x.lineWidth=q[1];x.beginPath();x.moveTo(-6-i*2.4,30+q[0]);x.quadraticCurveTo(0,26+q[0],6+i*2.4,30+q[0]);x.stroke()});x.lineWidth=2.4;x.beginPath();x.moveTo(-13,-6);x.quadraticCurveTo(-21,14,-23,34);x.moveTo(13,-6);x.quadraticCurveTo(21,14,23,34);x.stroke();x.restore()}
  // kıç motoru
  x.fillStyle="#3b4252";x.beginPath();x.roundRect(-4.5,25,9,9,3);x.fill();
  // gövde, küpeşte, güverte
  let g=x.createLinearGradient(-15,0,15,0);g.addColorStop(0,dis[0]);g.addColorStop(.45,dis[1]);g.addColorStop(1,dis[0]);tekneYol(x);x.fillStyle=g;x.fill();x.strokeStyle="rgba(60,10,20,.35)";x.lineWidth=1;x.stroke();
  x.save();x.scale(.8,.83);x.translate(0,-.5);tekneYol(x);x.fillStyle=o.ic||"#fff1d8";x.fill();x.clip();x.strokeStyle="rgba(170,120,60,.45)";x.lineWidth=1.3;x.beginPath();for(let i=-3;i<=3;i++){x.moveTo(i*4.4,-30);x.lineTo(i*4.4,30)}x.stroke();
  x.fillStyle="rgba(255,255,255,.55)";x.beginPath();x.moveTo(-16,-10);x.lineTo(0,-32);x.lineTo(16,-10);x.quadraticCurveTo(0,-16,-16,-10);x.fill();x.restore();
  // ön cam
  x.strokeStyle="#8fd6ff";x.lineWidth=3.4;x.lineCap="round";x.beginPath();x.moveTo(-9.5,-6);x.quadraticCurveTo(0,-12.5,9.5,-6);x.stroke();x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=1.1;x.beginPath();x.moveTo(-7,-8);x.quadraticCurveTo(-3,-10.6,1,-10.8);x.stroke();
  if(o.top){x.fillStyle="#495267";x.beginPath();x.roundRect(-3.6,-33,7.2,17,3);x.fill();x.fillStyle="#ffd43b";x.beginPath();x.roundRect(-4.6,-35,9.2,5,2);x.fill();x.fillStyle="#2f3648";x.beginPath();x.arc(0,-15,5.4,0,PI2);x.fill()}
  if(o.lamba)[[1,"#25c26e"],[-1,"#ff4f5e"]].forEach(q=>{x.fillStyle="rgba(255,255,255,.95)";x.beginPath();x.arc(q[0]*14.5,-1,5.2,0,PI2);x.fill();x.fillStyle=q[1];x.beginPath();x.arc(q[0]*14.5,-1,3.9,0,PI2);x.fill();x.fillStyle="rgba(255,255,255,.75)";x.beginPath();x.arc(q[0]*14.5-1.2,-2.2,1.2,0,PI2);x.fill()});
  x.restore()}
// yüzen yol: P noktaları boyunca turuncu beyaz küçük şamandıralar. bos: [{x,y,r}] çevresinde çizilmez
function yuzenYol(x,P,t,bos){x.save();x.strokeStyle="rgba(255,255,255,.6)";x.lineWidth=1.6;x.beginPath();P.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.stroke();
  const a=azHareket()?0:1;let art=0,n=0;for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1],L=Math.hypot(B.x-A.x,B.y-A.y);let s=art;for(;s<L;s+=12.4,n++){const X=A.x+(B.x-A.x)*s/L,Y=A.y+(B.y-A.y)*s/L+Math.sin(t/20+n*.9)*.8*a;if(bos&&bos.some(b=>Math.hypot(b.x-X,b.y-Y)<b.r))continue;
      x.fillStyle="rgba(8,60,100,.22)";x.beginPath();x.arc(X+.8,Y+1.6,3.4,0,PI2);x.fill();x.fillStyle=n%2?"#ffffff":"#ff8a3d";x.beginPath();x.arc(X,Y,3.3,0,PI2);x.fill()}art=s-L}x.restore()}
// dönüş oku: yarım daire üstünde ok başı. yon 1: saat yönü, −1: tersi
function donOk(x,cx,cy,r,yon,col,lw){x.save();x.translate(cx,cy);if(yon<0)x.scale(-1,1);x.strokeStyle=x.fillStyle=col;x.lineWidth=lw||2.4;x.lineCap="round";x.beginPath();x.arc(0,0,r,-Math.PI*1.15,Math.PI*.28);x.stroke();const q=Math.PI*.28,X=Math.cos(q)*r,Y=Math.sin(q)*r,h=(lw||2.4)*1.9;x.translate(X,Y);x.rotate(q+Math.PI/2);x.beginPath();x.moveTo(0,h*1.15);x.lineTo(-h,-h*.45);x.lineTo(h,-h*.45);x.closePath();x.fill();x.restore()}
// taranan açı: a0'dan a1'e (radyan, 0 = yukarı) sarı dilim; her çeyrekte bir çizgi
function dilim(x,cx,cy,R,a0,a1,col){const k0=a0-Math.PI/2,k1=a1-Math.PI/2;x.save();x.fillStyle=col||"rgba(255,226,102,.5)";x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,k0,k1,a1<a0);x.closePath();x.fill();x.strokeStyle="rgba(255,255,255,.95)";x.lineWidth=2.4;x.beginPath();x.arc(cx,cy,R,k0,k1,a1<a0);x.stroke();const s=a1>=a0?1:-1,n=Math.floor(Math.abs(a1-a0)/(Math.PI/2)+.001);x.lineWidth=1.6;x.beginPath();for(let i=0;i<=n;i++){const q=k0+s*i*Math.PI/2;x.moveTo(cx,cy);x.lineTo(cx+Math.cos(q)*R,cy+Math.sin(q)*R)}x.stroke();x.restore()}

// ---- oyun kaydı
const OYUN={}; // id -> {sinif, uret(r,ds)->5 tur (5.si yalnız yedek), spec(F)->sbEngine tanımı, denet(f,i,F)->sorun ya da null}
const GOREV={}; // id -> ana ekrandaki tek satırlık görev yazısı
const kopya=v=>JSON.parse(JSON.stringify(v));
// Doğru bitiş: motor, Tamam'dan 400 kare sonra gelen bitişi kendiliğinden kabul sanıp ikinci kez Tamam ister; gösteri uzunsa bu olmasın
const bitir=(S,A)=>{S.okT=S.t;S.lastOk=S.t;A.done()};
// sbEngine tanımını güvenli sar: çizim ya da dokunma hatası oyunu dondurmasın; hareketler kare sayısına değil gerçek süreye bağlı (saniyede 60 adım)
function guvenli(sp,id){const o=Object.assign({},sp);["init","down","move","up","draw"].forEach(k=>{if(typeof sp[k]!=="function")return;o[k]=function(){try{return sp[k].apply(o,arguments)}catch(e){if(!o._hataSay){o._hataSay=1;zbErr(id+"."+k,e)}}}});
  const ciz=o.draw;let son=0,art=0;if(ciz)o.draw=function(x,S,A){const n=performance.now(),dt=son?Math.min(130,n-son):16.7;son=n;art+=dt*.06;const k=Math.floor(art+.02);art=Math.max(0,art-k);S.t+=k-1;return ciz.call(o,x,S,A)};
  return o}
// su altı: hafif ışık dalgaları kayar (beklerken de sahne canlı)
const ynBg=(x,W,H,t)=>{denizBg(x,W,H,t);const a=azHareket()?0:1;x.save();x.lineCap="round";x.lineWidth=5;for(let j=0;j<5;j++)for(let i=-1;i<5;i++){const X=i*100+(j%2)*50+((t*.55*a+j*23)%100),Y=22+j*52+Math.sin(t/30*a+i+j)*5,al=.10+.08*Math.sin(t/26*a+i*1.9+j*1.3);x.strokeStyle="rgba(205,244,255,"+al.toFixed(3)+")";x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+15,Y-9,X+30,Y);x.quadraticCurveTo(X+45,Y+9,X+60,Y);x.stroke()}x.restore()};

/*[aileler*/
// =====================================================================================
// 1) AHTAPOT AİLELERİ (aile2, aile3, aile4; 6 Ocak). Oynanış aynı: yavruya, sonra kareye dokun; sıradaki yavru komşu karede durur.
//    - her aile kendi adımıyla sayar (2. sınıf 2'şer 5'er 10'ar; 3. sınıf 3'er 4'er 6'şar 7'şer 8'er 9'ar; 4. sınıf 100'er 1000'er); kart ilk ve son sayıyı söyler
//    - kural soruda tam: yanda, altta ya da üstte. Çözüm tektir (bütün dizilişler denenir)
//    - Tamam'da aileler sırayla el ele tutuşur; kopan yerde iki yavru sallanır, Okti hangi ikisinin komşu olmadığını söyler
//    - turlar bağlı: her aile bir önceki turda durduğu sayıdan sürer; 3. turdan sonra bazı yavruların rengi yoktur, ailesi sayısından bulunur
// =====================================================================================
const AL_R=[["kirmizi","Kırmızı","#e5484d","#ffd3d3"],["sari","Sarı","#d39e00","#fff0b0"],["yesil","Yeşil","#2b8a3e","#c9f2d2"]];
const alDeg=q=>[...Array(q.n)].map((_,i)=>q.a+i*q.d);
const alKom=(C,a,b)=>Math.abs(a-b)===C||(Math.abs(a-b)===1&&Math.floor(a/C)===Math.floor(b/C));
const AL={W:380,H:372,bg:ynBg,cs(f){return f.R>2?54:64},
  tahta(f){const s=this.cs(f),w=f.C*s,h=f.R*s;return{x:(380-w)/2,y:50+(174-h)/2,w,h}},
  kare(f,c){const B=this.tahta(f),s=this.cs(f);return{x:B.x+(c%f.C)*s+2,y:B.y+Math.floor(c/f.C)*s+2,w:s-4,h:s-4}},
  tray(f,i){const n=f.tok.length,p=Math.min(54,366/n);return{x:190-n*p/2+i*p,y:234,w:p,h:50}},
  aile(f,v){return f.fam.findIndex(q=>v>=q.a&&v<=q.a+(q.n-1)*q.d&&(v-q.a)%q.d===0)},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.at={};S.sel=null;S.el=null;S.P={};S.iz=[];
    A.btn("↩ Geri al",()=>{if(S.locked||(S.el&&!S.el.bitti))return;S.el=null;S.sel=null;S.msg=null;if(S.iz.length){S.at=S.iz.pop();ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||(S.el&&!S.el.bitti))return;const k=Object.keys(S.at).length;if(k<f.tok.length){soyle(S,k?"Aşağıda yavru kaldı. Onu da yerleştir.":"Önce yavruları karelere yerleştir.");return}
      const yer={};[f.haz,S.at].forEach(H=>Object.keys(H).forEach(c=>yer[H[c]]=+c));const B=[];let kop=null;f.fam.some((q,fi)=>{const D=alDeg(q);for(let i=0;i<D.length-1;i++){B.push({fi,a:D[i],b:D[i+1]});if(!alKom(f.C,yer[D[i]],yer[D[i+1]])){kop=B[B.length-1];return true}}return false});
      S.sel=null;S.msg=null;S.el={t0:S.t,yer,B,kop,bitti:false,k:0}},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.el&&!S.el.bitti))return;S.el=null;const kon=Object.values(S.at);
    for(let i=0;i<f.tok.length;i++){const v=f.tok[i];if(!kon.includes(v)&&hit(p,this.tray(f,i))){S.sel=S.sel===v?null:v;S.msg=null;ses("pop");return}}
    for(let c=0;c<f.R*f.C;c++){if(!hit(p,this.kare(f,c),2))continue;if(f.haz[c]!=null){soyle(S,"Altın çerçeveli yavru yerinde kalır.");return}
      if(S.sel!=null){S.iz.push(Object.assign({},S.at));const eski=S.at[c],b=this.tray(f,f.tok.indexOf(S.sel));S.P[S.sel]={x:b.x+b.w/2,y:b.y+25};S.at[c]=S.sel;S.sel=eski!=null?eski:null;S.msg=null;mesajSil();ses("pop")}
      else if(S.at[c]!=null){S.iz.push(Object.assign({},S.at));S.sel=S.at[c];delete S.at[c];S.msg=null;ses("pop")}else soyle(S,"Önce aşağıdan bir yavruya dokun.");return}},
  yavru(x,v,ren,cx,cy,s,o){spr(x,"hr_octopus",cx,cy-s*.12,s*.92,Object.assign({renk:ren},o));const fs=v>999?14:16,w=Math.max(24,yazW(x,v,fs,"900")*1.08+(v>999?6:9));x.save();x.fillStyle="#fff";x.strokeStyle="rgba(20,30,60,.45)";x.lineWidth=1.3;x.beginPath();x.roundRect(cx-w/2,cy+s*.5-19,w,20,10);x.fill();x.stroke();x.restore();yaz(x,v,cx,cy+s*.5-8.5,fs,"#22314d","900")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.3:1,E=S.el,B=this.tahta(f),her=11,mer=c=>{const b=this.kare(f,c);return{x:b.x+b.w/2,y:b.y+b.h/2}},son=E?E.B.length:0;
    if(E&&!E.bitti){const k=Math.floor((S.t-E.t0)/her);if(k>E.k&&k<=son){E.k=k;ses("pop")}if(S.t-E.t0>son*her+18){E.bitti=true;E.t1=S.t;if(!E.kop){kabarcik(S,190,130,16);bitir(S,A)}else{soyle(S,E.kop.a+" hangi karede? Sıradaki yavru onun neresine sığar?");A.fail()}}}
    else if(E&&!ok){if(kilitli())E.kl=1;else if(E.kl)S.el=null}
    // aile kartları: kim kaçar sayıyor, hangi sayıdan hangi sayıya
    const m=f.fam.length,w=Math.min(168,(372-(m-1)*6)/m),x0=(W-m*w-(m-1)*6)/2;f.fam.forEach((q,i)=>{const X=x0+i*(w+6),R=AL_R[q.r];x.save();x.fillStyle=R[3];x.strokeStyle=R[2];x.lineWidth=2;x.beginPath();x.roundRect(X,3,w,40,10);x.fill();x.stroke();x.restore();spr(x,"hr_octopus",X+14,23+Math.sin(S.t/19+i)*1.6*a,21,{renk:R[0]});const cx=X+w/2+12,son_=q.a+(q.n-1)*q.d;yaz(x,ek(q.d,"er")+(m>2&&q.d>99?"":" sayar"),cx,14,14,"#22314d","900");yaz(x,q.a+(m>2&&son_>999?"→":" → ")+son_,cx,32,14,"#22314d","900")});
    // tahta
    x.save();x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.roundRect(B.x-6,B.y-3,B.w+12,B.h+12,14);x.fill();x.fillStyle="#86d3ee";x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=2;x.beginPath();x.roundRect(B.x-6,B.y-6,B.w+12,B.h+12,14);x.fill();x.stroke();x.restore();
    for(let c=0;c<f.R*f.C;c++){const b=this.kare(f,c);x.save();x.fillStyle=S.sel!=null&&f.haz[c]==null&&S.at[c]==null?"rgba(255,255,255,"+(.62+.16*Math.sin(S.t/10))+")":"rgba(255,255,255,.36)";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();if(f.haz[c]!=null){x.strokeStyle="#f2b705";x.lineWidth=3;x.stroke()}x.restore()}
    // el ele zincirler
    if(E)E.B.forEach((h,i)=>{const u=clamp((S.t-E.t0-i*her)/(her-1),0,1);if(u<=0)return;const p=mer(E.yer[h.a]),q=mer(E.yer[h.b]);x.save();x.lineCap="round";
      if(h===E.kop){if(E.bitti){x.setLineDash([3,9]);x.strokeStyle="#ff7a1a";x.lineWidth=5;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke()}x.restore();return}
      const X=p.x+(q.x-p.x)*u,Y=p.y+(q.y-p.y)*u;[["#fff",13],[AL_R[f.fam[h.fi].r][2],8]].forEach(k=>{x.strokeStyle=k[0];x.lineWidth=k[1];x.beginPath();x.moveTo(p.x,p.y);x.lineTo(X,Y);x.stroke()});x.restore()});
    const ren=v=>f.gri.includes(v)&&!ok?"gri":AL_R[f.fam[this.aile(f,v)].r][0];
    if(!E)f.fam.forEach(q=>{const D=alDeg(q),yr=v=>Object.keys(f.haz).find(c=>f.haz[c]===v);for(let i=0;i<D.length-1;i++){const p=yr(D[i]),s=yr(D[i+1]);if(p==null||s==null)continue;const P=mer(+p),Q=mer(+s);x.save();x.lineCap="round";[["#fff",12],[AL_R[q.r][2],7]].forEach(k=>{x.strokeStyle=k[0];x.lineWidth=k[1];x.beginPath();x.moveTo(P.x,P.y);x.lineTo(Q.x,Q.y);x.stroke()});x.restore()}});
    const yeri=v=>{const q=f.fam[this.aile(f,v)];if(f.gri.includes(v))return v+" hangi ailenin? Kartlara bak, boş kareye dokun.";const i=(v-q.a)/q.d;return i===0?v+", "+ek(v+q.d,"in")+" yanında, altında ya da üstünde durur.":i===q.n-1?v+", "+ek(v-q.d,"in")+" yanında, altında ya da üstünde durur.":v+" hem "+ek(v-q.d,"e")+" hem "+ek(v+q.d,"e")+" komşu olmalı."};
    for(let c=0;c<f.R*f.C;c++){const v=f.haz[c]!=null?f.haz[c]:S.at[c];if(v==null)continue;const q=mer(c),P=S.P[v]||(S.P[v]={x:q.x,y:q.y});P.x+=(q.x-P.x)*.24;P.y+=(q.y-P.y)*.24;const k2=E&&E.bitti&&!ok&&E.kop&&(v===E.kop.a||v===E.kop.b);if(k2){const b=this.kare(f,c);halka(x,{x:b.x+3,y:b.y+3,w:b.w-6,h:b.h-6},"#ff7a1a")}
      this.yavru(x,v,ren(v),P.x+(k2?Math.sin(S.t/3+v)*2:0),P.y+(ok?-Math.abs(Math.sin((z-c*3)/9))*4*a:Math.sin(S.t/20+c*1.4)*1.8*a),this.cs(f)-12,{rot:Math.sin(S.t/27+c)*.06*a})}
    // aşağıda bekleyenler
    const kon=Object.values(S.at),bek=f.tok.filter(v=>!kon.includes(v));if(bek.length){x.save();x.fillStyle="rgba(10,40,75,.32)";x.beginPath();x.roundRect(4,231,372,56,13);x.fill();x.restore()}
    f.tok.forEach((v,i)=>{if(!bek.includes(v))return;const b=this.tray(f,i),s=S.sel===v;this.yavru(x,v,ren(v),b.x+b.w/2,b.y+b.h/2+(s?0:Math.sin(S.t/15+i*1.3)*2*a),43);if(s)halka(x,{x:b.x+4,y:b.y+2,w:b.w-8,h:b.h-4})});
    if(ok)hap(x,f.fam.length+" aile de el ele!",W/2,258,18,"#1f7a55","#fff");
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:52,soz:sozSec(S,ok,"Kimseyi akıntı götüremez!",E&&!E.bitti?"Sayarak el ele tutuşuyorlar…":S.sel!=null?yeri(S.sel):bek.length?(f.gri.length?"Gri yavrunun ailesini sayısından bul.":kon.length?"Çapraz kareler komşu sayılmaz.":"Önce yavruya, sonra boş kareye dokun. Çapraz\u00a0olmaz!"):"Hepsi yerleşti. Zinciri bir daha say."),mood:ok?"wow":"happy",hop:z})}};
// kurala uyan dizilişlerin sayısı (en çok 2'ye kadar sayar)
function alSay(f){const N=f.R*f.C,kul=Array(N).fill(false),yer={};Object.keys(f.haz).forEach(c=>{kul[c]=true;yer[f.haz[c]]=+c});const L=[];f.fam.forEach(q=>alDeg(q).forEach((v,i)=>L.push([v,i>0])));let n=0;
  const don=(i,p)=>{if(n>1)return;if(i===L.length){n++;return}const v=L[i][0],bag=L[i][1];if(yer[v]!=null){if(!bag||alKom(f.C,p,yer[v]))don(i+1,yer[v]);return}for(let c=0;c<N;c++){if(kul[c]||(bag&&!alKom(f.C,p,c)))continue;kul[c]=true;don(i+1,c);kul[c]=false}};don(0,-1);return n}
// tahtayı ailelere böl: her aile kesintisiz bir yol
function alBol(r,R,C,Ls){const N=R*C;for(let d=0;d<400;d++){const kul=Array(N).fill(false),Y=[];let ok=true;for(const L of Ls){const bos=[...Array(N).keys()].filter(c=>!kul[c]);let c=sec(r,bos);const y=[c];kul[c]=true;while(y.length<L){const k=bos.filter(q=>!kul[q]&&alKom(C,q,c));if(!k.length)break;c=sec(r,k);kul[c]=true;y.push(c)}if(y.length<L){ok=false;break}Y.push(y)}if(ok)return Y}return null}
function alTur(r,p,fam,o){for(let d=0;d<4000;d++){const Y=alBol(r,p.R,p.C,fam.map(q=>q.n));if(!Y)continue;if(Y.every(y=>y.every((c,i)=>!i||c-y[i-1]===1)))continue; // hepsi düz sıra olmasın
    const hep=[];fam.forEach((q,fi)=>alDeg(q).forEach((v,i)=>hep.push({v,c:Y[fi][i],fi,i})));const zor=o.tur?hep.filter(h=>h.i===0&&h.fi<o.eski):[],ote=karis(r,hep.filter(h=>!zor.includes(h))),H=zor.concat(ote).slice(0,hep.length-p.bos);if(H.length<zor.length)continue;
    if(fam.some((q,fi)=>!H.some(h=>h.fi===fi)))continue;const f={R:p.R,C:p.C,fam,haz:{},cz:{}};H.forEach(h=>f.haz[h.c]=h.v);const bk=hep.filter(h=>!H.includes(h));bk.forEach(h=>f.cz[h.c]=h.v);if(alSay(f)!==1)continue;
    f.tok=o.dizi?bk.slice().sort((p,q)=>p.fi-q.fi||p.v-q.v).map(h=>h.v):karis(r,bk.map(h=>h.v));{const C=Object.keys(f.cz).map(Number).sort((p,q)=>p-q),T=f.tok.slice().sort((p,q)=>p-q),tut=L=>C.every((c,i)=>f.cz[c]===L[i]);if(tut(T)||tut(T.slice().reverse())||tut(f.tok)||tut(f.tok.slice().reverse()))continue} /* boş kareleri sırayla doldurmak yetmesin */f.gri=p.gri?karis(r,f.tok).slice(0,p.gri):[];
    // ipucu bu turun sayılarından
    const dol=v=>H.some(h=>h.v===v);let ip=null;const D=karis(r,fam);if(o.tur===2&&f.gri.length)ip="Rengi olmayan "+f.gri[0]+" hangi ailenin? Kartlardaki ilk sayıdan başla, say.";
    if(!ip&&o.tur!==1)for(const q of D){const L=alDeg(q),v=L.find((v,i)=>i<L.length-1&&dol(v)&&!dol(L[i+1]));if(v!=null){ip=o.tur===3?v+" sayısının komşu karelerine bak. "+AL_R[q.r][1]+" ailede sırada kaç var?":ek(v,"den")+" "+ek(q.d,"er")+" say. Sıradaki yavru yanda, altta ya da üstte durur.";break}}
    if(!ip)for(const q of D){const L=alDeg(q),v=L.find((v,i)=>i&&dol(v)&&!dol(L[i-1]));if(v!=null){ip=ek(v,"den")+" geriye "+ek(q.d,"er")+" say. Bir önceki yavru hangi komşu kareye sığar?";break}}
    if(!ip)continue;f.hint=ip;f.q=o.q;f.t="Ritmik sayma";f.a="aile-"+fam.map(q=>q.a+"."+q.d+"."+q.n).join("-")+"-"+Y.map(y=>y.join("")).join("_");f.ansTxt=fam.map(q=>ek(q.d,"er")+" "+q.a+" → "+(q.a+(q.n-1)*q.d)).join(", ");f.celebMs=3200;return f}throw new Error("aile tahtası yok")}
// P: turlar {R,C,Ls,bos,gri}; bas(r): ailelerin [ilk sayı, adım] listesi; ust: en büyük sayı
function alGun(P,bas,ust,Q,dizi){return function(r){for(let d=0;d<600;d++){const B=bas(r);let uc=B.map(q=>q[0]);const T=[];let ok=true;P.forEach((p,i)=>{if(dizi)uc=B.map(q=>q[1]*ri(r,1,7)); /* 3. sınıf: her turda çarpım tablosunun içinden */const fam=p.Ls.map((n,j)=>({a:uc[j],d:B[j][1],n,r:j}));const hep=[].concat(...fam.map(alDeg));if(new Set(hep).size!==hep.length||Math.max(...hep)>ust)ok=false;
      // sayı iki kartın birden aralığına uymasın
      hep.forEach(v=>{if(fam.filter(q=>v>=q.a&&v<=q.a+(q.n-1)*q.d&&(v-q.a)%q.d===0).length!==1)ok=false});T.push(fam);uc=uc.map((u,j)=>j<fam.length?u+(fam[j].n-1)*fam[j].d:u)});if(!ok)continue;
    try{const F=P.map((p,i)=>alTur(r,p,T[i],{tur:i,eski:i?P[i-1].Ls.length:0,q:Q[i],dizi}));if(new Set(F.map(f=>f.hint)).size<4)continue;return F.concat([Object.assign(kopya(F[0]),{q:"Aileleri sayarak komşu karelere diz."})])}catch(e){}}throw new Error("aile günü yok")}}
const alDenet=(ust,dizi)=>(f,i,F)=>{if(i>3)return null;const L=[].concat(...f.fam.map(alDeg));return alSay(f)!==1?"tek çözüm değil":L.length!==f.R*f.C?"kare sayısı":Math.max(...L)>ust?"sayı büyük":i&&!dizi&&F[i-1].fam.some((q,j)=>f.fam[j].a!==q.a+(q.n-1)*q.d)?"sayma kopuk":i&&f.tok.length<F[i-1].tok.length?"kolaylaşıyor":null};
const AL_Q=["Her ailenin sayı yolunu oluştur. Sıradaki sayı yanda, altta ya da üstte olsun.","Aileler kaldığı sayıdan sürüyor. Sayı yollarını komşu karelerde tamamla.","Bazı yavruların rengi soldu. Sayısından ailesini bul, komşu kareye koy.","Üçüncü aile de geldi! Üç ailenin de sayı yolunu tamamla."];
const AL_Q3B=[AL_Q[0],"Tahta büyüdü. İki ailenin sayı yolunu komşu karelerde tamamla.","Üçüncü aile geldi! Üç ailenin de sayı yolunu tamamla.","Son akıntı! Üç ailenin sayı yolunu bir kez daha tamamla."];
const AL_Q3=[AL_Q[0],AL_Q[1],"Üçüncü aile geldi! Rengi solan yavruların ailesini sayısından bul.","Son akıntı en güçlüsü! Daha çok yavru dağıldı. Üç ailenin de sayı yolunu tamamla."];
OYUN.aile2={sinif:2,spec:F=>Object.assign({},AL),denet:alDenet(100),/* 2'şer sayma 20'de biter (2. sınıf sınırı) */uret:alGun([{R:2,C:4,Ls:[3,5],bos:4},{R:3,C:3,Ls:[3,6],bos:5},{R:3,C:3,Ls:[4,5],bos:5,gri:2},{R:3,C:4,Ls:[3,5,4],bos:7,gri:2}],r=>[[2,2],[ri(r,1,3)*5,5],[ri(r,3,4)*10,10]],100,AL_Q)};
OYUN.aile3={sinif:3,spec:F=>Object.assign({},AL),denet:alDenet(100,1),uret:alGun([{R:2,C:4,Ls:[4,4],bos:4},{R:3,C:3,Ls:[4,5],bos:4},{R:3,C:4,Ls:[4,4,4],bos:5},{R:3,C:4,Ls:[4,4,4],bos:6}],r=>{const [p,q]=karis(r,[3,4]);return[[p,p],[ri(r,3,8)*q,q],[ri(r,1,12)*5,5]]},100,AL_Q3B,1)}; /* 31.12 Sinan hoca: gri yavru yok, sayma baştan başlar */
OYUN.aile4={sinif:4,spec:F=>Object.assign({},AL),denet:alDenet(10000),uret:alGun([{R:2,C:4,Ls:[4,4],bos:5},{R:3,C:3,Ls:[3,6],bos:6},{R:3,C:4,Ls:[3,4,5],bos:7,gri:3},{R:3,C:4,Ls:[3,5,4],bos:7,gri:5}],r=>[[ri(r,2,19)*50,1000],[ri(r,11,60)*100,100],[ri(r,11,80)*100+50,100]],10000,AL_Q3)};
[2,3,4].forEach(g=>{GOREV["aile"+g]="Aileleri sayarak diz, el ele tutuşsunlar"});
// ---- örnek (Barış abinin 1. sınıf örneği gibi): dört yavru sırayla
_ornekli(AL,720,f=>{const d=f.fam[0].d;return[{R:2,C:2,fam:[{a:d,d,n:4,r:0}],haz:{0:d},tok:[3*d,2*d,4*d],gri:[]},{at:{},sel:null,el:null,P:{},iz:[]}]},function(e,s,f){const d=f.fam[0].d,K=[[2*d,1],[3*d,3],[4*d,2]],k=Math.min(3,Math.floor((e-40)/90));if(e>=470){const q=e-470;if(!s._yn){s._yn=1;s.at={};s.P={};s.iz=[]}s.el=null;s.sel=q>20&&q<62?2*d:null;if(q>=62&&s.at[3]==null){const b=this.tray(f,f.tok.indexOf(2*d));s.P[2*d]={x:b.x+b.w/2,y:b.y+25};s.at[3]=2*d}if(q>=108){const h={fi:0,a:d,b:2*d};s.el={t0:e-200,yer:{[d]:0,[2*d]:3},B:[h],kop:h,bitti:true,t1:0,k:1}}return q<108?"Şimdi "+ek(2*d,"i")+" "+ek(d,"in")+" çaprazına koyalım.":d+" ile "+2*d+" çapraz. El ele tutuşamazlar."}s._yn=0;s.sel=null;if(e>40&&k<3){const q=(e-40)%90;if(q<45)s.sel=K[k][0]}K.forEach(([v,c],i)=>{if(e>=85+i*90&&s.at[c]==null){const b=this.tray(f,f.tok.indexOf(v));s.P[v]={x:b.x+b.w/2,y:b.y+25};s.at[c]=v}});if(e>325&&!s.el)s.el={t0:325,yer:{[d]:0,[2*d]:1,[3*d]:3,[4*d]:2},B:[0,1,2].map(i=>({fi:0,a:(i+1)*d,b:(i+2)*d})),kop:null,bitti:true,t1:325,k:3};return e<90?"Önce yavruya, sonra boş kareye dokun.":e<325?"Sıradaki sayı yanda, altta ya da üstte.":"Sırayla el ele! Çapraz\u00a0olmaz."});
[2,3,4].forEach(g=>_ornekTur(OYUN["aile"+g]));
/*aileler]*/

/*[ucgen*/
// =====================================================================================
// 2) SAYI ÜÇGENİ (aile, 2. sınıf 18 Ocak). Konu aynı: bütün ve parçalar, toplama ile çıkarmanın ilişkisi; taşı kutuya koy.
//    Denetim: şerit Tamam'dan önce cevabı gösteriyordu, cevap üçgende yazılıydı, yengeçler duruyordu, amaç yoktu, şerit taşıyordu.
//    - yengeç ailesi köprüden geçecek: kalaslar parçalar, halat bütün. Halat ile kalasların boyu tutmazsa köprü kurulmaz
//    - kalas ve halat boyu yalnız Tamam'dan sonra görünür; bilinmeyen köşede "?" durur
//    - turlar bağlı: aynı köprü uzar. eksik parça → yeni bütün → bütünü iki taştan kurma → aynı bütünü iki ayrı yoldan kurma
// =====================================================================================
const KP={W:380,H:372,bg:ynBg,
  kutu(f,e,k){const iki=f.eqs.length>1,w=iki?46:66,g=iki?16:30,T=3*w+2*g,X=iki?(e?198:8)+(174-T)/2:(380-T)/2;return{x:X+k*(w+g),y:204,w,h:38}},
  tas(f,i){const n=f.tas.length,p=Math.min(76,368/n);return{x:190-n*p/2+i*p+4,y:260,w:p-8,h:42}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.v=f.eqs.map(e=>e.sab.map(()=>null));S.sel=null;S.dn=null;S.iz=[];
    A.btn("↩ Geri al",()=>{if(S.locked||(S.dn&&!S.dn.bitti))return;this.sil(S);S.sel=null;S.msg=null;if(S.iz.length){S.v=S.iz.pop();ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||(S.dn&&!S.dn.bitti))return;const B=[].concat(...S.v.map((e,i)=>e.filter((_,k)=>f.eqs[i].sab[k]==null)));if(B.every(v=>v==null)){soyle(S,"Önce boş kutuya bir sayı koy.");return}if(B.includes(null)){soyle(S,"Boş kalan kutu var. Onu da doldur.");return}
      const E=f.eqs.map((e,i)=>e.sab.map((q,k)=>q!=null?q:f.tas[S.v[i][k]])),K=E.map((e,i)=>f.eqs[i].op==="+"?{par:[e[0],e[1]],but:e[2]}:{par:[e[2],e[1]],but:e[0]}),kotu=K.findIndex(q=>q.par[0]+q.par[1]!==q.but);S.sel=null;S.msg=null;S.dn={t0:S.t,K,kotu,bitti:false};S.dn.top=(kotu<0?K.length:kotu+1)*62},"")},
  // yanlıştan sonra taşlar rafa döner
  sil(S){if(S.dn&&S.dn.bitti){S.dn=null;S.v=S.v.map(e=>e.map(()=>null));S.iz=[]}},
  down(p,S,A){const f=S.f;if(S.locked||(S.dn&&!S.dn.bitti))return;this.sil(S);const kul=[].concat(...S.v);
    for(let i=0;i<f.tas.length;i++)if(hit(p,this.tas(f,i),3)){if(kul.includes(i))return;S.sel=S.sel===i?null:i;S.msg=null;ses("pop");return}
    for(let e=0;e<f.eqs.length;e++)for(let k=0;k<3;k++){if(!hit(p,this.kutu(f,e,k),4))continue;if(f.eqs[e].sab[k]!=null){soyle(S,"Bu sayı yerinde kalır.");return}
      const kop=S.v.map(q=>q.slice());if(S.sel!=null){S.iz.push(kop);S.v[e][k]=S.sel;S.sel=null;S.msg=null;ses("pop");mesajSil()}else if(S.v[e][k]!=null){S.iz.push(kop);S.v[e][k]=null;S.msg=null;ses("pop")}else soyle(S,"Önce raftan bir sayı seç.");return}},
  tasCiz(x,b,v,sec){x.save();x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,9);x.fill();const g=x.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,"#fffaf0");g.addColorStop(1,"#ecd9b8");x.fillStyle=g;x.strokeStyle=sec?"#ffb800":"#8a6534";x.lineWidth=sec?4:2;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();x.stroke();x.restore();yaz(x,v,b.x+b.w/2,b.y+b.h/2+1,20,"#3b2a10","900")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.3:1,D=S.dn,es=D?S.t-D.t0:0;
    if(D&&!D.bitti&&es>=D.top){D.bitti=true;D.t1=S.t;if(D.kotu<0){f.ansTxt=D.K.map((q,i)=>f.eqs[i].op==="+"?q.par[0]+" + "+q.par[1]+" = "+q.but:q.but+" − "+q.par[1]+" = "+q.par[0]).join(", ");bitir(S,A)}else{const q=D.K[D.kotu],s=q.par[0]+q.par[1];soyle(S,q.par[0]+" ile "+q.par[1]+" birlikte kaç eder? Halatta kaç yazıyor?");A.fail()}}
    else if(D&&D.bitti&&!ok){if(kilitli())D.kl=1;if((D.kl&&!kilitli())||S.t-D.t1>200)this.sil(S)}
    // köprü (Sinan hoca, 30.12): resim baştan görünür. Üstte halat köprünün boyunu, altta çubuklar parçaları gösterir; bilinmeyende "?" yazar
    const RNK=f.renk||[["#ffe066","#3b2a10"],["#ff9f43","#3b2a10"]],x0=76,y=132,HY=84,e=D?Math.min(Math.floor(es/62),(D.kotu<0?D.K.length:D.kotu+1)-1):0,q=D?D.K[Math.max(0,e)]:null,u=D?clamp((es-e*62)/34,0,1):0;
    // karşı kıyı halatın boyunda durur; çubuklar uzunsa ölçek hepsi sığacak kadar küçülür
    const sc=q?Math.min(228/q.but,(W-10-x0)/(q.par[0]+q.par[1])):1,hx=q?x0+q.but*sc:304;S.x1=S.x1==null?304:S.x1+(hx-S.x1)*.2;const x1=S.x1;
    x.save();x.fillStyle="rgba(8,50,100,.45)";x.fillRect(0,y+4,W,38);x.restore();
    const kiyi=()=>{[[0,x0],[x1,W-x1]].forEach((b,i)=>{x.save();const g=x.createLinearGradient(0,y-4,0,y+42);g.addColorStop(0,"#f1dca8");g.addColorStop(1,"#b98f52");x.fillStyle=g;x.beginPath();x.roundRect(b[0]-(i?0:10),y-4,b[1]+10,46,8);x.fill();x.restore()})};
    const halat=(v,u2)=>{x.save();x.lineCap="round";x.strokeStyle="#fff";x.lineWidth=3;x.beginPath();x.moveTo(x0,y-6);x.lineTo(x0,HY-9);x.moveTo(x1,y-6);x.lineTo(x1,HY-9);x.stroke();x.strokeStyle="#7a4a1c";x.lineWidth=6;x.beginPath();x.moveTo(x0,HY);x.lineTo(x0+(x1-x0)*u2,HY);x.stroke();x.strokeStyle="#f0c27a";x.lineWidth=2.6;x.setLineDash([5,5]);x.stroke();x.restore();if(u2>.9)kutuCiz(x,{x:(x0+x1)/2-(v==null?26:34),y:HY-48,w:v==null?52:68,h:35},v==null?"?":String(v),v==null?25:22,{bg:v==null?"#fff3bf":"#fff",line:v==null?"#ffb020":"#7a4a1c"})};
    const cubuk=(X,w,t,i,ax)=>{x.save();if(ax){x.translate(X,y+22);x.rotate(ax);x.translate(-X,-y-22)}x.fillStyle=RNK[i][0];x.strokeStyle="#5b3a12";x.lineWidth=2;x.beginPath();x.roundRect(X,y-3,w,30,5);x.fill();x.stroke();if(t!=null&&w>24)yaz(x,t,X+w/2,y+13,20,RNK[i][1],"900");x.restore()};
    if(q){const s=q.par[0]+q.par[1];halat(q.but,Math.min(1,u*2));
      let px=x0;const tas=s>q.but,ue=clamp((u-.4)/.6,0,1);kiyi();q.par.forEach((v,i)=>{const w=v*sc*ue,ucT=tas&&i===1&&u>=1;cubuk(px,w,ue>=1?v:null,i,ucT?-Math.asin(Math.min(.5,17/w))+Math.sin(S.t/6)*.012:0);px+=w});
      if(D.bitti&&!ok&&s<q.but){const a0=x0+s*sc;x.save();x.strokeStyle="rgba(255,150,40,"+(.7+.3*Math.sin(S.t/6))+")";x.lineWidth=3;x.setLineDash([5,5]);x.strokeRect(a0+2,y-2,x1-a0-4,28);x.restore()}}
    else{halat(f.gor[0],1);kiyi();const w1=f.gor[1]!=null?clamp(f.p[0]/f.but,.24,.76)*(x1-x0):(x1-x0)/2;[[x0,w1],[x0+w1,x1-x0-w1]].forEach((b,i)=>{const v=f.gor[i+1];cubuk(b[0],b[1],v==null?"?":v,i)})}
    // yengeç ailesi: sol kıyıda bekler, doğruda köprüden yan yan geçer
    [[17,31],[42,25],[62,20]].forEach(([X,s],i)=>{const g=ok?yum((z-8-i*13)/70):0;let cx=X+Math.sin(S.t/17+i*2)*2.2*a,cy=y-3;if(ok){cx=X+(W-18-i*24-X)*g;cy-=Math.abs(Math.sin(z/5+i))*3*a*(g<1?1:0)}else if(D&&D.bitti)cx+=Math.sin(S.t/3+i)*1.4*a;sprG(x,"hr_crab",cx,cy+(ok&&g>0&&g<1?2:0),s)});
    // işlem kutuları
    f.eqs.forEach((q2,i)=>{const kt=D&&D.bitti&&!ok&&D.kotu===i,b0=this.kutu(f,i,0),b2=this.kutu(f,i,2);x.save();x.fillStyle="rgba(10,40,75,.4)";x.strokeStyle=kt?"#ff9a3d":"rgba(255,255,255,.35)";x.lineWidth=kt?3:1.5;x.beginPath();x.roundRect(b0.x-7,b0.y-6,b2.x+b2.w-b0.x+14,50,12);x.fill();x.stroke();x.restore();
      for(let k=0;k<3;k++){const b=this.kutu(f,i,k),sb=q2.sab[k];if(sb!=null)kutuCiz(x,b,String(sb),20,{bg:"#e9eef6"});else if(S.v[i][k]!=null)this.tasCiz(x,b,f.tas[S.v[i][k]]);else{x.save();x.fillStyle=S.sel!=null?"rgba(255,255,255,"+(.45+.15*Math.sin(S.t/9))+")":"rgba(255,255,255,.22)";x.strokeStyle="#fff";x.lineWidth=2;x.setLineDash([5,4]);x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();x.stroke();x.restore()}
        if(k<2){const b3=this.kutu(f,i,k+1);yaz(x,k?"=":q2.op,(b.x+b.w+b3.x)/2,b.y+b.h/2+1,20,"#fff","900")}}});
    // taş rafı
    x.save();x.fillStyle="#8a5a2b";x.fillRect(0,304,W,8);x.fillStyle="#b27a42";x.fillRect(0,304,W,3);x.restore();const kul=[].concat(...S.v);f.tas.forEach((v,i)=>{if(kul.includes(i))return;const b=this.tas(f,i),s=S.sel===i;this.tasCiz(x,{x:b.x,y:b.y-(s?5+Math.sin(S.t/8)*1.5*a:0),w:b.w,h:b.h},v,s)});
    kabarcikCiz(x,S);const bk=kul.length&&f.eqs.some((q3,i)=>q3.sab.some((v,k)=>v==null&&S.v[i][k]==null));
    serit(x,W,H,{h:54,ow:52,soz:sozSec(S,ok,"Köprü tamam, aile karşıya geçti!",D&&!D.bitti?"Köprü kuruluyor…":S.sel!=null?"Şimdi boş bir kutuya dokun.":bk?f.soz:"Kutular doldu. Hesabı bir daha düşün."),mood:ok?"wow":"happy",hop:z})}};
const kpCift=(t,n)=>{const L=[];for(let i=0;i<t.length;i++)for(let j=i+1;j<t.length;j++)if(t[i]+t[j]===n)L.push([i,j]);return L};
// kaç dolduruş doğru (parçaların yer değişmesi ayrı sayılmaz)
function kpSay(f){const bos=[];f.eqs.forEach((e,i)=>e.sab.forEach((v,k)=>{if(v==null)bos.push([i,k])}));const U=new Set(),kul=[],don=j=>{if(j===bos.length){const E=f.eqs.map(e=>e.sab.slice());bos.forEach(([i,k],q)=>E[i][k]=f.tas[kul[q]]);if(E.every((e,i)=>f.eqs[i].op==="+"?e[0]+e[1]===e[2]:e[0]-e[1]===e[2]))U.add(E.map((e,i)=>(f.eqs[i].op==="+"?[e[0],e[1]]:[e[1],e[2]]).sort((p,q)=>p-q).join("+")).sort().join("|"));return}for(let t=0;t<f.tas.length;t++)if(!kul.includes(t)){kul.push(t);don(j+1);kul.pop()}};don(0);return U.size}
OYUN.aile={sinif:2,spec:F=>Object.assign({},KP),denet(f,i,F){if(i>3)return null;return kpSay(f)!==1?"tek çözüm değil":f.but>100?"100 üstü":f.p[0]+f.p[1]!==f.but?"üçgen":new Set(f.tas).size!==f.tas.length?"aynı taş":i===1&&f.p[0]!==F[0].but?"köprü kopuk":i>1&&f.but!==F[1].but?"köprü kopuk":null},uret(r){
  for(let d=0;d<3000;d++){const p1=ri(r,12,29),p2=ri(r,13,29),W1=p1+p2,c=ri(r,14,38),V=W1+c;if(p1%10+p2%10<10||V>96||V<70||p1===p2||c===W1||c%10===0||p2%10===0)continue;
    const yan=(v,n,ya)=>{const L=karis(r,[v+10,v-10,v+1,v-1,v+9,v-9]).filter(q=>q>9&&q<100&&!ya.includes(q));return [v].concat(L.slice(0,n-1))};
    const t1=yan(p2,5,[p1,W1]),t2=yan(V,5,[c,W1]);if(t1.length<5||t2.length<5)continue;
    // ortadaki sayı cevap olmasın: cevabın sırası turdan tura değişir
    const sr=(t,v)=>t.filter(q=>q<v).length;if(![1,2,3].includes(sr(t1,p2))||![1,2,3].includes(sr(t2,V))||sr(t1,p2)===sr(t2,V))continue;
    const a=ri(r,23,V-23),b=V-a,a2=ri(r,15,V-15),b2=V-a2;if(Math.abs(a-b)<4||[a,b].some(v=>[a2,b2].includes(v))||a2===b2||b<12||b2<12||[a,b,a2,b2].some(v=>v%10===0)||[a,b].includes(c)||[a,b].includes(W1)||[a2,b2].includes(c)||[a2,b2].includes(W1))continue;
    const t3=[a,b,a+10,b-1,a-9].filter(v=>v>9&&v<90),t4=[a2,b2,p1+W1<90?a2+9:a2-9,b2+10].filter(v=>v>9&&v<90);if(new Set(t3).size<5||kpCift(t3,V).length!==1)continue;
    const g=[a,b].map(v=>v);const u1=ri(r,13,V-13),u2=V-u1;if(u1===u2||[a,b,a2,b2,c,W1].includes(u1)||[a,b,a2,b2,c,W1].includes(u2)||u1%10===0||u2%10===0)continue;
    const T4=[a2,b2,u1,u2,a2+10,u1-1];if(new Set(T4).size<6||T4.some(v=>v<10||v>90)||kpCift(T4,V).length!==2)continue;
    const mk=(i,eqs,tas,gor,p,but,t,q,hint,soz,ans)=>({eqs,tas:karis(r,tas),gor,p,but,t,q,hint,soz,ansTxt:ans,celebMs:3400,a:"kopru-"+i+"-"+but+"-"+p[0]+"-"+tas.join(".")}),bir=(a%10+b%10);
    const KH=[["#a9673a","#fff"],["#ffe066","#3b2a10"]];return[Object.assign(mk(0,[{op:"+",sab:[p1,null,W1]}],t1,[W1,p1,null],[p1,p2],W1,"Eksik parça","Köprünün uzunluğu "+W1+" birim. "+p1+" birimlik kahverengi çubuk var. Yengeçler geçsin diye sarı çubuk kaç birim olmalı?",ek(p1,"den")+" "+ek(W1,"e")+" kadar say: önce onluklar, sonra birlikler.","Raftan bir sayı seç, boş kutuya koy.",p1+" + "+p2+" = "+W1),{renk:KH}),
      mk(1,[{op:"+",sab:[W1,c,null]}],t2,[null,W1,c],[W1,c],V,"Bütünü bulma","Köprüye "+W1+" birimlik ve "+c+" birimlik iki çubuk uç uca kondu. Yeni halat kaç birim olmalı?","Halat iki çubuğun toplamı kadar. Önce onlukları, sonra birlikleri topla.","Halat iki çubuk kadar uzun olmalı.",W1+" + "+c+" = "+V),
      mk(2,[{op:"+",sab:[null,null,V]}],t3,[V,null,null],[a,b],V,"Bütünü parçalama","Fırtına çubukları söktü! Köprü "+V+" birim. Birlikte "+V+" eden iki çubuğu bul.","Birlikleri topla: sonu "+V%10+" olan çifti ara, sonra onluklara bak.","İki çubuk birlikte halat kadar olmalı.",a+" + "+b+" = "+V),
      mk(3,[{op:"+",sab:[null,null,V]},{op:"−",sab:[V,null,null]}],T4,[V,null,null],[a2,b2],V,"Toplama ve çıkarma ilişkisi","Bir köprü daha kurulacak, o da "+V+" birim. Dört çubuğu yerleştir.","Bir çubuk seç, "+ek(V,"den")+" çıkar. Kalan sayı rafta varsa ikisini birlikte koy.","Her köprüye iki çubuk gerekir.",a2+" + "+b2+" = "+V+", "+V+" − "+u1+" = "+u2),
      mk(4,[{op:"+",sab:[p1,null,W1]}],t1,[W1,p1,null],[p1,p2],W1,"Eksik parça","Eksik çubuğu bul.","Bütünden parçayı çıkar.","Raftan bir sayı seç.",p1+" + "+p2+" = "+W1)]}
  throw new Error("köprü yok")}};
GOREV.aile="Çubukları köprüye denk getir, yengeç ailesi karşıya geçsin";
/*ucgen]*/

// =====================================================================================
// SON) KAYIT: turlar yalnız oyun açılırken (startPlay sürerken) verilir; gün sırası hesabına girmez
// =====================================================================================
const ocakMi=ds=>String(ds||"").slice(5,7)==="01";
const benim=(g,ds,id)=>{const o=OYUN[id];return !!(o&&!Z.kapali[id]&&ocakMi(ds)&&+g===o.sinif)};
const ONB={};
function turlar(g,ds,id){const key=g+"|"+ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|zb16"));for(let i=0;i<5;i++)r();const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length<5)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._zb16=id;f.keepOrder=1;f.lvl=["E","E","N","N","F"][i];if(f.celebMs==null)f.celebMs=3000});ONB[key]=JSON.stringify(F)}
  return JSON.parse(ONB[key])}
Z.turlar=turlar;Z.OYUN=OYUN;Z.GOREV=GOREV;Z.ek=ek;
let ACILIS=0; // >0: startPlay sürüyor
{const _sp=startPlay;startPlay=function(){ACILIS++;try{return _sp.apply(this,arguments)}finally{ACILIS--}}}
{const _d2=dailyFacts2;dailyFacts2=function(g,ds,id){const F=_d2.apply(this,arguments);if(!(ACILIS||Z.hepAcik)||!benim(g,ds,id))return F;
  try{const B=turlar(+g,String(ds),id),Y=Array.isArray(F)?F.slice():[];for(let i=0;i<4;i++)Y[i]=B[i];
    if(!Y[4]){Y[4]=B[4];Y[4].fin=true;Y[4].lvl="F"}
    return Y}catch(e){zbErr("tur "+id,e);Z.kapali[id]=1;return F}}}
// görev yazısı: yalnız açık oyunlarda, listedeki sıra değişmeden
if(typeof setFor==="function"){const _sf=setFor;setFor=function(m,g){const L=_sf.apply(this,arguments);try{if(+m===1&&Array.isArray(L))L.forEach(q=>{const o=q&&OYUN[q.id];if(o&&o.sinif===+g&&GOREV[q.id]&&!Z.kapali[q.id])q.task=GOREV[q.id]})}catch(e){}return L}}
Object.keys(OYUN).forEach(id=>{const eski=ENGINES[id];if(typeof eski!=="function")return;
  ENGINES[id]=function(area){
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._zb16===id)}catch(e){}
    if(bizim){try{try{if(window.zb2&&window.zb2.BOS_TAMAM)delete window.zb2.BOS_TAMAM[id]}catch(_){} // boş Tamam'ı sahne kendisi karşılar
        const sp=guvenli(OYUN[id].spec(game.facts.filter(f=>f&&f._zb16===id)),id);return sbEngine(sp)(area)}
      catch(e){zbErr("motor "+id,e);Z.kapali[id]=1;try{area.innerHTML="";game.facts=dailyFacts2(store.grade,game.date,id)}catch(_){}}}
    return eski.call(this,area)}});
}catch(e){zbErr("katman",e)}
})();
