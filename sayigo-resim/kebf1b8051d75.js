/* =====================================================================================
   SAYIGO · AJAN 5 KATMANI · tarama_zb5.js (25 Aralık 2026)
   Ocak (2027-01) 3. ve 4. sınıf oyunlarından Ajan 1'in bıraktığı yerden sonrası, OYUN_CERCEVESI.md (20 madde) için:
     bbal3–4, mask3–4, scub3–4, tdal3–4, kgemi3–4, iskel3–4, fkod3–4, dkasa/dkasa4, dcozum/dcozum4, dtahmin/dtahmin4
     ve kalan tekil oyunlar. Hangi oyunun ele alındığı ajan5/RAPOR.md'de satır satır yazılıdır.
   Kurallar: tek IIFE, tek global (window.zb5Oyun), hata olursa eski oyun aynen çalışır.
   Sayfaya tarama_zb1..zb4'ten SONRA yüklenir; onların ele aldığı oyunlara dokunmaz. Tek başına da yüklenebilir.
   Yöntem (zb1 ile aynı): Ocak + ilgili sınıf + kayıtlı kimlikte dailyFacts 5 tur döndürür (ilk 4'ü yeni oynanış,
   5.'si yedek; sözel final katmanı 5.'yi her zamanki gibi değiştirir). Turlarda `_zb5: kimlik` işareti varsa
   ENGINES[kimlik] yeni sahneyi kurar, yoksa eski motor çalışır. Ocak gün sırası yüklenmeden önceki hâliyle sabitlenir.
   ===================================================================================== */
;(function(){
"use strict";
if(window.zb5Oyun)return; /* dikkat: window.zb5 adı kullanılmaz (<script id="zb5"> etiketiyle çakışır) */
const Z=window.zb5Oyun={surum:"25.12-1",hata:[],kapali:{}};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("zb5 "+yer,e)}catch(_){}};
try{
if(typeof ENGINES==="undefined"||typeof sbEngine!=="function"||typeof dailyFacts!=="function")throw new Error("çekirdek bulunamadı");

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
// ---- oyun kaydı
const OYUN={}; // id -> {sinif, uret(r,ds)->5 tur, spec(F)->sbEngine tanımı}
const ocakMi=ds=>String(ds||"").slice(5,7)==="01";
const benim=(g,ds,id)=>{const o=OYUN[id];return !!(o&&!Z.kapali[id]&&ocakMi(ds)&&+g===o.sinif)};
const kopya=v=>JSON.parse(JSON.stringify(v));
const ONB={};
function turlar(g,ds,id){const key=g+"|"+ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|zb5"));const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length!==5)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._zb5=id;f.keepOrder=1;f.lvl=["E","E","N","N","F"][i]});ONB[key]=JSON.stringify(F)}
  const F=JSON.parse(ONB[key]);F[4].fin=true;const alt=kopya(F[3]);alt.lvl="N";alt._zbAlt=1;F[4].alt=alt;return F}
Z.turlar=turlar;
// sbEngine tanımını güvenli sar: çizim/dokunma hatası oyunu dondurmasın
function guvenli(sp,id){const o=Object.assign({},sp);["init","down","move","up","draw"].forEach(k=>{if(typeof sp[k]!=="function")return;o[k]=function(){try{return sp[k].apply(o,arguments)}catch(e){if(!o._hataSay){o._hataSay=1;zbErr(id+"."+k,e)}}}});return o}
const gorev=(id,t)=>{try{if(G[id])G[id].task=t}catch(e){}};

// =====================================================================================
// 1) BÜYÜK BALIK KÜÇÜĞÜ YER (bbal3, bbal4)
//    Oynanış aynı (kartı balığa koy; her ok büyük sayıdan küçüğe gider). Yenilikler:
//    - Tamam'da her balık kartındaki sayı kadar büyür (büyüklük gözle görülür); kovalayan balık okun yönüne yüzer
//    - yanlış okta küçük balık büyüğe atılır ve geri kaçar, ok kızarır (hata sahnede); çocuk kartları yeniden dizer
//    - turlar bağlı ve kolaydan zora: dört balık → bir balık daha geldi (aynı sayılar + yakın bir sayı) → işlem kartları → bir işlem daha
//    - sahne 372 px: Tamam ve ipucu 360×640'ta ilk ekranda
// =====================================================================================
// tepsideki kart: sayı; çarpımda sıra sıra balık (3. sınıf), bölmede balık sayısı ve ağ sayısı (4. sınıf). İşlem yazısı en sonda özet olur
function bbKart(x,b,c,y){if(y){kart(x,b,"",14,{lw:2.5,line:"#3dbb8a"});yaz(x,c.t,b.x+b.w/2,b.y+10,12,"#5b6b86","800");yaz(x,String(c.v),b.x+b.w/2,b.y+30,22,"#1f7a55","900");return}if(!c.soz){kart(x,b,c.t,c.t.length>6?14:c.t.length>4?16:20,{lw:2.5});return}kart(x,b,"",14,{lw:2.5});const cx=b.x+b.w/2;
  if(c.sira){const st=Math.min(6.6,(b.w-10)/c.kol),rs=Math.min(6,25/c.sira);x.fillStyle="#1f7fcf";for(let i=0;i<c.sira;i++)for(let j=0;j<c.kol;j++){x.beginPath();const px=cx+(j-(c.kol-1)/2)*st,py=b.y+5+rs/2+i*rs,ra=Math.min(2.4,st*.34);x.ellipse(px+ra*.3,py,ra,Math.min(1.9,rs*.34),0,0,PI2);x.fill();x.beginPath();x.moveTo(px-ra*.4,py);x.lineTo(px-ra*1.5,py-1.9);x.lineTo(px-ra*1.5,py+1.9);x.closePath();x.fill()}yaz(x,c.soz,cx,b.y+b.h-8,12,"#22314d","900")}
  else{yaz(x,c.top+" balık",cx,b.y+11,b.w<72?12:13,"#22314d","900");const st=Math.min(9,(b.w-10)/c.ag);for(let i=0;i<c.ag;i++){const px=cx+(i-(c.ag-1)/2)*st,q=st*.42;x.strokeStyle="#1f6f9f";x.fillStyle="#d6ecfa";x.lineWidth=1.1;x.beginPath();x.moveTo(px-q,b.y+19);x.quadraticCurveTo(px-q,b.y+28,px,b.y+28);x.quadraticCurveTo(px+q,b.y+28,px+q,b.y+19);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(px,b.y+19);x.lineTo(px,b.y+28);x.moveTo(px-q,b.y+23);x.lineTo(px+q,b.y+23);x.stroke()}yaz(x,c.ag+" ağa eşit",cx,b.y+37,12,"#1f6f9f","900")}}
const BB_RENK=["turuncu","mavi","sari","yesil","mor"];
const BB={W:380,H:372,
  P(f,i){if(f.n===4){const q=[[-1,-1],[1,-1],[1,1],[-1,1]][i];return{x:190+q[0]*92,y:120+q[1]*56}}return[{x:190,y:40},{x:322,y:96},{x:262,y:194},{x:118,y:194},{x:58,y:96}][i]},
  slot(f,i){const p=this.P(f,i);return{x:p.x-34,y:p.y+6,w:68,h:25}},
  alan(f,i){const p=this.P(f,i);return{x:p.x-40,y:p.y-34,w:80,h:68}},
  tray(f,i){const n=f.n,w=Math.min(76,(366-(n-1)*6)/n),gx=(380-n*w-(n-1)*6)/2;return{x:gx+i*(w+6),y:236,w,h:46}},
  boy(f,S,k){const ci=S.at[k];if(!S.gos||ci==null)return 46;const sir=f.cards.map(c=>c.v).sort((a,b)=>a-b).indexOf(f.cards[ci].v),hed=f.n===4?[34,43,52,60][sir]:[32,39,46,53,60][sir];return 46+(hed-46)*yum((S.t-S.gos.t)/26)},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.at={};S.sel=null;S.gos=null;S.bad=[];S.okT=null;S.kb=[];S.yz={};S.sor=null;S.cz={};
    A.btn("↩ Boşalt",()=>{if(S.locked||(S.gos&&!S.gos.bitti))return;S.at={};S.sel=null;S.sor=null;S.gos=null;S.bad=[]});
    A.btn("Tamam",()=>{if(S.locked||(S.gos&&!S.gos.bitti))return;if(Object.keys(S.at).length<f.n){soyle(S,"Önce bütün kartları balıklara koy.");return}S.sel=null;S.bad=[];S.gos={t:S.t,bitti:false}},"")},
  sik(f,i){const c=f.cards[i],v=c.v,d=c.sira?c.kol:10,k=((c.sira?v:c.top/10)+i)%3,a=v-d||v+2*d;return[[a,v,v+d],[v,v+d,a],[v+d,a,v]][k]},
  sikYer(j){return{x:124+j*81,y:238,w:73,h:42}},
  down(p,S,A){const f=S.f;if(S.locked||(S.gos&&!S.gos.bitti))return;
    // bölme kartı: önce sonucu seçilir, kartın üstüne yazılır; çocuk sonuçları aklında tutmaz
    if(S.sor!=null){const i=S.sor,L=this.sik(f,i);for(let j=0;j<3;j++)if(hit(p,this.sikYer(j))){if(L[j]===f.cards[i].v){S.yz[i]=1;S.sel=i;S.sor=null;ses("goal");S.msg=null}else{S.cz[i+"_"+j]=1;ses("pop");soyle(S,f.cards[i].sira?f.cards[i].sira+" sıra var. Her sırada "+f.cards[i].kol+" balık. Sıra sıra say.":f.cards[i].ag+" ağın her birinde "+L[j]+" balık olsa kaç eder?")}return}
      if(p.y>226&&p.y<292){S.sor=null;ses("pop");return}S.sor=null}
    for(let i=0;i<f.n;i++){if(Object.values(S.at).includes(i))continue;if(hit(p,this.tray(f,i))){if((f.cards[i].ag||f.cards[i].sira)&&!S.yz[i]){S.sor=i;S.sel=null;S.msg=null;ses("pop");return}S.sel=S.sel===i?null:i;ses("pop");return}}
    for(let k=0;k<f.n;k++){if(!hit(p,this.alan(f,k)))continue;S.gos=null;S.bad=[];
      if(S.sel!=null){S.at[k]=S.sel;S.sel=null;ses("pop");return}
      if(S.at[k]!=null){S.sel=S.at[k];delete S.at[k];ses("pop")}else soyle(S,"Önce alttan bir karta dokun.");return}},
  uc(a,b,pay){const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,t=1/Math.sqrt(ux*ux/(40*40)+uy*uy/(33*33));return{x:a.x+ux*(t+pay),y:a.y+uy*(t+pay),ux,uy}},
  ok(x,a,b,col){const s=this.uc(a,b,3),e=this.uc(b,a,4),hl=17,hw=11,bx=e.x-s.ux*hl,by=e.y-s.uy*hl,px=-s.uy,py=s.ux;
    x.save();x.lineCap="round";x.lineJoin="round";const govde=()=>{x.beginPath();x.moveTo(s.x,s.y);x.lineTo(bx,by)},bas=()=>{x.beginPath();x.moveTo(e.x,e.y);x.lineTo(bx+px*hw,by+py*hw);x.lineTo(bx-px*hw,by-py*hw);x.closePath()};
    govde();x.strokeStyle="rgba(10,25,50,.7)";x.lineWidth=9;x.stroke();bas();x.lineWidth=4;x.stroke();govde();x.strokeStyle=col;x.lineWidth=5;x.stroke();bas();x.fillStyle=col;x.fill();x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,kil=kilitli(),a=azHareket()?.3:1;
    // Tamam'dan sonra: balıklar büyür, sonra oklar denetlenir
    if(S.gos&&!S.gos.bitti&&S.t-S.gos.t>34){S.gos.bitti=true;const bad=[];f.edges.forEach(([u,v],ei)=>{if(f.cards[S.at[u]].v<=f.cards[S.at[v]].v)bad.push(ei)});
      if(!bad.length){S.okT=S.t;f.edges.forEach(([u])=>{const p=this.P(f,u);kabarcik(S,p.x,p.y-10,3)});A.done()}
      else{S.bad=bad;soyle(S,"Turuncu okun iki ucuna bak: hangi balığın sayısı daha büyük?");A.fail()}}
    // oklar
    f.edges.forEach(([u,v],ei)=>{const kotu=S.bad.includes(ei);this.ok(x,this.P(f,u),this.P(f,v),kotu?"#ff9f1c":ok?"#5ee0a4":"#ffe27a")});
    // doğruda büyük balık küçüğü yutar: en küçükten başlayarak
    const yen=ok?[...Array(f.n).keys()].sort((p1,p2)=>f.cards[S.at[p1]].v-f.cards[S.at[p2]].v):null;
    // balıklar: kovalayan okun yönüne bakar, kovalanan kaçtığı yöne
    for(let k=0;k<f.n;k++){const p=this.P(f,k),cik=f.edges.find(e=>e[0]===k),gir=f.edges.find(e=>e[1]===k);let dx=0,dy=0;
      if(cik){const q=this.P(f,cik[1]);dx=q.x-p.x;dy=q.y-p.y}else if(gir){const q=this.P(f,gir[0]);dx=p.x-q.x;dy=p.y-q.y}
      const L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,sag=dx>8;let ox=Math.sin(S.t/26+k*1.7)*2*a,oy=Math.sin(S.t/19+k)*2.2*a;
      let kuc=1;if(ok){const sr=yen.indexOf(k),u=(S.t-S.okT)/7-k*.5;ox+=ux*(3+3*Math.sin(u))*a;oy+=uy*(3+3*Math.sin(u))*a;
        if(sr<f.n-1){const yy=f.edges.filter(e=>e[1]===k).map(e=>e[0]).sort((p1,p2)=>f.cards[S.at[p1]].v-f.cards[S.at[p2]].v)[0],w=yum((S.t-S.okT-26-sr*20)/18);if(yy!=null&&w>0){const q=this.P(f,yy);ox+=(q.x-p.x)*w;oy+=(q.y-p.y)*w;kuc=Math.max(0,1-w*w)}}}
      const kotu=S.bad.some(ei=>f.edges[ei][0]===k);if(kotu){const q=this.P(f,f.edges[S.bad.find(ei=>f.edges[ei][0]===k)][1]),l2=Math.hypot(q.x-p.x,q.y-p.y)||1,u=((S.t-S.gos.t)%80)/80,h=u<.25?u/.25:u<.4?1:Math.max(0,1-(u-.4)/.15);ox+=(q.x-p.x)/l2*h*30;oy+=(q.y-p.y)/l2*h*30}
      if(kuc>.05)spr(x,"hr_fish",p.x+ox,p.y-8+oy,this.boy(f,S,k)*kuc,{renk:BB_RENK[(f.kim?f.kim[k]:k)%5],flip:sag,rot:Math.sin(S.t/9+k)*.05*a})}
    // balıkların kartları
    for(let k=0;k<f.n;k++){const b=this.slot(f,k),ci=S.at[k];if(ci!=null){const c=f.cards[ci],t=ok&&c.t!==String(c.v)&&c.t!==bin(c.v)?c.t+" = "+c.v:S.yz[ci]?String(c.v):c.soz||c.t,b2=t.length>9?{x:b.x-14,y:b.y,w:b.w+28,h:b.h}:b;kart(x,b2,t,t.length>9?12:t.length>6?13:t.length>4?15:17,{line:ok?"#3dbb8a":"#7c6cf0",lw:2.2})}
      else kart(x,b,"?",16,{bg:"rgba(255,255,255,.88)",line:"#7c6cf0",dash:[5,4],col:"#7c6cf0"})}
    // alttaki kartlar
    if(S.sor!=null){const i=S.sor,c=f.cards[i],b={x:18,y:234,w:80,h:50};x.fillStyle="rgba(8,40,80,.5)";x.beginPath();x.roundRect(8,228,364,62,14);x.fill();bbKart(x,b,c);yaz(x,"=",111,260,18,"#fff","900");
      this.sik(f,i).forEach((v,j)=>{const q=this.sikYer(j),no=S.cz[i+"_"+j];x.save();if(no)x.globalAlpha=.45;kart(x,q,String(v),20,{lw:2.5,line:"#7c6cf0"});x.restore()})}
    else f.cards.forEach((c,i)=>{if(Object.values(S.at).includes(i))return;const b=this.tray(f,i);bbKart(x,b,c,S.yz[i]);if(S.sel===i)halka(x,b)});
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,soz:sozSec(S,ok,"Her ok büyükten küçüğe gidiyor!",S.sor!=null?(f.cards[S.sor].sira?"Kartta kaç balık var?":"Bir ağa kaç balık düşer?"):S.sel!=null?"Şimdi bir balığa dokun.":Object.keys(S.at).length===f.n?"Hazırsan Tamam'a bas.":"Önce karta, sonra balığa dokun."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0,ow:56})}};
function bbTur(r,kartlar,ekOk,o){const n=kartlar.length,st=ri(r,0,n-1),dir=r()<.5?1:-1,no=[...Array(n).keys()].map(k=>((st+dir*k)%n+n)%n),sirali=[...kartlar.keys()].sort((a,b)=>kartlar[b].v-kartlar[a].v);
  const edges=[];for(let k=0;k<n-1;k++)edges.push([no[k],no[k+1]]);
  for(let e=0;e<ekOk;e++){const q=ri(r,0,n-3),ed=[no[q],no[q+2]];if(!edges.some(z=>z[0]===ed[0]&&z[1]===ed[1]))edges.push(ed)}
  const tepsi=karis(r,[...Array(n).keys()]),cards=tepsi.map(i=>kartlar[i]),sol={};no.forEach((nd,rank)=>sol[nd]=tepsi.indexOf(sirali[rank]));
  return Object.assign({n,cards,edges:karis(r,edges),sol,a:"bbal-"+cards.map(c=>c.t.replace(/\s/g,"")).join("|"),ansTxt:"Bütün oklar büyükten küçüğe gidiyor",celebMs:2600},o)}
const bbSayi=v=>({v,t:bin(v)});
function bbGun(g){return function(r){
  // 1) dört sayı (basamakları belirgin farklı) 2) bir balık daha: öncekilerden birine çok yakın sayı
  const B=g===3?100:1000,bas=karis(r,[1,2,3,4,5,6,7,8,9]).slice(0,4),s4=bas.map(h=>h*B+ri(r,g===3?11:111,B-1));
  let yeni;for(let d=0;d<200;d++){const k=sec(r,s4),fark=(g===3?10:100)*ri(r,1,3)*(r()<.5?1:-1)+ri(r,-4,4);yeni=k+fark;if(yeni>B&&yeni<10*B&&Math.floor(yeni/B)===Math.floor(k/B)&&!s4.includes(yeni))break;yeni=null}
  if(yeni==null)yeni=s4[0]+1;
  // 3) dört işlem kartı 4) bir işlem daha
  const islem=()=>{if(g===3){const u=ri(r,2,5),c=sec(r,[3,4,5,6,7,8,9,10]);return{v:u*c,t:u+" × "+c,soz:u+" sıra "+c,sira:u,kol:c}}const b=ri(r,3,8),q=10*ri(r,2,7);return{v:q,t:(b*q)+" ÷ "+b,soz:(b*q)+", "+b+" ağa",top:b*q,ag:b}};
  const farkli=(n,var_)=>{const L=var_?var_.slice():[];for(let d=0;L.length<n&&d<400;d++){const c=islem();if(!L.some(z=>z.v===c.v||z.t===c.t))L.push(c)}return L};
  let i4,i5,y5;/* sıra, kartlardaki büyük sayılardan okunmasın: toplamın sırası bölümün sırasıyla aynı çıkmaz */
  for(let d=0;d<200;d++){i4=farkli(4);i5=farkli(5,i4);y5=farkli(5);if(g===3)break;const ay=(L,k)=>L.slice().sort((a,b)=>a.v-b.v).every((c,i,A)=>!i||k(A[i-1])<=k(c));if(i5.length===5&&[i4,i5].every(L=>!ay(L,c=>c.top)&&!ay(L,c=>c.ag)&&!ay(L,c=>-c.ag)&&new Set(L.map(c=>c.top)).size===L.length&&new Set(L.map(c=>c.ag)).size>2))break}
  const ad=g===3?"Çarpımları sıralama":"Bölümleri sıralama";
  {i5=[];for(let d=0;d<400&&i5.length<4;d++){const c=islem();if(!i5.some(z=>z.v===c.v)&&!i4.some(z=>z.t===c.t))i5.push(c)}y5=farkli(4)}
  return[bbTur(r,s4.map(bbSayi),1,{t:"Sayı sıralama",q:"Büyük sayılı balık, küçük sayılı balığı yer. Okların yönüne dikkat ederek sayıları balıklara yerleştir.",hint:"Ok, büyük sayıdan küçük sayıya gider."}),
    bbTur(r,s4.concat(yeni).map(bbSayi),1,{t:"Yakın sayılar",q:"Bir balık daha geldi, oklar değişti. Kartları yeniden yerleştir: her ok büyükten küçüğe gitsin.",hint:(g===3?"Yüzlükleri":"Binlikleri")+" aynı olan iki sayıda sonraki basamağa bak."}),
    bbTur(r,i4,1,{t:ad,q:g===3?"Kartlarda sıra sıra küçük balık var. Kartları yerleştir, oklar çok balıktan az balığa gitsin.":"Balıklar ağlara eşit paylaşılacak. Bir ağa düşen sayıya göre yerleştir: oklar büyükten küçüğe gitsin.",hint:"Karta dokun, sonucunu bul. Sonuçları oklara göre sırala."}),
    bbTur(r,i5,1,{t:ad,q:g===3?"Yeni balık bir kart daha getirdi. Beş kartı da oklara uygun yerleştir.":"Dört yeni kart var. Önce sonuçlarını bul, sonra oklara uygun yerleştir.",hint:"Hiç ok gelmeyen balık en büyük sonucu alır."}),
    bbTur(r,y5,1,{t:ad,q:"Kartları öyle koy ki her ok büyük sonuçtan küçük sonuca uzansın.",hint:"Önce kartlardaki işlemleri hesapla, sonra sırala."})]}}
[3,4].forEach(g=>{OYUN["bbal"+g]={sinif:g,uret:bbGun(g),spec:F=>Object.assign({},BB,{bg:denizBg})}});

// =====================================================================================
// 2) SAKLI SAYILAR (mask3, mask4): işlem kartı ve sayı çarkı kalktı.
//    İstiridyelerin hepsi aynı sayıda inci saklar; tepside o kadar göz var. Çocuk bir istiridyedeki inci sayısını
//    (ya da kaç istiridye gerektiğini) kurar; Tamam'da istiridyeler sırayla açılır, inciler tepsiye dizilir.
//    Az ise gözler boş kalır, çok ise inciler taşar (hata sahnede). Onluk sıralar gözle görülür. İşlem yazısı sonda.
//    Turlar bağlı: küçük tepsi → daha dolu istiridyeler → bulunan sayıyla "kaç istiridye gerekir" → en büyük tepsi.
//    4. sınıfta tepside hazır inciler vardır (iki adımlı eşitlik: n × ? + c = T).
// =====================================================================================
// kapalı istiridye (kütüphanede yalnız açığı var): iki yelpaze kabuk
function istKapali(x,cx,by,w,rot){const h=w*.62;x.save();x.translate(cx,by);x.rotate(rot||0);if(window.RCK&&RCK(x,"mr_istiridye",-w/2,-w*.855,w)){x.restore();return}x.lineJoin="round";x.strokeStyle="#6b4a3a";x.lineWidth=1.6;
  x.fillStyle="#8d6a58";x.beginPath();x.moveTo(-w/2,-h*.36);x.quadraticCurveTo(-w*.34,0,0,0);x.quadraticCurveTo(w*.34,0,w/2,-h*.36);x.closePath();x.fill();x.stroke();
  const g=x.createLinearGradient(0,-h,0,-h*.3);g.addColorStop(0,"#d9b7a2");g.addColorStop(1,"#a97f6a");x.fillStyle=g;x.beginPath();x.moveTo(-w/2,-h*.36);x.quadraticCurveTo(-w*.46,-h,0,-h);x.quadraticCurveTo(w*.46,-h,w/2,-h*.36);x.quadraticCurveTo(w*.25,-h*.22,0,-h*.36);x.quadraticCurveTo(-w*.25,-h*.22,-w/2,-h*.36);x.closePath();x.fill();x.stroke();
  x.strokeStyle="rgba(107,74,58,.55)";x.lineWidth=1.2;[-.3,-.1,.1,.3].forEach(u=>{x.beginPath();x.moveTo(u*w*.35,-h*.95);x.quadraticCurveTo(u*w*.9,-h*.65,u*w,-h*.34);x.stroke()});x.restore()}
const MS={W:380,H:364,
  yer(f,s){const iki=f.T>50,p=iki?17.6:27,rp=iki?21:25,b=iki?Math.floor(s/50):0,q=iki?s%50:s,x0=iki?10+b*184:55;return{x:x0+(q%10)*p+p/2,y:32+Math.floor(q/10)*rp+rp/2,r:iki?17.4:22}},
  kutu(f){const iki=f.T>50,rp=iki?21:25,sat=iki?5:Math.ceil(f.T/10);return{x:iki?4:47,y:26,w:iki?372:286,h:sat*rp+12}},
  ist(f,S,i){const N=f.tip==="n"?Math.max(1,S.v):f.n,ar=Math.min(46,340/N);return{x:190-(N-1)*ar/2+i*ar,y:212,s:Math.min(40,ar-4)}},
  dug(f){if(f.tip==="n")return[{d:-1,t:"− istiridye",x:28,y:262,w:156,h:42},{d:1,t:"＋ istiridye",x:196,y:262,w:156,h:42}];
    const L=[{d:-1,t:"− 1"},{d:1,t:"＋ 1"}];if(f.on)L.push({d:10,t:"＋ 10"});const w=f.on?104:140,x0=(380-L.length*w-(L.length-1)*10)/2;return L.map((b,i)=>Object.assign(b,{x:x0+i*(w+10),y:262,w,h:42}))},
  say(f,S){return f.tip==="n"?{N:S.v,k:f.k}:{N:f.n,k:S.v}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.v=0;S.ac=null;S.son=null;S.okT=null;S.kb=[];
    A.btn("↩ Sıfırla",()=>{if(S.locked||(S.ac&&!S.ac.bitti))return;S.v=0;S.ac=null;S.son=null});
    A.btn("Tamam",()=>{if(S.locked||(S.ac&&!S.ac.bitti))return;if(!S.v){soyle(S,f.tip==="n"?"Önce istiridye ekle.":"Önce bir istiridyedeki inci sayısını kur.");return}const q=this.say(f,S);S.son=null;S.ac={t0:S.t,N:q.N,k:q.k,sure:q.N>6?15:q.N>4?19:23,bitti:false}},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.ac&&!S.ac.bitti))return;for(const b of this.dug(f)){if(!hit(p,b))continue;const v=S.v+b.d,ust=f.tip==="n"?9:(f.on?25:12);if(v<0||v>ust){soyle(S,v<0?"En azı bu.":f.tip==="n"?"Rafta en çok "+ust+" istiridye durur.":"Bir istiridyeye en çok "+ust+" inci sığar.");return}S.v=v;S.ac=null;S.son=null;ses("pop");return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,q=this.say(f,S),K=this.kutu(f),a=azHareket()?.3:1,ac=S.ac;
    // açılış bitince karar
    if(ac&&!ac.bitti&&S.t-ac.t0>ac.N*ac.sure+20){ac.bitti=true;const top=f.c+ac.N*ac.k;
      if(top===f.T){S.okT=S.t;for(let i=0;i<5;i++)kabarcik(S,K.x+30+i*(K.w-60)/4,K.y+K.h-6,3);A.done()}
      else{S.son=top<f.T?"az":"cok";soyle(S,top<f.T?(f.tip==="n"?"Boş kalan gözleri kaç istiridye daha doldurur?":"Boş kalan gözleri say: her istiridyeye kaçar inci daha düşer?"):(f.tip==="n"?"Tepsiye sığmayan inciler kaç istiridyeden çıktı?":"Sığmayan incileri say: her istiridyeden kaçar inci azalmalı?"));A.fail()}}
    // tepsi (elle çizim: gözlü tepsi) ve etiketi
    x.save();x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.roundRect(K.x+2,K.y+4,K.w,K.h,12);x.fill();x.fillStyle=ok?"#2f9e74":"#2c5d8f";x.beginPath();x.roundRect(K.x,K.y,K.w,K.h,12);x.fill();x.strokeStyle="#f2e3b0";x.lineWidth=3;x.stroke();x.restore();
    for(let s2=0;s2<f.T;s2++){const g=this.yer(f,s2),bos=S.son==="az"&&ac&&ac.bitti&&s2>=f.c+ac.N*ac.k;x.beginPath();x.arc(g.x,g.y,g.r*.42,0,PI2);x.fillStyle=bos&&Math.floor(S.t/14)%2?"#ffb020":"rgba(8,30,60,.7)";x.fill();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=1.2;x.stroke()}
    hap(x,f.T+" göz",K.x+38,14,13,"#fff7e0","#22314d");
    // hazır inciler (sarı halkalı) ve açılan inciler
    for(let s2=0;s2<f.c;s2++){const g=this.yer(f,s2);spr(x,"e_26aa",g.x,g.y,g.r);x.strokeStyle="#ffd43b";x.lineWidth=1.6;x.beginPath();x.arc(g.x,g.y,g.r*.56,0,PI2);x.stroke()}
    if(f.c)hap(x,f.c+" inci hazır",K.x+K.w-58,14,13,"#ffd43b","#22314d");
    let tasan=0;
    if(ac){const el=S.t-ac.t0;for(let i=0;i<ac.N;i++){const o=this.ist(f,S,i);for(let j=0;j<ac.k;j++){const bas=i*ac.sure+j*(ac.sure*.55/Math.max(1,ac.k)),u=yum((el-bas)/13);if(u<=0)continue;const s2=f.c+i*ac.k+j;let g;
          if(s2<f.T)g=this.yer(f,s2);else{const e=s2-f.T;tasan=Math.max(tasan,e+1);g={x:K.x+14+(e%22)*15.5,y:K.y+K.h+12+Math.floor(e/22)*14,r:13}}
          spr(x,"e_26aa",o.x+(g.x-o.x)*u,o.y-6+(g.y-o.y+6)*u-Math.sin(u*Math.PI)*16,g.r)}}}
    // kum set ve istiridyeler
    [24,W-36].forEach(q=>{x.fillStyle="#7a4a22";x.fillRect(q,236,12,H-236-48);x.fillStyle="#5d3616";x.fillRect(q+8,236,4,H-236-48)});x.fillStyle="#e9d29a";x.beginPath();x.roundRect(14,226,W-28,16,8);x.fill();x.fillStyle="#f6e6bd";x.beginPath();x.roundRect(14,226,W-28,5,3);x.fill();
    const N=f.tip==="n"?S.v:f.n;
    if(!N){x.save();x.setLineDash([5,4]);x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=2;x.beginPath();x.roundRect(160,184,60,42,10);x.stroke();x.globalAlpha=.8;istKapali(x,190,222,38);x.restore();hap(x,f.k+" inci",190,243,12,"#7c5cff","#fff")}
    for(let i=0;i<N;i++){const o=this.ist(f,S,i),sira=ac?clamp((S.t-ac.t0-i*ac.sure)/ac.sure,0,1):0,ac1=ac&&sira>0&&sira<1,zp=ok?-Math.abs(Math.sin((S.t-S.okT)/7+i*.6))*5:Math.sin(S.t/21+i*1.3)*1.4*a;
      if(ac&&sira>0)spr(x,"e_1f9aa",o.x,226-o.s*.44+zp,o.s*(ac1?1.14:1),{rot:ac1?Math.sin(S.t/3)*.08:0});else istKapali(x,o.x,226+zp*.4,o.s,Math.sin(S.t/21+i*1.3)*.04*a);
      const et=f.tip==="n"?String(f.k):(S.v?String(S.v):"?");hap(x,et,o.x,243,12,ac&&sira>=1?"#3dbb8a":"#7c5cff","#fff")}
    // düğmeler ya da özet
    if(ok){const t=f.tip==="n"?S.v+" × "+f.k:f.n+" × "+S.v;hap(x,t+(f.c?" + "+f.c:"")+" = "+f.T,W/2,283,17,"#1f7a55","#fff")}
    else this.dug(f).forEach(b=>kutuCiz(x,b,b.t,16));
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"Tepsi tam doldu!",ac&&!ac.bitti?"İstiridyeler açılıyor…":f.tip==="n"?(S.v?"Yeterse Tamam'a bas.":"Kaç istiridye gerek? Ekle."):(S.v?"Her istiridyede "+S.v+" inci. Tamam mı?":"Bir istiridyede kaç inci var? Kur.")),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function msTur(o){const f=Object.assign({c:0},o);f.cev=f.tip==="n"?(f.T-f.c)/f.k:(f.T-f.c)/f.n;f.a="mask-"+f.tip+f.cev+"-"+f.T+"-"+f.c;
  const carp=f.tip==="n"?f.cev+" × "+f.k:f.n+" × "+f.cev;f.ansTxt=carp+(f.c?" + "+f.c:"")+" = "+f.T+", tepsi tam doldu";f.celebMs=2600;return f}
function msGun(g){return function(r){
  if(g===3){const n1=ri(r,3,4),k1=ri(r,3,5),n2=ri(r,4,6),k2=ri(r,6,9);let n3=ri(r,5,8);if(n3===n2)n3=n3===8?7:n3+1;const n4=ri(r,7,9);let k4=ri(r,6,9);if(k4===k2)k4=k4===9?7:k4+1;const n5=ri(r,3,6);let k5=ri(r,4,8);if(k5===k4)k5++;
    return[msTur({tip:"k",n:n1,T:n1*k1,t:"Verilmeyen çarpan",q:"İstiridyelerin hepsi aynı sayıda inci saklıyor. Hepsi açılınca tepsi tam dolacak. Bir istiridyede kaç inci var?",hint:"Tepsideki gözleri istiridyelere eşit paylaştır."}),
      msTur({tip:"k",n:n2,T:n2*k2,t:"Verilmeyen çarpan",q:"Yeni istiridyeler daha dolu. Hepsi açılınca tepsi tam dolacak. Birinde kaç inci saklı?",hint:"Çarpım tablosunu düşün: istiridye sayısını kaçla çarparsan göz sayısını bulursun?"}),
      msTur({tip:"n",k:k2,T:n3*k2,t:"Kaç grup",q:"Bir istiridyedeki inci sayısı altında yazıyor. Bu tepsiyi tam doldurmak için kaç istiridye gerekir?",hint:"Her istiridye "+k2+" göz doldurur. "+ek(k2,"er")+" sayarak tepsinin sonuna var."}),
      msTur({tip:"k",n:n4,T:n4*k4,t:"Verilmeyen çarpan",q:"Yeni istiridyeler geldi, hepsi birbirinin aynı. Tepsinin tam dolması için her birinde kaç inci olmalı?",hint:"Gözleri istiridye sayısına böl."}),
      msTur({tip:"n",k:k5,T:n5*k5,t:"Kaç grup",q:"Her istiridyede kaç inci olduğu üstünde yazıyor. Tepsiyi doldurmak için kaç istiridye açılmalı?",hint:"Her istiridye "+k5+" göz doldurur."})]}
  const k1=ri(r,7,8),c1=ri(r,8,15),k2=ri(r,6,9),c2=ri(r,6,14);let n3=ri(r,5,6),c3=ri(r,4,12);while(n3*k2+c3>100)c3--;if(c3<2){n3=5;c3=ri(r,4,12);while(n3*k2+c3>100)c3--}let k4=ri(r,6,7);if(c3===k2)c3--;if(k4===k2)k4=13-k4;const c4=ri(r,5,50-6*k4),k5=ri(r,6,9),c5=ri(r,7,13);
  return[msTur({tip:"k",on:1,n:3,c:c1,T:3*k1+c1,t:"İki adımlı eşitlik",q:"Tepside hazır inciler var. İstiridyeler aynı sayıda inciyle tepsiyi tam dolduracak. Birinde kaç inci saklı?",hint:"Hazır incilerin yanında kaç göz boş kalıyor?"}),
    msTur({tip:"k",on:1,n:4,c:c2,T:4*k2+c2,t:"İki adımlı eşitlik",q:"Yeni tepside de hazır inciler duruyor. Kalan gözleri istiridyeler tam dolduracak. Birinde kaç inci saklı?",hint:"Boş göz sayısını bul, sonra istiridye sayısına böl."}),
    msTur({tip:"n",on:1,k:k2,c:c3,T:n3*k2+c3,t:"Kaç grup",q:"Bir istiridyedeki inci sayısı altında yazıyor. Hazır incilerin yanına kaç istiridye açılırsa tepsi tam dolar?",hint:"Hazır incileri çıkar. Kalan gözlerde kaç tane "+k2+" var?"}),
    msTur({tip:"k",on:1,n:6,c:c4,T:6*k4+c4,t:"İki adımlı eşitlik",q:"Son tepside altı istiridye var. Hepsi açılınca tepsinin tam dolması için birinde kaç inci olmalı?",hint:"Tepside kaç göz boş?"}),
    msTur({tip:"k",on:1,n:5,c:c5,T:5*k5+c5,t:"İki adımlı eşitlik",q:"Tepsi tam dolsun: hazır incileri ayır, kalan gözleri istiridyelere eşit paylaştır.",hint:"Önce hazır incileri çıkar, kalan gözleri 5'e böl."})]}}
[3,4].forEach(g=>{OYUN["mask"+g]={sinif:g,uret:msGun(g),spec:F=>Object.assign({},MS,{bg:denizBg})}});
gorev("mask3","İstiridyelerin sakladığı inci sayısını bul");gorev("mask4","İstiridyelerin sakladığı inci sayısını bul");

// =====================================================================================
// 3) SAHİL ÇUBUKLARI (scub3, scub4): oynanış aynı (tek çubuğu taşı, işlem doğru olsun). Yenilikler:
//    - Tamam'da iki tarafın değeri onluk-birlik bloklarıyla kumda görünür: "sol taraf 62 ediyor, sağda 72 yazıyor"
//      (hata sahnede, sayılar gözle görülür); rakam olmayan şekil turuncu çerçevelenir
//    - taşınan çubuğa yeniden dokununca ele gelir (Baştan başla'ya basmadan geri alınır)
//    - turlar zincir: her işlem bir öncekinin sonucuyla başlar; bozulma türü kolaydan zora
//      (sonuçtaki rakam → sayıdaki rakam → rakamdan rakama → işaret). Her bulmacanın tek çözümü vardır.
//    - sahne 340 px (eskiden 400): yanlış anında düğmeler ekranda kalır; kıyıda dalga ve yaramaz yengeç hareketli
// =====================================================================================
const SC_D=[63,6,91,79,102,109,125,7,127,111],SC_INV={};SC_D.forEach((m,d)=>{SC_INV[m]=d});
const scTok=(A,op,B,C)=>{const d=n=>String(n).split("").map(c=>({k:"d",m:SC_D[+c]}));return d(A).concat([{k:"op",m:op==="+"?3:1}],d(B),[{k:"eq"}],d(C))};
function scOku(T){const oi=T.findIndex(t=>t.k==="op"),ei=T.findIndex(t=>t.k==="eq"),bad=[];T.forEach((t,i)=>{if((t.k==="d"&&SC_INV[t.m]===undefined)||(t.k==="op"&&t.m!==1&&t.m!==3))bad.push(i)});
  if(bad.length)return{gec:false,bad};const num=L=>L.reduce((v,t)=>v*10+SC_INV[t.m],0),A=num(T.slice(0,oi)),B=num(T.slice(oi+1,ei)),C=num(T.slice(ei+1)),op=T[oi].m===3?"+":"−",L=op==="+"?A+B:A-B;
  return{gec:true,A,B,C,op,L,ok:L===C,sifir:[0,oi+1,ei+1].some(i=>T[i].m===63&&T[i+1]&&T[i+1].k==="d")}}
const scBit=t=>t.k==="d"?[1,2,4,8,16,32,64]:t.k==="op"?[1,2]:[];
function scHamle(T){const out=[];T.forEach((t,i)=>scBit(t).forEach(p=>{if(!(t.m&p))return;T.forEach((u,j)=>scBit(u).forEach(q=>{if(i===j?(q===p||(t.m&q)):(u.m&q))return;const N=T.map(z=>Object.assign({},z));N[i].m&=~p;N[j].m|=q;out.push({T:N,i,p,j,q})}))}));return out}
const scCozum=T=>scHamle(T).filter(h=>{const o=scOku(h.T);return o.gec&&o.ok}).length;
function scBoz(r,D,tip){const ei=D.findIndex(t=>t.k==="eq"),tur=h=>h.i===h.j?(h.i>ei?"sonuc":"sayi"):(D[h.i].k==="op"||D[h.j].k==="op")?"islem":"aktar";
  const C=karis(r,scHamle(D).filter(h=>{if(tur(h)!==tip)return false;const o=scOku(h.T);return o.gec&&!o.ok&&!o.sifir&&o.L>=0&&o.L<200}));
  for(const h of C.slice(0,8))if(scCozum(h.T)===1)return h.T;return null}
// birlik u × u, onluk u × 10u, yüzlük 10u × 10u: boylar birbiriyle orantılı (Sinan hoca, 30.12)
const scGen=(v,u)=>{const y=Math.floor(v/100),o=Math.floor(v%100/10),b=v%10;return y*(10*u+3)+o*(u+1.3)+(b?u+(o?2:0):0)};
function scBlok(x,v,x0,y0,c,k,u){u=u||6;let X=x0;const B=10*u,yuz=Math.floor(v/100),on=Math.floor(v%100/10),bir=v%10,kutu=(X,Y,w,h,sx,sy)=>{x.fillStyle=c;x.fillRect(X,Y,w,h);x.beginPath();for(let i=0;i<=sx;i++){x.moveTo(X+i*w/sx,Y);x.lineTo(X+i*w/sx,Y+h)}for(let i=0;i<=sy;i++){x.moveTo(X,Y+i*h/sy);x.lineTo(X+w,Y+i*h/sy)}x.stroke()};x.save();x.lineWidth=.9;x.strokeStyle=k;
  for(let i=0;i<yuz;i++){kutu(X,y0,B,B,10,10);X+=B+3}for(let i=0;i<on;i++){kutu(X,y0,u,B,1,10);X+=u+1.3}if(on)X+=2;for(let i=0;i<bir;i++)kutu(X,y0+B-(i+1)*u-(i>4?2:0),u,u,1,1);x.restore()}
const SC={W:380,H:340,
  geo(f){if(f._g)return f._g;const T=f.toks,ws=T.map(t=>t.k==="d"?36:32),gp=T.map((t,i)=>i<T.length-1&&t.k==="d"&&T[i+1].k==="d"?8:15),tot=ws.reduce((a,b)=>a+b,0)+gp.slice(0,-1).reduce((a,b)=>a+b,0),sc=Math.min(1.02,364/tot),gx=(380-tot*sc)/2;let X=gx;const xs=ws.map((w,i)=>{const o=X;X+=(w+gp[i])*sc;return o});return f._g={sc,xs,cy:98,ws}},
  segs(t,X,cy,sc){const L=28*sc,w=36*sc,x0=X+(w-L)/2,x1=x0+L,D=33*sc,yt=cy-D,ym=cy,yb=cy+D;if(t.k==="d")return[[x0,yt,x1,yt],[x1,yt,x1,ym],[x1,ym,x1,yb],[x0,yb,x1,yb],[x0,ym,x0,yb],[x0,yt,x0,ym],[x0,ym,x1,ym]].map((q,i)=>({bit:1<<i,s:q}));
    const c=X+16*sc,h=14*sc;if(t.k==="op")return[{bit:1,s:[c-h,cy,c+h,cy]},{bit:2,s:[c,cy-h,c,cy+h]}];return[{bit:0,s:[c-h,cy-6*sc,c+h,cy-6*sc]},{bit:0,s:[c-h,cy+6*sc,c+h,cy+6*sc]}]},
  cubuk(x,q,mod){const a=q[0],b=q[1],c=q[2],d=q[3];x.save();x.lineCap="round";if(mod==="yuva"||mod==="eski"){x.strokeStyle=mod==="eski"?"#ffb703":"rgba(120,72,30,.6)";x.lineWidth=mod==="eski"?4:3;x.setLineDash([3,5]);x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();x.restore();return}
    x.strokeStyle="rgba(0,0,0,.25)";x.lineWidth=9;x.beginPath();x.moveTo(a+2,b+3);x.lineTo(c+2,d+3);x.stroke();x.strokeStyle=mod==="el"?"#ffd43b":"#6b4423";x.lineWidth=mod==="el"?12:9;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();
    x.strokeStyle=mod==="sabit"?"#8d6e4a":"#d29c64";x.lineWidth=6;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();x.strokeStyle="rgba(255,235,200,.55)";x.lineWidth=1.5;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();x.restore()},
  uzak(p,q){const a=q[0],b=q[1],dx=q[2]-a,dy=q[3]-b,t=clamp(((p.x-a)*dx+(p.y-b)*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(p.x-(a+dx*t),p.y-(b+dy*t))},
  yakin(p,S,dolu,sinir){const f=S.f,G=this.geo(f);let en=null,bd=sinir;S.tok.forEach((t,i)=>{if(t.k==="eq")return;this.segs(t,G.xs[i],G.cy,G.sc).forEach(q=>{const on=!!(t.m&q.bit);if(on!==dolu)return;if(dolu&&t.k==="op"&&q.bit===1&&t.m===3)return;const d=this.uzak(p,q.s);if(d<bd){bd=d;en={i,bit:q.bit}}})});return en},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.tok=f.toks.map(z=>Object.assign({},z));S.el=null;S.aday=null;S.kay=null;S.yer=null;S.sur=null;S.kont=null;S.okT=null;S.kb=[];
    A.btn("↩ Baştan",()=>{if(S.locked)return;S.tok=f.toks.map(z=>Object.assign({},z));S.el=null;S.kay=null;S.yer=null;S.kont=null});
    A.btn("Tamam",()=>{if(S.locked||(S.kont&&!S.kont.bitti))return;if(S.el){soyle(S,"Elindeki çubuğu kesik çizgili bir yere koy.");return}if(!S.yer){soyle(S,"Önce bir çubuğu başka yere taşı.");return}S.kont={t:S.t,o:scOku(S.tok),bitti:false}},"")},
  koy(S,b){S.tok[b.i].m|=b.bit;if(S.kay&&S.kay.i===b.i&&S.kay.bit===b.bit){S.kay=null;S.yer=null}else S.yer=b;S.el=null;S.sur=null;ses("pop")},
  down(p,S,A){if(S.locked||(S.kont&&!S.kont.bitti))return;S.kont=null;
    if(S.el){if(S.sur&&Math.abs(p.x-S.sur.x)<34&&Math.abs(p.y-S.sur.y+26)<30){S.sur={x:p.x,y:p.y,x0:p.x,y0:p.y,tut:1};return}const b=this.yakin(p,S,false,28);if(b)this.koy(S,b);else{S.sur={x:p.x,y:p.y,x0:p.x,y0:p.y};soyle(S,"Çubuğu kesik çizgili bir yere koy.")}return}
    S.aday=this.yakin(p,S,true,22);S.ab={x:p.x,y:p.y,b:S.aday}},
  // parmak basılıyken seçilecek çubuk parlar, kayınca değişir; bırakınca ele gelir
  al(S,b,p){if(S.yer){if(b.i!==S.yer.i||b.bit!==S.yer.bit){soyle(S,"Yalnız bir çubuk taşınır. Taşıdığına dokun, geri al.");return}S.yer=null}else S.kay=b;
    S.tok[b.i].m&=~b.bit;S.el=b;S.sur={x:p.x,y:p.y,x0:p.x,y0:p.y};ses("pop")},
  move(p,S){if(S.aday&&!S.el){if(Math.hypot(p.x-S.ab.x,p.y-S.ab.y)>17){const b=S.ab.b;S.aday=null;this.al(S,b,p);if(S.sur){S.sur.x0=S.ab.x;S.sur.y0=S.ab.y}return}S.aday=this.yakin(p,S,true,22)||S.aday;return}if(S.sur){S.sur.x=Math.max(26,Math.min(354,p.x));S.sur.y=Math.max(40,Math.min(276,p.y))}},
  up(p,S,A){if(S.aday){const b=S.aday;S.aday=null;if(!S.locked&&!S.el)this.al(S,b,p);return}if(S.locked||!S.el||!S.sur)return;const tut=S.sur.tut;S.sur.tut=0;if(!tut&&Math.hypot(p.x-S.sur.x0,p.y-S.sur.y0)<14)return;const b=p.x<0||p.y<0||p.x>A.W||p.y>A.H?null:this.yakin(p,S,false,28);if(b)this.koy(S,b)},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,kil=kilitli(),G=this.geo(f),a=azHareket()?.3:1,K=S.kont;
    // kumsal: üstte kıyı ve köpük (hareketli), altta kum
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#f6e7bd");g.addColorStop(1,"#e2c58a");x.fillStyle=g;x.fillRect(0,0,W,H);
    const dal=Math.sin(S.t/38)*5*a;x.fillStyle="#3a9bd4";x.beginPath();x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,20+dal);for(let px=W;px>=0;px-=38)x.quadraticCurveTo(px-19,30+dal+Math.sin(S.t/23+px)*2*a,px-38,20+dal);x.closePath();x.fill();
    x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=3;x.beginPath();x.moveTo(W,21+dal);for(let px=W;px>=0;px-=38)x.quadraticCurveTo(px-19,31+dal+Math.sin(S.t/23+px)*2*a,px-38,21+dal);x.stroke();
    // yaramaz yengeç: kıyıda yan yan yürür; işlem düzelince sevinir
    let yx=W-54+Math.sin(S.t/46)*26*a,yy=30;const gir=yum((S.t-18)/70);
    if(gir<1&&f.sol){let hx=null,hy=null;f.toks.forEach((t,i)=>{if(t.k==="eq")return;this.segs(t,G.xs[i],G.cy,G.sc).forEach(q=>{if((t.m&q.bit)&&!(f.sol[i].m&q.bit)){hx=(q.s[0]+q.s[2])/2;hy=(q.s[1]+q.s[3])/2}})});if(hx!=null){yx=hx+14+(yx-hx-14)*gir;yy=hy-10+(30-hy+10)*gir}}
    const yz=ok?-Math.abs(Math.sin((S.t-S.okT)/6))*8:0;x.fillStyle="rgba(60,50,30,.2)";x.beginPath();const yengec=()=>{x.fillStyle="rgba(60,50,30,.2)";x.beginPath();x.ellipse(yx,yy+10,13,3,0,0,PI2);x.fill();spr(x,"hr_crab",yx,yy+yz,28,{rot:Math.sin(S.t/(gir<1?4:9))*.06*a})};if(gir>=1)yengec();
    // işlem levhası (kumda düzlenmiş yer)
    x.fillStyle="rgba(255,250,235,.55)";x.beginPath();x.roundRect(4,58,W-8,80,14);x.fill();
    // her sayının altında kendi levhası: iki basamak tek sayı olarak okunur
    for(let i=0;i<S.tok.length;i++){if(S.tok[i].k!=="d"||(i&&S.tok[i-1].k==="d"))continue;let j=i;while(S.tok[j+1]&&S.tok[j+1].k==="d")j++;x.fillStyle="rgba(214,178,110,.42)";x.beginPath();x.roundRect(G.xs[i]-3,62,G.xs[j]+G.ws[j]*G.sc-G.xs[i]+6,72,10);x.fill()}
    if(K&&!K.bitti&&S.t-K.t>26){K.bitti=true;const o=K.o;
      if(o.gec&&o.ok){S.okT=S.t;A.done()}
      else{soyle(S,!o.gec?"Turuncu çerçeveye bak: çubuk nereye giderse bir rakam okunur?":o.L<0?"Soldaki iki sayıya bak: hangisi daha büyük?":"Sol taraf "+o.L+" ediyor. Sağda kaç yazıyor?");A.fail()}}
    // çubuklar
    S.tok.forEach((t,i)=>{const zp=ok?-Math.abs(Math.sin((S.t-S.okT)/6-i*.5))*5:0;x.save();x.translate(0,zp);this.segs(t,G.xs[i],G.cy,G.sc).forEach(q=>{if(t.k==="eq")this.cubuk(x,q.s,"sabit");else if(t.m&q.bit)this.cubuk(x,q.s,(S.aday&&S.aday.i===i&&S.aday.bit===q.bit)||(S.yer&&S.yer.i===i&&S.yer.bit===q.bit)?"el":"");else if(S.el)this.cubuk(x,q.s,S.kay&&S.kay.i===i&&S.kay.bit===q.bit?"eski":"yuva")});x.restore();
      if(K&&K.bitti&&!ok&&K.o.bad&&K.o.bad.includes(i)){x.save();x.strokeStyle="#ff922b";x.lineWidth=3;x.setLineDash([5,4]);x.beginPath();x.roundRect(G.xs[i]-3,G.cy-35*G.sc,G.ws[i]*G.sc+6,70*G.sc,8);x.stroke();x.restore()}});
    if(gir<1)yengec();
    // eldeki çubuk
    if(S.el&&S.sur){const L=13*G.sc;this.cubuk(x,[S.sur.x-L,S.sur.y-26,S.sur.x+L,S.sur.y-26+Math.sin(S.t/7)*2],"el")}
    // karşılaştırma: iki tarafın değeri bloklarla (yalnız Tamam'dan sonra)
    if(!(K&&K.o.gec&&K.o.L>=0)&&!ok){[[6,"sol taraf"],[210,"sağ taraf"]].forEach(q=>{x.save();x.fillStyle="rgba(255,255,255,.28)";x.beginPath();x.roundRect(q[0],150,164,92,12);x.fill();x.setLineDash([5,4]);x.strokeStyle="rgba(150,110,60,.6)";x.lineWidth=1.5;x.stroke();x.restore();yaz(x,q[1],q[0]+10,162,12,"#8a6a3a","800","left");});
      // Tamam'dan önce: yazan sayıların miktarı (toplamı ya da farkı çocuk bulur)
      {const o0=scOku(S.tok),ob=o0.gec?6*Math.min(1,69/scGen(o0.A,6),61/scGen(o0.B,6),150/scGen(o0.C,6)):6,mk=(v,X0,c,k2)=>scBlok(x,v,X0,174+60-10*ob,c,k2,ob);if(S.el||!o0.gec){yaz(x,"?",88,203,20,"#b79a62","900");yaz(x,"?",292,203,20,"#b79a62","900")}
        else{mk(o0.A,10,"#ffc078","#d9480f");yaz(x,o0.op,91,205,18,"#8a6a3a","900");mk(o0.B,100,"#ffe08a","#b97a00");mk(o0.C,217,"#74c0fc","#1c7ed6")}}yaz(x,"=",190,190,20,"#b79a62","900")}
    if(K&&K.o.gec&&K.o.L>=0){const u=yum((S.t-K.t)/22),o=K.o,esit=o.ok;[[6,o.L,"sol taraf"],[210,o.C,"sağ taraf"]].forEach((q,k)=>{x.save();x.globalAlpha=u;x.fillStyle=esit?"rgba(61,187,138,.28)":"rgba(255,255,255,.5)";x.beginPath();x.roundRect(q[0],150,164,92,12);x.fill();x.strokeStyle=esit?"#2f9e74":"#c9a45c";x.lineWidth=2;x.stroke();
        {const ob=6*Math.min(1,150/scGen(o.L,6),150/scGen(o.C,6));scBlok(x,q[1],q[0]+7,176+60-10*ob,k?"#74c0fc":"#ffc078",k?"#1c7ed6":"#d9480f",ob)}x.restore();if(u>.6){yaz(x,q[2],q[0]+10,162,12,"#6b4a1e","800","left");hap(x,String(q[1]),q[0]+138,163,14,esit?"#2f9e74":"#6b4423","#fff")}});
      if(u>.6)yaz(x,esit?"=":"≠",190,190,22,esit?"#2f9e74":"#d9480f","900")}
    if(ok)hap(x,f.solTxt,W/2,258,16,"#1f7a55","#fff");
    kabarcikCiz(x,S);
    // Okti (kumda) ve sözü
    x.fillStyle="rgba(150,110,60,.25)";[[.62,.9,4],[.86,.93,3.5],[.93,.86,2.5]].forEach(q=>{x.beginPath();x.ellipse(q[0]*W,q[1]*H,q[2]*1.6,q[2],0,0,PI2);x.fill()});
    oktiCiz(x,38,H-9,56,{mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0});
    balon(x,78,H-30,sozSec(S,ok,"İşlem doğru!",K&&!K.bitti?"İki tarafı sayıyorum…":S.el?"Şimdi kesik çizgili bir yere dokun.":S.yer?"Çubuk taşındı. Tamam'a bas.":S.aday?"Sarı çubuk eline gelecek.":"Çubuğa dokun: eline gelir."),W-88)}};
function scGun(g){return function(r){const plan=["sonuc","sayi","sonuc","sayi","sonuc"];
  const IP={sonuc:"Önce sol tarafı hesapla. Sonuçtaki hangi rakam tutmuyor?",sayi:"Sonuç doğru olabilir. Soldaki sayılardan birinde bir çubuk yanlış yerde.",aktar:"Çubuk bir rakamdan başka bir rakama gidecek: iki rakam birden değişir.",islem:"İşaret de çubuktan yapılır. Artı ile eksi arasında tek çubuk fark var."};
  const S0=["Yengeç bir çubuğu yerinden oynattı, işlem bozuldu.","Yeni işlem az önceki sonuçla başlıyor.","Yengeç yine uğradı, işlem bozuk.","Son işlem de az önceki sonuçla başlıyor.",""];
  const SB={sonuc:"Bir çubuk yanlış yerde: bul, doğru yerine koy.",sayi:"Bir çubuk yanlış yerde: bul, doğru yerine koy.",aktar:"Çubuk başka bir rakama konmuş. Tek çubuğu taşı, eşitlik doğru olsun.",islem:"İşarete de bak. Tek çubuğu taşı, eşitlik doğru olsun."};
  const T=(A,op,B,i)=>{const C=op==="+"?A+B:A-B,D=scTok(A,op,B,C),bz=scBoz(r,D,plan[i]);if(!bz)return null;const txt=A+" "+op+" "+B+" = "+C;return{toks:bz,sol:D,solTxt:txt,tip:plan[i],C,a:"cubuk-"+bz.map(z=>z.m||0).join("."),t:op==="+"?"Toplama":"Çıkarma",q:(S0[i]+" "+SB[plan[i]]).trim(),hint:IP[plan[i]],ansTxt:"Doğru işlem: "+txt,celebMs:2400}};
  const dene=(i,sec2)=>{for(let d=0;d<80;d++){const q=sec2();if(!q)continue;const f=T(q[0],q[1],q[2],i);if(f)return f}return null};
  for(let dnm=0;dnm<60;dnm++){const F=[];
    F[0]=dene(0,()=>{const A=g===4?ri(r,11,24):ri(r,11,18),B=g===4?ri(r,11,22):ri(r,11,16);if(A%10+B%10>9)return null;return A+B<=89&&(g===4||A%10+B%10<10)?[A,"+",B]:null});if(!F[0])continue;
    F[1]=dene(1,()=>{const A=F[0].C,B=ri(r,11,A-12);if(A%10<B%10)return null;return B>=11&&(g===4||A%10>=B%10)?[A,"−",B]:null});if(!F[1])continue;
    F[2]=dene(2,()=>{const A=F[1].C,B=ri(r,11,(g===4?50:40)-A);if(A%10+B%10>9)return null;return B>=11&&A+B<=99?[A,"+",B]:null});if(!F[2])continue;
    F[3]=dene(3,()=>{const A=F[2].C,B=ri(r,11,A-10);if(A%10<B%10)return null;return B>=11&&A-B>=10?[A,"−",B]:null});if(!F[3])continue;
    F[4]=dene(4,()=>{const A=ri(r,15,50),B=ri(r,12,45);return A+B<=99?[A,"+",B]:null});if(!F[4])continue;
    return F}
  throw new Error("scub üretilemedi")}}
[3,4].forEach(g=>{OYUN["scub"+g]={sinif:g,uret:scGun(g),spec:F=>Object.assign({},SC,{bg:()=>{}})}});
Z.sc={oku:scOku,hamle:scHamle,cozum:scCozum};

// =====================================================================================
// 4) TERSİNE DALIŞ (tdal3, tdal4): konu aynı (işlemleri sondan başa geri alma). Yenilikler:
//    - Tamam'da Okti kurulan sayıyla dalar: her okta sayı görünür, yanındaki şerit sayı kadar uzar ya da kısalır.
//      Sandığın kilidindeki sayıya varamazsa sandık açılmaz ("Okti 84 ile indi, kilitte 82 yazıyor"); tam bölünmeyen
//      ya da çıkmayan işlemde Okti o okta kalır (hata sahnede). Doğruysa sandık açılır.
//    - turlar zincir: her turda kilitteki sayı bir önceki turda bulunan sayıdır (bir dalış daha geriye gidilir);
//      tek işlem → iki işlem → iki işlem (bölmeli) → üç işlem
//    - sahne 372 px: Tamam ve ipucu ilk ekranda (eskiden Tamam 645 px'te)
// =====================================================================================
// hazine sandığı (elle çizim: kütüphanede sandık yok): kubbeli kapak, kilit, altın köşebentler; açıkken içi parlar
function sandik(x,cx,by,w,acik,t){const h=w*.5,L=cx-w/2,top=by-h;x.save();x.fillStyle="rgba(40,30,10,.25)";x.beginPath();x.ellipse(cx,by+2,w*.56,w*.08,0,0,PI2);x.fill();
  if(acik){const gl=x.createRadialGradient(cx,top,2,cx,top,w*.85);gl.addColorStop(0,"rgba(255,236,140,"+(.62+.25*Math.sin(t/10))+")");gl.addColorStop(1,"rgba(255,236,140,0)");x.fillStyle=gl;x.beginPath();x.arc(cx,top,w*.85,0,PI2);x.fill();
    x.fillStyle="#5a2c0c";x.beginPath();x.moveTo(L+2,top+2);x.lineTo(L-1,top-h*.6);x.quadraticCurveTo(cx,top-h*1.0,L+w+1,top-h*.6);x.lineTo(L+w-2,top+2);x.closePath();x.fill();x.strokeStyle="#f2b705";x.lineWidth=w*.06;x.stroke();
    for(let k=0;k<4;k++)spr(x,"hr_coin",L+w*(.2+k*.2),top-1-(k%2)*3,w*.24)}
  const g=x.createLinearGradient(0,top,0,by);g.addColorStop(0,"#b5651d");g.addColorStop(1,"#6b3510");x.fillStyle=g;x.beginPath();x.roundRect(L,top,w,h,w*.06);x.fill();
  if(!acik){x.fillStyle="#94501a";x.beginPath();x.moveTo(L,top+1);x.bezierCurveTo(L,top-h*.8,L+w,top-h*.8,L+w,top+1);x.closePath();x.fill();x.strokeStyle="#f2b705";x.lineWidth=w*.06;x.stroke();x.fillStyle="#f2b705";x.fillRect(L+w*.2,top-h*.53,w*.09,h*.53);x.fillRect(L+w*.71,top-h*.53,w*.09,h*.53)}
  x.fillStyle="#f2b705";x.fillRect(L,top,w,h*.16);x.fillRect(L+w*.2,top,w*.09,h);x.fillRect(L+w*.71,top,w*.09,h);[[L,by,1],[L+w,by,-1]].forEach(k=>{x.beginPath();x.moveTo(k[0],k[1]);x.lineTo(k[0]+k[2]*w*.17,k[1]);x.lineTo(k[0],k[1]-h*.34);x.closePath();x.fill()});
  x.fillStyle="#ffe27a";x.strokeStyle="#8a5a00";x.lineWidth=1;x.beginPath();x.roundRect(cx-w*.1,top+h*.06,w*.2,h*.44,3);x.fill();x.stroke();x.fillStyle="#5a2c0c";x.beginPath();x.arc(cx,top+h*.24,w*.04,0,PI2);x.fill();x.fillRect(cx-w*.015,top+h*.24,w*.03,h*.16);x.restore()}
// kuyruksuz söz kutusu (konuşan Okti ipte; kutu sandığı göstermesin)
function notYaz(x,bx,cy,t,maxW){if(!t)return;x.save();x.font="800 13px Nunito, sans-serif";const L=satirlar(x,t,maxW-22).slice(0,3),bw=Math.min(maxW,Math.max.apply(null,L.map(q=>x.measureText(q).width))+22),bh=L.length*18+10,y0=cy-bh/2;
  x.fillStyle="rgba(0,0,0,.18)";x.beginPath();x.roundRect(bx+1,y0+3,bw,bh,12);x.fill();x.fillStyle="#fff";x.beginPath();x.roundRect(bx,y0,bw,bh,12);x.fill();x.strokeStyle="#d9d2f7";x.lineWidth=1.5;x.stroke();x.restore();L.forEach((q,i)=>yaz(x,q,bx+bw/2,y0+14+i*18,13,"#22314d","800"))}
const TDL={W:380,H:372,RX:40,BX:120,
  Y(f,i){return 34+i*(266/f.ops.length)},
  cark(f){const n=f.dig,w=48,x0=293-n*w/2;return[...Array(n)].map((_,k)=>({k,ust:{x:x0+k*w,y:46,w,h:36},kutu:{x:x0+k*w+3,y:84,w:w-6,h:46},alt:{x:x0+k*w,y:132,w,h:36},dUst:{x:x0+k*w,y:40,w,h:67},dAlt:{x:x0+k*w,y:107,w,h:65}}))}, // dUst/dAlt: dokunma alanı (sütunun üst ve alt yarısı)
  deger(S,i){return S.D[i||0].reduce((v,q)=>v*10+q,0)},
  kutu(f,i){return{x:this.BX-33,y:this.Y(f,i)-14,w:66,h:28}},
  yuru(f,v){const L=[v];let neden=null;for(let j=0;j<f.ops.length&&!neden;j++){const o=f.ops[j],c=L[L.length-1];if(o.k==="+")L.push(c+o.n);else if(o.k==="−"){if(c<o.n)neden={j,tur:"eksi",c};else L.push(c-o.n)}else if(o.k==="×")L.push(c*o.n);else{if(c%o.n)neden={j,tur:"bol",c};else L.push(c/o.n)}}return{L,neden}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.D=f.ops.map(()=>[...Array(f.dig)].map(()=>0));S.h=0;S.d=S.D[0];S.dal=null;S.okT=null;S.kb=[];
    A.btn("↩ Sıfırla",()=>{if(S.locked||(S.dal&&!S.dal.bitti))return;S.D.forEach(L=>L.fill(0));S.h=0;S.d=S.D[0];S.dal=null});
    A.btn("Tamam",()=>{if(S.locked||(S.dal&&!S.dal.bitti))return;const v=this.deger(S);if(!v){soyle(S,S.h?"En üstteki kutuya dokun, başlangıç sayısını kur.":"Önce çarkla Okti'nin başladığı sayıyı kur.");return}S.dal={t0:S.t,v,yol:this.yuru(f,v),bitti:false}},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.dal&&!S.dal.bitti))return;for(let i=0;i<f.ops.length;i++){const b=this.kutu(f,i);if(hit(p,{x:b.x-6,y:b.y-8,w:b.w+12,h:b.h+16})){if(S.h!==i){S.h=i;S.d=S.D[i];ses("pop")}S.dal=null;return}}for(const c of this.cark(f)){const yon=hit(p,c.dUst)?1:hit(p,c.dAlt)?-1:0;if(!yon)continue;S.d[c.k]=(S.d[c.k]+yon+10)%10;S.dal=null;ses("pop");return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,n=f.ops.length,D=S.dal,v=this.deger(S),a=azHareket()?.3:1,RX=this.RX,BX=this.BX,Y=i=>this.Y(f,i);
    // dalışın ilerleyişi
    let konum=0,sonDur=n;if(D){sonDur=D.yol.neden?D.yol.neden.j+.5:n;konum=Math.min(sonDur,(S.t-D.t0)/34);
      if(!D.bitti&&(S.t-D.t0)/34>sonDur+.5){D.bitti=true;const L=D.yol.L,nd=D.yol.neden,son=L[L.length-1];
        if(!nd&&son===f.son){S.okT=S.t;kabarcik(S,RX+6,Y(n)-20,8);A.done()}
        else{soyle(S,nd?(nd.tur==="bol"?"Okti hangi okta durdu? "+nd.c+" sayısını "+ek(f.ops[nd.j].n,"e")+" bölünce artan kalır mı?":"Okti hangi okta durdu? "+nd.c+" mi büyük, "+f.ops[nd.j].n+" mi?"):"Okti "+son+" ile indi. Kilitteki sayıdan önceki okta sayı kaçtı?");A.fail()}}}
    const maks=Math.max(f.maks,D?Math.max.apply(null,D.yol.L):0,1);
    // dalış ipi
    x.strokeStyle="rgba(242,227,176,.9)";x.lineWidth=3;x.beginPath();x.moveTo(RX,22);x.lineTo(RX,Y(n)+6);x.stroke();
    // istasyonlar: sayı balonu + büyüklük şeridi; aralarda işlem hapı
    const serit2=(val,y,col)=>{const w=clamp(val/maks,0,1)*50;x.fillStyle="rgba(255,255,255,.25)";x.beginPath();x.roundRect(158,y-5,50,10,5);x.fill();if(w>0){x.fillStyle=col;x.beginPath();x.roundRect(158,y-5,Math.max(2,w),10,Math.min(5,Math.max(1,w/2)));x.fill()}};
    for(let i=0;i<=n;i++){const y=Y(i),b={x:BX-33,y:y-14,w:66,h:28};
      if(i===0){kart(x,b,v?String(v):"?",17,{line:"#ffd43b",lw:2.5});if(v)serit2(v,y,"#ffd43b");if(S.h===0&&!D&&!ok)halka(x,b)}
      else if(i===n){const b2={x:BX-33,y:y-15,w:84,h:30};kart(x,b2,"",17,{bg:ok?"#e8fff2":"#fff",line:ok?"#3dbb8a":"#22314d",lw:2.5});spr(x,ok?"e_1f513":"e_1f512",BX-18,y,22);yaz(x,String(f.son),BX+22,y+1,17,"#22314d","900");x.fillStyle="rgba(255,255,255,.25)";x.beginPath();x.roundRect(176,y-5,50,10,5);x.fill();x.fillStyle=ok?"#5ee0a4":"#9fd3ff";x.beginPath();x.roundRect(176,y-5,Math.max(2,clamp(f.son/maks,0,1)*50),10,5);x.fill();
        if(D&&D.bitti&&!ok&&!D.yol.neden){const son=D.yol.L[n];kart(x,{x:BX+56,y:y-44,w:60,h:24},String(son),15,{bg:"#fff3e0",line:"#ff922b",col:"#d9480f",lw:2.5});x.fillStyle="#ff922b";x.beginPath();x.roundRect(176,y-17,Math.max(2,clamp(son/maks,0,1)*50),10,5);x.fill()}}
      else{const acik=D&&konum>=i&&D.yol.L[i]!=null;if(acik){kart(x,b,String(D.yol.L[i]),16,{line:"#7c6cf0",lw:2});serit2(D.yol.L[i],y,"#b9a8f5")}else{const nt=this.deger(S,i);kart(x,b,nt?String(nt):"…",16,nt?{bg:"#fff8dc",line:"#c9a45c",dash:[4,4],col:"#7a5a16"}:{bg:"rgba(255,255,255,.55)",line:"rgba(255,255,255,.9)",dash:[4,4],col:"#fff"});if(S.h===i&&!D&&!ok)halka(x,b)}}
      if(i<n){const ym=(y+Y(i+1))/2,gecti=D&&konum>=i+.5,dur=D&&D.bitti&&D.yol.neden&&D.yol.neden.j===i;hap(x,f.ops[i].t,BX,ym,15,dur?"#ff922b":gecti?"#f59f00":"#ffe27a","#22314d");
        x.fillStyle="rgba(242,227,176,.95)";x.beginPath();x.moveTo(RX,ym+9);x.lineTo(RX-7,ym-3);x.lineTo(RX+7,ym-3);x.closePath();x.fill()}}
    // sandık (kumda) ve dalgıç Okti
    kum(x,W,H-54,54);sandik(x,RX+6,H-40,56,ok,S.t);
    const oy=D?Y(0)+(Y(n)-Y(0))*(konum/n):Y(0)+Math.sin(S.t/20)*3*a,sal=D&&D.bitti&&!ok?Math.sin(S.t/4)*3:0;
    try{oktiCanvas(x,RX+sal,Math.min(oy,Y(n)-30)+(ok?-Math.abs(Math.sin((S.t-S.okT)/7))*6:0),40,ok?"wow":"happy",false,["dalis"])}catch(e){}
    // sayı çarkı (ölçü aleti): her basamak ayrı
    yaz(x,S.h?"ara sayı notu":"başlangıç sayısı",293,28,12,"#fff","800");
    const C=this.cark(f);x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.roundRect(C[0].ust.x-6,42,f.dig*48+12,130,14);x.fill();x.fillStyle="#fff";x.beginPath();x.roundRect(C[0].ust.x-8,38,f.dig*48+12,130,14);x.fill();x.strokeStyle="#b9a8f5";x.lineWidth=2;x.stroke();
    C.forEach(c=>{x.fillStyle="#efeaff";x.beginPath();x.roundRect(c.kutu.x-2,c.kutu.y,c.kutu.w,c.kutu.h,8);x.fill();yaz(x,String(S.d[c.k]),c.kutu.x+c.kutu.w/2-2,c.kutu.y+c.kutu.h/2+1,28,"#22314d","900");
      const ux=c.ust.x+c.ust.w/2-2;x.fillStyle="#7c6cf0";x.beginPath();x.moveTo(ux,c.ust.y+7);x.lineTo(ux+13,c.ust.y+29);x.lineTo(ux-13,c.ust.y+29);x.closePath();x.fill();x.beginPath();x.moveTo(ux,c.alt.y+29);x.lineTo(ux+13,c.alt.y+7);x.lineTo(ux-13,c.alt.y+7);x.closePath();x.fill()});
    if(ok){const L=f.geri;L.forEach((t,i)=>hap(x,t,293,196+i*26,14,"#1f7a55","#fff"))}
    kabarcikCiz(x,S);
    notYaz(x,84,H-27,sozSec(S,ok,"Sandık açıldı!",D&&!D.bitti?"Okti dalıyor…":S.h?"Not aldın. Sonra en üstteki kutuya dokun.":v?"Okti "+v+" ile dalsın mı? Tamam'a bas.":"Kilitteki sayıdan geriye düşün."),W-94)}};
function tdZincir(r,g){const hi=g===3?99:600,KS=[2,3,4,5,10];
  const uygula=(v,k)=>{for(let d=0;d<40;d++){if(k==="+"){const m=g===3?5*ri(r,2,8):10*ri(r,2,15);if(v+m<=hi)return{v:v+m,op:{k,n:m}}}
      else if(k==="−"){const m=g===3?5*ri(r,1,6):10*ri(r,2,15);if(v-m>=4)return{v:v-m,op:{k,n:m}}}
      else if(k==="×"){const m=sec(r,KS);if(v>1&&v*m<=hi)return{v:v*m,op:{k,n:m}}}
      else{const m=sec(r,KS);if(v%m===0&&v/m>=2&&m<v)return{v:v/m,op:{k,n:m}}}}return null};
  const PLAN=g===3?[[["+"],["−"]],[["×","+"],["×","−"]],[["−","÷"],["+","÷"],["÷","+"]],[["÷","+"],["×","−"],["−","×"]]]
    :[[["×"],["÷"]],[["×","−"],["÷","+"],["×","+"]],[["÷","−"],["÷","+"],["−","×"]],[["×","−"],["×","+"],["+","×"]]];
  for(let dnm=0;dnm<(g===3?400:20000);dnm++){let v=g===3?5*ri(r,3,12):10*ri(r,2,9);const T=[];let iyi=true;
    for(let i=3;i>=0&&iyi;i--){const kalip=sec(r,PLAN[i]),bas=v,ops=[],yol=[v];for(const k of kalip){const q=uygula(v,k);if(!q){iyi=false;break}v=q.v;ops.push(q.op);yol.push(v)}if(iyi)T[i]={bas,ops,son:v,yol}}
    if(!iyi)continue;const hep=[].concat.apply([],T.map(t=>t.yol));if(new Set(T.map(t=>t.bas)).size<4||T.some(t=>t.bas===t.son)||Math.min.apply(null,hep)<2)continue;
    if(g===4&&(Math.max.apply(null,hep)>200||hep.some(v=>v>9&&v%10)||T.some(t=>t.ops.some((q,j)=>q.k==="×"&&t.yol[j]>90))))continue;return T}
  return null}
function tdTur(g,t,o){const ters={"+":"−","−":"+","×":"÷","÷":"×"},geri=[];let c=t.son;for(let j=t.ops.length-1;j>=0;j--){const q=t.ops[j],p=t.yol[j];geri.push(c+" "+ters[q.k]+" "+q.n+" = "+p);c=p}
  return Object.assign({ops:t.ops.map(q=>({k:q.k,n:q.n,t:q.k+" "+q.n})),bas:t.bas,son:t.son,dig:g===3?2:3,maks:Math.max.apply(null,t.yol),geri,a:"tdal-"+t.bas+"-"+t.ops.map(q=>q.k+q.n).join(""),ansTxt:"Geriye: "+geri.join(", "),celebMs:2600},o)}
function tdGun(g){const TS={"+":"+ yerine −","−":"− yerine +","×":"× yerine ÷","÷":"÷ yerine ×"},tersSoz=t=>[...new Set(t.ops.slice().reverse().map(q=>TS[q.k]))].join(", ");return function(r){const T=tdZincir(r,g),T2=tdZincir(r,g);if(!T||!T2)throw new Error("tdal üretilemedi");
  return[tdTur(g,T[0],{t:"Tek işlem",q:"Okti bir sayıyla daldı, oktaki işlemi yapıp sandığa indi. Hangi sayıyla başladı?",hint:"Oktaki işlemi geri al: "+tersSoz(T[0])+" yap."}),
    tdTur(g,T[1],{t:"İki işlem",q:"Kilitte az önce bulduğun sayı var. Okti bu dalışa hangi sayıyla başladı?",hint:"Önce son işlemi geri al, sonra ilkini: "+tersSoz(T[1])+"."}),
    tdTur(g,T[2],{t:"İki işlem",q:"Bir dalış daha geriye git. Kilitte yine az önce bulduğun sayı var. Başlangıç sayısı kaç?",hint:"Kilitteki sayıdan yukarı çık. Kesik kutuya dokunup ara sayıyı not edebilirsin."}),
    tdTur(g,T[3],{t:"İki işlem",q:"En eski dalışta da iki işlem var. Sondan başa düşün, ilk sayıyı bul.",hint:"İki işlemi sondan başa geri al. Kesik kutuya dokun, ara sayıyı not et."}),
    tdTur(g,T2[2],{t:"İki işlem",q:"Oklardaki işlemleri geriye doğru yap. Okti hangi sayıyla başladı?",hint:"Sondan başla: her işlemin tersini yap."})]}}
[3,4].forEach(g=>{OYUN["tdal"+g]={sinif:g,uret:tdGun(g),spec:F=>Object.assign({},TDL,{bg:denizBg})}});

// =====================================================================================
// 5) KONTEYNER GEMİSİ (kgemi3, kgemi4): konu aynı (üst üste dizili kutuları, görünmeyenlerle birlikte sayma).
//    Sayı çarkı kalktı. Çocuk iskelede yer ayırır (− 1, ＋ 1, ＋ 10); Tamam'da vinç konteynerleri tek tek iskeleye indirir.
//    Az yer ayrıldıysa gemide konteyner kalır, çoksa iskelede boş yer yanıp söner (hata sahnede).
//    "Kutuyu doldur" turunda iskeleden gemiye taşınır: eksikse kesikli kutuda boşluk kalır, fazlaysa iskelede artar.
//    Turlar zincir: küçük yük → vinç üstüne ekledi → aynı yükle kutuyu doldur → büyük gemi.
// =====================================================================================
const KG_R=["#e03131","#1c7ed6","#2f9e44","#f59f00","#ae3ec9","#0c8599","#e8590c"];
const KG={W:380,H:372,TW:42,TH:15.3,CH:21,
  // 31.12 Sinan hoca: ön alt köşeden sola yükselen kenar 20 derece, sağa yükselen daha dik ve kısa; öndeki ve arkadaki dik kenar üst üste gelmez
  CX:21,CY:7.65,RX:12,RY:9.5,
  P(f,r,c,z){const a=c-(f.C-1)/2,b=r-(f.R-1)/2;return{x:190+a*this.CX-b*this.RX-(this.CX-this.RX)/2,y:141+(f.R+f.C-6)*2.5+a*this.CY+b*this.RY-(this.CY+this.RY)/2-z*this.CH+(f.Hm-3)*8+8}},
  kup(x,p,col,al,duz){const cx=this.CX,cy=this.CY,rx=this.RX,ry=this.RY,ch=this.CH;x.save();if(al!=null)x.globalAlpha*=al;
    const Bk=[p.x,p.y],Sg=[p.x+cx,p.y+cy],On=[p.x+cx-rx,p.y+cy+ry],Sl=[p.x-rx,p.y+ry],u=q=>[q[0],q[1]-ch],yuz=(pts,k)=>{x.beginPath();pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fillStyle=col;x.fill();if(k){x.fillStyle="rgba(0,0,0,"+k+")";x.fill()}x.strokeStyle="rgba(0,0,0,.5)";x.lineWidth=1.1;x.stroke()};
    yuz([u(Bk),u(Sg),u(On),u(Sl)],0);x.fillStyle="rgba(255,255,255,.28)";x.fill();yuz([u(Sl),u(On),On,Sl],.08);yuz([u(On),u(Sg),Sg,On],.34);
    x.strokeStyle="rgba(0,0,0,.22)";const cizgi=(P,Q,n)=>{for(let i=1;i<n;i++){const X=P[0]+(Q[0]-P[0])*i/n,Y=P[1]+(Q[1]-P[1])*i/n;x.beginPath();x.moveTo(X,Y-ch+2);x.lineTo(X,Y-2);x.stroke()}};cizgi(Sl,On,5);cizgi(On,Sg,3);x.restore()},
  hucre(f){if(f._h)return f._h;const var_=[],yok=[];for(let r=0;r<f.R;r++)for(let c=0;c<f.C;c++)for(let z=0;z<f.Hm;z++)(z<f.h[r][c]?var_:yok).push({r,c,z,col:KG_R[(r*5+c*3+z*2)%7]});
    var_.sort((a,b)=>b.z-a.z||(b.r+b.c)-(a.r+a.c));yok.sort((a,b)=>a.z-b.z||(a.r+a.c)-(b.r+b.c));return f._h={var:var_,yok}},
  yuva(i){return{x:27+(i%10)*36.2,y:210+Math.floor(i/10)*19}},
  dug(){return[{d:-1,t:"− 1"},{d:1,t:"＋ 1"},{d:10,t:"＋ 10"}].map((b,i)=>Object.assign(b,{x:24+i*114,y:272,w:104,h:40}))},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.v=0;S.an=null;S.okT=null;S.kb=[];
    A.btn("↩ Sıfırla",()=>{if(S.locked||(S.an&&!S.an.bitti))return;S.v=0;S.an=null});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(!S.v){soyle(S,f.mode==="say"?"Önce + düğmeleriyle yer ekle.":"Önce iskeleye konteyner getir.");return}const H=this.hucre(f),N=f.mode==="say"?H.var.length:H.yok.length;S.an={t0:S.t,n:S.v,N,k:Math.min(S.v,N),adim:Math.min(S.v,N)>20?7:Math.min(S.v,N)>10?9:12,bitti:false}},"")},
  down(p,S,A){if(S.locked||(S.an&&!S.an.bitti))return;for(const b of this.dug()){if(!hit(p,b))continue;const v=S.v+b.d;if(v<0||v>40){soyle(S,v<0?"En azı bu.":"Burada en çok 40 yer var.");return}S.v=v;S.an=null;ses("pop");return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,Hc=this.hucre(f),an=S.an,say=f.mode==="say",a=azHareket()?.3:1;
    // gökyüzü, deniz, güverte (elle çizim: zemin)
    x.fillStyle="#bfe8fb";x.fillRect(0,0,W,44);const gd=x.createLinearGradient(0,44,0,200);gd.addColorStop(0,"#3fa7dc");gd.addColorStop(1,"#1f6fa8");x.fillStyle=gd;x.fillRect(0,44,W,H-44);
    x.strokeStyle="rgba(255,255,255,.5)";x.lineWidth=1.5;for(let i=0;i<5;i++){const wx=20+i*84+Math.sin(S.t/30+i)*6*a,wy=60+(i%3)*44;x.beginPath();x.moveTo(wx,wy);x.quadraticCurveTo(wx+9,wy-4,wx+18,wy);x.stroke()}
    const sal=Math.sin(S.t/34)*1.5*a;x.save();x.translate(0,sal);
    const bG=Math.min(f.R,f.C)>3,sG=(Math.max(f.R,f.C)*20+14)/170*(bG?.93:1),oG=this.P(f,(f.R-1)/2,(f.C-1)/2,0),wG=747*sG,mX=oG.x+(this.CX-this.RX)/2,mY=oG.y+(this.CY+this.RY)/2;let resimG=false;x.save();x.beginPath();x.rect(0,0,W,202);x.clip();x.transform(.92,-.176,0,1.03,mX,mY);x.translate(-mX,-mY);resimG=!!(window.RCK&&RCK(x,"mr_yukGemisi",mX-(bG?8:0)-wG*.537,mY-wG*.738*.503,wG,true));x.restore();if(!resimG){const k0=this.P(f,-.4,-2.9,0),k1=this.P(f,f.R+.3,-2.9,0),kb=this.P(f,f.R/2,f.C+2.2,0),k2=this.P(f,f.R+.3,f.C+.6,0),k3=this.P(f,-.4,f.C+.6,0),al=18;
    x.fillStyle="#8c1f28";x.beginPath();x.moveTo(k1.x,k1.y);x.lineTo(k2.x,k2.y);x.lineTo(kb.x,kb.y);x.lineTo(kb.x-3,kb.y+al*.7);x.lineTo(k2.x-2,k2.y+al);x.lineTo(k1.x+4,k1.y+al);x.closePath();x.fill();
    x.fillStyle="#7d8a8f";x.beginPath();[k0,k1,k2,kb,k3].forEach((q,i)=>i?x.lineTo(q.x,q.y):x.moveTo(q.x,q.y));x.closePath();x.fill();x.strokeStyle="#4b5559";x.lineWidth=1.5;x.stroke();
    // kaptan köşkü: geminin arka ucunda, yükten ayrı; tek parça yuvarlak çatılı kule, yuvarlak camlar, kırmızı kuşak, baca
    {const b0=this.P(f,-2.15,(f.C-1)/2+.15,0),kx=b0.x,ky=b0.y+12;x.fillStyle="#495057";x.beginPath();x.roundRect(kx+13,ky-88,11,34,3);x.fill();x.fillStyle="#e8590c";x.fillRect(kx+13,ky-84,11,7);
      x.fillStyle="#fff";x.strokeStyle="#5c6770";x.lineWidth=1.5;x.beginPath();x.roundRect(kx-27,ky-66,54,66,[20,20,4,4]);x.fill();x.stroke();x.fillStyle="#e03131";x.fillRect(kx-26,ky-36,52,6);[-15,0,15].forEach(d=>{x.fillStyle="#1864ab";x.beginPath();x.arc(kx+d,ky-49,5.2,0,PI2);x.fill();x.fillStyle="rgba(255,255,255,.65)";x.beginPath();x.arc(kx+d-1.5,ky-50.5,1.6,0,PI2);x.fill()})}}
    // karar
    if(an&&!an.bitti&&S.t-an.t0>an.k*an.adim+22){an.bitti=true;an.tb=S.t;
      if(an.n===an.N){S.okT=S.t;A.done()}else{soyle(S,say?(an.n<an.N?"Arkadaki sütunlarda kaç konteyner saklı?":"Sütun sütun sayınca gemide kaç konteyner var?"):(an.n<an.N?"Kesikli kutuda kaç boş yer kaldı?":"Kutunun bir katına kaç konteyner sığar? Kutuda kaç kat var?"));A.fail()}}
    const el=an?S.t-an.t0:0,geri=i=>an&&an.bitti&&!ok&&S.okT==null?1-yum((S.t-an.tb-34-(an.k-1-i)*Math.max(36/an.k,4))/Math.max(36/an.k,4)):1,u=i=>an?yum((el-i*an.adim)/an.adim)*geri(i):0,k=an?an.k:0;
    // gemideki konteynerler (arkadan öne) ve taşınanlar
    // kesikli kutu: arkada kalan üç kenar konteynerlerden önce ve silik, görünen dokuz kenar sonra ve belirgin çizilir
    const KEN=on=>{const g=(r,c,z)=>this.P(f,r,c,z),R=f.R,C=f.C,Y=f.Hm,E=on?[[R,0,0,R,C,0],[0,C,0,R,C,0],[0,0,Y,R,0,Y],[0,0,Y,0,C,Y],[R,0,Y,R,C,Y],[0,C,Y,R,C,Y],[R,0,0,R,0,Y],[0,C,0,0,C,Y],[R,C,0,R,C,Y]]:[[0,0,0,R,0,0],[0,0,0,0,C,0],[0,0,0,0,0,Y]];x.save();x.lineCap="round";const yanar=an&&an.bitti&&!ok&&an.n<an.N&&Math.floor(S.t/14)%2;(on?[["rgba(20,40,60,.55)",4.6],[yanar?"#ffb020":"#fff",2.4]]:[["rgba(255,255,255,.6)",1.5]]).forEach(k=>{x.setLineDash(on?[7,4]:[3,4]);x.strokeStyle=k[0];x.lineWidth=k[1];E.forEach(e=>{const p1=g(e[0],e[1],e[2]),p2=g(e[3],e[4],e[5]);x.beginPath();x.moveTo(p1.x,p1.y);x.lineTo(p2.x,p2.y);x.stroke()})});x.restore()};
    if(!say)KEN(0);
    const ciz=[];Hc.var.forEach((q,i)=>{if(say&&i<k&&u(i)>0)return;ciz.push(q)});if(!say)Hc.yok.forEach((q,i)=>{if(i<k&&u(i)>=1)ciz.push(q)});
    ciz.sort((p1,p2)=>(p1.r+p1.c)-(p2.r+p2.c)||p1.z-p2.z).forEach(q=>this.kup(x,this.P(f,q.r,q.c,q.z),q.col));
    if(!say){KEN(1)}
    x.restore();
    // iskele (elle çizim: zemin) ve ayrılan yerler
    x.fillStyle="#8a6a3a";x.beginPath();x.roundRect(8,198,W-16,66,8);x.fill();x.fillStyle="#b08a52";x.beginPath();x.roundRect(8,198,W-16,60,8);x.fill();
    for(let i=0;i<Math.min(S.v,30);i++){const g=this.yuva(i),dolu=say?(an&&i<k&&u(i)>=1):!(an&&i<k&&u(i)>0);
      if(dolu){const q=say?Hc.var[i]:{col:KG_R[i%7]};x.fillStyle=q.col;x.beginPath();x.roundRect(g.x-15,g.y-7,30,15,3);x.fill();x.strokeStyle="rgba(0,0,0,.4)";x.lineWidth=1;x.stroke();for(let j=1;j<5;j++){x.beginPath();x.moveTo(g.x-15+j*6,g.y-6);x.lineTo(g.x-15+j*6,g.y+7);x.stroke()}}
      else{x.save();x.setLineDash([3,3]);x.strokeStyle=say&&an&&an.bitti&&!ok&&an.n>an.N&&Math.floor(S.t/14)%2?"#ffb020":"rgba(255,255,255,.85)";x.lineWidth=1.5;x.beginPath();x.roundRect(g.x-15,g.y-7,30,15,3);x.stroke();x.restore()}}
    if(S.v>30)yaz(x,"+"+(S.v-30),W-26,205,12,"#fff","900");
    // vinç: iskelede direk, üstte kol; halatın kancası taşınan konteyneri tutar
    {let kx=66+Math.sin(S.t/60)*14*a,ky=40;if(an)for(let i=0;i<k;i++){const t=u(i);if(t<=0||t>=1)continue;const q=say?Hc.var[i]:Hc.yok[i],p=this.P(f,q.r,q.c,q.z),g=this.yuva(i),A0=say?{x:p.x,y:p.y}:{x:g.x,y:g.y-10},B0=say?{x:g.x,y:g.y-10}:{x:p.x,y:p.y};kx=A0.x+(B0.x-A0.x)*t;ky=A0.y+(B0.y-A0.y)*t-Math.sin(t*Math.PI)*26-this.CH-4;break}
      x.strokeStyle="#d9930a";x.lineWidth=6;x.beginPath();x.moveTo(17,200);x.lineTo(17,8);x.stroke();x.lineWidth=5;x.beginPath();x.moveTo(6,11);x.lineTo(W-34,11);x.stroke();x.strokeStyle="#8a5a00";x.lineWidth=1.2;for(let q=0;q<9;q++){x.beginPath();x.moveTo(14,24+q*20);x.lineTo(20,34+q*20);x.stroke()}x.lineWidth=2.5;x.beginPath();x.moveTo(17,44);x.lineTo(56,12);x.stroke();
      x.fillStyle="#343a40";x.beginPath();x.roundRect(kx-9,8,18,8,3);x.fill();x.strokeStyle="#343a40";x.lineWidth=1.6;x.beginPath();x.moveTo(kx,16);x.lineTo(kx,ky);x.stroke();x.lineWidth=2.6;x.beginPath();x.arc(kx,ky+4,4.5,-Math.PI/2,Math.PI*.8);x.stroke()}
    // uçan konteynerler
    if(an)for(let i=0;i<k;i++){const t=u(i);if(t<=0||t>=1)continue;const q=say?Hc.var[i]:Hc.yok[i],p=this.P(f,q.r,q.c,q.z),g=this.yuva(i),A0=say?{x:p.x,y:p.y}:{x:g.x,y:g.y-10},B0=say?{x:g.x,y:g.y-10}:{x:p.x,y:p.y};
      this.kup(x,{x:A0.x+(B0.x-A0.x)*t,y:A0.y+(B0.y-A0.y)*t-Math.sin(t*Math.PI)*26},say?q.col:KG_R[i%7],.95)}
    if(ok)hap(x,say?"Gemide "+an.N+" konteyner vardı":"Kutu doldu: "+f.n+" + "+an.N+" = "+(f.n+an.N),W/2,291,15,"#1f7a55","#fff");
    else this.dug().forEach(b=>kutuCiz(x,b,b.t,16));
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,say?"Hepsi iskeleye indi!":"Kutu tam doldu!",an&&!an.bitti?"Vinç taşıyor…":S.v?(say?"İskelede "+S.v+" konteynerlik yer var.":"İskelede "+S.v+" konteyner hazır."):(say?"Kaç konteyner var? + ile yer ekle.":"Kutuya kaç konteyner daha girer?")),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function kgGun(g){return function(r){const top=h=>h.reduce((a,q)=>a+q.reduce((b,v)=>b+v,0),0);
  // yükseklikler: arka sütun öndekinden alçak olmaz (her konteyner bir yere dayanır; arkadakiler saklanır)
  const diz=(R,C,Hm,lo,hi)=>{for(let d=0;d<300;d++){const h=[];for(let rr=0;rr<R;rr++){h.push([]);for(let c=0;c<C;c++){const ust=Math.min(rr?h[rr-1][c]:Hm,c?h[rr][c-1]:Hm);h[rr].push(ri(r,Math.max(0,ust-2),ust))}}const n=top(h);if(n>=lo&&n<=hi&&h[0][0]===Hm)return h}return null};
  const ekle=(h,Hm,k)=>{const y=h.map(q=>q.slice());for(let d=0;d<200&&k>0;d++){const rr=ri(r,0,y.length-1),c=ri(r,0,y[0].length-1),ust=Math.min(rr?y[rr-1][c]:Hm,c?y[rr][c-1]:Hm);if(y[rr][c]<ust){y[rr][c]++;k--}}return y};
  const T=(R,C,Hm,h,mode,o)=>{const n=top(h);return Object.assign({R,C,Hm,h,mode,n,cev:mode==="say"?n:R*C*Hm-n,a:"kgemi-"+mode+"-"+h.map(q=>q.join("")).join("."),celebMs:2600},o)};
  for(let dnm=0;dnm<200;dnm++){const C=g===3?3:4,h1=diz(3,C,3,g===3?7:9,g===3?11:13);if(!h1)continue;const h2=ekle(h1,3,ri(r,4,6)),n2=top(h2);if(n2-top(h1)<3||n2>=3*C*3-3)continue;
    const R4=3,h4=diz(R4,4,3,g===3?18:22,g===3?27:29),h5=diz(3,C,3,12,20);if(!h4||!h5)continue;const f1=T(3,C,3,h1,"say",{}),f2=T(3,C,3,h2,"say",{}),f3=T(3,C,3,h2,"tam",{}),f4=T(R4,4,3,h4,"tam",{}),f5=T(3,C,3,h5,"say",{});
    if(f4.cev<5||f3.cev===f4.cev)continue;
    f1.t="Görünmeyenleri sayma";f1.q="Gemideki bütün konteynerler inecek. Arkada saklı olanları da say. O kadar yer için + düğmelerine dokun.";f1.hint="Arkadaki sütunların altı da doludur. Sütun sütun say.";f1.ansTxt="Gemide "+f1.n+" konteyner vardı";
    f2.t="Görünmeyenleri sayma";f2.q="Vinç aynı geminin üstüne yeni konteynerler koydu. Hepsini say. O kadar yer için + düğmelerine dokun.";f2.hint="Önce alt katı say, sonra ikinci ve üçüncü katı ekle.";f2.ansTxt="Gemide "+f2.n+" konteyner vardı";
    f3.t="Kutuyu tamamlama";f3.q="Aynı yük gemide duruyor. Kesikli kutunun tamamı dolacak. İskeleye kaç konteyner daha getirmelisin?";f3.hint="Kutu tam dolunca kaç konteyner olur? Gemidekileri ondan çıkar.";f3.ansTxt=f3.n+" + "+f3.cev+" = "+(f3.n+f3.cev)+", kutu doldu";
    f4.t="Kutuyu tamamlama";f4.q="Büyük gemi geldi. Kesikli kutunun tamamı dolacak. Kaç konteyner eksik?";f4.hint="Bir katta kaç konteyner var? Kutunun tamamını bul, gemidekileri çıkar.";f4.ansTxt=f4.n+" + "+f4.cev+" = "+(f4.n+f4.cev)+", kutu doldu";
    f5.t="Görünmeyenleri sayma";f5.q="Konteynerleri say, arkadakileri unutma. O kadar yer için + düğmelerine dokun.";f5.hint="Sütun sütun say.";f5.ansTxt="Gemide "+f5.n+" konteyner vardı";
    return[f1,f2,f3,f4,f5]}
  throw new Error("kgemi üretilemedi")}}
[3,4].forEach(g=>{OYUN["kgemi"+g]={sinif:g,uret:kgGun(g),spec:F=>Object.assign({},KG,{bg:()=>{}})}});
gorev("kgemi3","Konteynerleri say, vinçle iskeleye indir");gorev("kgemi4","Konteynerleri say, vinçle iskeleye indir");

// =====================================================================================
// 6) İSKELE DİREKLERİ (iskel3, iskel4): konu aynı (direk ve aralık: düz hatta aralık bir eksik, çemberde eşit).
//    Sayı çarkı ve soruda yazan sayılar kalktı. 3. sınıf: direkler dikili, tabelada "her aralığa k tahta"; çocuk tahta
//    hazırlar, Tamam'da tahtalar aralıklara çakılır. 4. sınıf: cetvelde boy ve aralık yazar; çocuk direk hazırlar,
//    Tamam'da direkler eşit aralıkla dikilir, aralarına iskele döşenir. Az ise iskele yarım kalır, çok ise malzeme artar.
//    Turlar zincir: düz iskele → iskele uzadı → yuvarlak havuz → büyük havuz.
// =====================================================================================
const CX=250; // yuvarlak havuzun merkezi (tabelanın sağında)
const IS={W:380,H:372,X0:34,X1:346,
  dug(){return[{d:-1,t:"− 1"},{d:1,t:"＋ 1"},{d:10,t:"＋ 10"}].map((b,i)=>Object.assign(b,{x:24+i*114,y:270,w:104,h:40}))},
  aralik(f){return f.cember?f.n:f.n-1}, // n: direk sayısı (tam iskelede)
  dP(f,i){if(f.cember){const an=-Math.PI/2+i*PI2/f.n,R=f.R0;return{x:CX+Math.cos(an)*R,y:112+Math.sin(an)*R,an}}return{x:this.X0+i*(f.x1-this.X0)/(f.n-1),y:150}},
  direk(x,p,ust){if(ust){x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.arc(p.x+1,p.y+2,8,0,PI2);x.fill();x.fillStyle="#8a5a2b";x.beginPath();x.arc(p.x,p.y,8,0,PI2);x.fill();x.fillStyle="#c68a4e";x.beginPath();x.arc(p.x,p.y,5,0,PI2);x.fill();return}
    x.fillStyle="#7a4a1c";x.beginPath();x.roundRect(p.x-5,p.y-76,10,96,3);x.fill();x.fillStyle="#a8703a";x.beginPath();x.roundRect(p.x-7,p.y-82,14,10,4);x.fill();x.fillStyle="rgba(255,255,255,.18)";x.fillRect(p.x-3,p.y-70,2.5,86)},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.v=0;S.an=null;S.okT=null;S.kb=[];
    A.btn("↩ Sıfırla",()=>{if(S.locked||(S.an&&!S.an.bitti))return;S.v=0;S.an=null});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(!S.v){soyle(S,"Önce "+f.ne+" hazırla.");return}S.an={t0:S.t,n:S.v,adim:Math.max(S.v,f.cev)>16?5:8,bitti:false}},"")},
  down(p,S,A){if(S.locked||(S.an&&!S.an.bitti))return;for(const b of this.dug()){if(!hit(p,b))continue;const v=S.v+b.d;if(v<0||v>40){soyle(S,v<0?"En azı bu.":"Burada en çok 40 yer var.");return}S.v=v;S.an=null;ses("pop");return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,an=S.an,a=azHareket()?.3:1,tah=f.ne==="tahta",G=this.aralik(f);
    // deniz
    const gd=x.createLinearGradient(0,0,0,H);gd.addColorStop(0,"#63c3ee");gd.addColorStop(1,"#1f6fa8");x.fillStyle=gd;x.fillRect(0,0,W,H);
    x.strokeStyle="rgba(255,255,255,.45)";x.lineWidth=1.5;for(let i=0;i<6;i++){const wx=14+i*66+Math.sin(S.t/22+i)*10*a,wy=(f.cember?56+(i%3)*44:182)+(i%2)*12+Math.sin(S.t/17+i*2)*2*a;if(f.cember&&i>2)continue;x.beginPath();x.moveTo(wx,wy);x.quadraticCurveTo(wx+9,wy-4,wx+18,wy);x.stroke()}
    // kıyıda yüzen balıklar (beklerken de hareket)
    if(!tah&&!f.cember){const tt=(S.t*.5*(a<1?.2:1))%(2*(W-80)),don=tt>W-80;const uf=x.createLinearGradient(0,0,0,46);uf.addColorStop(0,"#bfe6fa");uf.addColorStop(1,"#eaf7fd");x.fillStyle=uf;x.beginPath();x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,44);for(let q=W;q>0;q-=38)x.quadraticCurveTo(q-19,47,q-38,44);x.closePath();x.fill();spr(x,"e_26f5",40+(don?2*(W-80)-tt:tt),29+Math.sin(S.t/16)*1.5*a,36,{flip:don})}else [["turuncu",0],["mavi",1]].forEach(([rk,q])=>{const en=f.cember?96:W-70,tt=(S.t*.45*(a<1?.2:1)+q*140)%(2*en),don=tt>en,fx=(f.cember?30:36)+(don?2*en-tt:tt);spr(x,"hr_fish",fx,(f.cember?96+q*52:192)+Math.sin(S.t/15+q*2)*4*a,24,{renk:rk,flip:!don})});
    if(an&&!an.bitti&&S.t-an.t0>Math.min(an.n,f.cev)*an.adim+24){an.bitti=true;an.tb=S.t;if(an.n===f.cev){S.okT=S.t;A.done()}else{soyle(S,f.ne==="tahta"?(an.n<f.cev?"Kaç aralık var? Her birine kaç tahta gerek?":"Direkleri mi saydın, aralıkları mı? Aralık kaç tane?"):f.cember?"Bir direkten başla, çevreyi dolaş: kaç aralık var?":"Kaç aralık var? İki uçta da direk var mı?");A.fail()}}
    const el=an?S.t-an.t0:0,k=an?Math.min(an.n,f.cev):0,geri=an&&an.bitti&&S.okT==null?1-yum((S.t-an.tb-34)/22):1,u=i=>an?yum((el-i*an.adim)/12)*(geri>=1?1:geri):0,gk=geri<1?0:k;
    const dikili=tah?f.n:Math.round(k?[...Array(k)].filter((_,i)=>u(i)>=1).length:0);
    if(f.cember){ // üstten görünüş: yuvarlak havuz
      x.fillStyle="#2a8fd0";x.beginPath();x.arc(CX,112,f.R0-14,0,PI2);x.fill();x.strokeStyle="#e9f6ff";x.lineWidth=5;x.stroke();
      const yay=(i,j,col,w)=>{const p1=this.dP(f,i),p2=this.dP(f,(i+1)%f.n),o=j*5;x.strokeStyle=col;x.lineWidth=w;x.lineCap="round";x.beginPath();x.arc(CX,112,f.R0+o-((tah?f.per:1)-1)*2.5,p1.an+.07,p1.an+PI2/f.n-.07);x.stroke();x.lineCap="butt"};
      if(tah){for(let q=0;q<k;q++)if(u(q)>=1)yay(Math.floor(q/f.per),q%f.per,"#c68a4e",4)}else for(let i=0;i<dikili;i++)if(i+1<dikili||dikili===f.n)yay(i,0,"#c68a4e",9);
      if(an&&an.bitti&&!ok&&an.n<f.cev&&Math.floor(S.t/14)%2){const b=tah?Math.floor(gk/f.per):Math.max(0,dikili-1);for(let i=b;i<G;i++)yay(i,0,"#ffb020",3)}
      for(let i=0;i<(tah?f.n:dikili);i++)this.direk(x,this.dP(f,i),1);
      if(!tah){const p0=this.dP(f,0),p1=this.dP(f,1);if(!dikili){this.direk(x,p0,1);x.save();x.globalAlpha=.5;this.direk(x,p1,1);x.restore()}const dar=f.R0<66;hap(x,(dar?"havuzun çevresi ":"çevre ")+f.L+" m",dar?92:CX,dar?24:103,13,"#fff7e0","#22314d");hap(x,dar?"her "+f.d+" m'de 1 direk":"her "+f.d+" m",dar?92:CX,dar?50:127,dar?13:12,"#fff7e0","#22314d")}}
    else{ // yandan görünüş: düz iskele
      x.fillStyle="rgba(8,40,80,.25)";x.fillRect(0,170,W,34);
      for(let i=0;i<(tah?f.n:dikili);i++)this.direk(x,this.dP(f,i));
      if(tah){for(let q=0;q<k;q++){if(u(q)<1)continue;const g=Math.floor(q/f.per),j=q%f.per,p1=this.dP(f,g),p2=this.dP(f,g+1),y=65+j*8,k1=(f.per-1-j)*5;x.fillStyle=j%2?"#b97c40":"#d29c64";x.beginPath();x.moveTo(p1.x+k1,y-4);x.lineTo(p2.x+k1,y-4);x.lineTo(p2.x+k1-5,y+4);x.lineTo(p1.x+k1-5,y+4);x.closePath();x.fill();x.strokeStyle="#7a4a1c";x.lineWidth=1;x.stroke()}}
      else for(let i=0;i+1<dikili;i++){const p1=this.dP(f,i),p2=this.dP(f,i+1);x.fillStyle="#c68a4e";x.beginPath();x.roundRect(p1.x,62,p2.x-p1.x,12,2);x.fill();x.strokeStyle="#7a4a1c";x.lineWidth=1;x.stroke()}
      if(an&&an.bitti&&!ok&&an.n<f.cev&&Math.floor(S.t/14)%2){const b=tah?Math.floor(gk/f.per):Math.max(0,dikili-1),p1=this.dP(f,b),p2=this.dP(f,f.n-1);x.save();x.setLineDash([6,5]);x.strokeStyle="#ffb020";x.lineWidth=3;x.strokeRect(p1.x,58,p2.x-p1.x,34);x.restore()}
      if(!tah){ // cetvel: boy ve aralık
        x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.moveTo(this.X0,186);x.lineTo(f.x1,186);x.stroke();[0,1,f.n-1].forEach(i=>{const p=this.dP(f,i);x.beginPath();x.moveTo(p.x,180);x.lineTo(p.x,192);x.stroke()});
        yaz(x,"0",this.X0,200,12,"#fff","900");yaz(x,f.d+" m",this.dP(f,1).x,200,12,"#fff","900");yaz(x,f.L+" m",f.x1-2,200,12,"#fff","900");if(f.n>3)yaz(x,"…",(this.dP(f,1).x+f.x1)/2,197,14,"#fff","900");
        if(!dikili){x.save();x.globalAlpha=.45;this.direk(x,this.dP(f,0));this.direk(x,this.dP(f,1));x.restore()}}}
    if(tah){ // tabela: her aralığa kaç tahta
      const tx=f.cember?12:118,ty=f.cember?8:14;x.fillStyle="#fffdf2";x.beginPath();x.roundRect(tx,ty,144,30,8);x.fill();x.strokeStyle="#c9b98a";x.lineWidth=1.5;x.stroke();for(let j=0;j<f.per;j++){x.fillStyle="#c68a4e";x.fillRect(tx+8,ty+6+j*(18/f.per),26,Math.max(3,14/f.per))}yaz(x,"her aralığa "+f.per,tx+90,ty+16,12,"#22314d","900")}
    // hazırlanan malzeme (kıyıdaki yığın) ve uçanlar
    x.fillStyle="#b08a52";x.beginPath();x.roundRect(8,214,W-16,48,8);x.fill();
    for(let i=0;i<Math.min(S.v,30);i++){const gx=24+(i%15)*23.5,gy=228+Math.floor(i/15)*20+Math.sin(S.t/14+i)*1.2*a,t=i<k?u(i):0;if(t>=1)continue;let px=gx,py=gy;if(an&&an.bitti&&!ok&&i>=k){const y2=1-geri<.02?1:geri;px=gx+(W-60+((i*7)%5)*4-gx)*y2;py=gy+(238+((i*5)%4)*3-gy)*y2}
      if(t>0){let hx,hy;if(tah){const g=Math.floor(i/f.per),p1=this.dP(f,g),p2=this.dP(f,(g+1)%f.n);hx=(p1.x+p2.x)/2;hy=f.cember?(p1.y+p2.y)/2:110}else{const p=this.dP(f,i);hx=p.x;hy=f.cember?p.y:120}px=gx+(hx-gx)*t;py=gy+(hy-gy)*t-Math.sin(t*Math.PI)*20}
      if(tah){x.fillStyle="#c68a4e";x.beginPath();x.roundRect(px-10,py-3,20,7,2);x.fill();x.strokeStyle="#7a4a1c";x.lineWidth=1;x.stroke()}else{x.fillStyle="#7a4a1c";x.beginPath();x.roundRect(px-4,py-8,8,17,2);x.fill();x.fillStyle="#a8703a";x.fillRect(px-5,py-9,10,4)}}
    if(S.v>30)yaz(x,"+"+(S.v-30),W-24,222,12,"#fff","900");
    if(ok){hap(x,f.ozet,W/2,289,15,"#1f7a55","#fff");const t=clamp((S.t-S.okT)/90,0,1);try{if(f.cember){const an2=-Math.PI/2+t*PI2;oktiCanvas(x,CX+Math.cos(an2)*f.R0,112+Math.sin(an2)*f.R0-8,30,"wow",false,[])}else oktiCanvas(x,this.X0+t*(f.x1-this.X0),46,30,"wow",false,[])}catch(e){}}
    else this.dug().forEach(b=>kutuCiz(x,b,b.t,16));
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"İskele tamam, yürüyorum!",an&&!an.bitti?"Çakılıyor…":S.v?S.v+" "+f.ne+" hazır. Yeter mi?":"Kaç "+f.ne+" gerekir? Hazırla."),mood:ok?"wow":"happy",hop:0})}};
function isGun(g){return function(r){const T=(o,q,t,hint)=>{const f=Object.assign({},o);f.R0=f.R0||62;f.x1=f.x1||346;f.cev=f.ne==="tahta"?(f.cember?f.n:f.n-1)*f.per:f.n;f.ozet=f.ne==="tahta"?(f.cember?f.n:f.n-1)+" aralık × "+f.per+" = "+f.cev+" tahta":f.cember?f.L+" ÷ "+f.d+" = "+f.n+" direk":f.L+" ÷ "+f.d+" = "+(f.n-1)+" aralık, "+f.n+" direk";
    return Object.assign(f,{a:"iskel-"+f.ne+(f.cember?"c":"d")+f.n+"-"+(f.per||f.d),t,q,hint,ansTxt:f.ozet,celebMs:3000})};
  if(g===3){const n1=ri(r,5,6),n2=n1+ri(r,2,3),n3=ri(r,6,8),n4=ri(r,9,10);
    return[T({ne:"tahta",n:n1,per:2,x1:34+312*(n1-1)/(n2-1)},"Direkler dikildi. Tabelaya bak: her aralığa aynı sayıda tahta çakılacak. Kaç tahta hazırlamalısın?","Direk ve aralık","Önce aralıkları say: aralık sayısı direk sayısından bir eksiktir."),
      T({ne:"tahta",n:n2,per:3},"İskele uzadı, tabela da değişti. Bütün aralıklar için kaç tahta gerekir?","Direk ve aralık","Kaç aralık var? Tabela her birine kaç tahta istiyor?"),
      T({ne:"tahta",n:n3,per:2,cember:1,R0:54},"Şimdi yuvarlak havuzun çevresi tahtayla kapanacak. Kaç tahta hazırlamalısın?","Çemberde aralık","Çemberde uç yok: aralık sayısı direk sayısına eşit."),
      T({ne:"tahta",n:n4,per:3,cember:1,R0:80},"Büyük havuzda daha çok direk var. Tabelaya bak, tahtaları hazırla.","Çemberde aralık","Bir direkten başla, çevreyi dolaş. Kaç aralık geçtin?"),
      T({ne:"tahta",n:7,per:3},"Aralıkları say, tabeladaki kadar tahta çak. Kaç tahta gerekir?","Direk ve aralık","Aralık sayısı direkten bir eksik.")]}
  const d1=sec(r,[4,5]),a1=ri(r,5,6),a2=a1+ri(r,3,4),d3=sec(r,[3,4]),n3=10,d4=sec(r,[6,8]),n4=ri(r,7,9);
  return[T({ne:"direk",n:a1+1,d:d1,L:a1*d1,x1:34+312*a1/a2},"İskelenin iki ucuna da direk dikilecek. Direklerin arası "+d1+" metre olacak. Kaç direk hazırlamalısın?","Metreyle direk","Önce aralık sayısını bul. İki uçta da direk var."),
    T({ne:"direk",n:a2+1,d:d1,L:a2*d1},"İskele uzatıldı, aralık aynı kaldı. Baştan sona kaç direk gerekir?","Metreyle direk","İki uçta da direk var. Direk mi çok, aralık mı?"),
    T({ne:"direk",n:n3,d:d3,L:n3*d3,cember:1,R0:54},"Yuvarlak havuzun çevresine eşit aralıkla direk dikilecek. Kaç direk gerekir?","Çemberde direk","Çemberde uç yok: direk sayısı aralık sayısına eşit."),
    T({ne:"direk",n:n4,d:d4,L:n4*d4,cember:1,R0:80},"Bu havuz daha büyük, direkler daha seyrek. Çevresi için kaç direk hazırlamalısın?","Çemberde direk","Çevrede kaç aralık var? Çemberde uç var mı?"),
    T({ne:"direk",n:9,d:5,L:40},"Cetvele bak: iki uç ve her aralık için direk hazırla.","Metreyle direk","Boyu aralığa böl, bir ekle.")]}}
[3,4].forEach(g=>{OYUN["iskel"+g]={sinif:g,uret:isGun(g),spec:F=>Object.assign({},IS,{bg:()=>{}})}});

// =====================================================================================
// 7) FENER IŞIK KODU (fkod3, fkod4): konu aynı (ışık işaretleri = basamak değeri). Yenilikler:
//    - çarkın her sütununun başında o basamağın işareti durur (ayrı açıklama tablosu yok); sahne 340 px, düğmeler ekranda
//    - Tamam'da kayıt şeridi basamaklara göre dizilir, altına çocuğun sayısı aynı işaretlerle yazılır; tutmayan basamak
//      turuncu yanıp söner (hata sahnede). Doğruysa fenerin ışığı yeşile döner.
//    - turlar zincir ve zorlaşır: sıralı mesaj → fener mesaja devam etti (karışık) → on tane aynı işaret (onluk bozma) → karışık ve bozmalı
// =====================================================================================
const FK_T={th:["#ff6b6b",1000],h:["#ffd43b",100],t:["#ffa94d",10],o:["#ffe066",1]};
function fkSim(x,k,cx,cy,s,al){s*={th:1.2,h:1.15,t:1.05,o:1.28}[k];x.save();if(al!=null)x.globalAlpha*=al;x.fillStyle=FK_T[k][0];x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=1;x.beginPath();
  if(k==="th"){x.moveTo(cx,cy-s*.55);x.lineTo(cx+s*.5,cy);x.lineTo(cx,cy+s*.55);x.lineTo(cx-s*.5,cy);x.closePath()}
  else if(k==="h"){for(let i=0;i<10;i++){const an=-Math.PI/2+i*Math.PI/5,rr=i%2?s*.24:s*.56;x.lineTo(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr)}x.closePath()}
  else if(k==="t")x.roundRect(cx-s*.55,cy-s*.2,s*1.1,s*.4,s*.2);else x.arc(cx,cy,s*.28,0,PI2);
  x.fill();x.stroke();x.restore()}
const FK={W:380,H:340,
  K(f){return f.dig===4?["th","h","t","o"]:["h","t","o"]},
  cark(f){const n=f.dig,w=50,x0=262-n*w/2;return[...Array(n)].map((_,k)=>({k,x:x0+k*w,w,dUst:{x:x0+k*w,y:34,w,h:52},dAlt:{x:x0+k*w,y:86,w,h:52}}))},
  deger(S){return S.d.reduce((v,q)=>v*10+q,0)},
  hane(f,v){const s2=String(v).padStart(f.dig,"0").slice(-f.dig);return s2.split("").map(Number)},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.d=[...Array(f.dig)].map(()=>0);S.oy={t0:S.t+20};S.kont=null;S.okT=null;S.kb=[];
    A.btn("▶ Tekrar izle",()=>{if(S.locked)return;S.oy={t0:S.t};S.kont=null});
    A.btn("Tamam",()=>{if(S.locked||(S.kont&&!S.kont.bitti))return;const v=this.deger(S);if(!v){soyle(S,"Önce çarkla sayıyı kur.");return}S.kont={t:S.t,v,bitti:false}},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.kont&&!S.kont.bitti))return;for(const c of this.cark(f)){const yon=hit(p,c.dUst)?1:hit(p,c.dAlt)?-1:0;if(!yon)continue;S.d[c.k]=(S.d[c.k]+yon+10)%10;S.kont=null;ses("pop");return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,K=this.K(f),kt=S.kont,AD=13,eski=f.eski||0;
    // gece, deniz
    const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#16264f");g.addColorStop(.55,"#243b74");g.addColorStop(1,"#1b3a66");x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle="rgba(255,255,255,.7)";for(let i=0;i<14;i++){x.beginPath();x.arc((i*97+31)%W,(i*53+7)%120,1,0,PI2);x.fill()}
    // oynatma: hangi işaret yanıyor
    const el=S.t-S.oy.t0,ix=Math.floor(el/AD),yanan=el>=0&&ix<f.seq.length-eski&&el%AD<9?f.seq[eski+ix]:null,gor=el<0?eski:Math.min(f.seq.length,eski+ix+1);
    // deniz ve mesajı bekleyen gemi: doğruda ışığıyla yanıt verir
    x.fillStyle="#17305c";x.fillRect(0,126,W,H);{const gx=126+Math.sin(S.t/50)*3,gy=130+Math.sin(S.t/22)*1.2;x.fillStyle="#c92a2a";x.beginPath();x.moveTo(gx-21,gy-8);x.lineTo(gx+22,gy-8);x.lineTo(gx+14,gy+5);x.lineTo(gx-15,gy+5);x.closePath();x.fill();x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=1;x.stroke();x.fillStyle="#f8f9fa";x.fillRect(gx-10,gy-19,19,11);x.fillStyle="#1864ab";x.fillRect(gx-7,gy-16,5,4);x.fillRect(gx+1,gy-16,5,4);x.fillStyle="#adb5bd";x.fillRect(gx+11,gy-26,2,18);
      const yn=ok&&Math.floor((S.t-S.okT)/10)%2===0;if(yn){x.fillStyle="rgba(105,219,124,.4)";x.beginPath();x.arc(gx+12,gy-28,12,0,PI2);x.fill()}x.fillStyle=yn?"#69db7c":"#ffe066";x.beginPath();x.arc(gx+12,gy-28,yn?4.5:2.5,0,PI2);x.fill();x.strokeStyle="rgba(255,255,255,.35)";x.beginPath();x.moveTo(gx-24,gy+8);x.quadraticCurveTo(gx,gy+4,gx+24,gy+8);x.stroke()}
    // fener (elle çizim: yapı)
    const fx=56,rF=!!(window.RCK&&RCK(x,"mr_denizFeneri",fx-34,18,68));if(!rF){x.fillStyle="#3a4252";x.beginPath();x.ellipse(fx,152,46,12,0,Math.PI,0);x.fill()}
    if(!rF)for(let i=0;i<5;i++){x.fillStyle=i%2?"#e03131":"#f8f9fa";x.beginPath();x.moveTo(fx-17+i*1.2,150-i*18);x.lineTo(fx+17-i*1.2,150-i*18);x.lineTo(fx+17-(i+1)*1.2,150-(i+1)*18);x.lineTo(fx-17+(i+1)*1.2,150-(i+1)*18);x.closePath();x.fill()}
    const lc=ok?"#69db7c":yanan?FK_T[yanan][0]:"#fff3bf";if(yanan||ok){x.save();x.globalAlpha=.5;x.fillStyle=lc;x.beginPath();x.moveTo(fx,46);x.lineTo(150,12);x.lineTo(150,84);x.closePath();x.fill();x.restore();x.fillStyle=lc;x.globalAlpha=.35;x.beginPath();x.arc(fx,46,24,0,PI2);x.fill();x.globalAlpha=1}
    if(rF){if(yanan||ok){x.save();x.globalAlpha*=.8;x.fillStyle=lc;x.fillRect(fx-9,39,18,12);x.restore()}}else{x.fillStyle="#495057";x.fillRect(fx-13,56,26,5);x.fillStyle=yanan||ok?lc:"#8a7f4a";x.beginPath();x.roundRect(fx-9,36,18,20,3);x.fill();x.fillStyle="#e8590c";x.beginPath();x.moveTo(fx-12,36);x.lineTo(fx,24);x.lineTo(fx+12,36);x.closePath();x.fill()}
    if(yanan)fkSim(x,yanan,fx+66,46,24);
    // çark: sütun başında işaret ve değeri
    const C=this.cark(f);x.fillStyle="#fff";x.beginPath();x.roundRect(C[0].x-6,6,f.dig*50+12,136,14);x.fill();x.strokeStyle="#b9a8f5";x.lineWidth=2;x.stroke();
    C.forEach((c,i)=>{const cx=c.x+c.w/2,tut=kt&&kt.bitti&&!ok&&this.hane(f,kt.v)[i]!==this.hane(f,f.cev)[i];fkSim(x,K[i],cx-(K[i]==="th"?16:12),20,K[i]==="th"?11:14);yaz(x,String(FK_T[K[i]][1]),cx+(K[i]==="th"?8:9),21,12,"#22314d","900");
      x.fillStyle=tut&&Math.floor(S.t/14)%2?"#ffd8a8":"#efeaff";x.beginPath();x.roundRect(c.x+4,66,c.w-8,40,8);x.fill();yaz(x,String(S.d[i]),cx,87,26,"#22314d","900");
      x.fillStyle="#7c6cf0";x.beginPath();x.moveTo(cx,38);x.lineTo(cx+12,60);x.lineTo(cx-12,60);x.closePath();x.fill();x.beginPath();x.moveTo(cx,134);x.lineTo(cx+12,112);x.lineTo(cx-12,112);x.closePath();x.fill()});
    // kayıt şeridi: gelen işaretler (Tamam'dan sonra basamaklara göre dizili) ve çocuğun sayısı
    if(kt&&!kt.bitti&&S.t-kt.t>30){kt.bitti=true;if(kt.v===f.cev){S.okT=S.t;A.done()}else{soyle(S,"Turuncu yanan basamağın işaretinden kayıtta kaç tane var?");A.fail()}}
    const satir=(L,y,ad,col)=>{x.fillStyle=col;x.beginPath();x.roundRect(10,y,W-20,57,10);x.fill();yaz(x,ad,16,y+9,12,"#495057","800","left");const per=L.length>24?18:12,ar=per===18?19:28.5;L.forEach((k,i)=>{const px=26+(i%per)*ar,py=y+(L.length>12?27:36)+Math.floor(i/per)*19;fkSim(x,k,px,py,per===18?13:L.length>12?15.5:19)})};
    const diz=v=>{const L=[];this.hane(f,v).forEach((n,i)=>{for(let j=0;j<n;j++)L.push(K[i])});return L};
    const kayit=kt?(()=>{const say={};f.seq.forEach(k=>say[k]=(say[k]||0)+1);const L=[];K.forEach(k=>{for(let j=0;j<(say[k]||0);j++)L.push(k)});return L})():f.seq.slice(0,gor);
    satir(kayit,144,kt?"kayıt, basamaklara göre":"kayıt",ok?"#d3f9d8":"#e9ecef");
    if(kt)satir(diz(kt.v),204,"senin sayın: "+kt.v,ok?"#d3f9d8":"#fff4e6");
    if(ok)hap(x,f.ozet,W/2,273,13,"#1f7a55","#fff");
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"Mesaj doğru okundu!",el<f.seq.length*AD?"Fener işaret veriyor, izle.":this.deger(S)?"Hazırsan Tamam'a bas.":"İşaretleri türüne göre say, çarkı kur."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function fkGun(g){return function(r){const K=g===4?["th","h","t","o"]:["h","t","o"],dig=K.length;
  const deger=L=>L.reduce((v,k)=>v+FK_T[k][1],0),ad={th:"kırmızı baklava",h:"yıldız",t:"çubuk",o:"nokta"};
  const T=(seq,eski,q,t,hint)=>{const cev=deger(seq),say={};seq.forEach(k=>say[k]=(say[k]||0)+1);return{seq,eski,dig,cev,ozet:K.filter(k=>say[k]).map(k=>say[k]+" × "+FK_T[k][1]).join(" + ")+" = "+cev,a:"fkod-"+seq.join(""),t,q,hint,ansTxt:K.filter(k=>say[k]).map(k=>say[k]+" "+ad[k]).join(", ")+" → "+cev,celebMs:2400}};
  const n=()=>g===4?1+(r()<.4?1:0):ri(r,1,3),s1=[];K.forEach(k=>{const c=n();for(let j=0;j<c;j++)s1.push(k)});
  const ek2=(g===4?L=>L.slice(0,2):L=>L)(karis(r,[].concat.apply([],K.map(k=>{const c=g===4?1:ri(r,1,2);return[...Array(c)].map(()=>k)}))));const s2=s1.concat(ek2);
  const boz=k=>{const L=[];K.forEach(q=>{const c=q===k?ri(r,11,13):q===K[0]?ri(r,1,2):ri(r,0,2);for(let j=0;j<c;j++)L.push(q)});return L};
  const s3=s2.concat([...Array((g===4?10:ri(r,11,13))-s2.filter(k=>k==="o").length)].map(()=>"o")),duz=[].concat.apply([],K.map((k,i)=>[...Array(Number(String(deger(s3)).padStart(dig,"0")[i]))].map(()=>k))),ekk=g===4?"h":"t",s4=duz.concat([...Array((g===4?10:ri(r,11,13))-duz.filter(k=>k===ekk).length)].map(()=>ekk)),s5=karis(r,boz("t"));
  return[T(s1,0,"Fener gemilere bir sayı gönderiyor. Işıkları izle, işaretleri say ve çarka sayıyı yaz.","Basamak değeri","Her işaretin değeri çarkın üstünde yazıyor. Türüne göre say."),
    T(s2,s1.length,"Fener mesaja devam etti, yeni ışıklar karışık geldi. Şimdi fener hangi sayıyı gönderdi?","Karışık işaretler",g===4?"Önce baklavaları, sonra yıldızları, çubukları, en son noktaları say.":"Önce yıldızları, sonra çubukları, sonra noktaları say."),
    T(s3,s2.length,"Fener bu kez mesaja hep nokta ekledi. On nokta bir çubuk eder. Sayı kaç oldu?","Onluk bozma","On tane 1, bir tane 10 eder: onlar basamağına ekle."),
    T(s4,duz.length,"Fener aynı sayıyı az ışıkla yazdı, sonra "+(g===4?"yıldızlar ekledi. On yıldız bir baklava":"çubuklar ekledi. On çubuk bir yıldız")+" eder. Sayı kaç oldu?","Onluk bozma",g===4?"On yıldız bin eder: binler basamağına bir ekle.":"On çubuk yüz eder: yüzler basamağına bir ekle."),
    T(s5,0,"Işıkları izle. Çubuklar onu geçerse yüzlüğe çevir, sayıyı çarka yaz.","Onluk bozma","On çubuk bir yıldız eder.")]}}
[3,4].forEach(g=>{OYUN["fkod"+g]={sinif:g,uret:fkGun(g),spec:F=>Object.assign({},FK,{bg:()=>{}})}});

// =====================================================================================
// 8) BATIK SANDIK / KAPTANIN KASASI (dkasa, dkasa4): şıklı cevap kalktı, ipuçlarıyla ELEME oldu.
//    Sayılı anahtarlar suda yüzer; çocuk ipuçlarına uymayan anahtara dokunur, anahtar dibe iner (yeniden dokununca geri gelir).
//    Tamam'da kalan anahtar kilide gider: uymuyorsa sallanır, tutmadığı ipucu kartı turuncu yanar; birden çok anahtar
//    kaldıysa sandık açılmaz. Doğru tek anahtarla sandık açılır. Turlar zincir: aynı anahtarlar, ipucu değişti → yeni anahtarlar geldi.
// =====================================================================================
// çelik kasa (4. sınıf)
function kasaCiz(x,cx,by,w,acik,t){const L=cx-w/2,T=by-w*.92,h=w*.86;x.save();x.fillStyle="rgba(30,30,40,.25)";x.beginPath();x.ellipse(cx,by+1,w*.56,w*.08,0,0,PI2);x.fill();x.fillStyle="#343a40";x.fillRect(L+w*.1,by-w*.08,w*.16,w*.08);x.fillRect(L+w*.74,by-w*.08,w*.16,w*.08);
  const g=x.createLinearGradient(L,T,L+w,T+h);g.addColorStop(0,"#adb5bd");g.addColorStop(1,"#5c6770");x.fillStyle=g;x.strokeStyle="#343a40";x.lineWidth=2;x.beginPath();x.roundRect(L,T,w,h,6);x.fill();x.stroke();
  if(acik){x.fillStyle="#212529";x.beginPath();x.roundRect(L+w*.1,T+h*.1,w*.8,h*.8,4);x.fill();for(let k=0;k<5;k++)spr(x,"hr_coin",L+w*(.24+(k%3)*.25),T+h*(.76-(k>2?.2:0)),w*.26);x.fillStyle="#868e96";x.beginPath();x.moveTo(L+w*.1,T+h*.1);x.lineTo(L-w*.22,T+h*.02);x.lineTo(L-w*.22,T+h*.98);x.lineTo(L+w*.1,T+h*.9);x.closePath();x.fill();x.stroke()}
  else{x.fillStyle="#868e96";x.beginPath();x.roundRect(L+w*.1,T+h*.1,w*.8,h*.8,4);x.fill();x.stroke();x.fillStyle="#f1f3f5";x.beginPath();x.arc(cx-w*.05,T+h*.5,w*.2,0,PI2);x.fill();x.stroke();for(let k=0;k<12;k++){const an=k*PI2/12;x.lineWidth=1.2;x.beginPath();x.moveTo(cx-w*.05+Math.cos(an)*w*.15,T+h*.5+Math.sin(an)*w*.15);x.lineTo(cx-w*.05+Math.cos(an)*w*.19,T+h*.5+Math.sin(an)*w*.19);x.stroke()}x.fillStyle="#e03131";x.beginPath();x.arc(cx-w*.05,T+h*.5,w*.06,0,PI2);x.fill();x.fillStyle="#f2b705";x.beginPath();x.roundRect(L+w*.72,T+h*.34,w*.08,h*.32,2);x.fill()}x.restore()}
const DK_R=["#4dabf7","#69db7c","#da77f2"]; // ipucu kartlarının renkleri
const DK={W:380,
  kart(f,j){const n=f.ip.length,cw=(this.W-20-(n-1)*6)/n;return{x:10+j*(cw+6),y:8,w:cw,h:52}},H:372,
  yer(f,i){const n=f.ad.length,sat=n>4?2:1,per=Math.ceil(n/sat),r=Math.floor(i/per),m=r===sat-1?n-per*(sat-1):per;return{x:190-(m-1)*42+(i-r*per)*84,y:100+r*48}},
  dip(f,i){return{x:46+(i%4)*63,y:228+Math.floor(i/4)*37}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.el=f.ad.map(()=>false);S.ned=f.ad.map(()=>null);S.sec=null;S.kont=null;S.okT=null;S.kb=[];S.px={};
    A.btn("↩ Geri getir",()=>{if(S.locked)return;S.el=f.ad.map(()=>false);S.ned=f.ad.map(()=>null);S.sec=null;S.kont=null});
    A.btn("Tamam",()=>{if(S.locked||(S.kont&&!S.kont.bitti))return;const kal=f.ad.map((v,i)=>i).filter(i=>!S.el[i]);
      if(kal.length>1){soyle(S,"Kilide tek anahtar girer. Ötekileri uymadığı ipucuyla ele.");return}if(!kal.length){soyle(S,"Hiç anahtar kalmadı. Birini geri getir.");return}S.sec=null;S.kont={t:S.t,i:kal[0],ters:f.ad.map((v,i)=>i).filter(i=>S.el[i]&&f.uy[i][S.ned[i]]),bitti:false}},"")},
  geri(S){if(S.kont&&S.kont.bitti&&S.kont.ters.length){S.kont.ters.forEach(i=>{S.el[i]=false;S.ned[i]=null});S.kont=null}},
  down(p,S,A){const f=S.f;if(S.locked||(S.kont&&!S.kont.bitti))return;this.geri(S);S.kont=null;
    for(let j=0;j<f.ip.length;j++)if(hit(p,this.kart(f,j))){if(S.sec==null){soyle(S,"Önce bir anahtara dokun, sonra uymadığı ipucuna.");return}S.el[S.sec]=true;S.ned[S.sec]=j;S.sec=null;ses("pop");return}
    for(let i=0;i<f.ad.length;i++){const q=S.el[i]?this.dip(f,i):this.yer(f,i);if(Math.abs(p.x-q.x)<(S.el[i]?30:40)&&Math.abs(p.y-q.y)<(S.el[i]?18:24)){if(S.el[i]){S.el[i]=false;S.ned[i]=null}else S.sec=S.sec===i?null:i;ses("pop");return}}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,kt=S.kont,a=azHareket()?.3:1;
    if(kt&&!kt.bitti&&kt.ters.length&&S.t-kt.t>26){kt.bitti=true;soyle(S,(kt.ters.length>1?"Turuncu anahtarları":ek(f.ad[kt.ters[0]],"i"))+" elediğin ipucuyla yeniden dene: uyuyor mu?");A.fail()}
    if(kt&&!kt.bitti&&!kt.ters.length&&S.t-kt.t>40){kt.bitti=true;const v=f.ad[kt.i],bad=f.ip.findIndex((q,j)=>!f.uy[kt.i][j]);if(bad<0){S.okT=S.t;A.done()}else{kt.bad=bad;soyle(S,"Turuncu ipucunu oku: "+v+" bu ipucuna uyuyor mu?");A.fail()}}
    if(kt&&kt.bitti&&!ok&&kt.ters.length&&!kilitli()&&S.t-kt.t>60)this.geri(S);
    // ipucu kartları
    f.ip.forEach((t,j)=>{const b=this.kart(f,j),kotu=kt&&kt.bitti&&!ok&&kt.bad===j;x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(b.x+2,b.y+3,b.w,b.h,9);x.fill();x.fillStyle=kotu&&Math.floor(S.t/14)%2?"#ffd8a8":"#fffdf5";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();x.strokeStyle=kotu?"#ff922b":DK_R[j];x.lineWidth=S.sec!=null?3.5+Math.sin(S.t/8):3;x.stroke();
      x.save();x.font="800 13px Nunito, sans-serif";const L=satirlar(x,t,b.w-10).slice(0,2);x.fillStyle="#22314d";x.textAlign="center";x.textBaseline="middle";L.forEach((q,k)=>x.fillText(q,b.x+b.w/2,b.y+b.h/2+(k-(L.length-1)/2)*18+1));x.restore()});
    // sandık kumda, kilit etiketi
    kum(x,W,H-54,54);if(f.ne==="Kasa")kasaCiz(x,W-44,H-36,62,ok,S.t);else sandik(x,W-52,H-40,64,ok,S.t);
    x.fillStyle="rgba(8,30,60,.35)";x.beginPath();x.roundRect(10,206,W-114,78,10);x.fill();yaz(x,"elenenler",18,197,12,"#dbeafe","800","left");
    // anahtarlar
    f.ad.forEach((v,i)=>{let q=S.el[i]?this.dip(f,i):this.yer(f,i),al=S.el[i]?.55:1,sal=0,s=40;
      if(!S.el[i]){q={x:q.x+Math.sin(S.t/27+i*1.9)*4*a,y:q.y+Math.sin(S.t/19+i)*3*a}}
      if(kt&&kt.i===i&&!kt.ters.length){const u=yum((S.t-kt.t)/30),hx=W-62,hy=H-66;q={x:q.x+(hx-q.x)*u,y:q.y+(hy-q.y)*u};if(kt.bitti&&!ok)sal=Math.sin(S.t/3)*4;if(ok)al=clamp(1-(S.t-S.okT)/20,0,1)}
      S.px=S.px||{};const pp=S.px[i]||(S.px[i]={x:q.x,y:q.y});pp.x+=(q.x-pp.x)*.3;pp.y+=(q.y-pp.y)*.3;
      if(S.el[i]){const tr=kt&&kt.bitti&&!ok&&kt.ters.includes(i);kart(x,{x:pp.x-27+(tr?Math.sin(S.t/3)*3:0),y:pp.y-15,w:54,h:30},String(v),15,{line:tr?"#ff922b":DK_R[S.ned[i]],lw:3,bg:tr&&Math.floor(S.t/14)%2?"#ffd8a8":"#f1f3f5"})}else{spr(x,"e_1f511",pp.x+sal-18,pp.y,s,{al});x.save();x.globalAlpha=al;kart(x,{x:pp.x+sal-6,y:pp.y-12,w:44,h:24},String(v),15,{line:"#f59f00",lw:2});x.restore();if(S.sec===i)halka(x,{x:pp.x-38,y:pp.y-20,w:78,h:40})}});
    kabarcikCiz(x,S);
    const kal=S.el.filter(v=>!v).length;{const yc=window.SPR&&SPR.IM&&SPR.IM.hr_crab;if(yc)x.drawImage(yc,4,H-42,34,34)}balon(x,48,H-27,sozSec(S,ok,f.ne+" açıldı! Anahtar "+f.cev+".",kt&&!kt.bitti?"Anahtar kilide gidiyor…":S.sec!=null?"Hangi ipucuna uymuyor? O karta dokun.":kal>1?"Bir anahtara dokun.":"Tek anahtar kaldı. Tamam'a bas."),W-146)}};
function dkGun(g){return function(r){
  const K3=[[n=>"5'in katı",n=>n%5===0],[n=>"çift sayı",n=>n%2===0],[n=>"tek sayı",n=>n%2===1],[n=>"3'ün katı",n=>n%3===0],[n=>"4'ün katı",n=>n%4===0]];
  const K4=[[n=>"3'e kalansız bölünür",n=>n%3===0],[n=>"4'e kalansız bölünür",n=>n%4===0],[n=>"5'e kalansız bölünür",n=>n%5===0],[n=>"2'ye kalansız bölünür",n=>n%2===0],[n=>"5'e bölününce kalan 2",n=>n%5===2],[n=>"2'ye bölününce kalan 1",n=>n%2===1]];
  const uret=(lo,hi,nk,nad,zor)=>{for(let d=0;d<600;d++){const cev=ri(r,lo,hi),P=[];
      const kat=karis(r,(g===3?K3:K4).filter(q=>q[1](cev))).slice(0,zor?2:1);if(!kat.length)continue;kat.forEach(q=>P.push([q[0](cev),q[1]]));
      const alt=cev-ri(r,2,g===3?9:12),ust=cev+ri(r,2,g===3?9:12);if(alt<1)continue;
      if(P.length<nk)P.push([ek(alt,"den")+" büyük",n=>n>alt]);if(P.length<nk)P.push([ek(ust,"den")+" küçük",n=>n<ust]);
      if(P.length<nk){const on=Math.floor(cev/10)%10;P.push(["onlar basamağı "+on,n=>Math.floor(n/10)%10===on])}
      const ad=new Set([cev]);for(let t=0;t<300&&ad.size<nad;t++){const v=cev+ri(r,-14,14);if(v<1||v===cev)continue;const say=P.filter(q=>q[1](v)).length;if(say===P.length)continue;if(say>=P.length-1||r()<.35)ad.add(v)}
      if(ad.size<nad)continue;const L=[...ad].sort((p,q)=>p-q);if(L.filter(v=>P.every(q=>q[1](v))).length!==1)continue;
      if(!P.every((q,j)=>L.some(v=>v!==cev&&!q[1](v)&&P.every((z,k)=>k===j||z[1](v)))))continue; // her ipucu tek başına bir adayı eler
      return{cev,P,L}}return null};
  const NE=g===4?"Kasa":"Sandık",kur=(o,P,L,q,t,hint)=>({ne:NE,ad:L,ip:P.map(z=>z[0]),uy:L.map(v=>P.map(z=>z[1](v))),cev:o,a:"kasa-"+o+"-"+L.join("."),t,q,hint,ansTxt:"Anahtar "+o+": bütün ipuçlarına uyan tek sayı",celebMs:2600});
  for(let dnm=0;dnm<80;dnm++){const lo=g===3?12:10,hi=g===3?60:40,u1=uret(lo,hi,2,5,0);if(!u1)continue;
    // 2. tur: aynı anahtarlar, yeni ipuçları başka anahtarı gösterir
    let f2=null;for(let d=0;d<200&&!f2;d++){const c2=sec(r,u1.L.filter(v=>v!==u1.cev)),P=[],kat=karis(r,(g===3?K3:K4).filter(q=>q[1](c2)&&!u1.P.some(z=>z[0]===q[0](c2))))[0];if(!kat)continue;P.push([kat[0](c2),kat[1]]);const alt=c2-ri(r,1,8);if(alt<1)continue;P.push([r()<.5?ek(alt,"den")+" büyük":ek(c2+ri(r,1,8),"den")+" küçük",null]);
      const m=P[1][0].match(/^(\d+)/),sayi=+m[1];P[1][1]=/büyük/.test(P[1][0])?(n=>n>sayi):(n=>n<sayi);if(u1.L.filter(v=>P.every(q=>q[1](v))).length===1&&P.every((q,j)=>u1.L.some(v=>!q[1](v)))&&!u1.P.some(z=>z[0]===P[1][0]))f2=kur(c2,P,u1.L,"Kaptan kilidi değiştirdi. Anahtarlar aynı, iki ipucu da yeni. Uymayanları ele.","İpuçlarıyla eleme","Her anahtar için iki ipucunu da sor.")}
    // 3. tur: aynı anahtarlara iki yeni anahtar eklenir, üç ipucu
    let u3=null;if(f2)for(let d=0;d<500&&!u3;d++){const y=[];for(let q=0;q<60&&y.length<(g===3?2:1);q++){const v=ri(r,lo,hi);if(!u1.L.includes(v)&&!y.includes(v))y.push(v)}if(y.length<(g===3?2:1))break;const L=u1.L.concat(y).sort((p,q)=>p-q),cv=sec(r,L.filter(v=>v!==f2.cev&&v!==u1.cev)),kt3=karis(r,(g===3?K3:K4).filter(q=>q[1](cv)))[0],alt=cv-ri(r,2,12),ust=cv+ri(r,2,12);if(!kt3||alt<1)continue;
      const P=[[kt3[0](cv),kt3[1]],[ek(alt,"den")+" büyük",n=>n>alt],[ek(ust,"den")+" küçük",n=>n<ust]];if(L.filter(v=>P.every(q=>q[1](v))).length!==1)continue;if(!P.every((q,j)=>L.some(v=>v!==cv&&!q[1](v)&&P.every((z,k)=>k===j||z[1](v)))))continue;u3={cev:cv,P,L}}
    const u4=u3&&(()=>{const yz=g===4?0:ri(r,2,8),L=u3.L.map(v=>v+yz*100);for(let d=0;d<900;d++){const cv=sec(r,L.filter(v=>v-yz*100!==u3.cev)),kt4=karis(r,(g===3?K3:K4).filter(q=>q[1](cv)&&!u3.P.some(z=>z[0]===q[0](cv))))[0];if(!kt4||g===3&&/^[34]'/.test(kt4[0](cv)))continue;/* 3. sınıfta üç basamaklı sayıda 3'ün, 4'ün katı aranmaz */const alt=cv-ri(r,1,14),ust=cv+ri(r,1,14),on=Math.floor(cv/10)%10,son=karis(r,[[ek(alt,"den")+" büyük",n=>n>alt],[ek(ust,"den")+" küçük",n=>n<ust],["onlar basamağı "+on,n=>Math.floor(n/10)%10===on]]).slice(0,2),P=[[kt4[0](cv),kt4[1]]].concat(son);if(L.filter(v=>P.every(q=>q[1](v))).length!==1)continue;if(!P.every((q,j)=>L.some(v=>v!==cv&&!q[1](v)&&P.every((z,k)=>k===j||z[1](v)))))continue;return{cev:cv,P,L,yz}}return null})(),u5=uret(lo,hi,2,5,0);if(!f2||!u3||!u4||!u5)continue;
    return[kur(u1.cev,u1.P,u1.L,(g===4?"Kasayı":"Sandığı")+" tek anahtar açar. Önce anahtara, sonra uymadığı ipucuna dokun. Tek anahtar kalsın.","İpuçlarıyla eleme","Bir ipucuna bile uymayan anahtar elenir."),f2,
      kur(u3.cev,u3.P,u3.L,"İki yeni anahtar daha geldi. Bu kez üç ipucu var, üçüne de uyan tek anahtarı bırak.","Üç ipucu","Önce en çok anahtar eleyen ipucunu kullan."),
      kur(u4.cev,u4.P,u4.L,"Kaptan bütün sayıların başına "+u4.yz+" yazdı, üç ipucu da yeni. Tek anahtar kalana kadar ele.","Üç ipucu","Her ipucu en az bir anahtarı eler."),
      kur(u5.cev,u5.P,u5.L,"İpuçlarına uymayan anahtarları ele. Kalan tek anahtar kilidi açar.","İpuçlarıyla eleme","Bir ipucuna bile uymayan anahtar elenir.")]}
  throw new Error("dkasa üretilemedi")}}
OYUN.dkasa={sinif:3,uret:dkGun(3),spec:F=>Object.assign({},DK,{bg:denizBg})};OYUN.dkasa4={sinif:4,uret:dkGun(4),spec:F=>Object.assign({},DK,{bg:denizBg})};
gorev("dkasa","İpuçlarına uymayan anahtarları ele, sandığı aç");gorev("dkasa4","İpuçlarına uymayan anahtarları ele, kasayı aç");

// =====================================================================================
// 9) KABARCIK ÇÖZÜMLE / BATIK HAZİNE ÇÖZÜMLE (dcozum, dcozum4): kart seçme kalktı.
//    Büyük kabarcıktaki sayı parçalara ayrılmış ama sıfırları eksik. Çocuk parça kabarcığına dokunur: bir sıfır eklenir
//    (kabarcık büyür). Tamam'da parçalar birleşir; toplam hedefi tutmuyorsa turuncu kabarcıkta çıkan sayı görünür.
//    Turlar zincir: sıfırsız sayı → aynı sayının bir basamağı sıfır → aynı sayı başka türlü ayrılmış (17 onluk) → sıfırlı ve başka türlü.
// =====================================================================================
function kbr(x,cx,cy,r,col,al){x.save();if(al!=null)x.globalAlpha*=al;const g=x.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);g.addColorStop(0,"rgba(255,255,255,.95)");g.addColorStop(.4,col||"rgba(200,235,255,.6)");g.addColorStop(1,"rgba(150,190,255,.5)");x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,PI2);x.fill();x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=2;x.stroke();x.fillStyle="rgba(255,255,255,.9)";x.beginPath();x.ellipse(cx-r*.4,cy-r*.45,r*.2,r*.11,-.7,0,PI2);x.fill();x.restore()}
const DC={W:380,H:364,
  yer(f,i){const n=f.par.length,ar=Math.min(96,340/n);return{x:190-(n-1)*ar/2+i*ar,y:222}},
  deg(f,S,i){return f.par[i]*Math.pow(10,S.z[i])},
  r(f,S,i){return Math.min(24+S.z[i]*5+(String(f.par[i]).length-1)*3,(340/f.par.length)/2-2)},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.z=f.par.map(()=>0);S.kont=null;S.okT=null;S.kb=[];
    A.btn("↩ Sıfırları sil",()=>{if(S.locked||(S.kont&&!S.kont.bitti))return;S.z=f.par.map(()=>0);S.kont=null});
    A.btn("Tamam",()=>{if(S.locked||(S.kont&&!S.kont.bitti))return;if(S.z.every(q=>!q)){soyle(S,"Önce parçalara dokun, sıfırlarını ekle.");return}S.kont={t:S.t,top:f.par.reduce((a,_,i)=>a+this.deg(f,S,i),0),bitti:false}},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.kont&&!S.kont.bitti))return;for(let i=0;i<f.par.length;i++){const q=this.yer(f,i);if(Math.abs(p.x-q.x)<Math.max(24,340/f.par.length/2)&&Math.abs(p.y-q.y)<44){S.z[i]=(S.z[i]+1)%f.bas;S.kont=null;ses("pop");return}}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,kt=S.kont,a=azHareket()?.3:1;
    if(kt&&!kt.bitti&&S.t-kt.t>44){kt.bitti=true;if(kt.top===f.hedef){S.okT=S.t;kabarcik(S,190,70,10);A.done()}else{soyle(S,"Parçalar "+bin(kt.top)+" etti. Büyük kabarcıkla hangi basamağı farklı?");A.fail()}}
    // hedef kabarcık
    const hr=46+Math.sin(S.t/23)*1.5*a;kbr(x,190,70,hr,ok?"rgba(140,233,154,.75)":"rgba(170,220,255,.65)");yaz(x,bin(f.hedef),190,71,f.hedef>9999?20:24,"#12324f","900");
    const u=kt?yum((S.t-kt.t)/36):0;
    // parça kabarcıkları: dokununca sıfır eklenir, büyür; Tamam'da birleşir
    f.par.forEach((d,i)=>{const q=this.yer(f,i),r=this.r(f,S,i),bx=q.x+(190-q.x)*u,by=q.y+Math.sin(S.t/20+i*1.7)*3*a*(1-u)+(160-q.y)*u,t=bin(this.deg(f,S,i));
      if(kt&&u>=1)return;kbr(x,bx,by,r*(1-u*.3),"rgba(255,236,160,.7)");yaz(x,t,bx,by+1,t.length>5?11:t.length>3?14:17,"#3b2a05","900")});
    if(!kt)f.par.forEach((d,i)=>{if(i<f.par.length-1){const q=this.yer(f,i),q2=this.yer(f,i+1);yaz(x,"+",(q.x+q2.x)/2,222,18,"#fff","900")}});
    if(kt&&u>=1){const yn=ok?70+(160-70)*clamp(1-(S.t-kt.t-44)/20,0,1):160;if(!ok||yn>72){kbr(x,190,yn,40,ok?"rgba(140,233,154,.75)":"rgba(255,180,90,.8)");yaz(x,bin(kt.top),190,yn+1,kt.top>9999?17:21,ok?"#12324f":"#8a3b00","900")}if(!ok)yaz(x,"≠",190,118,22,"#ffd8a8","900")}
    if(ok)hap(x,f.ozet,W/2,238,f.ozet.length>30?12:15,"#1f7a55","#fff");
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"Parçalar tam "+bin(f.hedef)+" etti!",kt&&!kt.bitti?"Parçalar birleşiyor…":"Parçaya dokun: bir sıfır eklenir."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function dcGun(g){return function(r){const D=g===3?3:4,rak=()=>ri(r,1,9);
  const T=(hedef,par,bas,q,t,hint)=>{
    // doğru sıfır sayıları: parçalar hedefin soldan sağa ayrılışıdır (par sırası üreteçte biliniyor)
    return{hedef,par:par.map(p=>p.d),bas,cevZ:par.map(p=>p.z),ozet:bin(hedef)+" = "+par.slice().sort((a2,b2)=>b2.d*Math.pow(10,b2.z)-a2.d*Math.pow(10,a2.z)).map(p=>bin(p.d*Math.pow(10,p.z))).join(" + "),a:"cozum-"+hedef+"-"+par.map(p=>p.d).join("."),t,q,hint,ansTxt:"",celebMs:2600}};
  const ayir=n=>{const s2=String(n),L=[];s2.split("").forEach((c,i)=>{if(c!=="0")L.push({d:+c,z:s2.length-1-i})});return L};
  const baska=n=>{const s2=String(n);for(let i=0;i<s2.length-1;i++){if(+s2[i]>=1&&+s2[i+1]<=8){const L=[];s2.split("").forEach((c,k)=>{const z=s2.length-1-k;if(k===i){if(+c>1)L.push({d:+c-1,z})}else if(k===i+1)L.push({d:10+ +c,z});else if(c!=="0")L.push({d:+c,z})});return L}}return null};
  for(let dnm=0;dnm<200;dnm++){const dg=[...Array(D)].map(rak);if(new Set(dg).size<D)continue;const n1=+dg.join(""),zi=ri(r,1,D-1),dg2=dg.slice();dg2[zi]=0;const n2=+dg2.join("");
    const b3=baska(n1),n4=n2,b4=baska(n4);if(!b3||!b4)continue;const n5=+[...Array(D)].map(rak).join("");
    const F=[T(n1,karis(r,ayir(n1)),D,"Büyük kabarcıktaki sayı parçalara ayrıldı ama sıfırlar eksik. Parçalara dokun, sıfırlarını tamamla.","Basamak değeri","Her rakam bulunduğu basamağın değerini taşır: yüzlükte iki sıfır vardır."),
      T(n2,karis(r,ayir(n2)),D,"Aynı sayının bir basamağı sıfır oldu. Parçaların sıfırlarını yeniden ayarla.","Sıfırlı basamak","Sıfır olan basamağın parçası yok. Öbür parçalar yerinde kalır."),
      T(n1,karis(r,b3),D,"İlk sayı bu kez başka türlü ayrıldı: bir parça iki rakamlı. Sıfırları tamamla.","Farklı ayırma","17 onluk 170 eder. Toplam yine aynı sayı olmalı."),
      T(n4,karis(r,b4),String(n4).length,"Son kabarcık hem sıfırlı hem başka türlü ayrılmış. Parçaların toplamı sayıyı versin.","Farklı ayırma","Önce en büyük parçayı ayarla, sonra kalanı düşün."),
      T(n5,karis(r,ayir(n5)),D,"Parçalara dokunup sıfır ekle. Toplamları büyük kabarcıktaki sayıyı versin.","Basamak değeri","Her rakam bulunduğu basamağın değerini taşır.")];
    F.forEach(f=>{f.ansTxt=f.ozet});return F}
  throw new Error("dcozum üretilemedi")}}
OYUN.dcozum={sinif:3,uret:dcGun(3),spec:F=>Object.assign({},DC,{bg:denizBg})};OYUN.dcozum4={sinif:4,uret:dcGun(4),spec:F=>Object.assign({},DC,{bg:denizBg})};
gorev("dcozum","Parça kabarcıklarının sıfırlarını tamamla");gorev("dcozum4","Parça kabarcıklarının sıfırlarını tamamla");

// =====================================================================================
// 10) KABARCIK TAHMİNİ (dtahmin, dtahmin4): üç şık kalktı. Sayı doğrusunda TAHMİN.
//     Kabarcıklardaki sayılar yuvarlanıp uç uca eklenecek. Çocuk şamandırayı tahmin ettiği yere götürür (◀ ▶ ya da doğruya dokun).
//     Tamam'da yuvarlanmış şeritler doğrunun üstüne dizilir (30 + 40), altında gerçek sayılar (26 + 44); balık gerçek sonuca yüzer.
//     Şamandıra yuvarlanmış toplamın ucunda değilse açıkta kalır (hata sahnede). Turlar zincir: sonraki işlem öncekinin sonucuyla başlar.
// =====================================================================================
const DT={W:380,H:364,X0:26,X1:354,LY:160,
  X(f,v){return this.X0+(this.X1-this.X0)*v/f.maks},
  dug(f){return[{d:-f.adim,t:"◀ "+f.adim},{d:f.adim,t:f.adim+" ▶"}].map((b,i)=>Object.assign(b,{x:40+i*156,y:250,w:144,h:40}))},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.m=0;S.kont=null;S.okT=null;S.kb=[];
    A.btn("Tamam",()=>{if(S.locked||(S.kont&&!S.kont.bitti))return;if(!S.m){soyle(S,"Önce can simidini tahminine götür.");return}S.kont={t:S.t,m:S.m,bitti:false}},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.kont&&!S.kont.bitti))return;for(const b of this.dug(f)){if(!hit(p,b))continue;const v=S.m+b.d;if(v<0||v>f.maks){soyle(S,v<0?"Çizginin başı burası.":"Çizginin sonu burası.");return}S.m=v;S.kont=null;ses("pop");return}
    if(p.y>this.LY-34&&p.y<this.LY+44&&p.x>this.X0-12&&p.x<this.X1+12){S.m=clamp(Math.round((p.x-this.X0)/(this.X1-this.X0)*f.maks/f.adim)*f.adim,0,f.maks);S.kont=null;ses("pop")}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,kt=S.kont,a=azHareket()?.3:1,LY=this.LY,X=v=>this.X(f,v);
    if(kt&&!kt.bitti&&S.t-kt.t>70){kt.bitti=true;if(kt.m===f.tah){S.okT=S.t;kabarcik(S,X(f.tah),LY-10,8);A.done()}else{soyle(S,"Yuvarlanan sayılar "+ek(f.tah,"e")+" vardı. Şamandıran "+ek(kt.m,"de")+" kaldı.");A.fail()}}
    // kabarcıklardaki sayılar (işlem)
    const n=f.gos.length,ar=Math.min(92,300/n);f.gos.forEach((t,i)=>{const cx=190-(n-1)*ar/2+i*ar,cy=42+Math.sin(S.t/21+i*1.4)*2.5*a;kbr(x,cx,cy,t.length>2?27:24,"rgba(255,236,160,.7)");yaz(x,t,cx,cy+1,t.length>2?15:18,"#3b2a05","900");if(i<n-1)yaz(x,f.is,cx+ar/2,42,18,"#fff","900")});
    // sayı doğrusu (ölçü aleti)
    x.strokeStyle="#fff";x.lineWidth=3;x.beginPath();x.moveTo(this.X0,LY);x.lineTo(this.X1,LY);x.stroke();const tk=f.maks/f.adim,her=tk>10?2:1;
    for(let i=0;i<=tk;i++){const px=X(i*f.adim);x.lineWidth=i%her?1.5:2.5;x.beginPath();x.moveTo(px,LY-(i%her?5:9));x.lineTo(px,LY+(i%her?5:9));x.stroke();if(i%her===0)yaz(x,String(i*f.adim),px,LY+22,f.maks>=1000?10:12,"#fff","800")}
    // Tamam'dan sonra: yuvarlanmış şeritler (üstte), gerçek şeritler (altta), balık gerçek sonuca yüzer
    if(kt){const u=clamp((S.t-kt.t)/50,0,1);let c1=0,c2=0;f.yuv.forEach((v,i)=>{const w=(X(v)-X(0))*clamp(u*f.yuv.length-i,0,1);if(w>0){x.fillStyle=i%2?"#ffd43b":"#ffa94d";x.beginPath();x.roundRect(X(c1),LY-44,w,14,4);x.fill();x.strokeStyle="rgba(0,0,0,.3)";x.lineWidth=1;x.stroke();if(w>26)yaz(x,String(v),X(c1)+w/2,LY-36,11,"#3b2a05","900")}c1+=v});
      f.ger.forEach((v,i)=>{const w=(X(v)-X(0))*clamp(u*f.ger.length-i,0,1);if(w>0){x.fillStyle=i%2?"#74c0fc":"#a5d8ff";x.beginPath();x.roundRect(X(c2),LY-27,w,14,4);x.fill();x.strokeStyle="rgba(0,0,0,.3)";x.stroke();if(w>26)yaz(x,String(v),X(c2)+w/2,LY-19,11,"#12324f","900")}c2+=v});
      yaz(x,"yuvarlanmış",this.X0,LY-56,10,"#ffe8a1","800","left");spr(x,"hr_fish",X(f.tam*u),LY-62-0,26,{flip:true,renk:"turuncu"});if(u>=1)hap(x,"tam sonuç "+f.tam,clamp(X(f.tam),70,W-70),LY-82,12,"#1c7ed6","#fff")}
    // şamandıra (çocuğun tahmini)
    const mx=X(S.m),tut=kt&&kt.bitti&&!ok;spr(x,"e_1f6df",mx+(tut?Math.sin(S.t/4)*3:0),LY+46+Math.sin(S.t/17)*2*a,30);x.strokeStyle=tut?"#ff922b":"#ffe066";x.lineWidth=2;x.beginPath();x.moveTo(mx,LY+30);x.lineTo(mx,LY+2);x.stroke();hap(x,String(S.m),clamp(mx,30,W-30),LY+70,13,tut?"#ff922b":"#ffe066","#22314d");
    if(ok)hap(x,f.ozet,W/2,270,14,"#1f7a55","#fff");else this.dug(f).forEach(b=>kutuCiz(x,b,b.t,16));
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"Tahminin tam yerinde!",kt&&!kt.bitti?"Yuvarlayıp diziyorum…":S.m?"Tahminin "+S.m+". Emin misin?":"Sayıları yuvarla, sonucu tahmin et."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function dtGun(g){return function(r){const yv=(v,ad)=>Math.round(v/ad)*ad;
  const T=(L,ad,carp,q,t,hint)=>{const ger=carp?[...Array(carp[1])].map(()=>carp[0]):L,yuv=carp?ger.map(v=>yv(v,ad)):L.map(v=>yv(v,ad)),tah=yuv.reduce((a2,b2)=>a2+b2,0),tam=ger.reduce((a2,b2)=>a2+b2,0),ust=Math.max(tah,tam)*1.25,maks=Math.ceil(ust/(ad*2))*ad*2;
    return{gos:carp?[String(carp[0]),String(carp[1])]:L.map(String),is:carp?"×":"+",ger,yuv,tah,tam,adim:ad,maks,ozet:carp?yv(carp[0],ad)+" × "+carp[1]+" = "+tah+", tam sonuç "+tam:yuv.join(" + ")+" = "+tah+", tam sonuç "+tam,a:"tahmin-"+ger.join(".")+"-"+ad,t,q,hint,ansTxt:"",celebMs:2800}};
  const uzak=(lo,hi,ad)=>{for(let d=0;d<200;d++){const v=ri(r,lo,hi),k=v%ad;if(k>=ad*.1&&k<=ad*.9&&Math.abs(k-ad/2)>=ad*.1)return v}return lo+ad*.3};
  let F;
  if(g===3){const a1=uzak(21,49,10),b1=uzak(21,48,10),c2=uzak(21,69,10),a3=uzak(120,380,100),b3=uzak(120,420,100),c4=uzak(110,290,100);
    F=[T([a1,b1],10,null,"Kabarcıklardaki sayıları en yakın onluğa yuvarla. Toplam yaklaşık kaç eder? Şamandırayı oraya götür.","Onluğa yuvarlayıp toplama","Birliği 5 ve üstüyse yukarı, küçükse aşağı yuvarla."),
      T([a1+b1,c2],10,null,"Az önceki sonuca yeni bir sayı ekleniyor. Yine yuvarla, yaklaşık toplamı tahmin et.","Onluğa yuvarlayıp toplama","İki sayıyı da en yakın onluğa yuvarla, sonra topla."),
      T([a3,b3],100,null,"Sayılar büyüdü: bu kez en yakın yüzlüğe yuvarla. Toplam yaklaşık kaç?","Yüzlüğe yuvarlayıp toplama","Onlar basamağı 5 ve üstüyse yukarı yuvarla."),
      T([a3+b3>880?a3:a3+b3,c4],100,null,"Son toplama da öncekinin sonucuyla başlıyor. Yüzlüğe yuvarla, şamandırayı yerleştir.","Yüzlüğe yuvarlayıp toplama","İki sayıyı da en yakın yüzlüğe yuvarla."),
      T([uzak(21,48,10),uzak(21,48,10)],10,null,"Önce iki sayıyı onluğa yuvarla, sonra topla.","Onluğa yuvarlayıp toplama","Birliğe bak.")]}
  else{const n1=uzak(21,49,10),k1=ri(r,3,4),k2=k1+ri(r,1,2),n3=uzak(110,290,100),k3=ri(r,2,3),k4=k3+1;
    F=[T(null,10,[n1,k1],"Çarpımı tahmin et: büyük sayıyı en yakın onluğa yuvarla, sonra çarp. Şamandırayı sonuca götür.","Onluğa yuvarlayıp çarpma","Önce "+n1+" sayısını yuvarla."),
      T(null,10,[n1,k2],"Aynı sayı bu kez daha çok kez alınıyor. Yuvarla, çarp, can simidini o sayıya götür.","Onluğa yuvarlayıp çarpma","Yuvarlanmış sayıyı çarp: onlukları say."),
      T(null,100,[n3,k3],"Sayı büyüdü: en yakın yüzlüğe yuvarla, sonra çarp. Çarpım yaklaşık kaç?","Yüzlüğe yuvarlayıp çarpma","Onlar basamağı 5 ve üstüyse yukarı yuvarla."),
      T(null,100,[n3,k4],"Aynı sayı bir kez daha eklendi. Yüzlüğe yuvarlayıp çarp, şamandırayı yerleştir.","Yüzlüğe yuvarlayıp çarpma","Yuvarlanmış yüzlükleri say."),
      T(null,10,[uzak(21,49,10),3],"Büyük sayıyı onluğa yuvarla, çarpımı tahmin et.","Onluğa yuvarlayıp çarpma","Birliğe bak.")]}
  F.forEach(f=>{f.ansTxt=f.ozet});return F}}
OYUN.dtahmin={sinif:3,uret:dtGun(3),spec:F=>Object.assign({},DT,{bg:denizBg})};OYUN.dtahmin4={sinif:4,uret:dtGun(4),spec:F=>Object.assign({},DT,{bg:denizBg})};
gorev("dtahmin","Yuvarla, tahminini sayı doğrusunda işaretle");gorev("dtahmin4","Yuvarla, çarpımı sayı doğrusunda tahmin et");

// =====================================================================================
// 11) SEPET KARTI motoru: balinatf (Balina Sorar), fenertf (Deniz Feneri Sorar), sagla (Sağlama Makinesi), balikci (Balıkçı Bölmesi)
//     Doğru/Yanlış düğmeleri ve dört şık kalktı. Kartta bir işlem yazar; turuncu kutular çocuğundur (− 10, − 1, ＋ 1, ＋ 10).
//     Kart doğruysa dokunmadan Tamam, yanlışsa düzeltilir. Tamam'da balıklar sepetlere sırayla dizilir (her sıra bir sepet,
//     artanlar ayrı renkte); karttaki sayı sepetlere uymuyorsa o kutu turuncu yanıp söner (hata sahnede, sayılar gözle görülür).
// =====================================================================================
const GR={W:380,H:364,
  dogru(f){const q=Math.floor(f.N/f.b),k=f.N%f.b;return{carpim:f.N,toplam:f.N,bolum:q,kalan:k,sepet:q+(k?1:0)}},
  parca(x,f,S){x.save();x.font="900 19px Nunito, sans-serif";let w=0;const L=f.kart.map(t=>{const kutu=typeof t!=="string",tw=kutu?Math.max(46,x.measureText(String(S.v[t.a]==null?"?":S.v[t.a])).width+18):x.measureText(t).width;w+=tw+8;return{t,kutu,tw}});x.restore();let X=(380-w+8)/2+18;return L.map(q=>{const o=Object.assign(q,{x:X});X+=q.tw+8;return o})},
  dug(){return[[-10,"− 10"],[-1,"− 1"],[1,"＋ 1"],[10,"＋ 10"]].map((q,i)=>({d:q[0],t:q[1],x:14+i*89.5,y:226,w:83,h:40}))},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.v=Object.assign({},f.iddia);S.sec=f.kart.find(t=>typeof t!=="string").a;S.an=null;S.okT=null;S.kb=[];
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(Object.keys(S.v).some(k=>S.v[k]==null)){soyle(S,"Önce turuncu kutuya sayıyı yaz.");return}S.an={t0:S.t,bitti:false}},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.an&&!S.an.bitti))return;
    for(const q of this.parca(A.x,f,S)){if(q.kutu&&hit(p,{x:q.x,y:10,w:q.tw,h:40},4)){S.sec=q.t.a;S.an=null;ses("pop");return}}
    for(const b of this.dug()){if(!hit(p,b))continue;const v=(S.v[S.sec]==null?0:S.v[S.sec])+b.d;if(v<0||v>999){soyle(S,v<0?"En azı bu.":"En çok 999 yazılır.");return}S.v[S.sec]=v;S.an=null;ses("pop");return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,an=S.an,D=this.dogru(f),a=azHareket()?.3:1,q=D.bolum,k=D.kalan,R=q+(k?1:0);
    const sure=Math.min(150,30+R*8);
    if(an&&!an.bitti&&S.t-an.t0>sure+10){an.bitti=true;const bad=Object.keys(S.v).filter(n=>S.v[n]!==D[n]);if(!bad.length){S.okT=S.t;A.done()}else{an.bad=bad;soyle(S,"Turuncu kutu sepetlere uymuyor. Sepetleri ve artanları say.");A.fail()}}
    // kart: işlem ve çocuğun kutuları; solunda soran
    x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(8,9,W-16,46,12);x.fill();x.fillStyle="#fffdf5";x.beginPath();x.roundRect(6,6,W-16+4,46,12);x.fill();x.strokeStyle="#c9b98a";x.lineWidth=1.5;x.stroke();
    spr(x,f.ikon,28,29+Math.sin(S.t/18)*1.5*a,34,{flip:f.ikon==="hr_spouting_whale"});
    this.parca(x,f,S).forEach(o=>{if(!o.kutu){yaz(x,o.t,o.x+o.tw/2,30,19,"#22314d","900");return}const n=o.t.a,kotu=an&&an.bitti&&!ok&&an.bad&&an.bad.includes(n);x.fillStyle=kotu&&Math.floor(S.t/14)%2?"#ff922b":ok?"#b2f2bb":"#ffe8cc";x.beginPath();x.roundRect(o.x,10,o.tw,40,9);x.fill();x.strokeStyle=S.sec===n&&!ok?"#e8590c":"#f0a35e";x.lineWidth=S.sec===n&&!ok?3:1.5;x.stroke();yaz(x,S.v[n]==null?"?":String(S.v[n]),o.x+o.tw/2,31,19,"#7a2e00","900")});
    // sepetler: her sıra bir sepet (b balık); artanlar ayrı renkte
    const sut=R*15>150?2:1,ps=Math.ceil(R/sut),cw=(352-(sut-1)*18)/sut,ad=Math.min(20,(cw-22)/f.b),rh=Math.min(20,150/ps),ds=Math.max(3.5,Math.min(ad,rh)-1.5),y0=64+(150-ps*rh)/2;
    if(!an){hap(x,f.yazi,W/2,130,14,"rgba(10,40,80,.55)","#fff");yaz(x,"Tamam'a basınca balıklar sepetlere dizilir",W/2,158,11,"#dbeafe","800")}
    else{const el=S.t-an.t0,gor=clamp(el/sure,0,1)*f.N;for(let r=0;r<R;r++){const c=Math.floor(r/ps),rx=14+c*(cw+18),ry=y0+(r%ps)*rh,n=r<q?f.b:k;if(r*f.b>=gor)break;
          x.fillStyle=r<q?"rgba(255,255,255,.2)":"rgba(255,170,90,.28)";x.beginPath();x.roundRect(rx+18,ry,f.b*ad+4,rh-1.5,Math.min(6,rh/3));x.fill();
          if(rh>=17||(r+1)%5===0||r>=q)yaz(x,r<q?String(r+1):"+",rx+8,ry+rh/2,11,r<q?"#fff":"#ffd8a8","900");
          for(let i=0;i<n;i++){if(r*f.b+i>=gor)break;const px=rx+20+i*ad+ad/2,py=ry+rh/2-1;if(ds>=15)spr(x,"hr_fish",px,py,ds,{renk:r<q?"sari":"turuncu"});else{x.fillStyle=r<q?"#ffe066":"#ff922b";x.beginPath();x.ellipse(px,py,ds/2,ds/2.6,0,0,PI2);x.fill()}}}}
    if(ok)hap(x,f.ozet,W/2,246,15,"#1f7a55","#fff");else this.dug().forEach(b=>kutuCiz(x,b,b.t,16));
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"Kart sepetlere uyuyor!",an&&!an.bitti?"Sepetlere diziyorum…":f.soz),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function grTur(o){const q=Math.floor(o.N/o.b),k=o.N%o.b;o.a="sepet-"+o.tip+"-"+o.N+"-"+o.b+"-"+JSON.stringify(o.iddia);o.celebMs=2600;o.ansTxt=o.ozet;return o}
function grGun(id){return function(r){const yan=(v,alt)=>{let y;do{y=v+sec(r,alt)}while(y===v||y<0);return y};
  if(id==="balinatf"){const a1=ri(r,3,5),b1=ri(r,4,7),a3=ri(r,6,8),b3=ri(r,6,9),a5=ri(r,4,6),b5=ri(r,5,8);
    const C=(a2,b2,idd,q,t,hint)=>grTur({tip:"c",N:a2*b2,b:b2,ikon:"hr_spouting_whale",kart:[a2+" × "+b2+" =",{a:"carpim"}],iddia:{carpim:idd},yazi:a2+" sepet, her sepette "+b2+" balık",soz:"Kart doğruysa Tamam. Yanlışsa sayıyı düzelt.",ozet:a2+" × "+b2+" = "+a2*b2,t,q,hint});
    const B=(n2,b2,idd,q,t,hint)=>grTur({tip:"b",N:n2,b:b2,ikon:"hr_spouting_whale",kart:[n2+" ÷ "+b2+" =",{a:"bolum"}],iddia:{bolum:idd},yazi:n2+" balık, her sepete "+b2,soz:"Kaç sepet dolar? Karttaki sayı doğru mu?",ozet:n2+" ÷ "+b2+" = "+n2/b2,t,q,hint});
    return[C(a1,b1,yan(a1*b1,[-b1,b1,-2,2]),"Balina bir çarpma kartı tutuyor. Kart yanlışsa sonucu düzelt, doğruysa dokunmadan Tamam'a bas.","Çarpım tablosu","Sepetleri "+ek(b1,"er")+" say."),
      C(a1+1,b1,(a1+1)*b1,"Bir sepet daha geldi, balina yeni kart yazdı. Bu kart doğru mu?","Çarpım tablosu","Önceki sonuca bir sepet daha ekle."),
      B((a1+1)*b1,a1+1,yan(b1,[-1,1,2]),"Aynı balıklar şimdi başka boyda sepetlere bölünüyor. Karttaki bölüm doğru mu?","Bölme","Çarpma kartını hatırla: burada da aynı üç sayı var."),
      B(a3*b3,b3,yan(a3,[-1,1,-2]),"Son kartta büyük sayılar var. Kaç sepet dolar? Yanlışsa düzelt.","Bölme","Kaç kere "+b3+", "+a3*b3+" eder?"),
      C(a5,b5,yan(a5*b5,[-b5,b5,1]),"Çarpma kartını sına: yanlışsa düzelt, doğruysa Tamam.","Çarpım tablosu","Sepetleri say.")]}
  if(id==="fenertf"){const K=(n2,b2,idd,q,t,hint)=>grTur({tip:"k",N:n2,b:b2,ikon:"e_1f4a1",kart:[n2+" ÷ "+b2+" =",{a:"bolum"},"kalan",{a:"kalan"}],iddia:idd,yazi:n2+" balık, her sepete "+b2,soz:"Kutuya dokun, sayısını düzelt. Doğruysa Tamam.",ozet:n2+" ÷ "+b2+" = "+Math.floor(n2/b2)+" kalan "+n2%b2,t,q,hint});
    const m=(lo,hi,b2)=>{let n2;do{n2=ri(r,lo,hi)}while(n2%b2===0);return n2},b1=ri(r,4,6),n1=m(22,40,b1),b2=ri(r,5,8),n2=m(41,70,b2),b3=ri(r,6,9),n3=m(60,99,b3),b4=ri(r,7,9),n4=m(90,119,b4),q1=Math.floor(n1/b1);
    return[K(n1,b1,{bolum:q1-1,kalan:n1%b1+b1},"Deniz feneri bir bölme kartı gösteriyor. Kalan bölenden büyük olmuş. Kartı düzelt.","Kalan bölenden küçük","Artan balıklarla bir sepet daha dolar mı?"),
      K(n2,b2,{bolum:Math.floor(n2/b2),kalan:n2%b2},"Fenerin yeni kartı: bölüm ve kalan doğru mu? Doğruysa dokunmadan Tamam'a bas.","Kalanlı bölme","Bölen × bölüm + kalan, bölüneni vermeli."),
      K(n3,b3,{bolum:Math.floor(n3/b3)+1,kalan:n3%b3},"Bu kartta bir sayı tutmuyor. Hangisi? Bulup düzelt.","Bölme ve sağlama","Sağlama yap: bölen × bölüm + kalan."),
      K(n4,b4,{bolum:Math.floor(n4/b4)-1,kalan:yan(n4%b4,[1,2,-1])},"Son kartta iki sayı da şüpheli. Bölümü ve kalanı sına.","Bölme ve sağlama","Önce bölümü bul, sonra artanı say."),
      K(m(30,60,5),5,{bolum:0,kalan:0},"Kartı tamamla: bölüm kaç, kalan kaç?","Kalanlı bölme","Sepetleri say.")].map((f,i)=>{if(i===4)f.iddia={bolum:null,kalan:null};return f})}
  if(id==="sagla"){const b1=ri(r,3,5),q1=ri(r,8,13),k1=ri(r,1,b1-1),b2=ri(r,4,6),q2=ri(r,14,19),k2=ri(r,1,b2-1),b3=ri(r,6,8),n3=ri(r,70,110),b4=ri(r,7,9),n4=ri(r,95,125);
    const T=(b2_,q2_,k2_,q,t,hint)=>grTur({tip:"t",N:b2_*q2_+k2_,b:b2_,ikon:"e_2699",kart:[{a:"toplam"},"÷ "+b2_+" = "+q2_+" kalan "+k2_],iddia:{toplam:null},yazi:q2_+" dolu sepet, her birinde "+b2_+"; "+k2_+" balık arttı",soz:"Bölünen kaç? Kutuya yaz.",ozet:b2_+" × "+q2_+" + "+k2_+" = "+(b2_*q2_+k2_),t,q,hint});
    const KL=(n2,b2_,q,t,hint)=>grTur({tip:"l",N:n2,b:b2_,ikon:"e_2699",kart:[n2+" ÷ "+b2_+" = "+Math.floor(n2/b2_)+" kalan",{a:"kalan"}],iddia:{kalan:null},yazi:n2+" balık, her sepete "+b2_,soz:"Kaç balık artar? Kutuya yaz.",ozet:n2+" − "+b2_+" × "+Math.floor(n2/b2_)+" = "+n2%b2_,t,q,hint});
    return[T(b1,q1,k1,"Sağlama makinesi bölüneni silmiş. Bölen, bölüm ve kalandan bölüneni bul, kutuya yaz.","Bölmede sağlama","Bölen × bölüm, sonra kalanı ekle."),
      T(b2,q2,k2,"Makine daha büyük bir bölme veriyor. Bölünen kaç balıktı?","Bölmede sağlama","Önce çarp, sonra kalanı ekle."),
      KL(n3%b3?n3:n3+1,b3,"Bu kez kalan silinmiş. Dolu sepetlerden sonra kaç balık artar?","Kalanı bulma","Bölen × bölümü bölünenden çıkar."),
      KL(n4%b4?n4:n4+2,b4,"Son kart: sayılar büyüdü. Kalanı sağlama yaparak bul.","Kalanı bulma","Önce bölen × bölümü hesapla."),
      T(4,9,3,"Bölüneni bul: bölen × bölüm + kalan.","Bölmede sağlama","Önce çarp.")]}
  const S2=(n2,b2,q,t,hint)=>grTur({tip:"s",N:n2,b:b2,ikon:"e_1f3a3",kart:[n2+" balık, sepete "+b2+":",{a:"sepet"},"sepet"],iddia:{sepet:null},yazi:n2+" balık, her sepete "+b2+" sığar",soz:"Hepsi için kaç sepet gerekir?",ozet:n2%b2?n2+" ÷ "+b2+" = "+Math.floor(n2/b2)+" kalan "+n2%b2+", "+(Math.floor(n2/b2)+1)+" sepet":n2+" ÷ "+b2+" = "+n2/b2+" sepet",t,q,hint});
  const n1=ri(r,5,8)*10,n2=n1+ri(r,3,8),n3=ri(r,3,4)*20+ri(r,4,16),n4=ri(r,3,4)*30+ri(r,5,25);
  return[S2(n1,10,"Balıkçı balıklarını onarlı sepetlere koyacak. Hepsi için kaç sepet gerekir? Kutuya yaz.","Zihinden bölme","10'a bölerken sondaki sıfırı sil."),
    S2(n2,10,"Birkaç balık daha tuttu. Artan balıklar da sepete girecek. Şimdi kaç sepet gerekir?","Kalanlı bölme problemi","Artan balıklar için bir sepet daha gerekir."),
    S2(n3,20,"Sepetler büyüdü: her birine 40 balık sığıyor. Bütün balıklar için en az kaç sepet?","Kalanlı bölme problemi","Önce kaç sepetin tam dolduğunu bul."),
    S2(n4,30,"Son av daha kalabalık, sepetler 50'lik. Hiç balık açıkta kalmasın.","Kalanlı bölme problemi","Kalan balık varsa bir sepet daha ekle."),
    S2(ri(r,7,9)*20+ri(r,3,15),20,"Her sepete 20 balık sığıyor. Hepsi için en az kaç sepet gerekir?","Kalanlı bölme problemi","Kalan varsa bir sepet daha.")]}}
[["balinatf",3],["fenertf",4],["sagla",4],["balikci",4]].forEach(q=>{OYUN[q[0]]={sinif:q[1],uret:grGun(q[0]),spec:F=>Object.assign({},GR,{bg:denizBg})}});
gorev("balinatf","Balinanın kartını sepetlerle sına, yanlışsa düzelt");gorev("fenertf","Fenerin bölme kartını sına, yanlışsa düzelt");gorev("sagla","Sepetlerden bölüneni ve kalanı bul");gorev("balikci","Balıklar için kaç sepet gerekir, bul");

// @@YENI OYUNLAR BU SATIRIN ÜSTÜNE@@
// =====================================================================================
// 9) KAYIT: gün sırası, tur verisi (dailyFacts) ve motorlar (ENGINES)
// =====================================================================================
// Takvim sırası tur verisinden (zorluk puanı) hesaplanıyor; yeni veriler günleri kaydırmasın diye Ocak sırası
// bu katman yüklenmeden önceki hâliyle sabitlenir (zb1'deki yöntem).
const SIRA={"1": ["kabarcik", "dkatla", "mtep1", "omer1", "aile1", "bbal1", "bhar1", "agla1", "halat1", "ypus1", "ksif1", "denge", "boy", "dboya", "mask1", "olcu", "dsudoku", "dyaris", "balikagi", "pbal1", "dboy", "dterazi", "iskel1", "toca1cubuk", "toca1geri", "kgemi1", "tdal1", "dhazine", "fkod1", "balikboy", "esles"], "2": ["dhata", "ddalga", "dyunus2", "mtep2", "omer2", "aile2", "mask2", "bbal2", "bhar2", "agla2", "halat2", "ypus2", "ksif2", "scub2", "pbal2", "dcetvel", "dsaat", "aile", "kgemi2", "iskel2", "incikutu", "inci", "dalgic", "tdal2", "yunus", "yengec", "dhafiza", "yunustf", "dsandik", "fkod2", "araba"], "3": ["dizi", "dyunus3", "dhata3", "mtep3", "omer3", "aile3", "bbal3", "bhar3", "agla3", "halat3", "ypus3", "ksif3", "scub3", "pbal3", "mask3", "tdal3", "akvaryum", "kgemi3", "dcboya", "iskel3", "blok", "labirent", "balinatf", "dcozum", "dkasa", "denizalti", "dtahmin", "fkod3", "mercanes", "veral", "sonar"], "4": ["mercankesir", "dhata4", "dyunus4", "mtep4", "omer4", "aile4", "mask4", "bbal4", "bhar4", "agla4", "halat4", "ypus4", "ksif4", "scub4", "pbal4", "dkesir", "dalan", "kgemi4", "hazinek", "iskel4", "dboya4", "dkasa4", "tdal4", "esit", "balikci", "dtahmin4", "fenertf", "fkod4", "dcozum4", "sagla", "kalan"]};
try{const _gf=gameForDate;gameForDate=function(k,grade){const x=_gf.apply(this,arguments);try{const g=+(grade||store.grade),S0=SIRA[g];if(S0&&S0.length===31&&String(k).slice(0,7)==="2027-01"&&x&&!x._hz){const id=S0[+String(k).slice(8,10)-1];if(id&&id!==x.id){const y=setFor(1,g).find(q=>q.id===id);if(y)return y}}}catch(e){}return x}}catch(e){zbErr("sıra",e)}
Z.SIRA=SIRA;
const _df=dailyFacts;
// ---- AÇILIŞ HIZI (ana oturumun 25 Aralık bulgusu: aile4 39 sn, aile3 21 sn, halat ve scub 3–4 sn donuyordu)
// Neden: sade-final katmanındaki iki sarmalayıcı (final adayı için 12 başka gün; cümle çeşitleme için 30 başka gün × 13)
// bir açılışta aynı oyunun üretecini 338 kez çalıştırıyor. Ocak'ta bu yoklamaların sonucu kullanılmıyor: 5. turu sözel final
// katmanı değiştiriyor, tek cümleli oyunlarda cümle çeşitleme başka günden uygun tur bulamıyor (cümleleri zcumle katmanı çeşitliyor).
// Düzeltme (yalnız HIZ listesindeki oyunlar, yalnız Ocak): en dıştaki dailyFacts2 isteği sürerken aynı oyunun BAŞKA gün
// yoklamaları boş döner, istenen günün turları bir kez üretilip önbellekten kopyalanır. İlk 4 tur aynen eskisi gibidir.
const HIZ={aile3:3,aile4:4,halat3:3,halat4:4,scub3:3,scub4:4,omer3:3,omer4:4,pbal3:3,pbal4:4,tdal3:3,tdal4:4,kgemi3:3,kgemi4:4,balinatf:3,fenertf:4,dkasa:3,dkasa4:4,fkod3:3,fkod4:4,mercanes:3,mask4:4,mtep3:3,mtep4:4};
const HZ=Z.hiz={liste:HIZ,kapali:false,say:{uret:0,onb:0,bos:0}};
let hzAsil=null;const HZ_ONB={},LCG=2147483647;
function hzKlon(v,M){if(v===null||typeof v!=="object")return v;if(M.has(v))return M.get(v);
  if(Array.isArray(v)){const a=[];M.set(v,a);for(let i=0;i<v.length;i++)a[i]=hzKlon(v[i],M);return a}
  const p=Object.getPrototypeOf(v);if(p!==Object.prototype&&p!==null)return v;const o={};M.set(v,o);for(const k in v)o[k]=hzKlon(v[k],M);return o}
function hzAl(g,ds,id){const key=g+"|"+ds+"|"+id;let e=HZ_ONB[key];
  if(!e){const F=_df(g,ds,id);HZ.say.uret++;if(!Array.isArray(F))return F;e={F,rng:null};
    // turlara bağlı rastgele sayı üreteci (f.r) kopyalanamaz; durumu iki değer okunarak bulunur, her kopyaya aynı yerden süren yenisi verilir
    try{const rf=F.map(f=>f&&f.r).find(q=>typeof q==="function");if(rf&&F.every(f=>!f||typeof f.r!=="function"||f.r===rf)){const v1=rf(),v2=rf(),s1=Math.round(v1*LCG),s2=s1*16807%LCG;if(s1>0&&s1<LCG&&s2/LCG===v2)e.rng={v1,v2,s2}}}catch(_){}
    HZ_ONB[key]=e}else HZ.say.onb++;
  const K=hzKlon(e.F,new Map());if(e.rng){const q=e.rng;let st=q.s2,k=0;const r=()=>k<2?(k++?q.v2:q.v1):(st=st*16807%LCG)/LCG;K.forEach(f=>{if(f&&typeof f.r==="function")f.r=r})}
  return K}
HZ.ham=function(g,ds,id){return _df(g,ds,id)};
// Bu katmanın kendi oyunlarında da başka gün yoklaması boş döner: turlar zincir olduğu için başka günün turu araya giremez.
// KARAR (25 Aralık): zb1'in 3–4. sınıf oyunlarında da yoklama kesilir (zb1 dosyasına dokunulmadan). Ölçüm: 8 Ocak bhar3, 9 Ocak bhar4
// ve 12 Ocak ksif3'te 4. tur, cümle çeşitleme sarmalayıcısı yüzünden başka günün turuyla değişiyordu (ksif3'te zincir bozuluyordu).
const hzZb1=(g,id)=>{try{const z=window.zb1Oyun,o=z&&z.OYUN&&z.OYUN[id];return !!(o&&o.sinif===+g&&(+g===3||+g===4)&&!z.kapali[id])}catch(e){return false}};
const hzVar=(g,ds,id)=>!HZ.kapali&&ocakMi(ds)&&(HIZ[id]===+g||benim(g,ds,id)||hzZb1(g,id));
dailyFacts=function(grade,dateStr,gameId){
  try{const a=hzAsil;if(a&&a.id===gameId&&a.g===+grade&&String(dateStr)!==a.ds&&hzVar(grade,dateStr,gameId)){try{CURDATE=dateStr}catch(_){}HZ.say.bos++;return[]}}catch(e){zbErr("hız "+gameId,e)}
  try{if(benim(grade,dateStr,gameId)){try{CURDATE=dateStr}catch(_){}return turlar(+grade,String(dateStr),gameId)}}catch(e){zbErr("tur "+gameId,e);Z.kapali[gameId]=1}
  try{const a=hzAsil;if(a&&a.id===gameId&&a.g===+grade&&HIZ[gameId]===a.g&&hzVar(grade,dateStr,gameId)){try{CURDATE=dateStr}catch(_){}return hzAl(a.g,a.ds,gameId)}}catch(e){zbErr("hız "+gameId,e)}
  return _df.apply(this,arguments)};
try{const _d2=dailyFacts2;dailyFacts2=function(g,ds,id){
  if(hzAsil||!hzVar(g,ds,id))return _d2.apply(this,arguments);
  hzAsil={g:+g,ds:String(ds),id};try{return _d2.apply(this,arguments)}finally{hzAsil=null}}}catch(e){zbErr("hız df2",e)}
Object.keys(OYUN).forEach(id=>{const eski=ENGINES[id];if(typeof eski!=="function")return;
  ENGINES[id]=function(area){
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._zb5===id)}catch(e){}
    if(bizim){try{const sp=guvenli(OYUN[id].spec(game.facts.filter(f=>f&&f._zb5===id)),id);return sbEngine(sp)(area)}
      catch(e){zbErr("motor "+id,e);Z.kapali[id]=1;try{area.innerHTML="";game.facts=dailyFacts2(store.grade,game.date,id)}catch(_){}}}
    return eski.call(this,area)}});
Z.OYUN=OYUN;
}catch(e){zbErr("katman",e)}
})();
