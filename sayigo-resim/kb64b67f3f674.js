/* =====================================================================================
   SAYIGO · DÜZELTİCİ 4 KATMANI 2 · tarama_zb17.js (25 Aralık 2026)
   Başka katmanlarda duran, Denetçi 2'nin döndürdüğü Ocak oyunları buraya ALINDI (eski dosyalar değişmedi, bu katman üstlerine biner):
     zb5'ten: dtahmin (3. sınıf, 27 Ocak), dtahmin4 (4. sınıf, 26 Ocak), balinatf (3. sınıf, 23 Ocak), balikci (4. sınıf, 25 Ocak),
              dcozum (3. sınıf, 24 Ocak), dcozum4 (4. sınıf, 29 Ocak)
     zb7'den: dizi (3. sınıf, 1 Ocak), mercanes (3. sınıf, 29 Ocak)
   Kurallar: tek IIFE, tek global (window.zb17Oyun). zb17Oyun.kapali[id] doluysa ya da hata olursa oyun bir önceki katmandaki hâliyle açılır.
   Sayfaya tarama_zb1..zb16'dan SONRA, tarama_zb14'ten ÖNCE yüklenir. Başka oyuna, gün sırasına ve 5. tura dokunmaz.
   Yöntem tarama_zb7.js ile aynı: yeni turlar yalnız oyun açılırken (startPlay → dailyFacts2) verilir.
   Bu dosya duzelt4/z17/parca/*.js dosyalarından duzelt4/z17/yap.py ile birleştirilir.
   ===================================================================================== */
;(function(){
"use strict";
if(window.zb17Oyun)return; /* dikkat: window.zb17 adı kullanılmaz (<script id="zb17"> etiketiyle çakışır) */
const Z=window.zb17Oyun={surum:"25.12-1",hata:[],kapali:{},hepAcik:false};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("zb17 "+yer,e)}catch(_){}};
try{
if(typeof ENGINES==="undefined"||typeof sbEngine!=="function"||typeof dailyFacts!=="function"||typeof dailyFacts2!=="function"||typeof startPlay!=="function")throw new Error("çekirdek bulunamadı");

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
// yanlıştan sonra sahne ne zaman düzeltme hâline döner: kilit açılınca (sahneye dokununca); kilit hiç kurulmadıysa (5. yanlış) kısa süre sonra.
// Böylece yanlışın sonucu çocuk bakarken durur, ama kilit açıldıktan sonra cevap ya da ipucu sahnede kalmaz. an.bitT: kararın verildiği an.
const kilitGecti=(an,S,bekle)=>{if(kilitli()){an.kg=1;return false}return !!an.kg||S.t-(an.bitT||0)>(bekle||170)};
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
// ---- oyun kaydı
const OYUN={}; // id -> {sinif, uret(r,ds)->5 tur, spec(F)->sbEngine tanımı}
const GOREV={}; // id -> ana ekrandaki tek satırlık görev yazısı
const ocakMi=ds=>String(ds||"").slice(5,7)==="01";
const benim=(g,ds,id)=>{const o=OYUN[id];return !!(o&&!Z.kapali[id]&&ocakMi(ds)&&+g===o.sinif)};
const kopya=v=>JSON.parse(JSON.stringify(v));
const ONB={};
function turlar(g,ds,id){const key=g+"|"+ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|zb17"));for(let i=0;i<5;i++)r();const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length!==5)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._zb17=id;f.keepOrder=1;f.lvl=["E","E","N","N","F"][i];if(f.celebMs==null)f.celebMs=2800});ONB[key]=JSON.stringify(F)}
  const F=JSON.parse(ONB[key]);F[4].fin=true;const alt=kopya(F[3]);alt.lvl="N";alt._zbAlt=1;F[4].alt=alt;return F}
Z.turlar=turlar;
// sbEngine tanımını güvenli sar: çizim/dokunma hatası oyunu dondurmasın
function guvenli(sp,id){const o=Object.assign({},sp);["init","down","move","up","draw"].forEach(k=>{if(typeof sp[k]!=="function")return;o[k]=function(){try{return sp[k].apply(o,arguments)}catch(e){if(!o._hataSay){o._hataSay=1;zbErr(id+"."+k,e)}}}});
  // saat: motor S.t'yi her karede 1 artırır; yavaş ya da 120 Hz ekranda hareketler hep saniyede 60 adım sürsün diye gerçek süreye göre düzeltilir
  const ciz=o.draw;let son=0,art=0;if(ciz)o.draw=function(x,S,A){const n=performance.now(),dt=son?Math.min(130,n-son):16.7;son=n;art+=dt*.06;const k=Math.floor(art+.02);art=Math.max(0,art-k);S.t+=k-1;return ciz.call(o,x,S,A)};
  return o}


/*[dtahmin*/
function kbr(x,cx,cy,r,col,al){x.save();if(al!=null)x.globalAlpha*=al;const g=x.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);g.addColorStop(0,"rgba(255,255,255,.95)");g.addColorStop(.4,col||"rgba(200,235,255,.6)");g.addColorStop(1,"rgba(150,190,255,.5)");x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,PI2);x.fill();x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=2;x.stroke();x.fillStyle="rgba(255,255,255,.9)";x.beginPath();x.ellipse(cx-r*.4,cy-r*.45,r*.2,r*.11,-.7,0,PI2);x.fill();x.restore()}
// =====================================================================================
// KABARCIK TAHMİNİ (dtahmin, dtahmin4): zb5'ten alındı. Sayı doğrusunda TAHMİN.
//     Düzeltici 4: yanlışta cevap söylenmez, yuvarlanmış şerit ve "tam sonuç" yalnız DOĞRUDA çizilir; yazılar en az 13,2 birim;
//     "tam sonuç" etiketi kabarcıkların altında, şamandıranın ipi sayıyı kesmez; 4. sınıf 3–4. tur iki basamaklı × bir basamaklı.
//     Kabarcıklardaki sayılar yuvarlanıp uç uca eklenecek. Çocuk şamandırayı tahmin ettiği yere götürür (◀ ▶ ya da doğruya dokun).
//     Tamam'da yuvarlanmış şeritler doğrunun üstüne dizilir (30 + 40), altında gerçek sayılar (26 + 44); balık gerçek sonuca yüzer.
//     Şamandıra yuvarlanmış toplamın ucunda değilse açıkta kalır (hata sahnede). Turlar zincir: sonraki işlem öncekinin sonucuyla başlar.
// =====================================================================================
const DT={W:380,H:372,X0:26,X1:354,LY:186,
  X(f,v){return this.X0+(this.X1-this.X0)*v/f.maks},
  dug(f){return[{d:-f.adim,t:"◀ "+f.adim},{d:f.adim,t:f.adim+" ▶"}].map((b,i)=>Object.assign(b,{x:40+i*156,y:275,w:144,h:40}))},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.m=0;S.kont=null;S.okT=null;S.tx=this.X0;S.kb=[];
    A.btn("Tamam",()=>{if(S.locked||(S.kont&&!S.kont.bitti))return;if(!S.m){soyle(S,"Önce can simidini tahminine götür.");return}S.kont={t:S.t,m:S.m,bitti:false}},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.kont&&!S.kont.bitti))return;for(const b of this.dug(f)){if(!hit(p,b))continue;const v=S.m+b.d;if(v<0||v>f.maks){soyle(S,v<0?"Çizginin başı burası.":"Çizginin sonu burası.");return}S.m=v;S.kont=null;ses("pop");return}
    if(p.y>this.LY-34&&p.y<this.LY+44&&p.x>this.X0-12&&p.x<this.X1+12){S.m=clamp(Math.round((p.x-this.X0)/(this.X1-this.X0)*f.maks/f.adim)*f.adim,0,f.maks);S.kont=null;ses("pop")}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,kt=S.kont,a=azHareket()?.3:1,LY=this.LY,X=v=>this.X(f,v);
    const iyi=!!kt&&kt.m===f.tah;
    // yanlıştan sonra kilit açılınca tekne 0'a döner
    if(kt&&kt.bitti&&!ok&&!S.locked){if(kilitli())kt.kl=1;else if(kt.kl||S.t-kt.t>300){S.kont=null;S.msg=null}}
    if(kt&&!kt.bitti&&S.t-kt.t>70){kt.bitti=true;if(iyi){S.okT=S.t;S.lastOk=S.t;kabarcik(S,X(f.tah),LY-10,8);A.done()}else{soyle(S,(f.is==="×"?f.ger[0]:"Her sayı")+" hangi iki "+(f.adim===100?"yüzlüğün":"onluğun")+" arasında? Hangisine daha yakın?");A.fail()}}
    // kabarcıklardaki sayılar (işlem)
    const n=f.gos.length,ar=Math.min(92,300/n);f.gos.forEach((t,i)=>{const cx=190-(n-1)*ar/2+i*ar,cy=35+Math.sin(S.t/21+i*1.4)*2.5*a;kbr(x,cx,cy,t.length>2?27:24,"rgba(255,236,160,.7)");yaz(x,t,cx,cy+1,t.length>2?15:18,"#3b2a05","900");if(i<n-1)yaz(x,f.is,cx+ar/2,35,18,"#fff","900")});
    // sayı doğrusu (ölçü aleti)
    x.strokeStyle="#fff";x.lineWidth=3;x.beginPath();x.moveTo(this.X0,LY);x.lineTo(this.X1,LY);x.stroke();const tk=f.maks/f.adim,ew=yazW(x,String(f.maks),13.2,"800")+9;let her=1;while((this.X1-this.X0)/tk*her<ew)her++;if(her===3)her=4;const kisa=tk>30;
    for(let i=0;i<=tk;i++){const px=X(i*f.adim);x.lineWidth=i%her?(kisa?1:1.5):2.5;x.beginPath();x.moveTo(px,LY-(i%her?(kisa?4:5):9));x.lineTo(px,LY+(i%her?(kisa?4:5):9));x.stroke();if(i%her===0)yaz(x,String(i*f.adim),px,LY+21,13.2,"#fff","800")}
    // Tamam'dan sonra: yuvarlanmış şeritler (üstte), gerçek şeritler (altta), balık gerçek sonuca yüzer
    if(kt&&iyi){const u=clamp((S.t-kt.t)/50,0,1);let c1=0,c2=0;f.yuv.forEach((v,i)=>{const w=(X(v)-X(0))*clamp(u*f.yuv.length-i,0,1);if(w>0){x.fillStyle=i%2?"#ffd43b":"#ffa94d";x.beginPath();x.roundRect(X(c1),LY-67,w,17,4);x.fill();x.strokeStyle="rgba(0,0,0,.3)";x.lineWidth=1;x.stroke();if(w>30)yaz(x,String(v),X(c1)+w/2,LY-58,13.2,"#3b2a05","900")}c1+=v});
      f.ger.forEach((v,i)=>{const w=(X(v)-X(0))*clamp(u*f.ger.length-i,0,1);if(w>0){x.fillStyle=i%2?"#74c0fc":"#a5d8ff";x.beginPath();x.roundRect(X(c2),LY-48,w,17,4);x.fill();x.strokeStyle="rgba(0,0,0,.3)";x.stroke();if(w>30)yaz(x,String(v),X(c2)+w/2,LY-39,13.2,"#12324f","900")}c2+=v});
      yaz(x,"yuvarlanmış",this.X0,LY-79,13.2,"#ffe8a1","800","left");spr(x,"hr_fish",clamp(X(f.tam*u),this.X0+112,W-16),LY-81,22,{flip:true,renk:"turuncu"});if(u>=1)hap(x,"tam sonuç "+f.tam,clamp(X(f.tam),74,W-74),LY-105,13.2,"#1c7ed6","#fff")}
    // tekne: 0 çizgisinin üstünde bekler, ortası durduğu sayıyı gösterir. Doğruda şamandıranın tam üstünde durur.
    //        Yanlışta şamandıradan bir tekne boyu geride ya da ileride durur ki varmadığı görülsün; sayı söylenmez.
    {const b0=this.X0;if(S.kont){const u=yum(clamp((S.t-kt.t)/50,0,1)),sm=X(kt.m),ara=27,hed=iyi?sm:sm+(kt.m>f.tah?-ara:ara);S.tx=b0+(hed-b0)*u}else S.tx+=(b0-S.tx)*.12;const tx=clamp(S.tx,17,W-17);spr(x,"e_1f6a2",tx,LY-18+Math.sin(S.t/15)*1.6*a,30,{flip:true,rot:Math.sin(S.t/19)*.05*a})}
    // şamandıra (çocuğun tahmini)
    const mx=X(S.m),tut=kt&&kt.bitti&&!ok&&kilitli();x.save();x.fillStyle=tut?"#ff922b":"#ffe066";x.strokeStyle="#7a5a00";x.lineWidth=1.5;x.beginPath();x.moveTo(mx,LY+2);x.lineTo(mx-6,LY+12);x.lineTo(mx+6,LY+12);x.closePath();x.fill();x.stroke();x.restore();spr(x,"e_1f6df",mx+(tut?Math.sin(S.t/4)*3:0),LY+48+Math.sin(S.t/17)*2*a,28);hap(x,String(S.m),clamp(mx,30,W-30),LY+74,13.2,tut?"#ff922b":"#ffe066","#22314d");
    if(ok)hap(x,f.ozet,W/2,296,14,"#1f7a55","#fff");else this.dug(f).forEach(b=>kutuCiz(x,b,b.t,16));
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"Tekne tam can simidine yanaştı!",kt&&!kt.bitti?"Tekne yola çıktı…":kt&&kt.bitti&&!ok&&kilitli()?"Tutmadı…":S.m?"Tahminin "+S.m+". Emin misin?":/topla/.test(f.q||"")?"Önce yuvarla, sonra topla.":"Yuvarla, teknenin duracağı yeri bul."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
const dtDenet=(f,i,F)=>f.maks>1000||Math.max(f.tah,f.tam)>f.maks-f.adim?"doğru sınırı":f.tah%f.adim?"adım":i>0&&i<4&&F[i-1].tah===f.tah?"aynı cevap art arda":null;
function dtGun(g){return function(r){for(let dene=0;dene<400;dene++){const F=dtBir(g,r),D=F.slice(0,4);if(D.some((f,i)=>dtDenet(f,i,F)))continue;if(g===3&&D.filter(f=>Math.round(f.tam/f.adim)*f.adim!==f.tah).length<2)continue;return F}throw new Error("dtahmin üretilemedi")}}
function dtBir(g,r){const yv=(v,ad)=>Math.round(v/ad)*ad;
  const T=(L,ad,carp,q,t,hint)=>{const ger=carp?[...Array(carp[1])].map(()=>carp[0]):L,yuv=carp?ger.map(v=>yv(v,ad)):L.map(v=>yv(v,ad)),tah=yuv.reduce((a2,b2)=>a2+b2,0),tam=ger.reduce((a2,b2)=>a2+b2,0),ust=Math.max(tah,tam)*1.25,maks=Math.min(1000,Math.ceil(ust/(ad*2))*ad*2);
    return{gos:carp?[String(carp[0]),String(carp[1])]:L.map(String),is:carp?"×":"+",ger,yuv,tah,tam,adim:ad,maks,ozet:carp?yv(carp[0],ad)+" × "+carp[1]+" = "+tah+", tam sonuç "+tam:yuv.join(" + ")+" = "+tah+", tam sonuç "+tam,a:"tahmin-"+ger.join(".")+"-"+ad,t,q,hint,ansTxt:"",celebMs:2800}};
  const uzak=(lo,hi,ad)=>{for(let d=0;d<200;d++){const v=ri(r,lo,hi),k=v%ad;if(k>=ad*.1&&k<=ad*.9&&Math.abs(k-ad/2)>=ad*.1)return v}return lo+ad*.3};
  let F;
  if(g===3){const a1=uzak(21,49,10),b1=uzak(21,48,10),c2=uzak(21,69,10),a3=uzak(120,380,100),b3=uzak(120,420,100),c4=uzak(110,290,100);
    F=[T([a1,b1],10,null,"İki sayıyı en yakın onluğa yuvarla, sonra topla. Can simidini o sayıya götür.","Onluğa yuvarlayıp toplama","Birliği 5 ve üstüyse yukarı, küçükse aşağı yuvarla."),
      T([a1+b1,c2],10,null,"Önceki sonuca yeni sayı ekleniyor. İki sayıyı en yakın onluğa yuvarla, sonra topla. Can simidini o sayıya götür.","Onluğa yuvarlayıp toplama","İki sayıyı da en yakın onluğa yuvarla, sonra topla."),
      T([a3,b3],100,null,"Bu kez iki sayıyı en yakın yüzlüğe yuvarla, sonra topla. Can simidini o sayıya götür.","Yüzlüğe yuvarlayıp toplama","Onlar basamağı 5 ve üstüyse yukarı, küçükse aşağı yuvarla."),
      T([a3+b3>880?a3:a3+b3,c4],100,null,"Son toplama! İki sayıyı en yakın yüzlüğe yuvarla, sonra topla. Can simidini o sayıya götür.","Yüzlüğe yuvarlayıp toplama","İki sayıyı da en yakın yüzlüğe yuvarla."),
      T([uzak(21,48,10),uzak(21,48,10)],10,null,"Önce iki sayıyı onluğa yuvarla, sonra topla.","Onluğa yuvarlayıp toplama","Birliğe bak.")]}
  else{const n1=uzak(21,49,10),k1=ri(r,3,4),k2=k1+ri(r,1,2);let n3;do{n3=uzak(52,78,10)}while(n3%10===n1%10);const k3=ri(r,3,4),k4=k3+1;
    F=[T(null,10,[n1,k1],"Büyük sayıyı en yakın onluğa yuvarla, sonra çarp. Can simidini o sayıya götür.","Onluğa yuvarlayıp çarpma","Önce "+n1+" sayısını yuvarla."),
      T(null,10,[n1,k2],"Aynı sayı bu kez daha çok kez alınıyor. Yuvarla, çarp, can simidini o sayıya götür.","Onluğa yuvarlayıp çarpma","Yuvarlanmış sayıyı çarp: onlukları say."),
      T(null,10,[n3,k3],"Sayı büyüdü. Yine en yakın onluğa yuvarla, sonra çarp. Can simidini o sayıya götür.","Onluğa yuvarlayıp çarpma","Birliği 5'ten küçük mü, büyük mü? Ona göre yuvarla."),
      T(null,10,[n3,k4],"Aynı sayı bir kez daha alındı. Yuvarla, çarp, can simidini o sayıya götür.","Onluğa yuvarlayıp çarpma","Önce yuvarla, sonra onlukları "+k4+" kez say."),
      T(null,10,[uzak(21,49,10),3],"Büyük sayıyı onluğa yuvarla, çarpımı tahmin et.","Onluğa yuvarlayıp çarpma","Birliğe bak.")]}
  F.forEach(f=>{f.ansTxt=f.ozet});return F}
OYUN.dtahmin={sinif:3,denet:dtDenet,uret:dtGun(3),spec:F=>Object.assign({},DT,{bg:denizBg})};OYUN.dtahmin4={sinif:4,denet:dtDenet,uret:dtGun(4),spec:F=>Object.assign({},DT,{bg:denizBg})};
GOREV.dtahmin="Yuvarla, tahminini sayı doğrusunda işaretle";GOREV.dtahmin4="Yuvarla, çarpımı sayı doğrusunda tahmin et";
/*dtahmin]*/

/*[sepet*/
// =====================================================================================
// SEPET KARTI (balinatf: Balina Sorar, 3. sınıf 23 Ocak; balikci: Balıkçı Bölmesi, 4. sınıf 25 Ocak). zb5'teki motorun yerine yazıldı.
//   Kartta İŞLEM YAZMAZ, yalnız soru ("Kaç balık gerekir?") ve "?" kutusu durur; sayılar sahneden okunur (sepetler sayılır, etiketler okunur).
//   Yanlışta balık bütün sepetlere yetmiyorsa hiçbir sepet "dolu" gösterilmez (hepsi yarım): sayılacak dolu sepet kalmaz.
//   Turuncu kutu "?" ile başlar; çocuk sayıyı − 10, − 1, ＋ 1, ＋ 10 ile yazar.
//   Sahne baştan dolu: çarpmada BOŞ sepetler ve "her sepete b balık" etiketi; bölmede balık yığını ("N balık") ve bir boş sepet.
//   Tamam'da çocuğun sayısı sahnede denenir: bölmede yazdığı kadar sepet dizilir, balıklar sırayla dolar (az sepet: balık açıkta kalır;
//   çok sepet: sepet boş kalır). Çarpmada yazdığı kadar balık sepetlere dağıtılır (az: sepet dolmaz; çok: balık artar).
//   Doğru sepet sayısı, sıra numarası ve fark yazılmaz. Sonra dizilim kalkar, sahne baştaki hâline döner (kilitte sayılacak iz kalmaz).
// =====================================================================================
const SK={W:380,H:372,bg:denizBg,Y0:60,Y1:222,
  parca(x,f,S){x.save();x.font="900 19px Nunito, sans-serif";let w=0;const L=f.kart.map(t=>{const kutu=typeof t!=="string",tw=kutu?Math.max(48,x.measureText(String(S.v==null?"?":S.v)).width+18):x.measureText(t).width;w+=tw+8;return{t,kutu,tw}});x.restore();let X=(380-w+8)/2+20;return L.map(q=>{const o=Object.assign(q,{x:X});X+=q.tw+8;return o})},
  dug(){return[[-10,"− 10"],[-1,"− 1"],[1,"＋ 1"],[10,"＋ 10"]].map((q,i)=>({d:q[0],t:q[1],x:14+i*89.5,y:230,w:83,h:40}))},
  // denenecek dizilim: M sepet, T balık, her sepete b
  plan(f,v){const b=f.b,M=f.tip==="c"?f.sep:v,T=f.tip==="c"?v:f.N,dolu=Math.min(M,Math.floor(T/b)),kismi=dolu<M&&T-dolu*b>0?T-dolu*b:0,bos=M-dolu-(kismi?1:0),acik=T>M*b,iyi=f.tip==="s"?M===Math.ceil(T/b):T===M*b,yarim=!iyi&&M*b>T;return yarim?{M,T,dolu:0,kismi:0,bos:0,acik,iyi,yarim}:{M,T,dolu,kismi,bos,acik,iyi,yarim}},
  yer(M,i,sol){const n=Math.min(M,30),kol=n<=4?n:n<=8?4:n<=18?6:6,sat=Math.ceil(n/kol),x0=sol,w=372-x0,cw=w/kol,s=Math.min(46,cw-6,(this.Y1-this.Y0-4)/sat-4),rh=(this.Y1-this.Y0-2)/sat;return{x:x0+(i%kol+.5)*cw,y:this.Y0+(Math.floor(i/kol)+1)*rh-2,s}},
  sepet(x,cx,by,s,d,t,b){/* d: 0 boş, 1 dolu, 2 kısmi; t: turuncu uyarı */
    if(d){const n=d===1?3:1;for(let i=0;i<n;i++)spr(x,"hr_fish",cx+(i-(n-1)/2)*s*.3,by-s*.74-(i===1?s*.08:0),s*.42,{renk:i%2?"sari":"turuncu",rot:-.5+i*.4})}
    sprG(x,"hr_basket",cx,by,s,{yon:"w"});
    if(t){x.save();x.strokeStyle="rgba(255,122,26,"+(.55+.45*Math.sin(t/6))+")";x.lineWidth=3;x.setLineDash([5,4]);x.beginPath();x.roundRect(cx-s/2-2,by-s*.86,s+4,s*.9,8);x.stroke();x.restore()}
    if(d===1&&s>=26){x.save();x.shadowColor="rgba(60,30,0,.9)";x.shadowBlur=4;yaz(x,b,cx,by-s*.3,Math.max(13.5,s*.34),"#fff","900");x.restore()}},
  yiginSay(f){return clamp(Math.ceil(f.N/(f.tip==="s"?14:3.5)),6,21)},
  yigin(x,cx,by,t,al,n){n=Math.min(n||10,21);const P=[],w0=Math.ceil((Math.sqrt(8*n+1)-1)/2);for(let r=0,w=w0;P.length<n&&w>0;r++,w--){const m=Math.min(w,n-P.length);for(let k=0;k<m;k++)P.push([(k-(m-1)/2)*17,-r*10.5])}x.save();if(al!=null)x.globalAlpha*=al;x.fillStyle="rgba(20,40,60,.2)";x.beginPath();x.ellipse(cx,by+3,Math.min(56,14+n*4),7,0,0,PI2);x.fill();
    P.slice(0,n).forEach((p,i)=>spr(x,i%3===1?"hr_tropical_fish":"hr_fish",cx+p[0],by-9+p[1]+Math.sin(t/13+i*1.7)*1.3,22,{renk:["sari","turuncu","turkuaz"][i%3],flip:i%2===0,rot:Math.sin(t/17+i)*.12}));x.restore()},
  // raf: üst sıradaki sepetler rafa oturur, en alt sıra kumda durur
  raf(x,M,sol){const n=Math.min(M,30),kol=n<=4?n:n<=8?4:6,sat=Math.ceil(n/kol),rh=(this.Y1-this.Y0-2)/sat;x.save();for(let r=0;r<sat-1;r++){const y=this.Y0+(r+1)*rh-2;x.fillStyle="rgba(40,25,10,.25)";x.fillRect(sol+6,y+3,364-sol,4);const g=x.createLinearGradient(0,y,0,y+5);g.addColorStop(0,"#d9a566");g.addColorStop(1,"#9a6a35");x.fillStyle=g;x.strokeStyle="#6e4518";x.lineWidth=1.2;x.beginPath();x.roundRect(sol+4,y-1,364-sol,6,2);x.fill();x.stroke()}x.restore()},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.v=null;S.an=null;S.okT=null;S.kb=[];
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(S.v==null){soyle(S,"Önce turuncu kutuya sayıyı yaz.");return}if(S.v===0){soyle(S,"Önce sayıyı yaz.");return}S.msg=null;const p=this.plan(f,S.v);S.an=Object.assign({t0:S.t,bitti:false,adim:Math.min(8,130/Math.max(1,Math.min(p.M,30)))},p);ses("pop")},"")},
  down(p,S,A){if(S.locked||S.an)return;for(const b of this.dug()){if(!hit(p,b))continue;const v=(S.v==null?0:S.v)+b.d;if(v<0||v>999){soyle(S,v<0?"En azı bu.":"En çok 999 yazılır.");return}S.v=v;S.msg=null;mesajSil();ses("pop");return}
    if(p.y<this.Y1)soyle(S,"Sayıyı alttaki düğmelerle yaz.")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,an=S.an,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.3:1,es=an?S.t-an.t0:0,b=f.b,carp=f.tip==="c";
    const sure=an?Math.min(an.M,30)*an.adim+24:0;
    if(an&&!an.bitti&&es>sure){an.bitti=true;an.bitT=S.t;if(an.iyi){S.okT=S.t;S.lastOk=S.t;kabarcik(S,W/2,120,12);A.done()}}
    if(an&&an.bitti&&!an.iyi&&!ok&&S.t-an.bitT>80){soyle(S,carp?"Bir sepete kaç balık sığıyor? Kaç sepet var?":an.acik?"Açıkta kaç balık kaldı? Onlar kaç sepeti doldurur?":"Kaç sepet dolmadan kaldı?");S.an=null;A.fail()}
    const kotu=!!(S.an&&S.an.bitti&&!S.an.iyi&&!ok);
    // kart
    x.save();x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(8,9,W-16,46,12);x.fill();x.fillStyle="#fffdf5";x.beginPath();x.roundRect(6,6,W-12,46,12);x.fill();x.strokeStyle="#c9b98a";x.lineWidth=1.5;x.stroke();x.restore();
    spr(x,f.ikon,30,29+Math.sin(S.t/18)*1.8*a,36,{flip:f.ikon==="hr_spouting_whale"});
    this.parca(x,f,S).forEach(o=>{if(!o.kutu){yaz(x,o.t,o.x+o.tw/2,30,19,"#22314d","900");return}x.save();x.fillStyle=kotu&&Math.floor(S.t/14)%2?"#ff922b":ok?"#b2f2bb":"#ffe8cc";x.beginPath();x.roundRect(o.x,10,o.tw,40,9);x.fill();x.strokeStyle=ok?"#2f9e44":"#e8590c";x.lineWidth=3;x.stroke();x.restore();yaz(x,S.v==null?"?":String(S.v),o.x+o.tw/2,31,19,"#7a2e00","900")});
    // sahne: arkada yüzen balıklar (beklerken de hareket)
    {const fx=((S.t*.5*a+90)%(W+90))-45;spr(x,"hr_tropical_fish",fx,this.Y0+52+Math.sin(S.t/19)*6*a,26,{renk:"mor",flip:true,al:.7});spr(x,"hr_fish",((S.t*.8*a+300)%(W+90))-45,306+Math.sin(S.t/15)*5*a,26,{renk:"sari",flip:true,al:.75});const gx=W+45-((S.t*.36*a+160)%(W+90));spr(x,"hr_fish",gx,292+Math.sin(S.t/23)*6*a,24,{renk:"turkuaz",al:.6})}
    kum(x,W,this.Y1-6,10);
    if(!S.an){ // baştaki hâl
      if(carp){this.raf(x,f.sep,8);for(let i=0;i<f.sep;i++){const q=this.yer(f.sep,i,8);this.sepet(x,q.x,q.y,q.s,0,0,b)}
        hap(x,"her sepete "+b+" balık",W/2,this.Y0+11,15,"rgba(10,40,80,.6)","#fff")}
      else{this.yigin(x,92,212,S.t*a,1,this.yiginSay(f));hap(x,f.N+" balık",92,this.Y0+14,16,"rgba(10,40,80,.6)","#fff");this.sepet(x,272,216,56,0,0,b);hap(x,"bir sepete "+b+" balık",272,this.Y0+14,15,"rgba(10,40,80,.6)","#fff");
        x.save();x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=3;x.lineCap="round";x.lineJoin="round";const ox=176+Math.sin(S.t/12)*4*a;x.beginPath();x.moveTo(ox-14,176);x.lineTo(ox+14,176);x.moveTo(ox+6,168);x.lineTo(ox+14,176);x.lineTo(ox+6,184);x.stroke();x.restore()}}
    else{const A2=S.an,n=Math.min(A2.M,30),sol=carp?8:118,gec=Math.floor(es/A2.adim),uy=!ok&&A2.bitti&&!A2.iyi?S.t:0;this.raf(x,A2.M,sol);
      for(let i=0;i<n;i++){const q=this.yer(A2.M,i,sol),gel=clamp((es-i*1.5)/10,0,1),d=A2.yarim?(gec>i?2:0):i<A2.dolu?(gec>i?1:0):i===A2.dolu&&A2.kismi?(gec>i?2:0):0,sonHal=gec>=n;
          x.save();x.globalAlpha*=gel;this.sepet(x,q.x,q.y,q.s,d,uy&&sonHal&&(A2.yarim||i>=A2.dolu+(A2.kismi?1:0)||(i===A2.dolu&&A2.kismi&&f.tip!=="s"))?uy:0,b);x.restore()}
      if(A2.M>30)yaz(x,"…",364,this.Y1-14,22,"#fff","900");
      if(!carp){const kalan=A2.acik?clamp(1-gec/Math.max(1,n)*.6,.4,1):clamp(1-gec/Math.max(1,A2.yarim?n:A2.dolu+(A2.kismi?1:0)),0,1);if(kalan>0){this.yigin(x,60,212,S.t*a,1,Math.max(2,Math.round(this.yiginSay(f)*kalan)));if(uy&&A2.acik){x.save();x.strokeStyle="rgba(255,122,26,"+(.55+.45*Math.sin(S.t/6))+")";x.lineWidth=3;x.setLineDash([5,4]);x.beginPath();x.roundRect(6,140,108,78,12);x.stroke();x.restore()}}
        hap(x,f.N+" balık",60,this.Y0+14,15,"rgba(10,40,80,.6)","#fff")}
      else if(A2.acik&&gec>=n){this.yigin(x,326,214,S.t*a,1,3);if(uy){x.save();x.strokeStyle="rgba(255,122,26,"+(.55+.45*Math.sin(S.t/6))+")";x.lineWidth=3;x.setLineDash([5,4]);x.beginPath();x.roundRect(292,188,76,32,10);x.stroke();x.restore()}}}
    if(ok)hap(x,f.ozet,W/2,250,16,"#1f7a55","#fff");else this.dug().forEach(q=>kutuCiz(x,q,q.t,17));
    kabarcikCiz(x,S);if(!azHareket()&&S.t%12===0)kabarcik(S,24+((S.t*37)%332),this.Y1-10-((S.t*13)%90),2);
    serit0(x,W,H,{h:54,ow:54,soz:sozSec(S,ok,f.okSoz,an&&!an.bitti?(carp?"Balıkları sepetlere koyuyorum…":"Sepetleri diziyorum…"):kotu?"Olmadı…":S.v==null?f.soz:"Sayın "+S.v+". Hazırsan Tamam'a bas."),mood:ok?"wow":"happy",hop:z})}};
function skTur(o){o.a="sepet-"+o.tip+"-"+o.N+"-"+o.b+"-"+(o.sep||0);o.celebMs=3000;o.ansTxt=o.ozet;return o}
const skDenet=(f,i,F)=>{const c=f.tip==="c"?f.N:f.tip==="s"?Math.ceil(f.N/f.b):f.N/f.b;return c%1?"tam bölünmüyor":c<2||c>999?"cevap "+c:f.tip==="c"&&f.sep>8?"sepet çok":i>0&&i<4&&F[i-1].cev===c?"aynı cevap art arda":null};
OYUN.balinatf={sinif:3,denet:skDenet,spec:F=>Object.assign({},SK),uret(r){for(let g=0;g<200;g++){const a1=ri(r,3,5),b1=ri(r,4,7),a3=ri(r,6,8),b3=ri(r,6,9);
    const C=(a2,b2,q,hint)=>skTur({tip:"c",N:a2*b2,b:b2,sep:a2,cev:a2*b2,ikon:"hr_spouting_whale",kart:["Kaç balık gerekir?",{}],soz:"Kaç balık gerekir? Sayıyı yaz.",okSoz:"Sepetlerin hepsi tam doldu!",ozet:a2+" × "+b2+" = "+a2*b2,t:"Çarpım tablosu",q,hint});
    const B=(n2,b2,q,hint)=>skTur({tip:"b",N:n2,b:b2,cev:n2/b2,ikon:"hr_spouting_whale",kart:["Kaç sepet dolar?",{}],soz:"Kaç sepet dolar? Sayıyı yaz.",okSoz:"Balıklar sepetlere tam sığdı!",ozet:n2+" ÷ "+b2+" = "+n2/b2,t:"Bölme",q,hint});
    const F=[C(a1,b1,"Balina sepetleri dolduracak. Hepsinin dolması için kaç balık gerekir? Kartı tamamla.","Sepetleri "+ek(b1,"er")+" say."),
      C(a1+1,b1,"Bir sepet daha geldi. Şimdi kaç balık gerek?","Önceki sonuca bir sepet daha ekle."),
      B((a1+1)*b1,a1+1,"Aynı balıklar bu kez başka boyda sepetlere konacak. Kaç sepet dolar?","Çarpma kartını hatırla: burada da aynı üç sayı var."),
      B(a3*b3,b3,"Son kartta büyük sayılar var. Balıklar kaç sepete sığar?","Kaç kere "+b3+", "+a3*b3+" eder?"),
      C(4,6,"Sepetlerin hepsi dolsun. Kaç balık gerekir?","Sepetleri say.")];
    if(F.slice(0,4).some((f,i)=>skDenet(f,i,F)))continue;return F}throw new Error("balinatf üretilemedi")}};
OYUN.balikci={sinif:4,denet:skDenet,spec:F=>Object.assign({},SK),uret(r){for(let g=0;g<200;g++){
    const S2=(n2,b2,q,t,hint)=>skTur({tip:"s",N:n2,b:b2,cev:Math.ceil(n2/b2),ikon:"e_1f3a3",kart:["Kaç sepet gerekir?",{}],soz:"Hepsi için kaç sepet gerekir?",okSoz:"Hiç balık açıkta kalmadı!",ozet:n2%b2?n2+" ÷ "+b2+" = "+Math.floor(n2/b2)+" kalan "+n2%b2+", "+(Math.floor(n2/b2)+1)+" sepet":n2+" ÷ "+b2+" = "+n2/b2+" sepet",t,q,hint});
    const n1=ri(r,12,19)*10,n2=n1+ri(r,3,8),n3=ri(r,4,5)*40+ri(r,6,30),n4=ri(r,4,5)*50+ri(r,8,40);
    const F=[S2(n1,10,"Balıkçı balıklarını sepetlere koyacak. Hepsi için kaç sepet gerekir? Kutuya yaz.","Zihinden bölme","10'a bölerken sondaki sıfırı sil."),
      S2(n2,10,"Birkaç balık daha tuttu. Artan balıklar da sepete girecek. Şimdi kaç sepet gerekir?","Kalanlı bölme problemi","Artan balıklar için bir sepet daha gerekir."),
      S2(n3,40,"Sepetler büyüdü. Etiketine bak: bütün balıklar için en az kaç sepet gerekir?","Kalanlı bölme problemi","Önce kaç sepetin tam dolduğunu bul."),
      S2(n4,50,"Son av daha kalabalık, sepetler daha da büyük. Hiç balık açıkta kalmasın.","Kalanlı bölme problemi","Kalan balık varsa bir sepet daha ekle."),
      S2(140,20,"Her sepete 20 balık sığıyor. Hepsi için en az kaç sepet gerekir?","Kalanlı bölme problemi","Kalan varsa bir sepet daha.")];
    if(F.slice(0,4).some((f,i)=>skDenet(f,i,F)))continue;return F}throw new Error("balikci üretilemedi")}};
GOREV.balinatf="Balinanın kartını tamamla, sepetler tam dolsun";GOREV.balikci="Balıklar için kaç sepet gerekir, bul";
// aynı söz art arda gelmesin: tura göre ayrı yönerge ve bitiş sözü (boş olan eskisi gibi kalır)
const TUR_SOZ={"balikci": {"soz": ["", "Şimdi kaç sepet gerekir?", "En az kaç sepet?", "Kaç sepet yeter?"], "okSoz": ["", "Artan balıklar da sepete girdi!", "Bütün balıklar sepetlerde!", "Son av da yerleşti!"]}, "balinatf": {"soz": ["", "Sayıyı kutuya yaz.", "", "Sonucu kutuya yaz."], "okSoz": ["", "Yeni sepet de doldu!", "", "Son balıklar da sığdı!"]}};
Object.keys(TUR_SOZ).forEach(id=>{const u=OYUN[id].uret;OYUN[id].uret=function(){const F=u.apply(this,arguments);F.slice(0,4).forEach((f,i)=>{for(const k in TUR_SOZ[id])if(TUR_SOZ[id][k][i])f[k]=TUR_SOZ[id][k][i]});return F}});
/*sepet]*/

/*[dcozum*/
// =====================================================================================
// KABARCIK ÇÖZÜMLE (dcozum, dcozum4): zb5'ten alındı. Düzeltici 4: 3. tur ipucu turun parçasından; "≠" boşlukta ve zeminli etikette;
//    parça kabarcığının çapı sınırlı ("+" için boşluk); yazılar en az 13,2 birim; dcozum4'ün ekrandaki adı "Kabarcık Çözümle".
//    Büyük kabarcıktaki sayı parçalara ayrılmış ama sıfırları eksik. Çocuk parça kabarcığına dokunur: bir sıfır eklenir
//    (kabarcık büyür). Tamam'da parçalar birleşir; toplam hedefi tutmuyorsa turuncu kabarcıkta çıkan sayı görünür.
//    Turlar zincir: sıfırsız sayı → aynı sayının bir basamağı sıfır → aynı sayı başka türlü ayrılmış (17 onluk) → sıfırlı ve başka türlü.
// =====================================================================================
const DC={W:380,H:372,MY:178,
  yer(f,i){const n=f.par.length,ar=Math.min(96,340/n);return{x:190-(n-1)*ar/2+i*ar,y:222}},
  deg(f,S,i){return f.par[i]*Math.pow(10,S.z[i])},
  // kabarcığın boyu sayının DEĞERİNE göre sıralanır (küçük sayı küçük, büyük sayı büyük); üst sınır "+" için boşluk bırakır
  r(f,S,i){const n=f.par.length,cap=Math.min(96,340/n)/2-8,V=f.par.map((d,k)=>this.deg(f,S,k)),sira=[...new Set(V)].sort((a,b)=>a-b),alt=Math.min(20,cap-2),R={};let on=0;
    sira.forEach((v,k)=>{const t=bin(v),gerek=(t.length>4?t.length*3.9:t.length>3?t.length*4.2:t.length*5)+7;let r=Math.max(gerek,sira.length>1?alt+(cap-alt)*k/(sira.length-1):(alt+cap)/2);if(k&&r<on+1.5)r=on+1.5;r=Math.min(r,cap-(sira.length-1-k)*1.5);R[v]=on=r});return R[V[i]]},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.z=f.par.map(()=>0);S.kont=null;S.okT=null;S.kb=[];
    A.btn("↩ Sıfırları sil",()=>{if(S.locked||(S.kont&&!S.kont.bitti))return;S.z=f.par.map(()=>0);S.kont=null});
    A.btn("Tamam",()=>{if(S.locked||(S.kont&&!S.kont.bitti))return;if(S.z.every(q=>!q)){soyle(S,"Önce parçalara dokun, sıfırlarını ekle.");return}S.kont={t:S.t,top:f.par.reduce((a,_,i)=>a+this.deg(f,S,i),0),bitti:false}},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.kont&&!S.kont.bitti))return;for(let i=0;i<f.par.length;i++){const q=this.yer(f,i);if(Math.abs(p.x-q.x)<Math.max(24,340/f.par.length/2)&&Math.abs(p.y-q.y)<44){S.z[i]=(S.z[i]+1)%f.bas;S.kont=null;ses("pop");return}}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,kt=S.kont,a=azHareket()?.3:1;
    if(kt&&kt.bitti&&!ok&&!kilitli()&&S.t-kt.bitT>24){S.kont=null;return this.draw(x,S,A)} /* kilit açılınca parçalar çocuğun bıraktığı sıfırlarla yerine döner */
    if(kt&&!kt.bitti&&S.t-kt.t>44){kt.bitti=true;kt.bitT=S.t;if(kt.top===f.hedef){S.okT=S.t;S.lastOk=S.t;kabarcik(S,190,70,10);A.done()}else{soyle(S,"Parçalar "+bin(kt.top)+" etti. Büyük kabarcıkla hangi basamağı farklı?");A.fail()}}
    // hedef kabarcık
    const hr=46+Math.sin(S.t/23)*1.5*a;kbr(x,190,70,hr,ok?"rgba(140,233,154,.75)":"rgba(170,220,255,.65)");yaz(x,bin(f.hedef),190,71,f.hedef>9999?20:24,"#12324f","900");
    const u=kt?yum((S.t-kt.t)/36):0;
    // parça kabarcıkları: dokununca sıfır eklenir, büyür; Tamam'da birleşir
    f.par.forEach((d,i)=>{const q=this.yer(f,i),r=this.r(f,S,i),bx=q.x+(190-q.x)*u,by=q.y+Math.sin(S.t/20+i*1.7)*3*a*(1-u)+(this.MY-q.y)*u,t=bin(this.deg(f,S,i));
      if(kt&&u>=1)return;kbr(x,bx,by,r*(1-u*.3),"rgba(255,236,160,.7)");yaz(x,t,bx,by+1,t.length>4?13.2:t.length>3?14:17,"#3b2a05","900")});
    if(!kt)f.par.forEach((d,i)=>{if(i<f.par.length-1){const q=this.yer(f,i),q2=this.yer(f,i+1);yaz(x,"+",(q.x+q2.x)/2,222,16,"#fff","900")}});
    if(kt&&u>=1){const yn=ok?70+(this.MY-70)*clamp(1-(S.t-kt.t-44)/20,0,1):this.MY;if(!ok||yn>72){kbr(x,190,yn,40,ok?"rgba(140,233,154,.75)":"rgba(255,180,90,.8)");yaz(x,bin(kt.top),190,yn+1,kt.top>9999?17:21,ok?"#12324f":"#8a3b00","900")}if(!ok)hap(x,"≠",190,127,17,"rgba(15,35,70,.88)","#ffd8a8")}
    if(ok)hap(x,f.ozet,W/2,238,f.ozet.length>30?13.2:15,"#1f7a55","#fff");
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,ow:56,soz:sozSec(S,ok,"Parçalar tam "+bin(f.hedef)+" etti!",kt&&!kt.bitti?"Parçalar birleşiyor…":"Parçaya dokun: bir sıfır eklenir."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
// 3. turun ipucu o turun iki rakamlı parçasından üretilir (15 onluk 150 eder)
function dcIpucu(L){const p=L.find(q=>q.d>=10),ad=["birlik","onluk","yüzlük","binlik","on binlik"][p.z];return p.d+" "+ad+" "+bin(p.d*Math.pow(10,p.z))+" eder. Toplam yine aynı sayı olmalı."}
function dcGun(g){return function(r){const D=g===3?3:4,rak=()=>ri(r,1,9);
  const T=(hedef,par,bas,q,t,hint)=>{
    // doğru sıfır sayıları: parçalar hedefin soldan sağa ayrılışıdır (par sırası üreteçte biliniyor)
    return{hedef,par:par.map(p=>p.d),bas,cevZ:par.map(p=>p.z),ozet:bin(hedef)+" = "+par.slice().sort((a2,b2)=>b2.d*Math.pow(10,b2.z)-a2.d*Math.pow(10,a2.z)).map(p=>bin(p.d*Math.pow(10,p.z))).join(" + "),a:"cozum-"+hedef+"-"+par.map(p=>p.d).join("."),t,q,hint,ansTxt:"",celebMs:2600}};
  const ayir=n=>{const s2=String(n),L=[];s2.split("").forEach((c,i)=>{if(c!=="0")L.push({d:+c,z:s2.length-1-i})});return L};
  const baska=n=>{const s2=String(n);for(let i=0;i<s2.length-1;i++){if(+s2[i]>=1&&+s2[i+1]<=8){const L=[];s2.split("").forEach((c,k)=>{const z=s2.length-1-k;if(k===i){if(+c>1)L.push({d:+c-1,z})}else if(k===i+1)L.push({d:10+ +c,z});else if(c!=="0")L.push({d:+c,z})});return L}}return null};
  for(let dnm=0;dnm<200;dnm++){const dg=[...Array(D)].map(rak);if(new Set(dg).size<D)continue;const n1=+dg.join(""),zi=ri(r,1,D-1),dg2=dg.slice();dg2[zi]=0;const n2=+dg2.join("");
    const b3=baska(n1),n4=g===3?n2:+(dg2.join("")+rak()),b4=baska(n4);if(!b3||!b4)continue;const n5=+[...Array(D)].map(rak).join("");
    const F=[T(n1,karis(r,ayir(n1)),D,"Büyük kabarcıktaki sayı parçalara ayrıldı ama sıfırlar eksik. Parçalara dokun, sıfırlarını tamamla.","Basamak değeri","Her rakam bulunduğu basamağın değerini taşır: yüzlükte iki sıfır vardır."),
      T(n2,karis(r,ayir(n2)),D,"Aynı sayının bir basamağı sıfır oldu. Parçaların sıfırlarını yeniden ayarla.","Sıfırlı basamak","Sıfır olan basamağın parçası yok. Öbür parçalar yerinde kalır."),
      T(n1,karis(r,b3),D,"İlk sayı bu kez başka türlü ayrıldı: bir parça iki rakamlı. Sıfırları tamamla.","Farklı ayırma",dcIpucu(b3)),
      T(n4,karis(r,b4),String(n4).length,"Son kabarcık hem sıfırlı hem başka türlü ayrılmış. Parçaların toplamı sayıyı versin.","Farklı ayırma","Önce en büyük parçayı ayarla, sonra kalanı düşün."),
      T(n5,karis(r,ayir(n5)),D,"Parçalara dokunup sıfır ekle. Toplamları büyük kabarcıktaki sayıyı versin.","Basamak değeri","Her rakam bulunduğu basamağın değerini taşır.")];
    F.forEach(f=>{f.ansTxt=f.ozet});return F}
  throw new Error("dcozum üretilemedi")}}
OYUN.dcozum={sinif:3,uret:dcGun(3),spec:F=>Object.assign({},DC,{bg:denizBg})};OYUN.dcozum4={sinif:4,uret:dcGun(4),spec:F=>Object.assign({},DC,{bg:denizBg})};
GOREV.dcozum="Parça kabarcıklarının sıfırlarını tamamla";GOREV.dcozum4="Parça kabarcıklarının sıfırlarını tamamla";
// dcozum4: sahnede batık ve hazine yok, yalnız kabarcık var; ekrandaki ad sahneye uysun
if(typeof setFor==="function"){const _sfC=setFor;setFor=function(m,g){const L=_sfC.apply(this,arguments);try{if(+m===1&&+g===4&&Array.isArray(L)&&!Z.kapali.dcozum4)L.forEach(q=>{if(q&&q.id==="dcozum4")q.name="Kabarcık Çözümle"})}catch(e){}return L}}
/*dcozum]*/

// =====================================================================================
// 1) AHTAPOT DİZİSİ (dizi, 1 Ocak): Ahtapot korosu. Konu aynı (çarpma, dizi modeli); sıra boyama ve işlem kalktı.
//    - ahtapotlar kumda onarlı sıralarla bekler; çocuk koro sahnesini sarı toptan ÇEKEREK büyütür (sağa: her sıradaki yer, yukarı: sıra)
//    - Tamam'da koro sahneye çıkar. Sahne tam yetiyorsa sıra sıra dolar, her sıranın yanında o ana kadarki sayı yazar (5, 10, 15 …)
//    - yer azsa ahtapotlar kumda kalır; çoksa koro aralıklı durur, boş yerler turuncu yanar (dolan sıra sayısı okunamaz, yan sayı yazmaz)
//    - yanlışta fark sayısı söylenmez; kilit açılınca koro kuma iner, sahne turun başındaki boya döner (Denetçi 2 ve COZUM_LISTESI 1–2)
//    - turlar bağlı: koro → en az iki sıralık yeni (yeşil) ahtapot geldi → aynı koro başka genişlikte sahnede → büyük koro
// =====================================================================================
const DZ_YENI="yesil"; // koroya sonradan katılan ahtapotların rengi (2. turun sözünde "yeşil" geçer; sonraki turlarda aynı koro aynı renklerle sürer)
const DZ={W:380,H:372,bg:denizBg,X0:24,Y0:212,cw:34,rh:27,maxC:9,maxR:7,
  yer(c,i){return{x:this.X0+((i%c)+.5)*this.cw,y:this.Y0-8-Math.floor(i/c)*this.rh}},
  bek(i){return{x:22+(i%10)*25+(i%10>4?17:0),y:241+Math.floor(i/10)*22}}, /* sıra daraltıldı: son ahtapot ve halkası tabeladan ayrı */
  kul(R,C){return{x:this.X0+C*this.cw+4,y:this.Y0-9-(R-1)*this.rh-17}},
  hiz(f){return{sira:Math.min(20,Math.round(110/Math.max(1,Math.ceil(f.n/3)))+10),kol:2,sur:22}},
  // koro yerleşimi: i. ahtapotun sahnedeki yeri. Yer tam yetiyorsa (ya da azsa) sıra sıra; yer fazlaysa aralıklı
  kon(n,yn){return[...Array(Math.min(n,yn))].map((_,i)=>yn>n?Math.floor((i+.5)*yn/n):i)},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.R=f.bas[0];S.C=f.bas[1];S.dok=false;S.cek=null;S.an=null;S.don=null;S.okT=null;S.gel=S.t;
    A.btn("↩ Sıfırla",()=>{if(S.locked||(S.an&&!S.an.bitti))return;this.topla(S);S.R=f.bas[0];S.C=f.bas[1];S.dok=false});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(!S.dok){soyle(S,"Önce sarı topu çek, sahneyi büyüt.");return}S.don=null;S.an={t0:S.t,R:S.R,C:S.C,bitti:false,K:this.kon(f.n,S.R*S.C),tam:S.C===f.p&&S.R*S.C===f.n}},"")},
  topla(S){if(S.an){S.don={t0:S.t,C:S.an.C,K:S.an.K||[]};S.an=null}},
  boyut(S,R,C){R=clamp(R,1,this.maxR);C=clamp(C,1,this.maxC);if(R===S.R&&C===S.C)return;this.topla(S);S.R=R;S.C=C;S.dok=true;S.msg=null;ses("pop");mesajSil()},
  down(p,S,A){if(S.locked||(S.an&&!S.an.bitti))return;const k=this.kul(S.R,S.C);
    if(Math.hypot(p.x-k.x,p.y-k.y)<34){S.cek={dx:p.x-k.x,dy:p.y-k.y};return}
    if(p.y<this.Y0+4&&p.x<this.X0+this.maxC*this.cw+14){S.cek={dx:0,dy:0};this.boyut(S,Math.floor((this.Y0-8-p.y)/this.rh)+1,Math.floor((p.x-this.X0)/this.cw)+1);S.cek=null}
    else soyle(S,"Sarı topu tut ve çek.")},
  move(p,S,A){if(!S.cek||S.locked)return;const hx=p.x-S.cek.dx,hy=p.y-S.cek.dy;this.boyut(S,Math.round((this.Y0-9-17-hy)/this.rh)+1,Math.round((hx-4-this.X0)/this.cw))},
  up(p,S){S.cek=null},
  basamak(x,R,C,f,S){const X=this.X0-4,w=C*this.cw+8;x.save();x.fillStyle="rgba(20,40,60,.25)";x.beginPath();x.ellipse(X+w/2,this.Y0+4,w/2+6,6,0,0,PI2);x.fill();
    for(let i=R-1;i>=0;i--){const y=this.Y0-8-i*this.rh,h=i?this.rh+4:12;const g=x.createLinearGradient(0,y,0,y+h);g.addColorStop(0,i%2?"#c98a4e":"#b87842");g.addColorStop(1,i%2?"#a96d38":"#96602f");x.fillStyle=g;x.beginPath();x.roundRect(X,y-3,w,h,3);x.fill();
      x.fillStyle=i%2?"#f1c78d":"#e8b877";x.beginPath();x.roundRect(X,y-4,w,8,4);x.fill();
      for(let j=0;j<C;j++){x.fillStyle="#fff7dc";x.strokeStyle="rgba(120,75,30,.75)";x.lineWidth=1.2;x.beginPath();x.ellipse(this.X0+(j+.5)*this.cw,y,11,3.4,0,0,PI2);x.fill();x.stroke()}}
    x.restore()},
  tabela(x,f,S){const sal=S.an&&S.an.bitti&&!S.locked&&S.an.C!==f.p?Math.sin(S.t/4)*2.5:0,b={x:295+sal,y:234,w:74,h:60};x.save();x.fillStyle="rgba(60,50,30,.22)";x.beginPath();x.ellipse(332,314,16,4,0,0,PI2);x.fill();x.fillStyle="#8a5a2b";x.fillRect(328,290,8,24);x.restore();kart(x,b,"",12,{bg:"#fff6dc",line:sal?"#ff7a1a":"#8a5a2b",lw:3});
    yaz(x,"her sırada",b.x+b.w/2,b.y+14,12.6,"#6b4420","800");yaz(x,f.p,b.x+b.w/2-13,b.y+39,26,"#22314d","900");spr(x,"hr_octopus",b.x+b.w/2+15,b.y+39,24,{renk:"mavi"})},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,a=azHareket()?.35:1,q=this.hiz(f);
    // yanlıştan sonra kilit açılınca sahne turun başına döner: koro kuma iner, sahne ilk boyuna gelir (sayılacak hiçbir şey kalmaz)
    if(S.an&&S.an.bitti&&!ok&&kilitGecti(S.an,S)){this.topla(S);S.R=f.bas[0];S.C=f.bas[1];S.dok=false;S.cek=null}
    const an=S.an;
    kum(x,W,212,H-212);
    const R=an?an.R:S.R,C=an?an.C:S.C,yn=R*C,cik=Math.min(f.n,yn),K=an?an.K:null;
    // Tamam: koro yerleşir, sonra denetlenir
    if(an&&!an.bitti){const son=(cik?Math.floor(K[cik-1]/C)+1:0)*q.sira+C*q.kol+q.sur+10;if(S.t-an.t0>son){an.bitti=true;an.bitT=S.t;an.eksik=Math.max(0,f.n-yn);an.bos=Math.max(0,yn-f.n);
        if(an.tam){S.okT=S.t;S.nota=S.t;S.lastOk=S.t;A.done()}
        else{soyle(S,C!==f.p?"Tabelada bir sıra için kaç ahtapot yazıyor?":an.eksik?"Yer bulamayan ahtapotlar kaç sıra daha doldurur?":"Her sırada kaç ahtapot var? Tabelaya bak.");A.fail() /* fark sayısı söylenmez */}}}
    this.basamak(x,R,C,f,S);this.tabela(x,f,S);
    // boş kalan ya da fazla olan yerler turuncu
    if(an&&an.bitti&&!ok){const yan=.55+.45*Math.sin(S.t/8);x.save();x.lineWidth=2.6;const dolu=new Set(K);for(let i=0;i<yn;i++){const kol=i%C,fazla=C>f.p&&kol>=f.p;if(!dolu.has(i)||fazla){const p=this.yer(C,i);x.strokeStyle="rgba(255,122,26,"+yan+")";x.fillStyle="rgba(255,150,50,.55)";x.beginPath();x.ellipse(p.x,p.y,11.5,5,0,0,PI2);x.fill();x.stroke()}}
      if(C>f.p){x.strokeStyle="rgba(255,122,26,"+yan+")";x.fillStyle="rgba(255,150,50,.22)";x.lineWidth=3;x.beginPath();x.roundRect(this.X0+f.p*this.cw+1,this.Y0-8-(R-1)*this.rh-28,(C-f.p)*this.cw,(R-1)*this.rh+36,8);x.fill();x.stroke()}
      if(C<f.p){x.setLineDash([5,4]);x.strokeStyle="rgba(255,122,26,"+yan+")";for(let i=0;i<R;i++)x.strokeRect(this.X0+C*this.cw+7,this.Y0-8-i*this.rh-22,(f.p-C)*this.cw-4,23)}x.restore()}
    // ahtapotlar (arkadaki sıra önce çizilir)
    const sirali=[...Array(f.n).keys()].sort((u,v)=>{const pu=an&&u<cik?Math.floor(K[u]/C):-1,pv=an&&v<cik?Math.floor(K[v]/C):-1;return pv-pu||u-v});
    let gorunen=0;
    sirali.forEach(i=>{const b=this.bek(i);let px=b.x,py=b.y,s=26,rot=0;
      if(i>=f.once){const u=yum((S.t-S.gel-(i-f.once)*2)/40);px+=(1-u)*260}
      py-=Math.max(0,Math.sin(S.t/14+i*1.9))*2.4*a;
      if(an&&i<cik){const kp=K[i],u=clamp((S.t-an.t0-Math.floor(kp/C)*q.sira-(kp%C)*q.kol)/q.sur,0,1),k=yum(u),y=this.yer(C,kp);px=b.x+(y.x-b.x)*k;py=b.y+(y.y+2-b.y)*k-Math.sin(k*Math.PI)*28;if(u>=1){gorunen++;if(ok){const z=S.t-S.okT;py-=Math.abs(Math.sin(z/9+(i%C)*.35))*4.5*a;rot=Math.sin(z/9+Math.floor(i/C))*.1*a}}}
      else if(an&&an.bitti&&!ok){py-=Math.abs(Math.sin(S.t/6+i))*6;x.save();x.strokeStyle="#ff7a1a";x.lineWidth=2.4;x.beginPath();x.arc(px,b.y-11,14.5,0,PI2);x.stroke();x.restore()}
      else if(S.don){const k=1-yum((S.t-S.don.t0)/18);if(k>0&&i<S.don.K.length){const y=this.yer(S.don.C,S.don.K[i]);px=b.x+(y.x-b.x)*k;py=b.y+(y.y-b.y)*k}}
      sprG(x,"hr_octopus",px,py,s,{rot,renk:i>=f.yesil?DZ_YENI:"mavi"})});
    // notalar: koronun üstünde ve sayı sütununun solunda yükselir; sayılar sonra çizilir, üstte kalır
    if(ok){const z=S.t-S.okT,nn=Math.min(5,Math.max(2,C)),sw=C*this.cw,y0=this.Y0-8-(R-1)*this.rh-24,yuk=clamp(y0-16,6,50);for(let i=0;i<nn;i++){const u=((z+i*24)%120)/120;spr(x,i%2?"e_1f3b6":"e_1f3b5",clamp(this.X0+(i+.5)*sw/nn+Math.sin(z/18+i)*6,this.X0+12,this.X0+sw-10),Math.max(15,y0-u*yuk),24,{al:1-u})}}
    // sahne tam yettiyse: her sıra dolunca o ana kadarki sayı (yanlışta yazmaz)
    if(an&&an.tam)for(let i=0;i<Math.ceil(cik/C);i++){const dolan=Math.min(cik,(i+1)*C);if(S.t-an.t0<i*q.sira+C*q.kol+q.sur)continue;const y=this.Y0-8-i*this.rh-10;hap(x,String(dolan),this.X0+C*this.cw+22,y,14,ok?"#1f7a55":"rgba(10,40,80,.72)","#fff")}
    // çekme topu
    if(!an){const k=this.kul(S.R,S.C),n=S.cek?1.12:1+Math.sin(S.t/12)*.06*a;x.save();x.strokeStyle="rgba(255,212,59,.55)";x.lineWidth=3;x.beginPath();x.arc(k.x,k.y,18+(S.dok?0:4+Math.sin(S.t/12)*4),0,PI2);x.stroke();
      const g=x.createRadialGradient(k.x-5,k.y-6,2,k.x,k.y,17*n);g.addColorStop(0,"#fff6c9");g.addColorStop(.5,"#ffd43b");g.addColorStop(1,"#e0a100");x.fillStyle=g;x.beginPath();x.arc(k.x,k.y,16*n,0,PI2);x.fill();x.strokeStyle="#8a5a00";x.lineWidth=1.5;x.stroke();
      x.strokeStyle="#5b3a00";x.lineWidth=3.2;x.lineCap="round";x.lineJoin="round";x.beginPath();x.moveTo(k.x-7,k.y+7);x.lineTo(k.x+7,k.y-7);x.moveTo(k.x,k.y-7.5);x.lineTo(k.x+7.5,k.y-7.5);x.lineTo(k.x+7.5,k.y);x.stroke();x.restore()}
    if(ok){const z=S.t-S.okT;hap(x,f.ozet,W/2,264,24,"#1f7a55","#fff")}
    kabarcikCiz(x,S);
    serit0(x,W,H,{ow:54,soz:sozSec(S,ok,"Koro tamam, herkes yerinde!",an&&!an.bitti?"Koro sahneye çıkıyor…":!S.dok?"Sarı topu tut ve çek.":"Her sırada "+S.C+" yer oldu."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function dzTur(R,C,o){const n=R*C;return Object.assign({n,p:C,once:n,yesil:n,bas:[1,2],a:"dizi-"+n+"-"+C,ansTxt:"sahne "+R+" sıra, her sırada "+C+": "+n+" ahtapot",ozet:R+" × "+C+" = "+n,t:"Çarpma, dizi",celebMs:3400},o)}
OYUN.dizi={sinif:3,spec:F=>Object.assign({},DZ),denet(f,i,F){const R=f.n/f.p;return R%1||R<2||R>7||f.p>9||f.n>40?"boy "+f.n+"/"+f.p:i&&i<4&&f.p===F[i-1].p&&f.n===F[i-1].n?"aynı":f.once>f.n?"önce":i<4&&f.bas[0]===R?"sıra sayısı hazır":i===1&&f.n-f.once<2*f.p?"tek çentik":i===1&&(f.bas[1]!==f.p||f.bas[0]*f.p!==f.once)?"2. tur başı":null},uret(r){
  // [a1,b1,d]: ilk koro a1 sıra × b1; 2. turda d sıralık (d ≥ 2) yeni ahtapot katılır: topu tek çentik çekmek yetmez
  const [a1,b1,d]=sec(r,[[2,5,2],[2,6,2],[2,6,3],[2,7,2],[2,7,3],[3,5,3],[3,6,2],[3,7,2]]),r2=a1+d,n2=r2*b1;
  const c3=sec(r,[4,5,6,7,8,9].filter(c=>c!==b1&&n2%c===0&&n2/c<=7&&n2/c>=2)),r3=n2/c3;
  const [a4,c4]=sec(r,[[4,6],[3,8],[3,9],[4,7],[5,6],[6,5],[4,8],[5,7],[7,5],[4,9],[6,6],[5,8]].filter(q=>q[0]*q[1]>n2+3&&q[0]*q[1]<=Math.min(40,n2+14)&&q[1]!==b1&&q[1]!==c3&&q[0]!==r3)); // q[0]!==r3: yalnız genişliği tabelaya uydurmak yetmesin
  return[
    dzTur(a1,b1,{q:"Koroda her sırada "+b1+" ahtapot duracak. Sarı topu çek: herkese yer olsun, boş yer kalmasın.",hint:"Ahtapotları "+ek(b1,"er")+" say. Kaç sıra gerekir?"}),
    dzTur(r2,b1,{once:a1*b1,yesil:a1*b1,bas:[a1,b1],q:"Koroya yeşil ahtapotlar katıldı. Her sırada yine "+b1+" ahtapot olsun. Sahneyi büyüt.",hint:"Yeşil ahtapotları "+ek(b1,"er")+" say: kaç sıra daha dolar?"}),
    dzTur(r3,c3,{yesil:a1*b1,bas:[r2,b1],q:"Aynı koro "+(c3<b1?"dar":"geniş")+" bir sahneye geçti: her sırada "+c3+" ahtapot. Sahneyi yeniden kur.",hint:"Sıra "+(c3<b1?"kısaldı":"uzadı")+". Aynı ahtapotlar için sıra sayısı artar mı, azalır mı?"}),
    dzTur(a4,c4,{once:n2,yesil:a1*b1,bas:[r3,c3],q:"Koro iyice büyüdü. Her sırada "+c4+" ahtapot dursun. Herkese tam bir yer hazırla.",hint:"Onarlı sıralardan toplamı bul. Sonra "+ek(c4,"er")+" say."}),
    dzTur(4,6,{q:"Son koro: her sırada 6 ahtapot. Sahneyi çek, herkese yer olsun.",hint:"Altışar say."})]}};
GOREV.dizi="Koro sahnesini çekerek büyüt, her ahtapota bir yer hazırla";
// =====================================================================================
// 7) MERCAN EŞLEŞTİR (mercanes, 29 Ocak): konu aynı (çarpım tablosu, bölme). İşlemi sonucuyla eşleme kalktı.
//    - karanlık mağara: iki deniz anası el ele verince sayılarının çarpımı kadar ışık yakar. Her mercan tam 24 ışık ister
//    - çocuk aynı çarpımı veren çiftleri bulur (3 ile 8, 4 ile 6, 2 ile 12); her sayının tek eşi vardır, sonuçlar yazmaz
//    - Tamam'da ışıklar sıra sıra yanar (3 sıra 8 = 24): eksik ya da fazla yanan mercan turuncu kalır, sayısı yazar; hepsi doğruysa mağara aydınlanır
//    - Düzeltici 4 (Denetçi 2, madde 5): her turda eşi OLMAYAN şaşırtıcı deniz anaları var (açıkta kalırlar); sayıları büyüklük sırasına dizip
//      eşlemek hiçbir turda tutmaz (üreteçte dört sıralama kalıbı sınanır). Yanlışta sayı söylenmez, ışık sayısı yazmaz; çiftler kendiliğinden ayrılır
//    - turlar bağlı: çarpımı 12 → iki katı 24 → bölümü 4 olan çiftler (24 ile 6 yine burada) → büyük sayılarla bölme
// =====================================================================================
const MC={W:380,H:372,bg:denizBg,
  mx(f,k){return f.cift===2?[104,276][k]:[66,190,314][k]},
  ev(f,i){const n=f.say.length;if(n>=7)return i<4?{x:[50,143,237,330][i],y:78}:{x:[96,190,283][i-4],y:129};return{x:[[50,162,274],[106,218,330]][Math.floor(i/3)][i%3],y:[78,129][Math.floor(i/3)]}},
  // alt sırada eşsiz bekleyen deniz anası, altına bir çift kurulursa üst sıradaki boş yere çıkar (çiftin üstüne binmez)
  tasin(f,S){const es=i=>S.c.some(c=>c&&c.includes(i)),T={},bos=f.say.map((v,i)=>i).filter(i=>es(i)&&this.ev(f,i).y<100).map(i=>this.ev(f,i));
    f.say.forEach((v,i)=>{if(es(i))return;const e=this.ev(f,i);if(e.y<100)return;if(!S.c.some((c,k)=>c&&Math.abs(this.mx(f,k)-e.x)<64))return;if(!bos.length)return;bos.sort((p,q)=>Math.abs(p.x-e.x)-Math.abs(q.x-e.x));T[i]=bos.shift()});return T},
  yer(f,S,i){const k=S.c.findIndex(c=>c&&c.includes(i));if(k<0){const e=this.tasin(f,S)[i]||this.ev(f,i);return S.locked&&S.okT!=null?{x:e.x<190?-70:450,y:e.y}:e} /* doğruda eşi olmayanlar yüzüp gider */const s=S.c[k][0]===i?-1:1;return{x:this.mx(f,k)+s*27,y:182}},
  hucre(f){const n=Math.max(...f.cozum.map(c=>f.bol?Math.min(f.say[c[0]],f.say[c[1]]):Math.max(f.say[c[0]],f.say[c[1]]))),m=f.bol?f.hedef:Math.max(...f.cozum.map(c=>Math.min(f.say[c[0]],f.say[c[1]])));return Math.min(12,(f.cift===2?150:112)/n,56/m)},
  // bir çiftin yaktığı ışıklar: sıra, sütun, toplam, artan
  isik(f,c){const p=f.say[c[0]],q=f.say[c[1]],kc=Math.min(p,q),by=Math.max(p,q);if(!f.bol)return{r:kc,s:by,n:p*q,ok:p*q===f.hedef,art:0};const r=Math.floor(by/kc),art=by%kc;return{r,s:kc,n:by,ok:!art&&r===f.hedef,art}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.an=null;S.c=Array(f.cift).fill(null);S.sec=null;S.sur=null;S.P={};S.iz=0;S.par=0;
    A.btn("↩ Ayır",()=>{if(S.locked||(S.an&&!S.an.bitti))return;S.c=S.c.map(()=>null);S.sec=null;S.an=null;S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.locked||(S.an&&!S.an.bitti))return;if(S.c.some(c=>!c)){soyle(S,"Önce her mercana bir çift ver.");return}S.sec=null;S.msg=null;S.an={t0:S.t,bitti:false}},"")},
  bul(p,S){let en=null,d=34;S.f.say.forEach((v,i)=>{const q=S.P[i];if(!q)return;const m=Math.hypot(q.x-p.x,q.y-p.y);if(m<d){d=m;en=i}});return en},
  esle(S,i,j){if(i===j)return;S.an=null;S.msg=null;S.c=S.c.map(c=>c&&(c.includes(i)||c.includes(j))?null:c);const k=S.c.indexOf(null);if(k<0){soyle(S,"Mercanların hepsinde çift var. Önce bir çifti ayır.");S.sec=null;return}S.c[k]=[i,j];S.sec=null;ses("pop");mesajSil();const x0=this.mx(S.f,k);kabarcik(S,x0,180,6)},
  down(p,S,A){if(S.locked||(S.an&&!S.an.bitti))return;const i=this.bul(p,S);if(i==null){S.sec=null;soyle(S,"Bir denizanasına dokun, sonra eşine.");return}S.sur={i,x:p.x,y:p.y,x0:p.x,y0:p.y,cek:false}},
  move(p,S){if(!S.sur)return;S.sur.x=p.x;S.sur.y=p.y;if(Math.hypot(p.x-S.sur.x0,p.y-S.sur.y0)>12)S.sur.cek=true},
  up(p,S,A){const q=S.sur;S.sur=null;if(!q||S.locked)return;if(q.cek){const j=this.bul(p,S);if(j!=null&&j!==q.i)this.esle(S,q.i,j);return}
    const k=S.c.findIndex(c=>c&&c.includes(q.i));if(S.sec!=null&&S.sec!==q.i){this.esle(S,S.sec,q.i);return}
    if(k>=0){S.c[k]=null;S.an=null;S.msg=null;S.sec=null;ses("pop");return}S.sec=S.sec===q.i?null:q.i;S.msg=null;ses("pop")},
  bag(x,ax,ay,bx,by,t,col){x.save();x.strokeStyle=col;x.lineWidth=7;x.globalAlpha=.35;x.lineCap="round";const e=(k)=>{x.beginPath();x.moveTo(ax,ay);const n=8,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1;for(let i=1;i<n;i++){const u=i/n,w=Math.sin(i*2.1+t/3+k)*4.5;x.lineTo(ax+dx*u-dy/L*w,ay+dy*u+dx/L*w)}x.lineTo(bx,by);x.stroke()};e(0);x.globalAlpha=1;x.lineWidth=2.6;x.strokeStyle="#fffbe0";e(0);x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,an=S.an,a=azHareket()?.35:1,z=ok?S.t-S.okT:0,cs=this.hucre(f),SR=34;
    if(an&&!an.bitti&&S.t-an.t0>f.cift*SR+26){an.bitti=true;an.bitT=S.t;an.kotu=S.c.map((c,k)=>this.isik(f,c).ok?-1:k).filter(k=>k>=0);if(!an.kotu.length){S.okT=S.t;S.lastOk=S.t;A.done()}}
    // yanlış: turuncu ışıklar kısa süre görünür (sayı yazmaz), sonra bütün çiftler ayrılır; kilit süresince sayılacak bir şey kalmaz
    if(an&&an.bitti&&!ok&&an.kotu.length&&S.t-an.bitT>85){soyle(S,f.bol?"Küçük bir sayı seç: "+f.hedef+" ile çarpınca kaç eder?":"Bir sayı seç: "+f.hedef+" olması için kaçla çarparsın?");S.c=S.c.map(()=>null);S.sec=null;S.an=null;A.fail()}
    const yanan=an?S.c.filter((c,k)=>c&&this.isik(f,c).ok&&S.t-an.t0>k*SR+22).length:0;S.par+=(((ok?1.25:yanan/f.cift*.6))-S.par)*.06;
    // karanlık mağara: mercanlar yandıkça aydınlanır
    x.save();x.fillStyle="rgba(6,16,48,"+clamp(.74-S.par*.62,0,1)+")";x.fillRect(0,0,W,H);x.restore();
    x.save();x.fillStyle="#3b3350";x.globalAlpha=clamp(1-S.par*.35,.55,1);x.beginPath();x.moveTo(0,0);for(let i=0;i<=19;i++)x.lineTo(i*20,14+Math.abs(Math.sin(i*1.9))*16+(i<2||i>17?26:0));x.lineTo(W,0);x.closePath();x.fill();x.beginPath();x.moveTo(0,0);for(let i=0;i<=15;i++)x.lineTo(6+Math.abs(Math.sin(i*1.3))*11,i*20);x.lineTo(0,300);x.closePath();x.fill();x.beginPath();x.moveTo(W,0);for(let i=0;i<=15;i++)x.lineTo(W-6-Math.abs(Math.sin(i*1.7+1))*11,i*20);x.lineTo(W,300);x.closePath();x.fill();x.restore();
    kum(x,W,298,H-298);x.save();x.fillStyle="rgba(6,16,48,"+clamp(.42-S.par*.42,0,1)+")";x.fillRect(0,296,W,24);x.restore();
    // istek tabelası
    {const t=f.bol?"bölümü ":"çarpımı ",b={x:W/2-72,y:5,w:144,h:33};x.save();x.strokeStyle="#8d6a3f";x.lineWidth=2.5;[b.x+20,b.x+b.w-20].forEach(q=>{x.beginPath();x.moveTo(q,0);x.lineTo(q,b.y+3);x.stroke()});x.restore();kart(x,b,"",12,{bg:ok?"#e6fff3":"#fff6dc",line:ok?"#1f7a55":"#8a5a2b",lw:3});yaz(x,t,b.x+52,b.y+17,16,"#6b4420","900");yaz(x,f.hedef,b.x+110,b.y+17,24,ok?"#1f7a55":"#d9480f","900")}
    // mercanlar ve yaktıkları ışıklar
    for(let k=0;k<f.cift;k++){const X=this.mx(f,k),c=S.c[k],q=c&&this.isik(f,c),t=an&&c?S.t-an.t0-k*SR:-1,iyi=q&&q.ok&&t>22,kotu=an&&an.bitti&&!ok&&an.kotu.includes(k);
      if(iyi){x.save();const g=x.createRadialGradient(X,268,4,X,268,74);g.addColorStop(0,"rgba(255,226,120,.6)");g.addColorStop(1,"rgba(255,226,120,0)");x.fillStyle=g;x.beginPath();x.arc(X,268,74,0,PI2);x.fill();x.restore()}
      sprG(x,"hr_coral",X-38,309,34,{al:iyi?1:.42});sprG(x,"hr_coral",X+38,309,34,{flip:true,al:iyi?1:.42});
      x.save();x.fillStyle=iyi?"#f0a35a":kotu?"#a85a2a":"#55506e";x.beginPath();x.ellipse(X,306,30,7,0,0,PI2);x.fill();x.restore();
      if(t>0){const gor=clamp(t/22,0,1),top=q.r*q.s+q.art,w=q.s*cs,x0=X-w/2,y0=300-cs*.5;let i=0;const satir=q.r+(q.art?1:0),obek=top>40?3:0,bx=obek*Math.floor((q.s-1)/5),by2=obek*Math.floor((satir-1)/5),olc=Math.min(1,(70-by2)/(satir*cs),((f.cift===2?164:118)-bx)/(q.s*cs)),ch=cs*olc;x.save();for(let r=0;r<satir;r++){const m=r<q.r?q.s:q.art;for(let s=0;s<m;s++){if(i++>gor*top)break;const px=X-(q.s*ch+bx)/2+(s+.5)*ch+obek*Math.floor(s/5),py=y0-(r+.5)*ch+ch*.5-obek*Math.floor(r/5),fz=r>=q.r;x.fillStyle=fz?"#ff7a1a":kotu?"#ffb067":r%2?"#ffe27a":"#fff2b0";x.shadowColor=kotu?"#ff7a1a":"#ffd43b";x.shadowBlur=iyi?7:3;x.beginPath();x.arc(px,py,ch*.4,0,PI2);x.fill()}}x.restore();
        if(gor>=1&&ok){const s=f.bol?q.r+" sıra":String(q.n);hap(x,s,X,Math.max(219,y0-satir*ch-by2-11),14,"#1f7a55","#fff")}}
      else if(!c){x.save();x.setLineDash([5,5]);x.strokeStyle="rgba(255,255,255,.42)";x.lineWidth=2;x.beginPath();x.roundRect(X-52,165,104,48,16);x.stroke();x.restore()}}
    // seçili ya da çekilen bağ
    if(S.sur&&S.sur.cek){const q=S.P[S.sur.i];this.bag(x,q.x,q.y+4,S.sur.x,S.sur.y,S.t,"#ffe27a")}
    // deniz anaları
    f.say.forEach((v,i)=>{const h=this.yer(f,S,i);let q=S.P[i];if(!q)q=S.P[i]={x:h.x,y:h.y};q.x+=(h.x-q.x)*.15;q.y+=(h.y-q.y)*.15});
    S.c.forEach((c,k)=>{if(!c)return;const p=S.P[c[0]],q=S.P[c[1]],kotu=an&&an.bitti&&!ok&&an.kotu.includes(k);this.bag(x,p.x,p.y+13,q.x,q.y+13,S.t+k*9,kotu?"#ff7a1a":"#ffe27a")});
    f.say.forEach((v,i)=>{if(S.P[i].x<-48||S.P[i].x>W+48)return;const q=S.P[i],es=S.c.some(c=>c&&c.includes(i)),se=S.sec===i||(S.sur&&S.sur.i===i),k=S.c.findIndex(c=>c&&c.includes(i)),kotu=an&&an.bitti&&!ok&&an.kotu.includes(k),yz=se?0:Math.sin(S.t/19+i*1.4)*(es?2:4)*a,nab=1+Math.sin(S.t/11+i*1.4)*.04*a;
      if(se){x.save();x.strokeStyle="#ffd43b";x.lineWidth=3.5;x.beginPath();x.arc(q.x,q.y+2,33,0,PI2);x.stroke();x.restore()}
      spr(x,"hr_jellyfish",q.x+(kotu?Math.sin(S.t/3+i)*2.2:0),q.y-4+yz-(ok?Math.abs(Math.sin(z/8+i))*4*a:0),58,{renk:"pembe",yon:"h",sx:nab,sy:2-nab});
      const by=q.y+18+yz-(ok?Math.abs(Math.sin(z/8+i))*4*a:0),w=v>9?33:28;x.save();x.fillStyle=kotu?"#ffe3cc":"#fff";x.strokeStyle=kotu?"#e8590c":"#a21caf";x.lineWidth=2.4;x.beginPath();x.roundRect(q.x-w/2,by-12,w,24,11);x.fill();x.stroke();x.restore();yaz(x,v,q.x,by+1,18,"#5b1160","900")});
    if(ok){S.c.forEach((c,k)=>{const u=f.say[c[0]],v=f.say[c[1]],by=Math.max(u,v),kc=Math.min(u,v),t=f.bol?by+" ÷ "+kc+" = "+f.hedef:kc+" × "+by+" = "+f.hedef;hap(x,t,this.mx(f,k),f.cift===2?112:92+(k===1?0:0),f.cift===2?18:15,"#1f7a55","#fff")});
      [0,1,2,3].forEach(i=>{const u=((z*1.5+i*120)%520)/520,sg=i%2===0;spr(x,"hr_fish",sg?-24+u*(W+48):W+24-u*(W+48),[60,132,148,66][i]+Math.sin(z/14+i)*5,26,{renk:["sari","turuncu","mavi","yesil"][i],flip:sg,yon:"w"})})}
    kabarcikCiz(x,S);
    serit0(x,W,H,{ow:54,soz:sozSec(S,ok,"Mağara aydınlandı!",an&&!an.bitti?"Işıklar yanıyor…":S.sec!=null?"Şimdi eşine dokun.":S.c.every(c=>c)?"Her mercanın çifti var.":"Önce denizanasına, sonra eşine dokun."),mood:ok?"wow":"happy",hop:z})}};
// geçerli eşlemeler: `adet` ayrık çift (şaşırtıcı sayılar açıkta kalır)
function mcEsler(say,hedef,bol,adet){const n=say.length,out=[];const uy=(p,q)=>bol?Math.max(p,q)%Math.min(p,q)===0&&Math.max(p,q)/Math.min(p,q)===hedef:p*q===hedef;const P=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(uy(say[i],say[j]))P.push([i,j]);
  const git=(k,L,dolu)=>{if(L.length===adet){out.push(L);return}for(let m=k;m<P.length;m++){const [i,j]=P[m];if(dolu.has(i)||dolu.has(j))continue;git(m+1,L.concat([P[m]]),new Set([...dolu,i,j]))}};git(0,[],new Set());return out}
// büyüklük sırasına dizip eşleme kalıpları: hiçbiri çözümü vermemeli
function mcKalip(say,cozum){const n=say.length,k=cozum.length,o=[...Array(n).keys()].sort((u,v)=>say[u]-say[v]),anah=L=>L.map(c=>c.slice().sort((u,v)=>u-v).join("-")).sort().join(" "),coz=anah(cozum);
  const K=[[...Array(k)].map((_,i)=>[o[i],o[n-1-i]]),[...Array(k)].map((_,i)=>[o[i],o[n-k+i]]),[...Array(k)].map((_,i)=>[o[i],o[k+i]]),[...Array(k)].map((_,i)=>[o[2*i],o[2*i+1]]),[...Array(k)].map((_,i)=>[o[n-1-2*i],o[n-2-2*i]])];return K.some(L=>anah(L)===coz)}
function mcTur(r,cift,sasirt,hedef,bol,o){const d=[].concat(...cift,sasirt);let say,g=0;do{say=karis(r,d)}while(g++<40&&cift.some(c=>Math.abs(say.indexOf(c[0])-say.indexOf(c[1]))===1));const c=mcEsler(say,hedef,bol,cift.length);
  return Object.assign({say,hedef,bol:bol?1:0,cift:cift.length,sasirt,cozum:c[0]||[],cs:c.length,a:"es-"+(bol?"b":"c")+hedef+"-"+say.join("_"),ansTxt:cift.map(q=>bol?Math.max(q[0],q[1])+" ÷ "+Math.min(q[0],q[1]):q[0]+" × "+q[1]).join(", ")+" hepsi "+hedef,ozet:"",t:bol?"Bölme":"Çarpım tablosu",celebMs:3600},o)}
OYUN.mercanes={sinif:3,spec:F=>Object.assign({},MC),denet(f){return f.cs!==1?"çözüm "+f.cs:new Set(f.say).size!==f.say.length?"aynı sayı":f.say.length>7||f.say.length<6?"sayı adedi":!f.sasirt.length?"şaşırtıcı yok":mcKalip(f.say,f.cozum)?"sıralama kalıbı tutuyor":Math.max(...f.say)>100?"sınır":null},uret(r){
  // şaşırtıcılar: eşi olmayan, tek çözümü bozmayan ve sıralama kalıplarını tutturmayan sayılar
  const sec2=(cift,aday,adet,hedef,bol)=>{const T=[];const git=(k,L)=>{if(L.length===adet){const say=[].concat(...cift,L);if(new Set(say).size===say.length&&mcEsler(say,hedef,bol,cift.length).length===1&&!mcKalip(say,mcEsler(say,hedef,bol,cift.length)[0]))T.push(L);return}for(let m=k;m<aday.length;m++)git(m+1,L.concat(aday[m]))};git(0,[]);return T.length?sec(r,T):null};
  const h1=12,c1=[[2,6],[3,4]],s1=sec2(c1,[5,7,8,9,10],2,h1,false);
  const h2=24,c2=[[3,8],[4,6],[2,12]],s2=sec2(c2,[1,5,7,9,10,16,18],1,h2,false);
  let q3,c3,s3,g=0;do{q3=sec(r,[3,4,6]);const k0=h2/q3,k1=sec(r,[3,5,7,8,9].filter(z=>z!==k0&&z!==q3));c3=[[h2,k0],[q3*k1,k1]];s3=sec2(c3,[5,7,9,10,11,14,15,20,25,30,35,50].filter(z=>z!==q3),2,q3,true)}while(!s3&&g++<40);
  let q4,c4,s4;g=0;do{q4=sec(r,[6,7,8].filter(z=>z!==q3));c4=karis(r,[4,6,7,8,9].filter(z=>z!==q4)).slice(0,3).map(k=>[q4*k,k]);s4=sec2(c4,[5,10,11,13,15,20,25,30,50,60,65,75].filter(z=>z!==q4),1,q4,true)}while(!s4&&g++<60);
  if(!s1||!s2||!s3||!s4)throw new Error("şaşırtıcı bulunamadı");
  return[
    mcTur(r,c1,s1,h1,false,{q:"İki denizanası el ele verince çarpımları kadar ışık yanar. Her mercana çarpımı "+h1+" olan bir çift ver.",hint:"Bir sayı seç. Onu kaçla çarparsan "+h1+" eder?"}),
    mcTur(r,c2,s2,h2,false,{q:"Bu mercanlar iki katı ışık istiyor: "+h2+". Çarpımı "+h2+" olan çiftleri bul. Eşi olmayan açıkta kalır.",hint:"Küçük bir sayı seç: kaçla çarparsan "+h2+" eder?"}),
    mcTur(r,c3,s3,q3,true,{q:"Şimdi sıra bölmede: büyük sayıyı eşine böl, sonuç "+q3+" olsun. Eşi olmayanlar açıkta kalır.",hint:"Bir sayıyı "+q3+" ile çarp. Sonucu sahnede var mı?"}),
    mcTur(r,c4,s4,q4,true,{q:"Son mağara çok karanlık. Bölümü "+q4+" olan çiftleri bul, bütün mercanları yak.",hint:"Küçük sayıyı "+q4+" ile çarp, eşini ara."}),
    mcTur(r,[[2,8],[1,16]],[3,20],16,false,{q:"Çarpımı 16 olan çiftleri eşle.",hint:"2 kere kaç 16 eder?"})]}};
GOREV.mercanes="Çarpımı ya da bölümü tutan çiftleri bul, mağarayı aydınlat";
// =====================================================================================
// KAYIT: tur verisi ve motorlar. Yeni turlar yalnız oyun açılırken verilir (gün sırası hesabı katmanı hiç görmez).
// =====================================================================================
let SAYDAM=0,ACILIS=0,HEDEF=null; // SAYDAM>0: gün sırası hesaplanıyor; ACILIS>0: startPlay sürüyor; HEDEF: istenen gün ve oyun
if(typeof setFor==="function"){const _sf=setFor;setFor=function(m,g){SAYDAM++;let L;try{L=_sf.apply(this,arguments)}finally{SAYDAM--}
  try{if(+m===1&&Array.isArray(L))L.forEach(x=>{const o=x&&OYUN[x.id];if(o&&o.sinif===+g&&GOREV[x.id]&&!Z.kapali[x.id])x.task=GOREV[x.id]})}catch(e){}return L}}
if(typeof gameForDate==="function"){const _gf=gameForDate;gameForDate=function(){SAYDAM++;try{return _gf.apply(this,arguments)}finally{SAYDAM--}}}
{const _df=dailyFacts;dailyFacts=function(grade,dateStr,gameId){
  const h=HEDEF;if(h&&!SAYDAM&&h.id===gameId&&h.g===+grade){
    // öbür günlerin yoklaması boş döner: turlar zincirdir, başka günün turu araya giremez; üreteç de bir kez çalışır
    if(String(dateStr)!==h.ds){try{CURDATE=dateStr}catch(_){}return[]}
    try{const F=turlar(h.g,h.ds,gameId);try{CURDATE=dateStr}catch(_){}return F}catch(e){zbErr("tur "+gameId,e);Z.kapali[gameId]=1}}
  return _df.apply(this,arguments)}}
{const _d2=dailyFacts2;dailyFacts2=function(g,ds,id){
  if(SAYDAM||HEDEF||!(ACILIS||Z.hepAcik)||!benim(g,ds,id))return _d2.apply(this,arguments);
  HEDEF={g:+g,ds:String(ds),id};try{return _d2.apply(this,arguments)}finally{HEDEF=null}}}
{const _sp=startPlay;startPlay=function(){ACILIS++;try{return _sp.apply(this,arguments)}finally{ACILIS--}}}
Object.keys(OYUN).forEach(id=>{const eski=ENGINES[id];if(typeof eski!=="function")return;
  ENGINES[id]=function(area){
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._zb17===id)}catch(e){}
    if(bizim){try{const sp=guvenli(OYUN[id].spec(game.facts.filter(f=>f&&f._zb17===id)),id);return sbEngine(sp)(area)}
      catch(e){zbErr("motor "+id,e);Z.kapali[id]=1;try{area.innerHTML="";game.facts=dailyFacts2(store.grade,game.date,id)}catch(_){}}}
    return eski.call(this,area)}});
Z.OYUN=OYUN;Z.GOREV=GOREV;
}catch(e){zbErr("katman",e)}
})();
