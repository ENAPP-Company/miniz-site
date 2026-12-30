/* =====================================================================================
   SAYIGO · DÜZELTİCİ 2 KATMANI · tarama_zb11.js (25 Aralık 2026)
   Bağımsız Denetçi'nin geri çevirdiği Ocak oyunlarının düzeltilmiş hâli (OYUN_CERCEVESI.md, 20 madde):
     bhar1–4, ksif1–4, dkatla. Hangisinin bittiği duzelt2/KANIT.md'de.
   Kurallar: tek IIFE, tek global (window.zb11Oyun), hata olursa eski oyun aynen çalışır; kapali[id]=1 oyunu eski hâliyle açar.
   Sayfaya tarama_zb1..zb9'dan SONRA yüklenir; başka oyuna dokunmaz.
   Yöntem: yeni turlar YALNIZ oyun açılırken (startPlay sürerken) ilk 4 tura konur; 5. tur (final) olduğu gibi kalır.
   Gün sırası (gameForDate, setFor) hesabı bu katmanı hiç görmez.
   ===================================================================================== */
;(function(){
"use strict";
if(window.zb11Oyun)return; /* script etiketinin kimliği zbk11 olmalı; window.zb11 adı kullanılmaz */
const Z=window.zb11Oyun={surum:"25.12-1",hata:[],kapali:{}};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("zb11 "+yer,e)}catch(_){}};
try{
if(typeof ENGINES==="undefined"||typeof sbEngine!=="function"||typeof dailyFacts2!=="function"||typeof startPlay!=="function"||typeof rng!=="function")throw new Error("çekirdek bulunamadı");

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
function balon(x,bx,cy,t,maxW,yon,fs){if(!t)return;fs=fs||14;x.save();x.font="800 "+fs+"px Nunito, sans-serif";const L=satirlar(x,t,maxW-22).slice(0,3);const bw=Math.min(maxW,Math.max.apply(null,L.map(s=>x.measureText(s).width))+22),lh=Math.max(fs,17)+1,bh=L.length*lh+10;const X=yon==="sag"?bx-bw:bx,y0=cy-bh/2;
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
const OYUN={}; // id -> {sinif, uret(r,ds)->en az 4 tur, spec(F)->sbEngine tanımı, denet(f,i,F)->null ya da kusur}
const GOREV={}; // id -> ana ekrandaki tek satırlık görev yazısı
const ocakMi=ds=>String(ds||"").slice(5,7)==="01";
const benim=(g,ds,id)=>{const o=OYUN[id];return !!(o&&!Z.kapali[id]&&ocakMi(ds)&&+g===o.sinif)};
const kopya=v=>JSON.parse(JSON.stringify(v));
const ONB={};
function turlar(g,ds,id){const key=g+"|"+ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|zb11"));for(let i=0;i<5;i++)r();const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length<4)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._zb11=id;f.keepOrder=1;f.lvl=["E","E","N","N","F"][i];if(f.celebMs==null)f.celebMs=2800});ONB[key]=JSON.stringify(F)}
  return JSON.parse(ONB[key])}
Z.turlar=turlar;
// sbEngine tanımını güvenli sar: çizim/dokunma hatası oyunu dondurmasın
function guvenli(sp,id){const o=Object.assign({},sp);["init","down","move","up","draw"].forEach(k=>{if(typeof sp[k]!=="function")return;o[k]=function(){try{return sp[k].apply(o,arguments)}catch(e){if(!o._hataSay){o._hataSay=1;zbErr(id+"."+k,e)}}}});
  // saat: motor S.t'yi her karede 1 artırır; yavaş ya da 120 Hz ekranda hareketler hep saniyede 60 adım sürsün diye gerçek süreye göre düzeltilir
  const ciz=o.draw;let son=0,art=0;if(ciz)o.draw=function(x,S,A){const n=performance.now(),dt=son?Math.min(130,n-son):16.7;son=n;art+=dt*.06;const k=Math.floor(art+.02);art=Math.max(0,art-k);S.t+=k-1;return ciz.call(o,x,S,A)};
  return o}
// yumuşak ara değer
const ara=(a,b,u)=>a+(b-a)*u;
// yanlış hâl: kilit açılana kadar durur; kilit yoksa (5. denemeden sonra) kısa süre gösterilir
const yanBitti=(S,Y)=>!!Y&&!kilitli()&&(Y.k||S.t-Y.t>150);
// A.done(): canlandırmanın sonunda, çizim içinden çağrılınca motor ikinci bir Tamam istemesin
const bitir=(S,A)=>{S.lastOk=S.t;A.done()};
// ---- renkli bayrak: Fluent bayrağın yalnız kumaşı boyanır, direk ahşap kalır
const BYR={kirmizi:null,sari:46,yesil:140,mor:268,turuncu:24,mavi:222},BYRC={};
function bayrakRes(ad){if(BYRC[ad])return BYRC[ad];const im=IM("hr_triangular_flag")||IM("e_1f6a9");if(!im)return null;if(BYR[ad]==null)return BYRC[ad]=im;
  try{const n=160,c=document.createElement("canvas");c.width=c.height=n;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0,n,n);const D=x.getImageData(0,0,n,n),d=D.data;
    for(let i=0;i<d.length;i+=4){if(d[i+3]<6)continue;const q=rgb2hsl(d[i],d[i+1],d[i+2]);if(q[1]>.35&&(q[0]>.86||q[0]<.02)){const sar=ad==="sari",v=hsl2rgb(BYR[ad]/360,clamp(q[1]*(sar?1.15:1),0,1),clamp(sar?q[2]*.9+.08:ad==="yesil"?q[2]*.72:ad==="mavi"?q[2]*.95:q[2],0,1));d[i]=v[0];d[i+1]=v[1];d[i+2]=v[2]}}
    x.putImageData(D,0,0);return BYRC[ad]=c}catch(e){zbErr("bayrak "+ad,e);return BYRC[ad]=im}}
// direğin dibi (bx,gy) noktasında durur; h: boy, rot: devrilme açısı
function bayrakCiz(x,ad,bx,gy,h,o){o=o||{};const im=bayrakRes(ad);if(!im)return;const b=VB.byr||(VB.byr=olcKutu(IM("hr_triangular_flag")||im)),iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,sc=h/(b.h*ih),dw=iw*sc,dh=ih*sc;
  x.save();x.translate(bx,gy);if(o.rot)x.rotate(o.rot);if(o.al!=null)x.globalAlpha*=o.al;x.drawImage(im,-b.x*dw-h*.07,-(b.y+b.h)*dh,dw,dh);x.restore()}
// ---- hazine sandığı (elle çizim: kasa, altın bant, kilit). acik: kapak açık; bos: içi boş, ışıltısız
function sandikCiz(x,cx,by,w,acik,t,bos){const h=w*.5,L=cx-w/2,top=by-h;x.save();
  if(acik){if(!bos){const gl=x.createRadialGradient(cx,top,2,cx,top,w*.8);gl.addColorStop(0,"rgba(255,236,140,"+(.6+.25*Math.sin(t/10))+")");gl.addColorStop(1,"rgba(255,236,140,0)");x.fillStyle=gl;x.beginPath();x.arc(cx,top,w*.8,0,PI2);x.fill()}
    x.fillStyle="#5a2c0c";x.beginPath();x.moveTo(L+2,top+2);x.lineTo(L-1,top-h*.55);x.quadraticCurveTo(cx,top-h*.95,L+w+1,top-h*.55);x.lineTo(L+w-2,top+2);x.closePath();x.fill();x.strokeStyle="#f2b705";x.lineWidth=w*.07;x.stroke();
    if(!bos){x.fillStyle="#ffd24a";for(let k=0;k<4;k++){x.beginPath();x.arc(L+w*(.2+k*.2),top+1,w*.09,0,PI2);x.fill()}}}
  const g=x.createLinearGradient(0,top,0,by);g.addColorStop(0,"#b5651d");g.addColorStop(1,"#6b3510");x.fillStyle=g;x.beginPath();x.roundRect(L,top,w,h,w*.06);x.fill();
  if(!acik){x.fillStyle="#94501a";x.beginPath();x.moveTo(L,top+1);x.bezierCurveTo(L,top-h*.75,L+w,top-h*.75,L+w,top+1);x.closePath();x.fill();x.strokeStyle="#f2b705";x.lineWidth=w*.07;x.beginPath();x.moveTo(L,top+1);x.bezierCurveTo(L,top-h*.75,L+w,top-h*.75,L+w,top+1);x.stroke();x.fillStyle="#f2b705";x.fillRect(L+w*.2,top-h*.5,w*.09,h*.5);x.fillRect(L+w*.71,top-h*.5,w*.09,h*.5)}
  x.fillStyle="#f2b705";x.fillRect(L,top,w,h*.16);x.fillRect(L+w*.2,top,w*.09,h);x.fillRect(L+w*.71,top,w*.09,h);[[L,by,1,-1],[L+w,by,-1,-1]].forEach(k=>{x.beginPath();x.moveTo(k[0],k[1]);x.lineTo(k[0]+k[2]*w*.17,k[1]);x.lineTo(k[0],k[1]+k[3]*h*.34);x.closePath();x.fill()});
  x.fillStyle="#ffe27a";x.strokeStyle="#8a5a00";x.lineWidth=1;x.beginPath();x.roundRect(cx-w*.1,top+h*.06,w*.2,h*.44,3);x.fill();x.stroke();x.fillStyle="#5a2c0c";x.beginPath();x.arc(cx,top+h*.24,w*.04,0,PI2);x.fill();x.fillRect(cx-w*.015,top+h*.24,w*.03,h*.16);x.restore()}
/*[bhar*/
// =====================================================================================
// 1) BATIK GEMİ HARİTASI (bhar1–4: 7, 9, 8, 9 Ocak). Barış abinin isteği korunur: kartlar, eksenli harita, sandık, harf, gizli kelime.
//    Denetçi'nin bulduğu kusur: her dokunuş anında yargılanıyordu, kareler sırayla denenerek bitiyordu. Yenilikler:
//    - her kartın kendi renginde bayrağı var; çocuk bayrağı karttaki kareye DİKER, hiçbir şey belli olmaz; sandıklar Tamam'da açılır
//    - Tamam'da kartın canlısı (2–4. sınıfta harfi) eksenden yukarı, kare kare bayrağa tırmanır; geçtiği satırın sayısı yanar
//      doğruysa sandık açılır, harf çıkar, gizli kelimeye uçar; yanlışsa bayrak devrilir ve karenin gerçek adresi üstünde yazar
//    - turlar tek harita: harita yeni sütunlarla büyür, önceki turun sandıkları yerinde kalır, ıslanan sayılar silinir; her kelime batık gemiyi yükseltir
//    - 2. sınıfta satırlar beşer, 3. sınıfta 6–9'ar, 4. sınıfta 125/150'şer; silinen sayıyı çocuk artıştan bulur (KARAR: BH_PLAN.adim=[1] eski 1-2-3'e döner)
// =====================================================================================
const BH_CAN=[["hr_fish","balık"],["hr_crab","yengeç"],["hr_turtle","kaplumbağa"],["hr_jellyfish","denizanası"],["hr_dolphin","yunus"]],BH_HARF="ABCDEF",BH_BUL=["Balığı","Yengeci","Kaplumbağayı","Denizanasını","Yunusu"];
const BH_REN=["kirmizi","sari","yesil","mor","turuncu","mavi"],BH_RAD=["Kırmızı","Sarı","Yeşil","Mor","Turuncu","Mavi"],BH_HEX=["#e5485d","#d99a00","#23994f","#7c4ddb","#ea6a12","#2563c9"];
const BH_KEL={3:["KUM","SAL","ADA","KOY","BOT","SİS","DİP"],4:["İNCİ","GEMİ","ÇIPA","KAYA","KIYI","OLTA"],5:["DALGA","YOSUN","LİMAN","FENER","DENİZ","MİDYE","BALIK"],6:["HAZİNE","PUSULA","KAPTAN","MERCAN","YENGEÇ","SANDAL"]};
const BH_SUS=["hr_palm_tree","hr_sailboat","e_1f6df","e_1faa8","hr_palm_tree","hr_sailboat"];
// tur başına: C sütun, k kart, sil silinen satır sayıları (alttan 1), harf silinen sütun harfleri (0'dan)
const BH_PLAN={1:{R:4,adim:[1],T:[{C:3,k:3,sil:[],harf:[]},{C:4,k:3,sil:[],harf:[]},{C:5,k:4,sil:[3],harf:[]},{C:5,k:4,sil:[2,3],harf:[]}]},
  2:{R:5,adim:[5],T:[{C:4,k:3,sil:[],harf:[]},{C:5,k:3,sil:[3],harf:[]},{C:6,k:4,sil:[3,4],harf:[]},{C:6,k:5,sil:[3,4,5],harf:[]}]},
  3:{R:5,adim:[6,7,8,9],T:[{C:4,k:4,sil:[3],harf:[]},{C:5,k:4,sil:[1,3],harf:[]},{C:6,k:5,sil:[1,3,5],harf:[]},{C:6,k:5,sil:[1,3,5],harf:[2,4]}]},
  4:{R:5,adim:[125,150],T:[{C:5,k:4,sil:[1,4],harf:[]},{C:6,k:5,sil:[1,3,4],harf:[]},{C:6,k:5,sil:[1,3,4],harf:[3]},{C:6,k:6,sil:[1,3,4],harf:[2,3]}]}};
const BH_SORU={1:["Hazineyi bulalım! Karttaki canlıyı bul. Kartta yazan sayı kadar yukarı çık ve bayrağı yerleştir.","Harita büyüdü! Her bayrağı kartındaki kareye dik, gizli kelimeyi bul.","Harita ıslandı, bir sayı silindi. Kareleri say, bayrakları kartlardaki yere dik.","Bir sayı daha silindi. Bayrakları dik, son kelimeyle gemiyi su üstüne çıkar."],
  2:["Batık geminin sandıklarını bulalım. Bayrağı karttaki harfle sayının buluştuğu kareye dik.","Harita büyüdü ama bir sayı silindi. Sayılar beşer artıyor, bayrakları dik.","İki sayı silindi. Sayıların nasıl arttığına bak, dört bayrağı karesine dik.","Haritada yalnız iki sayı kaldı. Beş bayrağı dik, gemiyi su üstüne çıkar."],
  3:["Batık geminin sandıklarını bulalım. Sayılar eşit artıyor, her bayrağı kartındaki kareye dik.","Harita büyüdü, bir sayı daha silindi. Eksik sayıları düşün, bayrakları kartlardaki karelere dik.","Haritada yalnız iki sayı kaldı. Öbür sayıları kendin bul, beş bayrağı karesine dik.","Şimdi harfler de silindi. Beş bayrağı doğru kareye dik, gemiyi su üstüne çıkar."],
  4:["Batık geminin sandıklarını bul. Sayılar eşit artıyor, silinenleri düşün, bayrakları dik.","Haritada yalnız iki sayı kaldı. Aradaki artışı bul, bayrakları kartlardaki karelere dik.","Bir harf de silindi. Beş bayrağı kartlardaki karelere dik, gizli kelimeyi bul.","Son kelime altı harfli. Altı bayrağı karesine dik, gemiyi su üstüne çıkar."]};
const BH_IPUCU={1:["Karttaki canlıyı altta bul. Oradan sayı kadar kare yukarı say.","Önce canlıyı bul, sonra kareleri 1, 2, 3 diye yukarı say.","Silinen sayının yerinde de bir kare var, onu da say.","Canlının hemen üstündeki kare 1. Oradan yukarı say."],
  2:["Önce harfi altta bul. Yukarı çık, sayının hizasında dur.","En alttan başla, beşer beşer yukarı say.","Görünen sayılardan başla, beşer beşer yukarı devam et.","Her kare bir öncekinden 5 fazla. Yukarı doğru saymaya devam et."],
  3:["Bir kare yukarı çıkınca sayı kaç artıyor? Aynı kadar say.","Üst üste görünen iki sayının farkını bul. Her karede o kadar artar.","Görünen iki sayının arasında bir kare daha var. Farkı ikiye böl.","Harfler sırayla gider. Silinen harfi iki yanındaki harflerden bul."],
  4:["Alt alta görünen iki sayının farkını bul. Her karede o kadar artar.","Bir görünen sayıdan öbürüne üç kare çıkılıyor. Farkı üçe böl.","Önce bir karedeki artışı bul. Silinen harfi sırasından bul.","Farkı üç kareye eşit böl. Harfleri A'dan başlayarak say."]};
function bhGun(g){return function(r){const P=BH_PLAN[g],R=P.R,adim=sec(r,P.adim),kod=(c,n)=>c*10+n;
  for(let den=0;den<60;den++){const dolu=new Set(),sus=[],C1=P.T[0].C,gemi=[ri(r,0,C1-1),ri(r,2,R-1)];dolu.add(kod(gemi[0],gemi[1]));let si=0;
    const susEkle=(c0,c1)=>{for(let d=0;d<60;d++){const c=ri(r,c0,c1-1),n=ri(r,1,R);if(dolu.has(kod(c,n)))continue;dolu.add(kod(c,n));sus.push([c,n,BH_SUS[si++%BH_SUS.length]]);return}};
    susEkle(0,C1);let oc=C1;P.T.forEach(T=>{if(T.C>oc){susEkle(oc,T.C);oc=T.C}});if(g>2)susEkle(0,C1);
    const kul=new Set(),eski=[],out=[];let C0=P.T[0].C,tamam=true,son=[]; // eski: günün bütün sandıkları (yenisi üstüne gelmez), son: haritada görünen önceki turun sandıkları
    P.T.forEach((T,i)=>{if(!tamam)return;let w=null;for(let d=0;d<60;d++){w=sec(r,BH_KEL[T.k]);if(!kul.has(w))break}kul.add(w);
      const aday=[];for(let c=0;c<T.C;c++)for(let n=1;n<=R;n++)if(!dolu.has(kod(c,n))&&!eski.some(q=>q[0]===c&&q[1]===n))aday.push([c,n]);
      let hed=null;for(let d=0;d<400&&!hed;d++){const L=karis(r,aday).slice(0,T.k),sut=new Set(L.map(q=>q[0])),sat=new Set(L.map(q=>q[1]));if(L.length<T.k||sut.size<Math.min(T.k,3)||sat.size<Math.min(T.k-1,3))continue;
        if(T.sil.length&&(L.filter(q=>T.sil.includes(q[1])).length<Math.ceil(T.k/2)||new Set(L.filter(q=>T.sil.includes(q[1])).map(q=>q[1])).size<Math.min(2,T.sil.length)))continue;
        if(T.harf.length&&new Set(L.filter(q=>T.harf.includes(q[0])).map(q=>q[0])).size<T.harf.length)continue;
        if(T.C>C0&&!L.some(q=>q[0]>=C0))continue;
        // elemeyle bulunmasın: her sandığın sütununda ve satırında görünürde en az bir boş kare daha olsun
        const bosMu=(c,n)=>!dolu.has(kod(c,n))&&!son.some(q=>q[0]===c&&q[1]===n);if(!L.every(q=>{let a=0,b=0;for(let n=1;n<=R;n++)if(bosMu(q[0],n))a++;for(let c=0;c<T.C;c++)if(bosMu(c,q[1]))b++;return a>1&&b>1}))continue;
        const ix=L.map(q=>(R-q[1])*T.C+q[0]);if(ix.every((v,k)=>!k||v>ix[k-1])||ix.every((v,k)=>!k||v<ix[k-1]))continue;hed=L}
      if(!hed){tamam=false;return}
      const ix=q=>(R-q[1])*T.C+q[0];
      out.push({R,C:T.C,C0,ikon:g===1?1:0,adim,sil:T.sil,harf:T.harf,hedef:hed.map(ix),eski:son.map(ix),sus:sus.filter(q=>q[0]<T.C).map(q=>[ix(q),q[2]]),gemi:ix(gemi),gs:i,kel:w,
        a:"harita-"+hed.map(ix).join("."),t:"Haritada yer bulma",q:BH_SORU[g][i],hint:BH_IPUCU[g][i],gir:T.C>C0?"Haritanın yeni parçası geldi!":"",ansTxt:"Gizli kelime: "+w,celebMs:3000});
      hed.forEach(q=>eski.push(q));son=hed;C0=T.C});
    if(tamam)return out}
  throw new Error("harita kurulamadı")}}
// batan gemi: lev 0 yan yatmış ve batık, 1 su üstünde
function batikCiz(x,b,lev,t,a){const cx=b.x+b.w/2,su=b.y+b.h*.7,s=b.w*.74;x.save();x.beginPath();x.roundRect(b.x+1.5,b.y+1.5,b.w-3,b.h-3,5);x.clip();
  spr(x,"e_1f6a2",cx,su-s*.34+(1-lev)*s*.36,s,{rot:-(1-lev)*.5+Math.sin(t*.05)*.09*a});
  const dal=(y,f)=>{x.beginPath();x.moveTo(b.x,y+Math.sin(t*.05+f)*1.5*a);for(let k=1;k<=4;k++)x.quadraticCurveTo(b.x+(k-.5)*b.w/4,y+(k%2?-3.5:3.5)+Math.sin(t*.05+f+k)*1.5*a,b.x+k*b.w/4,y)};
  dal(su,0);x.lineTo(b.x+b.w,b.y+b.h);x.lineTo(b.x,b.y+b.h);x.closePath();x.fillStyle="rgba(74,158,205,.86)";x.fill();dal(su,0);x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=1.8;x.stroke();
  if(lev<1){x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=1.2;for(let k=0;k<3;k++){const p=((t*.012+k*.37)%1);x.beginPath();x.arc(b.x+b.w*(.22+k*.27),b.y+b.h*(.95-p*.5),1.6+k*.6,0,PI2);x.stroke()}}
  x.restore()}
const BH={W:380,H:398,ADM:9,
  boy(f){return f.R>4?43:52},sol(f){return f.ikon?38:40},
  // u: haritanın büyümesi (0 önceki turun boyu, 1 bu turun boyu)
  geo(f,A,u){const cs=this.boy(f),w=(u==null?f.C:ara(f.C0,f.C,u))*cs,h=f.R*cs,sol=this.sol(f);return{x:(A.W-(sol+w+10))/2+sol,y:66,cs,w,h}},
  buyu(S){return S.f.C0<S.f.C?yum((S.t-S.bas)/50):1},
  kutu(f,A,c,u){const G=this.geo(f,A,u);return{x:G.x+(c%f.C)*G.cs,y:G.y+Math.floor(c/f.C)*G.cs,w:G.cs,h:G.cs}},
  sut(f,c){return c%f.C},sat(f,c){return f.R-Math.floor(c/f.C)},
  ad(f,c){return f.ikon?BH_CAN[this.sut(f,c)][1]+" "+this.sat(f,c):BH_HARF[this.sut(f,c)]+this.sat(f,c)*f.adim},
  kart(f,A,i){const n=f.hedef.length,gap=n>5?4:6,w=Math.min(f.ikon?87:n>5?58:66,(A.W-10-(n-1)*gap)/n);return{x:(A.W-n*w-(n-1)*gap)/2+i*(w+gap),y:5,w,h:48}},
  kartBayrak(f,A,i){const b=this.kart(f,A,i);return f.ikon?{x:b.x+8,y:b.y+40,h:29}:{x:b.x+b.w/2-10,y:b.y+27,h:24}},
  kareBayrak(f,A,c,u){const b=this.kutu(f,A,c,u);return{x:b.x+b.w*.3,y:b.y+b.h*.86,h:b.h*.66}},
  harfYer(f,A,k){const L=f.hedef.length,bw=30;return{x:A.W/2-(L*(bw+6)-6)/2+44+k*(bw+6),y:f.R>4?316:312,w:bw,h:30}},
  kalan(S){return S.f.hedef.map((_,i)=>i).filter(i=>S.ac[i]==null)},
  sirada(S){const L=this.kalan(S).filter(i=>S.yer[i]==null);return L.length?L[0]:-1},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.bas=S.t;S.yer=f.hedef.map(()=>null);S.ac={};S.al={};S.dus={};S.uc={};S.an=null;S.yan=null;S.orn=null;S.okT=null;S.akt=0;S.harf=[...f.kel];if(f.gir)soyle(S,f.gir);
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(S.yan)this.topla(S,A);const K=this.kalan(S),bos=K.filter(i=>S.yer[i]==null);
      if(bos.length===K.length){soyle(S,"Önce bayrakları haritaya dik.");return}
      if(bos.length){soyle(S,bos.length===1?BH_RAD[bos[0]]+" bayrak daha dikilmedi.":bos.length+" bayrak daha dikilecek.");return}
      // bayraklar kendi kartının karesinde mi? Hepsi doğru karelerde olup yalnız renkleri karıştıysa da kabul
      const hep=K.every(i=>K.some(j=>S.yer[j]===f.hedef[i])),adm=K.length>4?6:this.ADM;let t=S.t+4,son=t;const L=K.map(j=>{const c=S.yer[j],kart=hep?K.find(i=>f.hedef[i]===c):f.hedef[j]===c?j:-1,n=this.sat(f,c),q={j,c,n,kart,t0:t,t1:t+n*adm,adm};son=q.t1+12+(kart>=0?54:26);t=q.t1+(K.length>4?12:16);return q});
      S.orn=null;S.duz=0;S.msg=null;S.akt=-1;S.an={L,son:Math.max(son,L[0].t1+66)}},"")},
  // kilit açılınca harita çocuğun Tamam'dan önce kurduğu hâle döner: sandıklar kapanır, bayraklar dikildikleri yerde kalır; hangisinin yanlış olduğunu çocuk hatırlar
  topla(S,A){S.yan=null;S.ac={};S.al={};S.dus={};S.akt=-1;S.msg=null;S.duz=1;try{if(game.tries>=4)S.orn={t:S.t}}catch(e){}},
  dik(S,A,j,c){const p=this.bayrakYer(S,A,j);S.uc[j]={t:S.t,x:p.x,y:p.y,h:p.h};S.yer[j]=c;ses("pop")},
  bayrakYer(S,A,j){const f=S.f,h=S.yer[j]!=null?this.kareBayrak(f,A,S.yer[j],this.buyu(S)):this.kartBayrak(f,A,j),z=S.uc[j];if(!z)return h;const u=yum((S.t-z.t)/18);if(u>=1){delete S.uc[j];return h}return{x:ara(z.x,h.x,u),y:ara(z.y,h.y,u)-Math.sin(u*Math.PI)*16,h:ara(z.h,h.h,u)}},
  down(p,S,A){const f=S.f;if(S.locked||S.an)return;if(S.yan)this.topla(S,A);
    for(let i=0;i<f.hedef.length;i++)if(hit(p,this.kart(f,A,i),2)){if(S.ac[i]!=null){soyle(S,"Bu kartın sandığı açıldı.");return}S.akt=i;S.msg=null;ses("pop");mesajSil();return}
    const u=this.buyu(S);for(let c=0;c<f.R*f.C;c++){if(!hit(p,this.kutu(f,A,c,u)))continue;
      if(f.eski.includes(c)||this.kalan(S).length<f.hedef.length&&f.hedef.some((h,i)=>h===c&&S.ac[i]!=null)){soyle(S,"Buradaki sandık açıldı, boş.");return}
      const j=S.yer.findIndex((q,i)=>q===c&&S.ac[i]==null);
      if(j>=0){const z=this.bayrakYer(S,A,j);S.yer[j]=null;S.uc[j]={t:S.t,x:z.x,y:z.y,h:z.h};S.akt=j;S.msg=null;ses("pop");return}
      if(S.akt<0){soyle(S,"Değiştirmek için önce bayrağa dokun.");return}
      this.dik(S,A,S.akt,c);S.akt=this.sirada(S);S.msg=null;mesajSil();return}},
  // Tamam sonrası olaylar: sandık açılır ya da bayrak devrilir
  isle(S,A){const f=S.f,an=S.an;an.L.forEach(q=>{if(q.bitti||S.t<q.t1+12)return;q.bitti=1;if(q.kart>=0){S.ac[q.kart]=S.t;S.al[q.j]=1;ses("goal")}else S.dus[q.j]=S.t});
    if(S.t<an.son)return;S.an=null;const L=an.L.filter(q=>q.kart<0);if(!L.length){S.okT=S.t;bitir(S,A);return}
    const q=L[0];S.yan={t:S.t,L:L.map(z=>z.j)};soyle(S,"Kartta "+this.ad(f,f.hedef[q.j])+" yazıyor. Bayrak hangi karede duruyor?");A.fail();S.yan.k=kilitli()},
  etiket(x,f,c,cx,cy,renk,s){s=s||1;const n=this.sat(f,c);x.save();x.translate(cx,cy);x.scale(s,s);const t=f.ikon?String(n):BH_HARF[this.sut(f,c)]+n*f.adim,w=f.ikon?54:yazW(x,t,15,"900")+12;x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(-w/2+1,-10,w,24,7);x.fill();x.fillStyle="#fff";x.beginPath();x.roundRect(-w/2,-12,w,24,7);x.fill();x.strokeStyle=renk;x.lineWidth=2.5;x.stroke();
    if(f.ikon){spr(x,BH_CAN[this.sut(f,c)][0],-9,0,25);yaz(x,t,16,1,18,"#3b2a14","900")}else yaz(x,t,0,1,15,"#3b2a14","900");x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,a=azHareket()?.35:1,n=f.hedef.length,ok=S.locked&&S.okT!=null,T=S.t;
    if(yanBitti(S,S.yan))this.topla(S,A);if(S.an)this.isle(S,A);
    const u=this.buyu(S),G=this.geo(f,A,u),sol=this.sol(f),K=c=>this.kutu(f,A,c,u),yanL=S.yan?S.yan.L:[];
    // tırmanış: Tamam'da her bayrağa eksenden kare kare çıkılır. Yardım: dördüncü yanlıştan sonra kartın canlısı ya da harfi yanar, silinenler geri gelir (kareyi yine çocuk bulur)
    const tir=[];if(S.an)S.an.L.forEach(q=>{if(T>=q.t0&&T<q.t1+14)tir.push(q)});
const yrd=!!S.orn&&!S.an&&!ok,yrdS=yrd&&S.akt>=0?this.sut(f,f.hedef[S.akt]):-1;
    const etk={};tir.forEach(q=>{const s=clamp(Math.floor((T-q.t0)/q.adm)+1,1,q.n);etk[s]=1});
    // kartlar: rengi, bayrağı, karesi
    for(let i=0;i<n;i++){const b0=this.kart(f,A,i),acik=S.ac[i]!=null,akt=S.akt===i&&!S.an&&!ok,ya=yanL.includes(i),sal=ya&&T-S.yan.t<46?Math.sin((T-S.yan.t)*.85)*4:0,b={x:b0.x+sal,y:b0.y+(akt?-1+Math.sin(T*.11)*1.6*a:0),w:b0.w,h:b0.h};
      if(akt){x.save();x.strokeStyle="#ffd43b";x.lineWidth=4;x.beginPath();x.roundRect(b.x-2.5,b.y-2.5,b.w+5,b.h+5,11);x.stroke();x.restore()}
      kart(x,b,"",0,{bg:acik?"#d9f7e2":ya?"#ffe9d1":"#fff8e6",line:acik?"#3dbb8a":ya?"#f08a24":BH_HEX[i],lw:2.5,dash:ya?[5,3]:null});
      const p=this.kartBayrak(f,A,i);
      if(acik){x.fillStyle="#fff3bf";x.beginPath();x.arc(p.x+(f.ikon?11:9),p.y-(f.ikon?17:10),f.ikon?13:10,0,PI2);x.fill();x.strokeStyle="#e0a100";x.lineWidth=2;x.stroke();yaz(x,S.harf[i],p.x+(f.ikon?11:9),p.y-(f.ikon?16:9),f.ikon?17:14,"#7a4a00","900")}
      else if(S.yer[i]!=null||S.uc[i])bayrakCiz(x,BH_REN[i],p.x+sal,p.y,p.h,{al:.22});
      const c=f.hedef[i];if(f.ikon){spr(x,BH_CAN[this.sut(f,c)][0],b.x+51,b.y+24,28);yaz(x,this.sat(f,c),b.x+75,b.y+25,22,"#3b2a14","900")}else yaz(x,this.ad(f,c),b.x+b.w/2,b.y+37,17,"#3b2a14","900")}
    // harita kâğıdı
    x.save();x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(G.x-sol+2,G.y-5,G.w+sol+8,G.h+38,10);x.fill();const pg=x.createLinearGradient(0,G.y,0,G.y+G.h);pg.addColorStop(0,"#fbefcf");pg.addColorStop(1,"#efd8a2");x.fillStyle=pg;x.beginPath();x.roundRect(G.x-sol,G.y-9,G.w+sol+9,G.h+40,10);x.fill();x.strokeStyle="rgba(120,70,20,.55)";x.lineWidth=1.5;x.stroke();x.restore();
    x.save();x.beginPath();x.rect(G.x,G.y,G.w,G.h);x.clip();
    for(let c=0;c<f.R*f.C;c++){const b=K(c),rr=Math.floor(c/f.C),cc=c%f.C;x.fillStyle=(rr+cc)%2?"#bfe6f5":"#a8dbf0";x.fillRect(b.x,b.y,b.w,b.h);const dx=Math.sin(T*.05+rr*1.3+cc)*6*a;
      x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=1.6;x.beginPath();x.moveTo(b.x+7+dx,b.y+b.h*.8);x.quadraticCurveTo(b.x+b.w*.3+dx,b.y+b.h*.7,b.x+b.w*.5+dx,b.y+b.h*.8);x.quadraticCurveTo(b.x+b.w*.7+dx,b.y+b.h*.9,b.x+b.w-7+dx,b.y+b.h*.8);x.stroke();
      x.strokeStyle="rgba(100,60,20,.6)";x.lineWidth=1.2;x.strokeRect(b.x+.5,b.y+.5,b.w-1,b.h-1)}
    // tırmanışta geçilen kareler
    tir.forEach(q=>{const s=(T-q.t0)/q.adm;for(let k=1;k<=q.n;k++){if(s<k-1)break;const b=K((f.R-k)*f.C+q.c%f.C);x.fillStyle="rgba(255,214,70,"+(k===q.n&&s>=k?.75:.45)+")";x.fillRect(b.x+1,b.y+1,b.w-2,b.h-2)}});
    // süsler ve batık gemi
    f.sus.forEach(([c,k],i)=>{const b=K(c),mx=b.x+b.w/2,gy=b.y+b.h*.76,ba=Math.sin(T*.06+i*1.9)*a;if(k==="hr_palm_tree"){x.fillStyle="#f1dca8";x.beginPath();x.ellipse(mx,gy,b.w*.34,b.h*.12,0,0,PI2);x.fill();x.strokeStyle="#d9b97a";x.lineWidth=1;x.stroke();x.save();x.translate(mx,gy-1);x.rotate(ba*.09);sprG(x,k,0,0,b.w*.54);x.restore()}
      else{const kaya=k==="e_1faa8";spr(x,k,mx,gy-b.h*.2+(kaya?1:ba*3),b.w*.52,{rot:kaya?0:ba*.12});x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.moveTo(mx-b.w*.32,gy);x.quadraticCurveTo(mx-b.w*.16,gy-4,mx,gy);x.quadraticCurveTo(mx+b.w*.16,gy+4,mx+b.w*.32,gy);x.stroke()}});
    {const b=K(f.gemi),lev=(f.gs+(ok?yum((T-S.okT-30)/70):0))/4;if(ok&&T-S.okT>20){x.fillStyle="rgba(255,235,150,"+(.45+.25*Math.sin(T/9))+")";x.fillRect(b.x+1,b.y+1,b.w-2,b.h-2)}batikCiz(x,b,lev,T,a)}
    // önceki turlarda açılan sandıklar boş, küçük durur
    x.save();x.globalAlpha=.62;f.eski.forEach(c=>{const b=K(c);sandikCiz(x,b.x+b.w/2,b.y+b.h*.82,b.w*.54,true,T,1)});x.restore();
    // bu turda açılan sandıklar
    for(let i=0;i<n;i++)if(S.ac[i]!=null){const b=K(f.hedef[i]),e=clamp((T-S.ac[i])/40,0,1);x.fillStyle="rgba(255,235,150,.8)";x.beginPath();x.roundRect(b.x+3,b.y+3,b.w-6,b.h-6,6);x.fill();sandikCiz(x,b.x+b.w/2,b.y+b.h*.88,b.w*.66,e>.25,T)}
    x.restore();x.strokeStyle="#6b4423";x.lineWidth=2.5;x.strokeRect(G.x,G.y,G.w,G.h);
    // eksenler: solda satır sayısı, altta canlı ya da harf; silinenlerin yerinde soluk leke
    const leke=(cx,cy)=>{x.save();x.fillStyle="rgba(150,110,60,.2)";[[0,0,12,8],[-5,3,8,6],[6,-3,8,6]].forEach(q=>{x.beginPath();x.ellipse(cx+q[0],cy+q[1],q[2],q[3],.3,0,PI2);x.fill()});x.restore();yaz(x,"?",cx,cy+1,14,"rgba(120,80,30,.65)","900")};
    const yanA=S.yan?S.yan.L.map(j=>S.yer[j]):[];
    for(let k=1;k<=f.R;k++){const cx=G.x-sol/2,cy=G.y+(f.R-k)*G.cs+G.cs/2,v=k*f.adim,vur=etk[k],ya=yanA.some(c=>this.sat(f,c)===k),fs=v>99?15:v>9?18:21;
      if(vur||ya){x.fillStyle=vur?"#ffd43b":"#ffb45e";x.beginPath();x.roundRect(cx-17,cy-13,34,26,9);x.fill()}
      if(f.sil.includes(k)&&!vur&&!ya&&!ok&&!yrd)leke(cx,cy);else yaz(x,v,cx,cy+1,vur&&v<100?fs+3:fs,"#5a3c14","900")}
    for(let c=0;c<f.C;c++){if((c+.6)*G.cs>G.w)continue;const cx=G.x+c*G.cs+G.cs/2,cy=G.y+G.h+16,ya=yanA.some(q=>this.sut(f,q)===c),ct=tir.find(q=>q.c%f.C===c);
      const yk=c===yrdS;if(ya||ct||yk){x.fillStyle=ct||yk?"#ffd43b":"#ffb45e";x.beginPath();x.roundRect(cx-17,cy-14,34,28,10);x.fill()}
      if(f.ikon)spr(x,BH_CAN[c][0],cx,cy+Math.sin(T*.06+c*1.4)*1.8*a-(yk?Math.abs(Math.sin(T*.08))*4*a:0),yk?33:30,{rot:Math.sin(T*.05+c*2)*.09*a,al:ct?.35:1});
      else if(f.harf.includes(c)&&!ct&&!ya&&!ok&&!yrd)leke(cx,cy);else yaz(x,BH_HARF[c],cx,cy+1,20,"#5a3c14","900")}
    // bayraklar
    for(let j=0;j<n;j++){if(S.al[j]||S.ac[j]!=null&&S.yer[j]==null)continue;const p=this.bayrakYer(S,A,j),dik=S.yer[j]!=null&&!S.uc[j],akt=S.akt===j&&!S.an&&S.yer[j]==null;
      if(dik){x.fillStyle="rgba(20,50,80,.22)";x.beginPath();x.ellipse(p.x+3,p.y,8,2.6,0,0,PI2);x.fill()}
      const dv=S.dus[j]!=null?yum((T-S.dus[j])/14)*1.2:0;bayrakCiz(x,BH_REN[j],p.x,p.y-(akt&&!S.uc[j]?Math.abs(Math.sin(T*.09))*3*a:0),p.h,{rot:dv+(dik&&!dv?Math.sin(T*.05+j)*.06*a:0)})}
    // tırmanan: 1. sınıfta kartın canlısı, 2–4. sınıfta harf
    tir.forEach(q=>{const s=clamp((T-q.t0)/q.adm,0,q.n),k=Math.min(q.n-1,Math.floor(s)),fr=yum(s-k),yer=z=>z===0?G.y+G.h+16:G.y+(f.R-z)*G.cs+G.cs/2,cc=q.c%f.C,cx=G.x+cc*G.cs+G.cs/2,cy=ara(yer(k),yer(k+1),fr);
      if(s>=q.n){const b=K(q.c);this.etiket(x,f,q.c,b.x+b.w/2,b.y+b.h*.28,"#7c5cff",.7+.3*yum((T-q.t1)/8))}
      else if(f.ikon)spr(x,BH_CAN[cc][0],cx,cy,34);else{x.fillStyle="#fff3bf";x.strokeStyle="#e0a100";x.lineWidth=2;x.beginPath();x.arc(cx,cy,14,0,PI2);x.fill();x.stroke();yaz(x,BH_HARF[cc],cx,cy+1,17,"#7a4a00","900")}});
    // yanlış bayrağın üstünde karenin gerçek adresi
    for(let j=0;j<n;j++)if(S.dus[j]!=null&&S.yer[j]!=null){const b=K(S.yer[j]);this.etiket(x,f,S.yer[j],b.x+b.w/2,b.y+b.h*.28,"#f08a24")}
    // gizli kelime
    const y0=this.harfYer(f,A,0);yaz(x,"Gizli kelime:",y0.x-57,y0.y+16,14,"#fff");
    for(let k=0;k<n;k++){const b=this.harfYer(f,A,k),v=S.ac[k]!=null?clamp((T-S.ac[k]-14)/34,0,1):0,dolu=v>=1;x.fillStyle=dolu?"#fff3bf":"rgba(255,248,230,.92)";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,7);x.fill();x.strokeStyle=dolu?"#e0a100":"#a0763c";x.lineWidth=dolu?2.5:1.5;x.stroke();
      if(dolu)yaz(x,S.harf[k],b.x+b.w/2,b.y+b.h/2+1+(ok?-Math.abs(Math.sin((T-S.okT)/7-k*.6))*4:0),20,"#7a4a00","900");else if(S.ac[k]==null)yaz(x,"?",b.x+b.w/2,b.y+b.h/2+1,16,"#c9a77a","900")}
    for(let k=0;k<n;k++){if(S.ac[k]==null)continue;const v=clamp((T-S.ac[k]-14)/34,0,1);if(v>=1)continue;const c=K(f.hedef[k]),b=this.harfYer(f,A,k),e=1-Math.pow(1-v,3),px=ara(c.x+c.w/2,b.x+b.w/2,e),py=ara(c.y+c.h/2-10,b.y+b.h/2,e)-Math.sin(v*Math.PI)*26;x.fillStyle="#fff3bf";x.beginPath();x.arc(px,py,13,0,PI2);x.fill();x.strokeStyle="#e0a100";x.lineWidth=2;x.stroke();yaz(x,S.harf[k],px,py+1,17,"#7a4a00","900")}
    const hk=S.akt>=0?f.hedef[S.akt]:0;
    serit(x,W,H,{h:50,ow:52,soz:S.an?"Bakalım sandıklar orada mı?":sozSec(S,ok,"Gizli kelime: "+f.kel+"! "+(f.gs===3?"Gemi su üstünde!":"Gemi yükseliyor."),S.akt>=0?(yrd?"Önce "+(f.ikon?BH_CAN[this.sut(f,hk)][1]+" nerede? Sonra "+this.sat(f,hk)+" kare yukarı say.":BH_HARF[this.sut(f,hk)]+" harfini bul, sonra "+this.sat(f,hk)*f.adim+" hizasına çık."):f.ikon?BH_BUL[this.sut(f,hk)]+" bul, "+this.sat(f,hk)+". kareye "+BH_RAD[S.akt].toLocaleLowerCase("tr")+" bayrağı koy.":BH_RAD[S.akt]+" bayrak: "+this.ad(f,hk)+"."):S.duz?"Yanlış bayrağa dokun, yerini değiştir.":"Bütün bayraklar dikildi."),mood:ok?"wow":"happy",hop:ok?T-S.okT:0})}};
[1,2,3,4].forEach(g=>{OYUN["bhar"+g]={sinif:g,uret:bhGun(g),spec:F=>Object.assign({},BH,{bg:denizBg}),denet(f,i,F){const P=BH_PLAN[g].T[i],H=f.hedef,top=H.concat(f.eski,f.sus.map(q=>q[0]),[f.gemi]);if(new Set(top).size!==top.length)return"kare çakışıyor";if(H.length!==P.k||[...f.kel].length!==P.k)return"kart sayısı";
    if(top.some(c=>c<0||c>=f.R*f.C))return"kare dışarıda";if(i&&f.C<F[i-1].C)return"harita küçüldü";if(i&&f.eski.length!==F[i-1].hedef.length)return"zincir";return null}};GOREV["bhar"+g]="Bayrakları haritadaki karelere dik, sandıkları aç"});
/*bhar]*/
/*[ksif*/
// =====================================================================================
// 2) KAPTANIN ŞİFRESİ (ksif1–4: 11, 13, 12, 13 Ocak). Yapı aynı: şifre kilidi, her sayının bir balık sürüsü, sayı oklarla kurulur, ilk sayı önceki kilitten gelir.
//    - boş ya da eksik Tamam yanlış sayılmaz; her sayının sorusunu Okti o sayıya göre söyler (karışık turda kural eksik kalmaz)
//    - 1. sınıf: yanlışta çocuğun saydığı balıklar numaralanır, saymadığı balık turuncu yanar; fazla saydıysa soluk balıklar yanar
//    - 2–4. sınıf: kalanı tek tek saymak yetmesin diye giden balıklar baştan soluk değil; mağaranın tabelası kaç balığın gireceğini söyler,
//      balıklar kovalara eşit paylaşılır, sepetlerden yalnız biri açık durur. Yanlışta mağara dolar ya da kova boş kalır; fark sayı olarak verilmez
// =====================================================================================
const KS={W:380,H:378,P:{x:12,y:42,w:356,h:204},Y:256,
  cark(f,i){const n=f.ip.length,g=6,w=Math.min(78,(260-(n-1)*g)/n);return{x:190-(n*w+(n-1)*g)/2+i*(w+g),y:this.Y,w,h:52}},
  ok(d){return{x:d<0?8:326,y:this.Y+2,w:46,h:48,d}},
  acik(S,i){return!S.f.ip[i].hazir&&!S.dog[i]},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.v=f.ip.map(q=>q.hazir?q.c:0);S.dog=f.ip.map(()=>0);S.sel=f.ip[0].hazir?1:0;S.selT=S.t;S.yan=null;S.okT=null;
    A.btn("Tamam",()=>{if(S.locked||S.yan&&S.yan.bek)return;this.don(S);const bos=f.ip.findIndex((q,i)=>!q.hazir&&S.v[i]===0);if(bos>=0){const hic=f.ip.every((q,i)=>q.hazir||S.v[i]===0);S.sel=bos;S.selT=S.t;soyle(S,hic?(f.g1?"Önce balıkları say!":"Önce sayıları ayarla!"):"Bu sayı daha ayarlanmadı.");return}
      let ilk=-1;f.ip.forEach((q,i)=>{if(q.hazir)return;if(S.v[i]===q.c)S.dog[i]=1;else if(ilk<0)ilk=i});if(ilk<0){S.okT=S.t;bitir(S,A);return}
      S.sel=ilk;S.yan={t:S.t,i:ilk,v:S.v[ilk],L:f.ip.map((q,i)=>i).filter(i=>this.acik(S,i))};S.msg=null;if(this.yuzer(f.ip[ilk]))S.yan.bek=1;else this.yargi(S,A)},"")},
  // mağaralı ve kovalı sorularda balıklar önce yerlerine yüzer (72 kare), söz ondan sonra gelir
  yuzer(q){return!!(q.mag||q.j)},
  yargi(S,A){const Y=S.yan;Y.bek=0;soyle(S,this.neden(S.f.ip[Y.i],Y.v));A.fail();Y.k=kilitli()},
  don(S){if(S.yan){S.yan=null;S.msg=null;S.dog=S.dog.map(()=>0)}},
  neden(q,v){const az=v<q.c;if(q.tip==="T"||q.tip==="C")return az?"Turuncu yanan balıklar kaç tane? Onları da sayınca kaç olur?":q.tip==="C"?"Kesikli yerlerde balık var mı? Kalan balıklar kaç tane?":"Her balığa bir kez dokunarak say: kaç tane?";
    if(q.j)return az?"Artan balıkları paylaştırınca her kovaya kaç tane daha düşer?":"Hangi kova dolmadı? Her kovaya kaçar balık düşer?";if(q.mag)return az?"Mağaraya girmeyen balıkları say: kaç tane?":"Bütün balıklar kaç tane? Mağaraya kaçı giriyor?";if(q.sak)return"Görünen balıklar kaç tane? Mağarada kaç balık saklı?";return"Bir sepette kaç balık var? Kaç sepet var?"},
  soru(q){if(q.hazir)return"Bu sayı önceki kilitten geldi.";if(q.tip==="T")return q.ikinci?"Bu sürüde kaç balık var?":"Bu sürüyü say.";if(q.tip==="C")return"Bazı balıklar gitti. Kaç balık kaldı?";
    if(q.sak)return`Mağarada ${q.sak} balık saklı. Hepsi kaç balık?`;const m=q.mag&&(q.mag.length>1?`${q.mag[0]} ve ${q.mag[1]}`:q.mag[0]);
    if(q.k)return q.j?`Bütün balıklar ${q.j} kovaya eşit paylaşılacak. Bir kovada kaç olur?`:m?`Sepetlerden ${m} balık mağaraya girecek. Kaç balık kalır?`:`${q.k} sepet var. Her sepette ${q.m} balık var. Hepsi kaç balık?`;
    if(q.j&&m)return`${m} balık mağaraya girecek. Kalanları ${q.j} kovaya eşit paylaştır.`;if(q.j)return`${q.j} kovaya eşit paylaştır. Bir kovada kaç balık olur?`;return`${m} balık mağaraya girecek. Dışarıda kaç kalır?`},
  down(p,S,A){const f=S.f;if(S.locked||S.yan&&S.yan.bek)return;this.don(S);
    for(const d of[-1,1])if(hit(p,this.ok(d),4)){const i=S.sel;if(!this.acik(S,i)){soyle(S,f.ip[i].hazir?"Bu sayı önceki kilitten geldi, değişmez.":"Bu sayı doğru, yerine oturdu.");return}const v=S.v[i]+d;if(v<0||v>9)return;S.v[i]=v;S.msg=null;ses("pop");mesajSil();return}
    for(let i=0;i<f.ip.length;i++)if(hit(p,this.cark(f,i),3)){if(S.sel!==i){S.sel=i;S.selT=S.t}S.msg=null;ses("pop");return}},
  // balık sırası: n balık, sıra başına en çok cols
  dizi(x,n,cols,X,Y,w,h,T,a,o){o=o||{};const rows=Math.ceil(n/cols),ara5=cols===10&&n>5?9:0,pw=Math.min(o.mx||46,(w-ara5)/Math.min(cols,Math.max(n,1))),ph=Math.min(o.mx||40,h/rows,pw*1.05),ox=X+(w-ara5-Math.min(n,cols)*pw)/2+pw/2,oy=Y+(h-rows*ph)/2+ph/2,s=Math.min(pw*.94,ph*1.35),L=[];
    for(let i=0;i<n;i++){const cx=ox+(i%cols)*pw+(i%cols>4?ara5:0)+Math.sin(T*.05+i*.9)*1.6*a,cy=oy+Math.floor(i/cols)*ph+Math.sin(T*.07+i*1.3)*2*a;L.push({x:cx,y:cy,s});if(!o.gizli||!o.gizli(i))spr(x,"hr_fish",cx,cy,s,{renk:o.renk&&o.renk(i),al:o.al&&o.al(i),flip:o.ters&&o.ters(i)?1:0})}return L},
  // sığmayan balıklar: köpüklü küme; kaç tane oldukları görünmez (hep iki kuyruk)
  kume(x,cx,cy,T){spr(x,"hr_fish",cx-8,cy-13,26,{flip:1,rot:Math.sin(T*.11)*.12});spr(x,"hr_fish",cx+7,cy+12,26,{flip:1,rot:Math.sin(T*.13+1)*.12});for(const k of[1,0]){x.fillStyle=k?"#ff8c1a":"#f4fbff";[[-11,1,9],[0,-5,10],[11,0,9],[-2,6,10],[7,5,8]].forEach((q,i)=>{x.beginPath();x.arc(cx+q[0]+Math.sin(T*.08+i*2)*1.4,cy+q[1]+Math.cos(T*.07+i)*1.2,q[2]+k*2,0,PI2);x.fill()})}},
  // Tamam'dan sonra balıklar çocuğun yazdığı sayıya göre yüzer: src(i) i. balığın yeri; k kadarı mağaralara, kalanı kovalara, sığmayan kümeye
  yuz(x,q,Y,e,src,N,kal,mg,kv,km){const M=q.mag||[],mt=M.reduce((u,w)=>u+w,0),d=36/N;for(let i=kal;i<N;i++){const k=i-kal,u=yum(clamp((e-k*d)/30,0,1));if(u>=.97)continue;let h=null;if(k<mt)h=mg[k<M[0]?0:1];else if(q.j){const b=Math.floor((k-mt)/Y.v);h=b<q.j?kv[b]:km}else h=km;const p=src(i),yy=Math.sin(u*Math.PI)*(i%2?-12:12);spr(x,"hr_fish",ara(p.x,h.x,u),ara(p.y,h.y,u)+yy,ara(p.s,20,u),{flip:1})}},
  magara(x,cx,cy,w,sayi,etk,dolu,T,ic){const h=w*.78;x.save();x.fillStyle="#6d6a78";x.beginPath();x.moveTo(cx-w/2,cy+h/2);x.quadraticCurveTo(cx-w*.52,cy-h*.2,cx-w*.24,cy-h*.36);x.quadraticCurveTo(cx,cy-h*.66,cx+w*.26,cy-h*.36);x.quadraticCurveTo(cx+w*.54,cy-h*.15,cx+w/2,cy+h/2);x.closePath();x.fill();x.strokeStyle="#4a4856";x.lineWidth=2;x.stroke();
    x.fillStyle="#8b8897";[[-.3,-.05,.09],[.32,.02,.08],[-.1,-.36,.07],[.2,-.28,.06]].forEach(q=>{x.beginPath();x.ellipse(cx+q[0]*w,cy+q[1]*h,q[2]*w,q[2]*w*.6,.4,0,PI2);x.fill()});
    x.fillStyle="#1c2338";x.beginPath();x.moveTo(cx-w*.27,cy+h/2);x.quadraticCurveTo(cx-w*.27,cy-h*.12,cx,cy-h*.14);x.quadraticCurveTo(cx+w*.27,cy-h*.12,cx+w*.27,cy+h/2);x.closePath();x.fill();if(dolu){x.strokeStyle="#f08a24";x.lineWidth=3;x.stroke()}
    if(ic){x.save();x.clip();(ic===1?[[-.13,.02],[.12,.1],[-.1,.26],[.13,.34]]:[[-.12,.32]]).forEach((q,i)=>spr(x,"hr_fish",cx+q[0]*w+Math.sin(T*.07+i)*1.2,cy+q[1]*h,w*.27,{flip:i%2}));x.restore();if(ic===2){x.strokeStyle="#ffe0bd";x.lineWidth=2;x.setLineDash([3,3]);[[.12,.3],[0,.06]].forEach(q=>{x.beginPath();x.arc(cx+q[0]*w,cy+q[1]*h,w*.095,0,PI2);x.stroke()});x.setLineDash([])}}
    x.fillStyle="#fff7e0";x.strokeStyle="#7a4a1c";x.lineWidth=2;x.beginPath();x.roundRect(cx-17,cy-h*.33-12,34,24,6);x.fill();x.stroke();x.restore();yaz(x,sayi,cx,cy-h*.33+1,18,"#3b2a14","900");hap(x,etk,cx,cy+h/2+14,14,"rgba(10,40,80,.75)","#fff")},
  suru(x,S,q,T,a){const P=this.P,Y=S.yan&&S.f.ip[S.yan.i]===q?S.yan:null,sag=!!(q.mag||q.sak||q.j),W1=sag?240:P.w-16,X=P.x+8;
    if(q.tip){const c=q.n-(q.giden||0),L=this.dizi(x,q.n,5,X,P.y+10,W1,P.h-20,T,a,{mx:52,renk:i=>q.ikinci&&i>=c-q.ikinci&&i<c?"sari":null,gizli:i=>i>=c});for(let i=c;i<q.n;i++){const b=L[i];x.save();x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=1.8;x.setLineDash([4,4]);x.beginPath();x.ellipse(b.x,b.y,b.s*.42,b.s*.3,0,0,PI2);x.stroke();x.restore()}
      if(Y){const u=Math.floor((T-Y.t)/9),az=Y.v<c;L.forEach((b,i)=>{const h=(k,col)=>{x.save();x.strokeStyle=col;x.lineWidth=3.5;x.beginPath();x.arc(b.x,b.y,Math.min(21,b.s*.5),0,PI2);x.stroke();x.restore()};
          if(az){if(i<Y.v&&i<=u)hap(x,String(i+1),b.x,b.y+18,14,"#fff","#22314d");else if(i>=Y.v&&i<c&&u>=Y.v)h(0,"#ff8c1a")}else if(i>=c)h(0,"#ff8c1a")});if(!az&&!q.giden){const s=q.n%5?L[q.n-1]:null,bx=s?s.x+48:L[0].x,by=s?s.y:L[q.n-1].y+48;x.save();x.strokeStyle="#ff8c1a";x.lineWidth=3;x.setLineDash([6,5]);x.beginPath();x.arc(bx,by,20,0,PI2);x.stroke();x.restore();yaz(x,"?",bx,by+1,20,"#ffe0bd","900")}}return}
    const yz=Y&&this.yuzer(q),e=Y?T-Y.t:0,indi=yz&&e>66,N=q.k?q.k*q.m:q.n,kal=!yz?1e9:q.j?0:Math.min(Y.v,q.k?q.m:q.n),SP=[];let LL;
    if(q.k){const m=q.m,cy=P.y+58;spr(x,"hr_basket",X+28,cy,50);x.fillStyle="rgba(255,255,255,.2)";x.beginPath();x.roundRect(X+56,P.y+10,W1-60,98,12);x.fill();LL=this.dizi(x,m,5,X+58,P.y+12,W1-64,94,T,a,{mx:38,ters:()=>1,gizli:i=>i>=kal});
      const r=q.k-1,pw=Math.min(50,W1/r);for(let i=0;i<r;i++){const bx=X+W1/2+(i-(r-1)/2)*pw;if(Y&&!sag){x.strokeStyle="#ff8c1a";x.lineWidth=3.5;x.beginPath();x.arc(bx,P.y+138,pw*.52,0,PI2);x.stroke()}SP.push({x:bx,y:P.y+132,s:24});spr(x,"hr_basket",bx,P.y+138+Math.sin(T*.05+i)*1.5*a,Math.min(44,pw*.92),{al:yz&&e>24?.45:1})}hap(x,"her sepette "+q.m+" balık var",X+W1/2,P.y+189,14,"rgba(10,40,80,.75)","#fff")}
    else LL=this.dizi(x,q.n,q.n>9?10:5,X,P.y+10,W1,P.h-20,T,a,{mx:q.n>20?30:42,ters:()=>1,gizli:i=>i>=kal});
    if(!sag)return;const mgY=[],kvY=[];let km={x:0,y:0};const cx=P.x+P.w-46,M=q.sak?[q.sak]:q.mag||[],iki=M.length+(q.j?1:0)>1,az=Y&&Y.v<q.c;
    M.forEach((s,i)=>{const my=iki?(q.j?P.y+34:P.y+42+i*100):P.y+92;mgY.push({x:cx,y:my+14});const son=i===M.length-1;km={x:cx-60,y:my+(q.k?6:16)};this.magara(x,cx,my,iki?68:84,s,q.sak?"içeride":indi?(q.j||!son||az?"doldu":"boş yer"):"girecek",q.sak?Y:indi&&!q.j&&son,T,indi?(q.j||!son||az?1:2):0);
      if(Y&&q.sak&&!i&&az){const e=T-Y.t,fx=cx-34-Math.abs(Math.sin(e*.07))*8,fy=my+16;spr(x,"hr_fish",fx,fy,30,{flip:q.sak?0:1});x.strokeStyle="#ff8c1a";x.lineWidth=3;x.beginPath();x.arc(fx,fy,17,0,PI2);x.stroke()}});
    if(q.j){const by=q.mag?P.y+100:P.y+8,bh=P.y+P.h-by-26,kol=q.j>3||q.mag?2:1,sat=Math.ceil(q.j/kol),s=Math.min(42,bh/sat-3);
      for(let i=0;i<q.j;i++){const bx=cx+(kol>1?(i%2?21:-21):0),byy=by+(Math.floor(i/kol)+.5)*bh/sat;kvY.push({x:bx,y:byy-s*.3});const dl=indi?clamp(N-M.reduce((u,w)=>u+w,0)-i*Y.v,0,Y.v)/Y.v:0;if(indi&&dl<1){x.save();x.strokeStyle="#ff8c1a";x.lineWidth=3.5;x.beginPath();x.arc(bx,byy,s*.62,0,PI2);x.stroke();x.restore()}spr(x,"hr_bucket",bx,byy,s);if(dl>0)spr(x,"hr_fish",bx-s*.13,byy-s*.36,s*.56,{flip:1,rot:-.35+Math.sin(T*.07+i)*.1});if(dl>=1)spr(x,"hr_fish",bx+s*.17,byy-s*.4,s*.52,{rot:.35+Math.sin(T*.06+i)*.1})}
      hap(x,q.j+" kova",cx,P.y+P.h-12,14,"rgba(10,40,80,.75)","#fff");km={x:cx-(kol>1?66:50),y:by+bh*.6}}
    if(yz){if(!indi)this.yuz(x,q,Y,e,i=>q.k&&i>=q.m?SP[Math.floor(i/q.m)-1]:LL[i],N,kal,mgY,kvY,km);else if(az)this.kume(x,km.x,km.y,T)}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,T=S.t,a=azHareket()?.35:1,P=this.P,n=f.ip.length,ok=S.locked&&S.okT!=null;if(S.yan&&S.yan.bek){if(T-S.yan.t>72)this.yargi(S,A)}else if(yanBitti(S,S.yan))this.don(S);
    for(let k=0;k<4;k++){const ac=k<f.sira||(ok&&k===f.sira);spr(x,ac?"e_1f513":"e_1f512",W/2-63+k*42,22,k===f.sira?32:25,{al:k>f.sira?.55:1,rot:k===f.sira&&!ok?Math.sin(T*.08)*.06*a:0})}
    if(!ok||f.sira<3)sandikCiz(x,W-44,37,44,false,T);
    x.fillStyle="rgba(255,255,255,.17)";x.beginPath();x.roundRect(P.x,P.y,P.w,P.h,14);x.fill();
    if(ok){const e=T-S.okT,L=f.ozet;spr(x,"e_1f513",W/2-46,P.y+62,72,{rot:Math.sin(e/8)*.1});if(f.sira===3)sandikCiz(x,W/2+48,P.y+98,72,e>18,T);else spr(x,"hr_gem_stone",W/2+46,P.y+62-Math.abs(Math.sin(e/9))*10,54);L.forEach((s,i)=>{if(e>12+i*14)hap(x,s,W/2,P.y+126+i*27,14,"rgba(10,40,80,.75)","#fff")})}
    else this.suru(x,S,f.ip[S.sel],T,a);
    {const b=this.cark(f,S.sel);if(!ok){x.fillStyle="rgba(255,255,255,.55)";x.beginPath();x.moveTo(b.x+b.w/2-11,P.y+P.h);x.lineTo(b.x+b.w/2+11,P.y+P.h);x.lineTo(b.x+b.w/2,P.y+P.h+8);x.closePath();x.fill()}}
    for(let i=0;i<n;i++){const b=this.cark(f,i),y=S.yan&&S.yan.L.includes(i),sal=y&&T-S.yan.t<50?Math.sin((T-S.yan.t)*.9)*4:0,dg=ok||S.dog[i]||f.ip[i].hazir,sc=S.sel===i&&!ok;
      kart(x,{x:b.x+sal,y:b.y,w:b.w,h:b.h},S.v[i]||dg?S.v[i]:"?",26,{bg:dg?"#d9f7e2":y?"#ffe0bd":sc?"#fff7d6":"#eef2f8",line:sc?"#ffb020":dg?"#3dbb8a":y?"#f08a24":"#9aa7bd",lw:sc||dg||y?3.5:1.5})}
    if(!ok)for(const d of[-1,1]){const b=this.ok(d),v=S.v[S.sel],et=this.acik(S,S.sel)&&(d<0?v>0:v<9);kutuCiz(x,b,d<0?"◀":"▶",22,{al:et?1:.45})}
    serit(x,W,H,{h:54,soz:sozSec(S,ok,f.sira===3?"Hazine açıldı!":"Kilit açıldı! Sırada yeni kilit var.",S.yan&&S.yan.bek?"Bakalım balıklar yerleşecek mi?":S.dog[S.sel]?"Bu sayı doğru. Ötekine dokun.":this.soru(f.ip[S.sel])),mood:ok?"wow":"happy",hop:ok?T-S.okT:0})}};
// sayı üreteçleri: c cevap (1–9)
const KU={
  T:(r,lo,hi)=>{const c=ri(r,lo,hi),b=ri(r,1,c-1);return{tip:"T",c,n:c,giden:0,ikinci:b,oz:`${c-b} mavi, ${b} sarı: ${c} balık`}},
  G:(r,lo,hi)=>{const n=ri(r,lo,hi),c=ri(r,Math.max(2,n-7),Math.min(9,n-2));return{tip:"C",c,n,giden:n-c,ikinci:0,oz:`${n} balıktan ${n-c} gitti: ${c} kaldı`}},
  S:(r)=>{const n=ri(r,2,5),s=ri(r,2,9-n);return{c:n+s,n,sak:s,oz:`${n} + ${s} = ${n+s}`}},
  C:(r,lo,hi)=>{const n=ri(r,lo,hi),c=ri(r,2,9);return{c,n,mag:[n-c],oz:`${n} − ${n-c} = ${c}`}},
  CC:(r,lo,hi)=>{const n=ri(r,lo,hi),c=ri(r,2,9),p=ri(r,8,n-c-8);return{c,n,mag:[p,n-c-p],oz:`${n} − ${p} − ${n-c-p} = ${c}`}},
  M:(r)=>{const q=sec(r,[[2,3],[2,4],[3,2],[3,3],[4,2]]);return{c:q[0]*q[1],k:q[0],m:q[1],oz:`${q[0]} × ${q[1]} = ${q[0]*q[1]}`}},
  B:(r,a,b,lo)=>{for(;;){const j=ri(r,a,b),c=ri(r,2,9),n=j*c;if(n>40||n<(lo||10))continue;return{c,n,j,oz:`${n} ÷ ${j} = ${c}`}}},
  CB:(r,a,b)=>{for(;;){const j=ri(r,a,b),c=ri(r,2,9),n=ri(r,24,40),g=n-j*c;if(g<4||g>20||g%10===0)continue;return{c,n,mag:[g],j,oz:`${n} − ${g} = ${n-g}, ${n-g} ÷ ${j} = ${c}`}}},
  I:(r)=>{const k=ri(r,3,6),m=ri(r,8,15),c=ri(r,2,9),g=k*m-c;return{c,k,m,mag:[g],oz:`${k} × ${m} = ${k*m}, ${k*m} − ${g} = ${c}`}},
  P:(r)=>{for(;;){const k=ri(r,3,6),m=ri(r,8,15),j=ri(r,4,6),t=k*m;if(t%j||t/j>9||j===k||t/j===m)continue;return{c:t/j,k,m,j,oz:`${k} × ${m} = ${t}, ${t} ÷ ${j} = ${t/j}`}}}};
const KS_PLAN={1:[[r=>KU.T(r,5,7),r=>KU.T(r,3,6)],[r=>KU.T(r,6,9),r=>KU.T(r,6,9)],[r=>KU.G(r,6,9),r=>KU.G(r,7,10)],[r=>KU.G(r,10,14),r=>KU.G(r,10,15)]],
  2:[[r=>KU.S(r),r=>KU.C(r,11,18),r=>KU.S(r)],[r=>KU.C(r,20,30),r=>KU.C(r,20,30)],[r=>KU.C(r,31,40),r=>KU.C(r,31,40)],[r=>KU.CC(r,30,40),r=>KU.CC(r,30,40)]],
  3:[[r=>KU.M(r),r=>KU.B(r,2,3),r=>KU.M(r)],[r=>KU.B(r,3,5,12),r=>KU.B(r,3,5,20)],[r=>KU.C(r,31,40),r=>KU.B(r,4,6,24)],[r=>KU.CB(r,2,5),r=>KU.CB(r,3,5)]],
  4:[[r=>KU.B(r,4,6,24),r=>KU.B(r,4,6,24)],[r=>KU.CB(r,3,6),r=>KU.CB(r,3,6)],[r=>KU.I(r),r=>KU.I(r)],[r=>KU.P(r),r=>KU.I(r),r=>KU.P(r)]]};
const KS_SORU={1:["Bu sürüde kaç balık var? Sayıyı ilk kutuya oklarla yaz. Sonra öbür kutuya geç.","İkinci kilit! Sarı ve mavi balıkları birlikte say, sayıları ayarla.","Bazı balıklar gitti, yerleri boş kaldı. Kaç balık kaldı? Sayıları ayarla.","Son kilit! Yine giden balıklar var. Kalanları say, hazineyi aç."],
  2:["Hazine kilitli. Her kutunun bir sorusu var. Kutuya dokun, Okti'nin sorusunu cevapla, sayıyı oklarla yaz.","Balıklar mağaraya girecek. Dışarıda kaç balık kalır? Kilidin sayılarını ayarla.","Sürüler büyüdü! Mağaraya girenleri ayır, dışarıda kalanları kilide yaz.","Son kilit! Balıklar iki mağaraya girecek. Dışarıda kalanları bul, hazineyi aç."],
  3:["Hazine kilitli. Her kutunun bir sorusu var. Kutuya dokun, Okti'nin sorusunu cevapla, sayıyı oklarla yaz.","Balıklar kovalara eşit paylaşılacak. Bir kovada kaç balık olur? Kilide yaz.","Üçüncü kilitte iki ayrı soru var. Kutuya dokun, Okti'nin sorusunu cevapla.","Son kilit! Önce mağaraya girenleri ayır, sonra kalanları kovalara eşit paylaştır."],
  4:["Kaptan Okti'nin hazinesi kilitli. Balıkları kovalara eşit paylaştır, bir kovadaki sayıyı yaz.","Önce mağaraya girenleri ayır, kalanları kovalara eşit paylaştır. Bir kovadaki sayıyı kilide yaz.","Sepetlerin hepsinde eşit balık var. Mağaraya girenlerden sonra kaç balık kalır?","Son kilit! Kutuya dokun, Okti'nin sorusunu cevapla, hazineyi aç."]};
const KS_IPUCU={1:["Balıklara tek tek parmağını koy, sonra sayıyı kur.","Önce mavileri say, sarılarda saymaya devam et.","Boş yerleri geç, balıklara tek tek parmağını koy.","Beşerli sıralara bak. Hangi sırada boş yer var?"],
  2:["İçeridekilerle dışarıdakileri ayır. Soruyu bir daha oku.","Her sırada 10 balık var. Önce bütün balıkları bul.","Sıralar onar onar. Bütün balıklardan girenleri çıkar.","Önce ilk mağarayı çıkar, sonra ikinciyi."],
  3:["Kovalara birer birer dağıtır gibi düşün. Sepetlerde aynı sayıyı tekrar topla.","Her sırada 10 balık var. Hepsini bul, sonra kova sayısına böl.","Sıralar onar onar. Soruda ayırma mı var, paylaştırma mı?","Önce kaç balığın dışarıda kaldığını bul, sonra böl."],
  4:["Her sırada 10 balık var. Hepsini bul, sonra kova sayısına böl.","Önce kaç balığın dışarıda kaldığını bul, sonra böl.","Önce bütün sepetlerdeki balıkları çarparak bul.","Önce bütün sepetlerdeki balıkları bul. Sonra soruda ne isteniyorsa onu yap."]};
function ksGun(g){return function(r){const out=[];let once=0;KS_PLAN[g].forEach((U,i)=>{const ip=i?[{hazir:1,tip:"T",c:once,n:once,giden:0,ikinci:0}]:[];
    U.forEach(u=>{let q;for(let d=0;d<80;d++){q=u(r);if(!ip.some(z=>z.c===q.c||z.oz===q.oz))break}ip.push(q)});once=ip[ip.length-1].c;
    out.push({ip,g1:g===1?1:0,sira:i,ozet:ip.filter(q=>q.oz).map(q=>q.oz),a:"sifre-"+ip.map(q=>q.c).join(""),t:g===1?(i<2?"Sayma ve toplama":"Çıkarma"):g===2?"Çıkarma":g===3?"Bölme":"İki işlem",q:KS_SORU[g][i],hint:KS_IPUCU[g][i],ansTxt:"Şifre "+ip.map(q=>q.c).join(" "),celebMs:3200})});return out}}
[1,2,3,4].forEach(g=>{OYUN["ksif"+g]={sinif:g,uret:ksGun(g),spec:F=>Object.assign({},KS,{bg:denizBg}),denet(f,i,F){for(const q of f.ip){if(!(q.c>=1&&q.c<=9))return"cevap "+q.c;const s=q.k?q.k*q.m:q.n,v=q.tip?q.n-q.giden:(s+(q.sak||0)-(q.mag||[]).reduce((u,w)=>u+w,0))/(q.j||1);if(v!==q.c)return"işlem "+JSON.stringify(q);if(!q.k&&q.n>40)return"balık "+q.n}
    if(i&&f.ip[0].c!==F[i-1].ip[F[i-1].ip.length-1].c)return"zincir";if(new Set(f.ip.map(q=>q.c)).size!==f.ip.length)return"aynı sayı";return null}};GOREV["ksif"+g]=g===1?"Balık sürülerini say, kilidin şifresini bul":"Okti'nin sorularını çöz, kilidin şifresini bul"});
/*ksif]*/
/*[dkatla*/
// =====================================================================================
// 3) DENİZ KABUĞU AYNA (dkatla, 2 Ocak, 1. sınıf). Konu aynı: ayna görüntüsünü eşit uzaklıkta karşıya koyma.
//    KONU KARARI GEREKİR: MEB 2024'te simetrik şekli tamamlama 3. sınıfta (MAT.3.3.7); Barış abiye sorulacak.
//    Boş Tamam sayılmaz; yanlışta yalnız ilk hatalı kabuğun adımları sayılır, kilit açılınca işaretler kalkar, çocuğun kabukları kalır.
//    Turlar bağlı: aynı kabuklar → aynadan birer adım uzaklaşır → iki kabuk daha gelir → dalga kabukları aynanın öbür yanına taşır.
// =====================================================================================
const AY={W:380,H:324,C:50,R:4,D:3,Y0:22,AW:26,
  // yan: -1 sol, 1 sağ; d: aynaya uzaklık (1–3)
  kutu(yan,r,d){const m=190+yan*(this.AW/2+(d-.5)*this.C);return{x:m-this.C/2,y:this.Y0+r*this.C,w:this.C,h:this.C}},
  var_(L,q){return L.some(z=>z[0]===q[0]&&z[1]===q[1])},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.on=[];S.yan=null;S.okT=null;S.bas=S.t;S.dok=null;
    A.btn("↩ Temizle",()=>{if(S.locked)return;this.don(S);S.on=[]});
    A.btn("Tamam",()=>{if(S.locked)return;this.don(S);if(!S.on.length){soyle(S,"Önce kabukları koy!");return}
      const fz=S.on.find(q=>!this.var_(f.kab,q)),ek_=f.kab.find(q=>!this.var_(S.on,q));if(!fz&&!ek_){S.okT=S.t;bitir(S,A);return}
      const es=fz&&f.kab.find(q=>q[0]===fz[0]&&!this.var_(S.on,q));S.yan={t:S.t,fz:fz||null,es:es||(fz?null:ek_)};soyle(S,fz?(es?"Turuncu kabuk aynaya eşi kadar uzak değil!":"Turuncu kabuğun karşısında eşi yok!"):"Bir kabuğun görüntüsü eksik!");A.fail();S.yan.k=kilitli()},"")},
  don(S){if(S.yan){S.yan=null;S.msg=null}},
  down(p,S){const f=S.f;if(S.locked)return;this.don(S);for(let r=0;r<this.R;r++)for(let d=1;d<=this.D;d++){if(!hit(p,this.kutu(-f.yon,r,d)))continue;const i=S.on.findIndex(q=>q[0]===r&&q[1]===d);if(i>=0)S.on.splice(i,1);else S.on.push([r,d]);S.dok={r,d,t:S.t};S.msg=null;ses("pop");mesajSil();return}
      for(let r=0;r<this.R;r++)for(let d=1;d<=this.D;d++)if(hit(p,this.kutu(f.yon,r,d))){soyle(S,"Görüntüler aynanın öbür yanına gelecek.");return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,T=S.t,a=azHareket()?.35:1,ok=S.locked&&S.okT!=null,Y=S.yan,C=this.C,h=this.R*C;if(yanBitti(S,Y))this.don(S);
    kum(x,W,this.Y0+h-14,H-this.Y0-h);
    for(const yan of[-1,1]){const bx=yan<0?190-this.AW/2-3*C:190+this.AW/2;x.fillStyle=yan===f.yon?"#fff6dc":"#e4f4ff";x.beginPath();x.roundRect(bx-4,this.Y0-4,3*C+8,h+8,10);x.fill();for(let r=0;r<this.R;r++)for(let d=1;d<=3;d++){const b=this.kutu(yan,r,d);x.strokeStyle=yan===f.yon?"#e3cd98":"#8fc3e6";x.lineWidth=1.6;x.beginPath();x.roundRect(b.x+2,b.y+2,b.w-4,b.h-4,8);x.stroke()}}
    // ayna
    {const g=x.createLinearGradient(190-9,0,190+9,0);g.addColorStop(0,"#bcd9ee");g.addColorStop(.5,"#ffffff");g.addColorStop(1,"#9cc4e2");x.fillStyle="#8a5526";x.beginPath();x.roundRect(190-12,this.Y0-10,24,h+20,8);x.fill();x.fillStyle=g;x.beginPath();x.roundRect(190-8,this.Y0-5,16,h+10,5);x.fill();x.save();x.beginPath();x.roundRect(190-8,this.Y0-5,16,h+10,5);x.clip();x.strokeStyle="rgba(255,255,255,.95)";x.lineWidth=5;const p=(T*1.1*a)%(h+60)-30;x.beginPath();x.moveTo(178,this.Y0+p+14);x.lineTo(202,this.Y0+p-10);x.stroke();x.restore()}
    const kabuk=(yan,q,i,o)=>{const b=this.kutu(yan,q[0],q[1]),u=o&&o.gel!=null?o.gel:1,vur=S.dok&&!(o&&o.asil)&&S.dok.r===q[0]&&S.dok.d===q[1]?Math.max(0,1-(T-S.dok.t)/14):0;spr(x,"hr_spiral_shell",b.x+C/2+(o&&o.dx||0),b.y+C/2+Math.sin(T*.06+i*1.7)*2.2*a,38*(.4+.6*u)*(1+vur*.15),{flip:yan>0,rot:Math.sin(T*.05+i*2)*.12*a*(yan>0?-1:1),al:u})};
    // asıl kabuklar: önceki turdaki yerlerinden bu turdaki yerlerine kayar
    const g=yum((T-S.bas)/50);f.kab.forEach((q,i)=>{const o=f.once&&f.once[i];if(o&&f.yon===f.onceYon)kabuk(f.yon,q,i,{asil:1,dx:-f.yon*(q[1]-o[1])*C*(1-g)});else kabuk(f.yon,q,i,{asil:1,gel:f.once?g:1})});
    S.on.forEach((q,i)=>kabuk(-f.yon,q,i+9));
    // yanlış: ilk hatalı kabuk ile karşısındakinin aynaya adımları kendi karelerinde sayılır
    if(Y){const p=.6+.4*Math.sin(T/7),cer=(yan,q,col)=>{const b=this.kutu(yan,q[0],q[1]);x.strokeStyle=col;x.lineWidth=4;x.beginPath();x.roundRect(b.x+3,b.y+3,C-6,C-6,9);x.stroke()},adim=(yan,q,col)=>{const n=clamp(Math.floor((T-Y.t)/16)+1,0,q[1]);for(let d=1;d<=n;d++){const b=this.kutu(yan,q[0],d);x.fillStyle=col;x.beginPath();x.arc(b.x+(yan>0?C-12:12),b.y+12,10,0,PI2);x.fill();yaz(x,d,b.x+(yan>0?C-12:12),b.y+13,14,"#fff","900")}};
      x.save();x.globalAlpha=p;if(Y.fz)cer(-f.yon,Y.fz,"#f08a24");if(Y.es)cer(f.yon,Y.es,Y.fz?"#2f80d8":"#f08a24");x.restore();if(Y.fz)adim(-f.yon,Y.fz,"#d96c0a");if(Y.fz&&Y.es)adim(f.yon,Y.es,"#2f80d8")}
    // doğru: her kabuktan görüntüsüne ışık gider
    if(ok)f.kab.forEach((q,i)=>{const e=yum((T-S.okT-i*16)/22);if(e<=0)return;const p=this.kutu(f.yon,q[0],q[1]),k=this.kutu(-f.yon,q[0],q[1]),x0=p.x+C/2,x1=k.x+C/2,y=p.y+C/2;x.save();x.strokeStyle="rgba(255,206,60,.9)";x.lineWidth=4;x.lineCap="round";x.setLineDash([2,8]);x.beginPath();x.moveTo(x0,y);x.lineTo(ara(x0,x1,e),y);x.stroke();x.restore();[[f.yon,p],[-f.yon,k]].forEach((z,j)=>{if(j&&e<1)return;x.save();x.globalAlpha=.5+.3*Math.sin(T/9+i);x.fillStyle="#ffe066";x.beginPath();x.roundRect(z[1].x+3,z[1].y+3,C-6,C-6,9);x.fill();x.restore();kabuk(z[0],q,i+j*9,{asil:1})})});
    serit(x,W,H,{h:54,soz:sozSec(S,ok,"Ayna resmi tamamlandı!",S.on.length?"Her kabuğun görüntüsü tam karşısında durur.":"Boş kareye dokun, görüntüyü koy."),mood:ok?"wow":"happy",hop:ok?T-S.okT:0})}};
OYUN.dkatla={sinif:1,spec:F=>Object.assign({},AY,{bg:denizBg}),
  denet(f,i,F){if(new Set(f.kab.map(String)).size!==f.kab.length)return"aynı kare";if(f.kab.some(q=>q[1]<1||q[1]>3||q[0]<0||q[0]>3))return"dışarıda";if(i&&f.kab.length<F[i-1].kab.length)return"azaldı";return new Set(f.kab.map(q=>q[1])).size<2?"tek uzaklık":null},
  uret(r){const sat=karis(r,[0,1,2,3]),k1=[[sat[0],1],[sat[1],2],[sat[2],1]],k2=k1.map(q=>[q[0],q[1]+1]),bos=karis(r,[[sat[3],1],[sat[3],3],[sat[0],r()<.5?1:3],[sat[1],1]]),k3=k2.concat([bos[0],bos.find(q=>q[0]!==bos[0][0])]);
    // 4. tur: aynı kabuklar öbür yanda, bir yeni kabukla
    const hep=[];for(let y=0;y<4;y++)for(let d=1;d<=3;d++)if(!AY.var_(k3,[y,d]))hep.push([y,d]);const k4=k3.concat([sec(r,hep)]);
    const T=(kab,yon,once,onceYon,q,hint)=>({kab,yon,once,onceYon,q,hint,a:"ayna-"+yon+"-"+kab.join("."),t:"Aynada görüntü",ansTxt:"Ayna resmi tamamlandı",celebMs:3200});
    return[T(k1,-1,null,-1,"Aynadaki görüntüler kayboldu! Görüntüleri aynanın sağına, kabukların tam karşısına koy.","Kabuk aynaya kaç kare uzaksa görüntüsü de o kadar uzak."),
      T(k2,-1,k1,-1,"Kabuklar aynadan birer kare uzaklaştı. Görüntüler nereye gelir? Sağa koy.","Aynadan başla, kareleri 1, 2, 3 diye say."),
      T(k3,-1,k2,-1,"İki kabuk daha geldi. Beş görüntüyü de aynanın sağına koy.","Bir sırayı bitir, sonra alttaki sıraya geç."),
      T(k4,1,k3,-1,"Dalga kabukları sağa taşıdı, bir kabuk daha getirdi. Görüntüleri sola koy.","Şimdi kareleri aynadan sola doğru say.")]}};
GOREV.dkatla="Kabukların görüntüsünü aynanın karşı yanına koy";
/*dkatla]*/

// @@YENİ OYUNLAR BU SATIRIN ÜSTÜNE@@
// =====================================================================================
// KAYIT: ilk 4 tur yalnız oyun açılırken (startPlay sürerken) verilir; 5. tur eskisi gibi kalır; gün sırası hesabına girmez
// =====================================================================================
let AC=0; // >0: startPlay sürüyor
{const _sp=startPlay;startPlay=function(){AC++;try{return _sp.apply(this,arguments)}finally{AC--}}}
{const _d2=dailyFacts2;dailyFacts2=function(g,ds,id){const F=_d2.apply(this,arguments);if(!AC||!benim(g,ds,id))return F;
  try{const B=turlar(+g,String(ds),id),Y=Array.isArray(F)?F.slice():[];for(let i=0;i<4;i++)Y[i]=B[i];
    if(!Y[4]){Y[4]=B[4]||kopya(B[3]);Y[4].fin=true;Y[4].lvl="F"}
    return Y}catch(e){zbErr("tur "+id,e);Z.kapali[id]=1;return F}}}
if(typeof setFor==="function"){const _sf=setFor;setFor=function(m,g){const L=_sf.apply(this,arguments);try{if(+m===1&&Array.isArray(L))L.forEach(x=>{const o=x&&OYUN[x.id];if(o&&o.sinif===+g&&GOREV[x.id]&&!Z.kapali[x.id])x.task=GOREV[x.id]})}catch(e){}return L}}
Object.keys(OYUN).forEach(id=>{const eski=ENGINES[id];if(typeof eski!=="function")return;
  ENGINES[id]=function(area){
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._zb11===id)}catch(e){}
    if(bizim){try{try{area.classList.remove("zb6-ovg")}catch(_){}const sp=guvenli(OYUN[id].spec(game.facts.filter(f=>f&&f._zb11===id)),id);return sbEngine(sp)(area)}
      catch(e){zbErr("motor "+id,e);Z.kapali[id]=1;try{area.innerHTML="";game.facts=dailyFacts2(store.grade,game.date,id)}catch(_){}}}
    return eski.call(this,area)}});
Z.OYUN=OYUN;Z.GOREV=GOREV;
}catch(e){zbErr("katman",e)}
})();
