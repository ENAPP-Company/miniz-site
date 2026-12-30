/* =====================================================================================
   SAYIGO · DÜZELTİCİ KATMANI · tarama_zb10.js (25 Aralık 2026)
   Ocak 2027'de denetimden GERİ DÖNEN oyunlar, OYUN_CERCEVESI.md (20 madde) için yeniden yazıldı.
   Hangi oyunun bittiği ve kanıtı: duzelt/KANIT.md.
   Kurallar: tek IIFE, tek global (window.zb10Oyun), hata olursa eski oyun aynen çalışır.
   window.zb10Oyun.kapali[id] doluysa o oyun ESKİ hâliyle açılır (tur, motor ve görev yazısı).
   Sayfaya tarama_zb1..zb9'dan SONRA, en son yüklenir; başka oyuna dokunmaz.
   GÜN SIRASI: gameForDate ve dailyFacts'e hiç dokunulmaz. Yeni turlar yalnız startPlay sürerken dailyFacts2'nin sonucuna
   yazılır (ilk 4 tur; 5. tur, yani final, alttaki katmanlardan geldiği gibi kalır). Sayfa açılışında gün hesabı yapılmaz.
   Bu dosya duzelt/parca/*.js parçalarından duzelt/yap.py ile birleştirilir: düzeltme parçada yapılır.
   ===================================================================================== */
;(function(){
"use strict";
if(window.zb10Oyun)return; /* dikkat: window.zb10 adı kullanılmaz (<script id="zb10"> etiketiyle çakışır) */
const Z=window.zb10Oyun={surum:"25.12-1",hata:[],kapali:{},hepAcik:false};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("zb10 "+yer,e)}catch(_){}};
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

/*[rota*/
// =====================================================================================
// 1) PUSULA (ypus1, 1. sınıf 10 Ocak; ypus3, 3. sınıf 11 Ocak): kuşbakışı denizde tekneye yol söyleme.
//    Denetim: tekne ve yelkenli su altındaydı (13); ibre canlı dönüyor, parlayan hedefe gelene kadar "sağa" basmak yetiyordu (5);
//    1. sınıfta "çeyrek dönüş" konu dışıydı (14).
//    - yüzen yol teknenin gideceği yeri gösterir; her dönemeçte bir pusula yüzer, kırmızı ucu teknenin oraya gelirken baktığı yönü gösterir
//    - çocuk pusulaya dokunur, teknenin orada nasıl döneceğini seçer: 1. sınıf sağ ya da sol; 3. sınıf çeyrek, yarım, üç çeyrek
//    - hiçbir şey canlı dönmez. Tamam'da tekne yola çıkar; yanlış dönüşte adaya çarpar ya da geri döner ve orada kalır
//    - turlar bağlı: tekne bir önceki turda durduğu yerden, aynı yöne bakarak sürer (harita altından kayar)
// =====================================================================================
const RT={W:380,H:372,bg:kusBg,s:62,ox:4,oy:6,R:19,
  mer(c){return{x:this.ox+(c[0]+.5)*this.s,y:this.oy+(c[1]+.5)*this.s}},
  hapY(z){return[(z.d0+2)%4,(z.d0+z.k)%4].includes(0)?1:-1}, // seçim yazısı: yolun geçmediği yanda (üstte ya da altta)
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.geri=null;S.sec=f.don.map(()=>null);S.iz=[];S.son=-1;S.gel=S.t;
    A.btn("↩ Geri al",()=>{if(S.locked||(S.an&&!S.an.bitti))return;this.topla(S);S.msg=null;if(S.iz.length){S.sec=S.iz.pop();S.son=-1;ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.sec.every(v=>v==null)){soyle(S,"Önce pusulalara dokun, dönüşleri seç.");return}if(S.sec.includes(null)){soyle(S,"Soru işareti kalan pusula var. Ona da dokun.");return}S.geri=null;S.an=Object.assign({t0:S.t,bitti:false},this.plan(f,S))},"")},
  // yanlıştan sonra: tekne başa döner, bütün seçimler silinir (hangi pusulanın yanlış olduğu işaretlenmez)
  topla(S){if(S.an&&S.an.bitti){const k=this.konum(S.an,1e9);S.geri={x:k.x,y:k.y,t0:S.t};S.an=null;S.sec=S.sec.map(()=>null);S.iz=[];S.son=-1}},
  // Tamam'daki yolculuk: olay listesi (git, dön, yanlış yöne git)
  plan(f,S){const O=[],P=f.yol.map(c=>this.mer(c));let d=f.bas,t=0,hata=-1,ada=-1;const ekle=o=>{o.t0=t;t+=o.sur;O.push(o)};
    for(let i=0;i<P.length-1;i++){const j=f.don.findIndex(z=>z.i===i);if(j>=0){const o=f.sec[S.sec[j]];ekle({tip:"don",j,p:P[i],d0:d,q:o.q,sur:17*Math.abs(o.q)+7});d=mod4(d+o.q);
        if(mod4(o.q)!==f.don[j].k){hata=j;const v=YV[d],c=[f.yol[i][0]+v[0],f.yol[i][1]+v[1]];ada=f.adalar.findIndex(q=>q[0]===c[0]&&q[1]===c[1]);ekle({tip:"sap",a:P[i],v,uz:ada>=0?27:40,d,sur:26});break}}
      ekle({tip:"git",a:P[i],b:P[i+1],d,sur:20})}
    return{O,top:t,hata,ada,secim:hata>=0?f.sec[S.sec[hata]]:null}},
  konum(an,e){let o=an.O[an.O.length-1];for(const q of an.O)if(e<q.t0+q.sur){o=q;break}const u=clamp((e-o.t0)/o.sur,0,1);
    if(o.tip==="git")return{x:o.a.x+(o.b.x-o.a.x)*u,y:o.a.y+(o.b.y-o.a.y)*u,aci:o.d*Math.PI/2,iz:1,o};
    if(o.tip==="don")return{x:o.p.x,y:o.p.y,aci:(o.d0+o.q*yum(u))*Math.PI/2,iz:0,o};
    const k=Math.min(1,u*1.25),g=u>.8?-Math.sin((u-.8)*5*Math.PI)*3:0;return{x:o.a.x+o.v[0]*(o.uz*k+g),y:o.a.y+o.v[1]*(o.uz*k+g),aci:o.d*Math.PI/2,iz:u<1?.8:0,o}},
  down(p,S,A){const f=S.f;if(S.locked||(S.an&&!S.an.bitti))return;let en=-1,m=36;f.don.forEach((z,j)=>{const c=this.mer(f.yol[z.i]),b=Math.min(Math.hypot(p.x-c.x,p.y-c.y),Math.hypot(p.x-c.x,p.y-c.y-this.hapY(z)*30)+3);if(b<m){m=b;en=j}});
    if(en<0){soyle(S,"Yoldaki pusulalara dokun.");return}
    this.topla(S);S.iz.push(S.sec.slice());if(S.iz.length>60)S.iz.shift();S.sec[en]=S.sec[en]==null?0:(S.sec[en]+1)%f.sec.length;S.son=en;S.msg=null;ses("pop");mesajSil()},
  esya(x,tur,cx,cy,t,i){if(tur==="palmiye")sprG(x,"hr_palm_tree",cx,cy+7,40,{rot:azHareket()?0:Math.sin(t/38+i*1.9)*.035});else if(tur==="kaya")sprG(x,"hr_rock",cx,cy+8,27)},
  hap(x,cx,cy,o,uyari,t){const bos=!o,w=bos?30:Math.max(40,yazW(x,o.ad,13,"900")+(o.ok?40:18)),X=clamp(cx,w/2+3,this.W-w/2-3),b={x:X-w/2,y:cy-11,w,h:22};
    x.save();x.fillStyle="rgba(6,50,90,.28)";x.beginPath();x.roundRect(b.x+1,b.y+2.5,w,22,11);x.fill();x.fillStyle=bos?"#fff":o.renk;x.beginPath();x.roundRect(b.x,b.y,w,22,11);x.fill();x.lineWidth=uyari?3.4:2;x.strokeStyle=uyari?"rgba(255,122,26,"+(.6+.4*Math.sin(t/7))+")":bos?"#7c5cff":"#fff";x.stroke();x.restore();
    if(bos)yaz(x,"?",X,cy+1,16,"#5b3fd6","900");else if(o.ok){donOk(x,b.x+14.5,cy,6,o.ok,"#fff",2.3);yaz(x,o.ad,X+9,cy+1,13,"#fff","900")}else yaz(x,o.ad,X,cy+1,13,"#fff","900")},
  // tekne ve içindekiler (yolcular ya da paketler hep dik durur)
  tekne(x,k,f,S,yuk){const L=54,b=azHareket()?0:Math.sin(S.t/22)*1.3;tekneUst(x,k.x,k.y+b*(k.iz?.4:1),k.aci,L,Object.assign({iz:k.iz,lamba:f.lamba},f.boya||{}));
    const c=Math.cos(k.aci),s=Math.sin(k.aci),n=yuk.length;yuk.forEach((r,i)=>{const y=n===1?7:n===2?[1,15][i]:[-3,8,19][i];spr(x,r,k.x-s*y,k.y+c*y+b-3,n>2?20:23)})},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.3:1,P=f.yol.map(c=>this.mer(c));
    if(S.an&&S.an.bitti&&!ok){const kl=kilitli();if(kl)S.an.kl=1;if((S.an.kl&&!kl)||S.t-S.an.t0>S.an.top+130)this.topla(S)} // süre dolunca ya da kilit açılınca
    const an=S.an;
    if(an&&!an.bitti&&S.t-an.t0>=an.top+4){an.bitti=true;if(an.hata<0){kabarcik(S,P[P.length-1].x,P[P.length-1].y,8);bitir(S,A)}else{soyle(S,this.hataSoz(an.secim,an.ada>=0,mod4(an.secim.q)===2));A.fail()}}
    const es=an?S.t-an.t0:0,kq=1-yum((S.t-S.gel)/64),kx=f.kay?f.kay[0]*this.s*kq:0,ky=f.kay?f.kay[1]*this.s*kq:0;x.save();x.translate(kx,ky);
    yuzenYol(x,P,S.t,f.don.map(q=>{const c=this.mer(f.yol[q.i]);return{x:c.x,y:c.y,r:25}}));
    if(f.gul)this.gul(x,this.mer(f.gul));
    if(f.onceki){const c=this.mer(f.onceki);ada(x,c.x,c.y+2,26,21,3.3,S.t,{cim:!!f.oncekiRes});if(f.oncekiRes){sprG(x,f.oncekiRes,c.x-9,c.y+12,32);sprG(x,"hr_package",c.x+13,c.y+14,21)}}
    f.adalar.forEach((q,i)=>{const c=this.mer(q);ada(x,c.x,c.y+2,24,19,i*1.7+q[0],S.t,{cim:q[2]==="palmiye",uyari:an&&an.bitti&&!ok&&an.ada===i});this.esya(x,q[2],c.x,c.y,S.t,i)});
    f.duraklar.forEach((q,i)=>{this.iskele(x,f,q,i);this.durak(x,f,S,q,i,es,ok,z,a)});
    // pusulalar: ibrenin kırmızı ucu teknenin oraya gelirken baktığı yön; tekne dönerken ibre de döner
    f.don.forEach((q,j)=>{const c=this.mer(f.yol[q.i]),o=S.sec[j]==null?null:f.sec[S.sec[j]];let aci=q.d0*Math.PI/2,al=1;
      if(an){const D=an.O.find(v=>v.tip==="don"&&v.j===j);if(D&&es>=D.t0){aci=(D.d0+D.q*yum((es-D.t0)/D.sur))*Math.PI/2;if(es>D.t0+D.sur+12)al=.45}}
      if(!o&&!an)aci+=Math.sin(S.t/11+j*2)*.07*a;
      if(!o&&!an){x.save();x.strokeStyle="rgba(255,255,255,"+(.5+.4*Math.sin(S.t/14+j))+")";x.lineWidth=3;x.beginPath();x.arc(c.x,c.y,this.R+6+Math.sin(S.t/14+j)*2*a,0,PI2);x.stroke();x.restore()}
      pusulaCiz(x,c.x,c.y,this.R,aci,{al,halka:null})});
    // tekne
    let k=an?this.konum(an,es):{x:P[0].x,y:P[0].y,aci:f.bas*Math.PI/2,iz:0};
    if(!an&&S.geri){const u=yum((S.t-S.geri.t0)/24);if(u<1)k={x:S.geri.x+(k.x-S.geri.x)*u,y:S.geri.y+(k.y-S.geri.y)*u,aci:k.aci,iz:0};else S.geri=null}
    if(an&&k.o.tip==="don"&&!an.bitti){const D=k.o;dilim(x,D.p.x,D.p.y,37,D.d0*Math.PI/2,k.aci)}
    if(an&&an.bitti&&!ok)k=Object.assign({},k,{x:k.x+Math.sin(S.t/3)*.8*(S.t-an.t0-an.top<60?1:0)});
    if(ok)k=Object.assign({},k,{aci:k.aci+Math.sin(z/9)*.05*a});
    this.tekne(x,k,f,S,this.yukler(f,S,es,ok,z));
    if(f.yanYazi&&!an&&!S.geri&&kq<.02){const g=mod4(f.bas+1),v=YV[g];[[1,f.sec[0]],[-1,f.sec[1]]].forEach(q=>{const X=clamp(k.x+v[0]*q[0]*(v[0]?37:0),22,W-22),Y=k.y+v[1]*q[0]*32;x.save();x.font="900 12px Nunito, sans-serif";const w=x.measureText(q[1].ad).width+10;x.fillStyle="rgba(255,255,255,.92)";x.beginPath();x.roundRect(X-w/2,Y-9,w,18,9);x.fill();x.restore();yaz(x,q[1].ad,X,Y+1,12,q[1].renk,"900")})}
    // seçimler en üstte
    f.don.forEach((q,j)=>{const c=this.mer(f.yol[q.i]);let al=1;if(an){const D=an.O.find(v=>v.tip==="don"&&v.j===j);if(D&&es>D.t0+D.sur+12)al=.35;al*=clamp((Math.hypot(k.x-c.x,k.y-c.y)-46)/10,0,1)} // tekne yaklaşınca etiket çekilir, üstüne binmez
      if(al<.02)return;x.save();x.globalAlpha*=al;this.hap(x,c.x,c.y+this.hapY(q)*31,S.sec[j]==null?null:f.sec[S.sec[j]],false,S.t);if(f.no){const Y=c.y-this.hapY(q)*17,X=c.x-17;x.fillStyle="#1f5fa8";x.beginPath();x.arc(X,Y,8.5,0,PI2);x.fill();x.strokeStyle="#fff";x.lineWidth=1.6;x.stroke();yaz(x,j+1,X,Y+.8,12,"#fff","900")}x.restore()});
    this.ucan(x,f,S,k,es,ok,z,a);kabarcikCiz(x,S);x.restore();
    const hep=!S.sec.includes(null),bir=S.sec.some(v=>v!=null);
    serit(x,W,H,{h:54,ow:54,soz:sozSec(S,ok,f.okSoz,an&&!an.bitti?f.yolda:an?"Yola bir daha bak, dönüşleri yeniden seç.":S.son>=0&&f.no?(S.son+1)+". pusula: "+f.sec[S.sec[S.son]].uzun+".":hep?"Her pusulada bir dönüş var. Yoldan emin misin?":bir?"Bir daha dokunursan dönüş değişir.":f.bosSoz),mood:ok?"wow":"happy",hop:z})}};
// durağın kısa tahta iskelesi: teknenin yanaşacağı kareye bakar
RT.iskele=function(x,f,q,i){const e=f.yol[f.yol.length-1];if(q[0]%1)q=[e[0],q[1]];const c=this.mer(q),k=f.yol.find(p=>Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])===1&&(i<f.duraklar.length-1?1:p===f.yol[f.yol.length-1]))||f.yol[f.yol.length-1],v=[k[0]-q[0],k[1]-q[1]],L=20,X=c.x+v[0]*(24+L/2),Y=c.y+2+v[1]*(20+L/2);x.save();x.translate(X,Y);if(v[1])x.rotate(Math.PI/2);x.fillStyle="rgba(8,60,100,.25)";x.fillRect(-L/2-2,-5,L+6,14);x.fillStyle="#b07a43";x.fillRect(-L/2-4,-7,L+8,14);x.strokeStyle="#7d4f22";x.lineWidth=1.3;x.beginPath();for(let k2=-L/2-4;k2<=L/2+4;k2+=5.6){x.moveTo(k2,-7);x.lineTo(k2,7)}x.stroke();x.strokeStyle="rgba(255,235,205,.55)";x.beginPath();x.moveTo(-L/2-4,-6.4);x.lineTo(L/2+4,-6.4);x.stroke();x.restore()};
// harita gülü: kuzey, doğu, güney, batı
RT.gul=function(x,c){x.save();x.translate(c.x,c.y);x.globalAlpha*=.92;for(let k=0;k<4;k++){x.save();x.rotate(k*Math.PI/2);x.fillStyle=k?"rgba(255,255,255,.85)":"#e5323b";x.beginPath();x.moveTo(0,-15);x.lineTo(4.4,-3);x.lineTo(-4.4,-3);x.closePath();x.fill();x.restore()}x.restore();["K","D","G","B"].forEach((h,k)=>{const v=YV[k];x.save();x.shadowColor="rgba(4,40,80,.75)";x.shadowBlur=3;yaz(x,h,c.x+v[0]*23,c.y+v[1]*23+1,13,"#fff","900");x.restore()})};
// yol ve dönüşler: hamle listesi → kareler, dönemeçler (k: saat yönünde kaç çeyrek)
function rtYol(bas,ham){const C=[bas.slice()],D=[];let d=null;ham.forEach(q=>{const y=YH[q[0]];if(d!=null&&y!==d)D.push({i:C.length-1,d0:d,k:mod4(y-d)});d=y;for(let i=0;i<q[1];i++){const s=C[C.length-1];C.push([s[0]+YV[y][0],s[1]+YV[y][1]])}});return{yol:C,don:D,bas:YH[ham[0][0]],sonYon:d}}
// harita: yanlış dönüşün gideceği kareye ada konur (hata sahnede görülsün). m: sağ-sol ayna
function rtKur(T,m,sec_,o){const ay=c=>m?[5-c[0],c[1]]:c.slice(),Y=rtYol(ay(T.bas),T.ham.map(q=>[m?({R:"L",L:"R"}[q[0]]||q[0]):q[0],q[1]])),dur=T.durak.map(ay),on=T.onceki?ay(T.onceki):null,var_=new Set(Y.yol.concat(dur,on?[on]:[],(T.kapla||[]).map(ay)).map(String)),adalar=[];
  Y.don.forEach(z=>{const c=Y.yol[z.i];sec_.forEach(s=>{const q=mod4(s.q);if(q===z.k||q===2)return;const y=mod4(z.d0+q),n=[c[0]+YV[y][0],c[1]+YV[y][1]];if(n[0]<0||n[0]>5||n[1]<0||n[1]>4||var_.has(String(n)))return;var_.add(String(n));adalar.push([n[0],n[1],y===2?"kaya":"palmiye"])})});
  return Object.assign(Y,{adalar,duraklar:dur,onceki:on,gul:T.gul?ay(T.gul):null,sec:sec_,cevap:Y.don.map(z=>sec_.findIndex(s=>mod4(s.q)===z.k))},o)}
// tur zinciri: her harita, teknenin durduğu kareyle ve yönle başlar; kay = eski bitiş − yeni başlangıç
function rtZincir(L){L.forEach((f,i)=>{if(!i)return;const e=L[i-1],b=e.yol[e.yol.length-1];f.kay=[b[0]-f.yol[0][0],b[1]-f.yol[0][1]]});return L}
function rtDenet(f,i,F){const S0=new Set();for(const c of f.yol)if(c[0]<0||c[0]>5||c[1]<0||c[1]>4)return"yol dışarı "+c;if(f.cevap.some(v=>v<0))return"cevapsız dönemeç";
  const hep=f.adalar.concat(f.duraklar,f.onceki?[f.onceki]:[]).map(c=>c[0]+","+c[1]);if(new Set(hep).size!==hep.length)return"ada çakışması";const y=new Set(f.yol.map(String));if(hep.some(c=>y.has(c)))return"ada yolda";if(f.gul&&(y.has(String(f.gul))||hep.includes(String(f.gul))))return"gül çakışması";
  if(i&&i<4&&F[i-1].sonYon!==f.bas)return"yön zinciri kopuk";return null}

// ---- ypus1: arkadaşları topla, pasta adasına yetiş. Yalnız sağ ve sol; sayı en çok 4 dönemeç
const YP1=Object.assign({},RT,{
  durak(x,f,S,q,i,es,ok,z,a){const c=this.mer(q),pasta=f.hres==="hr_birthday_cake";ada(x,c.x,c.y+2,pasta?55:28,pasta?24:22,5.1,S.t,{});const zp=Math.abs(Math.sin(S.t/13))*3*a;
    if(pasta){sprG(x,f.hres,c.x,c.y+13,40);if(ok)[["hr_balloon",-31,0],["e_1f388",30,14]].forEach(b=>{const u=clamp((z-b[2])/70,0,1);if(u>0)spr(x,b[0],c.x+b[1]+Math.sin(z/14+b[1])*3,c.y-2-u*16,24)})}
    else if(!ok||z<8)sprG(x,f.hres,c.x,c.y+12-zp,36)},
  yukler(f,S,es,ok,z){if(!ok)return f.yolcu;if(f.hres==="hr_birthday_cake")return f.yolcu.slice(0,Math.max(0,f.yolcu.length-Math.floor(clamp(z-6,0,99)/14)));return z>40?f.yolcu.concat(f.hres):f.yolcu},
  ucan(x,f,S,k,es,ok,z,a){if(!ok)return;const c=this.mer(f.duraklar[0]);
    if(f.hres==="hr_birthday_cake"){f.yolcu.slice().reverse().forEach((r,i)=>{const t0=6+i*14,u=yum((z-t0)/26);if(z<t0)return;const X=c.x+[41,-42,-16][i],Y=c.y+[3,3,15][i];spr(x,r,k.x+(X-k.x)*u,k.y+(Y-k.y)*u-Math.sin(u*Math.PI)*26-(u>=1?Math.abs(Math.sin(z/8+i))*5*a:0),25)})}
    else if(z>=8&&z<=40){const u=yum((z-8)/32);spr(x,f.hres,c.x+(k.x-c.x)*u,c.y-4+(k.y+3-c.y+4)*u-Math.sin(u*Math.PI)*30,36-u*13)}}});
const YP1_SEC=[{ad:"sağ",uzun:"sağa dön",q:1,renk:"#178a52"},{ad:"sol",uzun:"sola dön",q:-1,renk:"#d6334a"}];
OYUN.ypus1={sinif:1,spec:F=>Object.assign({},YP1),denet:rtDenet,uret(r){const m=r()<.5,A=[["hr_crab","yengeç","yengeci","Yengeç"],["hr_turtle","kaplumbağa","kaplumbağayı","Kaplumbağa"],["hr_duck","ördek","ördeği","Ördek"]];
  const T=[{bas:[1,4],ham:[["U",2],["R",3],["U",2]],durak:[[5,0]]},{bas:[4,4],ham:[["U",1],["L",3],["U",2],["R",2]],durak:[[3,0]],onceki:[5,4]},{bas:[0,1],ham:[["R",2],["D",2],["R",2],["U",2]],durak:[[5,1]],onceki:[0,0]},{bas:[1,4],ham:[["U",3],["R",2],["D",2],["R",2],["U",2]],durak:[[4.5,0]],kapla:[[4,0],[5,0]],onceki:[2,4]}];
  const S_=[{q:"Tekne yengeci alacak. Her pusulada sağa mı sola mı dönecek, sen seç.",hint:"Teknede oturduğunu düşün. Yol hangi eline doğru kıvrılıyor?"},
    {q:"Yengeç bindi, sıra kaplumbağada. Teknenin dönüşlerini sen söyle.",hint:"Pusulanın kırmızı ucu teknenin burnudur. Yol burnun hangi yanına kıvrılıyor?"},
    {q:"Şimdi ördeği alalım. Tekne aşağı da inecek: sağını solunu iyi düşün.",hint:"Tekne sana doğru gelirken onun sağı senin solundadır."},
    {q:"Pasta adasına son yol! Dört pusulanın dönüşünü de sen seç.",hint:"Her pusulada kırmızı uca bak, sonra yolun kıvrıldığı yanı bul."}];
  const soz=o=>o.map((v,i)=>(i?"sonra ":"önce ")+["sağa","sola"][v]).join(", ");
  const F=T.map((t,i)=>{const f=rtKur(t,m,YP1_SEC,Object.assign({a:"ypus1-"+i+(m?"a":"b"),t:["Sağa ve sola dönme","Sağa ve sola dönme","Teknenin sağı ve solu","Teknenin sağı ve solu"][i],lamba:1,yanYazi:i<2?1:0,yolcu:A.slice(0,i).map(q=>q[0]),hres:i<3?A[i][0]:"hr_birthday_cake",okSoz:i<3?A[i][3]+" tekneye bindi!":"Partiye yetiştik! Bütün dönüşler doğru.",yolda:"Tekne yola çıktı…",bosSoz:"Pusulaya dokun: tekne sağa mı dönsün, sola mı?",celebMs:3300,tip:"sagsol"},S_[i]));f.ansTxt=soz(f.cevap);return f});
  return rtZincir(F).concat([Object.assign(kopya(F[0]),{q:"Tekneyi yengece götür: dönüşleri sen seç."})])}};
YP1.hataSoz=(s,ada_)=>"Tekne "+(s.q>0?"sağa":"sola")+" döndü, "+(ada_?"adaya çarptı.":"yoldan çıktı.");
GOREV.ypus1="Tekneye yol göster: sağa mı dönsün, sola mı?";

// ---- ypus3: posta gemisi. Dönüş miktarı: çeyrek, yarım, üç çeyrek; 3. ve 4. turda dümen takılır, gemi tek yöne döner
const YP3=Object.assign({},RT,{
  durak(x,f,S,q,i,es,ok,z,a){const c=this.mer(q);ada(x,c.x,c.y+2,27,22,4.2+i*1.3,S.t,{cim:1});sprG(x,"hr_mailbox",c.x-9,c.y+12,32);
    const t=this.teslim(f,S,i,ok,z,es);if(t!=null&&t>=30)sprG(x,"hr_package",c.x+13,c.y+14-Math.abs(Math.sin(Math.min(t-30,40)/8))*4*a*(t<70?1:0),21)},
  // i. duraktaki paketin bırakılma anı: koyda (son durak değilse) gemi dönerken, son durakta başarıda
  teslim(f,S,i,ok,z,es){if(i===f.duraklar.length-1)return ok?z:null;const an=S.an;if(!an)return null;const j=f.koy,D=an.O.find(v=>v.tip==="don"&&v.j===j);return D&&es>=D.t0?es-D.t0:null},
  yukler(f,S,es,ok,z){let n=f.duraklar.length;f.duraklar.forEach((q,i)=>{const t=this.teslim(f,S,i,ok,z,es);if(t!=null&&t>=0)n--});return Array(Math.max(0,n)).fill("hr_package")},
  ucan(x,f,S,k,es,ok,z,a){f.duraklar.forEach((q,i)=>{const t=this.teslim(f,S,i,ok,z,es);if(t==null||t<0||t>=30)return;const c=this.mer(q),b=i===f.duraklar.length-1?k:this.mer(f.yol[f.don[f.koy].i]),u=yum(t/30);spr(x,"hr_package",b.x+(c.x+13-b.x)*u,b.y+(c.y+4-b.y)*u-Math.sin(u*Math.PI)*26,22)})}});
YP3.hataSoz=(s,ada_,geri)=>"Gemi "+s.uzun+" döndü: "+(ada_?"adaya çarptı.":geri?"geldiği yola geri gitti.":"yoldan çıktı, koyu kaçırdı.");
const YP3_R={c:"#178a52",y:"#6741d9",u:"#c2410c"};
const yp3Sec=(ad,uzun,q,ok,r)=>({ad,uzun,q,ok,renk:YP3_R[r]});
const YP3_IKI=[yp3Sec("çeyrek","saat yönünde çeyrek",1,1,"c"),yp3Sec("çeyrek","saat yönünün tersine çeyrek",-1,-1,"u"),yp3Sec("yarım","yarım",2,0,"y")];
const YP3_SAAT=[yp3Sec("çeyrek","saat yönünde çeyrek",1,1,"c"),yp3Sec("yarım","saat yönünde yarım",2,1,"y"),yp3Sec("üç çeyrek","saat yönünde üç çeyrek",3,1,"u")];
const YP3_TERS=[yp3Sec("çeyrek","saat yönünün tersine çeyrek",-1,-1,"c"),yp3Sec("yarım","saat yönünün tersine yarım",-2,-1,"y"),yp3Sec("üç çeyrek","saat yönünün tersine üç çeyrek",-3,-1,"u")];
OYUN.ypus3={sinif:3,spec:F=>Object.assign({},YP3),denet:rtDenet,uret(r){const m=r()<.5;
  const T=[{bas:[1,4],ham:[["U",3],["R",3],["U",1]],durak:[[5,0]],gul:[3,3]},
    {bas:[2,4],ham:[["U",2],["R",2],["L",3],["U",1]],durak:[[5,2],[0,1]],onceki:[3,4],gul:[3,0]},
    {bas:[1,4],ham:[["U",3],["R",2],["D",2],["R",2]],durak:[[5,2]],onceki:[0,4],gul:[5,0]},
    {bas:[0,1],ham:[["R",2],["D",2],["R",2],["L",3],["D",1]],durak:[[5,3],[0,4]],onceki:[0,0],gul:[4,0]}];
  const S_=[{q:"Posta gemisi paket götürüyor. Her pusulada ne kadar döneceğini seç.",hint:"Kırmızı uç geminin burnudur. Yol sağına kıvrılıyorsa dönüş saat yönündedir."},
    {q:"Gemi koya girip paketi bırakacak, sonra geri çıkacak. Dönüşleri seç.",hint:"Koydan çıkmak için gemi tam arkasını dönmeli. Bu kaç çeyrek eder?"},
    {q:"Dümen takıldı! Gemi yalnız saat yönünde dönüyor. Dönüşleri yeniden düşün.",hint:"Kırmızı uçtan başla, yolun gittiği yere kadar saat yönünde çeyrek çeyrek say."},
    {q:"Şimdi yalnız saat yönünün tersine dönüyor. Son iki paketi ulaştır.",hint:"Bu kez kırmızı uçtan tersine say. Sağa kıvrılan yol kaç çeyrek eder?"}];
  const F=T.map((t,i)=>{const sc=[YP3_IKI,YP3_IKI,YP3_SAAT,YP3_TERS][i],f=rtKur(t,m,sc,Object.assign({a:"ypus3-"+i+(m?"a":"b"),t:["Çeyrek dönüş","Çeyrek ve yarım dönüş","Üç çeyrek dönüş","Saat yönünün tersine dönüş"][i],no:1,boya:{dis:["#1b5aa6","#58a6f2"],ic:"#eef5ff"},oncekiRes:"hr_mailbox",okSoz:i<3?"Paket yerine ulaştı!":"Bütün paketler dağıtıldı!",yolda:"Gemi yola çıktı…",bosSoz:"Pusulalara sırayla dokun, dönüşü seç.",celebMs:3300,tip:"ceyrek",tekYon:i===2?1:i===3?-1:0},S_[i]));
    f.koy=f.don.findIndex(z=>z.k===2);f.ansTxt=f.cevap.map(v=>(i<2&&sc[v].ok?(sc[v].ok>0?"saat yönünde ":"tersine "):"")+sc[v].ad).join(" → ");return f});
  return rtZincir(F).concat([Object.assign(kopya(F[0]),{q:"Gemiyi adaya götür: dönüşleri seç."})])}};
GOREV.ypus3="Posta gemisine yol göster: çeyrek mi, yarım mı, üç çeyrek mi dönsün?";

/*[sugemisi*/
// =====================================================================================
// 2) PUSULA (ypus4, 4. sınıf 12 Ocak): su sıkan gemi. Konu aynı (90° ve 180° dönüş, art arda iki dönüş).
//    Denetim: tekneler su altındaydı (13); soru "90° döndür" deyince düğmeye basmak yetiyordu, ibre canlı dönüyordu (5).
//    - gemi kuşbakışı denizde dört adanın ortasında döner; dönüş kartları baştan bellidir
//    - çocuk dönüşleri aklında yapar: suyun sırayla hangi adaya geleceğini bulur, sıcaklayan yengeçleri o adalara gönderir
//    - Tamam'da gemi kart kart döner (taranan açı görünür) ve su sıkar; yengeç orada yoksa su boş adaya gider
//    - turlar bağlı: gemi en son baktığı yönden sürer. 2 dönüş → 3 dönüş, iki yön → her sudan önce iki dönüş → zıt yönlü iki dönüş. Tek dönüş en çok 180° (MEB 4. sınıf: açı en çok 180°)
// =====================================================================================
const SG_Y=[["kuzey","kuzeydeki"],["doğu","doğudaki"],["güney","güneydeki"],["batı","batıdaki"]];
const SG={W:380,H:372,bg:kusBg,cx:190,cy:189,
  ada(y){return[{x:190,y:91},{x:322,y:189},{x:190,y:289},{x:58,y:189}][y]},
  kartK(n,i){const w=n>2?118:150,g=8,X=(380-n*w-(n-1)*g)/2;return{x:X+i*(w+g),y:6,w,h:48}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.geri=null;S.yer=f.kart.map(()=>null);S.sel=0;S.iz=[];S.p={};S.gel=S.t;
    A.btn("↩ Geri al",()=>{if(S.locked||(S.an&&!S.an.bitti))return;this.topla(S);S.msg=null;if(S.iz.length){const q=S.iz.pop();S.yer=q.yer;S.sel=q.sel;ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.yer.every(v=>v==null)){soyle(S,"Önce yengeçleri adalara gönder.");return}if(S.yer.includes(null)){soyle(S,"Kartında bekleyen yengeç var. Onu da gönder.");return}S.geri=null;S.sel=null;S.an=Object.assign({t0:S.t,bitti:false},this.plan(f,S))},"")},
  // yanlıştan sonra: gemi ilk yönüne, bütün yengeçler kartlarına döner
  topla(S){if(S.an&&S.an.bitti){S.geri={aci:this.konum(S.an,1e9).aci,t0:S.t};S.an=null;S.yer=S.yer.map(()=>null);S.iz=[];S.sel=0}},
  plan(f,S){const O=[];let d=f.bas,t=8,hata=-1;f.kart.some((K,j)=>{const son=d+K.reduce((p,q)=>p+q,0);if(S.yer[j]!==mod4(son)){hata=j;O.push({tip:"sis",j,d,t0:t,sur:60});t+=60;return true} // yanlışta gemiyi sis örter: doğru yön gösterilmez
    K.forEach((q,k)=>{const s=13*Math.abs(q)+6;O.push({tip:"don",j,k,d0:d,q,t0:t,sur:s});t+=s+(k<K.length-1?8:3);d+=q});O.push({tip:"su",j,d,t0:t,sur:40});t+=46;return false});return{O,top:t,hata}},
  konum(an,e){let r={aci:(an.O[0].tip==="sis"?an.O[0].d:an.O[0].d0)*Math.PI/2,o:null,u:0};for(const o of an.O){if(e<o.t0)break;const u=clamp((e-o.t0)/o.sur,0,1);if(o.tip==="don")r={aci:(o.d0+o.q*yum(u))*Math.PI/2,o,u};else r={aci:o.d*Math.PI/2,o,u}}return r},
  gonder(S,i,y){S.iz.push({yer:S.yer.slice(),sel:S.sel});if(S.iz.length>60)S.iz.shift();S.yer[i]=y;const n=S.yer.findIndex(v=>v==null);S.sel=n<0?null:n;S.msg=null;ses("pop");mesajSil()},
  down(p,S,A){const f=S.f,n=f.kart.length;if(S.locked||(S.an&&!S.an.bitti))return;
    for(let i=0;i<n;i++)if(hit(p,this.kartK(n,i),3)){this.topla(S);if(S.yer[i]!=null){S.iz.push({yer:S.yer.slice(),sel:S.sel});S.yer[i]=null}S.sel=i;S.msg=null;ses("pop");return}
    let en=-1,m=58;for(let y=0;y<4;y++){const q=this.ada(y),b=Math.hypot((p.x-q.x)*.9,p.y-q.y);if(b<m){m=b;en=y}}
    if(en<0){soyle(S,S.sel==null?"Yerini değiştireceğin yengece dokun.":"Yengecin gideceği adaya dokun.");return}
    this.topla(S);if(S.sel==null){const L=S.yer.map((v,i)=>v===en?i:-1).filter(i=>i>=0);if(!L.length){soyle(S,"Önce yerini değiştireceğin yengece dokun.");return}S.iz.push({yer:S.yer.slice(),sel:null});S.sel=L[L.length-1];S.yer[S.sel]=null;S.msg=null;ses("pop");return}
    this.gonder(S,S.sel,en)},
  // yengecin duracağı yer: kartında ya da adada (aynı adada birden çoksa yan yana)
  yeri(f,S,i){const n=f.kart.length,y=S.yer[i];if(y==null){const b=this.kartK(n,i);return{x:b.x+b.w-23,y:b.y+27}}const q=this.ada(y),L=S.yer.map((v,j)=>v===y?j:-1).filter(j=>j>=0),k=L.indexOf(i),d=(k-(L.length-1)/2)*34;return{x:q.x+(L.length>1?0:12)+d,y:q.y+3}},
  jet(x,a,b,u,t){const n=26,dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;x.save();{const k1=clamp(u*1.7,0,1),k0=clamp((u-.8)*5,0,1);if(k1>k0){x.lineCap="round";[[11,"rgba(120,205,250,.45)"],[5.5,"rgba(235,251,255,.85)"]].forEach(q=>{x.strokeStyle=q[1];x.lineWidth=q[0];x.beginPath();for(let i=0;i<=12;i++){const k=k0+(k1-k0)*i/12,X=a.x+dx*k,Y=a.y+dy*k-Math.sin(k*Math.PI)*14;if(i)x.lineTo(X,Y);else x.moveTo(X,Y)}x.stroke()})}}for(let i=0;i<n;i++){const k=((i/n)+t*.022)%1;if(k>u*1.6||k<(u-.8)*5)continue;const s=Math.sin(i*2.7)*(3+k*9);x.fillStyle=i%3?"rgba(214,246,255,.95)":"rgba(120,205,250,.95)";x.beginPath();x.arc(a.x+dx*k+nx*s,a.y+dy*k+ny*s-Math.sin(k*Math.PI)*14,2.6+k*2.8,0,PI2);x.fill()}x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,n=f.kart.length,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.3:1,cx=this.cx,cy=this.cy;
    if(S.an&&S.an.bitti&&!ok){const kl=kilitli();if(kl)S.an.kl=1;if((S.an.kl&&!kl)||S.t-S.an.t0>S.an.top+110)this.topla(S)} // süre dolunca ya da kilit açılınca
    const an=S.an,es=an?S.t-an.t0:0;
    if(an&&!an.bitti&&es>=an.top){an.bitti=true;if(an.hata<0)bitir(S,A);else{soyle(S,(an.hata+1)+". yengeç için gemi nereye bakarak başlıyor? Kaç adım dönüyor?");A.fail()}}
    // harita gülü: halka, çeyrek çizgileri, dört yön
    x.save();x.strokeStyle="rgba(255,255,255,.6)";x.lineWidth=2;x.beginPath();x.arc(cx,cy,48,0,PI2);x.stroke();x.beginPath();for(let k=0;k<8;k++){const q=k*Math.PI/4,r0=k%2?45:40;x.moveTo(cx+Math.sin(q)*r0,cy-Math.cos(q)*r0);x.lineTo(cx+Math.sin(q)*51,cy-Math.cos(q)*51)}x.stroke();x.restore();
    const k=an?this.konum(an,es):{aci:f.bas*Math.PI/2,o:null,u:0};let aci=k.aci;if(!an&&S.geri){const u=yum((S.t-S.geri.t0)/22);if(u<1)aci=S.geri.aci+(f.bas*Math.PI/2-S.geri.aci)*u;else S.geri=null}
    // taranan açı
    if(an&&!an.bitti&&k.o&&k.o.tip==="don"){const a0=k.o.d0*Math.PI/2;dilim(x,cx,cy,47,a0,aci)}
    // adalar
    for(let y=0;y<4;y++){const q=this.ada(y),sec_=S.sel!=null&&!an&&!ok;if(sec_){x.save();x.strokeStyle="rgba(255,255,255,"+(.35+.3*Math.sin(S.t/15+y))+")";x.lineWidth=3;x.beginPath();x.ellipse(q.x,q.y+3,54,33,0,0,PI2);x.stroke();x.restore()}
      ada(x,q.x,q.y+3,44,24,y*2.1+1,S.t,{});sprG(x,["hr_palm_tree","hr_umbrella_on_ground","hr_hut","hr_rock"][y],q.x-21,q.y+13,[40,31,31,25][y],{al:S.yer.filter(v=>v===y).length>1?.25:1}); // ikinci yengeç gelince süs silikleşir
      const v=YV[y];x.save();x.shadowColor="rgba(4,40,80,.8)";x.shadowBlur=4;yaz(x,"KDGB"[y],cx+v[0]*62,cy+v[1]*61+1,17.5,y?"#fff":"#ffe3e3","900");x.restore()}
    // kartlar: dönüş ve derece
    f.kart.forEach((K,i)=>{const b=this.kartK(n,i),kotu=an&&an.bitti&&!ok&&an.hata===i,sim=an&&!an.bitti&&k.o&&k.o.j===i,gec=ok;kart(x,b,"",12,{bg:gec?"#e3f9ec":sim?"#fff3bf":S.sel===i&&!an?"#fff9db":"#fff",line:kotu?"#ff7a1a":sim||(S.sel===i&&!an)?"#f0a500":gec?"#2f9e5b":"#9db4d6",lw:kotu||sim||(S.sel===i&&!an)?3.4:2});
      K.forEach((q,j)=>{const Y=b.y+(K.length>1?14+j*21:24.5),fs=K.length>1?17.5:20,w=yazW(x,Math.abs(q)*90+"°",fs,"900"),ak=sim&&k.o.tip==="don"&&k.o.k===j;donOk(x,b.x+17,Y,K.length>1?6.4:8,q,q>0?"#178a52":"#c2410c",2.7);yaz(x,Math.abs(q)*90+"°",b.x+32+w/2,Y+1,fs,ak?"#b45309":"#22314d","900")});
      if(S.yer[i]!=null){const X=b.x+b.w-23,Y=b.y+25;x.save();x.strokeStyle="rgba(120,140,175,.6)";x.lineWidth=1.6;x.setLineDash([4,4]);x.beginPath();x.arc(X,Y,13,0,PI2);x.stroke();x.restore();yaz(x,i+1,X,Y+1,14,"#6b7fa3","900")}});
    // gemi ve su
    const b0=azHareket()?0:Math.sin(S.t/22)*1.2;tekneUst(x,cx,cy+b0,aci,60,{dis:["#d07a00","#ffc53d"],ic:"#fffaf0",top:1});
    if(an&&k.o&&k.o.tip==="su"&&k.u<1){const v=YV[mod4(k.o.d)],q=this.ada(mod4(k.o.d));this.jet(x,{x:cx+v[0]*36,y:cy+v[1]*36},{x:q.x+(v[0]?-v[0]*6:8),y:q.y+2},k.u,S.t)}
    if(an&&!an.bitti&&k.o&&k.o.tip==="don"){const g=Math.round(Math.abs(aci-k.o.d0*Math.PI/2)*180/Math.PI/90*4)/4*90;hap(x,Math.round(g/5)*5+"°",cx+66,cy-54,15,"#fff3bf","#7a4a00")}
    // yanlışta geminin üstünü sis kaplar
    if(an&&k.o&&k.o.tip==="sis"){const u=an.bitti?1:yum(k.u*2.2);[[-20,-16],[20,-17],[-22,14],[21,15],[0,-2],[0,-27],[0,25]].forEach((q,i)=>spr(x,"hr_cloud",cx+q[0]*(2-u)+Math.sin(S.t/21+i)*2.5*a,cy+q[1]*(2-u),50,{al:u}))}
    // yengeçler: sıcaklar, su gelince serinler
    f.kart.forEach((K,i)=>{const h=this.yeri(f,S,i),p=S.p[i]||(S.p[i]={x:h.x,y:h.y});p.x+=(h.x-p.x)*.2;p.y+=(h.y-p.y)*.2;const uz=Math.hypot(h.x-p.x,h.y-p.y),D=an&&an.O.find(o=>o.tip==="su"&&o.j===i),su=D&&es>D.t0+16&&S.yer[i]===mod4(D.d),kotu=an&&an.bitti&&!ok&&an.hata===i,sel=S.sel===i&&!an&&!ok,s=S.yer[i]==null?29:S.yer.filter(v=>v===S.yer[i]).length>1?28:33;
      let Y=p.y-Math.min(26,uz*.35),X=p.x;if(su)Y-=Math.abs(Math.sin((es-D.t0)/7))*6*a*(ok||es<D.t0+90?1:0);else if(!sel)X+=Math.sin(S.t/12+i*2)*1.8*a;if(kotu)X+=Math.sin(S.t/3)*2*a;
      if(sel||kotu){x.save();x.strokeStyle=kotu?"rgba(255,122,26,"+(.6+.4*Math.sin(S.t/7))+")":"#ffc400";x.lineWidth=3.2;x.beginPath();x.arc(X,Y,s*.62,0,PI2);x.stroke();x.restore()}
      spr(x,"hr_crab",X,Y,s);x.fillStyle="#fff";x.strokeStyle="#1f5fa8";x.lineWidth=1.6;x.beginPath();x.arc(X+s*.36,Y+s*.33,9,0,PI2);x.fill();x.stroke();yaz(x,i+1,X+s*.36,Y+s*.33+.8,13.5,"#1f5fa8","900");
      if(su||ok){x.save();for(let q=0;q<4;q++){const u=((S.t/34+q/4+i*.2)%1);x.fillStyle="rgba(210,244,255,"+(1-u)+")";x.beginPath();x.arc(X+(q-1.5)*8,Y-s*.45-u*10,2.2,0,PI2);x.fill()}x.restore()}
      else if(!sel){x.save();x.strokeStyle="rgba(255,120,60,.85)";x.lineWidth=2;x.lineCap="round";[-7,3].forEach((q,j)=>{const o=Math.sin(S.t/10+j*2+i)*1.6*a;x.beginPath();x.moveTo(X+q,Y-s*.42);x.quadraticCurveTo(X+q+3+o,Y-s*.42-3.5,X+q,Y-s*.42-7);x.stroke()});x.restore()}});
    kabarcikCiz(x,S);const hep=!S.yer.includes(null);
    serit(x,W,H,{h:54,ow:54,soz:sozSec(S,ok,"Bütün yengeçler serinledi!",an&&!an.bitti?"Gemi dönüyor, su geliyor…":an?"Dönüşleri baştan düşün.":S.sel!=null&&(S.iz.length||S.sel>0)?(S.sel+1)+". dönüşten sonra gemi nereye bakar?":hep?"Hepsi bir adada. Dönüşleri bir daha düşün.":"Yengeçler sıcakladı! 1. yengeci bir adaya gönder."),mood:ok?"wow":"happy",hop:z})}};
OYUN.ypus4={sinif:4,spec:F=>Object.assign({},SG),denet(f,i,F){let d=f.bas;const g=[];for(const K of f.kart){K.forEach(q=>{d=mod4(d+q)});g.push(d)}if(new Set(g).size!==g.length)return"aynı ada iki kez";if(f.kart.some(K=>K.some(q=>Math.abs(q)>2)))return"180° üstü dönüş";if(i&&i<4){const e=F[i-1];let s=e.bas;e.kart.forEach(K=>K.forEach(q=>{s=mod4(s+q)}));if(s!==f.bas)return"zincir kopuk"}return null},
  uret(r){const git=(b,K)=>{let d=b;const g=[];K.forEach(L=>{L.forEach(q=>{d=mod4(d+q)});g.push(d)});return g},iyi=(b,K)=>{const g=git(b,K);return new Set(g).size===g.length};let bas=ri(r,0,3);const F=[];
    const H=[()=>sec(r,[[[1],[2]],[[1],[1]],[[2],[1]]]),()=>sec(r,[[[-1],[2],[-1]],[[2],[-1],[2]],[[1],[2],[-1]],[[-1],[-1],[2]]]),()=>sec(r,[[[1,1],[1,2],[-1,-1]],[[2,1],[1,1],[-1,2]],[[-1,-1],[2,-1],[1,1]]]),()=>sec(r,[[[2,-1],[1,2],[-2,1]],[[-1,2],[2,1],[1,-2]],[[1,-2],[-1,2],[2,-1]],[[-2,1],[2,-1],[-1,2]]])];
    const S_=[{t:"90° ve 180° dönüş",q:"Yengeçler serinlemek istiyor. Gemi dönünce hangi adaya bakar? Yengeci o adaya gönder.",hint:"Saat yönü: kuzey, doğu, güney, batı. 90° bir adım, 180° iki adımdır."},{t:"İki yöne dönüş",q:"Gemi üç kez daha dönecek. Her dönüşte hangi adaya bakar? Yengeçleri o adalara gönder.",hint:"Her dönüş, geminin en son baktığı yönden başlar."},
      {t:"Art arda iki dönüş",q:"Gemi artık su sıkmadan önce iki kez dönüyor. Yengeçleri doğru adalara gönder.",hint:"Önce ilk dönüşü yap. İkinci dönüşü vardığın yönden başlat."},{t:"Zıt yönlü iki dönüş",q:"Dönüşler karıştı: biri saat yönünde, öbürü ters yönde. Gemi hangi adaya bakar?",hint:"Zıt yönlü iki dönüş birbirini azaltır. Okların yönüne dikkat et."}];
    H.forEach((h,i)=>{let K,d=0;do{K=h()}while(!iyi(bas,K)&&d++<60);const g=git(bas,K);F.push(Object.assign({bas,kart:K,git:g,a:"ypus4-"+i+"-"+bas+"-"+JSON.stringify(K),ansTxt:g.map(y=>SG_Y[y][0]).join(" → "),celebMs:3200},S_[i]));bas=g[g.length-1]});
    return F.concat([Object.assign(kopya(F[0]),{q:"Yengeçleri suyun geleceği adalara gönder."})])}};
GOREV.ypus4="Geminin dönüşlerini izle, yengeçleri suyun geleceği adaya gönder";
/*sugemisi]*/

/*[yunus*/
// =====================================================================================
// 3) YUNUS AİLESİ (dyaris 1. sınıf 18 Ocak; dyunus2 2. sınıf 3 Ocak; yunus 2. sınıf 25 Ocak; dyunus3 3. sınıf 2 Ocak; dyunus4 4. sınıf 3 Ocak)
//    Denetim: soru adım sayısını veriyordu, üstteki canlı "n adım" sayacı o sayıya gelince Tamam demek yetiyordu (5, 12);
//    yanlışta "halkayı geçti" deniyordu ama halka sahnede yoktu (13).
//    - hedef (can simidi halka ya da bayrak) baştan sahnede; soru adım sayısını vermez, çocuk sayı doğrusundan okur
//    - kart: çocuk adım kartlarını dizer; yol doğruya çizilmez, sayaç yok. Tamam'da yunus kart kart yüzer, yaylar o zaman görünür
//    - halka (yalnız 3. sınıf): adımlar verilir, çocuk halkayı yunusun varacağı sayıya koyar
//    - boy (4. sınıf): adım sayısı sabit, çocuk adım boyunu kurar; yaylar yine Tamam'dan sonra
//    - turlar bağlı: her tur yunusun durduğu sayıdan sürer; rakip kaplumbağa alt kulvarda
// =====================================================================================
// su altı: hafif ışık dalgaları kayar (beklerken de sahne canlı)
const ynBg=(x,W,H,t)=>{denizBg(x,W,H,t);const a=azHareket()?0:1;x.save();x.lineCap="round";x.lineWidth=5;for(let j=0;j<5;j++)for(let i=-1;i<5;i++){const X=i*100+(j%2)*50+((t*.55*a+j*23)%100),Y=22+j*52+Math.sin(t/30*a+i+j)*5,al=.10+.08*Math.sin(t/26*a+i*1.9+j*1.3);x.strokeStyle="rgba(205,244,255,"+al.toFixed(3)+")";x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+15,Y-9,X+30,Y);x.quadraticCurveTo(X+45,Y+9,X+60,Y);x.stroke()}x.restore()};
const YN={W:380,H:330,bg:ynBg,LY:150,
  X(f,v){return clamp(24+(v-f.lo)/(f.hi-f.lo)*332,6,374)},
  kut(f){const D=f.dug,n=D.length,w=n>2?112:150,g=8,x0=(380-n*w-(n-1)*g)/2;return D.map((d,i)=>({d,x:x0+i*(w+g),y:230,w,h:44}))},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.plan=[];S.g=f.bas;S.Lb=f.boy0||0;S.dok=false;S.an=null;S.iz=null;S.okT=null;S.pos=f.bas;S.yon=f.yon||1;
    A.btn(f.tur==="kart"?"↩ Geri al":"↩ Baştan",()=>{if(S.locked||S.an)return;this.sil(S);S.msg=null;if(f.tur==="kart")S.plan.pop();else if(f.tur==="halka"){S.g=f.bas;S.dok=false}else{S.Lb=f.boy0;S.dok=false}ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;
      if(f.tur==="kart"&&!S.plan.length){soyle(S,"Önce adım kartlarını diz.");return}
      if(f.tur==="halka"&&!S.dok){soyle(S,"Önce halkayı yunusun varacağı sayıya koy.");return}
      if(f.tur==="boy"&&!S.dok){soyle(S,"Önce adım boyunu ayarla.");return}
      this.sil(S);let yol=[f.bas];this.adimlar(f,S).forEach(d=>yol.push(yol[yol.length-1]+d));const dal=f.tur==="halka"&&S.g!==f.cev,y=f.cev>f.bas?1:-1,kisa=(f.cev-S.g)*y<0;if(dal)yol=[f.bas,S.g+(kisa?-1:1)*y*34/332*(f.hi-f.lo)];S.an={yol,dal,kisa,t0:S.t,her:dal?70:yol.length<4?40:Math.max(13,Math.min(24,170/yol.length))}},"")},
  sil(S){if(S.iz){S.iz=null;S.pos=S.f.bas}},
  adimlar(f,S){return f.tur==="kart"?S.plan:f.tur==="halka"?f.adim:Array(f.kac).fill(S.Lb)},
  down(p,S,A){const f=S.f;if(S.locked||S.an)return;
    for(const b of this.kut(f)){if(!hit(p,b,2))continue;this.sil(S);S.msg=null;
      if(f.tur==="kart"){if(S.plan.length&&S.plan[S.plan.length-1]===-b.d){S.plan.pop();ses("pop");mesajSil();return}if(S.plan.length>=14){soyle(S,"Kart yeri doldu. Geri al ile düzelt.");return}S.plan.push(b.d)}
      else if(f.tur==="boy"){const v=S.Lb+b.d;if(v<f.boyMin||f.bas+f.kac*v>f.hi){soyle(S,v<f.boyMin?"En kısa adım bu.":"Adımlar çizgiye sığmıyor.");return}S.Lb=v;S.dok=true}
      else{const v=(S.dok?S.g:f.bas)+b.d;if(v<f.lo||v>f.hi){soyle(S,v<f.lo?"Çizginin başı burası.":"Çizginin sonu burası.");return}S.g=v;S.dok=true}
      ses("pop");mesajSil();return}
    if(f.tur==="halka"&&p.y>this.LY-70&&p.y<this.LY+52){this.sil(S);S.g=clamp(Math.round(f.lo+(p.x-24)/332*(f.hi-f.lo)),f.lo,f.hi);S.dok=true;S.msg=null;ses("pop");mesajSil();return}
    soyle(S,f.tur==="halka"?"Sayı doğrusuna dokun, halka oraya gelsin.":f.tur==="boy"?"Alttaki kutularla adım boyunu ayarla.":"Alttaki adım kutularına dokun.")},
  yay(x,f,a,b,col){const xa=this.X(f,a),xb=this.X(f,b),h=Math.min(44,Math.max(12,Math.abs(xb-xa)*.55));x.save();x.strokeStyle=col;x.lineWidth=2.6;x.beginPath();x.moveTo(xa,this.LY-6);x.quadraticCurveTo((xa+xb)/2,this.LY-6-h*2,xb,this.LY-6);x.stroke();x.restore()},
  cip(x,L,col,W){const n=L.length;if(!n){x.save();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=1.6;x.setLineDash([5,5]);x.beginPath();x.roundRect(W/2-90,8,180,28,10);x.stroke();x.restore();return}
    const sat=n>7?2:1,ps=Math.ceil(n/sat),w=Math.min(48,(W-16)/ps-4),X0=(W-ps*(w+4)+4)/2;L.forEach((d,i)=>{const b={x:X0+(i%ps)*(w+4),y:sat>1?4+Math.floor(i/ps)*25:9,w,h:sat>1?22:26};x.save();x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.roundRect(b.x+1,b.y+2,b.w,b.h,8);x.fill();x.fillStyle=col||(d>0?"#ffe27a":"#ffc2b8");x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,8);x.fill();x.restore();yaz(x,d>0?Math.abs(d)+" ▶":"◀ "+Math.abs(d),b.x+b.w/2,b.y+b.h/2+1,12,"#3b2a00","900")})},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,LY=this.LY,kil=kilitli(),X=v=>this.X(f,v),ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.3:1;
    // sayı doğrusu
    x.save();x.strokeStyle="#fff";x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(X(f.lo)-8,LY);x.lineTo(X(f.hi)+8,LY);x.stroke();
    const ar=f.hi-f.lo,cz=ar<=45?1:ar<=120?5:10,kal=ar>200?50:ar<=20?5:10;for(let v=Math.ceil(f.lo/cz)*cz;v<=f.hi;v+=cz){const b=v%kal===0;x.lineWidth=b?2.6:1.6;x.beginPath();x.moveTo(X(v),LY-(b?9:6));x.lineTo(X(v),LY+(b?9:6));x.stroke()}x.restore();
    f.isaret.forEach(q=>{const px=X(q.v);if(q.bayrak)sprG(x,q.bitis?"e_1f3c1":"hr_triangular_flag",px+(q.bitis?0:6),LY-1,q.bitis?30:26);if(q.lab!=null){const sik=q.hedef&&f.isaret.some(o=>o!==q&&o.lab!=null&&Math.abs(X(o.v)-px)<27);if(sik){x.strokeStyle="#ffd85c";x.lineWidth=2;x.beginPath();x.moveTo(px,LY+4);x.lineTo(px,LY+34);x.stroke();hap(x,String(q.lab),px,LY+41,12,"#ffd85c","#22314d")}else if(q.hedef)hap(x,String(q.lab),px,LY+21,12,"#ffd85c","#22314d");else yaz(x,q.lab,px,LY+20,13,"#fff","900")}});
    // üst şerit: dizilen kartlar (kart), verilen adımlar (halka), eşit adımlar (boy)
    if(!ok&&f.grup){const w=118,g=10,n=f.grup.length,x0=(W-n*w-(n-1)*g)/2;f.grup.forEach((t,k)=>{const b={x:x0+k*(w+g),y:8,w,h:30};x.save();x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,9);x.fill();x.fillStyle=k?"#ffb3d1":"#ffe27a";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();x.restore();yaz(x,f.adim[k]>0?t+" ▶":"◀ "+t,b.x+w/2,b.y+16,15,"#3b2a00","900")})}else if(!ok)this.cip(x,this.adimlar(f,S),f.tur==="halka"?"#bfe3ff":null,W);
    // rakip kaplumbağa
    if(f.rakip!=null){const rv=f.rakip0+(f.rakip-f.rakip0)*clamp((S.t-(S.t0||0))/260,0,1);x.save();x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=2;x.setLineDash([6,6]);x.beginPath();x.moveTo(X(f.lo),LY+76);x.lineTo(X(f.hi),LY+76);x.stroke();x.restore();spr(x,"hr_turtle",X(rv),LY+65+Math.sin(S.t/14)*1.5*a,26,{flip:f.rakip>=f.rakip0})}
    // yüzülen yol: yaylar yalnız Tamam'dan sonra
    if(S.iz&&!ok&&S.t-S.iz.t0>110)this.sil(S);const an=S.an;let pv=S.pos,zy=0;
    if(an){const u=(S.t-an.t0)/an.her,i=Math.min(an.yol.length-2,Math.floor(u)),fr=clamp(u-i,0,1),va=an.yol[i],vb=an.yol[i+1];if(!an.dal)for(let k=0;k<=i;k++)this.yay(x,f,an.yol[k],an.yol[k+1],f.grup&&k?"#ffb3d1":"#ffe27a");pv=va+(vb-va)*fr;zy=an.dal?-20*yum(u*3)*(u<.8?1:.6):Math.sin(fr*Math.PI)*Math.min(38,Math.max(10,Math.abs(X(vb)-X(va))*.5));S.yon=vb>=va?1:-1;
      if(u>=an.yol.length-1){const v=an.yol[an.yol.length-1],hed=f.tur==="halka"?S.g:f.cev;S.an=null;S.pos=v;S.iz={yol:an.yol,dal:an.dal,t0:S.t};
        if(!an.dal&&v===hed)bitir(S,A);else{const y=Math.sign(hed-f.bas)||f.yon||1,kisa=an.dal?an.kisa:(v-hed)*y<0,h=f.halka||f.tur==="halka";
          soyle(S,f.tur==="boy"?(kisa?"Bayrağa kaç sayı kaldı? Her adıma kaçar düşer?":"Yunus bayrağı kaç sayı geçti? Her adım ne kadar kısalmalı?"):f.tur==="halka"?"Adımları tek tek say: yunus her adımda hangi sayıya gelir?":kisa?"Yunusla "+(h?"halka":"bayrak")+" arasında kaç sayı kaldı?":"Yunus "+(h?"halkayı":"bayrağı")+" kaç sayı geçti?");A.fail()}}}
    else if(S.iz&&!S.iz.dal)for(let k=0;k<S.iz.yol.length-1;k++)this.yay(x,f,S.iz.yol[k],S.iz.yol[k+1],f.grup?(k?"#ffb3d1":"#ffe27a"):ok?"#b6f5c8":"#ffb27a");
    if(ok&&f.grup)f.grup.forEach((t,k)=>hap(x,t,clamp((X(S.iz.yol[k])+X(S.iz.yol[k+1]))/2,50,330),LY+66+k*27,14,k?"#ffb3d1":"#ffe27a","#22314d"));
    // halka (can simidi): baştan sahnede
    if(f.halka||f.tur==="halka"){const bek=f.tur==="halka"&&!S.dok,hv=f.tur==="halka"?S.g:f.cev,sg=X(f.bas)<190,hx=bek?(sg?346:36):X(hv),hy=bek?80:LY-50,sal=S.iz&&!ok?Math.sin(S.t/5)*2:0;x.save();if(ok){x.fillStyle="rgba(190,255,210,.45)";x.beginPath();x.arc(hx,LY-50,24+Math.sin(z/8)*3,0,PI2);x.fill()}x.restore();spr(x,"e_1f6df",hx+sal,hy+Math.sin(S.t/17)*3*a,34);
      if(bek)hap(x,"?",hx+(sg?-34:34),hy,16,"#7c5cff","#fff");else if(f.tur==="halka"){x.strokeStyle="#c8b6ff";x.lineWidth=2;x.beginPath();x.moveTo(hx,LY+4);x.lineTo(hx,LY+34);x.stroke();hap(x,String(hv),hx,LY+41,13,"#7c5cff","#fff")}}
    if(ok)zy=Math.abs(Math.sin(z/7))*10*Math.max(0,1-z/120);
    spr(x,"hr_dolphin",X(pv),LY-50-zy+Math.sin(S.t/16)*3.5*a,42,{flip:S.yon>0?1:0,rot:S.iz&&!ok?Math.sin(S.t/4)*.08:0});
    if(ok||(!an&&!S.iz))hap(x,String(Math.round(pv)),X(pv),LY-86-zy,13,"#1f5fa8","#fff");
    if(ok){if(f.ozet2){hap(x,f.ozet,W*.26,22,17,"#1f7a55","#fff");hap(x,f.ozet2,W*.72,22,17,"#1f7a55","#fff")}else hap(x,f.ozet,W/2,22,17,"#1f7a55","#fff")}
    else this.kut(f).forEach(b=>{const t=f.tur==="boy"?(b.d>0?"adım uzasın ▶":"◀ adım kısalsın"):(b.d>0?Math.abs(b.d)+" ileri ▶":"◀ "+Math.abs(b.d)+" geri");kutuCiz(x,b,t,b.w<120?13:14)});
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:54,soz:sozSec(S,ok,f.okSoz,an?"Yunus yüzüyor…":f.soz),mood:ok?"wow":"happy",hop:z})}};
const ynTur=o=>{o=Object.assign({isaret:[],celebMs:3000,yon:1},o);o.a="yn-"+o.tur+"-"+o.bas+"-"+o.cev+"-"+(o.adim?o.adim.length:o.kac||0);if(!o.ansTxt)o.ansTxt=o.ozet+(o.ozet2?", sonra "+o.ozet2:"");return o};
const ynBay=(lo,hi,ad,bitis)=>{const L=[];for(let v=Math.ceil(lo/ad)*ad;v<=hi;v+=ad)L.push({v,bayrak:1,lab:v,bitis:bitis===v});return L};
const ynSpec=F=>Object.assign({},YN);
function ynDenet(f,i,F){const t=f.tur==="halka"?f.bas+f.adim.reduce((a,c)=>a+c,0):f.cev;if(t!==f.cev)return"cevap tutmuyor";if(f.cev<f.lo||f.cev>f.hi||f.bas<f.lo||f.bas>f.hi)return"doğru dışı";if(i&&i<4&&F[i-1].cev!==f.bas)return"zincir kopuk";
  if(f.tur==="kart"){const d=f.cev-f.bas,D=f.dug.filter(v=>Math.sign(v)===Math.sign(d)).map(Math.abs).sort((p,q)=>q-p);let k=Math.abs(d),n=0;D.forEach(v=>{n+=Math.floor(k/v);k%=v});if(k)return"kartlarla varılmıyor";if(n>12)return"kart çok "+n;if(/\d/.test(f.q)&&new RegExp("(^|\\D)"+n+" (adım|kart|kez|sayı)").test(f.q))return"soru adım sayısını veriyor"}
  if(f.tur==="boy"&&((f.cev-f.bas)%f.kac||(f.cev-f.bas)/f.kac===f.boy0))return"boy";return null}
// ---- dyaris (1. sınıf): 0–20, birer adım; işaret yok, sözel özet
OYUN.dyaris={sinif:1,spec:ynSpec,denet:ynDenet,uret(r){const F=[0,5,10,15,20].map(v=>({v,bayrak:1,lab:v,bitis:v===20})),s=ri(r,4,6),p1=s+ri(r,3,4),p2=p1-ri(r,2,3),p3=p2+ri(r,5,7),ort={tur:"kart",lo:0,hi:20,isaret:F,dug:[-1,1],soz:"Her kart yunusu bir sayı yüzdürür."};
  const T=(bas,cev,q,t,hint,rk0,rk,halka,lo,hi)=>ynTur(Object.assign({},ort,{lo,hi,isaret:F.filter(z=>z.v>=lo&&z.v<=hi),bas,cev,q,t,hint,halka,rakip0:rk0,rakip:rk,ozet:bas+" sayısından "+Math.abs(cev-bas)+(cev>bas?" ileri: ":" geri: ")+cev,okSoz:halka?"Yunus halkadan geçti!":"Yunus bitişe ulaştı!"}));
  return[T(s,p1,"Yunus kaplumbağayla yarışıyor. Çizgileri say, yunusu halkadan geçir.","İleri sayma","Yunustan halkaya kadar çizgileri parmağınla say.",0,4,1,0,12),
    T(p1,p2,"Dalga halkayı geriye attı. Yunusu geri yüzdür, halkadan geçsin.","Geri sayma","Geri giderken sayılar küçülür. Halka kaç çizgi geride?",4,7,1,0,12),
    T(p2,p3,"Halka şimdi daha uzakta. Kaç adım gerekir? Kartları diz.","İleri sayma","Bayraklar beşer beşer gider. Saymana yardım eder.",7,11,1,2,16),
    T(p3,20,"Bitiş bayrağı 20 sayısında. Yunusu tam bitişe ulaştır.","20'ye kadar sayma","Bitişe kaç çizgi kaldı? Tek tek say.",11,18,0,8,22),
    T(18,14,"Dönüş yarışı: yunusu halkadan geçir.","Geri sayma","Geri giderken sayılar küçülür.",20,16,1,8,20)]}};
GOREV.dyaris="Çizgileri say, kartları diz, yunusu halkadan geçir";
// ---- dyunus2 (2. sınıf): her onluk bir bayrak
OYUN.dyunus2={sinif:2,spec:ynSpec,denet:ynDenet,uret(r){const b1=ri(r,2,8),s=ri(r,1,2)*10+b1,p1=s+ri(r,3,4)*10,p2=p1-20,T=(Math.floor(p2/10)+1)*10,F=ynBay(0,100,10,100),ort={tur:"kart",lo:0,hi:100,isaret:F};
  const oz=(a,c)=>a+(c>a?" + ":" − ")+Math.abs(c-a)+" = "+c;
  return[ynTur(Object.assign({},ort,{t:"Onluk ekleme",bas:s,cev:p1,dug:[-10,10],halka:1,rakip0:0,rakip:15,isaret:F.concat([{v:p1,lab:p1,hedef:1}]),q:"Yunus kaplumbağayla yarışıyor. Onar onar yüzdür, halkadan geçsin.",hint:"Her onluk bir bayrak boyu. Yunusla halka arasında kaç bayrak boyu var?",soz:"Her kart bir bayrak boyu yüzdürür.",ozet:oz(s,p1),okSoz:"Yunus halkadan geçti!"})),
    ynTur(Object.assign({},ort,{t:"Onluk çıkarma",bas:p1,cev:p2,dug:[-10,10],halka:1,rakip0:15,rakip:T-10,isaret:F.concat([{v:p2,lab:p2,hedef:1}]),q:"Akıntı halkayı geriye taşıdı. Yunusu onar onar halkaya götür.",hint:"Geri giderken onluk azalır, birlik aynı kalır.",soz:"Geri gitmek için soldaki kutuya dokun.",ozet:oz(p1,p2),okSoz:"Yunus halkadan geçti!"})),
    ynTur(Object.assign({},ort,{t:"Onluğa tamamlama",bas:p2,cev:T,lo:T-10,hi:T+5,isaret:ynBay(T-10,T,10),dug:[-1,1],rakip0:T-10,rakip:T-6,q:"Sıradaki bayrağa birer birer yüzdür. Kaç birlik gerekir?",hint:"Bayrağa kadar çizgileri say.",soz:"Her kart bir birlik yüzdürür.",ozet:oz(p2,T),okSoz:"Yunus bayrağa ulaştı!"})),
    ynTur(Object.assign({},ort,{t:"Onluk ekleme",bas:T,cev:100,hi:108,dug:[-10,10],rakip0:T-6,rakip:88,q:"Bitiş bayrağı 100'de. Onar onar yüzdür, kaplumbağadan önce ulaş.",hint:"Bitişe kaç bayrak kaldığını say.",soz:"Bitişe kaç bayrak boyu var?",ozet:oz(T,100),okSoz:"Yunus bitişte!"})),
    ynTur(Object.assign({},ort,{t:"Onluk çıkarma",bas:90+b1,cev:50+b1,dug:[-10,10],halka:1,rakip0:60,rakip:80,isaret:F.concat([{v:50+b1,lab:50+b1,hedef:1}]),q:"Dönüş yarışı: yunusu onar onar halkaya götür.",hint:"Kaç bayrak geri?",soz:"Geri gitmek için soldaki kutuya dokun.",ozet:oz(90+b1,50+b1),okSoz:"Yunus halkadan geçti!"}))]}};
GOREV.dyunus2="Her onluk bir bayrak: kartları diz, yunusu halkadan geçir";
// ---- yunus (2. sınıf, Yunus Zıplaması): onluk ve birlik kartları verilir, çocuk halkayı yunusun konacağı sayıya koyar (dyunus2'den ayrı oynanış; rakip yok)
OYUN.yunus={sinif:2,spec:ynSpec,denet:ynDenet,uret(r){for(let k=0;k<900;k++){const s=ri(r,1,2)*10+ri(r,2,5),A=[[ri(r,1,2),ri(r,2,4)],[1,ri(r,5,9)],[ri(r,1,2),ri(r,2,4)],[1,ri(r,5,9)]],p1=s+A[0][0]*10+A[0][1],p2=p1+10+A[1][1],p3=p2-A[2][0]*10-A[2][1],p4=p3-10-A[3][1];
    if(s%10+A[0][1]>9||p1%10+A[1][1]<11||p2>88||p2%10<=A[2][1]||p3%10>=A[3][1]||p4<11||p4%10===0||p4===s||A[0][0]===A[2][0])continue;
    const T=(bas,A,y,q,t,hint)=>{const cev=bas+y*(A[0]*10+A[1]),e=y>0?ri(r,8,17):ri(r,8,17),lo=Math.max(0,Math.floor((Math.min(bas,cev)-(y<0?e:3))/10)*10),hi=Math.ceil((Math.max(bas,cev)+(y>0?e:3))/10)*10;return ynTur({tur:"halka",yon:y,t,q,hint,bas,cev,lo,hi,adim:[y*A[0]*10,y*A[1]],grup:[A[0]+" onluk",A[1]+" birlik"],dug:[-1,1],isaret:ynBay(lo,hi,10),soz:"Doğruya dokun, halka oraya gelsin.",ozet:bas+(y>0?" + ":" − ")+Math.abs(cev-bas)+" = "+cev,okSoz:"Yunus halkadan zıpladı!"})};
    return[T(s,A[0],1,"Yunus üstteki kartlar kadar ileri zıplayacak. Halkayı konacağı sayıya koy.","Zihinden toplama","Yunus "+s+" sayısında. Onluklar onu nereye götürür?"),
      T(p1,A[1],1,"Yeni kartlar geldi, yunus yine ileri gidiyor. Halka hangi sayıda beklemeli?","Onluğu geçen toplama","Önce onluğu ekle. Birlikleri eklerken "+ek(Math.ceil((p1+10)/10)*10,"i")+" geçeceksin."),
      T(p2,A[2],-1,"Akıntı ters döndü, yunus geri zıplayacak. Halkayı konacağı sayıya koy.","Zihinden çıkarma","Yunus "+p2+" sayısında. Geri giderken onluklar onu nereye götürür?"),
      T(p3,A[3],-1,"Son zıplayış da geriye. Halkayı doğru yere koy, yunus içinden geçsin.","Onluğu geçen çıkarma","Önce onluğu çıkar. Birlikleri çıkarırken "+ek(Math.floor((p3-10)/10)*10,"in")+" gerisine geçeceksin."),
      T(p4,[2,ri(r,2,4)],1,"Yunus bir kez daha zıplıyor. Halkayı konacağı sayıya koy.","Zihinden toplama","Önce onluk, sonra birlik.")]}
  throw new Error("yunus üretilemedi")}};
GOREV.yunus="Kartlardaki onluk ve birliği hesapla, halkayı doğru sayıya koy";
// ---- dyunus3 (3. sınıf, Çarpım Yarışı): adımlar verilir, halka varılacak sayıya konur; 3. turda bölmeye geçiş
OYUN.dyunus3={sinif:3,spec:ynSpec,denet:ynDenet,uret(r){const Zc=sec(r,[[[3,4],[4,3],[6,4],[8,3]],[[4,3],[6,3],[5,3],[9,4]],[[2,6],[3,4],[8,4],[7,4]],[[3,6],[9,2],[6,3],[9,3]],[[4,4],[8,2],[8,3],[7,3]]]),F=ynBay(0,90,10,90),rk=[20,40,60,80];let p=0;
  const out=Zc.map((q,i)=>{const b=q[0],k=q[1],bas=p,cev=p+b*k;p=cev;const ort={lo:0,hi:90,bas,cev,rakip0:i?rk[i-1]:0,rakip:rk[i]=bas+[6,5,7,6][i],ozet:k+" × "+b+" = "+k*b,ozet2:i?bas+" + "+k*b+" = "+cev:null};
    if(i===2)return ynTur(Object.assign(ort,{tur:"kart",t:"Bölmeye geçiş",dug:[-b,b],isaret:F.concat([{v:cev,lab:cev,hedef:1,bayrak:0}]),halka:1,q:"Halka "+cev+" sayısında. Yunus "+ek(b,"er")+" yüzüyor. İleri ya da geri git, halkaya varacak kadar kart diz.",hint:"Halkaya kaç sayı kaldı? İçinde kaç tane "+b+" var?",soz:"Her kart "+b+" sayı ilerletir.",okSoz:"Yunus halkadan geçti!"}));
    return ynTur(Object.assign(ort,{tur:"halka",t:"Çarpım tablosu",adim:Array(k).fill(b),dug:[-1,1],isaret:F,q:i===0?"Yunus üstteki adımları atacak. Halkayı varacağı sayıya koy.":i===1?"Adımlar uzadı. Yunus durduğu yerden sürecek. Halkayı yeni yerine koy.":"Son adımlar geldi. Halkayı yunusun varacağı sayıya koy.",hint:i===0?"Adımları ritmik say: "+b+", "+2*b+" diye git.":(i===1?"Yunus "+bas+" sayısında. Kaç tane "+b+" ekleyeceksin?":k+" tane "+b+" kaç eder? Sonucu "+ek(bas,"e")+" ekle."),soz:"Doğruya dokun, halka oraya gelsin.",okSoz:"Yunus halkadan geçti!"}))});
  const b5=ri(r,6,9),k5=ri(r,3,5);out.push(ynTur({tur:"halka",t:"Çarpım tablosu",lo:0,hi:90,bas:0,cev:b5*k5,adim:Array(k5).fill(b5),dug:[-1,1],isaret:F,rakip0:0,rakip:30,q:"Yeni yarış: halkayı yunusun varacağı sayıya koy.",hint:"Adımları ritmik say.",soz:"Doğruya dokun, halka oraya gelsin.",ozet:k5+" × "+b5+" = "+b5*k5,okSoz:"Yunus halkadan geçti!"}));return out}};
GOREV.dyunus3="Adımları çarp, halkayı yunusun varacağı sayıya koy";
// ---- dyunus4 (4. sınıf, Bölme Yarışı): geriye eşit adımlar (kart sayısı = bölüm), sonra eşit adım boyu; turlar zincir
OYUN.dyunus4={sinif:4,spec:ynSpec,denet:ynDenet,uret(r){const Mq=sec(r,[[24,4],[24,6],[36,4],[36,6],[48,6]]),M=Mq[0],d2=Mq[1],d1=ri(r,7,9),k1=(k=>k===M/d2?k-1:k)(ri(r,3,Math.min(5,Math.floor((90-M)/d1)))),P1=M+d1*k1,n3=ri(r,2,3),L3=ri(r,4,6)*10,T3=n3*L3,n4=ri(r,3,4),L4=ri(r,6,8)*10===L3?70:ri(r,7,8)*10,T4=T3+n4*L4,d5=ri(r,6,9),q5=ri(r,7,9),F=ynBay(0,90,10).map(z=>({v:z.v,lab:z.v})),hi=Math.ceil((T4+40)/50)*50;
  const G=(bas,cev,d,q,hint,rk0,rk1,ad)=>ynTur({tur:"kart",yon:-1,t:"Bölme tablosu",q,hint,bas,cev,lo:0,hi:90,dug:[-d,d],isaret:F.filter(z=>z.v!==cev).concat([{v:cev,lab:cev,hedef:1,bayrak:1,bitis:cev===0}]),rakip0:rk0,rakip:rk1,soz:"Her kart "+d+" sayı geri götürür.",ozet:(bas-cev)+" ÷ "+d+" = "+(bas-cev)/d,okSoz:"Yunus "+ad+" ilk vardı!"});
  const P=(bas,n,L,q,hint,rk0,rk1)=>ynTur({tur:"boy",t:"Onlukları bölme",q,hint,bas,cev:bas+n*L,kac:n,boy0:10,boyMin:10,lo:0,hi,dug:[-10,10],isaret:[{v:0,lab:0},{v:bas,lab:bas},{v:bas+n*L,bayrak:1,lab:bas+n*L,hedef:1}].filter((z,i)=>i!==1||bas>0),rakip0:rk0,rakip:rk1,soz:"Üstteki kartlar adım boyunu gösterir.",ozet:n*L+" ÷ "+n+" = "+L,okSoz:"Yunus tam bayrağa kondu!"});
  return[G(P1,M,d1,"Yunus "+ek(d1,"er")+" geri yüzüyor. Bayrağa varacak kartları diz.","Bayrağa kaç sayı var? İçinde kaç tane "+d1+" var?",90,M+20,"bayrağa"),
    G(M,0,d2,"Bitiş sıfırda. Yunus şimdi "+ek(d2,"er")+" geri yüzüyor. Kaç kart gerekir?",d2+" ile hangi sayı çarpılınca "+M+" eder?",M+20,6,"bitişe"),
    P(0,n3,L3,"Dönüş yolu: yunus bayrağa "+n3+" eşit adımda varacak. Adım boyunu ayarla.","Önce sıfırı ayır, böl, sonra sıfırı geri koy.",0,Math.round(T3*.6)),
    P(T3,n4,L4,"Yeni bayrağa "+n4+" eşit adımda varacak. Aradaki yolu bul, adım boyunu kur.","Önce iki sayı arasındaki uzaklığı bul, sonra adım sayısına böl.",Math.round(T3*.6),Math.round(T3+(T4-T3)*.7)),
    ynTur({tur:"kart",yon:-1,t:"Bölme tablosu",q:"Yeni yarış: yunusu "+ek(d5,"er")+" geri yüzdür, sıfıra ulaştır.",hint:d5+" ile hangi sayı çarpılınca "+d5*q5+" eder?",bas:d5*q5,cev:0,lo:0,hi:90,dug:[-d5,d5],isaret:F.concat([{v:0,lab:0,hedef:1}]),rakip0:90,rakip:20,soz:"Her kart "+d5+" sayı geri götürür.",ozet:d5*q5+" ÷ "+d5+" = "+q5,okSoz:"Yunus bitişte!"})]}};
GOREV.dyunus4="Eşit adımlarla böl: kartları diz, adım boyunu kur";
// aynı söz art arda gelmesin: tura göre ayrı yönerge ve bitiş sözü (boş olan eskisi gibi kalır)
const TUR_SOZ={"yunus": {"soz": ["Doğruya dokun, halka oraya gelsin.", "Halka nereye gelsin?", "Doğruya dokun.", "Halka nereye gelsin?"], "okSoz": ["Yunus halkadan zıpladı!", "Tam halkanın içinden!", "Geriye de zıpladı!", "Son zıplayış da tamam!"]}, "dyunus3": {"soz": ["", "Halka nereye gelsin?", "", ""], "okSoz": ["", "Uzun adımlar da tamam!", "Kartlar halkaya yetti!", "Son halkadan da geçti!"]}, "dyaris": {"soz": ["", "Geri gitmek için soldaki kutuya dokun.", "Her kart bir sayı.", "Bitişe kaç kart gerekir?"], "okSoz": ["", "Geri yüzdü, halkadan geçti!", "Uzaktaki halkadan da geçti!", ""]}, "dyunus2": {"okSoz": ["", "Geri yüzdü, halkadan geçti!", "", ""]}, "dyunus4": {"soz": ["", "", "", "Adım boyunu ayarla."], "okSoz": ["", "", "", "Eşit adımlarla bayrağa vardı!"]}};
Object.keys(TUR_SOZ).forEach(id=>{const u=OYUN[id].uret;OYUN[id].uret=function(){const F=u.apply(this,arguments);F.slice(0,4).forEach((f,i)=>{for(const k in TUR_SOZ[id])if(TUR_SOZ[id][k][i])f[k]=TUR_SOZ[id][k][i]});return F}});
/*yunus]*/

// =====================================================================================
// SON) KAYIT: turlar yalnız oyun açılırken (startPlay sürerken) verilir; gün sırası hesabına girmez
// =====================================================================================
const ocakMi=ds=>String(ds||"").slice(5,7)==="01";
const benim=(g,ds,id)=>{const o=OYUN[id];return !!(o&&!Z.kapali[id]&&ocakMi(ds)&&+g===o.sinif)};
const ONB={};
function turlar(g,ds,id){const key=g+"|"+ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|zb10"));for(let i=0;i<5;i++)r();const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length<5)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._zb10=id;f.keepOrder=1;f.lvl=["E","E","N","N","F"][i];if(f.celebMs==null)f.celebMs=3000});ONB[key]=JSON.stringify(F)}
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
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._zb10===id)}catch(e){}
    if(bizim){try{try{if(window.zb2&&window.zb2.BOS_TAMAM)delete window.zb2.BOS_TAMAM[id]}catch(_){} // boş Tamam'ı sahne kendisi karşılar
        const sp=guvenli(OYUN[id].spec(game.facts.filter(f=>f&&f._zb10===id)),id);return sbEngine(sp)(area)}
      catch(e){zbErr("motor "+id,e);Z.kapali[id]=1;try{area.innerHTML="";game.facts=dailyFacts2(store.grade,game.date,id)}catch(_){}}}
    return eski.call(this,area)}});
}catch(e){zbErr("katman",e)}
})();
