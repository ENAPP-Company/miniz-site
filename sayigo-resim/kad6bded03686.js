/* =====================================================================================
   SAYIGO · DÜZELTİCİ KATMANI 2 · tarama_zb13.js (25 Aralık 2026)
   Ocak 2027: Halat Yığını (halat1-4) ve Okti'nin Merdiveni (omer1-4) yeniden yazıldı. Kanıt: duzelt/KANIT13.md
   Tek IIFE, tek global (window.zb13Oyun). window.zb13Oyun.kapali[id] doluysa o oyun ESKİ hâliyle açılır.
   Katmanlardan SONRA yüklenir; başka oyuna, gün sırasına ve 5. tura dokunmaz. Turlar yalnız startPlay sürerken yazılır.
   duzelt/z13/*.js parçalarından duzelt/yap13.py ile birleştirilir: düzeltme parçada yapılır.
   ===================================================================================== */
;(function(){
"use strict";
if(window.zb13Oyun)return; /* dikkat: window.zb13 adı kullanılmaz (<script id="zb13"> etiketiyle çakışır) */
const Z=window.zb13Oyun={surum:"25.12-13",hata:[],kapali:{},hepAcik:false};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("zb13 "+yer,e)}catch(_){}};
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
const ynBg=(x,W,H,t)=>{denizBg(x,W,H,t);const a=azHareket()?0:1;x.save();x.lineCap="round";x.lineWidth=6;for(let j=0;j<5;j++)for(let i=-1;i<5;i++){const X=i*100+(j%2)*50+((t*.8*a+j*23)%100),Y=22+j*52+Math.sin(t/30*a+i+j)*5,al=.17+.14*Math.sin(t/22*a+i*1.9+j*1.3);x.strokeStyle="rgba(205,244,255,"+al.toFixed(3)+")";x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+15,Y-9,X+30,Y);x.quadraticCurveTo(X+45,Y+9,X+60,Y);x.stroke()}x.restore()};

/*[halat*/
// =====================================================================================
// 4) HALAT YIĞINI (halat1 1. sınıf 9 Ocak; halat2 2/11; halat3 3/10; halat4 4/11). Konu aynı: üst-alt ilişkisi, sıra, sıra sayıları.
//    Denetim: sahne donuktu, amaç yoktu, 3–4. sınıfta yanlarda boş şerit vardı, söz balonu yanlış halatı gösteriyordu.
//    - kuşbakışı liman: teknelerin halatları birbirine dolanmış. En üstteki halatın teknesi önce kalkar
//    - çocuk teknelere kalkış sırasıyla dokunur; tekne sıra sayısını alır (4., 5. …). Sıra turdan tura sürer: önce giden teknelerin numarası devam eder
//    - 2. sınıftan başlayarak bazı kesişmeleri sis örter; hangi halatın üstte olduğu ipucu kartındaki sıra bilgisinden bulunur
//    - Tamam'da tekneler sırayla kalkar; halatı altta kalan tekne çekilir, kalkamaz
// =====================================================================================
const HT_R=[["kırmızı","kırmızıdan","#e03131","#ff8787","#ffc2c2"],["sarı","sarıdan","#e0a800","#ffe066","#fff0a8"],["yeşil","yeşilden","#2b8a3e","#69db7c","#b8f5c2"],["mavi","maviden","#1c4fa0","#4dabf7","#a9d6ff"],["mor","mordan","#6741d9","#b197fc","#d6c8ff"],["beyaz","beyazdan","#adb5bd","#ffffff","#ffffff"]];
const htYaz=(f,o)=>{Object.assign(f,o);try{const g=game.facts[game.i];if(g&&g!==f&&g.a===f.a)Object.assign(g,o)}catch(e){}};
// yalnız işareti izleme yolu: soldan (ya da sağdan) başla, takılanı sona al; ikinci denemede tutmamalı
function htIzle(f){const tak=S=>{const git=new Set();for(const i of S){if(f.kes.some(q=>{const j=q.a===i?q.b:q.b===i?q.a:-1;return j>=0&&!git.has(j)&&f.kat[j]<f.kat[i]}))return i;git.add(i)}return -1};const D=[...Array(f.n).keys()];return[D,D.slice().reverse()].some(S=>{const k=tak(S);if(k<0)return true;const T=S.filter(v=>v!==k).concat(k);if(tak(T)<0)return true;const U=S.slice(),p=U.indexOf(k);if(p<U.length-1){U[p]=U[p+1];U[p+1]=k}return tak(U)<0})}
const HT1=()=>+store.grade===1; // 1. sınıf (Barış abi, 31.12): yanlış tekneye dokununca hemen sorulur, sıraya giren halat solar
const HT={W:380,H:372,bg:kusBg,Y0:92,Y1:252,
  px(f,i){return 380*(i+.5)/f.n},
  nk(f,i,t){const a=this.px(f,f.bag[i]),b=this.px(f,i);const u=t*t*(3-2*t);return{x:clamp(a+(b-a)*u+f.kiv[i]*Math.sin(Math.PI*t),14,366),y:this.Y1+(this.Y0-this.Y1)*t}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.kotu=-1;S.sira=[];S.iz=[];S.yan=0;S.hy=null;S.gel=S.t;
    A.btn("↩ Geri al",()=>{if(S.hy||S.locked||(S.an&&!S.an.bitti))return;S.an=null;S.kotu=-1;S.msg=null;if(S.iz.length){S.sira=S.iz.pop();ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.hy)return;const g1=HT1();if(!S.sira.length){soyle(S,g1?"Halatının üstü açık olan tekne önce gider. Ona dokun.":"Önce teknelere kalkış sırasıyla dokun.");return}if(S.sira.length<f.n){soyle(S,g1?(f.n-S.sira.length>1?"Daha sıraya girmeyen tekneler var.":"Daha sıraya girmeyen tekne var."):"Sıra almayan tekne var. Ona da dokun.");return}
      let h=-1,ust=-1;const git=new Set();for(let k=0;k<f.n&&h<0;k++){const i=S.sira[k];f.kes.forEach(q=>{const j=q.a===i?q.b:q.b===i?q.a:-1;if(j>=0&&!git.has(j)&&f.kat[j]<f.kat[i]&&(ust<0||f.kat[j]<f.kat[ust])){h=k;ust=j}});git.add(i)}
      S.kotu=-1;S.an={t0:S.t,h,ust,top:(h<0?f.n:h)*34+(h<0?26:44),bitti:false}},"")},
  // iki yanlıştan sonra akıntı halatları yeniden dolar: deneye deneye sıra bulunmaz
  yeni(f,S){htYaz(f,f.yedek[S.yan/(HT1()?3:2)-1]);S.sira=[];S.iz=[];S.kotu=-1;S.an=null;S.gel=S.t;try{setMsg("","")}catch(e){}S.msg={m:"Akıntı halatları yeniden doladı! Baştan bak.",t:S.t+120}},
  down(p,S,A){const f=S.f;if(S.hy||S.locked||(S.an&&!S.an.bitti))return;let en=-1,m=1e9;
    if(p.y<this.Y0+8){en=clamp(Math.floor(p.x/380*f.n),0,f.n-1);m=0}
    else for(let i=0;i<f.n;i++)for(let t=0;t<=40;t++){const q=this.nk(f,i,t/40),d=Math.hypot(p.x-q.x,p.y-q.y);if(d<m-.5||(Math.abs(d-m)<4&&en>=0&&f.kat[i]<f.kat[en])){m=Math.min(m,d);en=i}}
    if(m>24){soyle(S,"Tekneye ya da halatına dokun.");return}
    S.iz.push(S.sira.slice());S.an=null;S.kotu=-1;S.msg=null;const k=S.sira.indexOf(en);if(k>=0)S.sira.splice(k,HT1()?99:1);else S.sira.push(en);ses("pop");mesajSil();
    if(HT1()&&k<0){let ust=-1;f.kes.forEach(q=>{const j=q.a===en?q.b:q.b===en?q.a:-1;if(j>=0&&!S.sira.includes(j)&&f.kat[j]<f.kat[en]&&(ust<0||f.kat[j]<f.kat[ust]))ust=j});
      if(ust>=0){S.yan++;const par=S.yan%3!==1,ad=HT_R[f.renk[en]][0],m=par?htBuy(ad)+" halatın üstünde hangi halat var?":htBuy(ad)+" tekne "+(S.sira.length>1?"şimdi":"önce")+" gidebilir mi? Halatının üstüne bak.";S.hy={i:en,ust,par,t:S.t,kl:0};htYaz(f,{hint:m});soyle(S,m);A.fail()}}},
  halat(x,f,i,col,ac,cek,t0,t1){const N=44,P=[];for(let k=0;k<=N;k++){const t=t0+(t1-t0)*k/N,q=this.nk(f,i,t);q.x+=Math.sin(t*9+ac)*(cek?.4:1.5)*Math.sin(Math.PI*t);P.push(q)}const yol=dy=>{x.beginPath();P.forEach((q,k)=>k?x.lineTo(q.x,q.y+dy):x.moveTo(q.x,q.y+dy))};
    x.save();x.lineCap="butt";x.lineJoin="round";yol(4);x.strokeStyle="rgba(5,45,80,.3)";x.lineWidth=16;x.stroke();yol(0);x.strokeStyle="#2b2440";x.lineWidth=16;x.stroke();yol(0);x.strokeStyle=col[2];x.lineWidth=12;x.stroke();yol(0);x.strokeStyle=col[3];x.lineWidth=12;x.setLineDash([5,5]);x.stroke();x.setLineDash([]);x.restore()},
  kes_(f,q){return this.nk(f,q.a,q.t)},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.25:1,n=f.n,bw=380/n,g1=HT1();
    if(S.hy){if(kilitli())S.hy.kl=1;else if(S.hy.kl||S.t-S.hy.t>200){const p=S.sira.indexOf(S.hy.i);if(p>=0)S.sira.splice(p,1);S.hy=null;S.msg=null;S.iz.pop();if(S.yan%3===0&&S.yan<7&&f.yedek&&f.yedek[S.yan/3-1])this.yeni(f,S)}}
    if(S.an&&S.an.bitti&&!ok&&S.t-S.an.t0>S.an.top+110){S.kotu=S.sira[S.an.h];S.an=null}
    if(S.kotu>=0||(S.an&&S.an.bitti&&!ok)){if(S.kotu>=0&&!S.kt)S.kt=S.t;if(kilitli())S.kl=1;else if(S.kl||(S.kt&&S.t-S.kt>90)){S.kl=0;S.kt=0;S.kotu=-1;S.an=null;if(S.yan%2===0&&S.yan<5&&f.yedek&&f.yedek[S.yan/2-1])this.yeni(f,S)}} // kilit açılınca işaret silinir
    const an=S.an,es=an?S.t-an.t0:0; // yanlıştan sonra tekneler yerine döner
    if(an&&!an.bitti&&es>=an.top){an.bitti=true;if(an.h<0)bitir(S,A);else{S.yan++;const i=S.sira[an.h];htYaz(f,{hint:htIp(f,"t",i,an.ust)});soyle(S,HT_R[f.renk[i]][0].replace(/^./,c=>c.toLocaleUpperCase("tr"))+" halat ile "+HT_R[f.renk[an.ust]][0]+" halatın kesiştiği yere bak: hangisi üstte?");A.fail()}}
    // tahta iskele: sahnenin tam genişliğinde; babalar ve sıra levhaları
    x.save();x.fillStyle="rgba(6,50,90,.3)";x.fillRect(0,this.Y1+4,W,12);const g=x.createLinearGradient(0,this.Y1-4,0,318);g.addColorStop(0,"#c98f55");g.addColorStop(1,"#a56d36");x.fillStyle=g;x.fillRect(0,this.Y1-3,W,74);x.strokeStyle="rgba(90,50,15,.45)";x.lineWidth=1.4;x.beginPath();for(let X=19;X<W;X+=38){x.moveTo(X,this.Y1-3);x.lineTo(X,318)}x.stroke();x.fillStyle="#e2b07a";x.fillRect(0,this.Y1-3,W,3);x.restore();
    const kay=1-yum((S.t-S.gel)/50),git=i=>{if(ok)return 1;if(!an)return 0;const k=S.sira.indexOf(i);if(an.h>=0&&k>=an.h)return 0;return clamp((es-k*34)/40,0,1)},cek=an&&an.h>=0?S.sira[an.h]:-1,cekU=cek>=0?clamp((es-an.h*34)/16,0,1):0;
    // halatlar: alttaki önce çizilir, üstteki onu örter
    const sr=[...Array(n).keys()].sort((p,q)=>f.kat[q]-f.kat[p]);x.save();x.translate(0,-kay*0);
    sr.forEach(i=>{const u=git(i);if(u<1){x.save();if(g1&&!u&&S.sira.includes(i)&&!(S.hy&&S.hy.i===i))x.globalAlpha=.25;this.halat(x,f,i,HT_R[f.renk[i]],S.t/16*a+i*2,i===cek&&cekU>0,Math.min(.98,u*1.5),1);x.restore()}});
    if(S.hy&&S.hy.par){const q=f.kes.find(c=>(c.a===S.hy.i&&c.b===S.hy.ust)||(c.b===S.hy.i&&c.a===S.hy.ust)),c=this.kes_(f,q),p=.5+.5*Math.sin(S.t/7);x.save();x.fillStyle="rgba(255,246,170,"+(.3+.3*p)+")";x.strokeStyle="#ffd21f";x.shadowColor="#fff3a0";x.shadowBlur=16;x.lineWidth=4.5;x.beginPath();x.arc(c.x,c.y,20+p*2,0,PI2);x.fill();x.stroke();x.restore()}
    if(cek>=0&&cekU>=1){const j=an.ust,q=f.kes.find(c=>(c.a===cek&&c.b===j)||(c.b===cek&&c.a===j)),c=this.kes_(f,q);x.save();x.strokeStyle="rgba(255,122,26,"+(.78+.22*Math.sin(S.t/6))+")";x.lineWidth=4;x.beginPath();x.arc(c.x,c.y,19,0,PI2);x.stroke();x.restore()}
    x.restore();
    // babalar
    for(let b=0;b<n;b++){const X=this.px(f,b),Y=this.Y1;x.save();x.fillStyle="rgba(0,0,0,.3)";x.beginPath();x.arc(X+1.5,Y+3,11,0,PI2);x.fill();const q=x.createRadialGradient(X-4,Y-4,1,X,Y,11);q.addColorStop(0,"#f1f3f5");q.addColorStop(.6,"#868e96");q.addColorStop(1,"#343a40");x.fillStyle=q;x.beginPath();x.arc(X,Y,10.5,0,PI2);x.fill();x.restore()}
    // sis: kesişmeyi örter; Tamam'da takılan kesişmenin sisi dağılır
    f.kes.forEach((q,k)=>{if(!q.sis)return;const c=this.kes_(f,q),ac=ok||git(q.a)>.1||git(q.b)>.1||(cek>=0&&cekU>.5&&(q.a===cek&&q.b===an.ust||q.b===cek&&q.a===an.ust));if(!ac)spr(x,"hr_cloud",c.x+Math.sin(S.t/24+k)*2.5*a,c.y+Math.sin(S.t/19+k)*1.5*a,56)});
    // tekneler
    for(let i=0;i<n;i++){const u=git(i),X=this.px(f,i),R=HT_R[f.renk[i]],k=S.sira.indexOf(i),kotu=S.kotu===i||(S.hy&&S.hy.i===i)||(i===cek&&cekU>0);let Y=62+Math.sin(S.t/20+i*1.3)*3*a+kay*50-u*u*150,rot=Math.sin(S.t/27+i*2)*.07*a;if(i===cek)Y+=-3*cekU+Math.sin(S.t/2.5)*1.6*cekU;if(Y<-60)continue;
      if(kotu){x.save();x.strokeStyle="rgba(255,122,26,"+(.78+.22*Math.sin(S.t/7))+")";x.lineWidth=4;x.beginPath();x.arc(X,Y+1,26.5,0,PI2);x.stroke();x.restore()}
      tekneUst(x,X,Y,rot,52,{dis:[R[2],R[3]],ic:R[4],iz:u>0?1:0});
      if(k>=0){x.save();x.fillStyle="#fff";x.strokeStyle="#22314d";x.lineWidth=2;x.beginPath();x.roundRect(X-15,Y-2,30,21,7);x.fill();x.stroke();x.restore();yaz(x,(f.ilk+k)+".",X,Y+9.5,14,"#22314d","900")}}
    // sıra levhaları: kaldığı yerden süren sıra sayıları
    const lw=Math.min(56,(W-12)/n-6),lx=(W-n*lw-(n-1)*6)/2;for(let k=0;k<n;k++){const b={x:lx+k*(lw+6),y:272,w:lw,h:38},i=S.sira[k];x.save();x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,8);x.fill();x.fillStyle=i!=null?HT_R[f.renk[i]][3]:"#fff7e6";x.strokeStyle=i!=null?HT_R[f.renk[i]][2]:"#8a5a2b";x.lineWidth=2.6;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,8);x.fill();x.stroke();x.restore();yaz(x,(f.ilk+k)+".",b.x+b.w/2,b.y+20,18,"#22314d","900")}
    // ipucu kartları (sisli kesişmeler için)
    if(f.kart.length&&!ok){const ws=f.kart.map(t=>yazW(x,t,13.5,"900")+18),tw=ws.reduce((p,q)=>p+q,0)+(ws.length-1)*8;let X=(W-tw)/2;f.kart.forEach((t,k)=>{x.save();x.fillStyle="#fffbe6";x.strokeStyle="#d9a400";x.lineWidth=2;x.beginPath();x.roundRect(X,3,ws[k],25,8);x.fill();x.stroke();x.restore();yaz(x,t,X+ws[k]/2,16.5,13.5,"#4a3500","900");X+=ws[k]+8})}
    // kutlama: tekneler açık denizde kalkış sırasıyla dizilir
    if(ok)f.coz.forEach((i,k)=>{const R=HT_R[f.renk[i]],u=yum((z-k*4)/36),X=380*(k+.5)/n,Y=300-u*(140+(k%2)*22)+Math.sin(S.t/18+k)*3*a;x.save();x.globalAlpha=clamp(u*2,0,1);x.beginPath();x.rect(0,0,380,this.Y1-6);x.clip();tekneUst(x,X,Y,Math.sin(S.t/25+k)*.06*a,46,{dis:[R[2],R[3]],ic:R[4],iz:1});x.restore()});
    if(ok)hap(x,(f.ilk+n-1)+". tekne de denizde",W/2,64,18,"#1f7a55","#fff");
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:54,soz:sozSec(S,ok,"Bütün tekneler denize açıldı!",an&&!an.bitti?"Tekneler sırayla kalkıyor…":S.kotu>=0?"Turuncu halkalı teknenin halatına bak.":g1?(S.sira.length===f.n?"Hepsi sırada. Hazırsan Tamam'a bas.":S.sira.length?"Şimdi hangi halatın üstü açıldı?":"Halatının üstü açık olan tekne önce gider. Ona dokun."):S.sira.length===f.n?"Yanlış sıradaki tekneye dokun, sırası silinir.":S.sira.length?"Sırada hangi tekne kalkabilir?":f.kart.length?"Sisin altını ipucu kartı söylüyor.":"Halatı hiç altta kalmayan tekne hangisi?"),mood:ok?"wow":"happy",hop:z})}};
// kesişmeler: iki halat arasındaki yer değiştirme (en çok bir kez)
function htKes(f){const L=[];for(let i=0;i<f.n;i++)for(let j=i+1;j<f.n;j++){let e=null,c=0,t0=0;for(let k=0;k<=80;k++){const t=k/80,d=HT.nk(f,i,t).x-HT.nk(f,j,t).x;if(e!=null&&d*e<0){c++;t0=t-.5/80}if(d)e=d}if(c>1)return null;if(c)L.push({a:i,b:j,t:t0})}return L}
// sıraya uyan bütün dizilişler (sisli kesişme bilinmez, kart bilgisi kullanılır)
function htSay(f,bil){const n=f.n,G=f.kes.filter(q=>!q.sis).map(q=>f.kat[q.a]<f.kat[q.b]?[q.a,q.b]:[q.b,q.a]);let c=0;const yer=Array(n).fill(-1),don=k=>{if(c>1)return;if(k===n){if(bil.every(b=>b.t==="once"?yer[b.u]<yer[b.v]:yer[b.u]===b.k))c++;return}for(let i=0;i<n;i++){if(yer[i]>=0||G.some(g=>g[1]===i&&yer[g[0]]<0))continue;yer[i]=k;don(k+1);yer[i]=-1}};don(0);return c}
const htBuy=t=>t.replace(/^./,c=>c.toLocaleUpperCase("tr"));
// rastgele tam sıra: kesişen halatlar zinciri (her tekne bir sonrakiyle kesişir, böylece sıra tektir)
function htZincir(r,n,K){const Kd=[...Array(n)].map(()=>[]);K.forEach(q=>{Kd[q.a].push(q.b);Kd[q.b].push(q.a)});const s=[],g=new Set(),don=i=>{s.push(i);g.add(i);if(s.length===n)return true;for(const j of karis(r,Kd[i]))if(!g.has(j)&&don(j))return true;s.pop();g.delete(i);return false};for(const i of karis(r,[...Array(n).keys()]))if(don(i))return s;return null}
// ipucu o turun kesişmelerinden kurulur, cevabı söylemez
function htIp(f,tip,i0,j0){const ad=i=>HT_R[f.renk[i]][0],n=f.n,s=f.coz,ac=f.kes.filter(q=>!q.sis),alt=i=>ac.filter(q=>(q.a===i&&f.kat[q.b]<f.kat[i])||(q.b===i&&f.kat[q.a]<f.kat[i])).length;
  if(tip==="t"){const q=f.kes.find(q=>(q.a===i0&&q.b===j0)||(q.a===j0&&q.b===i0));return q.sis?"Sisin altında "+ad(i0)+" ile "+ad(j0)+" halat kesişiyor. Karta göre hangisi üstte?":htBuy(ad(i0))+" ile "+ad(j0)+" halatın kesiştiği yere bak: hangisi üstte?"}
  if(tip==="g"){const q=ac.find(q=>q.a===s[0]||q.b===s[0])||ac[0];return htBuy(ad(q.a))+" ile "+ad(q.b)+" halatın kesiştiği yere bak: hangisi üstte?"}
  if(tip==="a"){const i=s.slice(1).sort((p,q)=>alt(q)-alt(p))[0];return htBuy(ad(i))+" halat kaç yerde altta kalıyor? Üstündekiler ondan önce kalkar."}
  if(tip==="e"){const i=s.slice(1).sort((p,q)=>alt(q)-alt(p))[0];return htBuy(ad(i))+" halatın üstünden hangi renkler geçiyor? Onlar gitmeden kalkamaz."}
  if(tip==="s"){const q=f.kes.find(q=>q.sis);return "Sisin altında "+ad(q.a)+" ile "+ad(q.b)+" halat kesişiyor. Karta göre hangisi üstte?"}
  return "İlk giden tekneyi buldun mu? O gidince üstü açılan halatı ara."}
function htTur(r,n,sis,ilk,enaz,enk,o){for(let d=0;d<90000;d++){const f={n,bag:karis(r,[...Array(n).keys()]),kiv:[...Array(n)].map(()=>ri(r,-34,34)),kat:[]},K=htKes(f);if(!K||K.length<enaz||K.length>enk)continue;f.kes=K;
    const Q=K.map(q=>HT.nk(f,q.a,q.t)),ara=(i,m)=>Q.every((q,j)=>j===i||Math.hypot(Q[i].x-q.x,Q[i].y-q.y)>=m);if(Q.some((p,i)=>p.y<124||p.y>226||!ara(i,31)))continue;
    const s=htZincir(r,n,K);if(!s)continue;s.forEach((v,k)=>f.kat[v]=k);const ard=k=>K.findIndex(q=>(q.a===s[k]&&q.b===s[k+1])||(q.b===s[k]&&q.a===s[k+1]));
    if(s.every((v,k)=>!k||v>s[k-1])||s.every((v,k)=>!k||v<s[k-1])||s.every((v,k)=>!k||f.bag[v]>f.bag[s[k-1]])||s.every((v,k)=>!k||f.bag[v]<f.bag[s[k-1]]))continue; // soldan sağa ya da sağdan sola dokunmak yetmesin
    const uyg=karis(r,[...Array(n-1).keys()]).filter(k=>ara(ard(k),42)).slice(0,sis);if(uyg.length<sis)continue;
    f.renk=karis(r,[0,1,2,3,4,5]).slice(0,n);f.kart=[];const bil=[];uyg.forEach((k,z)=>{K[ard(k)].sis=1;const sir=z%2===(sis>1?0:ilk%2);
      if(sir&&k+1<n-1){bil.push({t:"sira",u:s[k+1],k:k+1});f.kart.push(htBuy(HT_R[f.renk[s[k+1]]][0])+" "+(ilk+k+1)+". kalkar")}else{bil.push({t:"once",u:s[k],v:s[k+1]});f.kart.push(htBuy(HT_R[f.renk[s[k]]][0])+", "+HT_R[f.renk[s[k+1]]][1]+" önce")}});
    if(htIzle(f)||htSay(f,bil)!==1||(sis&&htSay(f,[])<2))continue;
    f.ilk=ilk;f.coz=s;f.bil=bil;f.a="halat-"+n+"-"+ilk+"-"+s.join("")+"-"+f.bag.join("");f.ansTxt=s.map(i=>HT_R[f.renk[i]][0]).join(" → ");f.celebMs=3000;Object.assign(f,o);f.hint=htIp(f,o.hint);return f}throw new Error("halat yok "+n+"/"+sis)}
const htDenet=(f,i,F)=>htSay(f,f.bil)!==1?"tek sıra değil":i&&i<4&&f.ilk!==F[i-1].ilk+F[i-1].n?"sıra sayısı kopuk":f.ilk+f.n-1>20?"20 üstü sıra":i&&i<4&&(f.n<F[i-1].n||f.kes.length<F[i-1].kes.length)?"kolaylaşıyor":null;
function htGun(P,S_){return function(r){let ilk=1,on=0;const F=P.map((p,i)=>{const f=htTur(r,p[0],p[1],ilk,Math.max(p[2],on),p[3],S_[i]);let ock=f.coz.join();f.yedek=[0,1].map(()=>{let y;do y=htTur(r,p[0],p[1],ilk,Math.max(p[2],on),p[3],S_[i]);while(y.coz.join()===ock);ock=y.coz.join();return{bag:y.bag,kiv:y.kiv,kat:y.kat,kes:y.kes,renk:y.renk,kart:y.kart,bil:y.bil,coz:y.coz,hint:y.hint,ansTxt:y.ansTxt}});ilk+=p[0];on=f.kes.length;return f});return F.concat([Object.assign(kopya(F[0]),{q:"Teknelere kalkış sırasıyla dokun."})])}}
OYUN.halat1={sinif:1,spec:F=>Object.assign({},HT),denet:htDenet,uret:htGun([[4,0,3,4],[4,0,3,5],[4,0,4,5],[4,0,4,6]],[
  {t:"Üstte ve altta",q:"Halatlar üst üste binmiş! Tekneler hangi sırayla yola çıkar?",hint:"g"},{t:"Sıra sayıları",q:"Yeni tekneler geldi. Üstteki halattan başla, teknelere sırayla dokun.",hint:"a"},
  {t:"Sıra sayıları",q:"Dört tekne daha geldi. Yine üstteki halattan başla, sırayla dokun.",hint:"d"},{t:"Sıra sayıları",q:"Son dört teknenin halatları iyice karışmış. Üstteki halattan başla, sırayla dokun.",hint:"e"}])};
OYUN.halat2={sinif:2,spec:F=>Object.assign({},HT),denet:htDenet,uret:htGun([[4,0,3,4],[4,0,4,6],[4,1,3,6],[5,1,4,7]],[
  {t:"Üstte ve altta",q:"Halatlar dolanmış! Üstteki halatın teknesi önce kalkar. Teknelere sırayla dokun.",hint:"g"},{t:"Sıra sayıları",q:"Yeni tekneler geldi. Üstteki halattan başla, teknelere sırayla dokun.",hint:"a"},
  {t:"İpucuyla sıralama",q:"Sis bastı! Sisin altındaki halatı ipucu kartından bul, tekneleri sırala.",hint:"s"},{t:"İpucuyla sıralama",q:"Son beş tekne kaldı. Hem kesişmelere hem karta bak, sırayı bul.",hint:"d"}])};
OYUN.halat3={sinif:3,spec:F=>Object.assign({},HT),denet:htDenet,uret:htGun([[4,0,4,6],[4,1,4,6],[5,1,4,7],[5,2,5,8]],[
  {t:"Üstte ve altta",q:"Halatlar dolanmış! Üstteki halatın teknesi önce kalkar. Sırayı bul.",hint:"g"},{t:"İpucuyla sıralama",q:"Sis bastı! Sisin altında hangi halat üstte, ipucu kartından bul. Teknelere sırayla dokun.",hint:"s"},
  {t:"İpucuyla sıralama",q:"Beş tekne daha geldi. Kesişmeleri ve kartı birlikte kullan, sırala.",hint:"a"},{t:"İpucuyla sıralama",q:"Şimdi iki kesişme sisli. İki ipucunu da kullan, kalkış sırasını bul.",hint:"d"}])};
OYUN.halat4={sinif:4,spec:F=>Object.assign({},HT),denet:htDenet,uret:htGun([[4,1,4,6],[5,1,5,8],[5,2,5,8],[6,2,5,9]],[
  {t:"İpucuyla sıralama",q:"Üstteki halatın teknesi önce kalkar. Sisli kesişmeyi ipucu kartından çöz, sırala.",hint:"s"},{t:"İpucuyla sıralama",q:"Beş yeni tekne geldi. Halatlara ve ipucu kartına bak, teknelere sırayla dokun.",hint:"a"},
  {t:"İpucuyla sıralama",q:"Sis yayıldı: iki kesişme gizli. İki ipucunu birleştir, sırayı bul.",hint:"g"},{t:"İpucuyla sıralama",q:"Son altı tekne! Kesişmelerle ipuçlarını birleştir, sırayı bul.",hint:"d"}])};
[1,2,3,4].forEach(g=>{GOREV["halat"+g]="Dolanan halatları çöz, tekneleri sırayla denize çıkar"});
// ---- örnek (öğretmenler, 30.12): iki tekne, mavi halat üstte
_ornekli(HT,430,f=>[{n:2,bag:[1,0],kiv:[0,0],kat:[0,1],renk:[3,1],kes:[{a:0,b:1,t:.5}],kart:[],ilk:1,coz:[0,1]},{an:null,kotu:-1,sira:[],iz:[],yan:0,gel:-60}],(e,s)=>{s.sira=e<130?[]:e<240?[0]:[0,1];if(e>290&&!s.an)s.an={t0:290,h:-1,ust:-1,top:1e9,bitti:false};return e<130?"Kesişen yere bak: mavi üstte.":e<240?"Önce mavi tekneye dokun.":e<290?"Sonra sarı tekneye dokun.":"Üstteki önce kalkar!"});
[1,2,3,4].forEach(g=>_ornekTur(OYUN["halat"+g]));
/*halat]*/

/*[omer*/
// =====================================================================================
// 5) OKTİ'NİN MERDİVENİ (omer1 1. sınıf 4 Ocak; omer2 2/5; omer3 3/5; omer4 4/5). Konu aynı: konum, yön, kat farkı.
//    Denetim: sahne durağan, turlar bağsız, parça koymadan Tamam yanlış sayılıyordu.
//    - tek yol dört tura uzar: Okti bir önceki turun son sütunundan sürdürür, sütun numaraları devam eder, kamera kayar
//    - ilk üç turda birer inci toplanır; üç inci 4. turdaki sandığın kilidini açar
//    - Tamam'da Okti sütun sütun yürür; takılınca nedenini söyler ve başa döner
// =====================================================================================
// sütun yığını: "k" düz kaya, "L" soldan çıkılan basamak, "R" sağa inilen basamak
function omYol(st){const n=st.length,h=st.map(s=>s.length),top=st.map(s=>s[s.length-1]);for(let i=0;i<n-1;i++){const a=h[i],b=h[i+1];if(!b)return{i,why:"cukur"};if(a===b)continue;if(Math.abs(a-b)>1)return{i,why:b>a?"yuksek":"alcak"};if(b>a&&top[i+1]!=="L")return{i,why:"cik"};if(a>b&&top[i]!=="R")return{i,why:"in"}}return null}
const omUst=(st,c)=>st[c][st[c].length-1];
const OMB=n=>n<=6?54:n===7?50:46;
function omKaya(x,t,X,Y,b,sic,al){x.save();if(al!=null)x.globalAlpha*=al;const g=x.createLinearGradient(X,Y,X,Y+b);if(sic){g.addColorStop(0,"#f0bf85");g.addColorStop(1,"#c58446")}else{g.addColorStop(0,"#a9b9cc");g.addColorStop(1,"#71849c")}
  x.fillStyle=g;x.strokeStyle=sic?"#7a4a1c":"#3c4c63";x.lineWidth=2;x.lineJoin="round";x.beginPath();if(t==="k")x.roundRect(X+1,Y+1,b-2,b-2,6);else{const s=(b-2)/3,p=[[0,3],[0,2],[1,2],[1,1],[2,1],[2,0],[3,0],[3,3]];p.forEach(([u,v],i)=>{const px=X+1+(t==="L"?u:3-u)*s,py=Y+1+v*s;i?x.lineTo(px,py):x.moveTo(px,py)});x.closePath()}x.fill();x.stroke();
  x.fillStyle=sic?"rgba(122,74,28,.35)":"rgba(40,56,80,.28)";[[.3,.78,2.6],[.62,.86,2],[.72,.7,1.7]].forEach(q=>{x.beginPath();x.arc(X+(t==="R"?1-q[0]:q[0])*b,Y+q[1]*b,q[2],0,PI2);x.fill()});x.restore()}
function omInci(x,cx,cy,r){x.save();const g=x.createRadialGradient(cx-r*.35,cy-r*.35,.5,cx,cy,r);g.addColorStop(0,"#fff");g.addColorStop(.6,"#fbe3f0");g.addColorStop(1,"#d9a9c8");x.fillStyle=g;x.strokeStyle="#a8688f";x.lineWidth=1.2;x.beginPath();x.arc(cx,cy,r,0,PI2);x.fill();x.stroke();x.restore()}
function omSandik(x,cx,gy,w,ac,inci){const h=w*.44,k=w*.36;x.save();x.lineJoin="round";x.strokeStyle="#4a2a0c";x.lineWidth=2;
  if(ac>0){const g=x.createRadialGradient(cx,gy-h,2,cx,gy-h,w*1.1);g.addColorStop(0,"rgba(255,232,120,"+.85*ac+")");g.addColorStop(1,"rgba(255,232,120,0)");x.fillStyle=g;x.beginPath();x.arc(cx,gy-h,w*1.1,0,PI2);x.fill()} /* ışık yuvarlak: düz çizgiyle kesilmez */
  x.save();x.translate(cx-w/2,gy-h);x.rotate(-ac*.95);x.fillStyle="#a8662c";x.beginPath();x.moveTo(0,0);x.lineTo(0,-k*.4);x.quadraticCurveTo(w*.05,-k,w*.25,-k);x.lineTo(w*.75,-k);x.quadraticCurveTo(w*.95,-k,w,-k*.4);x.lineTo(w,0);x.closePath();x.fill();x.stroke();x.fillStyle="#f2c230";x.fillRect(w*.12,-k*.93,w*.09,k*.93);x.fillRect(w*.79,-k*.93,w*.09,k*.93);x.restore();
  if(ac>.3){x.fillStyle="#ffd43b";for(let i=0;i<6;i++){x.beginPath();x.arc(cx-w*.36+i*w*.145,gy-h-(i%2)*3,w*.1,0,PI2);x.fill();x.stroke()}}
  x.fillStyle="#8f5320";x.beginPath();x.roundRect(cx-w/2,gy-h,w,h,3);x.fill();x.stroke();x.fillStyle="#f2c230";x.fillRect(cx-w*.38,gy-h+1,w*.09,h-2);x.fillRect(cx+w*.29,gy-h+1,w*.09,h-2);
  for(let i=0;i<3;i++){const X=cx+(i-1)*w*.18,Y=gy-h*.55;x.fillStyle="#3a1f08";x.beginPath();x.arc(X,Y,w*.085,0,PI2);x.fill();if(i<inci)omInci(x,X,Y,w*.08)}x.restore()}
const omYaz=(f,o)=>{Object.assign(f,o);try{const g=game.facts[game.i];if(g&&g!==f&&g.a===f.a)Object.assign(g,o)}catch(e){}};
const OM={W:380,H:372,GY:252,
  bg(x,W,H,t){ynBg(x,W,H,t)},
  gx(f){return(380-f.n*OMB(f.n))/2},
  yig(f,S){const st=f.taban.map(s=>s.slice());S.koy.forEach(k=>st[k.c].push(f.par[k.i]));return st},
  tep(f,i){const n=f.par.length,w=66,g=(380-n*w-(n-1)*10)/2;return{x:g+i*(w+10),y:279,w,h:50}},
  olur(f,S,c){const st=this.yig(f,S);return c>0&&c<f.n-1&&st[c].length<(f.kat||5)&&(omUst(st,c)==null||omUst(st,c)==="k")},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.koy=[];S.sel=-1;S.yan=0;S.gel=S.t;
    A.btn("↩ Geri al",()=>{if(S.locked||(S.an&&!S.an.bitti))return;S.an=null;S.sel=-1;S.msg=null;if(S.koy.length){S.koy.pop();ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(!S.koy.length){soyle(S,"Önce bir kaya parçası koy.");return}if(!f.fazla&&S.koy.length<f.par.length){soyle(S,"Kumda parça kaldı. Onu da yola koy.");return}
      const st=this.yig(f,S),w=omYol(st);S.sel=-1;S.an={t0:S.t,st,w,son:w?w.i:f.n-1,bitti:false};S.an.top=S.an.son*24+(w?30:16)},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.an&&!S.an.bitti))return;S.an=null;
    for(let i=0;i<f.par.length;i++)if(hit(p,this.tep(f,i),4)){if(S.koy.some(k=>k.i===i))return;S.sel=S.sel===i?-1:i;S.msg=null;ses("pop");mesajSil();return}
    const b=OMB(f.n),c=Math.floor((p.x-this.gx(f))/b);if(c<0||c>=f.n||p.y>this.GY+22||p.y<30)return;
    if(S.sel<0){for(let k=S.koy.length-1;k>=0;k--)if(S.koy[k].c===c){S.koy.splice(k,1);S.msg=null;ses("pop");return}soyle(S,"Önce kumdaki bir parçaya dokun.");return}
    if(c===0){soyle(S,"Orada ben duruyorum. Başka sütun seç.");return}if(c===f.n-1){soyle(S,"Orası yolun sonu. Başka sütun seç.");return}
    if(!this.olur(f,S,c)){const u=omUst(this.yig(f,S),c);soyle(S,u==null||u==="k"?"Bu sütun yeterince yüksek. Başka sütun seç.":"Basamağın üstüne parça konmaz.");return}
    S.koy.push({i:S.sel,c,t:S.t});S.sel=-1;S.msg=null;ses("pop");mesajSil()},
  // Okti'nin sütun üstündeki yeri
  yer(st,c,b,gx){const u=omUst(st,c);return{x:gx+(c+.5)*b,y:this.GY-(st[c].length-(u&&u!=="k"?.34:0))*b}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.25:1,b=OMB(f.n),GY=this.GY,n=f.n;
    if(S.an&&S.an.bitti&&!ok&&S.t-S.an.t0>S.an.top+110){S.yan=1;S.an=null}const an=S.an,es=an?S.t-an.t0:0; // yanlıştan sonra Okti başa döner
    if(an&&!an.bitti&&es>=an.top){an.bitti=true;if(!an.w){omYaz(f,{ansTxt:f.son?"Okti sandığa ulaştı":"Okti inciye ulaştı"});bitir(S,A)}else{const y=an.w.why;omYaz(f,{hint:omIp(f,an.st),ansTxt:f.cozTxt});soyle(S,y==="cukur"?"Okti çukurun önünde durdu. Çukur kaç kat derin?":y==="yuksek"?"Okti'nin önü kaç kat yüksek? Oraya hangi parça gerekir?":y==="alcak"?"Okti'nin önü kaç kat alçak? Oraya hangi parça gerekir?":"Okti'nin durduğu yerde yol yukarı mı gidiyor, aşağı mı?");A.fail()}}
    kum(x,W,GY,H-GY);
    const np=f.once.length,kay=np?1-yum((S.t-S.gel)/60):0,gx=this.gx(f)+kay*(np-1)*b,st=an?an.st:this.yig(f,S);
    // yosunlar ve geçen balık: beklerken de canlı
    if(f.taban.every(q=>q.length<4)&&f.once.every(q=>q.length<4)){const u=(S.t*.5*a+f.tur*130+60)%470;S.bal=S.bal==null?1:clamp(S.bal+(an||ok?-.08:.04),0,1);if(S.bal>.02)spr(x,"hr_tropical_fish",u-45,43+Math.sin(S.t/24)*2*a,30,{flip:1,al:S.bal})} // yol üstünden, Okti yürürken görünmez
    [[14,46],[118,34],[236,40],[362,50]].forEach(([X,h],i)=>{x.save();x.beginPath();x.rect(0,0,W,GY);x.clip();x.strokeStyle=i%2?"rgba(38,140,92,.75)":"rgba(52,168,108,.75)";x.lineWidth=7;x.lineCap="round";for(let k=-1;k<2;k++){const s=Math.sin(S.t/22+i*1.7+k)*9*a;x.beginPath();x.moveTo(X+k*8,GY+3);x.quadraticCurveTo(X+k*8+s*.3,GY-h*.5,X+k*8+s,GY-h*(k?0.75:1));x.stroke()}x.restore()});
    // yolun geride kalan bölümü
    const sut=(s,X,no,geri,c)=>{if(X>W+4||X<-b-4)return;s.forEach((t,j)=>omKaya(x,t,X,GY-(j+1)*b,b,false,1));if(!s.length&&(c<0||!st[c].length)){x.save();x.fillStyle="rgba(20,50,80,.55)";x.beginPath();x.ellipse(X+b/2,GY-1,b*.42,5,0,0,PI2);x.fill();x.restore()}if(X+b/2>18&&X+b/2<W-18)yaz(x,no+".",X+b/2,GY+14,14,"#5a3d12","900")};
    for(let k=0;k<np-1;k++)sut(f.once[k],gx+(k-(np-1))*b,f.no-(np-1)+k,true,-1);
    f.taban.forEach((s,c)=>sut(s,gx+c*b,f.no+c,false,c));
    S.koy.forEach((k,q)=>{const al=f.taban[k.c].length+S.koy.slice(0,q).filter(m=>m.c===k.c).length,u=yum((S.t-k.t)/12);omKaya(x,f.par[k.i],gx+k.c*b,GY-(al+1)*b-(1-u)*26,b,true)});
    // seçili parça için konabilecek yerler
    if(S.sel>=0)for(let c=1;c<n-1;c++)if(this.olur(f,S,c)){const Y=GY-(st[c].length+1)*b;x.save();x.globalAlpha=.6+.3*Math.sin(S.t/9+c);x.strokeStyle="#fff";x.lineWidth=2.4;x.setLineDash([6,5]);x.beginPath();x.roundRect(gx+c*b+4,Y+4,b-8,b-8,6);x.stroke();x.restore()}
    // yolun sonu: istiridyedeki inci ya da üç inciyle açılan sandık
    const son=this.yer(st,n-1,b,gx),R={x:W/2-34,y:15};if(f.son){omSandik(x,son.x+2,son.y,40,ok?yum((z-26)/26):0,ok?3*yum(z/22):0)}
    else{if(!ok){const o=Math.sin(S.t/28)*2*a;x.save();x.fillStyle="#e7a6bf";x.strokeStyle="#8f4a68";x.lineWidth=1.8;x.beginPath();x.ellipse(son.x+4,son.y-5,16,6,0,0,PI2);x.fill();x.stroke();x.beginPath();x.moveTo(son.x-11,son.y-8);x.quadraticCurveTo(son.x+4,son.y-36-o,son.x+19,son.y-8);x.closePath();x.fillStyle="#f4c6d6";x.fill();x.stroke();x.restore();omInci(x,son.x+4,son.y-12,6.5)}}
    // inci yuvaları (yukarıda): toplanan inciler
    const al=f.son?(ok?0:3):f.tur+(ok&&z>28?1:0);x.save();x.fillStyle="rgba(10,50,90,.55)";x.beginPath();x.roundRect(W/2-52,2,104,27,13);x.fill();for(let i=0;i<3;i++){const X=R.x+i*34;x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=1.6;x.setLineDash([3,3]);x.beginPath();x.arc(X,R.y,9,0,PI2);x.stroke();x.setLineDash([]);if(i<al)omInci(x,X,R.y,8.5)}x.restore();
    if(ok&&!f.son&&z<=28){const u=yum(z/28);omInci(x,son.x+4+(R.x+f.tur*34-son.x-4)*u,son.y-12+(R.y-son.y+12)*u-Math.sin(u*Math.PI)*14,7.5)}
    if(ok&&f.son&&z<22)for(let i=0;i<3;i++){const u=yum(z/22);omInci(x,R.x+i*34+(son.x-R.x-i*34)*u,R.y+(son.y-16-R.y)*u,7)}
    // Okti
    let P=this.yer(st,0,b,gx),hop=0,mood="happy",ow=Math.min(44,b-6);if(an){const v=Math.min(es/24,an.son),i=Math.floor(v),u=yum(v-i),p=this.yer(st,i,b,gx),q=this.yer(st,Math.min(n-1,i+1),b,gx);P={x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u-Math.sin(u*Math.PI)*12};
      if(an.w&&es>an.son*24){const d=es-an.son*24;P.x+=d<30?Math.sin(d/30*Math.PI)*b*.34:0;mood=d>10?"sad":"happy"}
      if(!an.w&&f.son)P.x-=b*.72*yum((es-(n-2)*24)/24)}
    if(ok){mood="wow";hop=z}else if(!an)P.y+=Math.sin(S.t/17)*2.2*a-1.5;
    oktiCiz(x,P.x,P.y,ow,{mood,hop});
    // kumdaki parçalar
    f.par.forEach((t,i)=>{const B=this.tep(f,i),kn=S.koy.some(k=>k.i===i);x.save();x.fillStyle=kn?"rgba(120,85,30,.16)":"rgba(255,250,235,.85)";x.strokeStyle="rgba(120,85,30,.55)";x.lineWidth=1.6;if(kn)x.setLineDash([4,4]);x.beginPath();x.roundRect(B.x,B.y,B.w,B.h,11);x.fill();x.stroke();x.restore();if(!kn){const d=S.sel===i?Math.sin(S.t/8)*2:0;omKaya(x,t,B.x+B.w/2-20,B.y+5+d,40,true)}if(S.sel===i)halka(x,B)});
    kabarcikCiz(x,S);
    const hep=S.koy.length===f.par.length,soz=sozSec(S,ok,f.son?"Sandık açıldı, hazine senin!":"İnciyi aldım! Yol devam ediyor.",an&&!an.bitti?"Yürüyorum…":S.sel>=0?"Parçayı hangi sütuna koyacaksın?":S.yan?"Koyduğun parçaya dokun, geri gelsin.":hep?"Yola bir daha bak, sonra karar ver.":S.koy.length?"Kumdaki öbür parçaya dokun.":(+store.grade===1?"Okti düz yolda yürür, merdivenle çıkar ve iner.":"1 kat çıkmak ve inmek için basamak gerek."));
    const sw=Math.min(W-16,yazW(x,soz,14.5,"900")+30);if(!String(soz||"").trim())return;x.save();x.fillStyle="#fff";x.strokeStyle="#b9a8f5";x.lineWidth=1.8;x.beginPath();x.roundRect(W/2-sw/2,336,sw,29,13);x.fill();x.stroke();x.restore();yaz(x,soz,W/2,351,14.5,"#22314d","900")}};
// çözüm sayımı: parçaların bütün yerleşimleri (en çok "sinir" ayrı çözüm); az = en az kaç parçayla yol tamamlanıyor
function omSay(f,enaz,encok){let dur=false;const U=new Set();let az=99,top=0;const N=f.par.length,st=f.taban.map(s=>s.slice()),kul=Array(N).fill(false),gor=new Set();
  const don=k=>{if(dur)return;const key=st.map(s=>s.join("")).join("|");if(gor.has(key))return;gor.add(key);top++;if(k&&!omYol(st)){U.add(key);az=Math.min(az,k);if((enaz&&az<enaz)||(encok&&U.size>encok)){dur=true;return}}if(k===N)return;const dn=new Set();for(let i=0;i<N;i++){if(kul[i]||dn.has(f.par[i]))continue;dn.add(f.par[i]);kul[i]=true;for(let c=1;c<f.n-1;c++){const u=omUst(st,c);if((u!=null&&u!=="k")||st[c].length>=(f.kat||5))continue;st[c].push(f.par[i]);don(k+1);st[c].pop()}kul[i]=false}};don(0);return{say:U.size,az,top}}
// ipucu verilen yola göre kurulur: tur başında boş yola, yanlışta çocuğun kurduğu yola (ekranda ne varsa onu söyler)
function omIp(f,st){st=st||f.taban;const w=omYol(st),c=f.no+w.i,a=st[w.i].length,b=st[w.i+1].length;const T=f.taban,son=st[w.i+1].length!==T[w.i+1].length?w.i+1:st[w.i].length!==T[w.i].length?w.i:-1;
  if(son>=0&&!omYol([T[w.i],T[w.i+1]]))return(f.no+son)+". sütuna koyduğun parça yolu kesti. Onu geri al, yola yeniden bak.";
 
  const pr=(f.coz||[]).filter(q=>q[1]===w.i||q[1]===w.i+1),duz=pr.length>0&&pr.every(q=>q[0]==="k"); // bu iki sütunun çözümü düz kayaysa ipucu basamak aratmaz
  if(w.why==="cik"||w.why==="in"){const cz=k=>(f.coz||[]).filter(q=>q[1]===k).map(q=>q[0]),ko=k=>st[k].slice(T[k].length),fz=[w.i+1,w.i].find(k=>{const c=cz(k);return ko(k).some(t=>{const n=c.indexOf(t);if(n<0)return true;c.splice(n,1);return false})});if(fz!=null)return(f.no+fz)+(cz(fz).length&&ko(fz).length>cz(fz).length?". sütunda fazla parça var. Fazlasını geri al, yola yeniden bak.":". sütuna koyduğun parça yolu kesti. Onu geri al, yola yeniden bak.")} // yanlış ya da fazla parça varken yeni parça aratmaz
  return w.why==="cukur"?(c+1)+". sütunda hiç kaya yok. "+c+". sütunun kat sayısına bak, sonra parçayı seç.":w.why==="yuksek"||w.why==="alcak"?c+". sütun "+a+" kat, "+(c+1)+". sütun "+b+" kat. Okti bir adımda yalnız 1 kat "+(b>a?"çıkar.":"iner."):c+". sütun "+a+" kat, "+(c+1)+". sütun "+b+" kat. "+(duz?"Hangi parça ikisini aynı boya getirir?":"1 kat "+(b>a?"çıkmak":"inmek")+" için oraya ne gerekir?")}
function omTur(r,p,o,tur,once,no){const{n,mx,par:nr,fazla,tip}=p;const h0=once.length?once[once.length-1].length:0;
  for(let d=0;d<2500;d++){const h=[h0||ri(r,1,2)];for(let i=1;i<n;i++){const g=sec(r,i===1?[0,1,1]:i===n-1?[0]:[-1,0,1,1,-1]);h.push(clamp(h[i-1]+g,1,mx))}
    const nd=Array(n).fill("k");let k=true;for(let i=0;i<n-1&&k;i++){if(h[i+1]>h[i]){if(nd[i+1]!=="k")k=false;nd[i+1]="L"}else if(h[i+1]<h[i]){if(nd[i]!=="k"||i===0)k=false;nd[i]="R"}}if(!k||nd.filter(t=>t!=="k").length<(n<6||tip==="k"?1:n<8?2:3))continue;
    const tam=h.map((v,i)=>[...Array(v)].map((_,j)=>j===v-1?nd[i]:"k"));if(once.length)tam[0]=once[once.length-1].slice();
    const tb=tam.map(s=>s.slice()),cik=[];for(let q=0;q<nr;q++){const c=ri(r,1,n-2);if(tb[c].length)cik.push({t:tb[c].pop(),c})}if(cik.length<nr)continue;
    if(tip&&cik[0].t!==tip)continue;if(nr>1&&(cik.every(q=>q.t==="k")||new Set(cik.map(q=>q.c)).size<2))continue;
    if(o.yasak!=null&&nr===1&&cik[0].c===o.yasak)continue;if(!omYol(tb))continue;let yr=0;for(let c=1;c<n-1;c++){const u=omUst(tb,c);if(u==null||u==="k")yr++}if(yr<(nr===1?5:n<6?2:3))continue; // parçanın konabileceği tek yer kalmasın; tek parçalı turda en az 5 yer (sırayla deneme tutmasın)
    let P=cik.map(q=>q.t);if(fazla)P.push(sec(r,["k","L","R"]));P=karis(r,P);const f={n,taban:tb,par:P,fazla:!!fazla,once,no,tur,son:tur===3};if(mx>3)f.kat=4; /* 4 katlı yolda sütun en çok 4 kat: parça inci kutusunun altına girmez */const Y=omSay(f,nr,1);if(Y.az!==nr||Y.say>1)continue;
    f.tam=tam;f.coz=cik.slice().reverse().map(q=>[q.t,q.c]);f.ilkc=cik[0].c;f.a="omer-"+tb.map(s=>s.join("")||"_").join("|")+"-"+P.join("");f.cozTxt=f.coz.map(q=>({k:"düz kaya",L:"çıkış basamağı",R:"iniş basamağı"})[q[0]]+" "+(no+q[1])+". sütuna").join(", ");f.ansTxt=f.son?"Okti sandığa ulaştı":"Okti inciye ulaştı";f.celebMs=3000;f.t=o.t;f.q=o.q.replace("{no}",no);f.hint=omIp(f);return f}throw new Error("omer yok "+JSON.stringify(p))}
const omDenet=(f,i,F)=>{if(i>3)return null;if(i===3&&OM_KAL.some(k=>F.slice(0,4).filter(g=>omKalip(g,k)).length>2))return"tek kalıp tutuyor";const y=omSay(f);return!omYol(f.taban)?"yol zaten açık":omYol(f.tam)?"çözüm yolu açmıyor":y.say!==1?"tek çözüm değil":y.az!==f.coz.length?"daha az parça yetiyor":i&&f.no!==F[i-1].no+F[i-1].n-1?"yol kopuk":f.no+f.n-1>(f.n>7?32:25)?"sayı büyük":null};
// tek kalıp denetimi: "hep en alçak / en yüksek / ilk / son boş sütuna koy" yolu dört turun olabildiğince birinde, en çok ikisinde tutabilir
const OM_KAL=[(st,c)=>st[c].length,(st,c)=>-st[c].length,(st,c)=>c,(st,c)=>-c];
const omKalip=(f,k)=>{const st=f.taban.map(s=>s.slice());f.par.slice(0,f.coz.length).forEach(p=>{let e=-1;for(let c=1;c<f.n-1;c++){const u=omUst(st,c);if(u!=null&&u!=="k")continue;if(e<0||k(st,c)<k(st,e))e=c}if(e>=0)st[e].push(p)});return!omYol(st)};
function omGun(P,Q){return function(r){let F=[],iyi=null,ep=9;for(let d=0;d<500&&(d<120||ep>2);d++){let once=[],no=1,ys=null;const kl=karis(r,["L","R"]);F=[];try{P.forEach((p,i)=>{const o={t:Q[i][0],q:Q[i][1],yasak:ys};const f=omTur(r,Object.assign({},p,p.tip==="?"?{tip:kl.pop()}:null),o,i,once,no);F.push(f);once=f.tam;no+=f.n-1;ys=f.ilkc})}catch(e){continue}if(new Set(F.map(f=>f.a)).size<F.length)continue; /* aynı günde aynı tur olmaz */const p=Math.max(...OM_KAL.map(k=>F.filter(f=>omKalip(f,k)).length))+(OM_KAL.some(k=>omKalip(F[0],k))?3:0);if(p<ep){ep=p;iyi=F}if(ep<1)break}F=iyi;if(!F)throw new Error("omer günü yok");
  return F.concat([Object.assign(kopya(F[0]),{q:"Yolu tamamla."})])}}
const omK=(n,mx,par,x)=>Object.assign({n,mx,par},x||{});
OYUN.omer1={sinif:1,spec:F=>Object.assign({},OM),denet:omDenet,uret:omGun([omK(8,3,1,{tip:"k"}),omK(5,3,2),omK(5,3,2),omK(5,3,2)],[
  ["Tek parça","Okti inciye ulaşmak istiyor. Kaya parçasını doğru yere koy, yolu tamamla!"],["İki parça","İki parçayı doğru yerlere koy. Okti ikinci inciye ulaşsın!"],["İki parça","Son inciye çok az kaldı! İki parçayı yerleştir, yolu tamamla."],["İki parça","Üç inci sandığı açar! İki parçayla yolu tamamla."]])};
OYUN.omer2={sinif:2,spec:F=>Object.assign({},OM),denet:omDenet,uret:omGun([omK(7,3,2),omK(7,3,2),omK(7,3,2),omK(7,3,2,{fazla:1})],[
  ["İki parça","Boşlukları doldur, Okti inciye yürüsün. Bir kat çıkarken ya da inerken basamak koy."],["İki parça","Birinci inci tamam! Yol {no}. sütundan sürüyor. İki parçayı da yerleştir."],["İki parça","İki inci oldu. Üçüncü inciye giden yolu iki parçayla kur."],["Fazla parça","Üç inci sandığı açar! Bir parça fazla. Gereken ikisiyle yolu kur."]])};
OYUN.omer3={sinif:3,spec:F=>Object.assign({},OM),denet:omDenet,uret:omGun([omK(8,3,2),omK(8,3,2,{fazla:1}),omK(8,3,3),omK(8,3,3,{fazla:1})],[
  ["İki parça","Boşlukları doldur, Okti inciye yürüsün. Bir kat çıkarken ya da inerken basamak koy."],["Fazla parça","Birinci inci tamam! Üç parçadan biri fazla. Yolu {no}. sütundan sürdür."],["Üç parça","İki inci oldu. Üçüncü inciye giden yolu üç parçayla kur."],["Fazla parça","Üç inci sandığı açar! Dört parçadan biri fazla. Yolu tamamla."]])};
// sütun sınırı 4: turlar aynı kalsın diye yalnız üretilmiş tura yazılır (tek çözüm 5 katla arandı, 4 katta da tektir)
["omer2","omer3"].forEach(id=>{const u=OYUN[id].uret;OYUN[id].uret=function(){const F=u.apply(this,arguments);F.forEach(f=>{f.kat=4});return F}});
OYUN.omer4={sinif:4,spec:F=>Object.assign({},OM),denet:omDenet,uret:omGun([omK(8,4,3),omK(8,4,3),omK(8,4,3,{fazla:1}),omK(8,4,4)],[
  ["Üç parça","Boşlukları doldur, Okti inciye yürüsün. Bir kat çıkarken ya da inerken basamak koy."],["Üç parça","Birinci inci tamam! Üç parçayla yolu {no}. sütundan sürdür."],["Fazla parça","İki inci oldu. Dört parçadan biri fazla. Üçüncü inciye yol kur."],["Dört parça","Üç inci sandığı açar! Dört parçanın hepsiyle yolu tamamla."]])};
[1,2,3,4].forEach(g=>{GOREV["omer"+g]="Yolu tamamla, üç inciyi topla, sandığı aç"});
// ---- örnek (öğretmenler, 30.12): boşluğa kaya, çıkışa basamak
_ornekli(OM,470,f=>[{n:5,taban:[["k"],[],["k"],["k","k"],["k","k"]],par:["k","L"],once:[],no:1,tur:0,son:false,coz:[]},{an:null,koy:[],sel:-1,yan:0,gel:-90}],(e,s)=>{s.sel=e>70&&e<130?0:e>200&&e<260?1:-1;if(e>=130&&!s.koy.length)s.koy.push({i:0,c:1,t:130});if(e>=260&&s.koy.length<2)s.koy.push({i:1,c:2,t:260});if(e>=340&&!s.an)s.an={t0:340,st:[["k"],["k"],["k","L"],["k","k"],["k","k"]],w:null,son:4,top:1e9,bitti:false};return e<130?"Burada boşluk var. Kaya koyalım.":e<200?"Boşluk doldu.":e<340?"1 kat çıkmak için basamak koyalım.":"Yol tamam, inciye yürüyorum!"});
[1,2,3,4].forEach(g=>_ornekTur(OYUN["omer"+g]));
/*omer]*/

// =====================================================================================
// SON) KAYIT: turlar yalnız oyun açılırken (startPlay sürerken) verilir; gün sırası hesabına girmez
// =====================================================================================
const ocakMi=ds=>String(ds||"").slice(5,7)==="01";
const benim=(g,ds,id)=>{const o=OYUN[id];return !!(o&&!Z.kapali[id]&&ocakMi(ds)&&+g===o.sinif)};
const ONB={};
function turlar(g,ds,id){const key=g+"|"+ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|zb13"));for(let i=0;i<5;i++)r();const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length<5)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._zb13=id;f.keepOrder=1;f.lvl=["E","E","N","N","F"][i];if(f.celebMs==null)f.celebMs=3000});ONB[key]=JSON.stringify(F)}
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
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._zb13===id)}catch(e){}
    if(bizim){try{try{if(window.zb2&&window.zb2.BOS_TAMAM)delete window.zb2.BOS_TAMAM[id]}catch(_){} // boş Tamam'ı sahne kendisi karşılar
        const sp=guvenli(OYUN[id].spec(game.facts.filter(f=>f&&f._zb13===id)),id);return sbEngine(sp)(area)}
      catch(e){zbErr("motor "+id,e);Z.kapali[id]=1;try{area.innerHTML="";game.facts=dailyFacts2(store.grade,game.date,id)}catch(_){}}}
    return eski.call(this,area)}});
}catch(e){zbErr("katman",e)}
})();
