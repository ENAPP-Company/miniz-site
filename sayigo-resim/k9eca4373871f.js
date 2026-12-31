/* =====================================================================================
   SAYIGO · DÜZELTİCİ KATMANI 4 · tarama_zb18.js (25 Aralık 2026)
   Ocak 2027: agla2-4, pbal2-4, tdal1-2, iskel1-2, mask2, ypus2, yengec, inci, incikutu, araba, dhafiza, esles, yunustf. Kanıt: duzelt/KANIT18.md
   Tek IIFE, tek global (window.zb18Oyun). window.zb18Oyun.kapali[id] doluysa o oyun ESKİ hâliyle açılır.
   Katmanlardan SONRA yüklenir; başka oyuna, gün sırasına ve 5. tura dokunmaz. Turlar yalnız startPlay sürerken yazılır.
   duzelt/z18/*.js parçalarından duzelt/yap18.py ile birleştirilir: düzeltme parçada yapılır.
   ===================================================================================== */
;(function(){
"use strict";
if(window.zb18Oyun)return; /* dikkat: window.zb18 adı kullanılmaz (<script id="zb18"> etiketiyle çakışır) */
const Z=window.zb18Oyun={surum:"25.12-18",hata:[],kapali:{},hepAcik:false};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("zb18 "+yer,e)}catch(_){}};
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
const tik=S=>{const d=S._pt==null||S.t<S._pt?1:clamp(S.t-S._pt,0,10);S._pt=S.t;return d}; // son kareden bu yana geçen adım
const yak=(v,h,d,o)=>v+(h-v)*(1-Math.pow(1-(o||.2),d));
const etiket=(x,t,cx,cy,o)=>{o=o||{};const fs=o.fs||17.5,w=yazW(x,t,fs,"900")+(o.pay==null?9:o.pay);x.save();x.fillStyle=o.bg||"#fff";x.strokeStyle=o.line||"rgba(20,40,80,.55)";x.lineWidth=1.4;x.beginPath();x.roundRect(cx-w/2,cy-10.5,w,21,8);x.fill();x.stroke();x.restore();yaz(x,t,cx,cy+1,fs,o.col||"#22314d","900");return w};
const buyuk=t=>t.replace(/^./,c=>c.toLocaleUpperCase("tr"));
// kilit açıldı mı (yanlıştan sonra bir kez doğru döner)
const kilitBitti=(E,S,son)=>{if(kilitli()){E.kl=1;return false}return !!E.kl||S.t-E.t1>(son||200)};
// hazine sandığı (ac: 0 kapalı, 1 açık)
function sandik(x,cx,gy,w,ac){const h=w*.44,k=w*.36;x.save();x.lineJoin="round";x.strokeStyle="#4a2a0c";x.lineWidth=1.8;x.save();x.translate(cx-w/2,gy-h);x.rotate(-(ac||0)*.95);x.fillStyle="#a8662c";x.beginPath();x.moveTo(0,0);x.lineTo(0,-k*.4);x.quadraticCurveTo(w*.05,-k,w*.25,-k);x.lineTo(w*.75,-k);x.quadraticCurveTo(w*.95,-k,w,-k*.4);x.lineTo(w,0);x.closePath();x.fill();x.stroke();x.fillStyle="#f2c230";x.fillRect(w*.12,-k*.93,w*.1,k*.93);x.fillRect(w*.78,-k*.93,w*.1,k*.93);x.restore();
  if(ac>.3){x.fillStyle="#ffd43b";for(let i=0;i<6;i++){x.beginPath();x.arc(cx-w*.36+i*w*.145,gy-h-(i%2)*2,w*.1,0,PI2);x.fill();x.stroke()}}
  x.fillStyle="#8f5320";x.beginPath();x.roundRect(cx-w/2,gy-h,w,h,3);x.fill();x.stroke();x.fillStyle="#f2c230";x.fillRect(cx-w*.38,gy-h+1,w*.1,h-2);x.fillRect(cx+w*.28,gy-h+1,w*.1,h-2);x.fillRect(cx-w*.07,gy-h*.8,w*.14,h*.4);x.restore()}
// Tamam ve Geri al düğmeleri, hüküm ve yanlıştan sonra başa dönüş (K: {top: kaç adım sonra hüküm, ok, soz})
const mesgul=S=>S.locked||(S.K&&!S.K.bitti);
const dugmeler=(S,A,o)=>{const bas=()=>{if(S.K){S.K=null;o.sifir()}};A.btn("↩ Geri al",()=>{if(mesgul(S))return;S.msg=null;if(S.K)bas();else o.geri();ses("pop")});A.btn("Tamam",()=>{if(mesgul(S))return;bas();const m=o.bos();if(m){soyle(S,m);return}S.msg=null;S.K=Object.assign({t0:S.t,bitti:false},o.kur())},"")};
const hukum=(S,A,sifir,kx,ky)=>{const K=S.K;if(!K)return;if(!K.bitti&&S.t-K.t0>=K.top){K.bitti=true;K.t1=S.t;if(K.ok){kabarcik(S,kx||190,ky||120,14);bitir(S,A)}else{soyle(S,K.soz);A.fail()}}else if(K.bitti&&!S.locked&&kilitBitti(K,S)){S.K=null;sifir()}};
const inciCiz=(x,cx,cy,r,al)=>{x.save();if(al!=null)x.globalAlpha*=al;const g=x.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);g.addColorStop(0,"#fff");g.addColorStop(.6,"#f3ecff");g.addColorStop(1,"#b9a8e6");x.fillStyle=g;x.strokeStyle="rgba(90,70,150,.6)";x.lineWidth=1.2;x.beginPath();x.arc(cx,cy,r,0,PI2);x.fill();x.stroke();x.restore()};
const diziCiz=(x,b)=>{const hw=b.w/2,hh=b.h/5;x.save();x.fillStyle="rgba(138,107,209,.35)";x.beginPath();x.roundRect(b.x-2,b.y-2,b.w+4,b.h+4,8);x.fill();x.restore();for(let i=0;i<10;i++)inciCiz(x,b.x+(i%2)*hw+hw/2,b.y+Math.floor(i/2)*hh+hh/2,Math.min(hw,hh)/2-.3)};
// kıyı: gökyüzü, deniz, dalgalar; y: kumun başladığı yer
const kiyiBg=(x,W,H,t,y)=>{const g=x.createLinearGradient(0,0,0,y);g.addColorStop(0,"#bfe9fb");g.addColorStop(.2,"#e4f6fd");g.addColorStop(.21,"#4db4e2");g.addColorStop(1,"#2380ba");x.fillStyle=g;x.fillRect(0,0,W,H);const a=azHareket()?0:1;x.save();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=2.6;for(let Y0=y*.3;Y0<y-4;Y0+=26){x.beginPath();for(let X=0;X<=W;X+=8){const Y=Y0+Math.sin((X+t*1.4*a+Y0*2)/19)*3.6;X?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}x.restore();kum(x,W,y,H-y)};
// su altı: hafif ışık dalgaları kayar (beklerken de sahne canlı)
const ynBg=(x,W,H,t)=>{denizBg(x,W,H,t);const a=azHareket()?0:1;x.save();x.lineCap="round";x.lineWidth=5;for(let j=0;j<5;j++)for(let i=-1;i<5;i++){const X=i*100+(j%2)*50+((t*.55*a+j*23)%100),Y=22+j*52+Math.sin(t/30*a+i+j)*5,al=.10+.08*Math.sin(t/26*a+i*1.9+j*1.3);x.strokeStyle="rgba(205,244,255,"+al.toFixed(3)+")";x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+15,Y-9,X+30,Y);x.quadraticCurveTo(X+45,Y+9,X+60,Y);x.stroke()}x.restore()};

/*[agla*/
// =====================================================================================
// 1) AĞLARA AYIR (agla2, agla3, agla4). Konu ve oynanış aynı: balığa, sonra yerine dokun; iki ağ kesişir.
//    - dört turda aynı balıklar: ağlardan yalnız birinin kuralı değişir, araya yeni balıklar katılır
//    - balığın boyu sayısıyla büyür; etiketler birbirine değmez
//    - yanlışta yalnız hangi ağda sorun olduğu söylenir, hangi balık olduğu gösterilmez; işaret kilitle birlikte kalkar
//    - doğruda dışarıdakiler yüzüp gider, ağlar çekilir
// =====================================================================================
const AGK={2:{lo:10,hi:99,yeni:2,oyna:2,A:[["Birliği 5'ten büyük","birliği 5'ten büyük mü",n=>n%10>5],["Birliği 5'ten küçük","birliği 5'ten küçük mü",n=>n%10<5],["Birliği 3'ten büyük","birliği 3'ten büyük mü",n=>n%10>3]],B:[["50'den büyük","50'den büyük mü",n=>n>50],["40'tan küçük","40'tan küçük mü",n=>n<40],["Onluğu 3","onluğu 3 mü",n=>Math.floor(n/10)===3],["Onluğu 6","onluğu 6 mı",n=>Math.floor(n/10)===6],["70'ten büyük","70'ten büyük mü",n=>n>70]]},
  3:{lo:100,hi:999,yeni:3,oyna:3,A:[["Çift","çift mi",n=>n%2===0],["Tek","tek mi",n=>n%2===1],["Birliği 5'ten küçük","birliği 5'ten küçük mü",n=>n%10<5]],B:[["500'den büyük","500'den büyük mü",n=>n>500],["Sonu 0","sonu 0 mı",n=>n%10===0],["Yüzlüğü 3","yüzlüğü 3 mü",n=>Math.floor(n/100)===3],["Onluğu 5","onluğu 5 mi",n=>Math.floor(n/10)%10===5],["400'den küçük","400'den küçük mü",n=>n<400]]},
  4:{lo:10,hi:99,yeni:3,oyna:3,A:[["3'e kalansız bölünür","3'e kalansız bölünür mü",n=>n%3===0],["4'e kalansız bölünür","4'e kalansız bölünür mü",n=>n%4===0],["6'ya kalansız bölünür","6'ya kalansız bölünür mü",n=>n%6===0]],B:[["Çift","çift mi",n=>n%2===0],["5'e kalansız bölünür","5'e kalansız bölünür mü",n=>n%5===0],["50'den büyük","50'den büyük mü",n=>n>50],["Tek","tek mi",n=>n%2===1],["9'a kalansız bölünür","9'a kalansız bölünür mü",n=>n%9===0]]}};
const agR=(n,a,b)=>(a[2](n)?1:0)+(b[2](n)?2:0);
const AGC=["#1c7ed6","#e8590c"];
const AGX={W:380,H:372,bg:ynBg,cx:[130,250],cy:136,R:90,
  yerler(f,S){const say={};return f.nums.map((n,i)=>{const y=S.yer[i],top=S.yer.filter(v=>v===y).length,j=say[y]=(say[y]==null?0:say[y]+1);
    if(y===-1)return{x:190+(j-(top-1)/2)*45,y:293};if(y===0){const sp=top>1?Math.min(45,258/(top-1)):0;return{x:98+j*sp,y:248}}
    if(y===3){if(top<4)return{x:190,y:this.cy+(j-(top-1)/2)*38};const k=[[0,0],[0,-1],[0,1],[-.55,-.5],[.55,.5],[.55,-.5],[-.55,.5],[0,0]][j%8];return{x:190+k[0]*40,y:this.cy+k[1]*38}}
    const q=[[72,0],[115,0],[88,-1],[88,1],[128,-1],[128,1],[93,-.5],[93,.5]][j%8];return{x:y===1?q[0]:380-q[0],y:this.cy+q[1]*45}})},
  bolge(p){const A=Math.hypot(p.x-this.cx[0],p.y-this.cy)<this.R+3,B=Math.hypot(p.x-this.cx[1],p.y-this.cy)<this.R+3;return A||B?(A?1:0)+(B?2:0):p.y>200&&p.y<272?0:null},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S._pt=null;S.yer=f.bas.slice();S.sel=null;S.iz=[];S.bak=null;if(!f.tur||!S.P)S.P=[];S.P.length=Math.min(S.P.length,f.nums.length);S.P.forEach((q,i)=>{if(S.yer[i]===0)q.x=-40});for(let i=S.P.length;i<f.nums.length;i++)S.P.push({x:-40-i*14,y:293});
    A.btn("↩ Geri al",()=>{if(S.locked||(S.bak&&!S.bak.bitti))return;S.bak=null;S.sel=null;S.msg=null;if(S.iz.length){S.yer=S.iz.pop();ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||(S.bak&&!S.bak.bitti))return;S.sel=null;if(S.yer.every(v=>v<0)){soyle(S,"Önce balıkları ağlara ayır.");return}if(S.yer.some(v=>v<0)){soyle(S,"Aşağıda bekleyen balık var. Onu da yerleştir.");return}if(!S.iz.length||S.yer.every((v,i)=>v===f.bas[i])){soyle(S,"Kural değişti. Balıkları yeniden ayır.");return}
      const u=k=>f.nums.some((n,i)=>(S.yer[i]>>k&1)&&!(f.reg[i]>>k&1)),yan=u(0)?0:u(1)?1:S.yer.some((v,i)=>v!==f.reg[i])?2:-1;S.msg=null;S.bak={t0:S.t,yan,bitti:false}},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.bak&&!S.bak.bitti))return;S.bak=null;const P=this.yerler(f,S);let en=-1,m=24;P.forEach((q,i)=>{const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<m){m=d;en=i}});
    if(en>=0&&(S.sel==null||S.sel===en||S.yer[en]===-1)){S.sel=S.sel===en?null:en;S.msg=null;ses("pop");return}
    const b=en>=0?S.yer[en]:this.bolge(p);if(b==null)return;if(S.sel==null){soyle(S,"Önce bir balığa dokun.");return}
    if(b===3&&S.yer[S.sel]!==3&&S.yer.filter(v=>v===3).length>2){soyle(S,"Ortada yer kalmadı. Hepsi iki kurala da uyuyor mu?");return}
    if(S.yer[S.sel]!==b){S.iz.push(S.yer.slice());S.yer[S.sel]=b;ses("pop");mesajSil()}S.sel=null;S.msg=null},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,d=tik(S),ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.3:1,K=S.bak,R=this.R,cy=this.cy-(ok?yum(z/50)*7:0);
    if(K&&!K.bitti&&S.t-K.t0>48){K.bitti=true;K.t1=S.t;if(K.yan<0){kabarcik(S,190,90,16);bitir(S,A)}else{soyle(S,K.yan===2?"Ağın dışındaki sayılara kuralı sor: uyan var mı?":(K.yan?"Turuncu":"Mavi")+" ağdaki her sayıya kuralı sor: hangileri uyuyor?");A.fail()}}
    else if(K&&K.bitti&&!ok&&kilitBitti(K,S))S.bak=null;
    // dışarısı ve bekleyenler
    x.save();x.fillStyle="rgba(255,255,255,.13)";x.strokeStyle="rgba(255,255,255,.6)";x.lineWidth=1.5;x.setLineDash([5,4]);x.beginPath();x.roundRect(6,228,W-12,41,10);x.fill();x.stroke();x.restore();yaz(x,"dışarı",40,249,17,"#fff","900");
    x.save();x.fillStyle="rgba(8,40,78,.38)";x.beginPath();x.roundRect(6,273,W-12,42,10);x.fill();x.restore();
    // ağlar
    this.cx.forEach((c,k)=>{const kot=K&&K.bitti&&!ok&&K.yan===k;x.save();x.beginPath();x.arc(c,cy,R,0,PI2);x.fillStyle=kot?"rgba(255,190,60,.34)":"rgba(255,255,255,.12)";x.fill();x.clip();x.strokeStyle="rgba(255,255,255,.24)";x.lineWidth=1;x.beginPath();for(let u=-R*2;u<=R*2;u+=15){x.moveTo(c+u-R,cy-R);x.lineTo(c+u+R,cy+R);x.moveTo(c+u+R,cy-R);x.lineTo(c+u-R,cy+R)}x.stroke();x.restore();
      x.save();x.strokeStyle=f.sets[k].col;x.lineWidth=kot?8:5;x.beginPath();x.arc(c,cy,R,0,PI2);x.stroke();x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=1.6;x.setLineDash([3,7]);x.stroke();x.restore()});
    // kural tabelaları
    f.sets.forEach((s,k)=>{const L=s.lab.length>16?[s.lab.slice(0,s.lab.lastIndexOf(" ",s.lab.length-4)),s.lab.slice(s.lab.lastIndexOf(" ",s.lab.length-4)+1)]:[s.lab],fs=16,w=Math.max(...L.map(t=>yazW(x,t,fs,"900")))*1.08+20,h=L.length>1?42:25,X=k?W-5-w:5;x.save();x.fillStyle=s.col;x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.roundRect(X,3,w,h,9);x.fill();x.stroke();x.restore();L.forEach((t,i)=>yaz(x,t,X+w/2,(L.length>1?15:16.5)+i*18,fs,"#fff","900"))});
    // balıklar: boy sayıyla büyür
    const P=this.yerler(f,S),dolu=S.yer.filter(v=>v===3).length>2;f.nums.forEach((n,i)=>{const q=S.P[i];q.x=yak(q.x,P[i].x,d,.17);q.y=yak(q.y,P[i].y,d,.17);const s=Math.min(28+(n-f.lo)/(f.hi-f.lo)*15,dolu&&S.yer[i]===3?32:99),dis=ok&&f.reg[i]===0,g=dis?yum((z-14-i*4)/70):0,X=q.x+(S.sel===i?0:Math.sin(S.t/26+i*2)*1.4*a)+g*(W+60-q.x),Y=q.y+(S.sel===i?0:Math.sin(S.t/19+i*1.4)*1.8*a)-(ok&&!dis?Math.abs(Math.sin((z-i*5)/9))*4*a+yum(z/50)*7:0);
      if(S.sel===i){x.save();x.fillStyle="rgba(255,216,92,.65)";x.strokeStyle="#ffb800";x.lineWidth=3;x.beginPath();x.roundRect(q.x-22,q.y-21,44,42,10);x.fill();x.stroke();x.restore()}
      spr(x,"hr_fish",X,Y-7,s,{renk:"yesil",flip:true});etiket(x,n,X,Y+9,{pay:6})});
    kabarcikCiz(x,S);const bek=S.yer.some(v=>v<0);
    serit(x,W,H,{h:54,ow:52,soz:sozSec(S,ok,"Balıklar havuzlarına yola çıktı!",K&&!K.bitti?"Ağlara tek tek bakıyorum…":S.sel!=null?f.nums[S.sel]+" nereye uyuyor? Oraya dokun.":bek?"Hiçbirine uymayan dışarıda kalır.":f.tur%2?"Yalnız bir ağın kuralı değişti.":"Balığa, sonra yerine dokun."),mood:ok?"wow":"happy",hop:z})}};
function agUret(g){return function(r){const K=AGK[g],all=[];for(let n=K.lo;n<=K.hi;n++)all.push(n);const kova=(a,b)=>{const q=[[],[],[],[]];all.forEach(n=>q[agR(n,a,b)].push(n));return q},say=(L,a,b)=>{const c=[0,0,0,0];L.forEach(n=>c[agR(n,a,b)]++);return c},iyi=c=>c[3]>=1&&c[3]<=3&&c[1]<=4&&c[2]<=4&&c[0]<=4&&c.filter(v=>v).length>2;
  for(let d=0;d<4000;d++){const[A,A2]=karis(r,K.A),[B1,B2]=karis(r,K.B);if([[A,B1],[A,B2],[A2,B2]].some(q=>kova(q[0],q[1]).some(v=>v.length<2)))continue;const q=kova(A,B1),ilk=karis(r,[0,1,2,3,ri(r,0,3)].map(k=>sec(r,q[k])));if(new Set(ilk).size<5||!iyi(say(ilk,A,B1))||!iyi(say(ilk,A,B2)))continue;
    if(ilk.filter(n=>agR(n,A,B1)!==agR(n,A,B2)).length<2)continue;const q2=kova(A,B2),ek_=karis(r,[ri(r,0,3),ri(r,1,3),ri(r,0,3)]).slice(0,K.yeni).map(k=>sec(r,q2[k])),hep=ilk.concat(ek_);if(new Set(hep).size<hep.length||!iyi(say(hep,A,B2))||!iyi(say(hep,A2,B2)))continue;
    const fark=hep.filter(n=>agR(n,A,B2)!==agR(n,A2,B2)).length;if(fark<K.oyna||fark===hep.length)continue;if(g!==3&&Math.max(...hep)-Math.min(...hep)<40)continue;
    const T=(tur,a,b,nums,bas,t,q3,ip)=>({tur,lo:K.lo,hi:K.hi,sets:[{lab:a[0],col:AGC[0]},{lab:b[0],col:AGC[1]}],nums,reg:nums.map(n=>agR(n,a,b)),bas,a:"ag-"+tur+"-"+a[0]+b[0]+nums.join("."),t,q:q3,hint:ip,ansTxt:"Bütün balıklar doğru yerde",celebMs:3000}),c1=ilk.map(n=>agR(n,A,B1)),c2=hep.map((n,i)=>i<5?agR(n,A,B2):-1),c3=hep.map(n=>agR(n,A,B2)),ns=["","","İki","Üç"][K.yeni];
    return[T(0,A,B1,ilk,ilk.map(()=>-1),"İki kural","Ağın üstündeki kuralı oku, balığı uyan ağa koy. İkisine de uyuyorsa ortaya koy.","Her sayıya iki soru sor: "+A[1]+", "+B1[1]+"?"),
      T(1,A,B2,ilk,c1,"Kural değişti","Turuncu ağın kuralı değişti. Yeri yanlış kalan balıkları taşı.","Bu kez her sayıya yalnız şunu sor: "+B2[1]+"?"),
      T(2,A,B2,hep,c2,"Yeni balıklar",ns+" balık daha geldi. Kuralları oku, onları da uyan ağa koy.","Yenilere sor: "+A[1]+", "+B2[1]+"? İkisine de uyuyorsa ortaya koy."),
      T(3,A2,B2,hep,c3,"Kural değişti","Şimdi mavi ağın kuralı değişti. Yanlış yerde kalanları bul, taşı.","Dışarıdakileri de unutma. Hepsine sor: "+A2[1]+"?"),
      T(4,A,B1,ilk,ilk.map(()=>-1),"İki kural","Balıkları ağlara ayır.","İki kuralı da sor.")]}throw new Error("ağ üretilemedi")}}
const agDenet=(f,i,F)=>{if(i>3)return null;const c=[0,1,2,3].map(k=>f.reg.filter(v=>v===k).length);return f.reg.every((v,j)=>v===f.bas[j])?"zaten doğru":c[3]<1||c[3]>3?"ortak sayı":i&&f.nums.length<F[i-1].nums.length?"balık azaldı":i&&F[i-1].nums.some((n,j)=>f.nums[j]!==n||f.bas[j]!==F[i-1].reg[j])?"zincir kopuk":[-1,0,1,2,3].some(k=>f.reg.every(v=>v===k))?"tek yer":null};
[2,3,4].forEach(g=>{OYUN["agla"+g]={sinif:g,spec:F=>Object.assign({},AGX),denet:agDenet,uret:agUret(g)};GOREV["agla"+g]="Sayılı balıkları kurallarına göre ağlara ayır"});
/*agla]*/

/*[pbal*/
// =====================================================================================
// 2) BALON BALIĞI (pbal2, pbal3, pbal4). Konu aynı: işlem kartlarıyla hedef sayıya varma.
//    - çocuk hamleleri önce planlar; balık ve sayı yalnız Tamam'dan sonra adım adım değişir (yayındaki pbal1 gibi)
//    - yanlışta balık kendi vardığı sayıda durur; kilit açılınca başa döner, plan boşalır
//    - turlar bağlı: balık yavrularını topluyor, her tur bir öncekinin vardığı sayıdan sürüyor, son turda yuvaya varıyor
// =====================================================================================
const PO={d2:{ad:"Şiş",et:"aynısı kadar",kis:"Şiş",f:v=>v*2,ik:"sis",soz:"aynısı eklenirse",ters:v=>v%2?null:v/2},x2:{ad:"Şiş",et:"2 katı",kis:"2 katı",f:v=>v*2,ik:"sis",soz:"2 katı",ters:v=>v%2?null:v/2},x3:{ad:"Çok şiş",et:"3 katı",kis:"3 katı",f:v=>v*3,ik:"sis",soz:"3 katı",ters:v=>v%3?null:v/3},h2:{ad:"Sön",et:"yarısı",kis:"yarısı",f:v=>v%2?null:v/2,ik:"kab",soz:"yarısı",ters:v=>v*2},
  p1:{ad:"Yem",et:"1 daha",n:1},p5:{ad:"Yem",et:"5 daha",n:5},p10:{ad:"Yem",et:"10 daha",n:10},p100:{ad:"Yem",et:"100 daha",n:100},m5:{ad:"Üfle",et:"5 eksik",n:-5},m10:{ad:"Üfle",et:"10 eksik",n:-10}};
Object.keys(PO).forEach(k=>{const o=PO[k];if(o.n){o.f=v=>v+o.n>0?v+o.n:null;o.kis=(o.n>0?"+":"−")+Math.abs(o.n);o.ik=o.n>0?"yem":"kab";o.soz=o.n>0?o.n+" fazlası":-o.n+" eksiği";o.ters=v=>v-o.n>0?v-o.n:null}});
// f.sin: yol sınıfın sayı sınırında biter (100, 1000, 10000)
const pbYap=(s,P)=>{const Y=[s];for(const p of P){const v=PO[p].f(Y[Y.length-1]);if(v==null)return{Y,dur:p};Y.push(v)}return{Y,dur:null}};
const PX={W:380,H:372,bg:ynBg,LY:206,X(v,u){return clamp(26+v/u*322,20,362)},
  slot(f,i){const w=Math.min(96,(368-(f.k-1)*6)/f.k),x0=(380-f.k*w-(f.k-1)*6)/2;return{x:x0+i*(w+6),y:6,w,h:36}},
  dug(f,i){const n=f.ops.length,w=n>2?120:168,g=6,x0=(380-n*w-(n-1)*g)/2;return{x:x0+i*(w+g),y:258,w,h:54}},
  iw(o){return o.ik!=="yem"?20:o.n===1?11:o.n===100?20:35},ikon(x,ik,cx,cy,s,n){if(ik==="sis")spr(x,"hr_blowfish",cx,cy,s);else if(ik==="yem"){x.save();x.fillStyle="#f08a24";x.strokeStyle="#8a3f06";x.lineWidth=1;if(n===100){x.fillStyle="#d9a05e";x.beginPath();x.moveTo(cx-4,cy-7);x.lineTo(cx+4,cy-7);x.quadraticCurveTo(cx+13,cy+8,cx+6,cy+9);x.lineTo(cx-6,cy+9);x.quadraticCurveTo(cx-13,cy+8,cx-4,cy-7);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(cx-6,cy-9);x.lineTo(cx+6,cy-9);x.lineWidth=3;x.stroke()}else{const st=n>5?2:1,r=n===1?4.6:3.1;for(let i=0;i<n;i++){x.beginPath();x.arc(cx+(n===1?0:(i%5-2)*7),cy+(st>1?(Math.floor(i/5)-.5)*7.6:0),r,0,PI2);x.fill();x.stroke()}}x.restore()}else[[-.22,.16,.24],[.22,-.02,.19],[-.02,-.3,.14]].forEach(q=>{x.save();x.fillStyle="#d9f3ff";x.strokeStyle="#2a86c0";x.lineWidth=1.5;x.beginPath();x.arc(cx+q[0]*s,cy+q[1]*s,q[2]*s,0,PI2);x.fill();x.stroke();x.restore()})},
  sil(S){S.kos=null;S.plan=[]},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S._pt=null;S.plan=[];S.kos=null;S.gv=f.bas;S.ust=f.ust;S.yk=null;
    A.btn("↩ Geri al",()=>{if(S.locked||(S.kos&&!S.kos.bitti))return;if(S.kos)this.sil(S);else if(S.plan.length){S.plan.pop();ses("pop")}S.msg=null});
    A.btn("Tamam",()=>{if(S.locked||(S.kos&&!S.kos.bitti))return;if(S.kos)this.sil(S);if(!S.plan.length){soyle(S,"Önce kartları yerlerine diz.");return}if(S.plan.length<f.k){soyle(S,"Boş kart yeri var. Planı tamamla.");return}S.msg=null;S.gv=f.bas;const q=pbYap(f.bas,S.plan),b=q.Y.findIndex(v=>v>f.sin);if(b>0){q.Y=q.Y.slice(0,b).concat([f.sin]);q.dur=null}S.kos={t0:S.t,Y:q.Y,dur:q.dur,bit:b>0,ik:S.plan.map(k=>PO[k].ik),bitti:false}},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.kos&&!S.kos.bitti))return;if(S.kos)this.sil(S);
    for(let i=0;i<f.ops.length;i++)if(hit(p,this.dug(f,i),2)){if(S.plan.length>=f.k){soyle(S,"Kart yerleri doldu. Değiştirmek için karta dokun.");return}S.plan.push(f.ops[i]);S.msg=null;mesajSil();ses("pop");return}
    for(let i=0;i<S.plan.length;i++)if(hit(p,this.slot(f,i),2)){S.plan.splice(i,1);S.msg=null;ses("pop");return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,LY=this.LY,d=tik(S),ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.3:1,AD=40,X=v=>this.X(v,S.ust);let K=S.kos,ad=-1,u=0;
    if(K){const n=K.Y.length-1,e=S.t-K.t0-6;ad=clamp(Math.floor(e/AD),0,Math.max(0,n-1));u=K.bitti?1:yum(clamp((e-ad*AD)/(AD-10),0,1));if(!K.bitti){S.gv=n?K.Y[ad]+(K.Y[ad+1]-K.Y[ad])*u:K.Y[0];S.ust=Math.max(S.ust,f.ust,yolU(S.gv));if(e>=n*AD+12){K.bitti=true;K.t1=S.t;const v=K.Y[n];S.gv=v;
        if(!K.dur&&!K.bit&&v===f.hed){kabarcik(S,X(v),LY-40,14);bitir(S,A)}else{const y=f.hed>f.bas?1:-1;soyle(S,K.bit?"Balık yolun sonuna geldi. Son karttan önce hangi sayıdaydı?":K.dur?(K.dur==="h2"?v+" iki eşit parçaya bölünür mü? Önce hangi kart gelmeli?":"Balık "+v+" sayısında. "+(-PO[K.dur].n)+" geri gidecek kadar yol var mı?"):(v-f.bas)*y<0?"Balık "+v+" sayısında durdu. "+f.hed+" ondan büyük mü, küçük mü?":(v-f.hed)*y<0?"Balık "+v+" sayısında durdu. "+ek(f.hed,"e")+" kaç kaldı?":"Balık "+v+" sayısında durdu. "+ek(f.hed,"i")+" kaç geçti?");A.fail()}}}}
    if(K&&K.bitti&&!ok&&kilitBitti(K,S)){this.sil(S);S.msg=null;K=null;ad=-1;u=0}
    if(!S.kos&&!ok){S.gv=yak(S.gv,f.bas,d,.12);S.ust=Math.abs(S.ust-f.ust)<f.ust*.01?f.ust:yak(S.ust,f.ust,d,.12)}
    // yol, balığın vardığı sayıya göre uzar: eşit adım bozulmaz
    const UST=S.ust,ADM=UST>f.ust*1.01?pbUst(UST/1.02)[0]:f.adim;
    kum(x,W,LY+42,H-LY-42);
    // plan yerleri
    for(let i=0;i<f.k;i++){const b=this.slot(f,i),p=S.plan[i],su=K&&!K.bitti&&ad===i;if(p){kart(x,b,"",17,{bg:"#fffaf0",line:su?"#ffb020":ok?"#1f9d68":"#7c5cff",lw:su?4:2.4});const o=PO[p],tw=yazW(x,o.kis,17,"900"),iw=this.iw(o),X0=b.x+(b.w-iw-5-tw)/2;this.ikon(x,o.ik,X0+iw/2,b.y+18,17,o.n);yaz(x,o.kis,X0+iw+5+tw/2,b.y+19,17,"#22314d","900")}else{x.save();x.fillStyle="rgba(255,255,255,.16)";x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=2;x.setLineDash([6,5]);x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();x.stroke();x.restore();yaz(x,(i+1)+".",b.x+b.w/2,b.y+19,18,"#fff","900")}}
    // sayı yolu
    x.save();x.strokeStyle="#fff";x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(X(0)-6,LY);x.lineTo(X(UST)+6,LY);x.stroke();for(let v=0;v<=UST*1.0001;v+=ADM/5){const b=Math.round(v/ADM*5)%5===0;x.lineWidth=b?2.6:1.4;x.beginPath();x.moveTo(X(v),LY-(b?8:5));x.lineTo(X(v),LY+(b?8:5));x.stroke()}x.restore();
    for(let v=0;v<=UST*1.0001;v+=ADM)if(Math.abs(X(v)-X(f.hed))>(UST>999?52:42))yaz(x,v,X(v),LY+21,17,"#fff","900");
    // hedef: yavru ya da yuva
    const tx=X(f.hed),yv=Math.sin(S.t/17)*6*a;if(f.son){sprG(x,"hr_coral",tx,LY-4,46)}else if(!ok||z<18)spr(x,"hr_blowfish",tx,LY-28+yv,28,{renk:"sari",flip:f.hed<f.bas});etiket(x,f.hed,tx,LY+22,{bg:ok?"#1f9d68":"#e8590c",line:"#fff",col:"#fff",pay:12});
    // yapılan hamlelerin yayları
    if(K)for(let i=0;i<=ad&&i<K.Y.length-1;i++){const p=X(K.Y[i]),q=i<ad||K.bitti?X(K.Y[i+1]):X(S.gv),h=Math.min(40,12+Math.abs(q-p)*.3);if(Math.abs(q-p)<2)continue;x.save();x.strokeStyle={sis:"#7fd4ff",yem:"#ffb020",kab:"#fff"}[K.ik[i]];x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(p,LY-9);x.quadraticCurveTo((p+q)/2,LY-9-h*2,q,LY-9);x.stroke();x.restore()}
    // balık, arkasında bulduğu yavrular
    const bs=38+Math.min(1,S.gv/f.ust)*26,gx=clamp(X(S.gv)+(K||ok?0:Math.sin(S.t/31)*7*a),bs/2+4,W-bs/2-4),yon=f.hed>=f.bas?1:-1,op=K&&!K.bitti&&S.plan[ad]?PO[S.plan[ad]]:null,hop=op?-Math.sin(u*Math.PI)*20:0,by=LY-12-bs/2+hop+(ok?-Math.abs(Math.sin(z/9))*6*a:-3+Math.sin(S.t/19)*7*a);
    const ns=f.tur+(ok&&!f.son&&z>=18?1:0);/* yavrular arkada yüzer; kenara sığmazsa balığın üstünde sıralanır */const ge=X(S.gv)-yon*(bs/2+12+(ns-1)*17+17),ust_=ns&&(ge<0||ge>W)?1:0;S.yk=S.yk==null?ust_:yak(S.yk,ust_,d,.15);const yy=Math.max(56,by-bs/2-13)-24;for(let i=0;i<ns;i++){const ax=clamp(gx-yon*(bs/2+12+i*17),10,W-10),ux=clamp(gx,bs/2+4,W-10-(ns-1)*8.5-10)+(i-(ns-1)/2)*17;spr(x,"hr_blowfish",ax+(ux-ax)*S.yk,by+8+(yy-by-8)*S.yk+Math.sin(S.t/14+i*2)*(7-4*S.yk)*a,20,{renk:"sari",flip:yon>0})}
    spr(x,"hr_blowfish",gx,by,bs*(op&&op.ik==="sis"?1+.18*Math.sin(u*Math.PI):op&&op.ik==="kab"?1-.12*Math.sin(u*Math.PI):1),{flip:yon>0,rot:Math.sin(S.t/24)*.05*a});if(op&&op.ik!=="sis"&&u<.9)this.ikon(x,op.ik,gx+yon*(bs/2+(op.ik==="yem"&&op.n>1?20:12)),by,20,op.n);
    etiket(x,Math.round(S.gv),gx,Math.max(56,by-bs/2-13),{line:ok?"#1f9d68":"#22314d"});
    // hamle kartları
    if(!ok)f.ops.forEach((k,i)=>{const b=this.dug(f,i),o=PO[k];kutuCiz(x,b,"",17);const tw=yazW(x,o.ad,17,"900"),iw=this.iw(o),X0=b.x+(b.w-iw-5-tw)/2;this.ikon(x,o.ik,X0+iw/2,b.y+16,20,o.n);yaz(x,o.ad,X0+iw+5+tw/2,b.y+17,17,"#5b3fd6","900");yaz(x,o.et,b.x+b.w/2,b.y+39,17,"#22314d","900")});
    else hap(x,K.Y.join(" → "),W/2,284,18,"#1f7a55","#fff");
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:50,soz:sozSec(S,ok,f.son?"Bütün aile yuvada!":"Yavrusunu buldu!",K&&!K.bitti?(op?buyuk(op.et)+"…":"Balık yola çıkıyor…"):S.plan.length>=f.k?"Planı bir daha düşün, sonra karar ver.":S.plan.length?"Sıradaki kart hangisi?":"Kartları sırayla diz. Bir kartı iki kez kullanabilirsin."),mood:ok?"wow":"happy",hop:z})}};
const pbHep=(ops,k)=>{let L=[[]];for(let i=0;i<k;i++)L=[].concat(...L.map(p=>ops.map(o=>p.concat(o))));return L};
const pbVar=(s,ops,k,t)=>pbHep(ops,k).filter(p=>{const q=pbYap(s,p);return!q.dur&&q.Y[q.Y.length-1]===t});
const pbUst=m=>{const A=[5,10,20,25,50,100,200,250,500,1000,2000].find(s=>m/s<=5)||2000;return[A,Math.ceil(m/A)*A]};
const yolU=v=>v*1.02;
function pbGun(PL,b0,Q,sin_){return function(r){for(let d=0;d<20000;d++){let s=ri(r,b0[0],b0[1]);const F=[];for(let i=0;i<PL.length;i++){const p=PL[i],hep=karis(r,pbHep(p.ops,p.k)).slice(0,40);let f=null;if(p.bes)s=5*ri(r,1,p.bes);for(const c of hep){if(new Set(c).size<2)continue;const q=pbYap(s,c);if(q.dur)continue;if(sin_===1000&&c.some((k,j)=>k==="h2"&&q.Y[j]>98))continue; /* 3. sınıfta yarısı alınan sayı iki basamaklı */const t=q.Y[q.Y.length-1],mx=Math.max(...q.Y);if(t<=0||t>p.lim||mx>p.lim||t===s||(p.alt&&t<p.alt)||(p.bes&&q.Y.some(v=>v%5)))continue;if(p.k===2&&(!c.includes(p.ops[0])||c[0]===p.ops[0]&&c[1]===p.ops[1]))continue; /* soldan sağa dizmek tutmasın */const[ad,ust]=pbUst(Math.max(mx,s)*1.04);if(Math.abs(t-s)/ust*322<64)continue;
      if(pbVar(s,p.ops,p.k,t).length>(p.k>2?2:1))continue;let az=p.ops.some(o=>pbVar(s,[o],p.k,t).length>0);for(let k=1;k<p.k;k++)if(pbVar(s,p.ops,k,t).length)az=true;if(az)continue;f={tur:i,sin:sin_,son:i===3,bas:s,hed:t,ops:p.ops,k:p.k,ust,adim:ad,coz:c};break}
      if(!f)break;F.push(f);s=f.hed}
    if(F.length<4)continue;if(new Set(F.map(f=>f.coz.join())).size<4)continue;
    F.forEach((f,i)=>{const o=f.ops,te=o.filter(k=>PO[k].ters(f.hed)!=null),e0=sec(r,te.length?te:o),e=i===1?f.coz[f.coz.length-1]:e0,n=f.bas,h=f.hed,kat=f.coz.find(k=>!PO[k].n)||f.coz[0],ilk=f.coz.length===2?f.coz[0]:f.coz.includes(o[0])?o[0]:PO[kat].f(n)!=null?kat:f.coz[0]; /* ipucu yalnız çözümde geçen kartı söyler */f.q=Q[i].replace("{b}",n).replace("{h}",h).replace("{hde}",ek(h,"de")).replace("{bden}",ek(n,"den"));f.t="Hedef sayıya ulaşma";f.ansTxt=pbYap(n,f.coz).Y.join(" → ");f.a="pb-"+n+"-"+h+"-"+o.join("");f.celebMs=3200;
      f.hint=[n+" sayısının "+(ilk==="d2"?"üstüne aynısı eklenirse kaç olur":PO[ilk].soz+" kaç eder")+"? Sonra öbür kart"+(o.length>2?"ları":"ı")+" düşün.","Sondan düşün. Balık "+h+" sayısına “"+PO[e].et+"” kartıyla geldiyse önceki sayı kaçtı?",n+" ile dene: “"+PO[kat].et+"” kartı önce mi, sonra mı gelirse "+ek(h,"e")+" yaklaşırsın?",n+" ile "+h+" arası "+Math.abs(h-n)+". Bu yolun çoğunu hangi kart alır?"][i]});
    return F.concat([Object.assign(kopya(F[0]),{q:"Kartları diz, balığı hedefe ulaştır."})])}throw new Error("balon günü yok")}}
const pbDenet=(f,i,F)=>i>3?null:pbVar(f.bas,f.ops,f.k,f.hed).length<1?"çözüm yok":f.ops.some(o=>{const q=pbYap(f.bas,Array(f.k).fill(o));return!q.dur&&q.Y[f.k]===f.hed})?"tek kart yetiyor":i&&f.sin===100&&f.bas!==F[i-1].hed?"zincir kopuk":i&&f.k<F[i-1].k?"kolaylaşıyor":null;
const PBQ=["Balık {b} sayısında, yavrusu {h} sayısında. Kartları diz, buluşsunlar!","İkinci yavru {hde}! Balık {bden} yola çıkıyor. Kartları hangi sırayla dizmelisin?","Son yavru {h} sayısında bekliyor. Planı yap, balık onu da alsın.","Üç yavru da bulundu! Yuva {hde}. Aileyi yuvaya götürecek kartları diz."];
OYUN.pbal2={sinif:2,spec:F=>Object.assign({},PX),denet:pbDenet,uret:pbGun([{ops:["d2","p1","p5"],k:2,lim:30},{ops:["d2","p5","p10"],k:2,lim:60},{ops:["d2","p1","p10"],k:3,lim:99},{ops:["d2","p10","m10"],k:3,lim:99}],[2,6],PBQ,100)};
OYUN.pbal3={sinif:3,spec:F=>Object.assign({},PX),denet:pbDenet,uret:pbGun([{ops:["x2","p5","p10"],k:2,lim:40,bes:2},{ops:["x2","p10","m5"],k:2,lim:60,bes:5},{ops:["x3","p5","p10"],k:2,lim:80,bes:4},{ops:["x3","p10","m5"],k:2,lim:100,bes:5}],[5,10],PBQ,1000)}; /* 31.12 Sinan hoca: beşer onar kolay sayılar, iki kart; her tur kendi sayısından başlar */
OYUN.pbal4={sinif:4,spec:F=>Object.assign({},PX),denet:pbDenet,uret:pbGun([{ops:["x2","p10","p100"],k:2,lim:250,alt:110,bes:10},{ops:["x3","p100","m10"],k:2,lim:400,alt:160,bes:10},{ops:["x2","p100","m10"],k:3,lim:600,alt:250,bes:12},{ops:["x3","p100","m10"],k:3,lim:1000,alt:400,bes:12}],[10,40],PBQ,10000)};
// ---- örnek (öğretmenler, 30.12)
_ornekli(PX,450,f=>{const a=f.ops[0],b=f.ops[f.ops.length-1],Y=[3,PO[a].f(3)];Y.push(PO[b].f(Y[1]));const u=pbUst(Y[2]*1.04);return[{bas:3,hed:Y[2],ops:f.ops,k:2,ust:u[1],adim:u[0],son:false,tur:0,sin:f.sin,Y},{_pt:null,plan:[],kos:null,gv:3,ust:u[1],yk:null}]},(e,s,f)=>{const a=f.ops[0],b=f.ops[f.ops.length-1],Y=f.Y;s.plan=e<60?[]:e<110?[a]:[a,b];if(e>=150){if(!s.kos)s.kos={Y,dur:null,bit:false,ik:[PO[a].ik,PO[b].ik],bitti:false};const w=e<195?(e-150)*.88:e<300?39.9:Math.min(79.5,40+(e-300)*.88);s.kos.t0=e-6-w}return e<60?"Balık 3 sayısında, yavrusu "+Y[2]+" sayısında.":e<150?"Önce "+PO[a].ad+", sonra "+PO[b].ad+" kartını dizdik.":e<300?(a==="d2"?"Şişti: 3 daha gitti, 6 oldu.":PO[a].ad+": 3 sayısının "+PO[a].et+" "+Y[1]+" eder."):"Yem yedi: "+PO[b].et+", "+Y[2]+" oldu."});
[2,3,4].forEach(g=>_ornekTur(OYUN["pbal"+g]));
[2,3,4].forEach(g=>{GOREV["pbal"+g]="Kartları diz, balon balığını yavrularına ulaştır"});
/*pbal]*/

/*[dalis*/
// =====================================================================================
// 3) TERSİNE DALIŞ (tdal1, tdal2). Konu aynı: sondan başa düşünme.
//    tdal1: halattaki düğümler büyük ve aralıklı; soru Okti'nin nerede olduğunu ve ne yapılacağını söyler
//    tdal2: kartlar sağ sütunda, sandık ve derinliği hep açıkta; yanlışta fark sayısı yazılmaz
//    ikisinde de yanlıştan sonra halka ve Okti başa döner
// =====================================================================================
const TA={W:380,H:372,bg:ynBg,HX:62,Y(v){return 20+v*14.2},
  dug(){return[{d:-1,x:222,y:196,w:150,h:46},{d:1,x:222,y:250,w:150,h:46}]},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S._pt=null;S.g=f.son;S.an=null;S.gy=this.Y(f.son);S.oy=this.Y(f.son);
    A.btn("↩ Başa al",()=>{if(S.locked||(S.an&&!S.an.bitti))return;S.an=null;S.g=f.son;S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;S.an=null;if(S.g===f.son){soyle(S,"Önce halkayı başladığı düğüme götür.");return}S.msg=null;const Y=[S.g];f.ad.forEach(d=>Y.push(Y[Y.length-1]+d));S.an={t0:S.t,Y,bitti:false}},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){S.an=null;S.g=f.son}let v=null;for(const b of this.dug())if(hit(p,b,2))v=S.g+b.d;if(v==null&&p.x<104&&p.y<316)v=Math.round((p.y-20)/14.2);if(v==null)return;{const uc=v<0||v>20;v=clamp(v,0,20);if(v!==S.g){S.g=v;ses("pop")}S.msg=null;mesajSil();if(uc)soyle(S,v?"İp burada bitiyor, 20. düğüm son.":"Burası en üst düğüm.")}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,d=tik(S),ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.3:1,K=S.an,HX=this.HX,Y=v=>this.Y(v);
    let hy=Y(f.son),adim=-1;if(K){const n=f.ad.length,e=(S.t-K.t0-34)/44;adim=clamp(Math.floor(e),-1,n-1);if(e<0)hy=this.Y(f.son)+(Y(K.Y[0])-Y(f.son))*yum((S.t-K.t0)/30);else{const i=Math.min(n-1,Math.floor(e)),u=yum(clamp(e-i,0,1));hy=Y(K.Y[i])+(Y(K.Y[i+1])-Y(K.Y[i]))*u}
      if(!K.bitti&&e>=n+.15){K.bitti=true;K.t1=S.t;const v=K.Y[n];if(v===f.son){kabarcik(S,HX+40,Y(f.son),12);bitir(S,A)}else{soyle(S,(v>20?"Okti ipin sonunu geçti.":"Okti "+v+". düğümde durdu.")+" Sandık kaç düğüm "+(v<f.son?"aşağıda?":"yukarıda?"));A.fail()}}
      else if(K.bitti&&!ok&&kilitBitti(K,S)){S.an=null;S.g=f.son}}
    // halat ve düğümler
    x.save();x.lineCap="round";x.beginPath();const sal=v=>HX+Math.sin(S.t/30+v*.35)*1.6*a*(v/20);for(let v=0;v<=20;v+=.5)v?x.lineTo(sal(v),Y(v)):x.moveTo(sal(v),Y(v)-14);x.strokeStyle="#7a4f1e";x.lineWidth=6;x.stroke();x.strokeStyle="#f2d39b";x.lineWidth=2.6;x.setLineDash([6,5]);x.stroke();x.restore();
    for(let v=0;v<=20;v++){const b=v%5===0;x.save();x.fillStyle=b?"#ffd85c":"#d9954a";x.strokeStyle="#5b3a12";x.lineWidth=1.6;x.beginPath();x.arc(sal(v),Y(v),b?6.4:5.4,0,PI2);x.fill();x.stroke();x.restore();if(b&&Math.abs(v-f.son)>1)yaz(x,v,HX-32,Y(v)+1,17,"#fff","900")}
    // sandık kendi düğümünde, Okti'nin durduğu düğüm etiketli
    const sy=Y(f.sandik);{const kx=HX+108,ky=sy+17,kb=H-50;if(kb>ky+4){x.save();const kg=x.createLinearGradient(kx-30,0,kx+30,0);kg.addColorStop(0,"#5f7c93");kg.addColorStop(.5,"#4d687e");kg.addColorStop(1,"#3a5267");x.fillStyle=kg;x.beginPath();x.moveTo(kx-27,ky);x.lineTo(kx+27,ky);x.lineTo(kx+20,ky+(kb-ky)*.3);x.lineTo(kx+25,ky+(kb-ky)*.62);x.lineTo(kx+31,kb);x.lineTo(kx-31,kb);x.lineTo(kx-22,ky+(kb-ky)*.55);x.lineTo(kx-24,ky+(kb-ky)*.25);x.closePath();x.fill();x.restore()}}x.save();x.fillStyle="#e7cf96";x.strokeStyle="#b98f52";x.lineWidth=1.5;x.beginPath();x.ellipse(HX+108,sy+17,34,8,0,0,PI2);x.fill();x.stroke();x.restore();sandik(x,HX+108,sy+16,36,ok&&f.sandik===f.son?yum(z/20):0);if(ok&&f.sandik===f.son)halka(x,{x:HX+90,y:sy-18,w:36,h:34},"#ffd43b");
    etiket(x,f.son+".",HX-32,Y(f.son)+(f.son%5===0?0:0),{bg:"#ffd85c"});
    // halka: çocuğun seçtiği düğüm
    S.gy=yak(S.gy,Y(S.g),d,.25);spr(x,"e_1f6df",HX,S.gy,30,{rot:Math.sin(S.t/22)*.08*a});
    // hareket kartları
    f.ad.forEach((q,i)=>{const b={x:222,y:12+i*50,w:150,h:42},su=K&&!K.bitti&&adim===i;kart(x,b,"",17,{bg:su?"#fff3bf":"#fffdf2",line:su?"#ffb020":"#c9a45a",lw:su?4:2});yaz(x,Math.abs(q)+" düğüm "+(q>0?"indi":"çıktı"),b.x+64,b.y+22,17,"#22314d","900");x.save();x.translate(b.x+137,b.y+21);if(q<0)x.scale(1,-1);x.strokeStyle=q>0?"#1f6fb2":"#c2410c";x.lineWidth=3.4;x.lineCap="round";x.lineJoin="round";x.beginPath();x.moveTo(0,-9);x.lineTo(0,8);x.moveTo(-5,3);x.lineTo(0,9);x.lineTo(5,3);x.stroke();x.restore()});
    oktiCiz(x,HX+42,hy+19+(K?0:Math.sin(S.t/18)*3*a)-(ok?Math.abs(Math.sin(z/8))*5*a:0),42,{mood:ok?"wow":"happy"});
    if(!ok)this.dug().forEach(b=>kutuCiz(x,b,b.d<0?"halka yukarı ▲":"halka aşağı ▼",17));else hap(x,f.oz,276,132,17,"#1f7a55","#fff");
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:50,soz:sozSec(S,ok,"Okti'nin yolunu buldun!",K&&!K.bitti?"Okti yolu baştan yapıyor…":S.g===f.son?"Düğüme dokun, halka oraya gider.":"Okti buradan başlarsa nereye varır?"),mood:ok?"wow":"happy",hop:0})}};
OYUN.tdal1={sinif:1,spec:F=>Object.assign({},TA),denet(f,i,F){let v=f.bas;for(const d of f.ad){v+=d;if(v<0||v>20)return"dışarı"}return v!==f.son?"tutmuyor":f.bas===f.son?"aynı yer":i&&i<4&&F[i-1].bas!==f.son?"zincir kopuk":null},uret(r){for(let k=0;k<900;k++){const son=ri(r,14,16),T=[[ri(r,2,3)],[ri(r,3,5)],[ri(r,2,4),ri(r,1,3)],[-ri(r,2,3),ri(r,4,7)]];let s=son;const F=T.map(ad=>{const bas=s-ad.reduce((p,q)=>p+q,0),f={bas,son:s,sandik:son,ad};s=bas;return f});if(F[3].bas<1||F[3].bas+F[3].ad[0]<0||F[3].bas===F[3].son||Math.abs(F[3].bas-F[3].son)<2||F[2].ad[0]===F[2].ad[1]||new Set(F.map(f=>f.son-f.bas)).size<4)continue;if(F.some(f=>OYUN.tdal1.denet(f,0,F)))continue;
    const say=q=>Math.abs(q),Q=[f=>["Okti "+say(f.ad[0])+" düğüm inip sandığa vardı. Halkayı başladığı düğüme götür.","Aşağı indiyse başladığı düğüm yukarıdadır. "+ek(f.son,"den")+" geriye say."],f=>["Okti "+f.son+". düğüme "+say(f.ad[0])+" düğüm inerek gelmişti. Halkayı başladığı düğüme götür.",f.son+". düğümden yukarı "+say(f.ad[0])+" düğüm say."],f=>["Okti "+f.son+". düğüme iki kez inerek gelmişti. Başladığı düğümü bul.","Önce son kartı geri al: "+say(f.ad[1])+" düğüm yukarı. Sonra ilk kartı."],f=>["Okti önce çıktı, sonra indi: şimdi "+f.son+". düğümde. Nereden başladı?","İnişi geri almak için "+say(f.ad[1])+" düğüm çık. Çıkışı geri almak için in."]];
    F.forEach((f,i)=>{const q=Q[i](f);f.q=q[0];f.hint=q[1];f.t=i<2?"Geriye düşünme":"İki adım geriye";f.oz="Başlangıç: "+f.bas+". düğüm";f.ansTxt="Okti "+f.bas+". düğümden başladı";f.a="td1-"+f.bas+"-"+f.ad.join(".");f.celebMs=3000});return F.concat([Object.assign(kopya(F[0]),{q:"Halkayı Okti'nin başladığı düğüme götür."})])}throw new Error("dalış yok")}};
GOREV.tdal1="Geriye düşün, Okti'nin başladığı düğümü bul";
const TB={W:380,H:372,bg:ynBg,LX:60,Y(v){return 26+v*2.78},
  dug(){return[{d:-1,x:256,y:192,w:116,h:46},{d:1,x:256,y:246,w:116,h:46}]},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S._pt=null;S.g=f.e;S.an=null;S.oyn=0;S.oy=this.Y(f.e);
    A.btn("↩ Başa al",()=>{if(S.locked||(S.an&&!S.an.bitti))return;S.an=null;S.g=f.e;S.oyn=0;S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){S.an=null;S.g=f.e;S.oyn=0}if(!S.oyn||S.g===f.e){soyle(S,"Önce Okti'yi başladığı derinliğe götür.");return}S.msg=null;const Y=[S.g];let dis=false;for(const o of f.ops){const v=Y[Y.length-1]+o;if(v<0||v>100){dis=true;Y.push(clamp(v,0,100));break}Y.push(v)}S.an={t0:S.t,Y,dis,bitti:false}},"")},
  koy(p,S){const f=S.f;if(S.locked||(S.an&&!S.an.bitti)||p.x>236||p.y>312)return;if(S.an)S.an=null;S.g=clamp(Math.round((p.y-26)/2.78),0,100);S.oyn=1;S.msg=null},
  down(p,S,A){const f=S.f;if(S.locked||(S.an&&!S.an.bitti))return;for(const b of this.dug())if(hit(p,b,2)){if(S.an){S.an=null;S.g=f.e}if(S.g+b.d<0||S.g+b.d>100){mesajSil();soyle(S,b.d<0?"Burası deniz yüzeyi, 0 metre.":"Cetvel 100 metrede bitiyor.");return}S.g=clamp(S.g+b.d,0,100);S.oyn=1;S.msg=null;ses("pop");mesajSil();return}this.koy(p,S);mesajSil()},
  move(p,S,A){if(!S.an)this.koy(p,S)},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,d=tik(S),ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.3:1,K=S.an,LX=this.LX,Y=v=>this.Y(v),n=f.ops.length;
    let hv=S.g,adim=-1,hx=112;if(K){const m=K.Y.length-1,e=(S.t-K.t0-8)/46;adim=clamp(Math.floor(e),0,m-1);const u=yum(clamp(e-adim,0,1));hv=K.Y[adim]+(K.Y[adim+1]-K.Y[adim])*u;if(!K.bitti&&e>=m+.15){K.bitti=true;K.t1=S.t;const v=K.Y[m];if(!K.dis&&v===f.e){kabarcik(S,205,Y(f.e),14);bitir(S,A)}else{soyle(S,K.dis?"Okti yolun sonuna geldi. Kartın tersini yaparsan nereye gidersin?":"Okti "+v+" metrede durdu. Sandık kaç metre "+(v<f.e?"aşağıda?":"yukarıda?"));A.fail()}}
      else if(K.bitti&&!ok&&kilitBitti(K,S)){S.an=null;S.g=f.e;S.oyn=0}}
    // geçen balık ve kabarcıklar: sahne beklerken de canlı
    {const u=(S.t*.7*a+90)%480;spr(x,"hr_tropical_fish",W+50-u,176+Math.sin(S.t/22)*7*a,34,{al:.9});for(let i=0;i<5;i++){const q=(S.t*.6*a+i*62)%310;x.save();x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=1.8;x.beginPath();x.arc(158+i*17+Math.sin(S.t/16+i)*5*a,312-q,3+i%3*1.6,0,PI2);x.stroke();x.restore()}}
    // derinlik cetveli
    x.save();x.fillStyle="rgba(255,255,255,.94)";x.strokeStyle="#2b4a6f";x.lineWidth=1.4;x.beginPath();x.roundRect(LX-9,Y(0)-8,18,Y(100)-Y(0)+16,6);x.fill();x.stroke();for(let v=0;v<=100;v+=5){const b=v%10===0;x.lineWidth=b?2.2:1.2;x.beginPath();x.moveTo(LX-(b?9:5),Y(v));x.lineTo(LX+(b?9:5),Y(v));x.stroke()}x.restore();for(let v=0;v<=100;v+=10)yaz(x,v,LX-28,Y(v)+1,17,"#fff","900");
    // sandık ve derinliği: kartlar sağ sütunda olduğu için hep açıkta
    const ey=Y(f.e);x.save();x.strokeStyle="rgba(255,216,92,.95)";x.lineWidth=2;x.setLineDash([5,4]);x.beginPath();x.moveTo(LX+10,ey);x.lineTo(170,ey);x.stroke();x.restore();{const kx=208,ky=ey+15,kb=H-50;if(kb>ky+4){x.save();const kg=x.createLinearGradient(kx-30,0,kx+30,0);kg.addColorStop(0,"#5f7c93");kg.addColorStop(.5,"#4d687e");kg.addColorStop(1,"#3a5267");x.fillStyle=kg;x.beginPath();x.moveTo(kx-27,ky);x.lineTo(kx+27,ky);x.lineTo(kx+20,ky+(kb-ky)*.3);x.lineTo(kx+25,ky+(kb-ky)*.62);x.lineTo(kx+31,kb);x.lineTo(kx-31,kb);x.lineTo(kx-22,ky+(kb-ky)*.55);x.lineTo(kx-24,ky+(kb-ky)*.25);x.closePath();x.fill();x.restore()}}x.save();x.fillStyle="#e7cf96";x.strokeStyle="#b98f52";x.lineWidth=1.5;x.beginPath();x.ellipse(208,ey+15,30,7,0,0,PI2);x.fill();x.stroke();x.restore();if(ok){x.save();x.fillStyle="rgba(255,232,120,.5)";x.beginPath();x.arc(208,ey,28+Math.sin(z/8)*3,0,PI2);x.fill();x.restore()}x.save();x.translate(208,ey+15);x.rotate(ok?0:Math.sin(S.t/20)*.07*a);sandik(x,0,0,36,ok?yum(z/20):0);x.restore();
    // yapılan yol
    if(K)for(let i=0;i<=adim;i++){const p=Y(K.Y[i]),q=i<adim||K.bitti?Y(K.Y[i+1]):Y(hv),X=86+i*9;x.save();x.strokeStyle=f.ops[i]>0?"#bfe3ff":"#ffc9a0";x.lineWidth=4;x.lineCap="round";x.beginPath();x.moveTo(X,p);x.lineTo(X,q);x.stroke();x.restore()}
    if(K&&K.bitti&&!ok&&!K.dis){x.save();x.strokeStyle="rgba(255,150,40,"+(.65+.35*Math.sin(S.t/6))+")";x.lineWidth=4;x.setLineDash([5,6]);x.beginPath();x.moveTo(150,Y(K.Y[K.Y.length-1]));x.lineTo(150,ey);x.stroke();x.restore()}
    const oy=Y(hv);S.oy=K?oy:yak(S.oy,oy,d,.35);oktiCiz(x,hx+8,S.oy+19+(K?0:Math.sin(S.t/17)*3*a)-(ok?Math.abs(Math.sin(z/8))*5*a:0),42,{mood:ok?"wow":"happy"});if(!K){const yk=Math.abs(S.oy-ey)<26;etiket(x,S.g+" m",yk?hx+8:hx+52,yk?(S.oy>262?S.oy-32:S.oy+33):clamp(S.oy,14,304))}etiket(x,f.e+" m",208,ey<40?ey+31:ey-24,{bg:"#ffd85c"});
    // hareket kartları
    f.ops.forEach((q,i)=>{const b={x:250,y:10+i*50,w:124,h:42},su=K&&!K.bitti&&adim===i;kart(x,b,"",17,{bg:su?"#fff3bf":"#fffdf2",line:su?"#ffb020":"#c9a45a",lw:su?4:2});yaz(x,(f.ops.length>1?i+1+") ":"")+Math.abs(q)+" m "+(q>0?"indi":"çıktı"),b.x+62,b.y+22,17,q>0?"#1d4f91":"#b4571a","900")});
    if(!ok)this.dug().forEach(b=>kutuCiz(x,b,b.d<0?"1 m yukarı":"1 m aşağı",17));
    if(ok)f.oz.forEach((t,i)=>hap(x,t,309,200+i*32,17,"#1f7a55","#fff"));
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:50,soz:sozSec(S,ok,"Okti'nin yolunu buldun!",K&&!K.bitti?"Okti kartları sırayla yapıyor…":S.oyn?"Buradan başlarsa sandığa varır mı?":"Okti'yi cetvelde sürükle."),mood:ok?"wow":"happy",hop:0})}};
OYUN.tdal2={sinif:2,spec:F=>Object.assign({},TB),denet(f,i,F){let v=f.s;for(const o of f.ops){v+=o;if(v<4||v>96)return"dışarı"}return v!==f.e?"tutmuyor":f.s===f.m0?"zaten orada":i&&i<4&&F[i-1].s!==f.m0?"zincir kopuk":null},uret(r){for(let k=0;k<3000;k++){let m0=0;const F=[];for(const isr of[[1],[-1],[1,-1],[-1,1]]){let f=null;for(let g=0;g<60&&!f;g++){const s=F.length?ri(r,12,88):ri(r,2,5)*10+ri(r,1,4),ops=isr.map(q=>q*(F.length?ri(r,11,38):ri(r,2,4)*10));let v=s,iyi=Math.abs(s-m0)>8;ops.forEach(o=>{v+=o;if(v<4||v>96)iyi=false});if(iyi&&Math.abs(v-s)>7&&ops.every(o=>F.length===0||o%10))f={s,ops,e:v,m0}}if(!f)break;F.push(f);m0=f.s}if(F.length<4)continue;
    const Q=["Okti ilk adımda "+Math.abs(F[0].ops[0])+" m inerek sandığa vardı. Hangi derinlikten başlamış olabilir? Onu o derinliğe götür.","Sandık yer değişti! Okti bu kez yukarı çıkarak vardı. Nereden başladı?","Okti önce "+Math.abs(F[2].ops[0])+" m indi, sonra "+Math.abs(F[2].ops[1])+" m çıktı, sandığı buldu. Geriye doğru git: Okti nereden başladı?","Şimdi önce "+Math.abs(F[3].ops[0])+" m çıktı, sonra "+Math.abs(F[3].ops[1])+" m indi, sandığı buldu. Geriye doğru git, başladığı yeri bul."];
    F.forEach((f,i)=>{const L=f.ops[f.ops.length-1],g=q=>Math.abs(q)+" metre "+(q>0?"yukarı":"aşağı");let v=f.e;f.oz=[];f.ops.slice().reverse().forEach(o=>{const w=v-o;f.oz.push(v+(o>0?" − ":" + ")+Math.abs(o)+" = "+w);v=w});f.q=Q[i];f.hint=i<2?"Sandık "+f.e+" metrede. "+(L>0?"İnişi":"Çıkışı")+" geri almak için hangi yana gidersin?":i===2?"Önce son kartı geri al: "+f.e+" metreden hangi yana gidersin? Sonra ilk kartı.":"Son kart iniş. "+f.e+" sayısından geri çıkınca kaç metre olur?";f.t=i<2?"Bir hareket":"İki hareket";f.ansTxt=f.oz.join(", ");f.a="td2-"+f.s+"-"+f.ops.join(".");f.celebMs=3200});return F.concat([Object.assign(kopya(F[0]),{q:"Okti'nin başladığı derinliği bul."})])}throw new Error("dalış2 yok")}};
GOREV.tdal2="Sandıktan geriye düşün, Okti'nin başladığı derinliği bul";
/*dalis]*/

/*[iskele*/
// =====================================================================================
// 4) İSKELE DİREKLERİ (iskel1, iskel2). Konu aynı: direk ile aralığı ayırma.
//    - çocuk gereken tahtayı bir kerede sala yükler; tahtalar ancak Tamam'da çakılır, bu yüzden "al, çak, al, çak" yolu yok
//    - tahta yetmezse Okti boşlukta durur, artarsa sal batar; sonra dalga tahtaları götürür, sayılacak şey kalmaz
//    - turlar bağlı: aynı iskele uzar; iskel2'de ardından yuvarlak havuz gelir
// =====================================================================================
const IX={W:380,H:372,
  bg(x,W,H,t){const g=x.createLinearGradient(0,0,0,210);g.addColorStop(0,"#bfe9fb");g.addColorStop(.16,"#e4f6fd");g.addColorStop(.17,"#4db4e2");g.addColorStop(1,"#2380ba");x.fillStyle=g;x.fillRect(0,0,W,H);const a=azHareket()?0:1;x.save();x.strokeStyle="rgba(255,255,255,.5)";x.lineWidth=2.4;for(let i=0;i<6;i++){x.beginPath();for(let X=0;X<=W;X+=8){const Y=50+i*29+Math.sin((X+t*1.3*a+i*46)/19)*3.4;X?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}x.restore()},
  nok(f,i){if(f.cem){const q=-Math.PI/2+i*PI2/f.n;return{x:190+Math.cos(q)*126,y:110+Math.sin(q)*62}}const m=Math.min(66,322/(f.n-1));return{x:190-m*(f.n-1)/2+i*m,y:116}},
  yig(f){return f.g>1?[{k:1,x:8,y:208,w:82,h:48},{k:5,x:8,y:262,w:82,h:48}]:[{k:1,x:8,y:214,w:82,h:88}]},
  sal(i){return{x:112+(i%5)*51,y:216+Math.floor(i/5)*22,w:47,h:15}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.el=0;S.iz=[];S.an=null;S.gel=S.t;
    A.btn("↩ Geri al",()=>{if(S.locked||(S.an&&!S.an.bitti))return;S.an=null;S.msg=null;if(S.iz.length){S.el=S.iz.pop();ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){S.an=null;S.el=0;S.iz=[]}if(!S.el){soyle(S,"Önce sala tahta yükle.");return}S.msg=null;
      const ar=f.cem?f.n:f.n-1,D=[];for(let i=f.haz;i<ar;i++)for(let k=0;k<f.per;k++)D.push(i);const cak=Math.min(S.el,D.length),fz=S.el-D.length,dur=fz<0?D[cak]:ar;S.an={t0:S.t,D,cak,fz,dur,ar,bitti:false,ty:cak*7+22};S.an.top=S.an.ty+dur*15+(fz?24:8)},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.an&&!S.an.bitti))return;if(S.an){S.an=null;S.el=0;S.iz=[]}for(const b of this.yig(f))if(hit(p,b,3)){if(S.el+b.k>20){soyle(S,"Sal doldu, bundan fazlası sığmaz.");return}S.iz.push(S.el);S.el+=b.k;S.elT=S.t;S.msg=null;ses("pop");mesajSil();return}
    if(p.x>104&&p.y>206&&p.y<312&&S.el){S.iz.push(S.el);S.el--;S.msg=null;ses("pop");return}},
  tahta(x,a,b,dy,al){x.save();if(al!=null)x.globalAlpha*=al;x.lineCap="butt";x.strokeStyle="#6b451c";x.lineWidth=10;x.beginPath();x.moveTo(a.x,a.y+dy);x.lineTo(b.x,b.y+dy);x.stroke();x.strokeStyle="#d9a05e";x.lineWidth=7;x.stroke();x.fillStyle="#5b3a12";[.14,.86].forEach(q=>{x.beginPath();x.arc(a.x+(b.x-a.x)*q,a.y+(b.y-a.y)*q+dy,1.8,0,PI2);x.fill()});x.restore()},
  kalas(x,b,al){x.save();if(al!=null)x.globalAlpha*=al;const g=x.createLinearGradient(0,b.y,0,b.y+b.h);g.addColorStop(0,"#e2ab68");g.addColorStop(1,"#bd8548");x.fillStyle=g;x.strokeStyle="#6b451c";x.lineWidth=1.5;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,4);x.fill();x.stroke();x.strokeStyle="rgba(90,50,20,.4)";x.beginPath();x.moveTo(b.x+7,b.y+b.h*.5);x.lineTo(b.x+b.w-7,b.y+b.h*.5);x.stroke();x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.3:1,K=S.an,es=K?S.t-K.t0:0,P=[...Array(f.n)].map((_,i)=>this.nok(f,i)),ar=f.cem?f.n:f.n-1;
    if(K&&!K.bitti&&es>=K.top){K.bitti=true;K.t1=S.t;if(!K.fz){kabarcik(S,190,150,14);bitir(S,A)}else{soyle(S,K.fz<0?"Kaç aralık boş kaldı? Her birine kaç tahta gerek?":"Direkleri mi saydın, aralıkları mı? Aralık kaç tane?");A.fail()}}
    else if(K&&K.bitti&&!ok&&kilitBitti(K,S)){S.an=null;S.el=0;S.iz=[]}
    const git=K&&K.bitti&&!ok?yum((S.t-K.t1-26)/46):0; // dalga tahtaları götürür
    if(f.cem){x.save();x.fillStyle="rgba(190,240,255,.5)";x.beginPath();x.ellipse(190,110,118,55,0,0,PI2);x.fill();x.restore();spr(x,"hr_turtle",190+Math.sin(S.t/50)*34*a,112+Math.sin(S.t/21)*3*a,34,{flip:Math.cos(S.t/50)>0})}
    const ciz=(i,k,dy,al)=>{const p=P[i],q=P[(i+1)%f.n];this.tahta(x,p,q,(f.per>1?k*11-5:0)+dy,al)};for(let i=0;i<f.haz;i++)ciz(i,0,0);
    if(K)for(let j=0;j<K.cak;j++){const u=clamp((es-j*7)/9,0,1);if(u>0)ciz(K.D[j],j%f.per,-(1-u)*34+git*70+(git?Math.sin(S.t/7+j)*2:0),1-git)}
    P.forEach((q,i)=>{x.save();x.fillStyle="#7a4f1e";x.strokeStyle="#4a2c10";x.lineWidth=1.4;x.beginPath();x.roundRect(q.x-7,q.y-14,14,f.cem?34:62,4);x.fill();x.stroke();x.fillStyle="#c18a4a";x.beginPath();x.ellipse(q.x,q.y-14,7,3.6,0,0,PI2);x.fill();x.stroke();x.restore()});
    if(!f.cem){const q=P[f.n-1];sandik(x,q.x,q.y-13,f.n>8?28:36,ok?yum(z/20):0)}
    // Okti: Tamam'da yürür, tahta bitince durur
    let v=0;if(K)v=clamp((es-K.ty)/15,0,K.dur+(K.fz<0?.3:0));const i0=Math.min(Math.floor(v),f.cem?f.n:f.n-1),p=P[i0%f.n],q=P[(i0+1)%f.n]||p,fr=i0>=ar?0:v-i0,yur=K&&!K.bitti&&es>K.ty,tk=K&&K.bitti&&!ok&&K.fz<0;oktiCiz(x,p.x+(q.x-p.x)*fr+(tk?Math.sin(S.t/3)*1.5:0),p.y+(q.y-p.y)*fr-13-(yur?Math.abs(Math.sin(S.t/5))*4:ok?Math.abs(Math.sin(z/8))*6*a:Math.sin(S.t/16)*1.6*a),f.n>8?34:40,{mood:ok?"wow":tk?"sad":"happy"});
    if(tk){const c={x:p.x+(q.x-p.x)*.5,y:p.y+(q.y-p.y)*.5};x.save();x.strokeStyle="rgba(255,122,26,"+(.7+.3*Math.sin(S.t/7))+")";x.lineWidth=4;x.beginPath();x.arc(c.x,c.y,17,0,PI2);x.stroke();x.restore()}
    // kıyı: tahta yığını ve sal
    kum(x,W,200,H-200);x.save();x.fillStyle="#4aa8d8";x.beginPath();x.roundRect(100,206,274,106,14);x.fill();x.restore();
    this.yig(f).forEach(b=>{kutuCiz(x,b,"",17);if(b.k===1){const t=1;for(let i=0;i<t;i++)this.kalas(x,{x:b.x+14+(i%2)*3,y:b.y+(t>1?14+i*17:7),w:52,h:14});yaz(x,"1 tahta",b.x+41,b.y+b.h-(t>1?14:12),17,"#5b3fd6","900")}else{for(let i=0;i<5;i++)this.kalas(x,{x:b.x+14,y:b.y+3+i*4.2,w:52,h:5});yaz(x,"5 tahta",b.x+41,b.y+b.h-10,17,"#5b3fd6","900")}});
    const bat=K&&K.fz>0&&K.bitti&&!ok?yum((S.t-K.t1)/50):0,sy=Math.sin(S.t/18)*2.2*a+bat*46;x.save();x.beginPath();x.roundRect(100,206,274,106,14);x.clip();x.globalAlpha=1-bat*.8;x.fillStyle="#8a5a2b";x.strokeStyle="#5b3a12";x.lineWidth=2;x.beginPath();x.roundRect(106,211+sy,262,97,8);x.fill();x.stroke();const kal=K?Math.max(0,S.el-Math.floor(es/7)):S.el,gz=K&&K.bitti&&!ok&&K.fz>0?0:kal;for(let i=0;i<20;i++){const b=this.sal(i);x.strokeStyle="rgba(255,240,210,.35)";x.lineWidth=1.2;x.beginPath();x.roundRect(b.x,b.y+sy,b.w,b.h,4);x.stroke();if(i<gz)this.kalas(x,{x:b.x,y:b.y+sy-(i===S.el-1&&!K?Math.max(0,1-(S.t-(S.elT||0))/9)*16:0),w:b.w,h:b.h})}x.restore();
    if(ok)hap(x,f.oz,W/2,184,18,"#1f7a55","#fff");kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:50,soz:sozSec(S,ok,f.cem?"Okti havuzun çevresini dolaştı!":"Okti sandığa ulaştı!",K&&!K.bitti?(es<K.ty?"Tahtalar çakılıyor…":"Okti yürüyor…"):S.el?"Tahtalar yetecek mi, artacak mı?":"Gereken tahtayı bir kerede yükle."),mood:ok?"wow":"happy",hop:z})}};
const isTur=(g,n,per,haz,cem,q,ip,t)=>{const ar=cem?n:n-1,e=(ar-haz)*per;return{g,n,per,haz,cem:cem?1:0,e,q:q.replace(/\{n\}/g,n),hint:ip,t,oz:haz?"boş "+(ar-haz)+" aralık, "+e+" tahta":per>1?ar+" aralık, "+per+"'şer tahta: "+e:n+" direk, "+ar+" aralık, "+e+" tahta",ansTxt:n+" direk arasında "+ar+" aralık var",a:"is-"+n+"."+per+"."+haz+"."+(cem?1:0),celebMs:3000}};
const isDenet=(f,i,F)=>i>3?null:f.e>20||f.e<1?"tahta sayısı":i&&f.e<=F[i-1].e?"kolaylaşıyor":f.e===f.n&&!f.cem?"direk sayısı tutuyor":null;
OYUN.iskel1={sinif:1,spec:F=>Object.assign({},IX),denet:isDenet,uret(r){const n=ri(r,4,5),k=n===4?ri(r,4,5):5,n2=n+k,F=[isTur(1,n,1,0,0,"Okti sandığa yürüyecek. {n} direk var, her aralığa 1 tahta. Kaç tahta gerekir?","Direkleri değil, aralarındaki boşlukları say.","Direk ve aralık"),
    isTur(1,n2,1,n-1,0,"İskele uzadı! Yalnız boş aralıklara tahta gerekiyor. Sala yükle.","Tahtası olan aralıkları sayma. Boş kalanları tek tek say.","Boş aralıklar"),
    isTur(1,n2,1,0,0,"Fırtına bütün tahtaları söktü. {n} direkli iskeleye yeniden tahta yükle.","İlk direkten başla: iki direk arası 1, sonraki 2 diye say.","Direk ve aralık"),
    isTur(1,ri(r,6,7)>6&&n2<9?6:6,2,0,0,"Şimdi {n} direkli iskele. Her aralığa 2 tahta gerekiyor. Kaç tahta?","Her aralık için ikişer say: 2, 4 diye git.","İkişer tahta")];if(F[3].e<=F[2].e)throw new Error("iskele");return F.concat([Object.assign(kopya(F[0]),{q:"Aralıklara yetecek tahtayı yükle."})])}};
OYUN.iskel2={sinif:2,spec:F=>Object.assign({},IX),denet:isDenet,uret(r){const n=ri(r,5,6),c=ri(r,6,7),F=[isTur(2,n,1,0,0,"Okti sandığa yürüyecek. {n} direk var, her aralığa 1 tahta. Kaç tahta gerekir?","Direkleri değil, aralarındaki boşlukları say.","Direk ve aralık"),
    isTur(2,n,2,0,0,"Aynı iskele sağlamlaşacak: bu kez her aralığa 2 tahta yükle.","Önce aralıkları say, sonra o kadar kez ikişer say.","İkişer tahta"),
    isTur(2,c,2,0,1,"Okti yuvarlak havuzu dolaşacak. {n} direk var, her aralığa 2 tahta.","Havuz kapalı bir yol: son direkle ilk direk arasında da aralık var.","Yuvarlak havuz"),
    isTur(2,ri(r,8,9),2,0,1,"Havuz büyüdü, {n} direk oldu. Her aralığa yine 2 tahta yükle.","Bir direkten başla, aynı direğe dönene kadar aralıkları say.","Yuvarlak havuz")];return F.concat([Object.assign(kopya(F[0]),{q:"Aralıklara yetecek tahtayı yükle."})])}};
[1,2].forEach(g=>{GOREV["iskel"+g]="Aralıkları say, iskeleye yetecek tahtayı yükle"});
/*iskele]*/

/*[inci*/
// =====================================================================================
// 5) SAKLI SAYILAR (mask2). Konu ve oynanış aynı: incileri kabuk ve balığa paylaştır; kabuk hep aynı sayıyı saklar.
// =====================================================================================
const MK={W:380,H:372,bg:ynBg,
  kut(f,i){const n=f.sl.length,m=374/n,w=Math.min(126,m-8);return{x:3+m*i+(m-w)/2,y:104,w,h:208}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.K=null;S.c=f.sl.map(()=>0);S.iz=[];const s=()=>{S.c=f.sl.map(()=>0);S.iz=[]};S.sf=s;
    dugmeler(S,A,{sifir:s,geri:()=>{const h=S.iz.pop();if(h!=null)S.c[h]--},bos:()=>S.iz.length?null:"Önce incileri paylaştır.",kur:()=>{const kal=f.top-S.c.reduce((a,b)=>a+b,0),K=f.sl.map((k,i)=>k==="K"?S.c[i]:null).filter(v=>v!=null),ok=!kal&&f.sl.every((k,i)=>S.c[i]===f.val[k]);return{ok,top:30,soz:kal?"Ortada kaç inci kaldı? Kime vermelisin?":K.some(v=>v!==K[0])?"Kabukların incilerini say: hangisinde daha çok var?":"Kabuk az önce kaç inci saklamıştı?"}}})},
  down(p,S,A){const f=S.f;if(mesgul(S))return;if(S.K){S.K=null;S.sf()}const kal=f.top-S.c.reduce((a,b)=>a+b,0);for(let i=0;i<f.sl.length;i++)if(hit(p,this.kut(f,i),3)){if(!kal){soyle(S,"Ortada inci kalmadı.");return}if(S.c[i]>=(f.bir>1?6:12)){soyle(S,"Buraya daha fazlası sığmaz.");return}S.c[i]++;S.iz.push(i);S.uc={i,t:S.t};S.msg=null;ses("pop");mesajSil();return}soyle(S,"Kabuğa ya da balığa dokun.")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,a=azHareket()?.3:1;hukum(S,A,S.sf);const ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,kal=f.top-S.c.reduce((p,q)=>p+q,0),bir=f.bir;
    x.save();x.fillStyle="rgba(255,255,255,.24)";x.strokeStyle="rgba(255,255,255,.6)";x.lineWidth=1.6;x.beginPath();x.roundRect(6,5,W-12,74,12);x.fill();x.stroke();x.restore();
    for(let i=0;i<kal;i++){const dy=Math.sin(S.t/17+i)*1.8*a;if(bir>1)diziCiz(x,{x:16+i*39,y:12+dy,w:25,h:60});else inciCiz(x,34+(i%10)*31+(i%10>4?14:0),27+Math.floor(i/10)*30+dy,11.5)}
    f.sl.forEach((k,i)=>{const b=this.kut(f,i),cx=b.x+b.w/2,K=k==="K",kot=S.K&&S.K.bitti&&!ok;x.save();x.fillStyle="rgba(255,255,255,.2)";x.strokeStyle=ok?"#8ff0b8":kot?"#ff9a3d":"rgba(255,255,255,.75)";x.lineWidth=ok||kot?3.4:2;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,14);x.fill();x.stroke();x.restore();
      spr(x,K?"hr_spiral_shell":"hr_tropical_fish",cx+(K?0:Math.sin(S.t/22+i)*4*a),b.y+36+Math.sin(S.t/18+i*2)*3*a-(ok?Math.abs(Math.sin((z-i*6)/9))*6*a:0),K?46:50,{rot:Math.sin(S.t/20+i)*.07*a});
      for(let j=0;j<S.c[i];j++){const u=S.uc&&S.uc.i===i&&j===S.c[i]-1?yum((S.t-S.uc.t)/11):1,dy=-(1-u)*50;const g=ok?yum((z-10-j*3)/34):0;if(g>=1)continue;x.save();x.globalAlpha*=1-g*g;if(bir>1){const w=24*(1-g*.6),h=58*(1-g*.6),X=b.x+19+(j%3)*(b.w-10)/3,Y=b.y+97+Math.floor(j/3)*66+dy;diziCiz(x,{x:X+(cx-X)*g-w/2,y:Y+(b.y+36-Y)*g-h/2,w,h})}else{const X=cx-37.5+(j%4)*25,Y=b.y+82+Math.floor(j/4)*27+dy;inciCiz(x,X+(cx-X)*g,Y+(b.y+36-Y)*g,11*(1-g*.5))}x.restore()} /* doğruda inciler kabuğa girer */
      if((f.bil&&K)||ok)etiket(x,(K?"kabuk ":"balık ")+f.val[k]*bir,cx,b.y-2,{bg:ok?"#d9fbe5":"#ffe27a"})});
    if(ok)hap(x,f.oz,W/2,42,18,"#1f7a55","#fff");kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:50,soz:sozSec(S,ok,"Saklı sayılar bulundu!",S.K&&!S.K.bitti?"Kabuklara bakıyorum…":kal?(bir>1?"Her dizide 10 inci var.":f.sl.includes("B")?"Kabuğa ya da balığa dokun, inci ver.":"Kabuğa dokun, bir inci ver."):"Hepsi paylaşıldı. Sayıları karşılaştır."),mood:ok?"wow":"happy",hop:z})}};
OYUN.mask2={sinif:2,spec:F=>Object.assign({},MK),denet:(f,i,F)=>i>3?null:f.sl.reduce((a,k)=>a+f.val[k],0)!==f.top?"toplam":f.top*f.bir>100?"100 üstü":(i===1||i===3)&&f.val.K!==F[i-1].val.K?"zincir":f.val.B===f.val.K?"aynı":null,uret(r){const v=ri(r,3,6);let b=ri(r,4,8);if(b===v)b++;const w=ri(r,2,3);let b2=ri(r,3,5);if(b2===w)b2++;const on=n=>n*10,T=(sl,val,bir,q,hint,t,oz)=>({sl,val,bir,top:sl.reduce((a,k)=>a+val[k],0),bil:sl.includes("B")?1:0,q,hint,t,oz,ansTxt:oz,a:"mk-"+sl.join("")+val.K+"."+(val.B||0)+"."+bir,celebMs:3000});
  const F=[T(["K","K"],{K:v},1,"Okti incilerini saklıyor. İki kabuğa "+2*v+" inciyi eşit paylaştır.","Birine bir, öbürüne bir: sırayla ver, hiç inci kalmasın.","İki kabuk",v+" + "+v+" = "+2*v),T(["K","B"],{K:v,B:b},1,"Kabuk yine aynı sayıyı saklar. Önce incileri ona ver, kalanını balığa ver.","Kabuk "+v+" inci saklıyor. Ona tam o kadar ver, sonra balığa geç.","Kabuk ve balık",v+" + "+b+" = "+(v+b)),T(["K","K","K"],{K:w},10,"Onluk diziler geldi! Üç kabuğa eşit paylaştır.",3*w+" diziyi üç kabuğa birer birer dağıt.","Üç kabuk",[w,w,w].map(on).join(" + ")+" = "+30*w),T(["B","K"],{K:w,B:b2},10,"Kabuk yine aynı sayıyı saklıyor. Kalan dizileri balığa ver.","Kabuktaki sayı "+10*w+". Bu kaç dizi eder?","Onluklarla",10*b2+" + "+10*w+" = "+10*(w+b2))];return F.concat([Object.assign(kopya(F[0]),{q:"İncileri kabuklara eşit paylaştır."})])}};
GOREV.mask2="İncileri paylaştır, kabuğun ve balığın sakladığı sayıyı bul";
// =====================================================================================
// 6) İNCİ HAZİNESİ (inci). Konu aynı: 10'a tamamlayarak toplama, onluk açarak çıkarma.
//    çıkarmada artık ipteki incilere dokunulur, inci sepete gider; tek inci biterse dizi açılır
// =====================================================================================
const NP={W:380,H:372,bg:ynBg,yer(i){return{x:35+i*34.4,y:112}},diz(i){return{x:12+i*34,y:7,w:25,h:62}},gel(f,i){return{x:190+(i-(f.k-1)/2)*34+(f.k>5?i>4?8:-8:0),y:204}},sep(i){return{x:52+(i%5)*38,y:190+Math.floor(i/5)*34}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.K=null;const s=()=>{S.T=Math.floor(f.s/10);S.o=f.s%10;S.al=0;S.sec=0;S.iz=[]};s();S.sf=s;
    dugmeler(S,A,{sifir:s,geri:()=>{if(f.op==="+")S.sec=Math.max(0,S.sec-1);else{const h=S.iz.pop();if(h){S.T=h[0];S.o=h[1];S.al=h[2]}}},bos:()=>f.op==="+"?(S.sec?null:"Önce gelen incilere dokun."):(S.al?null:"Önce ipteki incilere dokun."),
      kur:()=>f.op==="+"?{ok:S.sec===f.need,top:46,soz:S.sec<f.need?"İpte kaç boş yer kaldı?":"İpte kaç boş yer vardı? Kaç inci seçtin?"}:{ok:S.al===f.k,top:30,soz:"Yengeç kaç inci istedi? Sepette kaç inci var?"}})},
  down(p,S,A){const f=S.f;if(mesgul(S))return;if(S.K){S.K=null;S.sf()}S.msg=null;
    if(f.op==="+"){for(let i=0;i<f.k;i++){const q=this.gel(f,i);if(Math.abs(p.x-q.x)<18&&Math.abs(p.y-q.y)<30){S.sec=S.sec===i+1?i:i+1;ses("pop");mesajSil();return}}return}
    const yaz_=()=>{S.iz.push([S.T,S.o,S.al]);ses("pop");mesajSil()};
    if(Math.abs(p.y-112)<26){if(!S.o){soyle(S,"İp boş. Bir diziye dokun, açılsın.");return}if(S.al>=15){soyle(S,"Sepet doldu.");return}yaz_();S.o--;S.al++;S.uc=S.t;return}
    if(p.y<78)for(let i=0;i<S.T;i++)if(hit(p,this.diz(i),4)){if(S.o){soyle(S,"Önce ipteki tek incileri ver.");return}yaz_();S.T--;S.o=10;S.ac=S.t;return}
    if(p.y>166&&p.x<262&&S.al){if(S.o>=10){soyle(S,"İpte yer yok.");return}yaz_();S.al--;S.o++}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,a=azHareket()?.3:1;hukum(S,A,S.sf);const ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,K=S.K,art=f.op==="+",o0=f.s%10,sal=i=>Math.sin(S.t/17+i*.9)*2*a,yeni=ok&&art&&z>16;
    const T=art?Math.floor(f.s/10)+(yeni?1:0):S.T;x.save();x.fillStyle="#8a5a2b";x.fillRect(0,74,W,7);x.restore();for(let i=0;i<T;i++)diziCiz(x,Object.assign(this.diz(i),{y:7-(yeni&&i===T-1?Math.abs(Math.sin(z/8))*4*a:0)}));
    x.save();x.strokeStyle="#e6dcff";x.lineWidth=3;x.beginPath();x.moveTo(12,112);x.quadraticCurveTo(190,112+Math.sin(S.t/24)*3*a,368,112);x.stroke();x.restore();for(let i=0;i<10;i++){const q=this.yer(i);x.save();x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=1.6;x.setLineDash([4,4]);x.beginPath();x.arc(q.x,q.y,14,0,PI2);x.stroke();x.restore()}
    const ip=art?(yeni?f.k-f.need:o0):S.o;for(let i=0;i<ip;i++){const q=this.yer(i),u=!art&&S.ac!=null&&S.o===10?yum((S.t-S.ac-i)/12):1;inciCiz(x,q.x,q.y+sal(i)*.5-(1-u)*50,13)}
    if(art){const u=K?yum((S.t-K.t0)/30):0;if(!yeni){const q0=this.gel(f,0);x.save();x.fillStyle="rgba(255,255,255,.22)";x.beginPath();x.roundRect(q0.x-24,176,f.k*36+12,56,14);x.fill();x.restore();for(let i=0;i<f.k;i++){const q=this.gel(f,i);let X=q.x,Y=q.y+sal(i);const sc=i<S.sec;if(K&&sc){const h=o0+i<10?this.yer(o0+i):{x:366,y:134+(o0+i-10)*22};X+=(h.x-X)*u;Y+=(h.y-Y)*u}inciCiz(x,X,Y,13);if(sc&&!K){x.save();x.strokeStyle="#ffd43b";x.lineWidth=3.6;x.beginPath();x.arc(X,Y,16,0,PI2);x.stroke();x.restore()}}}}
    else{x.save();x.fillStyle="#c98f52";x.strokeStyle="#7a4a1c";x.lineWidth=2.4;x.beginPath();x.roundRect(24,164,232,112,16);x.fill();x.stroke();x.fillStyle="#f6e3bd";x.beginPath();x.roundRect(31,171,218,98,12);x.fill();x.restore();for(let i=0;i<S.al;i++){const q=this.sep(i),u=i===S.al-1&&S.uc!=null?yum((S.t-S.uc)/10):1;inciCiz(x,q.x,q.y-(1-u)*56,13)}}
    spr(x,"hr_crab",art?52:316,(art?282:236)+Math.sin(S.t/15)*3*a-(ok?Math.abs(Math.sin(z/8))*7*a:0),art?46:64,{rot:Math.sin(S.t/19)*.07*a});if(!art)etiket(x,f.k+" inci",316,186,{bg:"#ffe27a"});
    if(ok)hap(x,f.oz,W/2,art?270:294,18,"#1f7a55","#fff");kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:50,soz:sozSec(S,ok,art?"İp doldu, yeni bir dizi oldu!":"Yengeç incilerini aldı!",K&&!K.bitti?(art?"İnciler ipe diziliyor…":"Yengeç sepeti sayıyor…"):art?(S.sec?"Seçtiklerin ipi tam doldurur mu?":"Bir ipe 10 inci sığar."):S.al?"Sepetteki incileri say.":"İpteki inciye dokun, sepete gider."),mood:ok?"wow":"happy",hop:z})}};
OYUN.inci={sinif:2,spec:F=>Object.assign({},NP),denet:(f,i,F)=>i>3?null:f.op==="+"?(f.need!==10-f.s%10||f.k<=f.need?"toplama":i&&f.s!==F[i-1].e?"zincir":null):f.k<=f.s%10||f.k-f.s%10>9?"onluk açılmıyor":f.s!==F[i-1].e?"zincir":null,uret(r){for(let d=0;d<4000;d++){let c=ri(r,1,2)*10+ri(r,4,8);const F=[];for(const op of["+","+","−","−"]){const o=c%10,k=ri(r,4,9);if(!o)break;if(op==="+"?o+k<11||o<3:k<=o)break;F.push({op,s:c,k,need:op==="+"?10-o:o,e:op==="+"?c+k:c-k});c=F[F.length-1].e}if(F.length<4||new Set(F.map(f=>f.k)).size<3||F[0].need===F[1].need||F[3].e<10)continue;
    const Q=[f=>["Yengeç "+f.k+" inci getirdi. İpte 10 inci olsun. Kaç inci eklemelisin? O kadarına dokun.","İpte "+f.s%10+" inci var. 10 olması için kaç boş yer kaldı?"],f=>[f.k+" inci daha geldi. Yalnız ipi 10'a tamamlayanları seç.",f.s%10+" ile hangi sayı 10 eder?"],f=>["Yengeç "+f.k+" inci istiyor. Önce ipteki tek incilere dokun, ver. Yetmezse bir diziyi aç.","İpte "+f.s%10+" tek inci var, yetmez. Kalanı için bir diziye dokun."],f=>["Şimdi "+f.k+" inci daha ver. Tek inciler yetmezse bir diziyi aç.","İpte "+f.s%10+" tek inci var. "+f.k+" olması için kaç tane daha gerekir?"]];
    F.forEach((f,i)=>{const q=Q[i](f);f.q=q[0];f.hint=q[1];f.t=f.op==="+"?"Eldeli toplama":"Onluk açarak çıkarma";f.oz=f.s+" "+f.op+" "+f.k+" = "+f.e;f.ansTxt=f.op==="+"?f.s+" + "+f.need+" = "+(f.s+f.need)+", sonra "+(f.k-f.need)+" daha: "+f.e:f.oz;f.a="np-"+i+"-"+f.s+f.op+f.k;f.celebMs=3400});return F.concat([Object.assign(kopya(F[0]),{q:"İpi tamamlayan incileri seç."})])}throw new Error("inci yok")}};
GOREV.inci="İpi 10'a tamamla, yengece istediği inciyi ver";
// =====================================================================================
// 7) İNCİ KUTULARI (incikutu). Konu ve oynanış aynı: eşit gruplar; yetecek kadar kutu diz.
// =====================================================================================
const KT={W:380,H:372,bg:ynBg,ip(f,i){const s=Math.floor(i/10),n=f.n>10?10:f.n;return{x:190+(i%10-(n-1)/2)*30+(n>5?i%10>4?8:-8:0),y:22+s*28}},
  kut(f,b){const w=f.k*20+14,p=Math.max(1,Math.floor(372/(w+8))),s=Math.floor(b/p);return{x:190-(p*(w+8)-8)/2+(b%p)*(w+8),y:118+s*62,w,h:36}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.K=null;S.B=0;const s=()=>{S.B=0};S.sf=s;A.btn("+ Kutu",()=>{if(mesgul(S))return;if(S.K){S.K=null;s()}if(S.B>=8){soyle(S,"Rafta yer kalmadı.");return}S.B++;S.uc=S.t;S.msg=null;ses("pop");mesajSil()});
    dugmeler(S,A,{sifir:s,geri:()=>{if(S.B)S.B--},bos:()=>S.B?null:"Önce rafa kutu diz.",kur:()=>({ok:S.B===f.e,top:Math.min(f.n,S.B*f.k)*2+30,soz:S.B<f.e?"Dışarıda kaç inci kaldı? Kaç kutu daha doldurur?":"Kaç kutu boş kaldı?"})})},
  down(p,S,A){if(mesgul(S))return;if(S.K){S.K=null;S.sf()}soyle(S,"Kutu dizmek için + Kutu'ya bas.")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,a=azHareket()?.3:1;hukum(S,A,S.sf);const ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,K=S.K,sat=Math.ceil(f.n/10),kap=K&&K.bitti&&!ok&&S.B>f.e?yum((S.t-K.t1-26)/10):0; /* fazla kutuda hüküm görülünce kapaklar kapanır, dolu kutular sayılamaz */
    x.save();x.fillStyle="rgba(255,255,255,.24)";x.strokeStyle="rgba(255,255,255,.6)";x.lineWidth=1.6;x.beginPath();x.roundRect(8,5,W-16,sat*28+6,12);x.fill();x.stroke();x.restore();
    const w=f.k*20+14,p=Math.floor(372/(w+8));for(let s=0;s<Math.max(1,Math.ceil(S.B/p));s++){x.save();x.fillStyle="#8a5a2b";x.fillRect(0,154+s*62,W,7);x.fillStyle="#b27a42";x.fillRect(0,154+s*62,W,2.5);x.restore()}
    for(let b=0;b<S.B;b++){const q=this.kut(f,b),u=b===S.B-1&&S.uc!=null?yum((S.t-S.uc)/10):1,dy=-(1-u)*26,bos=K&&K.bitti&&!ok&&b>=f.e&&kap<=0;x.save();x.translate(0,dy);x.fillStyle="#c44a6a";x.strokeStyle="#7a2540";x.lineWidth=1.6;x.beginPath();x.moveTo(q.x+3,q.y+1);x.lineTo(q.x+9,q.y-10);x.lineTo(q.x+q.w-9,q.y-10);x.lineTo(q.x+q.w-3,q.y+1);x.closePath();x.fill();x.stroke();x.fillStyle="#8a5a2b";x.strokeStyle=bos?"#ff9a3d":"#5b3a12";x.lineWidth=bos?4:1.6;x.beginPath();x.roundRect(q.x,q.y,q.w,q.h,6);x.fill();x.stroke();x.fillStyle="#fff4dc";x.beginPath();x.roundRect(q.x+4,q.y+4,q.w-8,q.h-8,4);x.fill();x.restore()}
    for(let i=0;i<f.n;i++){const s=this.ip(f,i),b=Math.floor(i/f.k);let X=s.x,Y=s.y+Math.sin(S.t/16+i*.8)*2.2*a;if(K&&b<S.B){const q=this.kut(f,b),u=yum((S.t-K.t0-i*2)/18);X+=(q.x+7+(i%f.k)*20+10-X)*u;Y+=(q.y+18-Y)*u-Math.sin(u*Math.PI)*16}else if(K&&K.bitti&&!ok)X+=Math.sin(S.t/3+i)*2;inciCiz(x,X,Y,K&&b<S.B?9.4:12)}
    if(kap>0)for(let b=0;b<S.B;b++){const q=this.kut(f,b),h=q.h*kap;x.save();x.fillStyle="#c44a6a";x.strokeStyle="#7a2540";x.lineWidth=1.6;x.beginPath();x.roundRect(q.x,q.y,q.w,h,5);x.fill();x.stroke();x.restore()}
    if(ok)hap(x,f.oz,W/2,8+sat*14,18,"#1f7a55","#fff");kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:50,soz:sozSec(S,ok,"Her kutu doldu, satışa hazır!",K&&!K.bitti?"İnciler kutulara giriyor…":S.B?"Bu kutular yeter mi, artar mı?":"+ Kutu düğmesine dokun, kutuları diz."),mood:ok?"wow":"happy",hop:z})}};
OYUN.incikutu={sinif:2,spec:F=>Object.assign({},KT),denet:(f,i,F)=>i>3?null:f.n!==f.k*f.e||f.n>20||f.e>7?"sayı":i&&f.n<=F[i-1].n?"kolaylaşıyor":i&&f.e===F[i-1].e?"aynı cevap":null,uret(r){/* 2. sınıfta bölünen en çok 20: 3. tur beşerli, son tur dörderli */for(let d=0;d<9000;d++){const F=[2,3,5,4].map(k=>({k,e:ri(r,3,6)}));F.forEach(f=>f.n=f.k*f.e);if(F[0].n<8||F.some((f,i)=>OYUN.incikutu.denet(f,i,F))||new Set(F.map(f=>f.e)).size<3||F[0].e===F[2].e)continue;const Q=[f=>"Balıkçı "+f.n+" inci satacak. Her kutuya "+f.k+" inci sığar. Kutuları diz.",(f,p)=>(f.n-p.n)+" inci daha geldi, "+f.n+" oldu. Şimdi her kutuya "+f.k+" inci konacak.",(f,p)=>"Müşteri büyük kutu istedi: her kutuda "+f.k+" inci. "+f.n+" inci için diz.",f=>"Son sipariş: "+f.n+" inci, her kutuda "+f.k+". Boş kutu kalmasın."],H_=[f=>"İkişer say: 2, 4 diye git. Her sayışta bir kutu.",f=>"İncileri üçer üçer ayır. Kaç grup oluyor?",f=>f.k+", "+2*f.k+" diye say. "+ek(f.n,"e")+" gelince kaç kez saydın?",f=>"Dörder say, her dörtte bir kutu diz."];F.forEach((f,i)=>{f.q=Q[i](f,F[i-1]);f.hint=H_[i](f);f.t="Eşit gruplar";f.oz=Array(f.e).fill(f.k).join(" + ")+" = "+f.n;f.ansTxt=f.oz+", "+f.e+" kutu";f.a="kt-"+f.k+"."+f.e;f.celebMs=3000});return F.concat([Object.assign(kopya(F[0]),{q:"Yetecek kadar kutu diz."})])}throw new Error("kutu yok")}};
GOREV.incikutu="Her kutu dolsun, inci artmasın: yetecek kutuyu diz";
/*inci]*/

/*[pusula2*/
// =====================================================================================
// 8) PUSULA (ypus2). Konu ve oynanış aynı: sağa ve sola dönüş komutları dizilir.
//    - komut yeri her turda 4 kutu, kaç dönüş gerektiği söylenmez: kutuları doldurmak balığı tam tur döndürür, geçmez
//    - yanlıştan sonra balık ilk yönüne döner, komutlar silinir
// =====================================================================================
const PSN=[["hr_jellyfish","denizanasına","denizanası"],["hr_turtle","kaplumbağaya","kaplumbağa"],["hr_crab","yengece","yengeç"],["hr_spouting_whale","balinaya","balina"]];
const PSX={W:380,H:372,bg:kusBg,cx:190,cy:190,yer(i){return[{x:190,y:88},{x:318,y:190},{x:190,y:284},{x:62,y:190}][i]},slot(i,n){return{x:190-(n*45-4)/2+i*45,y:5,w:41,h:36}},dug(){return[{k:"L",x:6,y:258,w:118,h:52},{k:"R",x:256,y:258,w:118,h:52}]},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.K=null;S.kom=[];const s=()=>{S.kom=[]};S.sf=s;dugmeler(S,A,{sifir:s,geri:()=>S.kom.pop(),bos:()=>S.kom.length?null:"Önce dönüş kartı diz.",kur:()=>{let d=f.bas;S.kom.forEach(k=>d=mod4(d+(k==="R"?1:3)));return{ok:d===f.hd,son:d,top:S.kom.length*28+34,soz:"Balık "+PSN[d][1]+" bakıyor. "+PSN[f.hd][2].replace(/^./,c=>c.toLocaleUpperCase("tr"))+" onun hangi yanında?"}}})},
  down(p,S,A){const f=S.f;if(mesgul(S))return;if(S.K){S.K=null;S.sf()}for(const b of this.dug())if(hit(p,b,2)){if(f.yasak===b.k){soyle(S,(b.k==="L"?"Sola":"Sağa")+" dönüş bozuk. Öbür kartı kullan.");return}if(S.kom.length>=f.don){soyle(S,"Kart yeri doldu. Geri al ile düzelt.");return}S.kom.push(b.k);S.msg=null;ses("pop");mesajSil();return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,a=azHareket()?.3:1,cx=this.cx,cy=this.cy;hukum(S,A,S.sf,this.yer(f.hd).x,this.yer(f.hd).y);const ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,K=S.K;
    x.save();x.strokeStyle="rgba(255,255,255,.6)";x.lineWidth=2;x.setLineDash([4,7]);x.beginPath();x.arc(cx,cy,50,0,PI2);x.stroke();x.restore();
    for(let i=0;i<f.don;i++){const b=this.slot(i,f.don),k=S.kom[i];x.save();x.fillStyle=k?"#fff":"rgba(255,255,255,.25)";x.strokeStyle=k?"#7c5cff":"#fff";x.lineWidth=2;if(!k)x.setLineDash([5,4]);x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();x.stroke();x.restore();if(k)donOk(x,b.x+20.5,b.y+18,10,k==="R"?1:-1,k==="R"?"#178a52":"#c2410c",3.4)}
    for(let i=0;i<4;i++){const q=this.yer(i),h=i===f.hd,y=q.y+Math.sin(S.t/17+i*1.7)*2.6*a;x.save();x.fillStyle=h?"rgba(255,226,122,.5)":"rgba(255,255,255,.18)";x.strokeStyle=h?"#ffd43b":"rgba(255,255,255,.6)";x.lineWidth=h?4.5:1.8;x.beginPath();x.arc(q.x,q.y,31,0,PI2);x.fill();x.stroke();x.restore();spr(x,PSN[i][0],q.x+Math.sin(S.t/21+i)*2*a,y-(ok&&h?Math.abs(Math.sin(z/8))*7*a:0),44);if(f.ver.includes(i)||(ok&&h&&z>20))this.zarf(x,q.x+20,q.y+20,.9)}
    let ang=f.bas,il=0;if(K){const u=(S.t-K.t0)/28;let d=f.bas;S.kom.forEach((k,i)=>d+=(k==="R"?1:-1)*yum(u-i));ang=d;const s=u-S.kom.length;il=K.ok?yum(s/1.1):s>0?Math.sin(clamp(s/1.2,0,1)*Math.PI)*.25:0}
    const g=ang*Math.PI/2,dx=Math.sin(g),dy=-Math.cos(g),px=cx+dx*il*70,py=cy+dy*il*58+(K?0:Math.sin(S.t/18)*2.4*a);x.save();x.translate(px,py);x.rotate(g);x.strokeStyle="#fff";x.lineWidth=4;x.lineCap="round";x.lineJoin="round";x.beginPath();x.moveTo(0,-32);x.lineTo(0,-47);x.moveTo(-7,-41);x.lineTo(0,-49);x.lineTo(7,-41);x.stroke();x.restore();
    spr(x,"hr_fish",px,py,52,{renk:"turuncu",rot:g+Math.PI/2,sy:dx>.1?-1:1});if(!ok||z<20)this.zarf(x,px-dx*4,py-dy*4,.72);
    if(!ok)this.dug().forEach(b=>{const y=f.yasak===b.k;x.save();if(y)x.globalAlpha=.42;kutuCiz(x,b,"",17);donOk(x,b.x+20,b.y+26,9,b.k==="R"?1:-1,b.k==="R"?"#178a52":"#c2410c",3.2);yaz(x,b.k==="R"?"sağa dön":"sola dön",b.x+74,b.y+27,17,"#22314d","900");x.restore()});
    kabarcikCiz(x,S);serit(x,W,H,{h:54,ow:50,soz:sozSec(S,ok,"Davetiye "+PSN[f.hd][1]+" ulaştı!",K&&!K.bitti?"Balık dönüyor…":S.kom.length?"Balık bu kartlarla nereye bakar?":"Beyaz ok balığın burnunu gösterir."),mood:ok?"wow":"happy",hop:z})},
  zarf(x,cx,cy,k){x.save();x.translate(cx,cy);x.scale(k,k);x.fillStyle="#fff";x.strokeStyle="#c2255c";x.lineWidth=2;x.beginPath();x.roundRect(-13,-9,26,18,3);x.fill();x.stroke();x.beginPath();x.moveTo(-12,-8);x.lineTo(0,2);x.lineTo(12,-8);x.stroke();x.restore()}};
OYUN.ypus2={sinif:2,spec:F=>Object.assign({},PSX),denet:(f,i,F)=>i>3?null:f.bas===f.hd?"aynı yön":i&&F[i-1].hd!==f.bas?"zincir":null,uret(r){/* 1. tur bir yana, 2. tur ters yana, 3. tur arkaya; 4. turda kısa yol bozuk */const h1=r()<.5?1:3,h2=0,h3=2,h4=4-h1,ys=h1===1?"R":"L",yn=ys==="L"?"sağa":"sola",T=(bas,hd,yasak,ver,q,hint,t)=>({bas,hd,yasak,ver,q,hint,t,don:yasak?3:mod4(hd-bas+4)===2?2:1,ansTxt:"Balık "+PSN[hd][1]+" baktı",a:"ps-"+bas+hd+(yasak||""),celebMs:3000});
  const F=[T(0,h1,null,[],"Balık davetiye dağıtıyor. Dönüş kartı seç, burnu "+PSN[h1][1]+" baksın.","Kendini balığın yerine koy. "+buyuk(PSN[h1][2])+" hangi yanında?","Sağa ve sola dönme"),T(h1,h2,null,[h1],"Sırada "+PSN[h2][2]+" var. Balık hangi yana dönmeli?","Ok balığın burnudur. "+buyuk(PSN[h2][2])+" burnun sağında mı, solunda mı?","Balığa göre yön"),T(h2,h3,null,[h1,h2],buyuk(PSN[h3][2])+" balığın tam arkasında. Balığı ona baktır.","Bir kez dön, bak. Bir kez daha dön, bak.","Art arda dönme"),T(h3,h4,ys,[h1,h2,h3],(ys==="L"?"Sola":"Sağa")+" dönüş bozuldu! Balığı yalnız "+yn+" döndürerek "+PSN[h4][1]+" baktır.",buyuk(yn)+" her dönüşte balık sıradaki arkadaşına bakar. Sırayla say.","Yalnız "+yn+" dönme")];return F.concat([Object.assign(kopya(F[0]),{q:"Balığı hedefe baktır."})])}};
GOREV.ypus2="Balığı döndür, davetiyeler arkadaşlarına ulaşsın";
// =====================================================================================
// 9) YENGECİN HESABI (yengec). Konu ve oynanış aynı: yanlış etiketi bul, rakamlarını düzelt.
// =====================================================================================
const YC={W:380,H:372,bg(x,W,H,t){kiyiBg(x,W,H,t,208)},kx(i){return 65+i*125},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.K=null;S.l=f.lab.slice();S.iz=[];const s=()=>{S.l=f.lab.slice();S.iz=[]};S.sf=s;dugmeler(S,A,{sifir:s,geri:()=>{const h=S.iz.pop();if(h)S.l=h},bos:()=>S.l.every((v,i)=>v===f.lab[i])?"Düzelteceğin etiketin rakamına dokun.":null,kur:()=>{const k=S.l.findIndex((v,i)=>v!==f.K[i].n);return{ok:k<0,dur:k<0?3:k,top:(k<0?3:k+1)*30+10,soz:"Yengecin durduğu kasada kaç mor çubuk, kaç turuncu nokta var?"}}})},
  down(p,S,A){if(mesgul(S))return;if(S.K){S.K=null;S.sf()}for(let i=0;i<3;i++){const cx=this.kx(i);if(p.y>150&&p.y<214&&Math.abs(p.x-cx)<56){const T=Math.floor(S.l[i]/10),O=S.l[i]%10;S.iz.push(S.l.slice());S.l[i]=p.x<cx?((T+1)%10)*10+O:T*10+(O+1)%10;S.msg=null;ses("pop");mesajSil();return}}soyle(S,"Etiketteki rakama dokun.")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,a=azHareket()?.3:1;hukum(S,A,S.sf);const ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,K=S.K;
    f.K.forEach((k,i)=>{const cx=this.kx(i),kot=K&&K.bitti&&!ok&&K.dur===i;x.save();x.fillStyle="#b87c42";x.strokeStyle=kot?"#ff7a1a":"#6b451c";x.lineWidth=kot?5:2.4;x.beginPath();x.roundRect(cx-59,8,118,138,8);x.fill();x.stroke();x.fillStyle="#fff4dc";x.beginPath();x.roundRect(cx-54,13,108,128,5);x.fill();x.restore();
      for(let j=0;j<k.T;j++){const s=j>=k.T-k.rt;x.save();x.fillStyle=s?"rgba(124,77,255,.14)":"#7c4dff";x.strokeStyle=s?"rgba(124,77,255,.5)":"#4a22b8";x.lineWidth=1;x.beginPath();x.roundRect(cx-48+j*10+(j>4?7:0),20,7.4,64,3);x.fill();x.stroke();x.restore()}
      for(let j=0;j<k.O;j++){const s=j>=k.O-k.ro;x.save();x.fillStyle=s?"rgba(255,138,61,.16)":"#ff8a3d";x.strokeStyle=s?"rgba(255,138,61,.6)":"#b4571a";x.lineWidth=1;x.beginPath();x.arc(cx-40+(j%5)*20,101+Math.floor(j/5)*21,8,0,PI2);x.fill();x.stroke();x.restore()}
      const v=S.l[i];[[Math.floor(v/10),cx-50,"#7c4dff"],[v%10,cx+2,"#ff8a3d"]].forEach(q=>{const b={x:q[1],y:156,w:48,h:48};x.save();x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.roundRect(b.x+1,b.y+3,48,48,10);x.fill();x.fillStyle=ok?"#e3f9ec":"#fff";x.strokeStyle=ok?"#1f9d68":q[2];x.lineWidth=3;x.beginPath();x.roundRect(b.x,b.y,48,48,10);x.fill();x.stroke();x.restore();yaz(x,q[0],b.x+24,b.y+26,27,"#22314d","900")})});
    let px=-24;if(K){const u=(S.t-K.t0)/30;px=Math.min(K.dur<3?this.kx(K.dur):W+30,this.kx(0)-60+u*125)}else px=44+Math.sin(S.t/30)*14*a;const yur=K&&!K.bitti;sprG(x,"hr_crab",px,262-(yur?Math.abs(Math.sin(S.t/4))*4:Math.abs(Math.sin(S.t/16))*3*a),44,{rot:K&&K.bitti&&!ok?Math.sin(S.t/4)*.1:0});
    if(ok)hap(x,f.oz,W/2,290,18,"#1f7a55","#fff");else{x.save();x.fillStyle="rgba(255,255,255,.85)";x.beginPath();x.roundRect(58,275,264,30,10);x.fill();x.fillStyle="#7c4dff";x.beginPath();x.roundRect(72,280,7.4,20,3);x.fill();x.fillStyle="#ff8a3d";x.beginPath();x.arc(202,290,8,0,PI2);x.fill();x.restore();yaz(x,"10 tane",116,291,17,"#22314d","900");yaz(x,"1 tane",240,291,17,"#22314d","900")}
    kabarcikCiz(x,S);serit0(x,W,H,{h:54,ow:50,soz:sozSec(S,ok,"Etiketlerin hepsi doğru!",yur?"Yengeç etiketlere bakıyor…":S.iz.length?"Etiket kasadakiyle aynı mı oldu?":"Rakama dokun, bir artar."),mood:ok?"wow":"happy",hop:z})}};
OYUN.yengec={sinif:2,spec:F=>Object.assign({},YC),denet:(f,i,F)=>i>3?null:f.lab.filter((v,j)=>v!==f.K[j].n).length!==1?"yanlış sayısı":f.K.some(k=>k.n<10||k.n>99||k.T>9)?"sayı":i&&f.K[0].n!==F[i-1].K[F[i-1].bad].n?"zincir":null,uret(r){for(let d=0;d<900;d++){let tas=null;const F=[];for(let i=0;i<4;i++){const c=i>1,K=[];if(tas)K.push({T:Math.floor(tas/10),O:tas%10,rt:0,ro:0,n:tas});let g=0;while(K.length<3&&g++<200){const T=ri(r,c?3:1,9),O=ri(r,c?3:1,9);if(T===O||K.some(k=>k.T===T||k.O===O))continue;const rt=c?ri(r,1,T-1):0,ro=c?ri(r,1,O-1):0;K.push({T,O,rt,ro,n:(T-rt)*10+O-ro})}if(K.length<3)break;const bad=i?ri(r,1,2):ri(r,0,2),k=K[bad],n=k.n;let y=i<2?(n%10)*10+Math.floor(n/10):r()<.5?k.T*10+O_(k):n+(n>89?-10:10);if(y===n||y<10||y>99)break;F.push({K,bad,c,lab:K.map((q,j)=>j===bad?y:q.n)});tas=n}if(F.length<4||F.some((f,i)=>OYUN.yengec.denet(f,i,F))||new Set(F.map(f=>f.bad)).size<2)continue;
    const Q=["Yengeç kasaları saydı, etiket yazdı. Biri yanlış. Rakamına dokun, düzelt.","İlk kasa doğru, iki yeni kasa geldi. Yanlış etiketi bul, düzelt.","Soluk olanlar kasadan alındı. Kalanı gösteren etiketlerden biri yanlış.","Yeni kasalardan da alınan oldu. Kalanı yanlış yazan etiketi düzelt."],H_=["Mor çubuklar soldaki rakama, turuncu noktalar sağdaki rakama yazılır.","Her kasada önce mor çubukları say, soldaki rakama bak.","Soluk çubuk ve noktaları sayma. Yalnız koyu olanları say.","Koyu çubuk kaç, koyu nokta kaç? Etiketle karşılaştır."];
    F.forEach((f,i)=>{const k=f.K[f.bad];f.q=Q[i];f.hint=H_[i];f.t=f.c?"100 içinde çıkarma":"Onluk ve birlik";f.oz=f.c?(k.T*10+k.O)+" − "+(k.rt*10+k.ro)+" = "+k.n:Math.floor(k.n/10)+" onluk "+k.n%10+" birlik: "+k.n;f.ansTxt=f.oz;f.a="yc-"+f.K.map(q=>q.n).join(".")+"-"+f.lab[f.bad];f.celebMs=3000});return F.concat([Object.assign(kopya(F[0]),{q:"Yanlış etiketi düzelt."})])}throw new Error("yengeç yok")}};
const O_=k=>k.O-k.ro;
GOREV.yengec="Kasaları say, yengecin yanlış etiketini düzelt";
/*pusula2]*/

/*[kiyi*/
// =====================================================================================
// 10) LİMAN KASALARI (araba). Konu ve oynanış aynı: onluk ve tek kasalarla 100 içinde toplama, çıkarma.
//     - yanlışta istenen kasaların yeri çizilmez, yalnız eksik ya da fazla olduğu söylenir; sonra iskele ilk hâline döner
//     - toplamada tekne bekler, çıkarmada indirilen kasaları alıp gider
// =====================================================================================
const LK={W:380,H:372,DY:180,bg(x,W,H,t){kiyiBg(x,W,H,t,200)},on(i){return{x:8+i*27,y:116,w:24,h:62}},tk(i){return{x:178+(i%5)*23.5,y:155-Math.floor(i/5)*23,w:23,h:23}},dug(){return[{o:0,x:8,y:208,w:178,h:46},{o:1,x:194,y:208,w:178,h:46}]},
  kasa(x,b,al){x.save();if(al!=null)x.globalAlpha*=al;x.fillStyle="#d9a05e";x.strokeStyle="#6b451c";x.lineWidth=1.5;x.beginPath();x.roundRect(b.x+.8,b.y+.8,b.w-1.6,b.h-1.6,3);x.fill();x.stroke();x.strokeStyle="rgba(107,69,28,.7)";x.beginPath();x.moveTo(b.x+4,b.y+4);x.lineTo(b.x+b.w-4,b.y+b.h-4);x.moveTo(b.x+b.w-4,b.y+4);x.lineTo(b.x+4,b.y+b.h-4);x.stroke();x.restore()},
  onluk(x,b){const w=b.w/2,h=b.h/5;for(let i=0;i<10;i++){x.fillStyle=i%3?"#d9a05e":"#cf9350";x.strokeStyle="#6b451c";x.lineWidth=1;x.fillRect(b.x+(i%2)*w,b.y+Math.floor(i/2)*h,w,h);x.strokeRect(b.x+(i%2)*w,b.y+Math.floor(i/2)*h,w,h)}x.save();x.strokeStyle="#f2c230";x.lineWidth=4;x.beginPath();x.moveTo(b.x,b.y+b.h/2);x.lineTo(b.x+b.w,b.y+b.h/2);x.stroke();x.strokeStyle="#4a2c10";x.lineWidth=2;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,3);x.stroke();x.restore()},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.K=null;const s=()=>{S.T=Math.floor(f.s/10);S.O=f.s%10;S.iz=[];S.uc=null};s();S.sf=s;const art=f.op==="+";
    dugmeler(S,A,{sifir:s,geri:()=>{const h=S.iz.pop();if(h){S.T=h[0];S.O=h[1];S.uc=null}},bos:()=>!S.iz.length?(art?"Önce iskeleye kasa diz.":"Önce iskeleden kasa indir."):S.O>9?"Tek kasalar 10 oldu. Onlara dokun, onluk yap.":null,kur:()=>{const v=S.T*10+S.O;return{ok:v===f.e,top:28,soz:art?"İskelede kaç kasa vardı? Kaptan kaç kasa daha istedi?":"Kaptan kaç kasa istedi? Tekneye kaç kasa gitti?"}}})},
  down(p,S,A){const f=S.f;if(mesgul(S))return;if(S.K){S.K=null;S.sf()}S.msg=null;const art=f.op==="+",it=o=>{S.iz.push([S.T,S.O]);S.uc=o;ses("pop");mesajSil()};
    for(const b of this.dug())if(hit(p,b,1)){if(art){if(b.o){if(S.O>=19){soyle(S,"Tek kasalara dokun, onluk olsun.");return}it({o:1,t:S.t});S.O++}else{if(S.T>=6){soyle(S,"İskeleye bu kadar onluk sığar.");return}it({o:0,t:S.t});S.T++}}else if(b.o){if(!S.O){soyle(S,"Tek kasa bitti. Bir onluğa dokun, açılsın.");return}it(null);S.O--}else{if(!S.T){soyle(S,"Onluk kasa kalmadı.");return}it(null);S.T--}return}
    for(let i=0;i<S.O;i++)if(hit(p,this.tk(i),2)){if(S.O<10){soyle(S,"Bağlamak için 10 tek kasa gerekir.");return}if(S.T>=6){soyle(S,"İskeleye bu kadar onluk sığar.");return}it({o:0,t:S.t});S.O-=10;S.T++;return}
    for(let i=0;i<S.T;i++)if(hit(p,this.on(i),2)){if(art){soyle(S,"Onluk kasa bağlı kalsın.");return}if(S.O>5){soyle(S,"Önce tek kasaları indir.");return}it(null);S.T--;S.O+=10;return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,DY=this.DY,a=azHareket()?.3:1;hukum(S,A,S.sf,336,130);const ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,art=f.op==="+",K=S.K,git=ok&&!art?Math.max(0,z-46):0;
    x.save();x.fillStyle="#6b4a2a";[18,104,190,276].forEach(X=>x.fillRect(X,DY+6,8,26));x.fillStyle="#b27a42";x.strokeStyle="#6b451c";x.lineWidth=1.6;x.beginPath();x.roundRect(2,DY-2,298,12,4);x.fill();x.stroke();x.restore();
    const bx=338+git*git*.03;spr(x,"hr_sailboat",bx,DY-38+Math.sin(S.t/18)*3*a,78,{rot:Math.sin(S.t/23)*.05*a});
    const uc=(b,on)=>{if(!S.uc||(S.uc.o?1:0)!==(on?0:1))return b;const u=yum((S.t-S.uc.t)/12);return Object.assign({},b,{y:b.y+(1-u)*70})};
    for(let i=0;i<S.T;i++)this.onluk(x,i===S.T-1?uc(this.on(i),1):this.on(i));for(let i=0;i<S.O;i++)this.kasa(x,i===S.O-1?uc(this.tk(i),0):this.tk(i));
    if(S.O>9&&!ok){x.save();x.strokeStyle="#ff9a3d";x.lineWidth=3;x.setLineDash([6,4]);x.lineDashOffset=-S.t/3;x.beginPath();x.roundRect(175,129,124,51,7);x.stroke();x.restore()}
    if(!ok)this.dug().forEach(b=>{kutuCiz(x,b,"",17);const t=(b.o?"1 kasa ":"10 kasa ")+(art?"diz":"indir");if(b.o)this.kasa(x,{x:b.x+18,y:b.y+11,w:24,h:24});else this.onluk(x,{x:b.x+18,y:b.y+4,w:18,h:38});yaz(x,t,b.x+106,b.y+24,17,"#22314d","900")});
    else hap(x,f.oz,W/2,230,20,"#1f7a55","#fff");
    if(!art){const ind=f.s-(S.T*10+S.O),dt=Math.floor(ind/10),d1=ind%10;x.save();x.fillStyle="rgba(120,80,30,.18)";x.strokeStyle="rgba(107,69,28,.6)";x.lineWidth=1.6;x.setLineDash([5,4]);x.beginPath();x.roundRect(8,260,364,53,10);x.fill();x.stroke();x.restore();const u=ok?yum((z-6)/34):0,g=b=>({x:b.x+(330-b.x)*u,y:b.y+(DY-50-b.y)*u,w:b.w*(1-u*.5),h:b.h*(1-u*.5)});if(!ind)yaz(x,"indirilen kasalar",190,287,17,"#6b451c","800");if(u<1){for(let i=0;i<dt;i++)this.onluk(x,g({x:18+i*24,y:264,w:19,h:46}));for(let i=0;i<d1;i++)this.kasa(x,g({x:28+dt*24+i*24,y:286,w:23,h:23}))}}
    else{x.save();x.restore();sprG(x,"hr_crab",330+Math.sin(S.t/30)*10*a,308,40);sprG(x,"hr_spiral_shell",40,306,26)}
    kabarcikCiz(x,S);serit0(x,W,H,{h:54,ow:50,soz:sozSec(S,ok,art?"Kasalar tamam!":"Tekne kasaları aldı, yola çıktı!",K&&!K.bitti?"Kaptan kasaları sayıyor…":S.iz.length?"İstenen kadar oldu mu? Say.":"Bağlı yığında 10 kasa var."),mood:ok?"wow":"happy",hop:z})}};
OYUN.araba={sinif:2,spec:F=>Object.assign({},LK),denet:(f,i,F)=>i>3?null:f.e!==(f.op==="+"?f.s+f.k:f.s-f.k)||f.e<5||f.e>69?"sayı":i&&f.s!==F[i-1].e?"zincir":null,uret(r){for(let d=0;d<3000;d++){let c=ri(r,1,2)*10+ri(r,2,6);const s0=c,F=[],ekle=(op,k)=>{F.push({op,s:c,k,e:op==="+"?c+k:c-k});c=F[F.length-1].e};let b=ri(r,1,3);if(s0%10+b>9)continue;ekle("+",ri(r,1,2)*10+b);const o=c%10;if(o<3)continue;ekle("+",ri(r,0,1)*10+ri(r,Math.max(4,10-o),9));if(F[1].k%10+o<10||c%10<1)continue;const o2=c%10;ekle("−",10+ri(r,1,Math.max(1,o2)));const o3=c%10;if(o3>6||o3<1||c<25)continue;ekle("−",ri(r,0,1)*10+ri(r,o3+1,9));if(F.some((f,i)=>OYUN.araba.denet(f,i,F)))continue;
    const Q=[f=>"İskelede "+f.s+" kasa var. Kaptan "+f.k+" kasa daha istiyor. Diz.",f=>f.k+" kasa daha diz. Tek kasalar 10 olunca onlara dokun, bağla.",f=>"Tekneye "+f.k+" kasa gidecek. O kadarını iskeleden indir.",f=>"Şimdi "+f.k+" kasa daha indir. Tek kasa yetmezse bir onluğa dokun, aç."],H_=[f=>f.k+" sayısında 1 ya da 2 onluk mu var? Onluk ve birliğini ayrı diz.",f=>"İskelede "+f.s%10+" tek kasa var. "+f.k%10+" daha gelince 10'u geçer.",f=>"Önce "+Math.floor(f.k/10)+" bağlı kasa, sonra "+f.k%10+" tek kasa indir.",f=>f.s%10+" tek kasa "+f.k%10+" için yetmez. Bir onluk açılınca 10 tek kasa olur."];
    F.forEach((f,i)=>{f.q=Q[i](f);f.hint=i===0?f.k+" sayısı "+Math.floor(f.k/10)+" onluk "+f.k%10+" birliktir. Bağlı kasa onluktur.":H_[i](f);f.t=f.op==="+"?"100 içinde toplama":"100 içinde çıkarma";f.oz=f.s+" "+f.op+" "+f.k+" = "+f.e;f.ansTxt=f.oz;f.a="lk-"+f.s+f.op+f.k;f.celebMs=3200});return F.concat([Object.assign(kopya(F[0]),{q:"İstenen kasaları diz."})])}throw new Error("kasa yok")}};
GOREV.araba="Kasaları onluk ve teklik olarak diz, tekneye yetiştir";
// =====================================================================================
// 11) BALIK SÜRÜLERİ (dhafiza). Konu ve oynanış aynı: her sürü için toplamaya bir sayı ekle.
//     uymayan ağdan balıklar yüzüp çıkar; yanlıştan sonra toplama silinir
// =====================================================================================
const SRX={W:380,H:372,bg:ynBg,cx(f,i){return 190+(i-(f.n-1)/2)*Math.min(110,364/f.n)},dug(f,i){return{x:8+i*123,y:262,w:117,h:48}},
  bal(f,i,j){const s=Math.ceil(f.k/2);return{x:this.cx(f,i)+(f.k%2&&j===f.k-1?0:(j%2?18:-18)),y:98-(s-1)*18+Math.floor(j/2)*36}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.K=null;S.tm=[];const s=()=>{S.tm=[]};S.sf=s;dugmeler(S,A,{sifir:s,geri:()=>S.tm.pop(),bos:()=>S.tm.length?null:"Önce toplamaya sayı ekle.",kur:()=>{const uy=S.tm.slice(0,f.n).some(v=>v!==f.k);return{ok:!uy&&S.tm.length===f.n,top:46,soz:uy?"Bir sürüde kaç balık var? Hangi sayıyı yazdın?":"Kaç sürü var? Toplamaya kaç sayı yazdın?"}}})},
  down(p,S,A){const f=S.f;if(mesgul(S))return;if(S.K){S.K=null;S.sf()}for(let i=0;i<3;i++)if(hit(p,this.dug(f,i),2)){if(S.tm.length>=6){soyle(S,"Toplama çok uzadı.");return}S.tm.push(f.o[i]);S.msg=null;ses("pop");mesajSil();return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,a=azHareket()?.3:1;hukum(S,A,S.sf);const ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,K=S.K,es=K?S.t-K.t0:0,mg=Math.min(104,364/f.n-6);
    for(let i=0;i<f.n;i++){const cx=this.cx(f,i),v=S.tm[i],u=K?yum((es-i*4)/22):0,tut=K&&v===f.k,kac=K&&!tut?yum((es-26)/50):0;
      if(K&&v!=null&&u>0){const h=(Math.ceil(v/2)*36+22);x.save();x.globalAlpha=u;x.fillStyle=tut?"rgba(140,240,180,.28)":"rgba(255,170,80,.25)";x.strokeStyle=tut?"#8ff0b8":"#ffb27a";x.lineWidth=3;x.beginPath();x.roundRect(cx-mg/2,98-h/2,mg,h,16);x.fill();x.stroke();x.clip();x.lineWidth=1;x.strokeStyle="rgba(255,255,255,.5)";x.beginPath();for(let q=-h;q<mg+h;q+=14){x.moveTo(cx-mg/2+q,98-h/2);x.lineTo(cx-mg/2+q+h,98+h/2);x.moveTo(cx-mg/2+q,98+h/2);x.lineTo(cx-mg/2+q+h,98-h/2)}x.stroke();x.restore()}
      for(let j=0;j<f.k;j++){const q=this.bal(f,i,j);spr(x,"hr_tropical_fish",q.x+Math.sin(S.t/19+i*2+j)*(tut?1:4)*a+kac*(j%2?1:-1)*(150+j*20),q.y+Math.sin(S.t/15+j*1.3+i)*(tut?1:3)*a-kac*(120+j*24)-(ok?Math.abs(Math.sin((z-i*5)/9))*4*a:0),34,{flip:kac?j%2===1:true,al:1-kac})}}
    // fazla yazılan her sayı için boş, turuncu ağ (yarım boy, sürülerin altında)
    if(K)for(let i=f.n;i<S.tm.length;i++){const ek=S.tm.length-f.n,u=yum((es-i*4)/22),w=52,h=32,X=190+(i-f.n-(ek-1)/2)*62-w/2,Y=170;if(u<=0)continue;x.save();x.globalAlpha=u;x.fillStyle="rgba(255,170,80,.3)";x.strokeStyle="#ff9a3d";x.lineWidth=3;x.beginPath();x.roundRect(X,Y,w,h,10);x.fill();x.stroke();x.clip();x.lineWidth=1;x.strokeStyle="rgba(255,255,255,.6)";x.beginPath();for(let q=-h;q<w+h;q+=11){x.moveTo(X+q,Y);x.lineTo(X+q+h,Y+h);x.moveTo(X+q,Y+h);x.lineTo(X+q+h,Y)}x.stroke();x.restore()}
    x.save();x.fillStyle="#8a5a2b";x.beginPath();x.roundRect(8,206,364,48,11);x.fill();x.fillStyle="#fff4dc";x.beginPath();x.roundRect(12,210,356,40,8);x.fill();x.restore();const n=S.tm.length,w=Math.min(58,344/Math.max(1,n));if(!n)yaz(x,"toplama burada kurulur",190,231,17,"#7a5a30","800");S.tm.forEach((v,i)=>{const X=190+(i-(n-1)/2)*w;yaz(x,v,X,231,25,"#22314d","900");if(i<n-1)yaz(x,"+",X+w/2,231,20,"#7c4dff","900")});
    if(!ok)f.o.forEach((v,i)=>kutuCiz(x,this.dug(f,i),n?"+ "+v:String(v),22));else hap(x,f.oz,W/2,284,20,"#1f7a55","#fff");
    kabarcikCiz(x,S);serit(x,W,H,{h:54,ow:50,soz:sozSec(S,ok,"Bütün sürüler ağda!",K&&!K.bitti?"Ağlar atılıyor…":n?"Her sürünün bir sayısı oldu mu?":"Bir sürüdeki balıkları say."),mood:ok?"wow":"happy",hop:z})}};
OYUN.dhafiza={sinif:2,spec:F=>Object.assign({},SRX),denet:(f,i,F)=>i>3?null:!f.o.includes(f.k)||new Set(f.o).size<3||f.k*f.n>25?"seçenek":i&&f.k*f.n<=F[i-1].k*F[i-1].n?"kolaylaşıyor":null,uret(r){const k=ri(r,2,3),k3=ri(r,4,4),L=[[k,2],[k,3],[k3,3],[5,4]],Q=["Bir sürüde kaç balık var? Her sürü için o sayıya bir kez dokun.","Bir sürü daha geldi. Yine her sürü için o sayıya bir kez dokun.","Sürüler büyüdü! Bir sürüde kaç balık var? Her sürü için o sayıya dokun.","Bir sürü daha geldi, hepsi kalabalıklaştı. Her sürü için balık sayısına bir kez dokun."],H_=[(k,n)=>"Soldaki sürüde kaç balık var? O sayıyı sürü sayısı kadar yaz.",(k,n)=>n+" sürü var. Toplamada kaç sayı olmalı?",(k,n)=>"Bir sürüyü ikişer say: 2, sonra kaç?",(k,n)=>"Önce bir sürüyü say, sonra sürüleri say."];
  /* şıklar küçükten büyüğe; doğru sayı ilk üç turda üç ayrı yerde, 4. turda ilk düğmede değil */let yr;do yr=karis(r,[0,1,2]);while(k===2&&(yr[0]===2||yr[1]===2));yr.push(sec(r,[1,2].filter(v=>v!==yr[2])));const F=L.map(([k,n],i)=>{const o=[0,1,2].map(j=>k-yr[i]+j);return{k,n,o,q:Q[i],hint:H_[i](k,n),t:"Eşit gruplar",oz:Array(n).fill(k).join(" + ")+" = "+k*n,ansTxt:n+" sürü, her birinde "+k+" balık: "+k*n,a:"sr-"+k+"."+n+"."+o.join(""),celebMs:3000}});return F.concat([Object.assign(kopya(F[0]),{q:"Toplamayı kur, balıkları yakala."})])}};
GOREV.dhafiza="Her sürü için balık sayısına bir kez dokun";
// =====================================================================================
// 12) KABUK SEPETİ (esles, 1. sınıf). Konu ve oynanış aynı: iki katı, fazlası, eksiği; + ve − işareti yok.
//     yengeç kabuklarla kumdan kalesini süslüyor; tabak yalnız kabuk istediği turda görünür
// =====================================================================================
const KSX={W:380,H:372,bg(x,W,H,t){kiyiBg(x,W,H,t,92)},yer(i){return{x:34+(i%5)*44,y:128+Math.floor(i/5)*38}},dug:{x:8,y:246,w:236,h:62},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.K=null;S.n=f.s;const s=()=>{S.n=f.s};S.sf=s;dugmeler(S,A,{sifir:s,geri:()=>{if(S.n!==f.s)S.n+=S.n>f.s?-1:1},bos:()=>S.n===f.s?(f.tip==="eks"?"Önce kabuklara dokun, yengece ver.":"Önce sepete kabuk koy."):null,kur:()=>({ok:S.n===f.e,top:30,soz:f.tip==="eks"?"Yengeç kaç kabuk istedi? Tabakta kaç kabuk var?":"Kaç kabuk koyman istendi? Sen kaç kabuk koydun?"})})},
  down(p,S,A){const f=S.f;if(mesgul(S))return;if(S.K){S.K=null;S.sf()}S.msg=null;if(f.tip!=="eks"){if(hit(p,this.dug,3)){if(S.n>=15){soyle(S,"Sepet doldu.");return}S.n++;S.uc=S.t;ses("pop");mesajSil()}return}for(let i=0;i<S.n;i++){const q=this.yer(i);if(Math.hypot(p.x-q.x,p.y-q.y)<23){S.n--;S.uc=S.t;ses("pop");mesajSil();return}}},
  kale(x,cx,gy,n,t,sal){x.save();x.translate(cx,gy);x.rotate(sal||0);if(window.RCK&&RCK(x,"mr_kumKale",-59,-95,118)){[[-32,-32,19],[32,-32,19],[0,-56,19],[0,-37,12]].slice(0,n).forEach(q=>spr(x,"hr_spiral_shell",q[0],q[1],q[2]));if(n>3){x.strokeStyle="#7a4f1e";x.lineWidth=2.4;x.beginPath();x.moveTo(0,-93);x.lineTo(0,-116);x.stroke();x.fillStyle="#e03131";x.beginPath();x.moveTo(0,-116);x.lineTo(20,-110+Math.sin(t/8)*2);x.lineTo(0,-102);x.fill()}x.restore();return}x.fillStyle="#e3b96b";x.strokeStyle="#9a6f2c";x.lineWidth=2;const k=(X,Y,w,h)=>{x.beginPath();x.rect(X,Y,w,h);x.fill();x.stroke()},m=(X,Y,w)=>{for(let i=0;i<3;i++)k(X+i*w/2.5,Y-7,w/5,7)};k(-50,-46,24,46);m(-50,-46,24);k(26,-46,24,46);m(26,-46,24);k(-26,-34,52,34);k(-13,-70,26,36);m(-13,-70,26);x.fillStyle="#7a4f1e";x.beginPath();x.moveTo(-9,0);x.lineTo(-9,-13);x.arc(0,-13,9,Math.PI,0);x.lineTo(9,0);x.closePath();x.fill();x.stroke();x.restore();[[-38,-24,19],[38,-24,19],[0,-54,19],[-17,-25,13]].slice(0,n).forEach(q=>spr(x,"hr_spiral_shell",cx+q[0],gy+q[1],q[2]));if(n>3){x.save();x.strokeStyle="#7a4f1e";x.lineWidth=2.4;x.beginPath();x.moveTo(cx,gy-76);x.lineTo(cx,gy-100);x.stroke();x.fillStyle="#e03131";x.beginPath();x.moveTo(cx,gy-100);x.lineTo(cx+20,gy-94+Math.sin(t/8)*2);x.lineTo(cx,gy-86);x.fill();x.restore()}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,a=azHareket()?.3:1;hukum(S,A,S.sf,314,120);const ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,K=S.K,ek_=f.tip==="eks",kot=K&&K.bitti&&!ok;
    this.kale(x,314,196,f.tur+(ok&&z>14?1:0),S.t,kot?Math.sin(S.t/5)*.07:0);
    x.save();x.fillStyle="#c98f52";x.strokeStyle="#7a4a1c";x.lineWidth=2.6;x.beginPath();x.roundRect(5,100,240,134,18);x.fill();x.stroke();x.fillStyle="#c4e9fb";x.beginPath();x.roundRect(12,107,226,120,13);x.fill();x.restore();
    for(let i=0;i<S.n;i++){const q=this.yer(i),u=i===S.n-1&&S.uc!=null&&!ek_?yum((S.t-S.uc)/11):1;if(!ek_&&i<f.s){x.save();x.fillStyle="rgba(122,92,255,.2)";x.beginPath();x.arc(q.x,q.y,18,0,PI2);x.fill();x.restore()}spr(x,"hr_spiral_shell",q.x,q.y-(1-u)*40+Math.sin(S.t/17+i)*1.8*a-(ok?Math.abs(Math.sin((z-i*3)/9))*4*a:0),30,{rot:Math.sin(S.t/21+i)*.1*a})}
    sprG(x,"hr_crab",ek_?316:300+Math.sin(S.t/34)*14*a,ek_?252:306-Math.abs(Math.sin(S.t/14))*3*a-(ok?Math.abs(Math.sin(z/8))*7*a:0),50);
    if(ek_){x.save();x.fillStyle="#fff";x.strokeStyle="#9db4d6";x.lineWidth=2.4;x.beginPath();x.ellipse(290,293,82,20,0,0,PI2);x.fillStyle="rgba(90,60,20,.22)";x.fill();x.beginPath();x.ellipse(290,289,82,20,0,0,PI2);const gT=x.createLinearGradient(0,269,0,309);gT.addColorStop(0,"#dbe9f7");gT.addColorStop(1,"#ffffff");x.fillStyle=gT;x.fill();x.stroke();x.lineWidth=1.6;x.strokeStyle="#bcd0e8";x.fillStyle="#f3f8fd";x.beginPath();x.ellipse(290,290,60,13,0,0,PI2);x.fill();x.stroke();x.restore();for(let i=0;i<f.s-S.n;i++)spr(x,"hr_spiral_shell",232+(i%5)*29,284-Math.floor(i/5)*16,27);etiket(x,f.k+" kabuk",200,250,{bg:"#ffe27a"})}
    else if(!ok){kutuCiz(x,this.dug,"",17);spr(x,"hr_spiral_shell",46,277,34);yaz(x,"1 kabuk koy",146,278,20,"#5b3fd6","900")}
    if(ok)hap(x,f.oz,ek_?110:126,276,17.5,"#1f7a55","#fff");kabarcikCiz(x,S);
    serit0(x,W,H,{h:54,ow:50,soz:sozSec(S,ok,f.tur===3?"Kale bitti, bayrak dikildi!":"Kabuklar kaleye takıldı!",K&&!K.bitti?"Yengeç kabukları sayıyor…":ek_?"Kabuğa dokun, tabağa gider.":S.n>f.s?"Koyduklarını say.":f.tip==="cift"?"Mor yuvarlaktaki kabukları say.":"Kabuk koymak için düğmeye bas."),mood:ok?"wow":"happy",hop:z})}};
OYUN.esles={sinif:1,spec:F=>Object.assign({},KSX),denet:(f,i,F)=>i>3?null:f.e>15||f.e<1?"sayı":i&&f.s!==F[i-1].e?"zincir":/[+−]/.test(f.q+f.hint+f.oz)?"işaret":null,uret(r){for(let d=0;d<500;d++){let c=ri(r,2,4);const F=[],ekle=(tip,k)=>{F.push({tip,s:c,k,e:tip==="cift"?2*c:tip==="art"?c+k:c-k,tur:F.length});c=F[F.length-1].e};ekle("cift",0);ekle("art",ri(r,2,3));ekle("eks",ri(r,3,5));ekle("cift",0);if(F[3].s<4||F[3].s>7||F[3].s===F[0].s||F[2].k===F[1].k)continue;const Q=[f=>"Kaleyi süsleyelim! Sepetteki kabukları say, aynısı kadar daha koy.",f=>"Öbür kuleyi de süsleyelim. Sepete "+f.k+" kabuk daha koy.",f=>"Yengeç kule için "+f.k+" kabuk istiyor. Kabuklara dokun, ona ver.",f=>"Son duvar kaldı! Kalan kabukları say, aynısı kadar daha koy."],H_=[f=>"Sepette "+f.s+" kabuk vardı. Koyarken "+ek(f.s,"e")+" kadar say.",f=>f.s+" sayısından "+f.k+" ileri say.",f=>"Her verişte say: 1, 2 diye. "+f.k+" olunca dur.",f=>f.s+" ile "+f.s+" birlikte kaç eder?"];
    F.forEach((f,i)=>{f.k=f.tip==="cift"?f.s:f.k;f.q=Q[i](f);f.hint=H_[i](f);f.t=["Çiftler","Fazlası","Eksiği","Çiftler"][i];f.oz=f.tip==="cift"?f.s+" ile "+f.s+" birlikte "+f.e:f.tip==="art"?f.s+" kabuğun "+f.k+" fazlası "+f.e:f.s+" kabuğun "+f.k+" eksiği "+f.e;f.ansTxt=f.oz;f.a="ks-"+f.tip+f.s+"."+f.k;f.celebMs=3000});return F.concat([Object.assign(kopya(F[0]),{q:"Aynısı kadar kabuk koy."})])}throw new Error("kabuk yok")}};
GOREV.esles="Kabukları say, yengecin kalesini süsle";
// =====================================================================================
// 13) YUNUS SORAR (yunustf). Konu ve oynanış aynı: iki karta dokun, yer değişsin; küçükten büyüğe diz.
//     direk boyu sahneye sığar; onluk çubukları ve birlik noktaları sayılacak kadar büyük; yanlıştan sonra kartlar ilk yerine döner
// =====================================================================================
const YSX={W:380,H:372,SU:222,bg(x,W,H,t){const g=x.createLinearGradient(0,0,0,222);g.addColorStop(0,"#a9dff7");g.addColorStop(1,"#e8f8ff");x.fillStyle=g;x.fillRect(0,0,W,222);const h=x.createLinearGradient(0,222,0,320);h.addColorStop(0,"#45b0e0");h.addColorStop(1,"#1f7fb8");x.fillStyle=h;x.fillRect(0,222,W,100);const a=azHareket()?0:1;for(let i=0;i<3;i++)spr(x,"hr_cloud",((i*150+t*.35*a)%470)-45,34+i*17,54,{al:.75});x.save();x.strokeStyle="rgba(255,255,255,.65)";x.lineWidth=2.6;for(let i=0;i<4;i++){x.beginPath();for(let X=0;X<=W;X+=8){const Y=226+i*25+Math.sin((X+t*1.3*a+i*50)/18)*3.4;X?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}x.restore();kum(x,W,318,H-318)},
  px(f,i){return 190+(i-(f.v.length-1)/2)*Math.min(112,374/f.v.length)},boy(v){return 14+v*1.2},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.K=null;const s=()=>{S.o=f.v.map((_,i)=>i);S.sel=null;S.iz=[]};s();S.P=null;S.sf=s;dugmeler(S,A,{sifir:s,geri:()=>{const h=S.iz.pop();if(h)S.o=h;S.sel=null},bos:()=>S.iz.length?null:"İki karta dokun, yerleri değişsin.",kur:()=>{S.sel=null;const L=S.o.map(i=>f.v[i]),b=L.findIndex((v,j)=>j&&L[j-1]>v);return{ok:b<0,dur:b<0?L.length:b,top:26+(b<0?L.length:b)*24+8,soz:"Yunusun durduğu direkle öncekini karşılaştır: hangi sayı daha büyük?"}}})},
  down(p,S,A){const f=S.f;if(mesgul(S))return;if(S.K){S.K=null;S.sf()}if(p.y<150||p.y>318)return;const m=Math.min(112,374/f.v.length),i=S.o.findIndex((_,j)=>Math.abs(p.x-this.px(f,j))<m/2);if(i<0)return;S.msg=null;if(S.sel==null)S.sel=i;else if(S.sel===i)S.sel=null;else{S.iz.push(S.o.slice());const t=S.o[i];S.o[i]=S.o[S.sel];S.o[S.sel]=t;S.sel=null;mesajSil()}ses("pop")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,SU=this.SU,d=tik(S),a=azHareket()?.3:1;hukum(S,A,S.sf);const ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,K=S.K,es=K?S.t-K.t0:0,n=f.v.length,w=Math.min(104,374/n-6);if(!S.P)S.P=f.v.map((_,i)=>this.px(f,i));
    const yk=K?(K.bitti&&!ok?1:yum(es/22)):0;S.o.forEach((k,i)=>{const v=f.v[k];S.P[k]=yak(S.P[k],this.px(f,i),d,.22);const X=S.P[k],h=14+(this.boy(v)-14)*yk,b=Math.sin(S.t/16+k*1.7)*2.4*a*(1-yk),kot=K&&K.bitti&&!ok&&K.dur===i;x.save();x.fillStyle=kot?"#ff9a3d":"#e2574c";x.strokeStyle="#8f2f28";x.lineWidth=1.4;x.beginPath();x.roundRect(X-9,SU-h+b,18,h+14,5);x.fill();x.fillStyle="#fff";for(let y=SU-h+12+b;y<SU-2;y+=22)x.fillRect(X-9,y,18,7);x.beginPath();x.roundRect(X-9,SU-h+b,18,h+14,5);x.stroke();x.restore();spr(x,"e_1f6df",X,SU+8+b,34);
      const c={x:X-w/2,y:246,w,h:67},s=S.sel===i;x.save();x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.roundRect(c.x+1,c.y+3,w,67,10);x.fill();x.fillStyle=s?"#fff3bf":"#fff";x.strokeStyle=s?"#ffb800":ok?"#1f9d68":"#7c5cff";x.lineWidth=s?4:2.2;x.beginPath();x.roundRect(c.x,c.y,w,67,10);x.fill();x.stroke();x.restore();yaz(x,v,X,c.y+15,22,"#22314d","900");const T=Math.floor(v/10),O=v%10,ca=n>3?5.2:5.8,na=n>3?7.4:8.2,cb=T*ca+(T>5?3:0),x0=X-(cb+(O?3+Math.min(3,O)*na:0))/2;for(let j=0;j<T;j++){x.fillStyle="#7c4dff";x.beginPath();x.roundRect(x0+j*ca+(j>4?3:0),c.y+31,ca-1.1,29,2);x.fill()}for(let j=0;j<O;j++){x.fillStyle="#ff7a1a";x.beginPath();x.arc(x0+cb+6+(j%3)*na,c.y+35+Math.floor(j/3)*10.5,na*.43,0,PI2);x.fill()}});
    // yunus: direklerin üstünden atlar, alçalan direkte takılır
    let ux=24,uy=SU-14+Math.sin(S.t/15)*4*a,rot=Math.sin(S.t/20)*.06*a;if(K){const p=(es-22)/24,L=S.o.map(i=>f.v[i]),tp=i=>i<0?SU-14:i>=n?SU-14:SU-this.boy(L[i])-22,X=i=>i<0?24:i>=n?W-22:this.px(f,i),son=K.dur+1-(K.ok?1:.45),q=clamp(p,0,son+.0001)-1+.0,i0=Math.floor(q),fr=q-i0;if(p>0){ux=X(i0)+(X(i0+1)-X(i0))*fr;uy=tp(i0)+(tp(i0+1)-tp(i0))*fr-Math.sin(fr*Math.PI)*20;rot=(fr-.5)*.5}if(K.bitti&&!ok)uy+=Math.min(60,(S.t-K.t1)*1.6)}
    spr(x,"hr_dolphin",ux,Math.max(24,uy),50,{flip:1,rot});if(ok)hap(x,f.ansTxt,W/2,22,19,"#1f7a55","#fff");kabarcikCiz(x,S);
    serit0(x,W,H,{h:54,ow:50,soz:sozSec(S,ok,"Yunus bütün direkleri aştı!",K&&!K.bitti?"Yunus atlıyor…":S.sel!=null?"Yer değişeceği karta dokun.":"Mor çubuk onluk, turuncu nokta birlik."),mood:ok?"wow":"happy",hop:z})}};
OYUN.yunustf={sinif:2,spec:F=>Object.assign({},YSX),denet:(f,i,F)=>{if(i>3)return null;const s=f.v.slice().sort((a,b)=>a-b);return new Set(f.v).size<f.v.length||f.v.some(v=>v<10||v>99)?"sayı":f.v.join()===s.join()?"zaten sıralı":i&&!f.v.includes(Math.max(...F[i-1].v))?"zincir":i===3&&s[3]-s[0]>12?"yakın değil":null},uret(r){for(let d=0;d<3000;d++){const F=[];let m=null;for(let i=0;i<4;i++){const n=i<2?3:4,s=new Set(m!=null?[m]:[]);let g=0;while(s.size<n&&g++<99){const v=i===3?m+ri(r,-9,9):i===2?m+ri(r,-25,12):ri(r,12,i?88:70);if(v<11||v>98||[...s].some(q=>Math.abs(q-v)<(i===3?1:3)))continue;s.add(v)}let v=karis(r,[...s]);F.push({v});m=Math.max(...v)}if(F.some((f,i)=>f.v.length<(i<2?3:4)||OYUN.yunustf.denet(f,i,F)))continue;const s=F[3].v.slice().sort((a,b)=>a-b),on=v=>Math.floor(v/10);if(on(s[0])===on(s[3])||!s.some((v,i)=>i&&on(v)===on(s[i-1])))continue;if(F.some(f=>{const t=f.v.slice().sort((a,b)=>a-b);return f.v.slice().reverse().join()===t.join()}))continue;
    const Q=[()=>"Yunus küçükten büyüğe atlayacak. İki karta dokun, yerleri değişsin.",()=>Math.max(...F[0].v)+" kaldı, iki yeni sayı geldi. Küçükten büyüğe diz.",()=>"Dört direk oldu. En küçük solda, en büyük sağda dursun.",()=>"Sayılar birbirine çok yakın. Küçükten büyüğe diz."],c=s.findIndex((v,i)=>i&&on(v)===on(s[i-1])),H_=["Önce onluklara bak. "+F[0].v[0]+" sayısında "+on(F[0].v[0])+" onluk var.","En az mor çubuğu olan sayı en küçüktür.","En büyük sayıyı bul, sağa al. Sonra kalan üçe bak.",s[c-1]+" ile "+s[c]+" aynı onlukta. Birliklerine bak."];
    F.forEach((f,i)=>{f.q=Q[i]();f.hint=H_[i];f.t="Sayıları sıralama";f.ansTxt=f.v.slice().sort((a,b)=>a-b).join(", ");f.a="ys-"+f.v.join(".");f.celebMs=3000});return F.concat([Object.assign(kopya(F[0]),{q:"Küçükten büyüğe diz."})])}throw new Error("yunus yok")}};
GOREV.yunustf="Sayıları küçükten büyüğe diz, yunus atlasın";
/*kiyi]*/

// =====================================================================================
// SON) KAYIT: turlar yalnız oyun açılırken (startPlay sürerken) verilir; gün sırası hesabına girmez
// =====================================================================================
const ocakMi=ds=>String(ds||"").slice(5,7)==="01";
const benim=(g,ds,id)=>{const o=OYUN[id];return !!(o&&!Z.kapali[id]&&ocakMi(ds)&&+g===o.sinif)};
const SIMGE={esles:"🐚",araba:"📦",ypus2:"💌"},YENI_ADLAR={araba:"Liman Kasaları",ypus2:"Davetiye Balığı"}; // yalnız Ocak
const ONB={};
function turlar(g,ds,id){const key=g+"|"+ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|zb18"));for(let i=0;i<5;i++)r();const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length<5)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._zb18=id;f.keepOrder=1;f.lvl=["E","E","N","N","F"][i];if(f.celebMs==null)f.celebMs=3000});ONB[key]=JSON.stringify(F)}
  return JSON.parse(ONB[key])}
Z.turlar=turlar;Z.OYUN=OYUN;Z.GOREV=GOREV;Z.ek=ek;
let ACILIS=0; // >0: startPlay sürüyor
{const _sp=startPlay;startPlay=function(){ACILIS++;try{return _sp.apply(this,arguments)}finally{ACILIS--}}}
{const _d2=dailyFacts2;dailyFacts2=function(g,ds,id){const F=_d2.apply(this,arguments);if(!(ACILIS||Z.hepAcik)||!benim(g,ds,id))return F;
  try{const B=turlar(+g,String(ds),id),Y=Array.isArray(F)?F.slice():[];for(let i=0;i<4;i++)Y[i]=B[i];
    if(!Y[4]){Y[4]=B[4];Y[4].fin=true;Y[4].lvl="F"}
    return Y}catch(e){zbErr("tur "+id,e);Z.kapali[id]=1;return F}}}
// görev yazısı: yalnız açık oyunlarda, listedeki sıra değişmeden
if(typeof setFor==="function"){const _sf=setFor;setFor=function(m,g){const L=_sf.apply(this,arguments);try{if(+m===1&&Array.isArray(L))L.forEach(q=>{const o=q&&OYUN[q.id];if(o&&o.sinif===+g&&GOREV[q.id]&&!Z.kapali[q.id]){q.task=GOREV[q.id];if(SIMGE[q.id])q.ico=SIMGE[q.id];if(YENI_ADLAR[q.id])q.name=YENI_ADLAR[q.id]}})}catch(e){}return L}}
Object.keys(OYUN).forEach(id=>{const eski=ENGINES[id];if(typeof eski!=="function")return;
  ENGINES[id]=function(area){
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._zb18===id)}catch(e){}
    if(bizim){try{try{if(window.zb2&&window.zb2.BOS_TAMAM)delete window.zb2.BOS_TAMAM[id]}catch(_){} // boş Tamam'ı sahne kendisi karşılar
        const sp=guvenli(OYUN[id].spec(game.facts.filter(f=>f&&f._zb18===id)),id);return sbEngine(sp)(area)}
      catch(e){zbErr("motor "+id,e);Z.kapali[id]=1;try{area.innerHTML="";game.facts=dailyFacts2(store.grade,game.date,id)}catch(_){}}}
    return eski.call(this,area)}});
}catch(e){zbErr("katman",e)}
})();
