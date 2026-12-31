/* =====================================================================================
   SAYIGO · tarama_zb20.js (25 Aralık 2026) · KONU KARARLARI (KONU_KARARLARI.md, Mustafa): dkatla, ypus1, ypus3, dcboya, sonar, dkesir
   Sayfaya zb18'den sonra, zb14'ten önce yüklenir. window.zb20Oyun.kapali[id]=1 oyunu eski hâliyle açar. Kaynak: duzelt2/zb20/*.js, derleme duzelt2/yap20.py
   Yeni turlar yalnız startPlay sürerken ilk 4 tura konur; 5. tur (final) ve gün sırası olduğu gibi kalır.
   ===================================================================================== */
;(function(){
"use strict";
if(window.zb20Oyun)return; /* script etiketinin kimliği zbk20 olmalı; window.zb20 adı kullanılmaz */
const Z=window.zb20Oyun={surum:"25.12-1",hata:[],kapali:{}};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("zb20 "+yer,e)}catch(_){}};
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
function turlar(g,ds,id){const key=g+"|"+ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|zb20"));for(let i=0;i<5;i++)r();const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length<4)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._zb20=id;f.keepOrder=1;f.lvl=["E","E","N","N","F"][i];if(f.celebMs==null)f.celebMs=2800});ONB[key]=JSON.stringify(F)}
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
// yanlış gösterisi bitti mi: kilit açılınca (kilit yoksa kısa süre sonra)
const kilitGecti=(an,S,bekle)=>{if(kilitli()){an.kg=1;return false}return !!an.kg||S.t-(an.bitT||0)>(bekle||170)};
// kuşbakışı deniz (zb10'dan): dalga, ada, tekne, dönüş oku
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
// dönüş oku: yarım daire üstünde ok başı. yon 1: saat yönü, −1: tersi
function donOk(x,cx,cy,r,yon,col,lw){x.save();x.translate(cx,cy);if(yon<0)x.scale(-1,1);x.strokeStyle=x.fillStyle=col;x.lineWidth=lw||2.4;x.lineCap="round";x.beginPath();x.arc(0,0,r,-Math.PI*1.15,Math.PI*.28);x.stroke();const q=Math.PI*.28,X=Math.cos(q)*r,Y=Math.sin(q)*r,h=(lw||2.4)*1.9;x.translate(X,Y);x.rotate(q+Math.PI/2);x.beginPath();x.moveTo(0,h*1.15);x.lineTo(-h,-h*.45);x.lineTo(h,-h*.45);x.closePath();x.fill();x.restore()}
const ADLAR={}; // id -> [yeni ad]
// =====================================================================================
// 1) SONAR TAHMİNİ (sonar, 3. sınıf 31 Ocak). Sahne ve 1–3. tur zb7'deki gibi. KARAR: 4. turda iki sonarın kesişimi kalktı, tek sonar var.
//    4. tur: sonar yine yüzlüğe yuvarlar, çizgide sayılar yirmişer; tam ortadaki sayı (350) çizgide yazmadığı için "5 sola, 4 sağa" kalıbı tutmaz.
//    Yıl içindeki sıra: yuvarlama (MAT.3.1.3) 1. temada (3. sınıf 1. kitap s. 28–39), Ocak'tan önce işlenir.
// =====================================================================================
// zb7 çizimi kalın halkayı adim*10 katlarına koyar. 4. turda adim 10 kalır, sayıların arası "ara"dan (20) gelir; halka yüzlüklerde (söylenen sayıda) durur.
function snSpec(F){return Object.assign({},window.zb7Oyun.OYUN.sonar.spec(F),{no(f,i){return f.mer+(i-7)*(f.ara||f.adim)}})}
OYUN.sonar={sinif:3,spec:F=>snSpec(F),uret(r,ds){const E=window.zb7Oyun.OYUN.sonar,SN=snSpec([]),F=E.uret(r,ds),m3=F[2].sonar[0].h,al=F.slice(0,3).map(f=>SN.sinir(f));
    let m4,k,t,s,d=0;do{m4=m3>=700?m3-100*ri(r,1,2):m3+100;k=ri(r,-2,1);t={mer:m4+k*10,adim:10,ara:10,/* k: 450 ve 550 çizgide görünür */sonar:[{b:100,h:m4}]};s=SN.sinir(t);if(d++>200)throw new Error("sonar 4")}while(al.some(q=>q[0]===s[0]||q[1]===s[1]));
    const n0=SN.no(t,s[0]),n1=SN.no(t,s[1]);
    F[3]=Object.assign(t,{lo_:s[0],hi_:s[1],balina:ri(r,s[0]+1,s[1]-1),bas:[clamp(s[0]+1,0,14),clamp(s[0]+2,0,14)],a:"sonar-100_"+m4+"-10",ansTxt:"çizgide "+ek(n0,"den")+" "+ek(n1,"e")+" kadar olanlar uyar",ozet:"",t:"Yuvarlama ve tahmin",celebMs:3600,
      q:"Balina son kez daldı, sonar yüzlüğe "+m4+" diyor. En yakın yüzlüğü "+m4+" olan bütün sayıları aydınlat.",hint:m4-50+" hangi yüzlüğe yuvarlanır? "+(m4+50)+" hangi yüzlüğe yuvarlanır?"});
    return F},
  denet(f,i,F){const SN=snSpec([]),s=SN.sinir(f);return s[1]-s[0]<4||s[0]<1||s[1]>13?"aralık "+s:SN.no(f,0)<1||SN.no(f,14)>1000?"sınır":f.bas[0]===s[0]&&f.bas[1]===s[1]?"zaten doğru":f.sonar.length>1&&i<4?"iki sonar":null}};
GOREV.sonar="Sonarın yuvarladığı sayıdan balinanın yerini bul";
// =====================================================================================
// 2) MERCAN KATLARI (dcboya, 3. sınıf 19 Ocak). Sahne ve 1–2. tur zb7'deki gibi. KARAR: 3–4. turda ortak kat aratma kalktı; dört turda da hazır kuleye eşitlenir.
//    3. tur: kumda fazla kat bekler, çocuk fazlayı geri yollar. 4. tur: hazır kulenin yan sayıları silik; boyu katlardan sayılır, sonra sağ kule kurulur.
//    Yıl içindeki sıra: ritmik sayma ve katlar (MAT.3.1.4) 1. temada (3. sınıf 1. kitap s. 40–55), Ocak'tan önce işlenir.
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
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(!S.iz.length||!S.n[0]||!S.n[1]){soyle(S,f.bas[1]?"Önce sağ kulenin katlarını düzelt.":"Önce sağ kule için kat ekle.");return}S.msg=null;S.an={t0:S.t,bitti:false,T1:Math.max(this.hazir(f,0)?0:S.n[0],S.n[1])*7+16}},"")},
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
      if(hz&&f.silik&&!ok)this.etk(x,"?",cx-this.w/2-17,this.Y0-n*k*U+9,"rgba(10,40,80,.72)");   // 4. tur: sayılar silik, kule boyu katlardan sayılır
      // ritmik sayma: hazır kulede hep yazar; çocuğun kulesinde yalnız köprü düz kurulunca
      if(hz&&!f.silik||ok)for(let i=0;i<n;i++)this.etk(x,String((i+1)*k),s?cx+this.w/2+17:cx-this.w/2-17,this.Y0-(i+1)*k*U+Math.min(9,k*U/2),ok&&i===n-1?"#1f7a55":"rgba(10,40,80,.72)",Math.min(18,k*U-2))}
    // geri alınan kat kumdan kalkar
    S.uc=S.uc.filter(q=>S.t-q.t<16);S.uc.forEach(q=>{const u=(S.t-q.t)/16;this.karoCiz(x,{x:q.x,y:q.y-u*34,w:q.w,h:q.h},q.k,q.s,1-u)});
    // köprü: yalnız Tamam'dan sonra, kuleler yükselince
    const xa=this.cx[0]+this.w/2-8,xb=this.cx[1]-this.w/2+8;let yen={x:this.cx[0]+Math.sin(S.t/34)*9*a,y:S.ty[0],rot:0};const egim=Math.atan2(yR-yL,xb-xa);
    if(an&&es>T1){const e2=es-T1,u=yum(e2/24),kotu=hL!==hR;x.save();x.lineCap="round";const ex=xa+(xb-xa)*u,ey=yL+(yR-yL)*u;x.strokeStyle="rgba(20,40,60,.3)";x.lineWidth=11;x.beginPath();x.moveTo(xa,yL+3);x.lineTo(ex,ey+3);x.stroke();x.strokeStyle=ok?"#2fbf83":kotu&&u>=1?"#ff8a3c":"#8d5a2c";x.lineWidth=10;x.beginPath();x.moveTo(xa,yL);x.lineTo(ex,ey);x.stroke();x.strokeStyle=ok?"#a9f0cf":"#e6b87c";x.lineWidth=5;x.beginPath();x.moveTo(xa,yL-1);x.lineTo(ex,ey-1);x.stroke();x.restore();
      if(ok){const v=yum((S.t-S.okT)/70);yen={x:this.cx[0]+(this.cx[1]-30-this.cx[0])*v,y:yL-3*Math.sin(Math.min(1,v)*Math.PI),rot:Math.sin(S.t/4)*.06*(v<1?1:0)}}
      else if(kotu&&!an.bitti&&e2>28){const v=(e2-28)/46,g=v<.55?yum(v/.55)*.36:.36*(1-yum((v-.55)/.45));yen={x:this.cx[0]+(xb-this.cx[0])*g,y:yL+(yR-yL)*Math.max(0,(this.cx[0]+(xb-this.cx[0])*g-xa)/(xb-xa)),rot:g>.1?egim:0}}}
    // anne yengeç solda, yavrusu sağda (kule yükselince yukarı çıkar)
    const zip=ok&&S.t-S.okT>66?-Math.abs(Math.sin((S.t-S.okT)/7))*7*a:0;
    sprG(x,"hr_crab",yen.x+(an?0:Math.sin(S.t/26)*3*a),yen.y+3+zip-(an?0:Math.abs(Math.sin(S.t/13))*2.5*a),46,{renk:"kirmizi",rot:yen.rot,yon:"w"});
    sprG(x,"hr_crab",this.cx[1]+(ok?16*yum((S.t-S.okT)/40):0)+Math.sin(S.t/21)*5*a,S.ty[1]+2+(ok?zip*1.3:-Math.abs(Math.sin(S.t/17))*2.5*a),29,{renk:"turuncu",yon:"w"});
    if(ok&&S.t-S.okT>62){const z=S.t-S.okT-62;[0,1].forEach(i=>{const u=((z+i*34)%68)/68;spr(x,"e_2665",this.cx[1]-8+i*16+Math.sin(z/9+i)*3,yR-44-u*26,18,{al:1-u})})}
    if(ok){const b={x:W/2-53,y:clamp(yL+13,40,171),w:106,h:58};kart(x,b,"",12,{bg:"#eafff5",line:"#1f7a55",lw:3});yaz(x,S.n[0]+" × "+f.kt[0]+" = "+hL,W/2,b.y+18,18,MK_RENK[0][2],"900");yaz(x,S.n[1]+" × "+f.kt[1]+" = "+hR,W/2,b.y+41,18,MK_RENK[1][2],"900")}
    // kat düğmeleri: üstünde eklenecek katın boyu yazar
    if(!ok)this.dug(f).forEach(d=>{const k=f.kt[d.s],R=MK_RENK[d.s],al=an?.45:1;kutuCiz(x,d,"",12,{bg:"#fff7e0",al});x.save();x.globalAlpha=al;const g=x.createLinearGradient(0,d.y+5,0,d.y+33);g.addColorStop(0,R[0]);g.addColorStop(1,R[1]);x.fillStyle=g;x.strokeStyle=R[2];x.lineWidth=1.8;x.beginPath();x.roundRect(d.x+40,d.y+5,66,28,7);x.fill();x.stroke();yaz(x,"＋",d.x+21,d.y+20,24,"#5b3fd6","900");yaz(x,ek(k,"lik"),d.x+73,d.y+20,18,R[2],"900");x.restore()});
    kabarcikCiz(x,S);
    serit0(x,W,H,{ow:52,soz:sozSec(S,ok,"Köprü düz! Yavrusuna kavuştu.",an&&!an.bitti?(es<T1?"Kuleler yükseliyor…":"Köprü kuruluyor…"):!S.iz.length?f.bas[1]?"Kumda fazla kat var. Kata dokun, geri gitsin.":"Alttaki düğmeye dokun, kat eklensin.":"Kumdaki kata dokunursan geri gider."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function mkTur(kA,kB,nA,o){const h=nA*kA;return Object.assign({kt:[kA,kB],bas:[nA,0],sabit:1,boyu:h,a:"kat-"+kA+"-"+kB+"-"+h+"-"+(o.fz||0)+(o.silik||0),ansTxt:"iki kule de "+h+" boyunda",celebMs:3600,t:ek(kB,"in")+" katları"},o,{bas:[nA,o.fz?h/kB+o.fz:0]})}
OYUN.dcboya={sinif:3,spec:F=>Object.assign({},MK),
  denet(f,i,F){const h=f.boyu,[p,s]=f.kt;return h%p||h%s||h>30||h<12?"boy "+h:h+s>MK.cap||h/s>8?"sığmıyor":f.bas[1]*s>MK.cap||f.bas[1]>MK.maxN?"fazla kat sığmıyor":f.bas[1]*s===h?"zaten eşit":p===s?"aynı kat":i&&i<4&&(F[i-1].boyu/F[i-1].kt[1]===h/s||F[i-1].kt[1]===s||F[i-1].boyu===h)?"önceki turla aynı":null},
  uret(r){for(let d=0;d<4000;d++){const k1=sec(r,[3,4,5,6]),k2=sec(r,[3,4,5,6,7].filter(k=>k!==k1)),T=[];
      const kur=(k,lo,hi,S_)=>{const A=[];for(let h=lo;h<=hi;h++)if(h%k===0)for(const s of S_)if(h%s===0&&s!==k&&h/s>1&&h/s<=8&&h+s<=MK.cap&&h/k<=8)A.push([k,s,h]);return A.length?sec(r,A):null};
      T.push(kur(k1,12,16,[3,4,5,6,8]),kur(k1,18,30,[3,4,5,6,9,10]),kur(k2,15,24,[3,4,5,6]),kur(k2,18,24,[6,7,8,9]));if(T.some(q=>!q))continue;
      const n=T.map(q=>q[2]/q[1]);if(T.some((q,i)=>i&&(q[2]===T[i-1][2]||q[1]===T[i-1][1]||n[i]===n[i-1]))||T[1][2]<=T[0][2]||n[3]<3||T[3][2]/k2<3)continue;
      const fz=[1,2,3].filter(e=>n[2]+e<=9&&(n[2]+e)*T[2][1]<=MK.cap);if(fz.length<2)continue;const e=sec(r,fz),[a1,a2,a3,a4]=T;
      return[mkTur(k1,a1[1],a1[2]/k1,{q:"Yengeç yavrusuna geçecek. Her katın boyu "+a1[1]+". Sağ kuleyi sol kuleyle aynı boya getir.",hint:ek(a1[1],"er")+" say. Sol kulenin boyuna gelince dur."}),
        mkTur(k1,a2[1],a2[2]/k1,{q:"Sol kule yükseldi. Bu kez her katın boyu "+a2[1]+". Sağ kuleyi sol kuleyle aynı boya getir.",hint:"Sol kulenin en üstündeki sayıya bak. "+ek(a2[1],"er")+" sayarak oraya var."}),
        mkTur(k2,a3[1],a3[2]/k2,{fz:e,q:"Sol kule yenilendi. Kumda her katın boyu "+a3[1]+", ama fazla kat var. Fazlasını geri yolla, kuleler aynı boyda olsun.",hint:"Kumdaki katları "+ek(a3[1],"er")+" say. Sol kulenin boyunu geçenler fazladır."}),
        mkTur(k2,a4[1],a4[2]/k2,{silik:1,q:"Dalga sol kulenin sayılarını sildi. Boyunu kendin bul. Her katın boyu "+a4[1]+". Sağ kuleyi aynı boya getir.",hint:"Önce sol kulenin katlarını "+ek(k2,"er")+" say. Sonra "+ek(a4[1],"er")+" sayarak aynı sayıya var."}),
        mkTur(4,3,3,{q:"İki kule aynı boyda olsun. Sağ kulede kaç kat gerekir?",hint:"3'er say."})]}
    throw new Error("kule yok")}};
GOREV.dcboya="Katları sayarak iki mercan kulesini aynı boya getir";
// =====================================================================================
// 3) KARELİ DENİZ (ypus3 ve ypus1'in ortak sahnesi): 6 × 4 kare, kayalar, adım kartları. Kuşbakışı.
// =====================================================================================
const KR={W:380,H:398,bg:kusBg,s:58,ox:16,oy:7,
  mer(c){return{x:this.ox+(c[0]+.5)*this.s,y:this.oy+(c[1]+.5)*this.s}},
  kare(p){const c=Math.floor((p.x-this.ox)/this.s),r2=Math.floor((p.y-this.oy)/this.s);return c<0||r2<0||c>5||r2>3?null:[c,r2]},
  dis(c){return c[0]<0||c[1]<0||c[0]>5||c[1]>3},
  izgara(x,S){x.save();for(let r2=0;r2<4;r2++)for(let c=0;c<6;c++){x.fillStyle=(r2+c)%2?"rgba(255,255,255,.17)":"rgba(255,255,255,.05)";x.fillRect(this.ox+c*this.s,this.oy+r2*this.s,this.s,this.s)}x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=1.4;x.beginPath();for(let c=0;c<=6;c++){x.moveTo(this.ox+c*this.s,this.oy);x.lineTo(this.ox+c*this.s,this.oy+4*this.s)}for(let r2=0;r2<=4;r2++){x.moveTo(this.ox,this.oy+r2*this.s);x.lineTo(this.ox+6*this.s,this.oy+r2*this.s)}x.stroke();
    // akıp giden dalgacıklar: bekleyen deniz donuk kalmaz
    const t=S.t,a=azHareket()?0:1;x.lineCap="round";x.lineWidth=2.6;for(let i=0;i<9;i++){const X=(i*83+t*.55*a)%410-15,Y=this.oy+14+(i*67)%210+Math.sin(t/20+i)*3*a;x.strokeStyle="rgba(255,255,255,.5)";x.beginPath();x.moveTo(X-11,Y);x.quadraticCurveTo(X-5.5,Y-6,X,Y);x.quadraticCurveTo(X+5.5,Y-6,X+11,Y);x.stroke()}x.restore()},
  kaya(x,c,t,i,vur){const q=this.mer(c),e=vur?Math.sin(t/2)*1.5:0;x.save();x.fillStyle="rgba(255,255,255,.7)";x.beginPath();x.ellipse(q.x,q.y+11,23+Math.sin(t/24+i)*1.4,9,0,0,PI2);x.fill();x.restore();sprG(x,"hr_rock",q.x+e,q.y+17,40,{flip:i%2===1})},
  ok(x,cx,cy,d,b,col){x.save();x.translate(cx,cy);x.rotate(d*Math.PI/2);x.fillStyle=col;x.beginPath();x.moveTo(0,-b);x.lineTo(b*.85,-b*.1);x.lineTo(b*.32,-b*.1);x.lineTo(b*.32,b*.9);x.lineTo(-b*.32,b*.9);x.lineTo(-b*.32,-b*.1);x.lineTo(-b*.85,-b*.1);x.closePath();x.fill();x.restore()},
  // yan yana adım kartları; n kartlık yer
  kartYer(n,i,top){const g=4,w=Math.min(top||74,(372-(n-1)*g)/n);return{x:190-(n*w+(n-1)*g)/2+i*(w+g),y:246,w,h:46}},
  dugYer(n,i){const g=10,w=Math.min(112,(364-(n-1)*g)/n);return{x:190-(n*w+(n-1)*g)/2+i*(w+g),y:299,w,h:40}}};
// ayna: yatay (m) ve dikey (v) çevirme; her çevirmede sağ ile sol yer değişir
const krC=(c,m,v)=>[m?5-c[0]:c[0],v?3-c[1]:c[1]],krD=(d,m,v)=>(m&&d%2?4-d:v&&d%2===0?2-d:d)%4;

// =====================================================================================
// 4) POSTA GEMİSİ (ypus3, 3. sınıf 11 Ocak). KARAR: çeyrek dönüş, saat yönü, kuzey ve güney yok; "sağa dön, sola dön, ilerle", en çok 5 adımlı yönerge (MAT.3.2.5).
//    1. tur 3 adımlı, 2. tur 5 adımlı yönergeyi izle, varılacak kareye şamandıra koy; 3. tur yanlış yazılmış bir adımı düzelt; 4. tur 5 adımlık yönergeyi kendin yaz.
//    Yanlışta gemi 1–2. turda yalnız ilk adımları gider ve sise girer (varılacak yer görünmez); 3–4. turda çocuğun yönergesini uygular. Sonra başa döner.
//    Yıl içindeki sıra: "Yönergeleri Yorumlama" 3. temanın sonuna doğru (3. sınıf 2. kitap s. 48–58), yaklaşık Mart. Ocak'ta önden gelir; 2. sınıftaki sağa, sola dönme (MAT.2.3.6) yeter.
// =====================================================================================
const YG=Object.assign({},KR,{
  ad(k){return k==="R"?"sağa dön":k==="L"?"sola dön":k+" ilerle"},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.sec=null;S.kr=f.tip==="yaz"?[]:f.kart.slice();S.iz=[];S.gel=S.t;S.ad=0;S.yr=null;
    A.btn("↩ Geri al",()=>{if(S.locked||S.an)return;S.msg=null;if(f.tip==="izle"){if(S.yr)return;if(S.sec){S.sec=null;ses("pop")}else if(S.ad>0){S.ad--;ses("pop")}return}if(S.iz.length){S.kr=S.iz.pop();ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(f.tip==="izle"&&!S.sec){soyle(S,"Önce geminin varacağı kareye dokun.");return}if(f.tip==="duzelt"&&S.kr.join()===f.kart.join()){soyle(S,"Hangi adım değişmeli? Bul, karta dokun.");return}if(f.tip==="yaz"&&!S.kr.length){soyle(S,"Önce adımları sırayla ekle.");return}
      S.msg=null;S.ad=0;S.yr=null;const dog=f.tip==="izle"?String(S.sec)===String(f.hd):null,P=this.yol(f,f.tip==="izle"?f.kart:S.kr);let n=P.L.length;if(f.tip==="izle"&&!dog)n=P.L.findIndex(q=>q.k===f.kart.length-1);
      S.an={t0:S.t,P,n,ok:f.tip==="izle"?dog:!P.carp&&String(P.son)===String(f.hd),sis:f.tip==="izle"&&!dog,bitti:false,AD:20,top:n*20+14}},"")},
  // yönergeyi uygular: her parça bir kare ya da bir dönüş. carp: kayaya ya da haritanın dışına
  yol(f,K){let c=f.bas.slice(),d=f.yon,carp=null;const L=[];for(let k=0;k<K.length&&!carp;k++){const q=K[k];if(q==="R"||q==="L"){const y=q==="R"?1:-1;L.push({k,don:y,c:c.slice(),d});d=mod4(d+y);continue}
      for(let i=0;i<+q;i++){const n=[c[0]+YV[d][0],c[1]+YV[d][1]];if(this.dis(n)||f.kaya.some(z=>String(z)===String(n))){carp=n;L.push({k,a:c.slice(),b:n,d,carp:1});break}L.push({k,a:c.slice(),b:n,d});c=n}}return{L,son:c,yon:d,carp}},
  down(p,S,A){const f=S.f;if(S.locked||S.an)return;
    if(f.tip==="izle"){if(S.yr)return;const kn=f.kart.length;for(let i=0;i<kn;i++)if(hit(p,this.kartYer(kn,i,kn===3?96:74),2)){if(i<S.ad){S.ad=i;S.msg=null;ses("pop");mesajSil();return}if(i===kn-1){soyle(S,S.ad<i?"Önce "+(S.ad+1)+". karta dokun.":"Son adımı sen bul. Şamandırayı koy.");return}if(i>S.ad){soyle(S,"Önce "+(S.ad+1)+". karta dokun.");return}const G=this.yol(f,f.kart.slice(0,i+1)).L.filter(q=>q.k===i);S.yr={t0:S.t,L:G,k:i};S.msg=null;ses("pop");mesajSil();return}const c=this.kare(p);if(!c){soyle(S,"Denizdeki karelerden birine dokun.");return}if(String(c)===String(f.bas)||f.kaya.some(z=>String(z)===String(c))){soyle(S,"Burası dolu. Boş bir kareye dokun.");return}if(S.ad&&String(c)===String(this.yol(f,f.kart.slice(0,S.ad)).son)){soyle(S,"Gemi şimdi burada. Kalan kartlarla nereye gider?");return}S.sec=S.sec&&String(S.sec)===String(c)?null:c;S.msg=null;S.dT=S.t;ses("pop");mesajSil();return}
    if(f.tip==="duzelt"){for(let i=0;i<S.kr.length;i++)if(hit(p,this.kartYer(5,i),3)){S.iz.push(S.kr.slice());const k=S.kr[i];S.kr[i]=k==="R"?"L":k==="L"?"R":k%4+1;S.msg=null;S.dK=i;S.dT=S.t;ses("pop");mesajSil();return}soyle(S,"Değişmesi gereken karta dokun.");return}
    for(let i=0;i<3;i++)if(hit(p,this.dugYer(3,i),3)){const k=["L","1","R"][i],n=S.kr.length,s=S.kr[n-1];if(k==="1"&&n&&s!=="R"&&s!=="L"){if(+s>=5){soyle(S,"Bir kartta en çok 5 adım olur.");return}S.iz.push(S.kr.slice());S.kr[n-1]=+s+1}else{if(n>=5){soyle(S,"En çok beş adım yazılır.");return}S.iz.push(S.kr.slice());S.kr.push(k==="1"?1:k)}S.msg=null;S.dK=S.kr.length-1;S.dT=S.t;ses("pop");mesajSil();return}},
  kartCiz(x,b,k,no,o){kart(x,b,"",12,{bg:o.et?"#fff3bf":o.ok?"#e2f8ea":"#fffdf5",line:o.et?"#f08a24":o.ok?"#2f9e44":"#1f5fa8",lw:o.et?3.5:2});if(k==null){yaz(x,"?",b.x+b.w/2,b.y+b.h/2+1,20,"#9aa7bd","900");return}const cx=b.x+b.w/2+7;if(k==="R"||k==="L")donOk(x,cx,b.y+17,8,k==="R"?1:-1,k==="R"?"#178a52":"#c2255c",3);else this.ok(x,cx,b.y+16,0,10,"#1f5fa8");
    x.save();x.fillStyle="#1f5fa8";x.beginPath();x.arc(b.x+11,b.y+12,8.5,0,PI2);x.fill();x.restore();yaz(x,no,b.x+11,b.y+13,13.4,"#fff","900");yaz(x,this.ad(k),b.x+b.w/2,b.y+36,b.w>80?15:13,"#22314d","900")},
  // şamandıra: suda yatan can simidi, ortasında bayrak direği
  samandira(x,c,t,al){const q=this.mer(c),y=q.y+Math.sin(t/16)*1.8;x.save();if(al!=null)x.globalAlpha*=al;x.fillStyle="rgba(8,60,100,.28)";x.beginPath();x.ellipse(q.x,y+17,19,6,0,0,PI2);x.fill();spr(x,"e_1f6df",q.x,y+4,36);x.strokeStyle="#5b3a1a";x.lineWidth=2.6;x.lineCap="round";x.beginPath();x.moveTo(q.x,y+7);x.lineTo(q.x,y-22);x.stroke();const s=Math.sin(t/11)*2;x.fillStyle="#ffc21a";x.strokeStyle="#a86f00";x.lineWidth=1.3;x.beginPath();x.moveTo(q.x+1,y-22);x.quadraticCurveTo(q.x+9,y-24+s,q.x+17,y-17+s);x.quadraticCurveTo(q.x+9,y-13+s,q.x+1,y-10);x.closePath();x.fill();x.stroke();x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,T=S.t,an0=S.an,a=azHareket()?.3:1;
    if(an0&&!an0.bitti&&T-an0.t0>=an0.top+(an0.ok?0:26)){an0.bitti=true;an0.bitT=T;if(an0.ok){S.okT=T;const q=this.mer(f.hd);kabarcik(S,q.x,q.y,7);bitir(S,A)}else{soyle(S,an0.sis?"Son karta gelince gemi hangi yöne bakıyor? Kaç kare ilerleyecek?":an0.P.carp?"Gemi hangi kartta durdu? O kartta kaç kare gidebilir?":"Gemi nerede durdu? Posta kutusu geminin hangi yanında?");A.fail()}}
    if(S.an&&S.an.bitti&&!S.an.ok&&kilitGecti(S.an,S)){S.an=null;S.sec=null;S.kr=f.tip==="yaz"?[]:f.kart.slice();S.iz=[]}
    const an=S.an,ok=S.locked&&S.okT!=null,z=ok?T-S.okT:0;this.izgara(x,S);
    // kayalar (önceki turların posta kutuları çizilmez: yolu kapalı gösterirdi)
    f.kaya.forEach((c,i)=>this.kaya(x,c,T,i,an&&an.P.carp&&an.bitti&&!ok&&String(an.P.carp)===String(c)));
    if(f.tip!=="izle"){const q=this.mer(f.hd),e=ok?yum(z/16)*15:0,X=q.x+YV[f.son_][0]*e,Y=q.y+YV[f.son_][1]*e;ada(x,X,Y+3,23,19,2.4,T,{cim:1});sprG(x,"hr_mailbox",X-(ok?5:0),Y+15-Math.abs(Math.sin(T/15))*3*a,34)}
    else if(S.sec&&!ok){const q=this.mer(S.sec),v=clamp((T-S.dT)/10,0,1);x.save();x.strokeStyle="#ffd43b";x.lineWidth=3.5;x.strokeRect(q.x-this.s/2+2,q.y-this.s/2+2,this.s-4,this.s-4);x.restore();this.samandira(x,S.sec,T,v)}
    if(ok&&f.tip==="izle"){const q=this.mer(f.hd),X=q.x+YV[f.son_][0]*15,Y=q.y+YV[f.son_][1]*15;ada(x,X,Y+3,23*yum(z/20),19*yum(z/20),2.4,T,{cim:1});if(z>12)sprG(x,"hr_mailbox",X-5,Y+15,34)}
    // gemi
    if(S.yr&&T-S.yr.t0>=S.yr.L.length*22){S.ad=S.yr.k+1;S.yr=null}const once=f.tip==="izle"&&!an?this.yol(f,f.kart.slice(0,S.ad)):{son:f.bas,yon:f.yon};let px=this.mer(once.son),aci=once.yon*Math.PI/2,iz=0,kk=-1;if(S.yr&&!an){const u0=(T-S.yr.t0)/22,j=Math.min(S.yr.L.length-1,Math.floor(u0)),q=S.yr.L[j],u=yum(clamp(u0-j,0,1));kk=S.yr.k;if(q.don){px=this.mer(q.c);aci=(q.d+q.don*u)*Math.PI/2}else{const A0=this.mer(q.a),B0=this.mer(q.b);px={x:A0.x+(B0.x-A0.x)*u,y:A0.y+(B0.y-A0.y)*u};aci=q.d*Math.PI/2;iz=1}}if(an){const s=clamp((T-an.t0)/an.AD,0,an.n),i=Math.min(an.n-1,Math.floor(s)),u=clamp(s-i,0,1),q=an.P.L[i];if(q){kk=s>=an.n&&an.bitti?-1:q.k;
        if(q.don){px=this.mer(q.c);aci=(q.d+q.don*yum(u))*Math.PI/2}else{const A0=this.mer(q.a),B0=this.mer(q.b),v=q.carp?Math.min(yum(u),this.dis(q.b)?.15:.42):yum(u);px={x:A0.x+(B0.x-A0.x)*v,y:A0.y+(B0.y-A0.y)*v};aci=q.d*Math.PI/2;iz=u<1?1:0;if(q.carp&&u>=1)px.x+=Math.sin(T/2.4)*1.2}}}
    const sv=ok?YV[f.son_]:[0,0],kq=ok?yum(z/16):0;if(ok)px={x:px.x-sv[0]*15*kq,y:px.y-sv[1]*15*kq};   // gemi adanın önünde durur
    const gir=!an&&f.tip!=="yok"?yum((T-S.gel)/30):1;x.save();x.globalAlpha=gir;tekneUst(x,px.x,px.y+(iz?0:Math.sin(T/15)*4.4*a),aci+(an?0:Math.sin(T/19)*.12*a),48,{iz,dis:["#1b5aa6","#58a6f2"],ic:"#eef5ff"});if(!ok||z<10)spr(x,"hr_package",px.x,px.y+3,18);x.restore();
    if(!an&&!ok&&!S.yr){const v=YV[once.yon],e=4.5*Math.sin(T/9)*a;this.ok(x,px.x+v[0]*(37+e),px.y+v[1]*(37+e),once.yon,8,"#fff")}   // geminin burnu hangi yöne bakıyor
    if(ok){const q=this.mer(f.hd),u=yum((z-10)/26);if(z>=10)spr(x,"hr_package",px.x+(q.x+sv[0]*15+12-px.x)*u,px.y+3+(q.y+sv[1]*15+11-px.y-3)*u-Math.sin(u*Math.PI)*24,18+4*u)}
    // sis: yanlış kareye konmuş şamandıra; geminin nereye gideceği görünmez
    if(an&&an.sis){const v=yum((T-an.t0-an.top+16)/24);if(v>0)for(let i=0;i<7;i++){const g=x.createRadialGradient(0,0,4,0,0,30);g.addColorStop(0,"rgba(245,250,255,"+.85*v+")");g.addColorStop(1,"rgba(245,250,255,0)");x.save();x.translate(px.x+Math.cos(i*2.4)*24+Math.sin(T/30+i)*4,px.y+Math.sin(i*2.4)*18);x.fillStyle=g;x.beginPath();x.arc(0,0,30,0,PI2);x.fill();x.restore()}}
    // adım kartları
    const n=f.tip==="izle"?f.kart.length:5;for(let i=0;i<n;i++){const b=Object.assign({},this.kartYer(n,i,n===3?96:74)),k=S.kr[i];if(k==null){x.save();x.setLineDash([5,4]);x.strokeStyle="rgba(255,255,255,.95)";x.lineWidth=2;x.fillStyle="rgba(255,255,255,.2)";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();x.stroke();x.restore();yaz(x,i+1,b.x+b.w/2,b.y+b.h/2+1,17,"#fff","900");continue}
      const zp=S.dK===i&&T-S.dT<12?-Math.sin((T-S.dT)/12*Math.PI)*5:0;b.y+=zp;this.kartCiz(x,b,k,i+1,{et:kk===i,ok:ok||f.tip==="izle"&&!an&&i<S.ad})}
    if(f.tip==="yaz"&&!ok)[["L","sola dön"],["1","ilerle"],["R","sağa dön"]].forEach((q,i)=>{const b=this.dugYer(3,i);kutuCiz(x,b,"",12,{bg:"#fff7e0",al:an?.45:1});x.save();if(an)x.globalAlpha=.45;if(q[0]==="1")this.ok(x,b.x+20,b.y+20,0,10,"#5b3fd6");else donOk(x,b.x+17,b.y+21,8,q[0]==="R"?1:-1,"#5b3fd6",3);yaz(x,q[1],b.x+70,b.y+21,15,"#5b3fd6","900");x.restore()});
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:54,soz:sozSec(S,ok,f.okSoz,an&&!an.bitti?"Gemi yönergeyi uyguluyor…":f.tip==="izle"?(S.yr?"Gemi "+(S.yr.k+1)+". adımı yapıyor…":S.sec?"Şamandırayı koydun. Hazırsan Tamam'a bas.":S.ad===f.kart.length-1?"Son adımı sen bul. Gemi nerede durur?":S.ad?"Şimdi "+(S.ad+1)+". karta dokun.":"Kartlara sırayla dokun, gemi gitsin."):f.tip==="duzelt"?"Karta dokununca adım değişir.":S.kr.length?"Yine ilerle dersen bir kare artar.":"Düğmelerle adımları sırayla yaz."),mood:ok?"wow":"happy",hop:z})}});
OYUN.ypus3={sinif:3,spec:F=>Object.assign({},YG),
  denet(f,i,F){if(i>3)return null;const P=YG.yol(f,f.cz);if(P.carp||String(P.son)!==String(f.hd))return"çözüm varmıyor";if(f.cz.length>5)return"uzun";if(f.tip==="duzelt"){const Q=YG.yol(f,f.kart);if(!Q.carp&&String(Q.son)===String(f.hd))return"zaten doğru";let c=0;f.kart.forEach((k,j)=>{const A=k==="R"?["L"]:k==="L"?["R"]:[1,2,3,4].filter(v=>v!==k);A.forEach(v=>{const K=f.kart.slice();K[j]=v;const R=YG.yol(f,K);if(!R.carp&&String(R.son)===String(f.hd))c++})});if(c!==1)return"tek düzeltme değil "+c}
    if(i&&(String(F[i-1].hd)!==String(f.bas)||F[i-1].son_!==f.yon))return"zincir";return null},
  uret(r){const m=r()<.5,v=false,c=q=>krC(q,m,v),don=k=>m!==v&&(k==="R"||k==="L")?(k==="R"?"L":"R"):k,K=L=>L.map(don),yn=d=>krD(d,m,v),hata=r()<.5;
    const T=[{tip:"izle",bas:[1,3],yon:0,cz:[2,"R",3],hd:[4,1],son_:1,kaya:[[1,0],[3,2]],q:"Kartlara sırayla dokun, gemi gitsin. Son kartta gemi nereye varır? Oraya şamandıra koy.",hint:"Dönünce gemi yerinde kalır, yalnız burnu döner.",okSoz:"Paket yerine ulaştı!"},
      {tip:"izle",bas:[4,1],yon:1,cz:[1,"L",1,"L",4],hd:[1,0],son_:3,kaya:[[3,2],[2,2]],q:"Yeni yönerge beş adımlı. Kartlara sırayla dokun. Son kartta gemi nereye varır? Oraya şamandıra koy.",hint:"Dön kartında gemi ilerlemez. Burnu, geminin kendi sağına ya da soluna döner.",okSoz:"İkinci paket de ulaştı!"},
      {tip:"duzelt",bas:[1,0],yon:3,cz:[1,"L",2,"L",3],hd:[3,2],son_:1,kaya:hata?[[5,3],[3,3]]:[[5,3],[4,1]],bz:hata?[2,1]:[4,2],q:"Bu yönergede bir adım yanlış yazılmış. Yanlış karta dokun, düzelt: gemi posta kutusuna varsın.",hint:"Baştan uygula. Hangi adımda gemi kutudan uzaklaşıyor?",okSoz:"Hatayı buldun, paket ulaştı!"},
      {tip:"yaz",bas:[3,2],yon:1,cz:[1,"L",2,"R",1],hd:[5,0],son_:1,kaya:[[5,1],[3,1]],q:"Son paketin yönergesini sen yaz. Gemi kayalara çarpmadan beş adımda posta kutusuna varsın.",hint:"Önce yolu gözünle çiz. İlk dönüş nerede olmalı?",okSoz:"Bütün paketler dağıtıldı!"}];
    const F=T.map((t,i)=>{const cz=K(t.cz),kart=cz.slice();if(t.bz)kart[t.bz[0]]=t.bz[1]===cz[t.bz[0]]?t.bz[1]+1:t.bz[1];return{tip:t.tip,bas:c(t.bas),yon:yn(t.yon),cz,kart,hd:c(t.hd),son_:yn(t.son_),kaya:t.kaya.map(c),q:t.q,hint:t.hint,okSoz:t.okSoz,t:"Yönerge izleme",a:"posta-"+i+"-"+cz.join("")+c(t.bas),ansTxt:cz.map(k=>YG.ad(k)).join(", "),celebMs:3000}});
    return F.concat([Object.assign(kopya(F[0]),{q:"Yönergeyi izle, geminin varacağı kareye şamandıra koy."})])}};
GOREV.ypus3="Yönergeyi adım adım izle, posta gemisini yerine ulaştır";ADLAR.ypus3=["Posta Gemisi","📮"];

// =====================================================================================
// 5) BALIĞIN YOLU (ypus1, 1. sınıf 10 Ocak). KARAR: pusula ve dönme yok; ok kartlarıyla "2 kare sağa, 1 kare aşağı" (MAT.1.3.1).
//    Çocuk arkadaşa kadar kareleri sayar, ok düğmeleriyle kartları dizer. Balık ancak Tamam'da, çocuğun yolundan kare kare yüzer; yanlışta kayaya
//    dayanır ya da boş karede kalır, başa döner ve kartlar silinir. Turlar bağlı: balık son arkadaşın yanından sürer (2 kart → 2 kart, kaya → 3 kart → inciyi de alarak 4 kart).
//    Yıl içindeki sıra: "Uzamsal İlişkiler" (MAT.1.3.1) 1. temada (1. sınıf 1. kitap s. 12–27, yönerge s. 25), Ocak'tan önce işlenir.
// =====================================================================================
const BY_AD=["yukarı","sağa","aşağı","sola"];
const BY=Object.assign({},KR,{
  ad(q){return q[1]+" "+BY_AD[q[0]]},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.kr=[];S.iz=[];S.gel=S.t;
    A.btn("↩ Geri al",()=>{if(S.locked||S.an)return;S.msg=null;if(S.iz.length){S.kr=S.iz.pop();ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(!S.kr.length){soyle(S,"Önce oklara dokun, balığa yol çiz.");return}S.msg=null;const P=this.yol(f,S.kr);S.an={t0:S.t,P,bitti:false,AD:24,ok:!P.carp&&String(P.son)===String(f.hd)&&(!f.inci||P.inci>=0),top:P.L.length*24+6}},"")},
  yol(f,K){let c=f.bas.slice(),carp=null,inci=-1;const L=[];for(let k=0;k<K.length&&!carp;k++)for(let i=0;i<K[k][1];i++){const d=K[k][0],n=[c[0]+YV[d][0],c[1]+YV[d][1]];if(this.dis(n)||f.kaya.some(z=>String(z)===String(n))){carp=n;L.push({k,a:c,b:n,d,no:i+1,carp:1});break}L.push({k,a:c,b:n,d,no:i+1});c=n;if(f.inci&&inci<0&&String(c)===String(f.inci))inci=L.length}return{L,son:c,carp,inci}},
  down(p,S,A){const f=S.f;if(S.locked||S.an)return;for(let i=0;i<f.dug.length;i++)if(hit(p,this.dugYer(f.dug.length,i),3)){const d=f.dug[i],n=S.kr.length,K=S.kr.map(q=>q.slice());if(n&&K[n-1][0]===d){if(K[n-1][1]>=5){soyle(S,"Deniz o kadar geniş değil.");return}K[n-1][1]++}else{if(n>=4){soyle(S,"En çok dört kart dizilir.");return}K.push([d,1])}S.iz.push(S.kr);S.kr=K;S.dK=K.length-1;S.dT=S.t;S.msg=null;ses("pop");mesajSil();return}
    soyle(S,"Alttaki oklara dokun, balığa yol çiz.")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,T=S.t,a=azHareket()?.3:1,q0=S.an;
    if(q0&&!q0.bitti&&T-q0.t0>=q0.top+(q0.ok?0:30)){q0.bitti=true;q0.bitT=T;if(q0.ok){S.okT=T;const q=this.mer(f.hd);kabarcik(S,q.x,q.y,8);bitir(S,A)}else{const v=String(q0.P.son)===String(f.hd);soyle(S,q0.P.carp?(this.dis(q0.P.carp)?"Balık denizin kenarına geldi. Kenara kadar kaç kare var?":"Kaya hangi karede? Balık hangi yandan dolaşabilir?"):v?"İnci hangi karede? Balık oraya kaç kare gider?":"Balık nerede durdu? Varacağı kareye kaç kare kaldı?");A.fail()}}
    if(S.an&&S.an.bitti&&!S.an.ok&&kilitGecti(S.an,S)){S.an=null;S.kr=[];S.iz=[];S.yz=null}
    const an=S.an,ok=S.locked&&S.okT!=null,z=ok?T-S.okT:0;this.izgara(x,S);f.kaya.forEach((c,i)=>this.kaya(x,c,T,i,an&&an.bitti&&!ok&&an.P.carp&&String(an.P.carp)===String(c)));
    const s=an?clamp((T-an.t0)/an.AD,0,an.P.L.length):0,i0=an?Math.min(an.P.L.length-1,Math.floor(s)):0,L=an?an.P.L[i0]:null,u=an?clamp(s-i0,0,1):0;
    // inci
    const al=an&&an.P.inci>0&&s>=an.P.inci;if(f.inci&&!al){const q=this.mer(f.inci);x.save();x.fillStyle="rgba(255,240,170,"+(.4+.2*Math.sin(T/12))+")";x.beginPath();x.arc(q.x,q.y,22,0,PI2);x.fill();x.restore();spr(x,"e_26aa",q.x,q.y+Math.sin(T/16)*2*a,25)}
    // arkadaş ya da yuva
    {const q=this.mer(f.hd),zp=ok?-Math.abs(Math.sin(z/8))*6*a:0;if(f.hres==="yuva"){sprG(x,"hr_coral",q.x-11,q.y+20,42,{renk:"pembe"});sprG(x,"hr_coral",q.x+14,q.y+21,32,{renk:"turuncu"})}else spr(x,f.hres,q.x+(ok?(S.yz||1)*20*yum(z/16):0),q.y+Math.sin(T/18)*2.4*a+zp,42)}
    let p=this.mer(f.bas),yuz=S.yz==null?((f.bas[0]>2)===!!(f.ark&&f.ark.length)?1:-1):S.yz;if(L){const A0=this.mer(L.a),B0=this.mer(L.b),v=L.carp?Math.min(yum(u),this.dis(L.b)?.15:.36):yum(u);p={x:A0.x+(B0.x-A0.x)*v,y:A0.y+(B0.y-A0.y)*v};if(L.d===1)yuz=1;if(L.d===3)yuz=-1;S.yz=yuz}
    if(ok&&f.hres!=="yuva")p.x-=yuz*20*yum(z/16);
    const ark=f.ark||[],AN=ark.length;ark.forEach((k,i)=>spr(x,k,p.x+(i-(AN-1)/2)*17,p.y+17+Math.sin(T/15+i)*1.2*a,17));
    spr(x,"hr_fish",p.x,p.y-(AN?8:0)+(an&&!an.bitti?0:Math.sin(T/17)*(AN?1.6:2.5)*a)+(ok?-Math.abs(Math.sin(z/8+1))*5*a:0),AN?37:45,{renk:"turuncu",flip:yuz>0,yon:"w",rot:an&&!an.bitti?Math.sin(T/3)*.06:0});if(al)spr(x,"e_26aa",p.x+yuz*24,p.y-12,20);
    // yüzülen kareler sayılır: kartın sayısı kadar 1, 2, 3
    if(an&&!ok)for(let i=0;i<Math.min(an.P.L.length,Math.floor(s+.02));i++){const g=an.P.L[i];if(g.carp)continue;const q=this.mer(g.b);x.save();x.globalAlpha=.85;x.fillStyle="#fff";x.beginPath();x.arc(q.x-19,q.y-19,9,0,PI2);x.fill();x.restore();yaz(x,g.no,q.x-19,q.y-18,14,"#1f5fa8","900")}
    // yol kartları: ok, sayı, yön
    const n=f.mk;for(let i=0;i<n;i++){const b=this.kartYer(n,i,86),k=S.kr[i],et=an&&!an.bitti&&L&&L.k===i;if(!k){x.save();x.setLineDash([5,4]);x.strokeStyle="rgba(255,255,255,.95)";x.lineWidth=2;x.fillStyle="rgba(255,255,255,.2)";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();x.stroke();x.restore();continue}
      if(S.dK===i&&T-S.dT<12)b.y-=Math.sin((T-S.dT)/12*Math.PI)*5;kart(x,b,"",12,{bg:et?"#fff3bf":ok?"#e2f8ea":"#fffdf5",line:et?"#f08a24":ok?"#2f9e44":"#1f5fa8",lw:et?3.5:2});this.ok(x,b.x+b.w/2-13,b.y+16,k[0],11,"#1f5fa8");yaz(x,k[1],b.x+b.w/2+14,b.y+17,21,"#c2410c","900");yaz(x,BY_AD[k[0]],b.x+b.w/2,b.y+36,14,"#22314d","900")}
    if(!ok)f.dug.forEach((d,i)=>{const b=this.dugYer(f.dug.length,i);kutuCiz(x,b,"",12,{bg:"#fff7e0",al:an?.45:1});x.save();if(an)x.globalAlpha=.45;this.ok(x,b.x+24,b.y+20,d,12,"#5b3fd6");yaz(x,BY_AD[d],b.x+70,b.y+21,16,"#5b3fd6","900");x.restore()});
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:54,soz:sozSec(S,ok,f.okSoz,an&&!an.bitti?"Balık senin yolundan yüzüyor…":S.kr.length?"Her dokunuş bir kare ekler.":f.yon_),mood:ok?"wow":"happy",hop:z})}});
OYUN.ypus1={sinif:1,spec:F=>Object.assign({},BY),
  denet(f,i,F){if(i>3)return null;const P=BY.yol(f,f.cz);if(P.carp||String(P.son)!==String(f.hd)||(f.inci&&P.inci<0))return"çözüm varmıyor";if(f.cz.length>f.mk||f.dug.length>3||f.cz.some(q=>!f.dug.includes(q[0])))return"kart";if(i&&String(F[i-1].hd)!==String(f.bas))return"zincir";return null},
  uret(r){const m=r()<.5,v=r()<.5,c=q=>krC(q,m,v),dn=d=>krD(d,m,v),A=karis(r,[["hr_crab","yengeç","yengece","Yengeci"],["hr_turtle","kaplumbağa","kaplumbağaya","Kaplumbağayı"],["hr_octopus","ahtapot","ahtapota","Ahtapotu"],["hr_jellyfish","denizanası","denizanasına","Denizanasını"]].filter(q=>q[0]!=="hr_octopus")).slice(0,3);
    const T=[{bas:[0,0],cz:[[1,3],[2,2]],hd:[3,2],dug:[1,2],kaya:[[5,0],[1,2]],mk:2},{bas:[3,2],cz:[[3,2],[0,2]],hd:[1,0],dug:[3,0,1],kaya:[[3,1],[2,1]],mk:3},{bas:[1,0],cz:[[2,2],[1,4],[0,1]],hd:[5,1],dug:[2,1,0],kaya:[[2,1],[3,1],[4,0]],mk:3},{bas:[5,1],cz:[[2,2],[3,2],[0,1],[3,3]],hd:[0,2],inci:[3,3],dug:[2,3,0],kaya:[[2,3],[4,0],[2,1]],mk:4}],
      Q=["Balık "+A[0][2]+" gidecek. Kareleri say, oklarla yolunu çiz.","Şimdi "+A[1][2]+" gidelim. Kayalara çarpmadan yolunu çiz.","Yol uzadı! Kayaların çevresinden dolaş, "+A[2][2]+" ulaş.","Balık önce inciyi alsın, sonra mercan yuvasına dönsün. Yolunu çiz."],
      I=["Balıktan başla. Yana kaç kare, sonra "+(v?"yukarı":"aşağı")+" kaç kare var?","Kaya hangi karede? Önce öbür yana git.","Yönün değiştiği yerde yeni ok başlar. Her parçayı ayrı say.","Önce inciye kadar say, sonra yuvaya kadar."];
    const F=T.map((t,i)=>{const cz=t.cz.map(q=>[dn(q[0]),q[1]]);return{bas:c(t.bas),cz,hd:c(t.hd),inci:t.inci?c(t.inci):null,dug:t.dug.map(dn),kaya:t.kaya.map(c),mk:t.mk,hres:i<3?A[i][0]:"yuva",ark:A.slice(0,i).map(q=>q[0]),q:Q[i],hint:I[i],t:"Yön ve konum",okSoz:i<3?A[i][3]+" bulduk, geliyor!":"İnci de yuvada, herkes evde!",yon_:"Oklara dokun, balığa yol çiz.",a:"balikyol-"+i+"-"+c(t.bas)+m+v,ansTxt:cz.map(q=>q[1]+" kare "+BY_AD[q[0]]).join(", "),celebMs:3000}});
    return F.concat([Object.assign(kopya(F[0]),{q:"Kareleri say, balığın yolunu çiz."})])}};
GOREV.ypus1="Kareleri say, oklarla balığa yol çiz";ADLAR.ypus1=["Balığın Yolu","🐠"];ADLAR.veral=["Ver-Al Terazisi","⚖️"];
// =====================================================================================
// BALIK OTELİ (ksif1 kimliği, 1. sınıf 11 Ocak). KARAR (Barış abi + Mustafa, 31.12): "Kaptanın Şifresi" kalktı; çocuklar anlamıyordu, soru iki yerde yazıyordu.
//    Tek kural: her balığa bir oda ışığı. Çocuk odalara dokunup ışık yakar; Tamam'da balıklar ışıklı odalara girer. Az yakarsa balık kapıda kalır, çok yakarsa oda boş kalır.
//    Turlar bağlı: say → vardı + geldi → vardı − gitti → vardı − gitti + geldi. Bir önceki turun toplamı otelde kalanlardır.
// =====================================================================================
const BO={W:380,H:336,X:83,Y:40,cw:44,ch:41,
  oda(i){return{x:this.X+(i%5)*this.cw+2,y:this.Y+Math.floor(i/5)*this.ch+2,w:this.cw-5,h:this.ch-5}},
  orta(i){const b=this.oda(i);return{x:b.x+b.w/2,y:b.y+b.h/2+1}},
  // kapıda bekleyenler: beşerli sıra; gidenler solda ayrı durur
  gelYer(f,j){const n=f.gel,iki=f.git>0&&f.gel>0,X0=iki?272:190,C=iki?4:5,w=iki?40:44,s=Math.floor(j/C),bu=Math.min(C,n-s*C);const top=n>C?222:226;return{x:X0+(j%C-(Math.min(C,n)-1)/2)*w,y:top+s*31}},
  gitYer(f,j){const iki=f.gel>0,X0=iki?72:190,w=iki?34:44;return{x:X0+(j-(f.git-1)/2)*w,y:226}},
  L(S){return S.isik.map((v,i)=>v?i:-1).filter(i=>i>=0)},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.isik=Array(15).fill(0);S.gelT=S.t;S.dk=-1;S.dT=-99;
    A.btn("↩ Baştan başla",()=>{if(S.locked||S.an&&!S.an.bitti)return;S.an=null;S.msg=null;S.isik=S.isik.map(()=>0);ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;const v=this.L(S).length;if(!v){soyle(S,"Önce odalara dokun, ışıkları yak.");return}S.gelT=-999;S.msg=null;S.an={t0:S.t,v,bitti:false,top:Math.max(v,f.c)*9+34}},"")},
  neden(f,v){if(f.var_&&f.git&&f.gel){if(v===f.var_+f.gel)return"Giden "+f.git+" balığı düşündün mü?";if(v===f.var_-f.git)return"Yeni gelen "+f.gel+" balığı da saydın mı?"}
    else if(f.git){if(v===f.var_)return f.git+" balık gitti. Otelde kaç balık kaldı?";if(v===f.git)return"Bu giden balıkların sayısı. Otelde kaç balık kaldı?"}
    else if(f.var_){if(v===f.gel)return"Oteldeki "+f.var_+" balığı da saydın mı?";if(v===f.var_)return"Yeni gelen "+f.gel+" balığı da saydın mı?"}
    return v<f.c?"Kaç balık odasız kaldı? Turuncu halkalara bak.":"Işığı yanan kaç oda boş kaldı?"},
  down(p,S,A){const f=S.f;if(S.locked||S.an)return;for(let i=0;i<15;i++)if(hit(p,this.oda(i),2)){S.gelT=-999;S.isik[i]=S.isik[i]?0:1;S.dk=i;S.dT=S.t;S.msg=null;ses("pop");mesajSil();return}
    if(p.y>180)soyle(S,"Yukarıdaki odalara dokun.")},
  balik(x,X,Y,s,sari,o){spr(x,"hr_fish",X,Y,s,Object.assign({renk:sari?"sari":null},o||{}))},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,T=S.t,a=azHareket()?.3:1,q0=S.an;
    if(q0&&!q0.bitti&&T-q0.t0>=q0.top){q0.bitti=true;q0.bitT=T;if(q0.v===f.c){S.okT=T;kabarcik(S,190,60,8);bitir(S,A)}else{const m=this.neden(f,q0.v);f.hint=m;try{const g=game.facts[game.i];if(g&&g.a===f.a)g.hint=m}catch(e){}soyle(S,m);A.fail()}}
    if(S.an&&S.an.bitti&&!(S.locked&&S.okT!=null)&&kilitGecti(S.an,S))S.an=null;
    const an=S.an,ok=S.locked&&S.okT!=null,e=an?T-an.t0:-1,LL=this.L(S),tur=f.var_>0,gec=T-S.gelT,X=this.X,Y=this.Y,w=5*this.cw,h=3*this.ch;
    kum(x,W,176,H-176);
    // mercanlar ve otelin gövdesi
    sprG(x,"hr_coral",50,192,50,{renk:"pembe"});sprG(x,"hr_coral",334,192,54,{renk:"turuncu"});
    x.save();x.fillStyle="rgba(90,60,20,.22)";x.beginPath();x.ellipse(190,184,132,9,0,0,PI2);x.fill();
    const g=x.createLinearGradient(0,Y-30,0,Y+h+14);g.addColorStop(0,"#ffb59a");g.addColorStop(1,"#f08a78");x.fillStyle=g;x.strokeStyle="#a84a3e";x.lineWidth=2.4;x.beginPath();x.roundRect(X-10,Y-8,w+18,h+28,[14,14,6,6]);x.fill();x.stroke();
    x.fillStyle="#ffd9c7";[1,2].forEach(k=>x.fillRect(X-8,Y+k*this.ch-1.2,w+14,2.4));
    // tabela
    x.fillStyle="#6a3fe0";x.strokeStyle="#3d2196";x.lineWidth=2;x.beginPath();x.roundRect(190-74,4,148,27,9);x.fill();x.stroke();x.restore();yaz(x,"Balık Oteli",190,18.5,18.5,"#fff","900");
    // odalar
    const eski=tur&&!an&&gec<95?clamp((95-gec)/25,0,1):0;
    for(let i=0;i<15;i++){const b=this.oda(i),es=eski&&i<f.var_,yan=S.isik[i]||es,z=S.dk===i?Math.max(0,1-(T-S.dT)/12):0;x.save();x.translate(b.x+b.w/2,b.y+b.h/2);x.scale(1+z*.07,1+z*.07);x.translate(-b.x-b.w/2,-b.y-b.h/2);
      if(yan&&!es){x.shadowColor="rgba(255,226,102,.95)";x.shadowBlur=9}const q=x.createLinearGradient(0,b.y,0,b.y+b.h);if(yan){q.addColorStop(0,"#fff6c2");q.addColorStop(1,"#ffdc62")}else{q.addColorStop(0,"#33507f");q.addColorStop(1,"#22365c")}x.fillStyle=q;x.strokeStyle="#fff4ea";x.lineWidth=3;x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,[13,13,5,5]);x.fill();x.shadowBlur=0;x.stroke();x.strokeStyle="#a84a3e";x.lineWidth=1.1;x.beginPath();x.roundRect(b.x-1.8,b.y-1.8,b.w+3.6,b.h+3.6,[14,14,6,6]);x.stroke();
      if(!yan){x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=2;x.lineCap="round";x.beginPath();x.moveTo(b.x+8,b.y+17);x.lineTo(b.x+15,b.y+9);x.stroke()}x.restore();
      if(es){const m=this.orta(i);this.balik(x,m.x,m.y,31,0,{al:eski,flip:i%2})}}
    // otelde kaç balık vardı: soldaki levha
    if(tur){x.save();x.fillStyle="#fffdf5";x.strokeStyle="#6a3fe0";x.lineWidth=2.6;x.beginPath();x.roundRect(5,50,62,92,9);x.fill();x.stroke();x.restore();yaz(x,"Otelde",36,64,15,"#22314d","900");yaz(x,f.var_,36,88,28,"#6a3fe0","900");yaz(x,"balık",36,111,15,"#22314d","900");yaz(x,"vardı",36,128,15,"#22314d","900")}
    const kal=f.var_-f.git,yerl=an?Math.min(an.v,f.c):0;
    // kapıdakiler
    const u0=an?clamp(e/26,0,1):0;
    for(let j=0;j<f.git;j++){const p=this.gitYer(f,j),k=yum(u0)*170;if(k<168)this.balik(x,p.x-k,p.y+Math.sin(T/17+j)*2*a,34,0,{al:(1-u0)*.85})}
    if(f.git&&u0<.5)hap(x,f.git+" balık gitti",f.gel?72:190,192,15,"#b3475a","#fff");
    if(f.gel&&!ok&&u0<.5)hap(x,tur?f.gel+" balık geldi":"Kapıda bekleyen balıklar",f.git?272:190,192,15,tur?"#1f7a55":"rgba(10,40,80,.75)","#fff");
    const cizG=(j,o)=>{const p=this.gelYer(f,j);this.balik(x,p.x,p.y+4+Math.sin(T/17+j*1.3)*2*a,36,j>=f.gel-f.sari,o)};
    for(let i=0;i<f.c;i++){const ge=i-kal; // i. balık: önce oteldekiler, sonra yeni gelenler
      if(!an){if(ge>=0)cizG(ge);continue}
      if(i<yerl){const m=this.orta(LL[i]),u=yum((e-i*9)/20);if(ge<0){if(u>0)this.balik(x,m.x,m.y,31*(.4+.6*u),0,{al:u,flip:i%2})}else{const p=this.gelYer(f,ge);this.balik(x,p.x+(m.x-p.x)*u,p.y+4+(m.y-p.y-4)*u-Math.sin(u*Math.PI)*14,36-5*u,ge>=f.gel-f.sari,{flip:i%2})}
        if(u>=1){const X2=m.x+13,Y2=m.y-13;x.save();x.fillStyle="#fff";x.strokeStyle="#22314d";x.lineWidth=1.4;x.beginPath();x.arc(X2,Y2,8.6,0,PI2);x.fill();x.stroke();x.restore();yaz(x,i+1,X2,Y2+.8,i>8?11.5:13,"#22314d","900")}}
      else{let p;if(ge>=0){p=this.gelYer(f,ge);p={x:p.x,y:p.y+4};cizG(ge)}else{const n=Math.min(kal,f.c)-yerl;p=f.git&&f.gel?{x:30+((i-yerl)%4)*36,y:206+Math.floor((i-yerl)/4)*36}:{x:190+((i-yerl)-(n-1)/2)*Math.min(36,300/n),y:f.gel?201:226};this.balik(x,p.x,p.y+Math.sin(T/15+i)*(f.gel?0:2)*a,f.gel?26:30,0,{al:clamp((e-20)/20,0,1)})}
        if(an.bitti){x.save();x.strokeStyle="rgba(255,122,26,"+(.75+.25*Math.sin(T/7))+")";x.lineWidth=3.6;x.beginPath();x.arc(p.x,p.y,ge<0&&f.gel?15:17.5,0,PI2);x.stroke();x.restore()}}}
    if(an&&an.bitti&&an.v>f.c)LL.slice(f.c).forEach(i=>{const b=this.oda(i);x.save();x.strokeStyle="rgba(255,122,26,"+(.75+.25*Math.sin(T/7))+")";x.lineWidth=4.5;x.beginPath();x.roundRect(b.x-1,b.y-1,b.w+2,b.h+2,[13,13,5,5]);x.stroke();x.restore();yaz(x,"boş",b.x+b.w/2,b.y+b.h/2+1,14,"#a34a00","900")});
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:54,soz:sozSec(S,ok,f.okSoz,an&&!an.bitti?"Balıklar odalarına giriyor…":LL.length?(LL.length===1?"1 ışık yandı.":LL.length+" ışık yandı.")+" Hazırsan Tamam'a bas.":tur&&gec<190?"Sabah oldu, bütün ışıklar söndü.":f.basSoz),mood:ok?"wow":"happy",hop:ok?T-S.okT:0})}};
OYUN.ksif1={sinif:1,spec:F=>Object.assign({},BO,{bg:denizBg}),
  denet(f,i,F){if(f.var_-f.git+f.gel!==f.c)return"hesap";if(f.c<5||f.c>14)return"sayı "+f.c;if(i&&i<4&&f.var_!==F[i-1].c)return"zincir";if(i&&i<4&&f.c===F[i-1].c)return"aynı sayı";if(f.gel>8||f.git>5)return"çok balık";return null},
  uret(r){let a,s,b,g,g2,b2;do{a=ri(r,3,5);s=ri(r,2,4)}while(a===s||a+s<6||a+s>8);const n1=a+s;do b=ri(r,3,5);while(n1+b<10||n1+b>12||n1+b===10&&b===3);const n2=n1+b;do g=ri(r,3,5);while(g===b||n2-g<7||n2-g>9);const n3=n2-g;do{g2=ri(r,2,3);b2=ri(r,4,6)}while(g2===g||n3-g2+b2<=n3||n3-g2+b2>13||n3-g2+b2===n2);
    const T=(var_,git,gel,sari,q,basSoz,okSoz,hint,t)=>({var_,git,gel,sari,c:var_-git+gel,q,basSoz,okSoz,hint,t,a:"otel-"+var_+"-"+git+"-"+gel,ansTxt:(var_-git+gel)+" balık, "+(var_-git+gel)+" oda",celebMs:3000}),
    F=[T(0,0,n1,s,"Balık Oteli açılıyor! Her balığa bir oda gerek. Balık sayısı kadar ışık yak.","Kapıda kaç balık var? Odalara dokun.","Her balığın bir odası oldu!","Balıkları birer birer say. Kaç oda gerekir?","Sayma"),
      T(n1,0,b,0,`Otelde ${n1} balık vardı. ${b} balık daha geldi. Hepsi için birer ışık yak.`,`${ek(n1,"den")} sonra saymaya devam et.`,"Yeni gelenler de yerleşti!",`Otelde ${n1} balık vardı. Üstüne ${b} balık sayınca kaç olur?`,"Birleştirme"),
      T(n2,g,0,0,`Otelde ${n2} balık vardı. ${g} balık gitti. Kalan balıklar için birer ışık yak.`,"Otelde kaç balık kaldı?","Kalan balıklar odalarında!",`${ek(n2,"den")} geriye ${g} sayınca kaç kalır?`,"Ayırma"),
      T(n3,g2,b2,0,`Otelde ${n3} balık vardı. ${g2} balık gitti, ${b2} balık geldi. Şimdi kaç ışık yanmalı?`,"Önce gidenleri, sonra gelenleri düşün.","Otelde herkes odasında, iyi geceler!",`${g2} balık gidince kaç balık kalır? Sonra ${b2} balık ekle.`,"Ayırma ve birleştirme")];
    return F.concat([Object.assign(kopya(F[0]),{q:"Her balığa bir oda gerek. Balık sayısı kadar ışık yak."})])}};
GOREV.ksif1="Her balığa bir oda ışığı yak, oteli doldur";ADLAR.ksif1=["Balık Oteli","🛏️"];
_ornekli(BO,360,f=>[{var_:0,git:0,gel:2,sari:0,c:2,okSoz:"",basSoz:""},{an:null,isik:Array(15).fill(0),gelT:-999,dk:-1,dT:-99}],(e,s)=>{s.isik[5]=e>90?1:0;s.isik[6]=e>150?1:0;s.dk=e>150?6:5;s.dT=e>150?150:90;if(e>210&&!s.an)s.an={t0:210,v:2,bitti:false,top:1e9};return e<90?"2 balık bekliyor.":e<150?"Birinci balık için ışık yaktım.":e<210?"İkinci balık için de yaktım.":"Her balığa bir oda!"});
_ornekTur(OYUN.ksif1);
// =====================================================================================
// 6) KABUK SERGİSİ (dkatla, 1. sınıf 2 Ocak). KARAR: ayna ve simetri yok; kabuklar sağında, solunda, arasında, üstünde, altında, önünde yönergesiyle yerleştirilir (MAT.1.3.1, MAT.1.3.2).
//    Sahil: kova, masa, sandık turdan tura eklenir. Her kartta bir kabuk rengi ve yeri yazar; çocuk kabuğa, sonra yerine dokunur ya da sürükler.
//    Yer sayısı kabuktan çoktur, her yönergeye tek yer uyar. Tamam'da ziyaretçi kaplumbağa bakar; yanlışta sergi açılmaz, HANGİ kabuğun yanlış olduğu söylenmez,
//    kartlar yanar ("Kartları yeniden oku"), kilit açılınca bütün kabuklar tepsiye döner.
//    Yıl içindeki sıra: "Uzamsal İlişkiler" ve "Eş Nesneler" 1. temada (1. sınıf 1. kitap s. 12–37), Ocak'tan önce işlenir.
// =====================================================================================
const KS_R={mor:["mor",282,"#7a2fb0"],mavi:["mavi",214,"#1f63b5"],kirmizi:["kırmızı",2,"#c2252f"],yesil:["yeşil",130,"#23813f"]},KS_C={};
function kabukRes(ad){if(KS_C[ad])return KS_C[ad];const im=IM("hr_spiral_shell");if(!im)return null;try{const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0);const D=x.getImageData(0,0,c.width,c.height),d=D.data;for(let i=0;i<d.length;i+=4){if(d[i+3]<6)continue;const q=rgb2hsl(d[i],d[i+1],d[i+2]),v=hsl2rgb(KS_R[ad][1]/360,ad==="sari"?.88:.72,clamp(q[2]*(ad==="sari"?.78:.74)+.03,0,1));d[i]=v[0];d[i+1]=v[1];d[i+2]=v[2]}x.putImageData(D,0,0);return KS_C[ad]=c}catch(e){return im}}
const SR={W:380,H:398,G:264,
  bg(x,W,H,t){let g=x.createLinearGradient(0,60,0,170);g.addColorStop(0,"#a8def8");g.addColorStop(1,"#e4f6ff");x.fillStyle=g;x.fillRect(0,0,W,H);g=x.createLinearGradient(0,140,0,206);g.addColorStop(0,"#3fa7d6");g.addColorStop(1,"#86d4ee");x.fillStyle=g;x.fillRect(0,142,W,68);const a=azHareket()?0:1;x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=2;for(let k=0;k<3;k++){x.beginPath();for(let i=0;i<=W;i+=10){const y=156+k*15+Math.sin(i/22+t/26*a+k)*2.6;i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke()}
    g=x.createLinearGradient(0,196,0,H);g.addColorStop(0,"#f8e6b8");g.addColorStop(1,"#e2c27f");x.fillStyle=g;x.beginPath();x.moveTo(0,202);for(let i=0;i<=W+12;i+=12)x.lineTo(i,200+Math.sin(i/30+t/36*a)*3);x.lineTo(W,H);x.lineTo(0,H);x.closePath();x.fill();x.fillStyle="rgba(170,130,60,.3)";for(let i=0;i<20;i++){x.beginPath();x.arc((i*61+23)%W,216+(i*37)%70,1.4,0,PI2);x.fill()}},
  kabuk(x,ad,cx,cy,s,al,rot){const im=kabukRes(ad);if(!im)return;const b=vbb("hr_spiral_shell")||{x:0,y:0,w:1,h:1},iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,sc=s/Math.max(b.w*iw,b.h*ih);x.save();if(al!=null)x.globalAlpha*=al;x.translate(cx,cy);if(rot)x.rotate(rot);x.drawImage(im,-(b.x+b.w/2)*iw*sc,-(b.y+b.h/2)*ih*sc,iw*sc,ih*sc);x.restore()},
  // yerler: ad -> {x,y}; y kabuğun tabanı
  yer(f){const G=this.G;if(f.sah===1)return{sol:{x:112,y:G},sag:{x:268,y:G},on:{x:190,y:G+24},uzak:{x:336,y:G}};const Y={sol:{x:24,y:G},ara1:{x:f.sah===2?142:116,y:G},ust:{x:f.sah===2?228:180,y:G-58},alt:{x:f.sah===2?228:180,y:G},sag2:{x:f.sah===2?318:244,y:G}};if(f.sah===3)Y.sag={x:352,y:G};return Y},
  esya(f){return f.sah===1?{kova:190}:f.sah===2?{kova:78,masa:228}:{kova:68,masa:180,sandik:298}},
  tepsi(f,i){const n=f.kb.length,g=70;return{x:190-(n-1)*g/2+i*g,y:334}},
  kartB(f,i){const n=f.kb.length,iki=n>2,w=iki?181:300;return{x:iki?6+(i%2)*187:40,y:iki?6+Math.floor(i/2)*46:6+i*46,w:iki&&n===3&&i===2?181:w,h:41}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kbr=[];S.okT=null;S.an=null;S.yr=f.kb.map(()=>null);S.sec=null;S.cek=null;S.iz=[];S.p=f.kb.map((_,i)=>{const q=this.tepsi(f,i);return{x:q.x,y:q.y}});S.gel=S.t;
    A.btn("↩ Baştan",()=>{if(S.locked||S.an)return;S.yr=f.kb.map(()=>null);S.sec=null;S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;const b=S.yr.filter(v=>v==null).length;if(b===f.kb.length){soyle(S,"Önce kabukları yerlerine koy.");return}if(b){soyle(S,"Tepside kabuk kaldı. Onu da yerleştir.");return}S.sec=null;S.msg=null;S.an={t0:S.t,ok:f.kb.every((k,i)=>S.yr[i]===k.yer),bitti:false}},"")},
  yakin(f,p){const Y=this.yer(f);let en=null,m=34;for(const k in Y){const d=Math.hypot(p.x-Y[k].x,p.y-(Y[k].y-17));if(d<m){m=d;en=k}}return en},
  koy(S,i,k){const j=S.yr.indexOf(k);if(j>=0&&j!==i)S.yr[j]=null;S.yr[i]=k;S.sec=null;S.msg=null;ses("pop");mesajSil()},
  down(p,S,A){const f=S.f;if(S.locked||S.an)return;let i=-1,m=30;f.kb.forEach((_,j)=>{const d=Math.hypot(p.x-S.p[j].x,p.y-(S.p[j].y-17));if(d<m){m=d;i=j}});
    if(i>=0&&(S.sec==null||S.sec===i||S.yr[i]==null)){S.cek={i,x0:p.x,y0:p.y,x:p.x,y:p.y,on:S.sec===i};S.sec=i;S.msg=null;ses("pop");return}
    const k=this.yakin(f,p);if(k&&S.sec!=null){this.koy(S,S.sec,k);return}soyle(S,S.sec==null?"Önce bir kabuğa dokun.":"Kesik çizgili yerlerden birine dokun.")},
  move(p,S){if(S.cek){S.cek.x=p.x;S.cek.y=p.y}},
  up(p,S){const c=S.cek;S.cek=null;if(!c||S.locked||S.an)return;if(Math.hypot(p.x-c.x0,p.y-c.y0)<14){if(c.on){if(S.yr[c.i]!=null)S.yr[c.i]=null;S.sec=null}return}const k=this.yakin(S.f,p);if(k)this.koy(S,c.i,k);else{S.yr[c.i]=null;S.sec=null}},
  masa(x,cx,G){x.save();x.fillStyle="rgba(120,80,30,.22)";x.beginPath();x.ellipse(cx,G+2,48,6,0,0,PI2);x.fill();x.fillStyle="#8a5526";[-38,31].forEach(d=>{x.beginPath();x.roundRect(cx+d,G-52,8,54,2);x.fill()});const g=x.createLinearGradient(0,G-60,0,G-48);g.addColorStop(0,"#e2ad72");g.addColorStop(1,"#b57a43");x.fillStyle=g;x.beginPath();x.roundRect(cx-47,G-59,94,11,4);x.fill();x.strokeStyle="#7a4a20";x.lineWidth=1.5;x.stroke();x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,T=S.t,a=azHareket()?.3:1,G=this.G,Y=this.yer(f),E=this.esya(f);
    if(S.an&&!S.an.bitti&&T-S.an.t0>(S.an.ok?58:76)){S.an.bitti=true;S.an.bitT=T;if(S.an.ok){S.okT=T;for(const k of f.kb)kabarcik(S,Y[k.yer].x,Y[k.yer].y-20,2);bitir(S,A)}else{soyle(S,((h,k)=>h==="on"?"Kovanın önü neresi?":h==="sag"&&f.sah===1?(k==="uzak"?"Kovaya daha yakın olmalı.":k==="sol"?"Burası sol. Sağ neresi?":"Burası kovanın önü. Sağı neresi?"):h==="sag"?"Sandığın sağı neresi?":h==="ust"?(k==="alt"?"Burası masanın altı. Üstü neresi?":"Masanın üstü neresi?"):h==="alt"?(k==="ust"?"Burası masanın üstü. Altı neresi?":"Masanın altı neresi?"):h==="sol"?"Kovanın solu neresi?":h==="ara1"?"Kova ile masanın arası neresi?":h==="sag2"?(f.sah===2?"Masanın sağı neresi?":"Masa ile sandığın arası neresi?"):"")(...(i=>[f.kb[i].yer,S.yr[i]])(f.kb.findIndex((k,i)=>S.yr[i]!==k.yer))));A.fail()}}
    if(S.an&&S.an.bitti&&!S.an.ok&&kilitGecti(S.an,S)){S.an=null;S.yr=f.kb.map(()=>null);S.sec=null}
    const an=S.an,ok=S.locked&&S.okT!=null,z=ok?T-S.okT:0,yan=an&&!an.ok&&T-an.t0>52;
    // yönerge kartları
    f.kb.forEach((k,i)=>{const b=this.kartB(f,i),R=KS_R[k.r],p=yan?.5+.5*Math.sin(T/8):0;kart(x,b,"",12,{bg:ok?"#e2f8ea":yan?"#fff0cc":"#fffdf5",line:ok?"#2f9e44":yan?"#f08a24":S.sec===i?"#7c5cff":"#c9b98a",lw:yan?2+2*p:S.sec===i?3.5:2});this.kabuk(x,k.r,b.x+20,b.y+21,27);if(yazW(x,k.yz,15,"900")<=b.w-46)yaz(x,k.yz,b.x+39,b.y+b.h/2+1,15,R[2],"900","left");else{const s=k.yz.split(" "),u=s.pop();yaz(x,s.join(" "),b.x+39,b.y+13,14,R[2],"900","left");yaz(x,u,b.x+39,b.y+29,14,R[2],"900","left")}});
    // Sol ve Sağ yazıları
    yaz(x,"Sol",23,217,16,"#5b3a1a","900");yaz(x,"Sağ",W-23,217,16,"#5b3a1a","900");
    // eşyalar
    const gl=f.yeni?yum((T-S.gel)/34):1,yn=k=>f.yeni===k?(1-gl)*-60:0;
    if(E.masa!=null){x.save();x.translate(0,yn("masa"));this.masa(x,E.masa,G);x.restore()}
    if(E.sandik!=null){x.save();x.fillStyle="rgba(120,80,30,.22)";x.beginPath();x.ellipse(E.sandik,G+2,34,6,0,0,PI2);x.fill();x.restore();sandikCiz(x,E.sandik,G+3+yn("sandik"),62,false,T)}
    x.save();x.fillStyle="rgba(120,80,30,.22)";x.beginPath();x.ellipse(E.kova,G+2,25,6,0,0,PI2);x.fill();x.restore();sprG(x,"hr_bucket",E.kova,G+4+yn("kova"),f.sah===1?62:50,{yon:"h"});
    // boş yerler
    if(!ok)for(const k in Y){if(S.yr.includes(k)&&!(S.cek&&S.yr[S.cek.i]===k))continue;const q=Y[k],s=S.sec!=null,r2=17+(s?Math.sin(T/9)*1.4*a:0);x.save();x.setLineDash([5,4]);x.strokeStyle=s?"#7c5cff":"rgba(110,70,20,.75)";x.lineWidth=s?3:2.2;x.fillStyle=s?"rgba(255,255,255,.75)":"rgba(255,255,255,.45)";x.beginPath();x.arc(q.x,q.y-17,r2,0,PI2);x.fill();x.stroke();x.restore()}
    // tepsi
    if(!ok){x.save();x.fillStyle="rgba(90,55,20,.25)";x.beginPath();x.roundRect(62,325,256,14,7);x.fill();const g=x.createLinearGradient(0,320,0,334);g.addColorStop(0,"#d9a46c");g.addColorStop(1,"#a96f3d");x.fillStyle=g;x.beginPath();x.roundRect(60,321,260,14,7);x.fill();x.strokeStyle="#7a4a20";x.lineWidth=1.5;x.stroke();x.restore()}
    // ziyaretçi kaplumbağa: Tamam'da sergiye bakmaya gelir; yanlışta başını sallayıp geri gider
    {let X=W+40;if(ok)X=W-46-10*yum(z/30);else if(an){const e=T-an.t0;X=e<44?ara(W+40,W-46,yum(e/44)):an.bitti?W-46+Math.min(90,(T-an.bitT)*.9):W-46}if(X<W+36){const sl=an&&!ok&&!an.bitti&&T-an.t0>46?Math.sin(T/3.4)*3:0;sprG(x,"hr_turtle",X+sl,320-(ok?Math.abs(Math.sin(z/8))*7*a:0),58,{yon:"w",flip:false})}}
    // kabuklar
    f.kb.forEach((k,i)=>{const h=S.yr[i]!=null?Y[S.yr[i]]:this.tepsi(f,i),p=S.p[i];let hx=h.x,hy=h.y-(S.yr[i]==null?8:0);if(S.cek&&S.cek.i===i&&Math.hypot(S.cek.x-S.cek.x0,S.cek.y-S.cek.y0)>8){hx=S.cek.x;hy=S.cek.y+22}p.x+=(hx-p.x)*.3;p.y+=(hy-p.y)*.3;const se=S.sec===i&&!an,zp=ok?-Math.abs(Math.sin(z/8+i))*7*a:se?-4-Math.abs(Math.sin(T/10))*4*a:S.yr[i]==null?-Math.max(0,Math.sin(T/22+i*1.7))*4*a:0;
      if(se){x.save();x.strokeStyle="#7c5cff";x.lineWidth=3;x.beginPath();x.arc(p.x,p.y-17+zp,22,0,PI2);x.stroke();x.restore()}this.kabuk(x,k.r,p.x,p.y-17+zp,34,1,Math.sin(T/20+i*2)*.07*a)});
    if(ok)[["hr_balloon",30,0],["hr_balloon",W-30,14]].forEach((b,i)=>{const u=yum((z-b[2])/50);spr(x,b[0],b[1]+Math.sin(z/16+i)*4,ara(230,150,u),34,{al:u})});
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:54,soz:sozSec(S,ok,"Harika! Hepsi yerinde.",an&&!an.bitti?"Ziyaretçimiz geldi, sergiye bakıyor…":S.sec!=null?KS_R[f.kb[S.sec].r][0].replace(/^./,c=>c==="i"?"İ":c.toLocaleUpperCase("tr"))+" kabuk nereye? Kartını oku.":S.yr.includes(null)?"Önce kabuğa, sonra yerine dokun.":"Kartları oku. Hepsi yerinde mi?"),mood:ok?"wow":"happy",hop:z})}};
OYUN.dkatla={sinif:1,spec:F=>Object.assign({},SR),
  denet(f,i,F){if(i>3)return null;const Y=SR.yer(f);if(f.kb.some(k=>!Y[k.yer]))return"yer yok";if(new Set(f.kb.map(k=>k.yer)).size!==f.kb.length||new Set(f.kb.map(k=>k.r)).size!==f.kb.length)return"çakışma";if(Object.keys(Y).length<=f.kb.length)return"boş yer yok";return i&&F[i-1].sah>f.sah?"zincir":null},
  uret(r){const RK=()=>karis(r,Object.keys(KS_R)),YZ={1:{sol:"kovanın solunda",sag:"kovanın hemen sağında",on:"kovanın önünde"},2:{sol:"kovanın solunda",ara1:"kova ile masanın arasında",ust:"masanın üstünde",alt:"masanın altında",sag2:"masanın sağında"},3:{sol:"kovanın solunda",ara1:"kova ile masa arasında",ust:"masanın üstünde",alt:"masanın altında",sag2:"masa ile sandık arasında",sag:"sandığın sağında"}};
    const tur=(sah,L,o)=>{const R=RK();return Object.assign({sah,kb:L.map((y,i)=>({r:R[i],yer:y,yz:YZ[sah][y]})),t:"Konum: sağında, solunda, arasında",celebMs:3000},o)};
    const y1=r()<.5?["sol","on"]:["on","sag"],y2=sec(r,[["ara1","ust","sol"],["ara1","alt","sag2"],["ust","sag2","sol"],["alt","ara1","sol"]]),h3=sec(r,[["sag2","sag","alt"],["sag2","ust","sag"],["ara1","sag2","sag"]]),h4=sec(r,[["ust","sag2","sag"],["ust","ara1","sag"],["ust","sag2","sol"]]);
    const F=[tur(1,karis(r,y1),{q:"Kabuk sergisi açılıyor! Her kabuğu kartında yazan yere koy.",hint:"Kovaya bak. Kovanın önü, sağı ve solu neresi?",okSoz:"İlk ziyaretçimiz sergiyi beğendi!"}),
      tur(2,karis(r,y2),{yeni:"masa",q:"Sergiye bir masa geldi. Üç kabuğu kartlardaki yerlerine yerleştir.",hint:"Üstünde, altında, arasında: önce masayı bul.",okSoz:"Masa sergiye çok yakıştı!"}),
      tur(3,karis(r,h3),{yeni:"sandik",q:"Şimdi de sandık geldi. Kartları oku, kabukları doğru yerlere koy.",hint:"Arada duran kabuğun iki yanında da birer eşya olur.",okSoz:"Sergimiz büyüdü, her şey yerinde!"})];
    const f4=tur(3,h4,{q:"Büyük açılış! Dört kabuğu yerleştir. Yanında yazan kabuğu önce bul.",hint:"Önce masanın üstündeki kabuğu koy. Altına hangisi gelecek?",okSoz:"Sergi açıldı, herkes çok sevdi!"}),R4=Object.keys(KS_R).find(k=>!f4.kb.some(q=>q.r===k)),us=f4.kb[0];
    f4.kb.push({r:R4,yer:"alt",yz:KS_R[us.r][0]+" kabuğun altında"});f4.kb=karis(r,f4.kb);F.push(f4);
    F.forEach((f,i)=>{f.a="sergi-"+i+"-"+f.kb.map(k=>k.r+k.yer).join(".");f.ansTxt="Bütün kabuklar yerinde"});
    return F.concat([Object.assign(kopya(F[0]),{q:"Kabukları kartlarda yazan yerlere koy."})])}};
GOREV.dkatla="Kartları oku, kabukları sergideki yerlerine koy";ADLAR.dkatla=["Kabuk Sergisi","🐚"];
// =====================================================================================
// 7) DENİZ KESİR TERAZİSİ (dkesir, 4. sınıf 16 Ocak). KARAR: 2018 programında 4. sınıfta olmayan konu kalktı; paydaları eşit kesirlerle toplama ve çıkarma (M.4.1.7.1).
//    Terazi, kapalı kutu ve dilim oynanışı zb8'deki gibi. Kutuda yengecin payı yazar; çocuk kaplumbağanın tabağını aynı paydalı parçalarla eşitler.
//    Terazi kilitli, ancak Tamam'da oynar; yanlışta kefe kalkar ya da iner, kilit açılınca parçalar tur başındaki yerine döner. Kutu yalnız doğruda açılır.
//    Turlar bağlı (bütün gün aynı payda): eksik dilimleri ekle → pay iki dilim büyür, büyük parçalarla kur → pay azalır, fazlayı geri al → ikinci kutu gelir, iki kutunun toplamı.
// =====================================================================================
const yazK=(x,t,cx,cy,fs,col,kon,kal)=>{x.save();x.font="900 "+fs+"px Nunito, sans-serif";x.textAlign="center";x.textBaseline="middle";x.lineJoin="round";x.strokeStyle=kon||"#fff";x.lineWidth=kal||Math.max(3,fs/4);x.strokeText(String(t),cx,cy);x.fillStyle=col||"#22314d";x.fillText(String(t),cx,cy);x.restore()};
function kesirCiz(x,p,d,cx,cy,fs,col){const w=Math.max(yazW(x,p,fs,"900"),yazW(x,d,fs,"900"))+8;yaz(x,p,cx,cy-fs*.62,fs,col,"900");yaz(x,d,cx,cy+fs*.66,fs,col,"900");x.save();x.strokeStyle=col;x.lineWidth=Math.max(2,fs/9);x.lineCap="round";x.beginPath();x.moveTo(cx-w/2,cy);x.lineTo(cx+w/2,cy);x.stroke();x.restore()}
function ozetKesir(x,L,cx,cy){const fs=19,W=L.map(q=>Array.isArray(q)?Math.max(yazW(x,q[0],fs,"900"),yazW(x,q[1],fs,"900"))+10:yazW(x,q,fs,"900")+14),top=W.reduce((s,v)=>s+v,0)+24;x.save();x.fillStyle="#1f7a55";x.beginPath();x.roundRect(cx-top/2,cy-27,top,54,16);x.fill();x.restore();let X=cx-top/2+12;L.forEach((q,i)=>{if(Array.isArray(q))kesirCiz(x,q[0],q[1],X+W[i]/2,cy,fs,"#fff");else yaz(x,q,X+W[i]/2,cy+1,fs,"#fff","900");X+=W[i]})}
const top_=L=>L.reduce((s,v)=>s+v,0);
const DK={W:380,H:372,GY:210,R:46,PX:190,PY:34,KOL:108,IP:122,bg:denizBg,
  // parça: n tane eş dilim yan yana; aralarındaki çizgiler görünür. orta: yönü. koyu: tabakta hazır duran ya da ikinci kutudan gelen
  parca(x,ax,ay,R,orta,n,P,o){o=o||{};const a0=orta-Math.PI*n/P,w=PI2/P,a1=a0+w*n;x.save();x.beginPath();x.moveTo(ax,ay);x.arc(ax,ay,R,a0,a1);x.closePath();x.fillStyle=o.koyu?"#c98744":"#e3ab63";x.fill();
    x.save();x.clip();x.strokeStyle=o.koyu?"#94571f":"#b9762f";x.lineWidth=R*.2;x.beginPath();x.arc(ax,ay,R,a0,a1);x.stroke();x.restore();
    x.fillStyle="#6b3a16";for(let k=0;k<n;k++)for(let i=0;i<2;i++){const q=a0+w*(k+(i?.68:.3)),d=R*(i?.84:.42);x.beginPath();x.arc(ax+Math.cos(q)*d,ay+Math.sin(q)*d,R*.055,0,PI2);x.fill()}
    x.strokeStyle="rgba(255,246,227,.75)";x.lineWidth=1.3;for(let k=1;k<n;k++){const q=a0+w*k;x.beginPath();x.moveTo(ax,ay);x.lineTo(ax+Math.cos(q)*R,ay+Math.sin(q)*R);x.stroke()}
    x.strokeStyle="#fff6e3";x.lineWidth=2.4;x.lineJoin="round";x.beginPath();x.moveTo(ax,ay);x.arc(ax,ay,R,a0,a1);x.closePath();x.stroke();x.restore()},
  etiket(x,ax,ay,R,orta,n,P){const b=n/P>=.18,d=R*(n/P>=.4?.5:b?.62:.76);yazK(x,n+"/"+P,ax+Math.cos(orta)*d,ay+Math.sin(orta)*d+1,b?16:13.4,"#4a2408","#ffe9c4",b?4:3)},
  gen(n,P){return Math.max(38,2*this.R*Math.sin(Math.min(Math.PI/2,Math.PI*n/P))+3)},
  tepsi(f){const g=f.dil.map(n=>this.gen(n,f.P)),t=top_(g),bos=Math.min(14,(346-t)/Math.max(1,g.length-1));let X=190-(t+bos*(g.length-1))/2;return g.map(w=>{const b={x:X,y:228,w,h:78,ax:X+w/2,ay:290};X+=w+bos;return b})},
  uclar(q){const c=Math.cos(q),s=Math.sin(q);return{sol:{x:this.PX-this.KOL*c,y:this.PY-this.KOL*s},sag:{x:this.PX+this.KOL*c,y:this.PY+this.KOL*s}}},
  cev(f){return top_(f.kut)},
  toplam(f,S){return f.sab+S.tab.reduce((s,i)=>s+f.dil[i],0)},
  aci(f,S){const an=S.an;if(!an)return 0;const e=S.t-an.t0-26;if(e<=0)return 0;const fark=an.sag-this.cev(f),h=fark?Math.sign(fark)*7*Math.PI/180:0;return fark?h*(1-Math.exp(-e/13)*Math.cos(e/7)):.05*Math.exp(-e/16)*Math.sin(e/6)},
  merkez(f,S,yan){const u=this.uclar(this.aci(f,S))[yan];return{x:u.x,y:u.y+this.IP-this.R-3}},
  // tabaktaki parçaların yönleri; hazır duran parça en başta
  yonler(f,S){let a=f.sab;const Y={};S.tab.forEach(i=>{Y[i]=-Math.PI/2+PI2*(a+f.dil[i]/2)/f.P;a+=f.dil[i]});return Y},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.tab=f.bas.slice();S.an=null;S.okT=null;S.kb=[];const T=this.tepsi(f),m=this.merkez(f,S,"sag"),Y=this.yonler(f,S);S.par=T.map((b,i)=>S.tab.includes(i)?{x:m.x,y:m.y,m:Y[i]}:{x:b.ax,y:b.ay+40,m:-Math.PI/2});
    A.btn("↩ Baştan",()=>{if(S.locked||S.an)return;S.tab=f.bas.slice();S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(S.tab.slice().sort().join()===f.bas.slice().sort().join()){soyle(S,f.bas.length?"Önce tabaktan fazla parçayı al.":"Önce tepsiden bir parça al.");return}S.an={t0:S.t,sag:this.toplam(f,S),bitti:false};S.msg=null},"")},
  down(p,S){const f=S.f;if(S.locked||S.an)return;const T=this.tepsi(f);
    for(let i=0;i<T.length;i++){if(S.tab.includes(i)||!hit(p,T[i],3))continue;if(this.toplam(f,S)+f.dil[i]>f.P){soyle(S,"Tabağa bir bütünden fazlası sığmaz.");return}S.tab.push(i);S.msg=null;ses("pop");mesajSil();return}
    const m=this.merkez(f,S,"sag"),d=Math.hypot(p.x-m.x,p.y-m.y);if(d<this.R+14){let q=Math.atan2(p.y-m.y,p.x-m.x)+Math.PI/2;if(q<0)q+=PI2;let c=f.sab*PI2/f.P;if(q<c){soyle(S,"Koyu dilimler kaplumbağanın, yerinde kalsın.");return}
      for(let k=0;k<S.tab.length;k++){const w=PI2*f.dil[S.tab[k]]/f.P;if(q<c+w){S.tab.splice(k,1);S.msg=null;ses("pop");mesajSil();return}c+=w}}},
  kefe(x,u){const y=u.y+this.IP;x.save();x.strokeStyle="#f3e6c8";x.lineWidth=2;x.beginPath();x.moveTo(u.x,u.y);x.lineTo(u.x-48,y);x.moveTo(u.x,u.y);x.lineTo(u.x+48,y);x.stroke();
    const g=x.createLinearGradient(0,y,0,y+13);g.addColorStop(0,"#fdf1c9");g.addColorStop(1,"#c99a3b");x.fillStyle=g;x.beginPath();x.moveTo(u.x-54,y);x.quadraticCurveTo(u.x,y+25,u.x+54,y);x.closePath();x.fill();x.strokeStyle="#8f6a1f";x.lineWidth=1.6;x.stroke();x.restore()},
  tabak(x,m){x.save();x.fillStyle="rgba(0,0,0,.18)";x.beginPath();x.arc(m.x+1.5,m.y+2,this.R+3,0,PI2);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(m.x,m.y,this.R+3,0,PI2);x.fill();x.strokeStyle="#b7c9e2";x.lineWidth=2;x.stroke();x.strokeStyle="rgba(120,150,190,.55)";x.lineWidth=1.4;x.setLineDash([4,4]);x.beginPath();x.arc(m.x,m.y,this.R-2,0,PI2);x.stroke();x.restore()},
  kutu(x,cx,by,w,n,P,al,renk){x.save();x.globalAlpha=al;x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.roundRect(cx-w/2+1,by+3,w,76,10);x.fill();x.fillStyle=renk;x.beginPath();x.roundRect(cx-w/2,by,w,76,10);x.fill();x.strokeStyle="#8f2c18";x.lineWidth=2;x.stroke();x.fillStyle="#fff6e3";x.beginPath();x.roundRect(cx-19,by+9,38,60,8);x.fill();x.fillStyle="#b8402a";x.beginPath();x.roundRect(cx-w/2-2,by-9,w+4,13,6);x.fill();x.strokeStyle="#8f2c18";x.lineWidth=1.6;x.stroke();kesirCiz(x,n,P,cx,by+39,22,"#5b2e0c");x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,P=f.P,GY=this.GY,cv=this.cev(f);if(S.an&&S.an.bitti&&!S.an.ok&&kilitGecti(S.an,S)){S.an=null;S.msg=null;S.tab=f.bas.slice()}
    const ok=S.locked&&S.okT!=null,an=S.an,a=azHareket()?.3:1,q=this.aci(f,S),U=this.uclar(q);
    if(an&&!an.bitti&&S.t-an.t0>104){an.bitti=true;an.bitT=S.t;if(an.sag===cv){an.ok=1;S.okT=S.t;kabarcik(S,156,GY-34,5);kabarcik(S,225,GY-34,5);bitir(S,A)}
      else{soyle(S,"Yengecin tabağında kaç dilim var? Kaplumbağanınkinde kaç?");A.fail()}}
    kum(x,W,GY-10,H-GY+10-40);
    x.save();x.fillStyle="#6f4a1c";x.beginPath();x.moveTo(166,GY+3);x.quadraticCurveTo(190,GY-20,214,GY+3);x.closePath();x.fill();const gg=x.createLinearGradient(184,0,196,0);gg.addColorStop(0,"#ffe08a");gg.addColorStop(1,"#b98420");x.fillStyle=gg;x.fillRect(185,this.PY,10,GY-this.PY-8);
    x.lineCap="round";x.strokeStyle="#8f6a1f";x.lineWidth=10;x.beginPath();x.moveTo(U.sol.x,U.sol.y);x.lineTo(U.sag.x,U.sag.y);x.stroke();x.strokeStyle="#f4c84f";x.lineWidth=6;x.stroke();x.restore();
    this.kefe(x,U.sol);this.kefe(x,U.sag);
    const hop=ok?Math.abs(Math.sin((S.t-S.okT)/7))*7*a:0,uz=an&&an.bitti&&!ok;
    sprG(x,"hr_crab",163+Math.sin(S.t/22)*2*a,GY+6-hop,50,{yon:"w"});sprG(x,"e_1f422",219+Math.sin(S.t/26+2)*2*a,GY+6-hop,50,{yon:"w",flip:true,rot:uz?Math.sin(S.t/5)*.06:0});
    // sol: yengecin payı kapalı kutuda; doğruda kutu açılır
    const ms=this.merkez(f,S,"sol"),ac=ok?yum((S.t-S.okT)/22):0;if(ac>0){this.tabak(x,ms);let c=0;f.kut.forEach((n,i)=>{const o=-Math.PI/2+PI2*(c+n/2)/P;this.parca(x,ms.x,ms.y,this.R-2,o,n,P,{koyu:i>0});this.etiket(x,ms.x,ms.y,this.R,o,n,P);c+=n})}
    if(ac<1){const iki=f.kut.length>1,yn=f.kut.length>1&&!an?yum((S.t-20)/30):1,by=ms.y-30-ac*46;f.kut.forEach((n,i)=>this.kutu(x,ms.x+(iki?i*54-27:0),by-(i?(1-yn)*50:0),iki?50:88,n,P,(1-ac)*(i?yn:1),i?"#d9822b":"#e4573d"))}
    // sağ: kaplumbağanın tabağı
    const md=this.merkez(f,S,"sag");this.tabak(x,md);if(!S.tab.length&&!f.sab)yaz(x,"?",md.x,md.y+1,30,"#9db4d3","900");
    if(f.sab){const o=-Math.PI/2+Math.PI*f.sab/P;this.parca(x,md.x,md.y,this.R-2,o,f.sab,P,{koyu:1});this.etiket(x,md.x,md.y,this.R,o,f.sab,P)}
    if(!ok){x.save();x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.roundRect(9,226,W-16,88,14);x.fill();x.fillStyle="#9fd3e8";x.beginPath();x.roundRect(8,222,W-16,88,14);x.fill();x.strokeStyle="#5ba3c2";x.lineWidth=2.5;x.stroke();x.fillStyle="rgba(255,255,255,.35)";x.beginPath();x.roundRect(14,227,W-28,78,10);x.fill();x.restore()}
    // parçalar hedeflerine doğru kayar
    const ET=[],T=this.tepsi(f),Y=this.yonler(f,S),sr=f.dil.map((_,i)=>i);sr.forEach(i=>{const p=S.par[i],n=f.dil[i],tb=S.tab.includes(i),h=tb?{x:md.x,y:md.y,m:Y[i]}:{x:T[i].ax,y:T[i].ay,m:-Math.PI/2},v=an?.6:.24;p.x+=(h.x-p.x)*v;p.y+=(h.y-p.y)*v;p.m+=(h.m-p.m)*v;if(ok&&!tb)return;const sal=!tb&&!an?Math.sin(S.t/19+i*1.3)*.04*a:tb&&f.bas.length&&!an?Math.sin(S.t/17+i*1.6)*.02*a:0;this.parca(x,p.x,p.y,tb?this.R-2:this.R,p.m+sal,n,P);ET.push([p.x,p.y,p.m+sal,n])});ET.forEach(q=>this.etiket(x,q[0],q[1],this.R,q[2],q[3],P)); // yazılar en üstte: komşu parça örtmez

    if(!an)spr(x,"e_1f512",this.PX,this.PY+2,26);else if(S.t-an.t0<26)spr(x,"e_1f513",this.PX,this.PY+2-(S.t-an.t0)*.5,26,{al:clamp(1.4-(S.t-an.t0)/22,0,1)});
    if(ok)ozetKesir(x,this.ozet(f,S),W/2,266);
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,f.okSoz,an&&!an.bitti?"Kilit kalkıyor, terazi oynuyor…":f.soz),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})},
  ozet(f,S){const P=f.P,t=S.tab.reduce((s,i)=>s+f.dil[i],0),cv=this.cev(f);if(f.sab)return[[f.sab,P],"+",[t,P],"=",[cv,P]];if(f.bas.length){const b=top_(f.bas.map(i=>f.dil[i]));return[[b,P],"−",[b-t,P],"=",[cv,P]]}const L=[];S.tab.forEach(i=>{if(L.length)L.push("+");L.push([f.dil[i],P])});return L.concat(["=",[cv,P]])}};
OYUN.dkesir={sinif:4,spec:F=>Object.assign({},DK),
  denet(f,i,F){if(i>3)return null;const cv=DK.cev(f),n=f.dil.length;let coz=0,tek=0;for(let m=0;m<1<<n;m++){let t=f.sab,c=0;for(let k=0;k<n;k++)if(m>>k&1){t+=f.dil[k];c++}if(t===cv){coz++;if(c<2)tek=1}}if(!coz)return"çözüm yok";if(tek)return"tek parça yetiyor";if(cv>=f.P)return"bütün";if(f.sab+top_(f.dil)<=cv)return"hepsini koyma geçer";if(top_(f.dil.map(k=>DK.gen(k,f.P)))>346)return"tepsi dar";if(f.bas.length&&top_(f.bas.map(k=>f.dil[k]))!==DK.cev(F[1]))return"zincir";if(i&&F[i-1].P!==f.P)return"payda";if(i===3&&f.kut[0]!==F[2].kut[0])return"zincir kutu";return null},
  uret(r){const P=8,a=5,b=7,d=4,e=3,g1=sec(r,[2,3]),
      d2=sec(r,[[4,2,2,1],[3,2,2,1,1]]),d3=sec(r,[[3,2,1,1],[2,2,2,1]]),[g4,d4]=sec(r,[[1,[3,2,2,1]],[2,[3,3,1,1]]]);
    const kes=n=>n+"/"+P,TT="Paydaları eşit kesirlerle toplama",o=(x,y)=>Object.assign({P,sab:0,bas:[],celebMs:3200,okSoz:"İkisinin payı eşit, terazi dengede!"},x,{a:"kesirterazi-"+P+"-"+y+"-"+x.dil.join("")+"-"+(x.sab||0)});
    const F=[o({kut:[a],sab:g1,dil:[1,1,1,1,1],t:TT,q:"Yengeçle kaplumbağa eşit kurabiye yiyecek. Kaplumbağanın eksik dilimlerini tepsiden tamamla.",hint:"Paydalar aynı. Yengecin payından kaplumbağanın payını çıkar.",soz:"Dilimlere dokun, tabağa koy.",ansTxt:kes(g1)+" + "+kes(a-g1)+" = "+kes(a)},1),
      o({kut:[b],dil:karis(r,d2),t:TT,q:"Yengeç iki dilim daha aldı. Kaplumbağanın tabağını bu kez hazır parçalarla baştan kur.",hint:"Paydalar aynı kalır, yalnız üstteki sayıları topla.",soz:"Her parçanın üstünde kesri yazıyor.",ansTxt:"parçaların toplamı "+kes(b)},2),
      o({kut:[d],dil:karis(r,d3),bas:d3.map((_,i)=>i),t:"Paydaları eşit kesirlerle çıkarma",q:"Yengeç arkadaşına kurabiye verdi, payı azaldı. Kaplumbağanın tabağından fazla parçaları geri al.",hint:"Önce tabaktaki kesirleri topla. Yengeçten ne kadar fazla?",soz:"Parçaya dokun, tepsiye dönsün.",ansTxt:kes(b)+" − "+kes(b-d)+" = "+kes(d)},3),
      o({kut:[d,e],sab:g4,dil:karis(r,d4),t:TT,q:"Yengeç ikinci bir kutu getirdi. Kaplumbağanın tabağını iki kutunun toplamına tamamla.",hint:"Önce iki kutuyu topla. Sonra tabakta duran dilimleri çıkar.",soz:"İki kutuda birden kaç dilim var?",ansTxt:kes(d)+" + "+kes(e)+" = "+kes(d+e)},4)];
    return F.concat([Object.assign(kopya(F[0]),{q:"Kaplumbağaya yengecin payı kadar kurabiye ver."})])}};
GOREV.dkesir="Dilimleri topla, kaplumbağayla yengecin payını eşitle";
// aynı söz art arda gelmesin: tura göre ayrı yönerge ve bitiş sözü (boş olan eskisi gibi kalır)
const TUR_SOZ={"dkesir": {"okSoz": ["", "Paylar yine eşit!", "Fazlası gitti, terazi dengede!", "Toplam tuttu, terazi dengede!"]}};
Object.keys(TUR_SOZ).forEach(id=>{const u=OYUN[id].uret;OYUN[id].uret=function(){const F=u.apply(this,arguments);F.slice(0,4).forEach((f,i)=>{for(const k in TUR_SOZ[id])if(TUR_SOZ[id][k][i])f[k]=TUR_SOZ[id][k][i]});return F}});

// @@YENİ OYUNLAR BU SATIRIN ÜSTÜNE@@
// =====================================================================================
// KAYIT: ilk 4 tur yalnız oyun açılırken (startPlay sürerken) verilir; 5. tur eskisi gibi kalır; gün sırası hesabına girmez
// =====================================================================================
let AC=0; // >0: startPlay sürüyor
// alttaki katmanların soru ve veri düzeltmeleri (zb6) bu turlara dokunmaz
if(typeof nextRound==="function"){const _nr=nextRound;nextRound=function(){try{if(game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._zb20))game._zb6soru=1}catch(e){}return _nr.apply(this,arguments)}}
{const _sp=startPlay;startPlay=function(){AC++;try{return _sp.apply(this,arguments)}finally{AC--}}}
{const _d2=dailyFacts2;dailyFacts2=function(g,ds,id){const F=_d2.apply(this,arguments);if(!AC||!benim(g,ds,id))return F;
  try{const B=turlar(+g,String(ds),id),Y=Array.isArray(F)?F.slice():[];for(let i=0;i<4;i++)Y[i]=B[i];
    if(!Y[4]){Y[4]=B[4]||kopya(B[3]);Y[4].fin=true;Y[4].lvl="F"}
    return Y}catch(e){zbErr("tur "+id,e);Z.kapali[id]=1;return F}}}
if(typeof setFor==="function"){const _sf=setFor;setFor=function(m,g){const L=_sf.apply(this,arguments);try{if(+m===1&&Array.isArray(L))L.forEach(x=>{const o=x&&OYUN[x.id];if(o&&o.sinif===+g&&GOREV[x.id]&&!Z.kapali[x.id]){x.task=GOREV[x.id];const A=ADLAR[x.id];if(A&&A[1])x.ico=A[1]}})}catch(e){}return L}}
Object.keys(OYUN).forEach(id=>{const eski=ENGINES[id];if(typeof eski!=="function")return;
  ENGINES[id]=function(area){
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._zb20===id)}catch(e){}
    if(bizim){try{try{area.classList.remove("zb6-ovg")}catch(_){}const sp=guvenli(OYUN[id].spec(game.facts.filter(f=>f&&f._zb20===id)),id);return sbEngine(sp)(area)}
      catch(e){zbErr("motor "+id,e);Z.kapali[id]=1;try{area.innerHTML="";game.facts=dailyFacts2(store.grade,game.date,id)}catch(_){}}}
    return eski.call(this,area)}});
Object.keys(ADLAR).forEach(id=>{try{if(G[id])G[id].name=ADLAR[id][0];if(ADLAR[id][1])G[id].ico=ADLAR[id][1]}catch(e){}});
Z.OYUN=OYUN;Z.GOREV=GOREV;
}catch(e){zbErr("katman",e)}
})();
