/* =====================================================================================
   SAYIGO · DÜZELTİCİ 3 KATMANI · tarama_zb12.js (25 Aralık 2026)
   Ocak (2027-01) 1. sınıf oyunlarından bağımsız Denetçi'nin geri çevirdiği sekizi, OYUN_CERCEVESI.md (20 madde) için:
     balikagi (19 Ocak), denge (12), olcu (16), boy (13), mask1 (15), dsudoku (17), dboya (14), pbal1 (20).
     Hangi oyunun bittiği duzelt3/KANIT.md'de satır satır yazılıdır. 5. tura (sözel final) dokunulmaz.
   Kurallar: tek IIFE, tek global (window.zb12Oyun), kapali[id] doluysa ya da hata olursa oyun eski hâliyle açılır.
   Sayfaya tarama_zb1..zb11'den SONRA yüklenir; tek başına da yüklenebilir. Başka oyuna dokunmaz.
   Yöntem (tarama_zb7.js ile aynı): yeni turlar YALNIZ oyun açılırken (startPlay → dailyFacts2) verilir. gameForDate ve setFor
   çalışırken katman tamamen saydamdır; gün sırası bu katmandan etkilenmez, sayfa açılışında gün hesabı yapılmaz.
   Sınama için: zb12Oyun.turlar(1, "2027-01-19", "balikagi") turları, zb12Oyun.hepAcik=true doğrudan dailyFacts2 çağrılarını açar.
   Bu dosya duzelt3/parca/*.js dosyalarından duzelt3/yap.py ile birleştirilir.
   ===================================================================================== */
;(function(){
"use strict";
if(window.zb12Oyun)return; /* dikkat: window.zb12 adı kullanılmaz (<script id="zb12"> etiketiyle çakışır) */
const Z=window.zb12Oyun={surum:"25.12-1",hata:[],kapali:{},hepAcik:false};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("zb12 "+yer,e)}catch(_){}};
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
function turlar(g,ds,id){const key=g+"|"+ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|zb12"));for(let i=0;i<5;i++)r();const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length!==5)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._zb12=id;f.keepOrder=1;f.lvl=["E","E","N","N","F"][i];if(f.celebMs==null)f.celebMs=2800});ONB[key]=JSON.stringify(F)}
  const F=JSON.parse(ONB[key]);F[4].fin=true;const alt=kopya(F[3]);alt.lvl="N";alt._zbAlt=1;F[4].alt=alt;return F}
Z.turlar=turlar;
// sbEngine tanımını güvenli sar: çizim/dokunma hatası oyunu dondurmasın
function guvenli(sp,id){const o=Object.assign({},sp);["init","down","move","up","draw"].forEach(k=>{if(typeof sp[k]!=="function")return;o[k]=function(){try{return sp[k].apply(o,arguments)}catch(e){if(!o._hataSay){o._hataSay=1;zbErr(id+"."+k,e)}}}});
  // saat: motor S.t'yi her karede 1 artırır; yavaş ya da 120 Hz ekranda hareketler hep saniyede 60 adım sürsün diye gerçek süreye göre düzeltilir
  const ciz=o.draw;let son=0,art=0;if(ciz)o.draw=function(x,S,A){const n=performance.now(),dt=son?Math.min(130,n-son):16.7;son=n;art+=dt*.06;const k=Math.floor(art+.02);art=Math.max(0,art-k);S.t+=k-1;return ciz.call(o,x,S,A)};
  return o}


// ---- bu katmanın ek yardımcıları
const tik=S=>{const d=S._pt==null||S.t<S._pt?1:clamp(S.t-S._pt,0,10);S._pt=S.t;return d}; // son kareden bu yana geçen adım (60 adım = 1 saniye)
const yak=(v,h,d,o)=>v+(h-v)*(1-Math.pow(1-(o||.2),d));                                      // hedefe yumuşak yaklaşma (kare hızından bağımsız)
const bosSoz=(S,m)=>{soyle(S,m);ses("pop")};                                               // boş Tamam: deneme sayılmaz, kilit yok, yalnız söz
// balon: (cx,cy) ortalı kutu; ucu konuşanı (tx,ty) gösterir
function balonT(x,W,cx,cy,t,maxW,tx,ty,fs){if(!t)return;fs=fs||13.5;x.save();x.font="800 "+fs+"px Nunito, sans-serif";const L=satirlar(x,t,maxW-22).slice(0,3),bw=Math.min(maxW,Math.max.apply(null,L.map(s=>x.measureText(s).width))+22),lh=fs+4,bh=L.length*lh+11,X=clamp(cx-bw/2,4,W-4-bw),Y=cy-bh/2;
  const yan=ty>Y+4&&ty<Y+bh-4;let a,b;if(yan){const s=tx<X?X+1:X+bw-1,k=clamp(ty,Y+13,Y+bh-13);a=[s,k-7];b=[s,k+7]}else{const s=ty<Y?Y+1:Y+bh-1,k=clamp(tx,X+18,X+bw-18);a=[k-8,s];b=[k+8,s]}
  x.fillStyle="#fff";x.strokeStyle="#d8cff5";x.lineWidth=1.5;x.lineJoin="round";x.beginPath();x.roundRect(X,Y,bw,bh,12);x.fill();x.stroke();x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(tx,ty);x.lineTo(b[0],b[1]);x.fill();x.stroke();x.strokeStyle="#fff";x.lineWidth=3;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();
  x.fillStyle="#2b2a33";x.textAlign="center";x.textBaseline="middle";L.forEach((s,i)=>x.fillText(s,X+bw/2,Y+6+lh/2+i*lh+1));x.restore();return{x:X,y:Y,w:bw,h:bh}}
// küçük sayı rozeti (iki basamaklıda hap). Sayfa 17 birimden küçük tuval yazısını kendisi büyütür; bu yüzden yazı 17 birimle ölçülür.
function rozet(x,t,cx,cy,r,bg){r=r||11;const w=String(t).length>1?r*1.35:r;x.save();x.fillStyle=bg||"#7c5cff";x.strokeStyle="#fff";x.lineWidth=1.5;x.beginPath();x.roundRect(cx-w,cy-r,w*2,r*2,r);x.fill();x.stroke();x.restore();yaz(x,t,cx,cy+1,17,"#fff","900")}
// halat: kalın ip + açık kesik çizgi (yol çizilmiş olmalı)
function halatCiz(x,w){x.save();x.lineCap="round";x.lineJoin="round";x.strokeStyle="#a86c30";x.lineWidth=w;x.stroke();x.strokeStyle="#f2d39b";x.lineWidth=Math.max(1,w*.42);x.setLineDash([w*1.1,w]);x.stroke();x.restore()}

/*[balikagi*/
// =====================================================================================
// 1) BALIK AĞI (balikagi, 19 Ocak): konu aynı (istenen miktarı tam alma, 20'ye kadar sayma).
//    - balıkçı kayığıyla sahnede: siparişini kendi balonunda söyler; ağ kayığa halatla bağlı, örgülü ve mantarlı
//    - balığa dokun: ağa girer; ağa dokun: en yakın balık çıkar. Sayaç yok, çocuk sayar
//    - Tamam'da halat çekilir, balıklar tek tek sayılır; sayı tutmazsa balıkçı ne çıktığını söyler, kilit açılınca numaralar silinir ve ağ iner
//    - ağ turun başındaki kadarsa Tamam deneme sayılmaz. Turlar aynı ağla sürer: 7 al → 11'e çıkar → 8'e indir → 16 yap
// =====================================================================================
const BA_TUR=[["hr_fish","mavi"],["hr_tropical_fish",""],["hr_fish","turuncu"],["hr_fish","turkuaz"]];
const BA={W:380,H:372,AY:92,DZ:56,
  su(x){const g=x.createLinearGradient(0,50,0,330);g.addColorStop(0,"#45aedd");g.addColorStop(.5,"#2383bf");g.addColorStop(1,"#155d95");return g},
  bg(x,W,H,t){const g=x.createLinearGradient(0,0,0,60);g.addColorStop(0,"#bfe6fb");g.addColorStop(1,"#eefaff");x.fillStyle=g;x.fillRect(0,0,W,H-1);x.fillStyle=BA.su(x);x.beginPath();x.moveTo(0,H);x.lineTo(0,BA.dalga(0,t));for(let i=1;i<=38;i++)x.lineTo(i*10,BA.dalga(i*10,t));x.lineTo(W,H);x.closePath();x.fill();
    x.save();x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=1.2;for(let i=0;i<9;i++){const bx=(i*47+Math.sin(t/30+i)*6+W)%W,by=312-((t*(.3+(i%3)*.13)+i*41)%236);x.beginPath();x.arc(bx,by,1.5+i%3,0,PI2);x.stroke()}x.restore()},
  dalga(px,t){return BA.DZ+Math.sin(t/26+px*.045)*2.4},
  serb(i){const r=Math.floor(i/7),c=i%7;return{x:(r===2?65:40)+c*50,y:203+r*45}},
  agda(k,kal){return{x:32+(k%10)*31.6+(k%10>4?21:0),y:this.AY-(kal||0)+24+Math.floor(k/10)*36}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S.cek=null;S._pt=null;S.kal=S.kal||0;
    if(!S.ag||S.ag.length!==f.bas||!S.P){S.ag=[];for(let i=0;i<f.bas;i++)S.ag.push(i);S.P=[];for(let i=0;i<20;i++){const k=S.ag.indexOf(i),q=k>=0?this.agda(k,0):this.serb(i);S.P.push({x:q.x,y:q.y,n:k>=0?1:0})}}
    S.ilk=S.ag.slice();A.btn("Tamam",()=>{if(S.locked||(S.cek&&!S.cek.bitti))return;if(S.ag.length===f.bas){bosSoz(S,f.hed<f.bas?"Ağ aynı duruyor. Önce balık bırak.":f.bas?"Ağ aynı duruyor. Önce balık al.":"Ağ boş. Önce balık al.");return}
      S.msg=null;S.cek={t0:S.t,m:S.ag.length,say:0,bitti:false}},"")},
  don(S){S.cek=null;S.ag=S.ilk.slice()}, // yanlıştan sonra ağ turun başındaki hâline döner
  down(p,S,A){if(S.locked||(S.cek&&!S.cek.bitti))return;if(S.cek)this.don(S);
    if(p.y>this.AY-14&&p.y<this.AY+94){if(!S.ag.length){soyle(S,"Ağ boş. Yüzen bir balığa dokun.");return}let en=0,ed=1e9;S.ag.forEach((id,k)=>{const q=this.agda(k,0),u=Math.hypot(p.x-q.x,p.y-q.y);if(u<ed){ed=u;en=k}});S.ag.splice(en,1);S.msg=null;mesajSil();ses("pop");return}
    let en=-1,ed=30;for(let i=0;i<20;i++){if(S.ag.includes(i))continue;const q=S.P[i],u=Math.hypot(p.x-(q.gx==null?q.x:q.gx),p.y-q.y);if(u<ed){ed=u;en=i}}
    if(en>=0){S.ag.push(en);S.msg=null;mesajSil();ses("pop");kabarcik(S,S.P[en].x,S.P[en].y,3)}},
  yol(x,T){const L=11,R=369,B=T+86;x.beginPath();x.moveTo(L,T);x.quadraticCurveTo(190,T+8,R,T);x.bezierCurveTo(R+3,T+46,R-10,B-4,R-42,B);x.quadraticCurveTo(190,B+10,L+42,B);x.bezierCurveTo(L+10,B-4,L-3,T+46,L,T);x.closePath()},
  orgu(x,T,al){x.save();this.yol(x,T);x.clip();x.strokeStyle="rgba(255,240,205,"+al+")";x.lineWidth=1.3;x.beginPath();for(let d=-100;d<380;d+=15){x.moveTo(d,T-2);x.lineTo(d+104,T+102);x.moveTo(d+104,T-2);x.lineTo(d,T+102)}x.stroke();x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,d=tik(S),ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,c=S.cek;
    if(c&&!c.bitti){const n=clamp(Math.floor((S.t-c.t0-26)/11)+1,0,c.m);if(S.t-c.t0>26&&n>c.say){c.say=n;ses("pop")}
      if(S.t-c.t0>26+c.m*11+26){c.bitti=true;c.t1=S.t;if(c.m===f.hed){S.okT=S.t;kabarcik(S,190,this.AY+40,16);A.done()}else{soyle(S,"Balıkçı kaç balık istiyor? Ağdan kaç balık çıktı?");A.fail()}}}
    else if(c&&!ok&&!kilitli()&&S.t-c.t1>30)this.don(S);
    S.kal=yak(S.kal,S.cek||ok?15:0,d,.1);const T=this.AY-S.kal+Math.sin(S.t/30)*1.2*a,by=Math.sin(S.t/24)*1.6*a+(S.cek&&!S.cek.bitti?Math.sin(S.t/5)*1.2:0);
    // balıkçı kayığı: altı suyun içinde
    if(!(window.RCK&&RCK(x,"mr_balikci",143,11+by,94)))sprG(x,"e_1f6a3",190,76+by,70,{yon:"w"});x.save();x.fillStyle=this.su(x);x.beginPath();x.moveTo(140,this.dalga(140,S.t)+7);for(let q=145;q<=240;q+=5)x.lineTo(q,this.dalga(q,S.t)+7);x.lineTo(240,82);x.lineTo(140,82);x.closePath();x.fill();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=1.6;x.beginPath();x.moveTo(140,this.dalga(140,S.t)+7);for(let q=145;q<=240;q+=5)x.lineTo(q,this.dalga(q,S.t)+7);x.stroke();x.restore();
    // halatlar ve ağ
    [[160,14],[220,366]].forEach(q=>{x.beginPath();x.moveTo(q[0],58+by);x.quadraticCurveTo((q[0]+q[1])/2,T-20,q[1],T);halatCiz(x,3.4)});
    x.save();x.fillStyle="rgba(8,48,88,.22)";this.yol(x,T);x.fill();x.restore();this.orgu(x,T,.5);
    // balıklar
    const ciz=(i,k)=>{const P=S.P[i],q=k>=0?{x:32+(k%10)*31.6+(k%10>4?21:0),y:T+24+Math.floor(k/10)*36}:this.serb(i);P.x=yak(P.x,q.x,d,.17);P.y=yak(P.y,q.y,d,.17);P.n=yak(P.n,k>=0?1:0,d,.17);
      const fi=S.t*.026+Math.floor(i/7)*2.2+(i%7)*.16,ser=(1-P.n)*a,v=Math.cos(fi),sx=P.n>.5?-1:-(v<0?-1:1)*clamp(Math.abs(v)*6,.5,1),zip=ok&&k>=0?-Math.abs(Math.sin(z/9-k*.45))*5:0,t0=BA_TUR[i%4];
      const X=P.x+10*Math.sin(fi)*ser,Y=P.y+3*Math.sin(S.t*.05+i)*ser+zip;P.gx=X;spr(x,t0[0],X,Y,36-6*P.n,{renk:t0[1]||undefined,sx,rot:Math.sin(S.t*.16+i)*.05*a});return[X,Y]};
    const ag=S.ag.slice();for(let i=0;i<20;i++)if(!ag.includes(i))ciz(i,-1);const yer=ag.map((i,k)=>ciz(i,k));
    this.orgu(x,T,.2);this.yol(x,T);halatCiz(x,5);for(let i=0;i<9;i++){const u=i/8,fx=11+358*u,fy=T+16*u*(1-u);x.save();const g=x.createRadialGradient(fx-2,fy-2.5,1,fx,fy,7);g.addColorStop(0,"#ffd0a0");g.addColorStop(1,i%2?"#ff7a2a":"#e8503a");x.fillStyle=g;x.beginPath();x.arc(fx,fy,6.4,0,PI2);x.fill();x.strokeStyle="rgba(120,50,10,.55)";x.lineWidth=1;x.stroke();x.restore()}
    const say=S.cek?S.cek.say:0;yer.forEach((q,k)=>{if(k<say)rozet(x,k+1,q[0],q[1]+15,10.5,ok?"#1f7a55":"#7c5cff")});
    // balıkçının sözü (sipariş) ve Okti
    balonT(x,W,304,27,ok?"Tam "+f.hed+" balık! Sağ ol!":c&&!c.bitti?"Birlikte sayalım!":f.soz,142,207,24+by,15);
    kabarcikCiz(x,S);
    serit(x,W,H,{h:54,soz:sozSec(S,ok,"Ağda tam "+f.hed+" balık var!",c&&!c.bitti?"Sayıyoruz…":f.hed<f.bas?"Ağdaki balığa dokun, çıksın.":S.ag.length>f.bas?"Fazla mı oldu? Ağdakine dokun, çıksın.":"Yüzen balığa dokun, ağa girsin."),mood:ok?"wow":"happy",hop:z})}};
OYUN.balikagi={sinif:1,spec:F=>Object.assign({},BA),denet(f){return f.hed<1||f.hed>20||f.bas>20||f.hed===f.bas?"sayı "+f.bas+"→"+f.hed:null},uret(r){
  const t1=ri(r,5,7),t2=t1+ri(r,3,4),t3=t2-(t2-2===t1?3:t2-3===t1?2:ri(r,2,3)),t4=ri(r,15,18),T=(bas,hed,soz,q,t,ip)=>({bas,hed,soz,a:"ag-"+bas+"-"+hed,t,q,hint:ip,ansTxt:"Ağda "+hed+" balık var",celebMs:2900});
  return[T(0,t1,t1+" balık istiyorum!","Balıkçı "+t1+" balık istiyor. Balıklara dokun, ağa tam "+t1+" balık al.","Verilen kadar sayma","Ağa alırken tek tek say."),
    T(t1,t2,"Şimdi "+t2+" balık istiyorum!","Ağda "+t1+" balık var. Balıkçı şimdi "+t2+" balık istiyor.","Üstüne sayma",ek(t1,"den")+" sonrasını say, "+ek(t2,"e")+" gelince dur."),
    T(t2,t3,"Ağ çok ağır! "+t3+" balık kalsın.","Ağ ağır geldi. Balık bırak, ağda "+t3+" balık kalsın.","Geri sayma","Bıraktıkça geri say."),
    T(t3,t4,"Büyük sipariş: "+t4+" balık!","Büyük sipariş geldi. Ağda tam "+t4+" balık olsun.","20'ye kadar sayma","Üst sırada 10 balık olunca alt sıraya geçilir."),
    T(0,12,"12 balık istiyorum!","Yeni gün, ağ boş. Ağa tam 12 balık al.","20'ye kadar sayma","Ağa alırken tek tek say.")]}};
GOREV.balikagi="Balıkçının istediği kadar balığı ağa al";
/*balikagi]*/

/*[denge*/
// =====================================================================================
// 2) AHTAPOT TERAZİSİ (denge, 12 Ocak): konu takvimdeki özgün konu, ağır ve hafif (kütle karşılaştırma ve sıralama, MAT.1.1.8).
//    22 Ocak'taki Deniz Terazisi (kefeye tek tek kabuk ekleyip eşitleme) ile aynı oynanış olmasın diye altın paylaştırma kalktı.
//    - terazi Okti'nin iki kolu: çocuk kuledeki bir sandığa dokunur, Okti onu yeni sandıkla tartar; ağır gelen kol aşağı iner
//    - çocuk yeni sandığı kulede yukarı ya da aşağı taşır: ağır altta, hafif üstte durur
//    - Tamam'da akıntı gelir: ağır sandık hafifin üstündeyse alttaki ezilir, kule eğilir; doğruysa kule dayanır, ağırlık çubukları merdiven olur
//    - komşusuyla tartılmamış sandıkla Tamam deneme sayılmaz (tahminle geçilmez). Sandıkların boyu aynı: görünüşten bilinmez
//    - turlar aynı kuleyle sürer: 3 sandık → 4 → 5 (yeni sandık en altta) → 6 (yeni sandık ortada, iki yöne de gidebilir)
// =====================================================================================
const DE_ETK={kabuk:["hr_spiral_shell"],yildiz:["hr_star"],yengec:["hr_crab","kirmizi"],balik:["hr_fish","turuncu"],kaplumbaga:["hr_turtle"],inci:["e_1f9aa"]};
function tahtaSandik(x,cx,cy,w,h,o){o=o||{};x.save();x.translate(cx,cy+h/2);if(o.rot)x.rotate(o.rot);if(o.sy)x.scale(1+(1-o.sy)*.25,o.sy);x.translate(0,-h/2);if(o.al!=null)x.globalAlpha*=o.al;const X=-w/2,Y=-h/2;
  x.fillStyle="rgba(10,25,50,.28)";x.beginPath();x.roundRect(X+1,Y+3,w,h,6);x.fill();const g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,"#eab876");g.addColorStop(1,"#bd7d3e");x.fillStyle=g;x.beginPath();x.roundRect(X,Y,w,h,6);x.fill();
  x.strokeStyle="rgba(110,64,22,.55)";x.lineWidth=1.3;x.beginPath();[.34,.67].forEach(u=>{x.moveTo(X+3,Y+h*u);x.lineTo(X+w-3,Y+h*u)});x.stroke();
  x.fillStyle="#97602d";[X+4,X+w-13].forEach(q=>{x.fillRect(q,Y+1.5,9,h-3)});x.fillStyle="#f6dfb0";[X+8.5,X+w-8.5].forEach(q=>[Y+7,Y+h-7].forEach(r=>{x.beginPath();x.arc(q,r,1.7,0,PI2);x.fill()}));
  x.strokeStyle=o.line||"#6e3f14";x.lineWidth=o.lw||2;x.beginPath();x.roundRect(X,Y,w,h,6);x.stroke();x.fillStyle="#fffaf0";x.strokeStyle="#c98f4e";x.lineWidth=1.5;x.beginPath();x.arc(0,0,h*.4,0,PI2);x.fill();x.stroke();
  const e=DE_ETK[o.etk];if(e)spr(x,e[0],0,0,h*.56,{renk:e[1]});
  if(o.yeni){x.fillStyle="#e23b54";x.beginPath();x.roundRect(X-5,Y-9,44,20,6);x.fill();x.strokeStyle="#fff";x.lineWidth=1.3;x.stroke();yaz(x,"yeni",X+17,Y+1.6,17,"#fff","900")}x.restore()}
const DE={W:380,H:388,bg:denizBg,GY:304,dug:[{x:196,y:334,w:86,h:44,y1:1,t:"⬆ Çık"},{x:288,y:334,w:86,h:44,y1:-1,t:"⬇ İn"}],TX:324,OX:138,OW:134,kw:66,kh:41,ad:44,KO:96,TY:244,
  kat(k){const y=this.GY-9-(k+1)*this.ad+2;return{x:this.TX-this.kw/2,y,w:this.kw,h:this.kh,cx:this.TX,cy:y+this.kh/2}},
  tab(S,s){return{x:this.OX+s*(this.KO-24*S.yuk),y:this.TY+(s<0?1:-1)*S.eg+S.sal[s<0?0:1]}},
  w(f,id){return f.agir[id]},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S._pt=null;S.tart=null;S.dev=null;S.bak={};S.is=null;S.eg=0;S.yuk=0;S.sal=[0,0];S.kul=f.kule.slice();S.kul.splice(f.bas,0,f.yeni);S.P=S.P||{};
    f.kule.forEach((id,i)=>{if(!S.P[id]){const b=this.kat(i);S.P[id]={x:b.cx,y:b.cy}}});S.P[f.yeni]={x:this.TX-60,y:-46};S.gel=S.t;
    A.btn("Tamam",()=>{if(S.locked||(S.dev&&!S.dev.bitti))return;const k=S.kul.indexOf(f.yeni),alt=S.kul[k-1],ust=S.kul[k+1];if(S.dev){this.don(S);return}
      if(!Object.keys(S.bak).length){bosSoz(S,"Önce tartalım. Kuledeki bir sandığa dokun.");return}
      const eks=[alt,ust].find(id=>id!=null&&!S.bak[id]);if(eks!=null){S.is={id:eks,t:S.t};bosSoz(S,eks===alt?"Altındaki sandıkla da tartalım mı?":"Üstündeki sandıkla da tartalım mı?");return}
      S.tart=null;S.is=null;S.msg=null;S.dev={t0:S.t,bitti:false}},"")},
  don(S){const f=S.f;S.dev=null;S.tart=null;S.bak={};S.kul=f.kule.slice();S.kul.splice(f.bas,0,f.yeni)},
  tasi(S,y){const f=S.f;if(S.locked||(S.dev&&!S.dev.bitti))return;if(S.dev)this.don(S);const k=S.kul.indexOf(f.yeni),j=k+y;S.dev=null;S.tart=null;S.is=null;if(j<0||j>=S.kul.length){soyle(S,y>0?"Yeni sandık zaten en üstte.":"Yeni sandık zaten en altta.");return}S.kul[k]=S.kul[j];S.kul[j]=f.yeni;S.msg=null;mesajSil();ses("pop")},
  down(p,S,A){const f=S.f;if(S.locked||(S.dev&&!S.dev.bitti))return;for(const b of this.dug)if(hit(p,b,2)){this.tasi(S,b.y1);return}if(S.dev)this.don(S);
    for(let k=0;k<S.kul.length;k++){const b=this.kat(k);if(p.x<b.x-14||p.x>b.x+b.w+14||p.y<b.y-1.5||p.y>b.y+b.h+1.5)continue;const id=S.kul[k];
      if(id===f.yeni){soyle(S,"Bu yeni sandık. Kuledeki başka birine dokun.");return}S.tart={id,t:S.t,var:false};S.is=null;S.msg=null;mesajSil();ses("pop");return}
    if(p.x<this.TX-60){if(S.tart){S.tart=null;ses("pop")}else soyle(S,"Kuledeki bir sandığa dokun, tartayım.")}},
  kol(x,S,s){const t=this.tab(S,s),sx=this.OX+s*this.OW*.3,sy=this.GY-34,ux=t.x-s*4,uy=t.y+9,c1=[sx+s*36,sy+20],c2=[ux-s*34,uy+34];const yol=()=>{x.beginPath();x.moveTo(sx,sy);x.bezierCurveTo(c1[0],c1[1],c2[0],c2[1],ux,uy)};
    x.save();x.lineCap="round";x.strokeStyle="#7655dc";x.lineWidth=20;yol();x.stroke();x.strokeStyle="#9b7bff";x.lineWidth=16;yol();x.stroke();x.fillStyle="rgba(255,255,255,.6)";for(let i=1;i<=5;i++){const u=.22+i*.125,v=1-u,px=v*v*v*sx+3*v*v*u*c1[0]+3*v*u*u*c2[0]+u*u*u*ux,py=v*v*v*sy+3*v*v*u*c1[1]+3*v*u*u*c2[1]+u*u*u*uy;x.beginPath();x.arc(px,py+3,2.2,0,PI2);x.fill()}x.restore();
    if(S.yuk<.95){x.save();x.globalAlpha*=1-S.yuk;const g=x.createLinearGradient(0,t.y,0,t.y+9);g.addColorStop(0,"#f3cf94");g.addColorStop(1,"#b77a3b");x.fillStyle=g;x.strokeStyle="#7a4a1e";x.lineWidth=1.6;x.beginPath();x.roundRect(t.x-37,t.y,74,9,4.5);x.fill();x.stroke();x.restore()}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,GY=this.GY,d=tik(S),ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,D=S.dev,T=S.tart,n=S.kul.length;
    if(D&&!D.bitti&&S.t-D.t0>78){D.bitti=true;const k=S.kul.indexOf(f.yeni),w=i=>this.w(f,S.kul[i]);let ez=-1;if(k>0&&w(k-1)<w(k))ez=k-1;else if(k<n-1&&w(k)<w(k+1))ez=k;if(ez<0){S.okT=S.t;kabarcik(S,this.TX,70,14);A.done()}else{D.ez=ez;D.t1=S.t;soyle(S,"Ezilen sandıkla üstündekini tart: hangisi aşağı iniyor?");A.fail()}}
    else if(D&&D.bitti&&!ok&&!kilitli()&&S.t-D.t1>40)this.don(S);
    const ez=D&&D.bitti&&!ok?D.ez:-1,test=D&&!D.bitti?S.t-D.t0:0;
    // tartı: iki sandık tepsilere varınca ağır kol iner
    let heg=0;if(T){const L=this.tab(S,-1),R=this.tab(S,1),h=this.kh/2+1,P=S.P[f.yeni],Q=S.P[T.id];if(!T.var&&Math.hypot(P.x-L.x,P.y-L.y+h)<6&&Math.hypot(Q.x-R.x,Q.y-R.y+h)<6){T.var=true;T.tv=S.t}
      if(T.var){const fr=this.w(f,f.yeni)-this.w(f,T.id);heg=Math.sign(fr)*(16+Math.min(6,Math.abs(fr))*4.5);if(S.t-T.tv>34)S.bak[T.id]=1}}
    S.eg=yak(S.eg,heg,d,.09);S.yuk=yak(S.yuk,ok?1:0,d,.12);const bosta=!T&&!ok;[0,1].forEach(i=>{S.sal[i]=yak(S.sal[i],ok?-62+Math.sin(S.t/6+i*2)*9*a:(bosta?7:1.6)*Math.sin(S.t/19+i*2.4)*a,d,.2)});
    // kum, palet
    kum(x,W,GY-14,H-GY+14);x.save();x.fillStyle="rgba(60,40,10,.25)";x.beginPath();x.ellipse(this.TX,GY+3,48,6,0,0,PI2);x.fill();x.fillStyle="#8a5a2b";[-32,0,32].forEach(q=>x.fillRect(this.TX+q-6,GY-4,12,7));const g=x.createLinearGradient(0,GY-10,0,GY-3);g.addColorStop(0,"#d6a062");g.addColorStop(1,"#a56b32");x.fillStyle=g;x.strokeStyle="#6e3f14";x.lineWidth=1.5;x.beginPath();x.roundRect(this.TX-44,GY-10,88,8,3);x.fill();x.stroke();x.restore();
    yaz(x,"ağır altta",this.TX,GY+17,13.5,"#6b4315","900");{const b=this.kat(n-1);if(!D||ok)yaz(x,"hafif üstte",this.TX,b.y-(S.kul[n-1]===f.yeni&&!T?20:12),14,"#0b3a5e","900")}
    // Okti ve kolları
    oktiCiz(x,this.OX,GY+10,this.OW+Math.sin(S.t/21)*2.4*a,{mood:ok?"wow":"happy",hop:z});this.kol(x,S,-1);this.kol(x,S,1);
    // sandıklar
    const kay=test?Math.sin(test/6)*Math.min(1,test/20)*.9:0,L=[];S.kul.forEach((id,k)=>{const b=this.kat(k),tr=T&&(id===f.yeni||id===T.id),s=id===f.yeni?-1:1,P=S.P[id];let hx=b.cx,hy=b.cy;if(tr){const q=this.tab(S,s);hx=q.x;hy=q.y-this.kh/2-1}
      if(tr&&T.var){P.x=hx;P.y=hy}else{P.x=yak(P.x,hx,d,id===f.yeni&&S.t-S.gel<70?.07:.16);P.y=yak(P.y,hy,d,id===f.yeni&&S.t-S.gel<70?.07:.16)}
      if(tr){x.save();x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=2;x.setLineDash([5,4]);x.beginPath();x.roundRect(b.x+2,b.y+2,b.w-4,b.h-4,6);x.stroke();x.restore()}L.push({id,k,tr})});
    L.sort((p,q)=>(p.tr?2:0)+(p.id===f.yeni?1:0)-(q.tr?2:0)-(q.id===f.yeni?1:0));L.forEach(q=>{const id=q.id,k=q.k,P=S.P[id],yeni=id===f.yeni;let X=P.x,Y=P.y,o={etk:id,yeni};if(!q.tr){X+=kay*(k+1)*1.7;o.rot=kay*.02;if(ez>=0&&k>ez){Y+=12;X+=(k-ez)*3.2;o.rot=.05+Math.sin(S.t/7)*.012}if(k===ez)o.sy=.7+Math.sin(S.t/5)*.015;if(ok&&z>k*7)Y-=Math.abs(Math.sin((z-k*7)/10))*4*a}
      if(!T&&!D&&yeni){X+=Math.sin(S.t/13)*1.6*a}
      if(ez>=0&&(k===ez||k===ez+1)){o.line="#ff7a1a";o.lw=4}else if(yeni){o.line="#ffd43b";o.lw=3.5}tahtaSandik(x,X,Y,this.kw,this.kh,o);
      if(S.is&&S.is.id===id&&S.t-S.is.t<200)halka(x,{x:X-this.kw/2,y:Y-this.kh/2,w:this.kw,h:this.kh},"rgba(255,255,255,"+(.55+.45*Math.sin(S.t/7))+")")});
    if(ez>=0){const b=this.kat(ez);x.save();x.strokeStyle="#ffb27a";x.lineWidth=2.5;x.lineCap="round";[[-1,-.4],[-1,0],[1,-.4],[1,0]].forEach(q=>{const px=b.cx+q[0]*(b.w/2+10),py=b.cy+8+q[1]*20;x.beginPath();x.moveTo(px,py);x.lineTo(px+q[0]*9,py+q[1]*9-1);x.stroke()});x.restore()}
    // akıntı
    if(test){x.save();x.lineCap="round";for(let i=0;i<9;i++){const u=((test*6+i*71)%470)-60,y=34+(i*37)%232;x.strokeStyle="rgba(255,255,255,"+(.25+.3*(i%3)/2)+")";x.lineWidth=2.5;x.beginPath();x.moveTo(u,y);x.quadraticCurveTo(u+18,y-7,u+36,y);x.quadraticCurveTo(u+52,y+6,u+66,y-1);x.stroke()}x.restore()}
    // başarı: ağırlık çubukları aşağıdan yukarı kısalır
    if(ok)S.kul.forEach((id,k)=>{const u=yum((z-12-k*9)/14);if(u<=0)return;const b=this.kat(k),l=(10+this.w(f,id)*5.4)*u;x.save();const g=x.createLinearGradient(0,b.cy-8,0,b.cy+8);g.addColorStop(0,"#ffe27a");g.addColorStop(1,"#f0a91c");x.fillStyle=g;x.strokeStyle="#8a5a00";x.lineWidth=1.4;x.beginPath();x.roundRect(b.x-7-l,b.cy-8,l,16,5);x.fill();x.stroke();x.restore()});
    kabarcikCiz(x,S);
    if(!ok)this.dug.forEach(b=>kutuCiz(x,b,b.t,18,{al:D&&!D.bitti?.45:1}));
    const soz=sozSec(S,ok,"Kule dayandı! Ağır olan altta.",test?"Akıntı geliyor! Kule dayanacak mı?":T?(T.var&&S.t-T.tv>20?"Hangi kolum aşağı indi?":"Tartıyorum…"):Object.keys(S.bak).length?"Taşı ya da başka sandıkla tart.":"Kuledeki bir sandığa dokun, tartayım.");
    balonT(x,W,this.OX,ok?66:104,soz,246,this.OX+4,ok?104:150,15)}};
OYUN.denge={sinif:1,spec:F=>Object.assign({},DE),denet(f){const w=f.agir,K=f.kule;for(let i=1;i<K.length;i++)if(w[K[i-1]]<=w[K[i]])return"kule sıralı değil";const h=K.filter(id=>w[id]>w[f.yeni]).length;return h===f.bas?"başta doğru yerde":new Set(K.concat(f.yeni).map(id=>w[id])).size!==K.length+1?"eş ağırlık":null},uret(r){
  const ids=Object.keys(DE_ETK),hedef=(K,w,id)=>K.filter(q=>w[q]>w[id]).length;
  for(let dnm=0;dnm<4000;dnm++){const s=karis(r,ids),W0=karis(r,[2,3,4,5,6,7,8,9]).slice(0,6),w={};s.forEach((id,i)=>w[id]=W0[i]);const sir=L=>L.slice().sort((a,b)=>w[b]-w[a]);
    const K1=sir(s.slice(0,2)),h1=hedef(K1,w,s[2]);if(h1!==1)continue;const K2=sir(s.slice(0,3)),h2=hedef(K2,w,s[3]);if(h2!==0)continue;const K3=sir(s.slice(0,4)),h3=hedef(K3,w,s[4]);if(h3<2||h3>3)continue;const K4=sir(s.slice(0,5)),h4=hedef(K4,w,s[5]);if(h4!==1&&h4!==4)continue;const b4=h4===1?3:2;
    const T=(kule,yeni,bas,h,q,ip)=>({kule,yeni,bas,agir:Object.assign({},w),a:"kule-"+kule.join(".")+"-"+yeni+"-"+bas,t:"Ağır-hafif",q,hint:ip,ansTxt:"Yeni sandık alttan "+(h+1)+". sırada",celebMs:3200});
    const F=[T(K1,s[2],2,h1,"Ağır sandık altta durur. Okti'nin kollarında tart, yeni sandığı yerine götür.","Okti'nin aşağı inen kolundaki sandık daha ağırdır."),
      T(K2,s[3],3,h2,"Bir sandık daha geldi. Onu da tart, kulede doğru yere indir.","Yeni sandık alttakinden ağırsa bir basamak daha insin."),
      T(K3,s[4],0,h3,"Bu kez yeni sandık en alta girdi. Tart, yerini bul, kule devrilmesin.","Yeni sandık üstündekinden hafifse bir basamak yukarı çıksın."),
      T(K4,s[5],b4,h4,"Yeni sandık ortaya girdi. Yukarı mı çıkmalı, aşağı mı inmeli? Tart, bul.","Önce altındakiyle, sonra üstündekiyle tart.")];
    F.push(Object.assign({},T(K2,s[3],3,h2,"Yeni sandığı tart, kulede doğru yere götür.","Okti'nin aşağı inen kolundaki sandık daha ağırdır.")));return F}
  throw new Error("denge üretilemedi")}};
GOREV.denge="Okti'nin kollarında tart, ağır sandığı alta koy";
/*denge]*/

/*[olcu*/
// =====================================================================================
// 3) KABUKLA ÖLÇ (olcu, 16 Ocak): konu aynı (standart olmayan birimle uzunluk ölçme, önce tahmin).
//    - amaç: balığa kendi boyunda kabuktan yuva yapmak. Çocuk sepetten kabuk alır, tepsiye ayırır (dağınık durur, balıkla yan yana gelmez)
//    - Tamam'da kabuklar iki kazık arasına uç uca dizilir: yetmezse açık kalan yer, fazlaysa kazığı geçen kabuklar turuncu yanar; kilit açılınca kabuklar tepsiye döner
//    - doğruda balık yuvasına iner, kabuklar numaralanır; sahne tur geçişine kadar durur (eski sürümde 170 kare sonra çizim hatası olup sahne siliniyordu)
//    - "büyük kabuk" sepette de tepside de gerçekten büyüktür. Turlar aynı balıkla sürer: balık büyür (3 → 6 kabuk), aynı balık büyük kabukla (4), kocaman balık (5–6 büyük)
// =====================================================================================
const OL={W:380,H:382,bg:denizBg,X0:30,ZY:236,sepet:{x:274,y:246,w:100,h:78},tepsi:{x:8,y:252,w:256,h:71},SX:324,
  enCok(f){return f.bir>30?9:10},
  yer(f,i){return{x:this.tepsi.x+27+(i%5)*49.5+((i*7)%3-1)*2.5,y:this.tepsi.y+18+Math.floor(i/5)*34+((i*5)%3-1)*.6,r:((i*11)%5-2)*.06}},
  dizi(f,i){return{x:this.X0+i*f.bir+f.bir/2,y:this.ZY+3-(f.bir-1)/1.04/2,r:0}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S._pt=null;S.n=0;S.kar=null;S.P=[];S.boyu=S.boyu||f.boy*f.bir;S.in=0;S.sak=null;
    A.btn("↩ Geri al",()=>this.geri(S));
    A.btn("Tamam",()=>{if(S.locked||(S.kar&&!S.kar.bitti))return;if(S.kar)this.don(S);if(!S.n){bosSoz(S,"Önce sepetten kabuk ayır.");return}S.msg=null;S.kar={t0:S.t,n:S.n,say:0,bitti:false}},"")},
  don(S){S.kar=null;S.n=0;S.P=[]},
  geri(S){if(S.locked||(S.kar&&!S.kar.bitti))return;if(S.kar)this.don(S);if(!S.n)return;S.n--;S.P.length=S.n;S.msg=null;mesajSil();ses("pop")},
  down(p,S,A){const f=S.f;if(S.locked||(S.kar&&!S.kar.bitti))return;if(S.kar)this.don(S);
    if(hit(p,this.sepet,4)){if(S.n>=this.enCok(f)){soyle(S,"Tepsi doldu, bu kadar yeter.");return}S.n++;S.P.push({x:this.SX,y:272,r:0});S.msg=null;mesajSil();ses("pop");return}
    if(hit(p,this.tepsi,2)&&S.n){this.geri(S);return}
    soyle(S,"Sepete dokun, kabuk ayır.")},
  kabuk(x,cx,cy,bir,o){return spr(x,"hr_spiral_shell",cx,cy,bir-1,Object.assign({yon:"w"},o||{}))},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,d=tik(S),ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,X0=this.X0,ZY=this.ZY,L=f.boy*f.bir,K=S.kar;
    if(K&&!K.bitti){const n=clamp(Math.floor((S.t-K.t0-14)/10)+1,0,K.n);if(S.t-K.t0>=14&&n>K.say){K.say=n;ses("pop")}
      if(S.t-K.t0>14+K.n*10+26){K.bitti=true;K.t1=S.t;if(K.n===f.boy){S.okT=S.t;kabarcik(S,X0+L/2,ZY-60,14);A.done()}else{soyle(S,K.n<f.boy?"Balığın ucuna kadar kaç kabuk daha sığar?":"Kaç kabuk balığın boyunu geçti?");A.fail()}}}
    else if(K&&!ok&&!kilitli()&&S.t-K.t1>30)this.don(S);
    const diz=ok||!!S.kar;S.boyu=yak(S.boyu,L,d,.07);S.in=yak(S.in,ok?1:0,d,.07);
    kum(x,W,ZY-4,H-ZY+4);
    // balık: yüzerken salınır, ölçerken durur, doğruda yuvasına iner (kabukların arkasında)
    const B=sprBoy("hr_fish",S.boyu,{yon:"w"}),dur=yak(S.dur||0,S.kar||ok?1:0,d,.12),kh=(f.bir-1)/1.04;S.dur=dur;const ust=ZY-kh-16-B.h/2,ic=ZY-B.h*.42,fy=ust+(ic-ust)*S.in+Math.sin(S.t/17)*6.5*(1-dur)*a+(ok?Math.sin(S.t/12)*1.6*a:0);
    // iki kazık ve ölçme çizgileri: balığın kuyruğu ve burnu
    const kaz=(px)=>{x.save();x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=1.8;x.setLineDash([5,5]);x.beginPath();x.moveTo(px,ust-B.h*.3);x.lineTo(px,ZY-kh-6);x.stroke();x.restore();x.save();x.fillStyle="#8a5a2b";x.strokeStyle="#5d3a16";x.lineWidth=1.2;x.beginPath();x.roundRect(px-3,ZY-kh-8,6,kh+14,2.5);x.fill();x.stroke();x.restore()};
    if(!ok)[X0-3,X0+L+3].forEach(kaz);
    spr(x,"hr_fish",X0+S.boyu/2,fy,S.boyu,{yon:"w",flip:true,renk:"mavi",rot:Math.sin(S.t/26)*.035*(1-dur)*a});if(S.t-(S.kbt||0)>70&&!ok){S.kbt=S.t;kabarcik(S,X0+S.boyu+20,fy-4,2)};
    if(ok)[X0-3,X0+L+3].forEach(kaz);
    // örnek kabuk: bir kabuğun yeri
    if(!diz){const q=this.dizi(f,0);x.save();x.fillStyle="rgba(255,255,255,.2)";x.strokeStyle="#fff";x.lineWidth=1.8;x.setLineDash([4,3]);x.beginPath();x.roundRect(X0+1,q.y-kh/2-2,f.bir-1,kh+3,5);x.fill();x.stroke();x.restore();this.kabuk(x,q.x,q.y,f.bir-1,{al:.62})}
    // sepet ve tepsi
    x.save();x.fillStyle="rgba(60,40,10,.22)";x.beginPath();x.ellipse(this.SX,this.sepet.y+this.sepet.h-1,42,5,0,0,PI2);x.fill();x.restore();
    sprG(x,"hr_basket",this.SX,this.sepet.y+this.sepet.h,80,{yon:"w"});for(let i=0;i<(f.bir>30?3:4);i++){const m=f.bir>30?[[-22,1],[1,-4],[24,1]]:[[-25,2],[-8,-3],[9,-2],[25,2]];this.kabuk(x,this.SX+m[i][0],this.sepet.y+37+m[i][1]+Math.sin(S.t/15+i*1.3)*1.2*a,f.bir,{rot:(i-1)*.12})}
    {const b=this.tepsi;x.save();x.globalAlpha=1-.9*S.in;x.fillStyle="rgba(60,40,10,.25)";x.beginPath();x.roundRect(b.x+1,b.y+4,b.w,b.h,13);x.fill();x.fillStyle="#b9793a";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,13);x.fill();x.strokeStyle="#7a4a1e";x.lineWidth=2;x.stroke();x.fillStyle="#e9bd83";x.beginPath();x.roundRect(b.x+5,b.y+4,b.w-10,b.h-9,9);x.fill();x.restore();if(!S.n)yaz(x,"ayırdığın kabuklar",b.x+b.w/2,b.y+b.h/2,14,"rgba(96,58,20,.75)","800")}
    // kabuklar: sepetten tepsiye, Tamam'da tepsiden kazıkların arasına
    for(let i=0;i<S.n;i++){const P=S.P[i],git=S.kar&&S.t-S.kar.t0>=14+i*10,q=ok||git?this.dizi(f,i):this.yer(f,i);P.x=yak(P.x,q.x,d,.24);P.y=yak(P.y,q.y,d,.24);P.r=yak(P.r,q.r,d,.24);
      const uz=Math.hypot(P.x-q.x,P.y-q.y),fz=S.kar&&S.kar.bitti&&!ok&&i>=f.boy,zip=ok&&z>i*7?-Math.abs(Math.sin((z-i*7)/11))*3.5*a:0;this.kabuk(x,P.x,P.y-(uz>14?Math.min(12,uz*.12):0)+zip+(fz?Math.sin(S.t/4+i)*1.6:0),f.bir,{rot:P.r+(diz?0:Math.sin(S.t/21+i*1.9)*.07*a)});
    }
    if(S.kar&&S.kar.bitti&&!ok&&S.n>f.boy){x.save();x.strokeStyle="#ff7a1a";x.lineWidth=3.5;x.beginPath();x.roundRect(X0+L+4,ZY-kh-3,(S.n-f.boy)*f.bir-2,kh+8,9);x.stroke();x.restore()}
    if(S.kar&&S.kar.bitti&&!ok&&S.n<f.boy){const px=X0+S.n*f.bir;x.save();x.fillStyle="rgba(255,150,40,.4)";x.strokeStyle="rgba(255,122,26,"+(.65+.35*Math.sin(S.t/8))+")";x.lineWidth=3;x.setLineDash([7,5]);x.beginPath();x.roundRect(px+2,ZY-kh-1,L-S.n*f.bir-4,kh+4,8);x.fill();x.stroke();x.restore()}
    if(ok)for(let i=0;i<S.n;i++)if(z>8+i*8)rozet(x,i+1,X0+i*f.bir+f.bir/2,ZY+15,10,"#1f7a55");
    kabarcikCiz(x,S);
    serit0(x,W,H,{h:52,ow:52,ox:34,soz:sozSec(S,ok,"Yuva tam balığın boyunda!",K&&!K.bitti?"Kabuklar uç uca diziliyor…":S.n?"Yeter mi? Hazırsan Tamam'a bas.":"Tahmin et: sepete dokun, kabuk ayır."),mood:ok?"wow":"happy",hop:z})}};
OYUN.olcu={sinif:1,spec:F=>Object.assign({},OL),denet(f){return OL.X0+f.boy*f.bir>372?"balık sığmıyor":f.boy>=OL.enCok(f)?"tepsi yetmiyor":null},uret(r){
  const k1=ri(r,3,4),k4=ri(r,5,6),T=(boy,bir,q,t,ip)=>({boy,bir,a:"olc-"+boy+"-"+bir,t,q,hint:ip,ansTxt:"Yuva "+boy+" kabuk uzunluğunda",celebMs:3200});
  return[T(k1,24,"Balığa kabuktan yuva yapıyoruz. Yuva balık boyunda olsun. Kaç kabuk gerekir?","Tahmin et, ölç","Soluk kabuğa bak: iki kazık arasına kaç tane sığar?"),
    T(6,24,"Balık büyüdü, yuvası dar geldi. Şimdi kaç kabuk ayırmalısın?","Tahmin et, ölç","Balık uzayınca daha çok kabuk gerekir."),
    T(4,36,"Aynı balığa bu kez büyük kabuklarla yuva yap. Kaç büyük kabuk yeter?","Büyük birimle ölçme","Kabuk büyüyünce daha az kabuk yeter."),
    T(k4,36,"Balık kocaman oldu. Yeni yuvasına kaç büyük kabuk gerekir?","Büyük birimle ölçme","Soluk kabuğu balığın boyunca kaydırdığını düşün."),
    T(7,24,"Balığa kendi boyunda yuva yap. Kaç kabuk gerekir?","Tahmin et, ölç","Soluk kabuğa bak: iki kazık arasına kaç tane sığar?")]}};
GOREV.olcu="Balığa kendi boyunda kabuktan yuva yap";
/*olcu]*/

/*[boy*/
// =====================================================================================
// 4) BALIK BOYU (boy, 13 Ocak): konu aynı (uzunluk karşılaştırma). Oynanış aynı (iki balığa dokun, yerleri değişsin).
//    - amaç: gece oldu, her balık kendi boyundaki çukurda uyur. Havada duran bej kareler yerine deniz tabanında kum çukurları (kesit)
//    - balıklar çukurlarının üstünde yüzer; Tamam'da iner: uzun balık çukura giremez, kenarlarda asılı kalır; kısa balığın yanlarında boş yer kalır
//    - hiç yer değiştirmeden Tamam deneme sayılmaz. Doğruda balıklar çukurlarında uyur
//    - turlar aynı balıklarla sürer: 3 balık → 4 → 5 (boy farkları küçülür) → balıklar büyür, çukurlar değişir (farklar en küçük)
//    - balıklar büyüdü: en küçüğü 33 birim, en büyüğü 80 birim (eskiden 1. turda 30–50)
// =====================================================================================
const BO_TUR=[["hr_fish","mavi"],["hr_tropical_fish",""],["hr_fish","kirmizi"],["hr_fish","turuncu"],["hr_fish","turkuaz"]];
const BO={W:380,H:356,KY:240,PAY:6,
  bg(x,W,H,t){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#3a78b8");g.addColorStop(.55,"#1f5590");g.addColorStop(1,"#143f70");x.fillStyle=g;x.fillRect(0,0,W,H-1);x.save();x.fillStyle="rgba(220,235,255,.09)";x.beginPath();x.moveTo(250,0);x.lineTo(330,0);x.lineTo(214+Math.sin(t/60)*8,H);x.lineTo(70+Math.sin(t/60)*8,H);x.fill();
    for(let i=0;i<16;i++){const px=(i*61+17)%W,py=14+(i*47)%206+Math.sin(t/40+i)*3;x.globalAlpha=.25+.4*Math.abs(Math.sin(t/38+i*1.7));x.fillStyle="#d8f0ff";x.beginPath();x.arc(px,py,1.3+i%2*.6,0,PI2);x.fill()}x.restore()},
  boy(f,id){const t=BO_TUR[id];return sprBoy(t[0],f.B[id],{yon:"w",renk:t[1]||undefined})},
  cuk(f){const n=f.cuk.length,top=f.cuk.reduce((s,v)=>s+v+this.PAY,0),ar=(this.W-top)/(n+1);let X=ar;return f.cuk.map(v=>{const w=v+this.PAY,q={x:X,w,cx:X+w/2,ar,der:Math.round(v/1.42*.66)};X+=w+ar;return q})},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S._pt=null;S.sel=null;S.sira=f.ilk.slice();S.in=null;S.u=S.u||0;S.oyn=0;S.C=this.cuk(f);S.P=S.P||{};S.L=S.L||{};
    S.sira.forEach((id,j)=>{if(!S.P[id])S.P[id]={x:j%2?this.W+50:-50,y:80+j*20};if(!S.L[id])S.L[id]=f.B[id]});
    A.btn("Tamam",()=>{if(S.locked||(S.in&&!S.in.bitti))return;S.sel=null;if(S.sira.every((id,j)=>id===f.ilk[j])){bosSoz(S,"Önce iki balığın yerini değiştir.");return}
      S.msg=null;const F=S.sira.map((id,j)=>Math.sign(f.B[id]-f.cuk[j]));S.in={t0:S.t,F,bad:F.findIndex(v=>v),bitti:false}},"")},
  down(p,S,A){if(S.locked||(S.in&&!S.in.bitti))return;S.in=null;let j=S.sira.findIndex((id,k)=>{const P=S.P[id],B=this.boy(S.f,id);return Math.abs(p.x-P.x)<B.w/2&&Math.abs(p.y-P.y)<B.h/2});if(j<0)j=S.C.findIndex(q=>p.x>=q.x-q.ar/2&&p.x<=q.x+q.w+q.ar/2);if(j<0||p.y>this.KY+50){S.sel=null;return}
    if(S.sel==null){S.sel=j;S.msg=null}else if(S.sel===j)S.sel=null;else{const a=S.sira[S.sel];S.sira[S.sel]=S.sira[j];S.sira[j]=a;S.sel=null;S.msg=null;mesajSil()}ses("pop")},
  kumCiz(x,S,W,H){const KY=this.KY;x.save();x.beginPath();x.moveTo(0,KY);S.C.forEach(q=>{const r=Math.min(14,q.w*.3);x.lineTo(q.x,KY);x.lineTo(q.x+1,KY+q.der-r);x.quadraticCurveTo(q.x+2,KY+q.der,q.x+r+2,KY+q.der);x.lineTo(q.x+q.w-r-2,KY+q.der);x.quadraticCurveTo(q.x+q.w-2,KY+q.der,q.x+q.w-1,KY+q.der-r);x.lineTo(q.x+q.w,KY)});x.lineTo(W,KY);x.lineTo(W,H);x.lineTo(0,H);x.closePath();const g=x.createLinearGradient(0,KY,0,H);g.addColorStop(0,"#f0dba6");g.addColorStop(1,"#cfae6e");x.fillStyle=g;x.fill();x.strokeStyle="#a98246";x.lineWidth=2.4;x.stroke();
    x.fillStyle="#f8e9c2";S.C.forEach(q=>[-1,1].forEach(s=>{const cx=s<0?q.x:q.x+q.w,r=Math.min(q.ar*.44,11);x.beginPath();x.ellipse(cx+s*r,KY+.5,r,5.5,0,Math.PI,PI2);x.fill()}));x.fillStyle="rgba(150,110,60,.3)";[[.16,60,4],[.5,56,3],[.68,72,4],[.9,64,3.5],[.36,88,3],[.82,96,3]].forEach(q=>{x.beginPath();x.ellipse(q[0]*W,KY+q[1],q[2]*1.6,q[2],0,0,PI2);x.fill()});x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,KY=this.KY,d=tik(S),ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,I=S.in;
    const N0=S.sira.length,son_=I?(I.bad<0?N0-1:I.bad):0;if(I&&!I.bitti&&S.t-I.t0>40+son_*20){I.bitti=true;I.t1=S.t;if(I.bad<0){S.okT=S.t;kabarcik(S,190,150,12);A.done()}else{soyle(S,I.F[I.bad]>0?"Sallanan balığa daha uzun çukur gerek: hangisi?":"Sallanan balığa daha kısa çukur gerek: hangisi?");A.fail()}}
    else if(I&&I.bitti&&!ok&&!kilitli()&&S.t-I.t1>40)S.in=null;
    S.U=S.U||[];S.sira.forEach((id,j)=>{S.U[j]=yak(S.U[j]||0,ok||(S.in&&j<=son_&&S.t-S.in.t0>j*20)?1:0,d,.11)});this.kumCiz(x,S,W,H);
    S.sira.forEach((id,j)=>{const u=S.U[j],q=S.C[j],P=S.P[id],t=BO_TUR[id];S.L[id]=yak(S.L[id],f.B[id],d,.06);const B=sprBoy(t[0],S.L[id],{yon:"w",renk:t[1]||undefined}),fr=Math.sign(f.B[id]-f.cuk[j]),sec=S.sel===j,ust=j%2?152:74,ic=fr>0?KY-B.h/2+3:KY+q.der-B.h/2-1;
      const hx=q.cx+(clamp(q.cx,B.w/2+8,W-B.w/2-8)-q.cx)*(1-u),hy=ust+(ic-ust)*u;P.x=yak(P.x,hx,d,.14);P.y=yak(P.y,hy,d,.2);const sal=sec||u>.5?0:1,bad=I&&I.bitti&&!ok&&I.bad===j;
      // hangi çukurun üstünde olduğu: kabarcıklı iz
      if(u<.4){x.save();x.fillStyle="rgba(255,255,255,"+(.55*(1-u*2.4))+")";for(let y=P.y+B.h/2+10;y<KY-6;y+=11){x.beginPath();x.arc(P.x+(q.cx-P.x)*clamp((y-P.y)/(KY-P.y),0,1)+Math.sin(y*.12+S.t/16)*1.6,y,1.9,0,PI2);x.fill()}x.restore()}
      if(sec){x.save();x.strokeStyle="#ffd43b";x.lineWidth=3.5;x.fillStyle="rgba(255,214,60,.2)";x.beginPath();x.ellipse(P.x,P.y,B.w/2+9,B.h/2+9,0,0,PI2);x.fill();x.stroke();x.restore()}
      spr(x,t[0],P.x+Math.sin(S.t/23+id*2)*3.2*sal*a+(bad?Math.sin(S.t/3)*3:0),P.y+Math.sin(S.t/15+id*1.7)*5*sal*a+(ok?Math.sin(S.t/24+id)*1.2:0),S.L[id],{yon:"w",renk:t[1]||undefined,flip:true,rot:(fr>0&&u>.7?.07:0)+Math.sin(S.t/19+id)*.05*sal*a});
      // yanlış: sığmayan uçlar ya da boş kalan yanlar turuncu
      if(I&&I.bitti&&!ok&&fr&&j===I.bad){x.save();x.strokeStyle="#ff7a1a";x.lineWidth=3.5;x.lineCap="round";if(fr>0){[-1,1].forEach(s=>{const ex=q.cx+s*B.w/2,kx=q.cx+s*q.w/2;x.beginPath();x.moveTo(kx,KY-3);x.lineTo(ex,KY-3);x.stroke()})}else{[-1,1].forEach(s=>{const ex=q.cx+s*(B.w/2+1),kx=q.cx+s*(q.w/2-3);x.beginPath();x.moveTo(ex,KY+3);x.lineTo(kx,KY+3);x.stroke()})}x.restore()}
      if(ok&&z>20+j*9)for(let i=0;i<2;i++){const v=((z+i*34+j*13)%68)/68;yaz(x,"z",P.x+B.w*.32+v*12,P.y-B.h/2-4-v*22,14+v*7,"rgba(255,255,255,"+(1-v)*.95+")","900")}});
    kabarcikCiz(x,S);
    serit0(x,W,H,{h:54,soz:sozSec(S,ok,"Hepsi çukuruna tam sığdı. İyi uykular!",I&&!I.bitti?"Balıklar çukurlarına iniyor…":S.sel!=null?"Şimdi yer değiştireceği balığa dokun.":"İki balığa dokun, yerleri değişsin."),mood:ok&&z>40?"sleep":ok?"wow":"happy",hop:ok&&z<40?z:0})}};
// diziliş: tek döngü (hiçbir balık kendi çukurunda başlamaz)
OYUN.boy={sinif:1,spec:F=>Object.assign({},BO),denet(f){const v=f.ilk.map(id=>f.B[id]);if(v.some((q,j)=>q===f.cuk[j]))return"başta yerinde balık var";const g=(BO.W-f.cuk.reduce((s,q)=>s+q+BO.PAY,0))/(f.cuk.length+1);return v.slice().sort().join()!==f.cuk.slice().sort().join()?"boylar tutmuyor":g<6?"duvar ince "+g:null},uret(r){
  const ad=karis(r,[0,1,2,3,4]),B1={[ad[0]]:80,[ad[1]]:54,[ad[2]]:33},B2=Object.assign({},B1,{[ad[3]]:66}),B3=Object.assign({},B2,{[ad[4]]:43}),B4={[ad[0]]:80,[ad[3]]:71,[ad[1]]:62,[ad[4]]:53,[ad[2]]:44};
  // çukur sırası: art arda sıralı olmasın, bir önceki turla aynı olmasın; balıklar çukurlardan bir kaydırılmış başlar
  let once="";const T=(ids,B,tek,q,ip)=>{let c,ilk;for(let k=0;k<400;k++){c=karis(r,ids);const v=c.map(id=>B[id]),art=v.every((p,i)=>!i||p>v[i-1]),az=v.every((p,i)=>!i||p<v[i-1]);if(art||az||c.join()===once)continue;const n=c.length;
      if(tek){const s=karis(r,[...Array(n).keys()]),g=[];s.forEach((p,i)=>g[p]=c[s[(i+1)%n]]);ilk=g}else{const s=karis(r,[...Array(n).keys()]),g=[];[[0,1,2],[3,4]].forEach(L=>L.forEach((p,i)=>g[s[p]]=c[s[L[(i+1)%L.length]]]));ilk=g}break}once=c.join();
    return{B:Object.assign({},B),cuk:c.map(id=>B[id]),ilk,a:"boy-"+c.join("")+"-"+ilk.join(""),t:"Boy karşılaştırma",q,hint:ip,ansTxt:"En uzun balık en uzun çukurda uyuyor",celebMs:3400}};
  return[T(ad.slice(0,3),B1,true,"Gece oldu. Her balık kendi boyundaki çukurda uyur. Balıkları yerlerine götür.","En uzun balığı en uzun çukurun üstüne götür."),
    T(ad.slice(0,4),B2,true,"Bir balık daha geldi, yerler karıştı. Herkesi kendi boyundaki çukura götür.","Önce en uzun ve en kısa balığın çukurunu bul."),
    T(ad,B3,false,"Beşinci balık da geldi. Her çukurun üstünde kendi boyunda balık olsun.","Burun ile kuyruk, çukurun iki ucuna denk gelmeli."),
    T(ad,B4,true,"Balıklar büyüdü, çukurlar değişti. Her balığa yine kendi boyunda çukur bul.","Boyu yakın iki balığı çukurlarıyla tek tek karşılaştır."),
    T(ad.slice(0,4),B2,true,"Balıkları boylarına uyan çukurlara götür.","En uzun balığı en uzun çukurun üstüne götür.")]}};
GOREV.boy="Her balığı kendi boyundaki çukura götür";
/*boy]*/

/*[mask1*/
// =====================================================================================
// 5) SAKLI SAYILAR (mask1, 15 Ocak): konu aynı (bütünden görüneni çıkarıp saklananı bulma). Oynanış aynı (saklı balıklara yer çiz).
//    - ince dallı mercan yerine arkası görünmeyen kaya; "bir balık daha geçti" denince balık gerçekten kayanın arkasına yüzer
//    - yanlışta saklı balıklar GÖSTERİLMEZ: yer azsa yalnız bir balık kayanın üstünden bakar ("bana yer yok"), yer çoksa son yer boş kalıp sallanır;
//      kilit açılınca balık geri saklanır. Balıkların hepsi ancak doğru sayıda yer çizilince öne çıkar
// =====================================================================================
const MA={W:380,H:340,bg:denizBg,KX:292,GY:266,
  kut(){return{x:14,y:206,w:156,h:46}},
  gor(i){return{x:34+(i%5)*38,y:88+Math.floor(i/5)*42}},
  yer(i){return{x:254+(i%3)*32,y:168+Math.floor(i/3)*31}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S._pt=null;S.n=0;S.ac=null;S.gel=S.t;
    A.btn("↩ Geri al",()=>{if(S.locked||(S.ac&&!S.ac.bitti))return;if(S.ac)this.don(S);if(S.n){S.n--;S.msg=null;ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||(S.ac&&!S.ac.bitti))return;if(S.ac)this.don(S);if(!S.n){bosSoz(S,"Önce saklı balıklar için düğmeye dokun.");return}S.msg=null;S.ac={t0:S.t,n:S.n,tip:S.n===f.sak?"tam":S.n<f.sak?"az":"cok",bitti:false}},"")},
  don(S){S.ac=null;S.n=0},
  down(p,S,A){if(S.locked||(S.ac&&!S.ac.bitti))return;if(S.ac)this.don(S);if(hit(p,this.kut(),3)){if(S.n>=9){soyle(S,"Kayada yer kalmadı.");return}S.n++;S.msg=null;mesajSil();ses("pop");return}
    soyle(S,"Her saklı balık için düğmeye bir kez dokun.")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,C=S.ac,vis=f.top-f.sak,KX=this.KX,GY=this.GY;
    if(C&&!C.bitti&&S.t-C.t0>46){C.bitti=true;C.t1=S.t;if(C.tip==="tam"){S.okT=S.t;kabarcik(S,KX,150,14);A.done()}else{soyle(S,C.tip==="az"?"Görünen balıkları say. "+f.top+" olması için kaç tane daha gerek?":"Kaç yer boş kaldı? Kaç yer yeterdi?");A.fail()}}
    else if(C&&C.bitti&&!ok&&!kilitli()&&S.t-C.t1>30)this.don(S);
    // fotoğraf: bütün balıklar
    x.save();x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.roundRect(11,9,360,50,8);x.fill();x.fillStyle="#fffdf2";x.beginPath();x.roundRect(10,6,360,50,8);x.fill();x.strokeStyle="#c9b98a";x.lineWidth=2;x.stroke();x.restore();yaz(x,"fotoğraf",52,32,17,"#6b5a35","900");
    for(let i=0;i<f.top;i++)spr(x,"hr_fish",110+i*26+(i>4?13:0),31,24,{renk:"mavi"});
    kum(x,W,GY-8,H-GY+8);
    // görünen balıklar
    for(let i=0;i<vis;i++){const q=this.gor(i);spr(x,"hr_fish",q.x+Math.sin(S.t*.03+i)*4*a,q.y+Math.sin(S.t*.05+i*1.3)*3.5*a,34,{renk:"mavi",rot:Math.sin(S.t/22+i)*.05*a})}
    // az önce kayanın arkasına geçenler
    const g=S.t-S.gel;if(f.gec&&g<80)for(let j=0;j<f.gec;j++){const q=this.gor(vis+j),u=yum((g-j*12)/60);if(u<1)spr(x,"hr_fish",q.x+(KX-q.x)*u,q.y+(196-q.y)*u+Math.sin(u*Math.PI)*-14,34,{renk:"mavi",flip:true})}
    // yer bulamayan balık: kayanın üstünden bakar (kayanın arkasında çizilir)
    if(C&&C.tip==="az"){const u=C.bitti&&!ok?1:yum((S.t-C.t0-10)/30);spr(x,"hr_fish",KX-8,150-u*57+Math.sin(S.t/7)*1.5,34,{renk:"mavi",flip:true})}
    x.save();x.fillStyle="rgba(60,40,10,.25)";x.beginPath();x.ellipse(KX,GY,84,7,0,0,PI2);x.fill();x.restore();sprG(x,"hr_rock",KX,GY+4,172,{yon:"w"});
    // çizilen yerler; doğruda balıklar yerlerine çıkar
    for(let i=0;i<S.n;i++){const q=this.yer(i),bos=C&&C.bitti&&!ok&&C.tip==="cok",dx=bos?Math.sin(S.t/3)*2.5:0;x.save();x.setLineDash(ok?[]:[4,3]);x.strokeStyle=ok?"#1f9d68":bos?"#ff7a1a":"#5b3fd6";x.lineWidth=bos?3.5:2.6;x.fillStyle=ok?"rgba(210,255,232,.9)":"rgba(255,255,255,.6)";x.beginPath();x.arc(q.x+dx,q.y,13.5,0,PI2);x.fill();x.stroke();x.restore();
      if(ok){const u=yum((z-i*7)/16);if(u>0)spr(x,"hr_fish",q.x,q.y-Math.abs(Math.sin(Math.max(0,z-i*7-16)/10))*2.5*a,24*u,{renk:"mavi"})}}
    if(!ok){const b=this.kut();kutuCiz(x,b,"＋ 1 saklı balık",17)}
    kabarcikCiz(x,S);
    serit0(x,W,H,{h:54,soz:sozSec(S,ok,f.sak+" balık saklıymış!",C&&!C.bitti?"Balıklar yerlerine çıkacak mı?":S.n?"Yerler yeter mi? Fotoğrafa bak.":"Kayanın arkasında kaç balık var?"),mood:ok?"wow":"happy",hop:z})}};
OYUN.mask1={sinif:1,spec:F=>Object.assign({},MA),denet(f){return f.top>10||f.sak<1||f.sak>8||f.sak>=f.top?"sayı "+f.top+"/"+f.sak:null},uret(r){
  const n1=ri(r,6,7),s1=ri(r,2,3),n2=ri(r,9,10),s2=7-(s1+1),T=(top,sak,gec,q,t,ip)=>({top,sak,gec,a:"sak-"+top+"-"+sak,t,q,hint:ip,ansTxt:top+" balığın "+sak+" tanesi saklıydı",celebMs:3000});
  return[T(n1,s1,0,"Fotoğrafta "+n1+" balık var. Kayanın arkasında kaç balık saklı? Her biri için düğmeye bir kez dokun.","Görünmeyen miktar","Görünenleri say, fotoğraftakilerle karşılaştır."),
    T(n1,s1+1,1,"Bir balık daha kayanın arkasına geçti. Şimdi kaç balık saklı?","Görünmeyen miktar","Görünenlerden fotoğraftaki sayıya kadar say."),
    T(n2,s2,0,"Yeni fotoğrafta "+n2+" balık var. Kayanın arkasında kaç balık saklı? O kadar kez düğmeye dokun.","10'a tamamlama","Görünenlerin üstüne say."),
    T(n2,s2+2,2,"İki balık daha saklandı. Kayanın arkasında kaç balık oldu?","10'a tamamlama","Görünenleri say, "+ek(n2,"e")+" kadar üstüne say."),
    T(8,5,0,"Fotoğrafta 8 balık var. Çoğu saklandı. Kaç balık saklı?","Görünmeyen miktar","Görünenleri say, fotoğraftakilerle karşılaştır.")]}};
GOREV.mask1="Kayanın arkasına saklanan balıkları bul";
/*mask1]*/

/*[pbal1*/
// =====================================================================================
// 6) BALON BALIĞI (pbal1, 20 Ocak): konu aynı (aynısını ekleme, 1 fazlası, hedef sayıya ulaşma).
//    KARAR (Sinan hoca, 30.12): "aynısı kadar" 1. sınıfa zordu; iki kart var: "1 git" (bir çizgi) ve "2 git" (iki çizgi).
//    Çocuk hamleleri önce planlar, balık kıpırdamaz; Tamam'da planı sırayla yapar. Uzaklık, hamle sayısından az hamlede bitmez.
//    Turlar aynı balıkla sürer: her tur balık bir önceki simidin sayısından başlar, son simit 20 dolayında.
// =====================================================================================
const PB={W:380,H:372,bg:denizBg,LY:206,X(v){return 28+v*16.2},
  don(S){S.kos=null;S.plan=[];S.hv=S.f.start},
  dug(i){return{x:i?196:20,y:254,w:164,h:50}},
  slot(f,i){const w=f.k>3?84:92,x0=(380-f.k*w-(f.k-1)*8)/2;return{x:x0+i*(w+8),y:8,w,h:38}},
  yap(v,m){return v+1+m},
  // hamle simgesi: her adım bir çizgi
  cizgi(x,cx,cy,n,L,col){x.save();x.strokeStyle=x.fillStyle=col||"#1f7fc4";x.lineWidth=4;x.lineCap="round";const x0=cx-n*L/2;for(let i=0;i<n;i++){x.beginPath();x.moveTo(x0+i*L+5,cy);x.lineTo(x0+(i+1)*L-5,cy);x.stroke()}for(let i=0;i<=n;i++){x.beginPath();x.arc(x0+i*L,cy,3.6,0,PI2);x.fill()}x.restore()},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S._pt=null;S.plan=[];S.kos=null;if(S.gv==null)S.gv=f.start;S.hv=f.start;
    A.btn("↩ Geri al",()=>{if(S.locked||(S.kos&&!S.kos.bitti))return;if(S.kos)this.don(S);if(S.plan.length){S.plan.pop();S.msg=null;ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||(S.kos&&!S.kos.bitti))return;if(S.kos)this.don(S);if(!S.plan.length){bosSoz(S,"Önce plan yap: 1 git ya da 2 git seç.");return}if(S.plan.length<f.k){bosSoz(S,f.k-S.plan.length+" hamle daha seç.");return}S.msg=null;S.hv=f.start;S.gv=f.start;
      const yol=[f.start];let tas=false;S.plan.forEach(m=>{const v=this.yap(yol[yol.length-1],m);if(v>20)tas=true;yol.push(Math.min(v,21))});S.kos={t0:S.t,yol,tas,bitti:false}},"")},
  down(p,S,A){const f=S.f;if(S.locked||(S.kos&&!S.kos.bitti))return;if(S.kos)this.don(S);for(let i=0;i<2;i++)if(hit(p,this.dug(i),2)){if(S.plan.length>=f.k){soyle(S,"Plan doldu. Geri al ile değiştir.");return}S.plan.push(i);S.msg=null;mesajSil();ses("pop");return}
    for(let i=0;i<S.plan.length;i++)if(hit(p,this.slot(f,i),2)){S.plan.splice(i,1);S.msg=null;ses("pop");return}},
  kartCiz(x,b,m,o){o=o||{};kart(x,b,"",17,{bg:o.bg||(m?"#fff3d6":"#e7f6ff"),line:o.line||(m?"#d98a1c":"#1f7fc4"),lw:o.lw||2.4});this.cizgi(x,b.x+b.w/2,b.y+10,m+1,19,m?"#d98a1c":"#1f7fc4");yaz(x,(m+1)+" git",b.x+b.w/2,b.y+27,17,"#22314d","900")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,LY=this.LY,d=tik(S),ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,K=S.kos,AD=34;
    let adim=-1,u=0;if(K){const e=S.t-K.t0-8;adim=clamp(Math.floor(e/AD),0,K.yol.length-2);u=K.bitti?1:yum(clamp((e-adim*AD)/(AD-8),0,1));if(!K.bitti){S.hv=K.yol[adim]+(K.yol[adim+1]-K.yol[adim])*u;S.gv=S.hv;
        if(e>=(K.yol.length-1)*AD+10){K.bitti=true;K.t1=S.t;const son=K.yol[K.yol.length-1];if(son===f.target&&!K.tas){S.okT=S.t;kabarcik(S,this.X(son),LY-40,14);A.done()}else{soyle(S,K.tas?"Sayı yolu 20'de bitiyor. Balık simidi kaç sayı geçti?":son<f.target?"Balık hangi sayıda durdu? Simide kaç sayı kaldı?":"Balık hangi sayıda durdu? Simidi kaç sayı geçti?");A.fail()}}}}
    if(K&&K.bitti&&!ok&&!kilitli()&&S.t-K.t1>30)this.don(S);
    S.gv=yak(S.gv,S.hv,d,K&&!K.bitti?1:.1);
    kum(x,W,LY+44,H-LY-44);
    // plan yerleri
    for(let i=0;i<f.k;i++){const b=this.slot(f,i);if(i<S.plan.length)this.kartCiz(x,b,S.plan[i],K&&adim===i&&!K.bitti?{line:"#ffb020",lw:4}:K&&K.bitti&&ok?{line:"#1f9d68",lw:3}:null);else{x.save();x.fillStyle="rgba(255,255,255,.16)";x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=2;x.setLineDash([6,5]);x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();x.stroke();x.restore();yaz(x,(i+1)+". hamle",b.x+b.w/2,b.y+b.h/2+1,17,"rgba(255,255,255,.9)","800")}}
    // sayı yolu
    x.save();x.strokeStyle="rgba(255,255,255,.92)";x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(this.X(0)-8,LY);x.lineTo(this.X(20)+8,LY);x.stroke();for(let v=0;v<=20;v++){const px=this.X(v),b=v%5===0;x.lineWidth=b?2.6:1.5;x.beginPath();x.moveTo(px,LY-(b?8:5));x.lineTo(px,LY+(b?8:5));x.stroke()}x.restore();
    for(let v=0;v<=20;v+=5)if(Math.abs(v-f.target)>1)yaz(x,v,this.X(v),LY+22,17,"#fff","900");
    // hedef: can simidi
    const tx=this.X(f.target);if(ok){x.save();const g=x.createRadialGradient(tx,LY-40,8,tx,LY-40,58);g.addColorStop(0,"rgba(255,240,160,.9)");g.addColorStop(1,"rgba(255,240,160,0)");x.fillStyle=g;x.beginPath();x.arc(tx,LY-40,58,0,PI2);x.fill();x.restore()}
    spr(x,"e_1f6df",tx,LY-40+Math.sin(S.t/26)*1.6*a,ok?70:50,{rot:Math.sin(S.t/40)*.05*a});rozet(x,f.target,tx,LY+22,11.5,ok?"#1f9d68":"#e8590c");
    // yapılan hamlelerin yayları
    if(K)for(let i=0;i<=adim;i++){const v0=K.yol[i],v1=i<adim||K.bitti?K.yol[i+1]:v0+(K.yol[i+1]-v0)*u,m=S.plan[i];for(let q=v0;q<v1-.05;q++){const x0=this.X(q),x1=this.X(Math.min(q+1,v1,20.6));if(x1-x0<1)continue;x.save();x.strokeStyle=m?"#ffb020":"#7fd4ff";x.lineWidth=3.2;x.lineCap="round";x.beginPath();x.moveTo(x0,LY-9);x.quadraticCurveTo((x0+x1)/2,LY-31,x1,LY-9);x.stroke();x.restore()}}
    // yanlış: balık ile simit arası
    const gx=Math.min(this.X(Math.min(S.gv,20.6)),W-6-25);if(K&&K.bitti&&!ok&&Math.abs(gx-tx)>3){x.save();x.strokeStyle="rgba(255,122,26,"+(.6+.4*Math.sin(S.t/8))+")";x.lineWidth=8;x.lineCap="round";x.beginPath();x.moveTo(Math.min(gx,tx),LY);x.lineTo(Math.max(gx,tx),LY);x.stroke();x.restore()}
    // balık: her adımda bir küçük zıplayış
    const bs=50,sis=1,hop=K&&!K.bitti?-Math.abs(Math.sin(u*Math.PI*(S.plan[adim]+1)))*12:0,by=LY-12-bs/2+hop+(ok?-Math.abs(Math.sin(z/9))*5*a:Math.sin(S.t/20)*4.5*a);
    spr(x,"hr_blowfish",gx,by,bs*sis,{flip:true,rot:Math.sin(S.t/24)*.05*a});const sv=Math.round(S.gv);kart(x,{x:gx-17,y:by-bs/2-27,w:34,h:24},sv>20?"!":sv,18,{bg:"#fff",line:ok?"#1f9d68":"#22314d",lw:2,col:ok?"#1f7a55":"#22314d"});
    // hamle düğmeleri (tuvalde): ne yaptıkları üstlerinde yazar
    if(!ok)[0,1].forEach(i=>{const b=this.dug(i);kutuCiz(x,b,"",17);this.cizgi(x,b.x+b.w/2,b.y+13,i+1,30,i?"#d98a1c":"#1f7fc4");yaz(x,(i+1)+" git",b.x+b.w/2,b.y+34,20,"#5b3fd6","900")});
    kabarcikCiz(x,S);
    serit0(x,W,H,{h:52,ow:50,soz:sozSec(S,ok,"Balık simidin içinde!",K&&!K.bitti?(S.plan[adim]+1)+" sayı ileri gitti.":S.plan.length?(S.plan.length<f.k?f.k-S.plan.length+" hamle daha seç.":"Plan hazırsa Tamam'a bas."):"Bir karta dokun, planı kur."),mood:ok?"wow":"happy",hop:z})}};
OYUN.pbal1={sinif:1,spec:F=>Object.assign({},PB),denet(f){let L=[f.start];for(let i=0;i<f.k;i++){const N=[];L.forEach(v=>{[v+2,v+1].forEach(q=>{if(q<=20)N.push(q)})});if(N.includes(f.target))return i<f.k-1?"daha az hamlede varılıyor "+f.start+"→"+f.target:null;L=N}return"ulaşılmıyor "+f.start+"→"+f.target},uret(r){
  // uzaklıklar: 2, 2, 3 ya da 4 hamle; toplam 20'yi geçmez
  const D=sec(r,[[3,4,5,7],[4,3,5,7],[3,4,6,5],[4,3,6,5]]),s=[1];D.forEach((v,i)=>s.push(s[i]+v));const k=D.map(v=>Math.ceil(v/2)),SY=["","","İki","Üç","Dört"],
   T=(start,uz,q,ip)=>{const kk=Math.ceil(uz/2),y=[start];for(let i=0;i<kk;i++)y.push(Math.min(start+uz,y[i]+2));return{start,target:start+uz,k:kk,a:"pb-"+start+"-"+(start+uz),t:"1 ve 2 fazlası, ileri sayma",q,hint:ip,ansTxt:y.join(" → "),celebMs:3000}};
  return[T(s[0],D[0],"Balon balığı "+s[0]+"'de, can simidi "+ek(s[1],"de")+". "+SY[k[0]]+" hamle seç, balık simide varsın.","Balıkla simit arasında kaç sayı var?"),
    T(s[1],D[1],"Balık şimdi "+ek(s[1],"de")+". Simit "+ek(s[2],"de")+". Yine "+SY[k[1]].toLocaleLowerCase("tr")+" hamle seç.","Önce 2 giderse nereye varır? Kaç sayı kalır?"),
    T(s[2],D[2],"Simit "+ek(s[3],"e")+" gitti. Balık "+ek(s[2],"den")+" "+SY[k[2]].toLocaleLowerCase("tr")+" hamlede varsın.","Aradaki sayıları ikişer say. Tek kalan var mı?"),
    T(s[3],D[3],"Son yol! Simit "+ek(s[4],"de")+". Balık "+ek(s[3],"den")+" "+SY[k[3]].toLocaleLowerCase("tr")+" hamlede yetişsin.",ek(s[3],"den")+" ikişer say. "+ek(s[4],"e")+" kaç sayı kalır?"),
    T(2,3,"Balık 2'de, simit 5'te. İki hamle seç.","Balıkla simit arasında kaç sayı var?")]}};
GOREV.pbal1="Hamleleri planla, balon balığı simide varsın";
// ---- örnek: 3'teki balık önce 2, sonra 1 gider (6)
_ornekli(PB,430,f=>[{start:3,target:6,k:2},{_pt:null,plan:[],kos:null,gv:3,hv:3}],(e,s)=>{s.plan=e<60?[]:e<110?[1]:[1,0];if(e>=150){if(!s.kos)s.kos={yol:[3,5,6],tas:false,bitti:false};const w=e<190?(e-150)*.85:e<290?33.9:Math.min(67.5,34+(e-290)*.85);s.kos.t0=e-8-w}return e<60?"Balık 3'te. Can simidi 6'da.":e<150?"Önce 2 git, sonra 1 git seçtik.":e<290?"2 sayı gitti, 5 oldu.":"1 sayı daha gitti, 6 oldu."});
_ornekTur(OYUN.pbal1);
/*pbal1]*/

/*[kabarcik*/
// =====================================================================================
// 9) KABARCIK RİTMİ (kabarcik, 1 Ocak): konu aynı (birer ve ikişer ileri, geri ritmik sayma).
//    - dokunulan HER kabarcık patlar, sayısı ipe girer; dokunuş yargılanmaz. İpteki sayıya dokununca kabarcık geri gelir
//    - Tamam'da ip baştan sayılır: her sayının altından o kadar inci yükselir (ikişerli sıra: miktar gözle görülür, basamaklar eşit)
//    - yanlış sayıda durur, önündeki boşluk turuncu yanar; doğru sayı söylenmez. İkişer saymada atlanan sayı ipte küçük düğümdür
//    - turlar bağlı: ileri birer → bittiği sayıdan geri birer → oradan ileri ikişer → oradan geri ikişer (en uzun ip)
// =====================================================================================
const KP={W:380,H:384,bg:denizBg,IY:304,
  yer(i){const c=i%3,r=Math.floor(i/3);return{x:98+c*106+(r%2?14:-8),y:36+r*60}},
  ara(f){return Math.min(46,314/f.dizi.length)},ipx(f,k){return 8+this.ara(f)*(k+.5)},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S._pt=null;S.ip=[f.dizi[0]];S.P={};S.B={};S.isz=null;S.say=null;
    A.btn("↩ Geri al",()=>{if(S.locked||(S.say&&!S.say.bitti))return;if(S.say)this.don(S);if(S.ip.length>1){S.ip.pop();S.msg=null;ses("pop")}});
    A.btn("Tamam",()=>{if(S.locked||(S.say&&!S.say.bitti))return;if(S.say)this.don(S);if(S.ip.length<f.dizi.length){bosSoz(S,S.ip.length<2?"Önce kabarcıkları ipe diz.":"İpte daha boş yer var.");return}S.msg=null;const bad=S.ip.findIndex((v,k)=>v!==f.dizi[k]);S.say={t0:S.t,bad,k:-1,bitti:false}},"")},
  don(S){S.say=null;S.ip=S.ip.slice(0,1)},
  down(p,S,A){const f=S.f;if(S.locked||(S.say&&!S.say.bitti))return;if(S.say)this.don(S);
    if(p.y>this.IY-26&&p.y<this.IY+28){const k=Math.floor((p.x-8)/this.ara(f));if(k===0){soyle(S,"İp bu sayıyla başlıyor.");return}if(k>0&&k<S.ip.length){S.ip.splice(k,1);S.msg=null;ses("pop")}return}
    let en=-1,ed=1e9;f.kab.forEach((v,i)=>{if(S.ip.includes(v))return;const q=this.yer(i),u=Math.hypot(p.x-q.x,p.y-q.y);if(u<ed){ed=u;en=i}});if(en<0||ed>34)return;
    if(S.ip.length>=f.dizi.length){soyle(S,"İp doldu. İpteki sayıya dokun, geri çıksın.");return}const q=this.yer(en);S.P[f.kab[en]]={x:q.x,y:q.y};S.ip.push(f.kab[en]);S.msg=null;mesajSil();ses("pop");kabarcik(S,q.x,q.y,5)},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,d=tik(S),ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,Y=this.IY,n=f.dizi.length,ar=this.ara(f),C=S.say;
    if(C&&!C.bitti){const k=Math.floor((S.t-C.t0-6)/17);if(k>C.k&&k<n&&(C.bad<0||k<=C.bad)){C.k=k;ses("pop")}
      if(S.t-C.t0>6+17*((C.bad<0?n-1:C.bad)+1)+12){C.bitti=true;C.t1=S.t;if(C.bad<0){S.okT=S.t;kabarcik(S,344,Y-30,16);A.done()}else{soyle(S,(C.bad>1?ek(S.ip[C.bad-2],"den")+" "+ek(S.ip[C.bad-1],"e")+" gelirken sayı kaç "+(f.dizi[1]>f.dizi[0]?"arttı?":"azaldı?"):ek(S.ip[0],"den")+" "+(f.ad>1?"ikişer":"birer")+" "+(f.dizi[1]>f.dizi[0]?"ileri":"geri")+" sayınca hangi sayı gelir?"));A.fail()}}}
    else if(C&&!ok&&!kilitli()&&S.t-C.t1>30)this.don(S);
    const kac=ok?n:C?(C.bad<0?C.k+1:Math.min(C.k+1,C.bad)):1,kotu=C&&C.bitti&&!ok?C.bad:-1;
    kum(x,W,H-58,58);
    // kabarcıklar: sayı büyüdükçe kabarcık da büyür
    S.gor=yak(S.gor==null?1:S.gor,S.say||ok?0:1,d,.14);if(S.gor>.03)f.kab.forEach((v,i)=>{if(S.ip.includes(v))return;const q=this.yer(i),R=20+v*.55,X=q.x+Math.sin(S.t*.03+i*2)*3*a,y=q.y+Math.sin(S.t*.045+i*1.7)*4*a;x.save();x.globalAlpha=S.gor;const g=x.createRadialGradient(X-R*.35,y-R*.4,R*.1,X,y,R);g.addColorStop(0,"rgba(255,255,255,.95)");g.addColorStop(.4,"rgba(200,235,255,.55)");g.addColorStop(1,"rgba(150,190,255,.6)");x.fillStyle=g;x.beginPath();x.arc(X,y,R,0,PI2);x.fill();x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=2;x.stroke();yaz(x,v,X,y+1,20,"#17406e","900");x.restore()});
    // ip: önce ip, üstüne yuvalar (çizgi sayının altından görünmez); ikişerde atlanan sayı küçük düğüm
    x.beginPath();x.moveTo(6,Y);x.lineTo(346,Y);halatCiz(x,4.5);if(f.ad===2)for(let k=0;k<n-1;k++){x.save();x.fillStyle="#fff3d0";x.strokeStyle="#8a5a2b";x.lineWidth=1.4;x.beginPath();x.arc(this.ipx(f,k)+ar/2,Y,4,0,PI2);x.fill();x.stroke();x.restore()}
    // inci boyu: bütün sütunlar aynı boy; kabarcıklar ekrandayken en uzun sütun onlara değmez, Tamam'da kabarcıklar gidince büyür
    {for(const v in S.B)if(!S.ip.includes(+v))delete S.B[v];const sr=Math.ceil(Math.max(...f.dizi,...S.ip)/2),hd=Math.min(ar/2-1.5,17.7,(C||ok?170:94)/sr);S.isz=S.isz==null?hd:yak(S.isz,hd,d,.14)}
    for(let k=0;k<n;k++){const X=this.ipx(f,k),v=S.ip[k],bad=k===kotu;let cx=X,cy=Y;if(v!=null&&k){const P=S.P[v]||(S.P[v]={x:X,y:Y});P.x=yak(P.x,X,d,.065);P.y=yak(P.y,Y,d,.065);cx=P.x+(bad?Math.sin(S.t/3)*2.5:0);cy=P.y}
      if(v==null||Math.abs(cy-Y)>8){x.save();x.fillStyle="#3f8fc0";x.strokeStyle="#fff";x.lineWidth=2;x.setLineDash([4,3]);x.beginPath();x.arc(X,Y,16,0,PI2);x.fill();x.stroke();x.restore()}
      if(v!=null){x.save();x.fillStyle=k<kac&&C?"#dff8ea":k===0?"#fff3c4":"#fff";x.strokeStyle=bad?"#ff7a1a":ok?"#1f9d68":"#2f6fa8";x.lineWidth=bad?4:2.2;x.beginPath();x.arc(cx,cy,17,0,PI2);x.fill();x.stroke();x.restore();yaz(x,v,cx,cy+1,18,bad?"#c2410c":"#17406e","900")}
      // inciler: sayı ipe girer girmez üstünde o kadar inci belirir (ikişerli sıra); Tamam'da sayılırken sırayla zıplar
      if(v!=null){const B=S.B;if(!k)B[v]=1;else if(B[v]==null)B[v]=0;if(k&&Math.abs(cy-Y)<8)B[v]=C?1:Math.min(1,B[v]+d/(10+v*6.5));const s=S.isz,m=Math.round(v*B[v]),c=C&&!C.bitti?clamp((S.t-C.t0-6-k*17)/17,0,1):0,zip=k<=(C?C.k:-1)?Math.sin(c*Math.PI)*6*a:0;for(let q=0;q<m;q++)spr(x,"e_26aa",cx+(q%2?s/2:-s/2),Y-19-s/2-Math.floor(q/2)*s-zip-(ok?Math.abs(Math.sin((z-k*6)/10))*2.5*a:0),s)}}
    // (yanlıştaki turuncu yay kaldırıldı: incilerin arkasında kalıyordu; turuncu sayı boşluğu zaten gösteriyor)
    // ipin ucundaki balık: ip doğru dizilince kabarcığından çıkar
    {const X=347,u=ok?yum((z-10)/70):0,y=Y-30+Math.sin(S.t/22)*2.5*a;spr(x,"hr_fish",X-u*150,y-u*205+Math.sin(S.t/9)*(ok?4:1.2),36,{renk:"turuncu"});if(!ok||z<10){x.save();x.fillStyle="rgba(210,240,255,.35)";x.strokeStyle="rgba(255,255,255,.95)";x.lineWidth=2.4;x.beginPath();x.arc(X,y,25,0,PI2);x.fill();x.stroke();x.restore()}}
    kabarcikCiz(x,S);
    serit0(x,W,H,{h:50,ow:48,ox:32,soz:sozSec(S,ok,"Balık kurtuldu!",C&&!C.bitti?"İpi birlikte sayalım…":S.ip.length>=n?"İp doldu. Hazırsan Tamam'a bas.":"Kabarcığa dokun, sayısı ipe girsin."),mood:ok?"wow":"happy",hop:z})}};
OYUN.kabarcik={sinif:1,spec:F=>Object.assign({},KP),denet(f){return f.dizi.some(v=>v<1||v>20)||f.kab.length!==9||new Set(f.kab).size!==9||f.kab.includes(f.dizi[0])||f.dizi.slice(1).some(v=>!f.kab.includes(v))?"dizi "+f.dizi+" / "+f.kab:null},uret(r){
  const T=(bas,ad,n,q,t,ip)=>{const dizi=[];for(let i=0;i<n;i++)dizi.push(bas+i*ad);const lo=Math.min(bas,dizi[n-1]),hi=Math.max(bas,dizi[n-1]),kul=new Set(dizi),cel=[],hav=karis(r,[...Array(20).keys()].map(v=>v+1)).filter(v=>!kul.has(v)).sort((p,q)=>(p<lo-2||p>hi+2?1:0)-(q<lo-2||q>hi+2?1:0));while(cel.length<10-n)cel.push(hav.shift());
    return{dizi,ad:Math.abs(ad),kab:karis(r,dizi.slice(1).concat(cel)),a:"kab-"+dizi.join("."),t,q,hint:ip,ansTxt:dizi.join(", "),celebMs:3200}};
  const a=sec(r,[5,7]),b=a+4,c=b-5,e=c+10;
  return[T(a,1,5,ek(a,"den")+" başla, birer birer ileri say. Kabarcıkları sırayla ipe diz, balık kurtulsun.","İleri sayma","Bir sonraki sayı 1 fazladır."),
    T(b,-1,6,"İkinci balığı kurtarmak için "+ek(b,"den")+" geriye, birer birer say.","Geri sayma","Geriye giderken her sayı 1 azalır."),
    T(c,2,6,"Bu ip ikişer gidiyor. "+ek(c,"den")+" başla, ikişer ikişer ileri say.","İkişer ileri sayma","Her seferinde bir sayı atla. İpteki küçük düğüm atlanan sayıdır."),
    T(e,-2,7,"Son balık en uzun ipin ucunda. "+ek(e,"den")+" geriye ikişer ikişer say.","İkişer geri sayma","Geriye giderken her seferinde bir sayı atla."),
    T(6,1,6,"6'dan başla, birer birer ileri say.","İleri sayma","Bir sonraki sayı 1 fazladır.")]}};
GOREV.kabarcik="Kabarcıkları sayma sırasıyla ipe diz, balığı kurtar";
/*kabarcik]*/

/*[aile1*/
// =====================================================================================
// 10) AHTAPOT AİLELERİ (aile1, 5 Ocak): konu ve oynanış aynı (yavruya, sonra kareye dokun; sayılar sırayla komşu karelerde).
//    - kural soruda tam: sıradaki yavru yanda, altta ya da üstte; "çapraz olmaz" Okti'nin sözünde
//    - Tamam'da yavrular 1'den başlayıp el ele tutuşur; kopan yerde iki yavru turuncu çerçeve alır, Okti hangi ikisinin komşu olmadığını söyler
//    - turlar 6, 6, 9, 9 kare (Barış abi, 30.12: 12 kare 1. sınıfı yoruyor); 3. tur 2. turun ailesini büyütür, sonda hazır yavru azalır
//    - kurala uyan her diziliş kabul edilir
// =====================================================================================
const AI={W:380,H:340,bg:denizBg,cs:62,
  tahta(f){const w=f.C*this.cs,h=f.R*this.cs;return{x:(380-w)/2,y:14+(186-h)/2,w,h}},
  kare(f,c){const B=this.tahta(f);return{x:B.x+(c%f.C)*this.cs+2,y:B.y+Math.floor(c/f.C)*this.cs+2,w:this.cs-4,h:this.cs-4}},
  tray(f,i){const n=f.tok.length,p=Math.min(48,364/n);return{x:190-n*p/2+i*p,y:220,w:p,h:50}},
  komsu(f,a,b){return Math.abs(a-b)===f.C||(Math.abs(a-b)===1&&Math.floor(a/f.C)===Math.floor(b/f.C))},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S._pt=null;S.at={};S.sel=null;S.el=null;S.P={};S.dm=f.ornek?{t0:S.t}:null;
    A.btn("↩ Boşalt",()=>{if(S.dm){S.dm=null;return}if(S.locked||(S.el&&!S.el.bitti))return;S.at={};S.sel=null;S.el=null;S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.dm){S.dm=null;return}if(S.locked||(S.el&&!S.el.bitti))return;const k=Object.keys(S.at).length;if(k<f.tok.length){bosSoz(S,k?"Aşağıda yavru kaldı. Hepsini yerleştir.":"Önce yavruları karelere yerleştir.");return}S.sel=null;S.msg=null;const yer={};Object.keys(f.haz).forEach(c=>yer[f.haz[c]]=+c);Object.keys(S.at).forEach(c=>yer[S.at[c]]=+c);
      let kop=0;for(let v=1;v<f.n;v++)if(!this.komsu(f,yer[v],yer[v+1])){kop=v;break}S.el={t0:S.t,yer,kop,bitti:false,k:0}},"")},
  down(p,S,A){const f=S.f;if(S.dm){S.dm=null;ses("pop");return}if(S.locked||(S.el&&!S.el.bitti))return;S.el=null;for(let i=0;i<f.tok.length;i++){const v=f.tok[i];if(Object.values(S.at).includes(v))continue;if(hit(p,this.tray(f,i))){S.sel=S.sel===v?null:v;S.msg=null;ses("pop");return}}
    for(let c=0;c<f.R*f.C;c++){if(!hit(p,this.kare(f,c),2))continue;if(f.haz[c]!=null){soyle(S,"Bu yavru yerini biliyor, o kalsın.");return}
      if(S.sel!=null){const eski=S.at[c],b=this.tray(f,f.tok.indexOf(S.sel));S.P[S.sel]={x:b.x+b.w/2,y:b.y+25};S.at[c]=S.sel;S.sel=null;if(eski!=null)S.sel=eski;S.msg=null;mesajSil();ses("pop")}else if(S.at[c]!=null){S.sel=S.at[c];delete S.at[c];S.msg=null;ses("pop")}else soyle(S,"Önce aşağıdan bir yavruya dokun.");return}},
  // örnek (Barış abi): ilk turdan önce 1, 2, 3 el ele tutuşur. Dokununca geçilir
  ORN:640,
  // yanlış örnek (Barış abi, 30.12): 2, 1'in çaprazına konur; eller yetişmez
  ornekYan(x,S,A,e){const W=A.W,H=A.H,s=66,X0=124,Y0=48,M=c=>({x:X0+(c%2)*s+s/2,y:Y0+Math.floor(c/2)*s+s/2}),al=clamp(e/14,0,1),g=yum((e-62)/40),p1=M(0),h=M(3),p2={x:190+(h.x-190)*g,y:245+(h.y-245)*g},son=e>112,sal=son?Math.sin(e/3)*2:0;
    x.save();x.globalAlpha=al;hap(x,son?"Çapraz olmaz":"Örnek",190,20,18,son?"#c2410c":"#7c5cff","#fff");x.fillStyle="#86d3ee";x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=2;x.beginPath();x.roundRect(X0-7,Y0-7,2*s+14,2*s+14,16);x.fill();x.stroke();
    for(let c=0;c<4;c++){x.fillStyle=c===3&&e>42&&g<1?"rgba(255,255,255,.8)":"rgba(255,255,255,.36)";x.beginPath();x.roundRect(X0+(c%2)*s+2,Y0+Math.floor(c/2)*s+2,s-4,s-4,10);x.fill()}
    if(g<1){x.fillStyle="rgba(10,40,75,.32)";x.beginPath();x.roundRect(150,217,80,56,14);x.fill()}
    if(son){x.save();x.setLineDash([3,9]);x.lineCap="round";x.strokeStyle="#ff7a1a";x.lineWidth=5;x.beginPath();x.moveTo(p1.x,p1.y);x.lineTo(h.x,h.y);x.stroke();x.restore()}
    this.yavru(x,1,p1.x-sal,p1.y,48,{});this.yavru(x,2,p2.x+sal,p2.y,48,{});if(e>26&&g<=0)halka(x,{x:166,y:220,w:48,h:50});
    if(son){const q=clamp((e-112)/12,0,1),L=13*q,cx=X0+s,cy=Y0+s;x.save();x.fillStyle="#fff";x.beginPath();x.arc(cx,cy,18*q,0,PI2);x.fill();x.strokeStyle="#e03131";x.lineWidth=6;x.lineCap="round";x.beginPath();x.moveTo(cx-L*.62,cy-L*.62);x.lineTo(cx+L*.62,cy+L*.62);x.moveTo(cx+L*.62,cy-L*.62);x.lineTo(cx-L*.62,cy+L*.62);x.stroke();x.restore()}
    x.restore();kum(x,W,H-58,58);kabarcikCiz(x,S);serit0(x,W,H,{h:54,ow:52,soz:son?"1 ile 2 çapraz. El ele tutuşamazlar.":"Şimdi 2'yi 1'in çaprazına koyalım.",mood:"happy",hop:0})},
  ornek(x,S,A){const e0=S.t-S.dm.t0;if(e0>=400){this.ornekYan(x,S,A,e0-400);if(e0>=this.ORN)S.dm=null;return}const e=e0,W=A.W,H=A.H,a=azHareket()?.35:1,s=66,X0=124,Y0=48,M=c=>({x:X0+(c%2)*s+s/2,y:Y0+Math.floor(c/2)*s+s/2}),al=clamp(e/18,0,1),g2=yum((e-84)/44),g3=yum((e-214)/44),yol=(p,q,u)=>({x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u}),b1=M(0),b2=yol({x:160,y:245},M(1),g2),b3=yol({x:220,y:245},M(3),g3),son=e>300;
    x.save();x.globalAlpha=al;hap(x,"Örnek",190,20,18,"#7c5cff","#fff");
    x.fillStyle="#86d3ee";x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=2;x.beginPath();x.roundRect(X0-7,Y0-7,2*s+14,2*s+14,16);x.fill();x.stroke();
    for(let c=0;c<4;c++){const h=(c===1&&e>62&&g2<1)||(c===3&&e>192&&g3<1);x.fillStyle=h?"rgba(255,255,255,.8)":"rgba(255,255,255,.36)";x.beginPath();x.roundRect(X0+(c%2)*s+2,Y0+Math.floor(c/2)*s+2,s-4,s-4,10);x.fill()}
    x.fillStyle="rgba(10,40,75,.32)";if(g3<1){x.beginPath();x.roundRect(120,217,140,56,14);x.fill()}
    [[b1,M(1),136],[M(1),M(3),266]].forEach(q=>{const u=clamp((e-q[2])/16,0,1);if(u<=0)return;const t=yol(q[0],q[1],u);x.save();x.lineCap="round";[["#fff",13],["#ff8a5c",8]].forEach(k=>{x.strokeStyle=k[0];x.lineWidth=k[1];x.beginPath();x.moveTo(q[0].x,q[0].y);x.lineTo(t.x,t.y);x.stroke()});x.restore()});
    [b1,b2,b3].forEach((p,i)=>this.yavru(x,i+1,p.x,p.y-(son?Math.abs(Math.sin((e-300-i*5)/9))*5*a:0),48,{}));
    if(e>34&&g2<=0)halka(x,{x:136,y:220,w:48,h:50});if(e>164&&g3<=0)halka(x,{x:196,y:220,w:48,h:50});
    if(son)hap(x,"1, 2, 3 el ele!",190,206+36,18,"#1f7a55","#fff");
    x.restore();kum(x,W,H-58,58);kabarcikCiz(x,S);serit0(x,W,H,{h:54,ow:52,soz:e<150?"Önce yavruya, sonra boş kareye dokun.":"Sayılar sırayla el ele tutuşsun. Çapraz\u00a0olmaz!",mood:son?"wow":"happy",hop:0});if(e>=this.ORN)S.dm=null},
  yavru(x,v,cx,cy,s,o){spr(x,"hr_octopus",cx,cy-s*.06,s,o);x.save();x.fillStyle="#fff";x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=1.3;x.beginPath();x.arc(cx,cy+s*.27,Math.max(10.5,s*.23),0,PI2);x.fill();x.stroke();x.restore();yaz(x,v,cx,cy+s*.27+1,17,"#22314d","900")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,d=tik(S),ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,E=S.el,B=this.tahta(f),mer=c=>{const b=this.kare(f,c);return{x:b.x+b.w/2,y:b.y+b.h/2}},son=E?(E.kop||f.n-1):0;
    if(S.dm&&!S.locked){this.ornek(x,S,A);return}
    if(E&&!E.bitti){const k=Math.floor((S.t-E.t0)/15);if(k>E.k&&k<=son){E.k=k;ses("pop")}if(S.t-E.t0>son*15+22){E.bitti=true;E.t1=S.t;if(!E.kop){S.okT=S.t;kabarcik(S,190,110,16);A.done()}else{soyle(S,E.kop+" hangi karede? Yanına, altına ya da üstüne hangi sayı gelir?");A.fail()}}}
    else if(E&&!ok&&!kilitli()&&S.t-E.t1>30)S.el=null;
    x.save();x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.roundRect(B.x-7,B.y-4,B.w+14,B.h+14,16);x.fill();x.fillStyle="#86d3ee";x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=2;x.beginPath();x.roundRect(B.x-7,B.y-7,B.w+14,B.h+14,16);x.fill();x.stroke();x.restore();
    for(let c=0;c<f.R*f.C;c++){const b=this.kare(f,c);x.save();x.fillStyle=S.sel!=null&&f.haz[c]==null&&S.at[c]==null?"rgba(255,255,255,.62)":"rgba(255,255,255,.36)";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,10);x.fill();if(f.haz[c]!=null){x.strokeStyle="#f2b705";x.lineWidth=3;x.stroke()}x.restore()}
    // el ele: 1'den başlayan zincir
    if(E)for(let v=1;v<=son;v++){const u=clamp((S.t-E.t0-(v-1)*15)/13,0,1);if(u<=0)break;const p=mer(E.yer[v]),q=mer(E.yer[v+1]);x.save();x.lineCap="round";if(v===E.kop){if(E.bitti){x.setLineDash([3,9]);x.strokeStyle="#ff7a1a";x.lineWidth=5;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke()}x.restore();break}
      const X=p.x+(q.x-p.x)*u,Y=p.y+(q.y-p.y)*u;[["#fff",13],["#ff8a5c",8]].forEach(k=>{x.strokeStyle=k[0];x.lineWidth=k[1];x.beginPath();x.moveTo(p.x,p.y);x.lineTo(X,Y);x.stroke()});x.restore()}
    for(let c=0;c<f.R*f.C;c++){const v=f.haz[c]!=null?f.haz[c]:S.at[c];if(v==null)continue;const m=mer(c),P=S.P[v]||(S.P[v]={x:m.x,y:m.y});P.x=yak(P.x,m.x,d,.22);P.y=yak(P.y,m.y,d,.22);const k2=E&&E.bitti&&!ok&&(v===E.kop||v===E.kop+1);if(k2){const b=this.kare(f,c);halka(x,{x:b.x+3,y:b.y+3,w:b.w-6,h:b.h-6},"#ff7a1a")}
      this.yavru(x,v,P.x+(k2?Math.sin(S.t/3+v)*2:0),P.y+(ok?-Math.abs(Math.sin((z-v*4)/9))*5*a:Math.sin(S.t/20+v*1.4)*2.2*a),48,{rot:Math.sin(S.t/27+v)*.06*a})}
    // aşağıda bekleyenler
    const bek=f.tok.filter(v=>!Object.values(S.at).includes(v));if(bek.length){x.save();x.fillStyle="rgba(10,40,75,.32)";x.beginPath();x.roundRect(4,217,372,56,14);x.fill();x.restore()}
    f.tok.forEach((v,i)=>{if(!bek.includes(v))return;const b=this.tray(f,i),s=S.sel===v;this.yavru(x,v,b.x+b.w/2,b.y+b.h/2+(s?0:Math.sin(S.t/15+i*1.3)*2.4*a),43);if(s)halka(x,{x:b.x+3,y:b.y+1,w:b.w-6,h:b.h-2})});
    kum(x,W,H-58,58);kabarcikCiz(x,S);
    serit0(x,W,H,{h:54,ow:52,soz:sozSec(S,ok,"Aile "+f.n+" yavruyla el ele!",E&&!E.bitti?"1'den başlayıp el ele tutuşuyorlar…":S.sel!=null?S.sel+" için bir kareye dokun.":bek.length?f.ornek?"Sayılar sırayla el ele tutuşsun. Çapraz\u00a0olmaz!":"Önce yavruya, sonra boş kareye dokun. Çapraz yerleştirme yapma!":"Hepsi yerleşti. Hazırsan Tamam'a bas."),mood:ok?"wow":"happy",hop:z})}};
OYUN.aile1={sinif:1,spec:F=>Object.assign({},AI),denet(f){const n=f.R*f.C;return f.n!==n||f.tok.length+Object.keys(f.haz).length!==n||f.yol.length!==n||f.yol.some((c,i)=>i&&!AI.komsu(f,f.yol[i-1],c))?"yol bozuk":f.n>20?"sayı":null},uret(r){
  // 3×4 tahtada tek yol: ilk 6 kare 2×3'te, ilk 9 kare 3×3'te kalır (tahta büyürken yavrular yerini korur)
  const bul=(kur,ilk)=>{const yol=[],kul=new Set();let son=null;const git=c=>{if(son)return;yol.push(c);kul.add(c);if(yol.length===12)son=yol.slice();else{const R=Math.floor(c/4),K=c%4;karis(r,[[R-1,K],[R+1,K],[R,K-1],[R,K+1]]).forEach(q=>{if(q[0]<0||q[0]>2||q[1]<0||q[1]>3)return;const e=q[0]*4+q[1];if(kul.has(e)||(kur&&((yol.length<6&&(q[0]>1||q[1]>2))||(yol.length<9&&q[1]>2))))return;git(e)})}yol.pop();kul.delete(c)};for(const s of ilk){git(s);if(son)break}return son};
  const alti=q=>q.slice(0,6).join(),yeni=(...E)=>{for(let d=0;d<80;d++){const q=bul(true,karis(r,[0,1,2,4,5,6]));if(q&&E.every(e=>alti(e)!==alti(q)&&e[0]!==q[0]))return q}throw new Error("aile yolu")},Y=yeni(),Y2=yeni(Y),Y4=yeni(Y,Y2);
  const T=(yol,n,R,C,haz,q,ip)=>{const yy=yol.slice(0,n).map(c=>Math.floor(c/4)*C+c%4),H={};haz.forEach(v=>H[yy[v-1]]=v);return{R,C,n,yol:yy,haz:H,tok:karis(r,[...Array(n).keys()].map(i=>i+1).filter(v=>!haz.includes(v))),a:"aile-"+n+"-"+yy.join("."),t:"Sayı sırası",q,hint:ip,ansTxt:"1'den "+ek(n,"e")+" bütün yavrular el ele",celebMs:3200}};
  return[Object.assign(T(Y,6,2,3,[1,5],"1'den 6'ya kadar bir sayı yolu oluştur. Her sayı, kendinden önceki sayının yanında, altında ya da üstünde olsun.","1'in yanına, altına ya da üstüne hangi sayı gelir?"),{ornek:1}),
    T(Y2,6,2,3,[2,5],"Yavrular yer değiştirdi. 1'den 6'ya kadar sayı yolunu yeniden oluştur.","2'den önce hangi sayı gelir? O, 2'nin neresinde durabilir?"),
    T(Y2,9,3,3,[1,3,7,9],"Üç kardeş daha geldi. 1'den 9'a kadar sayı yolunu tamamla.","Hazır duran iki yavrunun arasına hangi sayı girer?"),
    T(Y4,9,3,3,[1,5,8],"Yavruları 1'den 9'a kadar sırayla yerleştir. Sıradaki sayı yanda, altta ya da üstte olsun.","5'ten geriye doğru da sayabilirsin: 4 nereye gelir?"),
    T(Y,6,2,3,[1,5],"1'den 6'ya kadar sayı yolunu oluştur. Sıradaki sayı yanda, altta ya da üstte olsun.","Çapraz kareler komşu sayılmaz.")]}};
GOREV.aile1="Yavruları sayı sırasıyla yan yana ya da alt alta diz";
/*aile1]*/

/*[bbal1*/
// =====================================================================================
// 11) BÜYÜK BALIK KÜÇÜĞÜ YER (bbal1, 6 Ocak): konu ve oynanış aynı (sayı kartını balığa koy; ok büyükten küçüğe).
//    Yeme ve kaçma fikri tarama_zb5.js'teki bbal3 sahnesinden; tek zincir ok, 20'ye kadar sayılar.
//    - soru amacı söylüyor (büyük balık okun gösterdiği küçüğü yer); balıklar kart konunca değil Tamam'da büyür (kart konurken belirti yok)
//    - Tamam'da en küçükten başlayıp sırayla yerler; küçük balık büyüğe atılırsa geri kaçar, o ok turuncu yanar
//    - ipucu tura uyar: hiç ok gelmeyen balık en büyüktür. Turlar: 3 balık → 4 → 4, yakın sayılar → 5; kazanan sayı sonraki tura geçer
// =====================================================================================
const BL_R=["turuncu","mavi","kirmizi","turkuaz","sari"];
const BL={W:380,H:372,bg:denizBg,
  P(f,i){return(f.n===3?[[190,42],[312,160],[68,160]]:f.n===4?[[86,50],[294,50],[294,166],[86,166]]:[[190,38],[322,88],[266,182],[114,182],[58,88]])[i]},
  alan(f,i){const p=this.P(f,i);return{x:p[0]-42,y:p[1]-34,w:84,h:72}},
  tray(f,i){const w=66,g=8,x0=(380-f.n*w-(f.n-1)*g)/2;return{x:x0+i*(w+g),y:250,w,h:50}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S._pt=null;S.at={};S.sel=null;S.ye=null;S.bu=0;S.dm=f.ornek?{t0:S.t}:null;
    A.btn("↩ Boşalt",()=>{if(S.dm){S.dm=null;return}if(S.locked||(S.ye&&!S.ye.bitti))return;S.at={};S.sel=null;S.ye=null;S.msg=null;ses("pop")});
    A.btn("Tamam",()=>{if(S.dm){S.dm=null;return}if(S.locked||(S.ye&&!S.ye.bitti))return;const k=Object.keys(S.at).length;if(k<f.n){bosSoz(S,k?"Kartsız balık kaldı.":"Önce kartları balıklara koy.");return}S.sel=null;S.msg=null;
      let bad=-1;for(let e=f.n-2;e>=0;e--)if(f.kart[S.at[f.yol[e]]]<=f.kart[S.at[f.yol[e+1]]]){bad=e;break}S.ye={t0:S.t,bad,bitti:false}},"")},
  down(p,S,A){const f=S.f;if(S.dm){S.dm=null;ses("pop");return}if(S.locked||(S.ye&&!S.ye.bitti))return;S.ye=null;for(let i=0;i<f.n;i++){if(Object.values(S.at).includes(i))continue;if(hit(p,this.tray(f,i),3)){S.sel=S.sel===i?null:i;S.msg=null;ses("pop");return}}
    for(let k=0;k<f.n;k++){if(!hit(p,this.alan(f,k)))continue;const es=S.at[k];if(S.sel!=null){S.at[k]=S.sel;S.sel=es!=null?es:null;S.msg=null;mesajSil();ses("pop")}else if(es!=null){S.sel=es;delete S.at[k];S.msg=null;ses("pop")}else soyle(S,"Önce aşağıdan bir karta dokun.");return}},
  // örnek (Barış abi): ilk turdan önce 5 sayılı balık 2 sayılı balığı yer; balıklar aynı boyda, büyük olan sayı. Dokununca geçilir
  ORN:360,
  ornek(x,S,A){const e=S.t-S.dm.t0,W=A.W,H=A.H,a=azHareket()?.35:1,P=[92,140],Q=[288,140],git=yum((e-150)/60),don=yum((e-250)/40),ye=e>196,u=ye?clamp((e-196)/14,0,1):0,gx=P[0]+(Q[0]-P[0]-46)*git*(1-don)+(190-P[0])*don,al=clamp(e/18,0,1);
    x.save();x.globalAlpha=al;hap(x,"Örnek",190,34,18,"#7c5cff","#fff");
    if(!ye){const b=clamp((e-60)/34,0,1);if(b>0){x.save();x.globalAlpha=al*b*(1-git);this.okCiz(x,P,Q,"#ffe27a");x.restore()}}
    if(u<1){const k=1-u,sa=git>.2&&!ye?Math.sin(S.t/3)*2*a:0;spr(x,"hr_fish",Q[0]+sa,Q[1]-6,64*k,{renk:"sari",flip:false});if(k>.6)kart(x,{x:Q[0]-27+sa,y:Q[1]+30,w:54,h:34},2,25,{line:"#7c5cff",lw:2.6})}
    spr(x,"hr_fish",gx,P[1]-6-(don>=1?Math.abs(Math.sin(e/9))*5*a:0),64,{renk:"kirmizi",flip:don<1});kart(x,{x:gx-27,y:P[1]+30,w:54,h:34},5,25,{line:ye?"#1f9d68":"#7c5cff",lw:2.6});
    if(ye)hap(x,"5, 2'den büyük. Onu yer!",190,236,18,"#1f7a55","#fff");
    x.restore();kum(x,W,H-58,58);kabarcikCiz(x,S);serit0(x,W,H,{h:54,ow:54,soz:"Ok, büyük sayıdan küçük sayıya gider.",mood:ye?"wow":"happy",hop:0});if(e>=this.ORN){S.dm=null}},
  okCiz(x,p,q,col){const dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,t=1/Math.sqrt(ux*ux/2100+uy*uy/1500),sx=p[0]+ux*t,sy=p[1]+4+uy*t,ex=q[0]-ux*(t+2),ey=q[1]+4-uy*(t+2),bx=ex-ux*17,by=ey-uy*17;x.save();x.lineCap="round";x.lineJoin="round";[["rgba(10,25,50,.7)",9.5,4],[col,5.5,0]].forEach(k=>{x.strokeStyle=k[0];x.fillStyle=k[0];x.lineWidth=k[1];x.beginPath();x.moveTo(sx,sy);x.lineTo(bx,by);x.stroke();x.beginPath();x.moveTo(ex,ey);x.lineTo(bx-uy*11,by+ux*11);x.lineTo(bx+uy*11,by-ux*11);x.closePath();x.fill();if(k[2]){x.lineWidth=k[2];x.stroke()}});x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,d=tik(S),ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,Y=S.ye,AD=30,n=f.n,deg=k=>f.kart[S.at[k]];
    if(S.dm&&!S.locked){this.ornek(x,S,A);return}
    S.bu=yak(S.bu,Y||ok?1:0,d,.12);const es=Y?S.t-Y.t0-26:0,sira=Y?n-2-Math.floor(es/AD):n; // sira: şu an yiyen halka (sondan başa)
    if(Y&&!Y.bitti){const bitis=Y.bad>=0?(n-1-Y.bad)*AD:(n-1)*AD;if(es>=bitis+6){Y.bitti=true;Y.t1=S.t;if(Y.bad<0){S.okT=S.t;const p=this.P(f,f.yol[0]);kabarcik(S,p[0],p[1],16);A.done()}else{soyle(S,"Bu okta "+deg(f.yol[Y.bad])+" ile "+deg(f.yol[Y.bad+1])+" var. Hangisi daha büyük?");A.fail()}}}
    else if(Y&&!ok&&!kilitli()&&S.t-Y.t1>30)S.ye=null;
    for(let e=0;e<n-1;e++){const bit=(ok||(Y&&(Y.bad<0||e>Y.bad)&&es>(n-1-e)*AD));if(!bit)this.okCiz(x,this.P(f,f.yol[e]),this.P(f,f.yol[e+1]),Y&&Y.bitti&&e===Y.bad?"#ff8a1c":"#ffe27a")}
    f.yol.forEach((k,s)=>{const p=this.P(f,k),kart_=S.at[k],q=s<n-1?this.P(f,f.yol[s+1]):null,o=s?this.P(f,f.yol[s-1]):null,sag=q?q[0]>p[0]:o?p[0]>o[0]:true;let X=p[0]+Math.sin(S.t/26+k*1.7)*3.5*a,Yy=p[1]-6+Math.sin(S.t/18+k)*3.5*a,kuc=1;
      if(Y||ok){ // yenme: s. balığı bir önceki halka (s-1) yer
        const yen=s-1,bas=(n-2-yen)*AD;if(s&&!(Y&&Y.bad>=0&&yen<=Y.bad)&&(ok||es>bas)){const u=ok?1:yum((es-bas-8)/14);kuc=1-u}
        if(q){const b2=(n-2-s)*AD,kot=Y&&Y.bad===s,u=clamp((es-b2)/AD,0,1);if(!ok&&es>b2&&!(Y&&Y.bad>=0&&s<Y.bad)){const it=kot&&Y.bitti?0:Math.sin(u*Math.PI);X+=(q[0]-p[0])*it*(kot?.42:.62);Yy+=(q[1]-p[1])*it*(kot?.42:.62)}if(kot&&Y.bitti)X+=Math.sin(S.t/3)*2.5}}
      if(kuc<.04)return;const v=kart_!=null?f.kart[kart_]:0,yed=Y||ok?0:0,boy=50+(kart_!=null?(28+v*2.3-50)*S.bu:0)+yed;spr(x,"hr_fish",X,Yy-(ok&&!s?Math.abs(Math.sin(z/9))*6*a:0),boy*kuc*(ok&&!s?1.12:1),{renk:BL_R[k%5],flip:sag,rot:Math.sin(S.t/13+k)*.06*a});
      const kx=X-p[0]-Math.sin(S.t/26+k*1.7)*3.5*a,ky=Yy-p[1]+6-Math.sin(S.t/18+k)*3.5*a,b={x:p[0]-24+kx,y:p[1]+17+ky,w:48,h:27};if(kuc>.6){if(kart_!=null)kart(x,b,v,19,{line:ok?"#1f9d68":Y&&Y.bitti&&(s===Y.bad||s===Y.bad+1)?"#ff7a1a":"#7c5cff",lw:Y&&Y.bitti&&(s===Y.bad||s===Y.bad+1)?4:2.4});else kart(x,b,"?",18,{bg:"rgba(255,255,255,.88)",line:"#7c5cff",dash:[5,4],col:"#7c5cff"})}});
    if(ok)hap(x,"Büyükten küçüğe: "+f.yol.map(k=>deg(k)).join(", "),190,272,17,"#1f7a55","#fff");
    f.kart.forEach((v,i)=>{if(Object.values(S.at).includes(i))return;const b=this.tray(f,i);kart(x,b,v,24,{lw:2.6,line:"#7c5cff"});if(S.sel===i)halka(x,b)});
    kum(x,W,H-58,58);kabarcikCiz(x,S);
    serit0(x,W,H,{h:54,ow:54,soz:sozSec(S,ok,"En büyük balık "+(deg(f.yol[0])||"")+"!",Y&&!Y.bitti?"Kim kimi yiyebilecek?":S.sel!=null?"Şimdi bir balığa dokun.":Object.keys(S.at).length===n?"Hazırsan Tamam'a bas.":"Önce karta, sonra balığa dokun."),mood:ok?"wow":"happy",hop:z})}};
OYUN.bbal1={sinif:1,spec:F=>Object.assign({},BL),denet(f){return new Set(f.kart).size!==f.n||f.kart.some(v=>v<1||v>20)||new Set(f.yol).size!==f.n?"kart "+f.kart:null},uret(r){
  const T=(kart_,q,ip,t)=>{const n=kart_.length,b=ri(r,0,n-1),y=r()<.5?1:-1;let k=karis(r,kart_);for(let d=0;d<20&&k.every((v,i)=>!i||v<k[i-1]);d++)k=karis(r,kart_);return{n,kart:k,yol:[...Array(n).keys()].map(i=>((b+y*i)%n+n)%n),a:"bb1-"+k.join("."),t,q,hint:ip,ansTxt:"büyükten küçüğe "+kart_.slice().sort((p,q)=>q-p).join(", "),celebMs:3200}};
  const m1=ri(r,8,10),s1=[m1,ri(r,4,6),ri(r,1,3)],m2=ri(r,15,17),s2=[m1,m2,ri(r,11,13),ri(r,2,6)],alt=karis(r,[1,2,3]).slice(0,2),m3=m2+1,s3=[m2,m3,m2-alt[0],m2-alt[1]],s4=[m3,m3+1,ri(r,11,12),ri(r,8,10),ri(r,2,7)];
  return[Object.assign(T(s1,"Büyük sayılı balık, küçük sayılı balığı yer. Okların yönüne dikkat ederek sayıları balıklara yerleştir.","Ok, büyük sayıdan küçük sayıya gider.","Karşılaştırma"),{ornek:1}),
    T(s2,"Yeni balıklar geldi. Dört sayıyı oklara göre balıklara yerleştir.","Önce en büyük ve en küçük sayının yerini bul.","Karşılaştırma"),
    T(s3,"Bu kez sayılar birbirine çok yakın. Her ok büyük sayıdan küçük sayıya gitsin.","Sayarken sonra gelen sayı daha büyüktür.","Yakın sayılar"),
    T(s4,"Beş balık yarışıyor! Sayıları öyle yerleştir ki her ok büyük sayıdan küçük sayıya doğru gitsin.","Hiç ok gelmeyen en büyük, hiç ok çıkmayan en küçüktür.","Karşılaştırma"),
    T([9,5,2],"Kartları balıklara koy: her ok büyük sayıdan küçük sayıya gitsin.","Hiç ok gelmeyen balık en büyük sayıyı alır.","Karşılaştırma")]}};
GOREV.bbal1="Sayıları yerleştir, büyük sayılı balık küçük sayılı balığı yesin";
/*bbal1]*/

/*[agla1*/
// =====================================================================================
// 12) AĞLARA AYIR (agla1, 8 Ocak): ağın içi ve dışı aynı, kural artık SAYI (eskiden renk ve iri-ufak; Denetçi: miktar yok).
//    - her balığın altında incileri var (en çok 9, tek tek sayılır, sayı yazmaz). Balığa dokun: ağa çıkar; yeniden dokun: denize iner
//    - yanlışta yalnız yanlışın ağda mı denizde mi olduğu görünür (o bölge turuncu); hangi balık olduğu söylenmez
//    - turlar aynı balıklarla sürer, ağ her turda boş başlar (kullanıcı 29.12), kural değişir: 5'ten çok → 4'ten az → 3'ten çok 8'den az → en çok incili üç balık (iki yeni balık)
// =====================================================================================
const AK_R=[["hr_fish","mavi"],["hr_tropical_fish",""],["hr_fish","turuncu"],["hr_fish","turkuaz"],["hr_fish","kirmizi"],["hr_fish","sari"]];
const AK={W:380,H:338,bg:denizBg,KY:[14,152],
  X(i){return 40+i*60},uy(f,i){const v=f.inci[i];if(f.kural==="cok3")return f.inci.filter(q=>q>v).length<3;return v>f.alt&&v<f.ust},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.kb=[];S.okT=null;S._pt=null;S.bak=null;S.ag=[0,0,0,0,0,0];(f.yeni||[]).forEach(i=>{S.ag[i]=0;if(S.P)S.P[i]={y:300}});S.bas=S.ag.slice();if(!S.P)S.P=S.ag.map(v=>({y:this.KY[v?0:1]}));
    A.btn("Tamam",()=>{if(S.locked||(S.bak&&!S.bak.bitti))return;if(S.ag.every((v,i)=>v===S.bas[i])){bosSoz(S,"Ağ boş. Önce balıkları ayır.");return}S.msg=null;S.bak={t0:S.t,bad:S.ag.findIndex((v,i)=>!!v!==this.uy(f,i)),bitti:false}},"")},
  down(p,S,A){if(S.locked||(S.bak&&!S.bak.bitti))return;S.bak=null;const i=Math.round((p.x-40)/60);if(i<0||i>5||p.y>276)return;S.ag[i]=S.ag[i]?0:1;S.msg=null;mesajSil();ses("pop")},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,d=tik(S),ok=S.locked&&S.okT!=null,z=ok?S.t-S.okT:0,a=azHareket()?.35:1,K=S.bak;
    if(K&&!K.bitti&&S.t-K.t0>54){K.bitti=true;K.t1=S.t;if(K.bad<0){S.okT=S.t;kabarcik(S,190,70,16);A.done()}else{K.agda=S.ag.some((v,i)=>v&&!this.uy(f,i));soyle(S,K.agda?"Ağdaki balıkların incilerini tek tek say: hangileri kurala uyuyor?":"Denizdeki balıkların incilerini say: kurala uyan var mı?");A.fail()}}
    else if(K&&!ok&&!kilitli()&&S.t-K.t1>30)S.bak=null;
    kum(x,W,H-58,58);
    // ağ: üstte, mantarlı halat ve çapraz örgü
    const by=8+Math.sin(S.t/30)*a,bh=130,kot=K&&K.bitti&&!ok,yol=()=>{x.beginPath();x.moveTo(11,by);x.lineTo(369,by);x.lineTo(368,by+bh-22);x.quadraticCurveTo(367,by+bh,344,by+bh);x.lineTo(36,by+bh);x.quadraticCurveTo(13,by+bh,12,by+bh-22);x.closePath()};if(kot){x.save();x.fillStyle="rgba(255,150,50,.3)";x.strokeStyle="#ff7a1a";x.lineWidth=4;x.beginPath();x.roundRect(3,K.agda?by+1:by+bh+6,374,K.agda?bh:122,12);x.fill();x.stroke();x.restore()}
    x.save();yol();x.fillStyle="rgba(8,48,88,.3)";x.fill();x.clip();x.strokeStyle="rgba(255,240,205,.34)";x.lineWidth=1.2;x.beginPath();for(let u=-140;u<380;u+=17){x.moveTo(u,by);x.lineTo(u+bh,by+bh);x.moveTo(u+bh,by);x.lineTo(u,by+bh)}x.stroke();x.restore();yol();halatCiz(x,5);
    for(let i=0;i<9;i++){x.save();x.fillStyle=i%2?"#ff8a3d":"#e8503a";x.strokeStyle="rgba(120,50,10,.6)";x.lineWidth=1;x.beginPath();x.arc(14+i*44,by,5.4,0,PI2);x.fill();x.stroke();x.restore()}
    // balıklar ve incileri
    for(let i=0;i<6;i++){const P=S.P[i],hy=this.KY[S.ag[i]?0:1],bad=false,gider=ok&&!S.ag[i];P.y=yak(P.y,hy,d,.16);const X=this.X(i)+(bad?Math.sin(S.t/3)*2:0)+0,y=P.y+Math.sin(S.t/19+i*1.4)*(S.ag[i]?1:3.2)*a,al=gider?1-.65*yum((z-20)/60):1,v=f.inci[i];
      if(bad){x.save();x.fillStyle="rgba(255,160,60,.28)";x.strokeStyle="#ff7a1a";x.lineWidth=4;x.beginPath();x.roundRect(X-30,y-4,60,124,10);x.fill();x.stroke();x.restore()}
      spr(x,AK_R[i][0],X+Math.sin(S.t/25+i)*2*a,y+17-(ok&&S.ag[i]?Math.abs(Math.sin((z-i*5)/9))*4*a:0),50,{renk:AK_R[i][1]||undefined,flip:true,al,rot:Math.sin(S.t/17+i)*.05*a});
      x.save();x.globalAlpha=al;x.fillStyle="rgba(12,60,104,.6)";x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=1.6;x.beginPath();x.roundRect(X-20,y+38,40,82,9);x.fill();x.stroke();x.restore();
      for(let q=0;q<v;q++){const ix=X+(q%2?9:-9),iy=y+49+Math.floor(q/2)*15;spr(x,"e_26aa",ix,iy,15.5,{al});if(bad||(ok&&S.ag[i]))yaz(x,q+1,ix,iy+.5,13,bad?"#c2410c":"#1f7a55","900")}}
    kabarcikCiz(x,S);
    serit0(x,W,H,{h:54,ow:52,soz:sozSec(S,ok,"Ağdaki balıklar tam doğru!",K&&!K.bitti?"İncileri tek tek sayıyorum…":"Balığa dokun: ağa çıkar ya da iner."),mood:ok?"wow":"happy",hop:z})}};
OYUN.agla1={sinif:1,spec:F=>Object.assign({},AK),denet(f){const k=f.inci.filter((v,i)=>AK.uy(f,i)).length;return f.inci.some(v=>v<1||v>9)||new Set(f.inci).size!==6?"inci "+f.inci:k<2||k>4?"ağda "+k:null},uret(r){
  for(let dn=0;dn<600;dn++){const v=karis(r,[1,2,3,4,5,6,7,8,9]).slice(0,6);if(!v.includes(5)||!v.includes(4)||!v.includes(8)||!v.includes(3))continue;const T=(o,q,ip)=>Object.assign({inci:v,alt:0,ust:99,a:"agla-"+(o.inci||v).join("")+"-"+(o.kural||"")+(o.alt||0)+"."+(o.ust||0),t:"Sayıya göre ayırma",q,hint:ip,ansTxt:"ağdaki balıklar kurala uyuyor",celebMs:3000},o);
    const y=karis(r,[0,1,2,3,4,5]).slice(0,2),v4=v.slice(),hav=karis(r,[1,2,3,4,5,6,7,8,9].filter(q=>!v.includes(q)));y.forEach((i,k)=>v4[i]=hav[k]);
    const F=[T({alt:5,sifir:1},"Okti inci topluyor. 5'ten çok incisi olan balıkları ağa al.","İncileri say. 5'ten sonra gelen sayılar hangileri?"),
      T({ust:4},"Ağ boşaldı. Şimdi 4'ten az incisi olan balıkları ağa al.","İncileri say. 4'ten önce gelen sayılar hangileri?"),
      T({alt:3,ust:8},"Bu kez incisi 3'ten çok ama 8'den az olan balıkları ağa al.","İki kurala da uymalı: önce 3'ten çok mu, sonra 8'den az mı?"),
      T({inci:v4,kural:"cok3",yeni:y},"İki balığın incisi değişti. En çok incisi olan üç balığı ağa al.","Önce en çok incili balığı bul, sonra kalanlara bak."),
      T({alt:5,sifir:1},"5'ten çok incisi olan balıkları ağa al.","İncileri say.")];
    if(F.some(f=>OYUN.agla1.denet(f)))continue;const kum_=f=>f.inci.map((q,i)=>AK.uy(f,i)?1:0).join("");if(kum_(F[0])===kum_(F[1])||kum_(F[1])===kum_(F[2]))continue;const on=kum_(F[2]).split("").map((q,i)=>y.includes(i)?"0":q).join("");if(on===kum_(F[3]))continue;return F}
  throw new Error("agla1 üretilemedi")}};
GOREV.agla1="İncilerini say, kurala uyan balıkları ağa al";
/*agla1]*/

/*[yama*/
// =====================================================================================
// 7–8) ESKİ MOTORU KORUYAN YAMALAR: Mercan Boyama (dboya, 14 Ocak) ve Deniz Sudoku (dsudoku, 17 Ocak).
//    Motorlar başka aylarla ortak olduğu için baştan yazılmadı; yamalar yalnız 1. sınıf Ocak'ta ve kapali[id] boşken çalışır.
//    dboya  : taşlar yılan gibi tek yol (1–5 sağa, 6–10 sola): her zıplama aynı yolda eşit adım. Turlar bağlı: beşer → ikişer 10'a kadar →
//             aynı yol 20'ye kadar sürer (ilk taşlar boyalı kalır) → 18'den 6'ya geriye ikişer (MEB 1. sınıf 1. kitap s. 121). Uyarı balonu taşların üstüne çıkmaz.
//    dsudoku: canlılar yerinde salınır, dokunulan durur; doğruda satır satır zıplarlar ve kilit açılır. Turlar bağlı: aynı tablodan
//             başka canlılar eksilir (4 → 5 boş), sonra yeni tablo (6 → 7 boş). Boşluklar tek çözümlü ve en az üç ayrı canlıdan seçilir.
// =====================================================================================
const YAMA={},yAktif=id=>{try{return !Z.kapali[id]&&+store.grade===1&&ocakMi(game.date)&&game.g&&game.g.id===id}catch(e){return false}};
const ySar=(sp,id,ad,fn)=>{const eski=sp[ad];if(typeof eski!=="function")return;sp[ad]=function(){if(!yAktif(id))return eski.apply(this,arguments);try{return fn.apply(this,[eski].concat(Array.prototype.slice.call(arguments)))}catch(e){if(!Z.kapali[id]){Z.kapali[id]=1;zbErr("yama "+ad+" "+id,e)}return eski.apply(this,arguments)}}};
const temiz=F=>{for(let i=0;i<4;i++){const f=F[i];if(!f||f._sozel||f._zb2fin||f.fin)return false}return true};
// ---- dboya
YAMA.dboya={kur(sp,id){
    ySar(sp,id,"cell",function(eski,A,n){if(this.N!==20)return eski.call(this,A,n);const r=Math.floor((n-1)/5),c=(n-1)%5;return eski.call(this,A,r%2?r*5+5-c:n)});
    ySar(sp,id,"init",function(eski,f,S,A){const on=f.zb12on;if(!on)return eski.call(this,f,S,A);const A2=Object.create(A);
      A2.btn=function(txt,fn,cls){const t=String(txt);
        if(/^Tamam/.test(t))return A.btn(txt,function(){if(!S.locked&&!S.zbRun&&S.on.size===on.length){S.zbBos=performance.now();ses("pop");return}return fn.apply(this,arguments)},cls);
        if(/^Temizle/.test(t))return A.btn(txt,function(){const r=fn.apply(this,arguments);on.forEach(v=>S.on.add(v));return r},cls);
        return A.btn(txt,fn,cls)};
      const r=eski.call(this,f,S,A2);on.forEach(v=>S.on.add(v));return r});
    ySar(sp,id,"down",function(eski,p,S,A){const r=eski.call(this,p,S,A);const on=S.f&&S.f.zb12on;if(on)on.forEach(v=>S.on.add(v));return r});
    // uyarı sırasında Okti başladığı yere döner: sözü alttaki boş şeritte çıkar, taşların üstüne binmez; sayılanlar şeridi de o sırada silinir (balonla üst üste biniyordu)
    ySar(sp,id,"draw",function(eski,x,S,A){
      // sonda Okti taşın mercanlı yanına kayar, sayı açık kalır
      if(S.locked&&!S.zbRun&&S.zbPos){const P=S.zbPos;if(P.x0==null)S.zbPos={x:P.x,y:P.y,x0:P.x};else P.x=Math.min(P.x0+17,P.x+2)}
      if(S.zbBad&&!S.zbRun){S.zbPos=null;if(S.zbIz&&S.zbIz.length)S.zbIz=[];
        // kilit açılınca boyalar turun başına döner; söz hangi taşın eksik ya da fazla olduğunu söylemez
        if(kilitli())S.zb12k=1;else if(S.zb12k||performance.now()-S.zbBad.t0>2500){S.zb12k=0;S.zbBad=null;S.zbSu=null;S.on.clear();((S.f&&S.f.zb12on)||[]).forEach(v=>S.on.add(v))}}
      const ce=t=>/boyanmamış!$/.test(t)?"Boyasız taşa basamadım!":/basmadım!$/.test(t)?"Fazladan boyalı taş var!":t,ft=x.fillText,mt=x.measureText,k1=Object.prototype.hasOwnProperty.call(x,"fillText"),k2=Object.prototype.hasOwnProperty.call(x,"measureText");
      x.fillText=function(t,...q){return ft.call(this,ce(String(t)),...q)};x.measureText=function(t){return mt.call(this,ce(String(t)))};
      try{return eski.call(this,x,S,A)}finally{if(k1)x.fillText=ft;else delete x.fillText;if(k2)x.measureText=mt;else delete x.measureText}})},
  veri(F){if(!temiz(F)||!F.slice(0,4).every(f=>Array.isArray(f.set)))return false;const cift=n=>{const L=[];for(let v=2;v<=n;v+=2)L.push(v);return L};
    const T=(i,o)=>{const f=Object.assign({},F[i],o,{a:"ok",ask:"Okti'nin basacağı taşları boya",zb12:1});delete f.tipC;if(!o.zb12on)delete f.zb12on;f.celebMs=Math.max(f.celebMs||0,2300);F[i]=f};
    T(0,{t:"Beşer sayma",set:[5,10,15,20],q:"Okti 5'ten başlayıp beşer zıplayacak. Basacağı taşları boya.",hint:"Yol kıvrılıyor: taşları sırayla say, her beşincisini boya.",ansTxt:"5, 10, 15, 20"});
    T(1,{t:"İkişer sayma",set:cift(10),q:"Okti 2'den başlayıp 10'a kadar ikişer zıplayacak. Taşlarını hazırla.",hint:"Bir taş atla, bir taş boya.",ansTxt:"2, 4, 6, 8, 10"});
    T(2,{t:"İkişer sayma",set:cift(20),zb12on:cift(10),q:"Okti aynı yoldan 20'ye kadar gidecek. Kalan taşlarını da boya.",hint:"10'dan sonra da bir taş atla, bir taş boya.",ansTxt:"2, 4, 6 … 20"});
    // geriye doğru ikişer: motor taşları küçükten büyüğe dizip zıplatır; bu dizi kendini büyükten küçüğe verir ki Okti geriye gitsin
    const geri=[18,16,14,12,10,8,6];geri.slice=function(){const c=Array.from(this);c.sort=function(){return this};return c};
    T(3,{t:"İkişer geri sayma",set:geri,q:"Okti geri dönüyor: 18'den başlayıp 6'ya kadar geriye ikişer zıplayacak. Basacağı taşları boya.",hint:"18'i boya. Geriye doğru hep bir taş atla.",ansTxt:"18, 16, 14, 12, 10, 8, 6"});return true}};
// ---- dsudoku
const suTek=(sol,B)=>{const g=sol.map(r=>r.slice());B.forEach(c=>{g[c>>2][c&3]=null});let say=0;const git=k=>{if(say>1)return;if(k===B.length){say++;return}const i=B[k]>>2,j=B[k]&3;for(let v=0;v<4;v++){let uy=true;for(let q=0;q<4;q++)if(g[i][q]===v||g[q][j]===v){uy=false;break}if(!uy)continue;g[i][j]=v;git(k+1);g[i][j]=null}};git(0);return say===1};
function suBos(r,sol,n,yasak){for(let d=0;d<400;d++){const hav=karis(r,[...Array(16).keys()].filter(c=>d>200||!yasak.includes(c))),B=hav.slice(0,n);if(B.length<n)continue;if(new Set(B.map(c=>sol[c>>2][c&3])).size<3||!suTek(sol,B))continue;return B}return null}
YAMA.dsudoku={kur(sp,id){let son=null,okT=0;
    ySar(sp,id,"down",function(eski,p,S,A){for(let i=0;i<4;i++)for(let j=0;j<4;j++){const b=this.cell(A,i,j);if(hit(p,b))son={x:b.x+b.w/2,y:b.y+b.h/2,t:performance.now()}}return eski.call(this,p,S,A)});
    ySar(sp,id,"sym",function(eski,x,v,cx,cy,w){const now=performance.now(),a=azHareket()?.35:1,dur=son&&Math.abs(cx-son.x)<8&&Math.abs(cy-son.y)<8&&now-son.t<1600;
      let dy=dur?0:Math.sin(now/430+cx*.07+cy*.045)*2.3*a,rot=dur?0:Math.sin(now/640+cx*.05+cy*.09)*.07*a;if(okT)dy-=Math.abs(Math.sin(Math.max(0,now-okT-(cy-50)*3.2)/170))*5.5*a;
      x.save();x.translate(cx,cy+dy);x.rotate(rot);x.translate(-cx,-cy);try{return eski.call(this,x,v,cx,cy,w)}finally{x.restore()}});
    ySar(sp,id,"draw",function(eski,x,S,A){const now=performance.now();if(S.locked){if(!okT)okT=now}else okT=0;if(S.zbBad){if(kilitli())S.zb12k=1;else if(S.zb12k){S.zb12k=0;S.zbBad=null;S.msg=null}}if(S.msg&&/deniz canlısı iki kez var$/.test(S.msg.m||""))S.msg.m="Satırda ya da sütunda aynı canlı iki kez var";const r=eski.call(this,x,S,A),z=okT?now-okT:0,b=this.cell(A,1,0),kx=b.x/2,ky=b.y+b.h;
      // kilit: tablo tamamlanınca açılır
      if(okT){x.save();const g=x.createRadialGradient(kx,ky,4,kx,ky,44);g.addColorStop(0,"rgba(255,240,160,.9)");g.addColorStop(1,"rgba(255,240,160,0)");x.fillStyle=g;x.beginPath();x.arc(kx,ky,44,0,PI2);x.fill();x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=1.3;for(let i=0;i<6;i++){const u=((z/1400+i/6)%1);x.globalAlpha=1-u;x.beginPath();x.arc(kx+Math.sin(i*2.1+u*5)*12,ky-22-u*90,2+i%3,0,PI2);x.stroke()}x.restore()}
      spr(x,okT&&z>260?"e_1f513":"e_1f512",kx,ky+(okT?-Math.abs(Math.sin(z/190))*4:Math.sin(now/700)*1.5),44,{rot:okT?Math.sin(z/160)*.08:0});return r})},
  veri(F,ds){if(!temiz(F)||!F.slice(0,4).every(f=>Array.isArray(f.sol)&&f.sol.length===4))return false;const r=rng(seedOf(ds+"|zb12sud")),A=F[0].sol,B=F[2].sol;
    const b1=suBos(r,A,4,[]),b2=b1&&suBos(r,A,5,b1),b3=suBos(r,B,6,[]),b4=b3&&suBos(r,B,7,b3);if(!b1||!b2||!b3||!b4)return false;
    const T=(i,sol,bos,q,hint)=>{const grid=sol.map(x=>x.slice());bos.forEach(c=>{grid[c>>2][c&3]=null});F[i]=Object.assign({},F[i],{t:bos.length+" boş kutu",sol:sol.map(x=>x.slice()),grid,q,hint,a:"ok",zb12:1,celebMs:Math.max(F[i].celebMs||0,2600)})};
    T(0,A,b1,"Her satırda ve her sütunda her deniz canlısı bir kez olsun. Boşlukları doldur, kilit açılsın.","Önce tek boşluğu olan satıra ya da sütuna bak.");
    T(1,A,b2,"Aynı tablodan başka canlılar kaçtı. Her canlı satırda ve sütunda bir kez olsun.","Boş kutunun hem satırına hem sütununa bak: hangi canlı yok?");
    T(2,B,b3,"Yeni tablo, yeni kilit. Her satırda ve her sütunda her canlı bir kez olsun.","Çok boşluklu satırı sona bırak, önce sütunlara bak.");
    T(3,B,b4,"Bu tablodan daha çok canlı kaçtı. Kural aynı: satırda ve sütunda bir kez.","Bir kutuyu doldurunca o satırda ve sütunda ne kaldığına yeniden bak.");return true}};
Object.keys(YAMA).forEach(id=>{const eski=ENGINES[id];if(typeof eski!=="function")return;
  ENGINES[id]=function(area){const r=eski.apply(this,arguments);try{if(yAktif(id)){const sp=window._kSpec;if(sp&&!sp._zb12y){sp._zb12y=1;YAMA[id].kur(sp,id)}}}catch(e){zbErr("yama "+id,e);Z.kapali[id]=1}return r}});
// tur verisi: oyun açılırken, öbür katmanların kendi düzeltmelerinden sonra bir kez (takvim hesabına girmez)
if(typeof nextRound==="function"){const _nr=nextRound;nextRound=function(){const r=_nr.apply(this,arguments);
  try{const id=game&&game.g&&game.g.id;if(YAMA[id]&&yAktif(id)&&!game._zb12veri&&Array.isArray(game.facts)){game._zb12veri=1;let ok=false;try{ok=YAMA[id].veri(game.facts,String(game.date))}catch(e){zbErr("veri "+id,e)}if(ok)return _nr.apply(this,arguments)}}catch(e){zbErr("yama tur",e)}return r}}
Z.YAMA=YAMA;
/*yama]*/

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
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._zb12===id)}catch(e){}
    if(bizim){try{const sp=guvenli(OYUN[id].spec(game.facts.filter(f=>f&&f._zb12===id)),id);return sbEngine(sp)(area)}
      catch(e){zbErr("motor "+id,e);Z.kapali[id]=1;try{area.innerHTML="";game.facts=dailyFacts2(store.grade,game.date,id)}catch(_){}}}
    return eski.call(this,area)}});
Z.OYUN=OYUN;Z.GOREV=GOREV;
}catch(e){zbErr("katman",e)}
})();
