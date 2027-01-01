/* =====================================================================================
   SAYIGO · AJAN 1 KATMANI · tarama_zb1.js (24 Aralık 2026)
   Barış abinin 24 Aralık geri bildirimi + OYUN_CERCEVESI.md (20 madde) için yeniden yazılan Ocak oyunları:
     1) Mercan Tepsisi  (mtep1, mtep2, mtep3, mtep4)   : canlılar yerinde yüzer, seçilen durur; deniz kabuğu yok, hepsi canlı
     2) Dalgıcın Defteri ailesi (dhata, dhata3, dhata4)
     3) Dalga Örüntüsü (ddalga)
     4) Yunusla Yarış ailesi (dyunus2, dyunus3, dyunus4, yunus)
   Kurallar: tek IIFE, bütün global adlar zb1 ön ekli (yalnız window.zb1Oyun), hata olursa eski oyun aynen çalışır.
   Bu katman başka ajan katmanlarından önce de sonra da yüklenebilir.
   ===================================================================================== */
;(function(){
"use strict";
if(window.zb1Oyun)return; /* dikkat: window.zb1, <script id="zb1"> etiketinin kendisidir */
const Z=window.zb1Oyun={surum:"24.12-1",hata:[],kapali:{}};
const zbErr=(yer,e)=>{try{Z.hata.push(yer+": "+(e&&e.message||e));console.error("zb1 "+yer,e)}catch(_){}};
try{
if(typeof ENGINES==="undefined"||typeof sbEngine!=="function"||typeof dailyFacts!=="function"||typeof GFACT==="undefined")throw new Error("çekirdek bulunamadı");

// =====================================================================================
// 0) ORTAK YARDIMCILAR
// =====================================================================================
const PI2=Math.PI*2;
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const sec=(r,a)=>a[Math.floor(r()*a.length)];
const karis=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const hit=(p,b)=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h;
const azHareket=()=>{try{return typeof reduced!=="undefined"&&!!reduced}catch(e){return false}};
const ses=k=>{try{sfx[k]()}catch(e){}};
const soyle=(S,m)=>{S.msg={m,t:S.t}};
// ---- Türkçe sayı ekleri (3'ten, 6'ya, 40'a, 9'u ...)
const TRW=n=>{n=Math.abs(Math.round(n));const U=["","bir","iki","üç","dört","beş","altı","yedi","sekiz","dokuz"],O=["","on","yirmi","otuz","kırk","elli","altmış","yetmiş","seksen","doksan"];if(n===0)return"sıfır";if(n%10)return U[n%10];if(n%100)return O[(n%100)/10];if(n%1000)return"yüz";if(n%1000000)return"bin";return"milyon"};
function ek(n,k){const w=TRW(n),v=[...w].filter(c=>"aeıioöuü".includes(c)).pop(),back="aıou".includes(v),son=w.slice(-1),sesli="aeıioöuü".includes(son),sert="çfhkpsşt".includes(son);
  const a=back?"a":"e",i=back?("ou".includes(v)?"u":"ı"):("öü".includes(v)?"ü":"i");let e="";
  if(k==="e")e=(sesli?"y":"")+a;else if(k==="i")e=(sesli?"y":"")+i;else if(k==="de")e=(sert?"t":"d")+a;else if(k==="den")e=(sert?"t":"d")+a+"n";
  else if(k==="er")e=(sesli?"ş":"")+a+"r";else if(k==="in")e=(sesli?"n":"")+i+"n";else if(k==="li")e="l"+i;else if(k==="lik")e="l"+i+"k";
  return n+"'"+e}
Z.ek=ek;
// ---- 3D görseller (Fluent, sayfaya gömülü SPR.IM)
const IM=k=>{const im=window.SPR&&SPR.IM&&SPR.IM[k];return im&&im.complete&&im.naturalWidth?im:null};
const VB={};
// görünen kutu: resmin saydam boşluğu ölçülür, boy GÖRÜNEN çizime göre verilir
function vbb(k,src){if(VB[k])return VB[k];const im=src||IM(k);if(!im)return null;try{const n=64,c=document.createElement("canvas");c.width=c.height=n;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0,n,n);const d=x.getImageData(0,0,n,n).data;let x0=n,y0=n,x1=-1,y1=-1;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(d[(j*n+i)*4+3]>40){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}
    if(x1<0){x0=0;y0=0;x1=n-1;y1=n-1}return VB[k]={x:x0/n,y:y0/n,w:(x1-x0+1)/n,h:(y1-y0+1)/n}}catch(e){return VB[k]={x:0,y:0,w:1,h:1}}}
// görünen kısmı (cx,cy) ortalı ve en uzun kenarı s olacak şekilde çizer. o: {flip,al,rot,src,sx,sy,yon}
function spr(x,k,cx,cy,s,o){o=o||{};const im=o.src||IM(k);if(!im)return false;const b=vbb(k)||{x:0,y:0,w:1,h:1};const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;
  const vw=b.w*iw,vh=b.h*ih,sc=(o.yon==="w"?s/vw:o.yon==="h"?s/vh:s/Math.max(vw,vh)),dw=iw*sc,dh=ih*sc,ox=(b.x+b.w/2)*dw,oy=(b.y+b.h/2)*dh;
  try{if(window._OR&&!window._ORx)window._OR.push([k,Math.round(Math.max(vw,vh)*sc)])}catch(e){}
  x.save();x.translate(cx,cy);if(o.rot)x.rotate(o.rot);if(o.flip)x.scale(-1,1);if(o.sx||o.sy)x.scale(o.sx||1,o.sy||1);if(o.al!=null)x.globalAlpha*=o.al;x.drawImage(im,-ox,-oy,dw,dh);x.restore();return true}
// tabanı gy çizgisine oturur (her nesne bir yüzeyde durur)
function sprG(x,k,cx,gy,s,o){o=o||{};const im=o.src||IM(k);if(!im)return false;const b=vbb(k)||{x:0,y:0,w:1,h:1};const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;const vw=b.w*iw,vh=b.h*ih,sc=(o.yon==="w"?s/vw:o.yon==="h"?s/vh:s/Math.max(vw,vh));return spr(x,k,cx,gy-vh*sc/2,s,o)}
const sprBoy=(k,s,yon)=>{const im=IM(k),b=vbb(k);if(!im||!b)return{w:s,h:s};const vw=b.w*im.naturalWidth,vh=b.h*im.naturalHeight,sc=(yon==="w"?s/vw:yon==="h"?s/vh:s/Math.max(vw,vh));return{w:vw*sc,h:vh*sc}};
// ---- renk çevirme (piksel piksel; canvas filter Safari'de yok)
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0;const l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}return[h,s,l]}
function hsl2rgb(h,s,l){if(s===0){const v=Math.round(l*255);return[v,v,v]}const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;const f=t=>{if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p};return[Math.round(f(h+1/3)*255),Math.round(f(h)*255),Math.round(f(h-1/3)*255)]}
const BOYA={sari:{h:47/360,sm:1.5,sa:.2,lm:.7,la:.23},kirmizi:{h:3/360,sm:1.15,sa:.08,lm:.9,la:.04},mor:{h:270/360,sm:1.1,sa:.05,lm:.86,la:.04},gri:{h:0,sm:0,sa:0,lm:.5,la:.42}};
const BC={};
function boyali(k,ad){const key=k+"|"+ad;if(BC[key])return BC[key];const im=IM(k);if(!im)return null;try{const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0);const D=x.getImageData(0,0,c.width,c.height),d=D.data,T=BOYA[ad];
    for(let i=0;i<d.length;i+=4){if(d[i+3]<6)continue;const q=rgb2hsl(d[i],d[i+1],d[i+2]);if(T.sm!==0&&q[1]*(1-Math.abs(2*q[2]-1))<.13)continue;const s=clamp(q[1]*T.sm+(q[1]>.12?T.sa:0),0,1),l=clamp(q[2]*T.lm+T.la,0,1);const v=hsl2rgb(T.h,T.sm===0?0:s,l);d[i]=v[0];d[i+1]=v[1];d[i+2]=v[2]}
    x.putImageData(D,0,0);vbb(k);return BC[key]=c}catch(e){zbErr("boya "+key,e);return null}}
// ---- Okti + konuşma balonu + kumlu deniz tabanı
function oktiCiz(x,cx,gy,w,o){o=o||{};const hop=o.hop?-Math.abs(Math.sin(o.hop/7))*7:0;x.save();x.fillStyle="rgba(60,50,30,.22)";x.beginPath();x.ellipse(cx,gy,w*.36,4,0,0,PI2);x.fill();x.restore();
  try{if(window._OR&&!window._ORx)window._OR.push(["okti",Math.round(w)])}catch(e){}
  try{if(window.oktiCanvas)oktiCanvas(x,cx,gy-w*.45+hop,w,o.mood||"happy",!!o.flip,[])}catch(e){}}
function satirlar(x,t,maxW){const ws=String(t).split(" ");const L=[];let a="";for(const w of ws){const s=(a?a+" ":"")+w;if(a&&x.measureText(s).width>maxW){L.push(a);a=w}else a=s}if(a)L.push(a);return L}
// balon: (bx: sol kenar, cy: orta yükseklik) Okti'nin sağında durur; kuyruk sola bakar. yon:"sag" ise balon Okti'nin solunda, kuyruk sağda.
function balon(x,bx,cy,t,maxW,yon,fs){if(!t)return;fs=fs||13;x.save();x.font="800 "+fs+"px Nunito, sans-serif";const L=satirlar(x,t,maxW-22).slice(0,3);const bw=Math.min(maxW,Math.max.apply(null,L.map(s=>x.measureText(s).width))+22),lh=fs+4,bh=L.length*lh+11;const X=yon==="sag"?bx-bw:bx,y0=cy-bh/2;
  x.fillStyle="#fff";x.strokeStyle="#d8cff5";x.lineWidth=1.5;x.beginPath();x.roundRect(X,y0,bw,bh,12);x.fill();x.stroke();
  x.beginPath();if(yon==="sag"){x.moveTo(X+bw-1,cy-6);x.lineTo(X+bw+9,cy+3);x.lineTo(X+bw-1,cy+5)}else{x.moveTo(X+1,cy-6);x.lineTo(X-9,cy+3);x.lineTo(X+1,cy+5)}x.closePath();x.fillStyle="#fff";x.fill();
  x.fillStyle="#2b2a33";x.textAlign="center";x.textBaseline="middle";L.forEach((s,i)=>x.fillText(s,X+bw/2,y0+6+lh/2+i*lh+1));x.restore()}
function kum(x,W,y,h){x.save();const g=x.createLinearGradient(0,y,0,y+h);g.addColorStop(0,"#f1dca8");g.addColorStop(1,"#d9b97a");x.fillStyle=g;x.fillRect(0,y,W,h);
  x.fillStyle="#f6e6bd";x.beginPath();x.moveTo(0,y+6);for(let px=0;px<=W;px+=48)x.quadraticCurveTo(px+24,y-2,px+48,y+6);x.lineTo(W,y);x.lineTo(0,y);x.closePath();x.fill();
  x.fillStyle="rgba(150,110,60,.28)";[[.62,.74,4],[.7,.84,3],[.86,.6,3.5],[.34,.88,3],[.93,.88,2.5]].forEach(q=>{x.beginPath();x.ellipse(q[0]*W,y+q[1]*h,q[2]*1.6,q[2],0,0,PI2);x.fill()});x.restore()}
const denizBg=(x,W,H,t)=>{try{seaBg(x,W,H,t,false)}catch(e){x.fillStyle="#3a8fc4";x.fillRect(0,0,W,H)}};
// alt şerit: kum + Okti + balon. o: {h, soz, mood, hop, ow}
function serit(x,W,H,o){const h=o.h||56,y=H-h;kum(x,W,y,h);const w=o.ow||54,cx=o.ox||38,gy=H-9;oktiCiz(x,cx,gy,w,{mood:o.mood,hop:o.hop});if(o.soz&&!(window._ipSus&&_ipSus()))balon(x,cx+w*.5+12,y+h*.52,o.soz,W-(cx+w*.5+12)-10)}
function hap(x,t,cx,cy,fs,bg,fg){x.save();x.font="800 "+(fs||13)+"px Nunito, sans-serif";const w=x.measureText(t).width+18,h=(fs||13)+10;x.fillStyle=bg||"rgba(10,40,80,.55)";x.beginPath();x.roundRect(cx-w/2,cy-h/2,w,h,h/2);x.fill();x.fillStyle=fg||"#fff";x.textAlign="center";x.textBaseline="middle";x.fillText(t,cx,cy+1);x.restore()}
const yaz=(x,t,cx,cy,fs,col,w8)=>{x.save();x.font=(w8||"800")+" "+fs+"px Nunito, sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillStyle=col||"#22314d";x.fillText(String(t),cx,cy);x.restore()};
// durum: kilit (yanlıştan sonra sahneye dokunana kadar) açık mı
const kilitli=()=>{try{return !!(game&&game.kilit)}catch(e){return false}};
// ---- oyun kaydı
const OYUN={}; // id -> {sinif, spec(f listesi)->spec, uret(r,ds)->5 tur}
const ocakMi=ds=>String(ds||"").slice(5,7)==="01";
const benim=(g,ds,id)=>{const o=OYUN[id];return !!(o&&!Z.kapali[id]&&ocakMi(ds)&&+g===o.sinif)};
const kopya=v=>JSON.parse(JSON.stringify(v));
const ONB={};
function turlar(g,ds,id){const key=g+"|"+ds+"|"+id;if(!ONB[key]){const r=rng(seedOf(ds+"|"+g+"|"+id+"|zb1"));const F=OYUN[id].uret(r,ds);if(!Array.isArray(F)||F.length!==5)throw new Error("tur sayısı "+id);
    F.forEach((f,i)=>{f._zb1=id;f.keepOrder=1;f.lvl=["E","E","N","N","F"][i]});ONB[key]=JSON.stringify(F)}
  const F=JSON.parse(ONB[key]);F[4].fin=true;const alt=kopya(F[3]);alt.lvl="N";alt._zbAlt=1;F[4].alt=alt;return F}
Z.turlar=turlar;
// sbEngine tanımını güvenli sar: çizim/dokunma hatası oyunu dondurmasın
function guvenli(sp,id){const o=Object.assign({},sp);["init","down","move","up","draw"].forEach(k=>{if(typeof sp[k]!=="function")return;o[k]=function(){try{return sp[k].apply(o,arguments)}catch(e){if(!o._hataSay){o._hataSay=1;zbErr(id+"."+k,e)}}}});return o}

// =====================================================================================
// 1) MERCAN TEPSİSİ (mtep1–4)
//    Oynanış aynı (ipucu kartı → canlıyı kareye kendi eliyle koy). Yenilikler:
//    - alttaki canlılar yerlerinde yüzer/sallanır; dokunulup seçilen durur
//    - deniz kabuğu yok: 1. sınıfta deniz anası; 2–4. sınıfta balık, yengeç, deniz anası (sarı, kırmızı, mor)
//    - bütün canlılar Fluent 3D; renkler piksel boyamayla (her tarayıcıda çalışır)
//    - kartına uymayan canlı tepsiden çıkıp alttaki yerine döner (hata sahnede görünür)
//    - üreteç yeniden yazıldı: tek çözüm sayımı 512 durumluk tabloyla (eski sürüm 3–4. sınıfta dakikalarca donuyordu)
// =====================================================================================
const MT_G1=["hr_tropical_fish","hr_fish","hr_crab","hr_turtle","hr_jellyfish","hr_blowfish"];
const MT_TUR=["hr_fish","hr_crab","hr_jellyfish"],MT_RENK=["sari","kirmizi","mor"],MT_HEX=["#f6c445","#ef5a4f","#8b5cf6"];BOYA.morj={h:270/360,sm:1.25,sa:.14,lm:.72,la:0};BOYA.morb={h:270/360,sm:1.05,sa:.05,lm:.92,la:.1};
function mtCiz(x,f,pc,cx,cy,s,o){o=o||{};if(f.g1){const k=MT_G1[(pc.k*2+pc.c)%6];return spr(x,k,cx,cy,s,o)}
  const k=MT_TUR[pc.k],src=boyali(k,o.gri?"gri":pc.c===2?["morb","mor","morj"][pc.k]:MT_RENK[pc.c]);if(!src)return spr(x,k,cx,cy,s,o);return spr(x,k,cx,cy,s,Object.assign({},o,{src}))}
// tek çözüm sayımı: izin tablosu + alt küme tablosu (en çok 2'ye kadar sayar)
function mtIzin(f,clues){const n=f.pieces.length,full=(1<<n)-1,M=new Array(n).fill(full);
  for(const q of clues){if(q.p!=null){if(q.t==="ex")M[q.p]&=1<<q.c;else if(q.t==="not"){let m=0;for(const c of q.cs)m|=1<<c;M[q.p]&=~m}else if(q.t==="any"){let m=0;for(const c of q.cs)m|=1<<c;M[q.p]&=m}}
    else{for(let p=0;p<n;p++){const pc=f.pieces[p];if((q.t==="kind"&&pc.k!==q.v)||(q.t==="col"&&pc.c!==q.v))M[p]&=~(1<<q.c)}}}
  return M}
function mtSay(f,clues){const n=f.pieces.length,M=mtIzin(f,clues),dp=new Uint8Array(1<<n);dp[0]=1;
  for(let m=0;m<(1<<n);m++){const w=dp[m];if(!w)continue;let p=0,t=m;while(t){p+=t&1;t>>=1}if(p>=n)continue;let a=M[p]&~m;while(a){const b=a&-a;a^=b;const v=dp[m|b]+w;dp[m|b]=v>2?2:v}}
  return dp[(1<<n)-1]}
Z.mtSay=mtSay;
function mtUret(r,R,C,kinds,cols,types,o){o=o||{};const pieces=[];kinds.forEach(k=>cols.forEach(c=>pieces.push({k,c})));while(pieces.length>R*C)pieces.pop();const n=pieces.length,cells=[...Array(n).keys()];
  const maxEx=o.maxEx==null?n:o.maxEx,need=o.need||[],maxK=o.maxK||n,enAz=o.enAz||{},enCok=o.enCok||{};const sayT=(cl,t)=>cl.filter(q=>q.t===t).length;
  const sinir=cl=>Object.keys(enAz).every(t=>sayT(cl,t)>=enAz[t])&&Object.keys(enCok).every(t=>sayT(cl,t)<=enCok[t]);
  const T0=types;
  for(let tries=0,ham=0;tries<260&&ham<9000;ham++,tries++){const gevsek=tries>=180;if(gevsek&&!T0.includes("ex"))types=T0.concat("ex");const sol=karis(r,cells);if(o.kal){const p0=pieces.findIndex(q=>q.k===o.kal.k&&q.c===o.kal.c);if(p0>=0){const h=o.kal.cell,e=sol.indexOf(h);sol[e]=sol[p0];sol[p0]=h}
      // yerinde kalan canlı dışında kimse önceki tepsideki karesinde olmasın
      if(o.kal.eski&&pieces.some((q,p)=>p!==p0&&o.kal.eski[q.k+"_"+q.c]===sol[p])){tries--;continue}}const f={R,C,pieces,sol};const pool=[];
    const exOk=new Set(karis(r,cells).slice(0,gevsek?n:maxEx));
    pieces.forEach((pc,p)=>{const c=sol[p],oth=karis(r,cells.filter(z=>z!==c));
      if(types.includes("ex")&&exOk.has(p))pool.push({t:"ex",p,c});
      if(types.includes("not"))pool.push({t:"not",p,cs:oth.slice(0,ri(r,1,Math.min(3,oth.length))).sort((a,b)=>a-b)});
      if(types.includes("any")&&n>4)pool.push({t:"any",p,cs:karis(r,[c].concat(oth.slice(0,ri(r,1,2)))).sort((a,b)=>a-b)})});
    cells.forEach(c=>{const p=sol.indexOf(c);if(types.includes("kind")&&kinds.length>1)pool.push({t:"kind",c,v:pieces[p].k});if(types.includes("col")&&cols.length>1)pool.push({t:"col",c,v:pieces[p].c})});
    const cov=(cl,p)=>cl.some(q=>q.p===p||(q.p==null&&q.c===sol[p]));
    const allCov=cl=>pieces.every((_,p)=>cov(cl,p));
    const tam=cl=>need.every(t=>cl.some(q=>q.t===t));
    // önce istenen türlerden birer kart, sonra karışık
    let P=karis(r,pool);if(need.length&&!gevsek){const on=[];need.forEach(t=>{const i=P.findIndex(q=>q.t===t);if(i>=0)on.push(P.splice(i,1)[0])});P=on.concat(P)}
    let clues=[];for(const q of P){if(clues.length>=need.length&&mtSay(f,clues)===1)break;clues.push(q)}
    if(mtSay(f,clues)!==1)continue;
    const kisalt=(kosul)=>{for(let i=clues.length-1;i>=0;i--){const t=clues.slice(0,i).concat(clues.slice(i+1));if(kosul(t)&&mtSay(f,t)===1)clues=t}};
    kisalt(t=>gevsek||tam(t));
    // her canlının en az bir kartı olsun
    for(let p=0;p<n&&!allCov(clues);p++){if(cov(clues,p))continue;const cand=karis(r,pool.filter(q=>cov([q],p)&&q.t!=="ex"&&!clues.includes(q)));const q=cand[0]||pool.find(q=>cov([q],p)&&!clues.includes(q));if(q)clues.push(q)}
    if(!allCov(clues))continue;
    kisalt(t=>allCov(t)&&(gevsek||tam(t)));
    if(clues.length>maxK)continue;if(!gevsek&&(!tam(clues)||!sinir(clues)))continue;
    if(!gevsek&&o.minK&&clues.length<o.minK)continue;
    clues=karis(r,clues);
    return Object.assign(f,{clues,a:"mtep-"+sol.map(v=>"abcdefghi"[v]).join(""),_dn:tries})}
  return null}
Z.mtUret=mtUret;
const MT_IP=["Yeşil kare, canlının yerini gösterir. Oraya koy.","Önce yeri kesin olanları koy. Çarpı olmayan kare hangisi?","Bir canlının gidebileceği kareleri say. Tek kare kalırsa yeri orasıdır.","Gri kart yalnız türü söyler: o karede o tür var, rengini sen bul.","Renk lekesi yalnız rengi söyler. Tür kartıyla birleştir."];
const MT_IP2=["Yeşil karesi olan kartları önce bitir.","Çarpılı kareleri ele, boş kalan kareye bak.","Dolan kareler artık seçilemez. Kalan tek kareyi bul.","Önce kesin yerleri doldur. Sonra gri karttaki türe hangi renklerin kaldığına bak.","Aynı kareye hem tür hem renk kartı bakıyorsa canlı bellidir."];
const MT_KAL=(g,i,p)=>i===1?"Bir canlı yerinde kaldı, kartlar değişti. Ötekileri doğru kareye koy.":i===2?"Yine biri tepside kaldı. Kartları oku, her canlının karesini bul.":g===1?"Tepsi büyüdü, yeni canlılar geldi. Kartlara bak, hepsini yerleştir.":"Bu son tepsi. Biri yine yerinde, ötekileri kartlara göre yerleştir.";
const MT_SORU={
  1:["İpucu kartlarına bak. Her canlıyı kartın gösterdiği kareye koy.","Kartlara bak, canlıları tepsiye diz. Her kareye bir canlı girer.","Her canlının karesini kartlardan bul. Bir karede tek canlı olur."],
  2:["İpucu kartlarına bak. Her canlıyı doğru kareye koy. Her karede tek canlı olur.","Kartlara göre canlıları tepsiye yerleştir. Bir kareye yalnız bir canlı girer.","Kartları oku, her canlının karesini bul. Her kare tek canlı alır."]};
MT_SORU[3]=MT_SORU[2];MT_SORU[4]=MT_SORU[2];
// sınıf planı: [R,C,türler,renkler,kart türleri,{maxEx,need,maxK},başlık,ipucu]
const MT_PLAN={
  1:[[2,2,[0,1],[0,1],["ex"],{},"Kesin kartlar",0],
     [2,2,[0,1],[0,1],["ex","not"],{need:["not"],maxEx:3,enAz:{ex:2},enCok:{not:2}},"Burada değil",1],
     [2,2,[0,1],[0,1],["ex","not"],{need:["not"],maxEx:2,enAz:{ex:1},enCok:{ex:2}},"Burada değil",1],
     [2,3,[0,1,2],[0,1],["ex","not"],{need:["not"],maxEx:4,enAz:{ex:3},enCok:{not:3}},"Altı canlı",1],
     [2,3,[0,1,2],[0,1],["ex","not"],{need:["not"],maxEx:3,enAz:{ex:2}},"Altı canlı",1]],
  2:[[2,3,[0,1,2],[0,1],["ex","not"],{need:["not"],maxEx:4,enAz:{ex:3},enCok:{not:3}},"Kesin ve çarpı",1],
     [2,3,[0,1,2],[0,1],["ex","not"],{need:["not"],maxEx:3,enAz:{ex:2}},"Kesin ve çarpı",1],
     [2,3,[0,1,2],[0,1],["ex","not","any"],{need:["any"],maxEx:4,enAz:{ex:2},enCok:{any:2}},"Biri burada",2],
     [2,3,[0,1,2],[0,1],["ex","not","any"],{need:["any","not"],maxEx:2,enAz:{ex:1},enCok:{any:3}},"Biri burada",2],
     [3,3,[0,1,2],[0,1,2],["ex","not","any"],{maxEx:6,enAz:{ex:4}},"Dokuz canlı",2]],
  3:[[3,3,[0,1,2],[0,1,2],["ex","not","any"],{maxEx:6,enAz:{ex:5},enCok:{any:3}},"Dokuz canlı",2],
     [3,3,[0,1,2],[0,1,2],["ex","not","any"],{need:["any"],maxEx:4,enAz:{ex:3},enCok:{any:5}},"Dokuz canlı",2],
     [3,3,[0,1,2],[0,1,2],["ex","not","any"],{need:["any","not"],maxEx:3,enAz:{ex:2}},"Çarpılı kareler",1],
     [3,3,[0,1,2],[0,1,2],["ex","not","any"],{need:["any","not"],maxEx:2,enAz:{ex:1}},"Çarpılı kareler",1],
     [3,3,[0,1,2],[0,1,2],["ex","not","any"],{need:["any"],maxEx:2},"Çarpılı kareler",1]],
  4:[[3,3,[0,1,2],[0,1,2],["ex","not","any"],{need:["any"],maxEx:5,enAz:{ex:3}},"Dokuz canlı",2],
     [3,3,[0,1,2],[0,1,2],["ex","not","any","kind"],{need:["kind"],maxEx:3,enAz:{ex:2,kind:2}},"Tür kartı",3],
     [3,3,[0,1,2],[0,1,2],["ex","not","any","kind","col"],{need:["kind","col"],maxEx:2},"Tür ve renk",4],
     [3,3,[0,1,2],[0,1,2],["not","any","kind","col"],{need:["kind","col"],enAz:{kind:2,col:2}},"Kesin kart yok",4],
     [3,3,[0,1,2],[0,1,2],["not","any","kind","col"],{need:["kind","col","not"],enCok:{any:4}},"Usta tepsi",4]]};
Z.MT_PLAN=MT_PLAN;
function mtGun(g){return function(r){const P=MT_PLAN[g],S=MT_SORU[g],sira=[0,1,2,1,0],out=[],gor=new Set();
  P.forEach((p,i)=>{let f=null;// tur zinciri: önceki tepsiden bir canlı aynı satır ve sütunda kalır
    let kal=null;if(i&&i<4){const o0=out[i-1],eski=out[i-1].kal,pp=karis(r,o0.pieces.map((q,z)=>z)).find(z=>!eski||o0.pieces[z].k!==eski.k||o0.pieces[z].c!==eski.c),c0=o0.sol[pp];kal={k:o0.pieces[pp].k,c:o0.pieces[pp].c,cell:Math.floor(c0/o0.C)*p[1]+c0%o0.C,eski:{}};o0.pieces.forEach((q,z)=>{const c=o0.sol[z];kal.eski[q.k+"_"+q.c]=Math.floor(c/o0.C)*p[1]+c%o0.C})}
    for(let k=0;k<4&&!f;k++){const c=mtUret(r,p[0],p[1],p[2],p[3],p[4],Object.assign({},p[5],{kal}));if(c&&!gor.has(c.a+"|"+JSON.stringify(c.clues)))f=c}
    if(!f)f=mtUret(r,p[0],p[1],p[2],p[3],["ex"],{kal});if(kal){f.kal=kal;f.bas=f.pieces.map((q,z)=>q.k===kal.k&&q.c===kal.c?f.sol[z]:-1)}gor.add(f.a+"|"+JSON.stringify(f.clues));
    Object.assign(f,{g1:g===1?1:0,t:p[6],ask:"Kartlara göre yerleştir",q:kal?MT_KAL(g,i,p):S[sira[i]],hint:p[7]===1&&P.slice(0,i).filter(z=>z[7]===1).length>1?"Yeri belli olanları koy. Hangi kareler boş kaldı?":P.slice(0,i).some(z=>z[7]===p[7])?MT_IP2[p[7]]:MT_IP[p[7]],ansTxt:"Bütün kartlara uyuyor, tepsi hazır."});out.push(f)});
  return out}}
const MT={W:380,sh(f){return f.R*f.C>6?46:56},
  // yerleşim (her tur için bir kez hesaplanır)
  L(f,A){if(f._L&&f._L.H===A.H)return f._L;const W=A.W,n=f.R*f.C,nc=f.clues.length,per=n>6?3:nc<=4?nc:Math.ceil(nc/2),rows=Math.ceil(nc/per);
    const cw=n>6?114:Math.min(n===4?92:114,(364-(per-1)*6)/per),ozel=f.clues.some(q=>q.t==="kind"||q.t==="col"),ch=n>6?(ozel?50:56):rows>1?58:66,cg=4;
    const cs=n>6?52:n>4?64:74,bw=f.C*cs,bh=f.R*cs;const np=f.pieces.length,two=np>6,pr=two?Math.ceil(np/2):np,tw=Math.min(two?52:56,(364-(pr-1)*6)/pr),trows=two?2:1;
    const legH=ozel?43:24;const icerik=rows*(ch+cg)-cg+8+legH+bh+(ozel?11:14)+(n>6?2:10+trows*(tw+6)-6);const SH=this.sh(f);const y0=Math.max(8,Math.round((A.H-SH-icerik)/2));
    const cards=[];for(let i=0;i<nc;i++){const row=Math.floor(i/per),col=i%per,m=Math.min(per,nc-row*per),gx=(W-m*cw-(m-1)*6)/2;cards.push({x:gx+col*(cw+6),y:y0+row*(ch+cg),w:cw,h:ch})}
    const cardsB=y0+rows*(ch+cg)-cg;const legY=cardsB+(ozel?6:8)+(ozel?11:12);const by=cardsB+8+legH+(ozel?5:7),bx=(W-bw)/2;
    const tray=[];if(n>6){const sol=Math.ceil(np/2),ts=48,ad=Math.floor(bh/3);for(let p=0;p<np;p++){const s2=p<sol,k=s2?p:p-sol;tray.push({x:(s2?2:280)+(k%2)*50,y:by+Math.floor(k/2)*ad+(ad-ts)/2,w:ts,h:ts})}}else for(let p=0;p<np;p++){const row=two&&p>=pr?1:0,k=row?p-pr:p,m=row?np-pr:pr,gx=(W-m*tw-(m-1)*6)/2;tray.push({x:gx+k*(tw+6),y:by+bh+7+10+row*(tw+6),w:tw,h:tw})}
    return f._L={H:A.H,cards,legY,legYan:false,board:{x:bx,y:by,cs,w:bw,h:bh},tray,SH,need:icerik+SH+16}},
  gerek(f){const A={W:380,H:0};delete f._L;const L=this.L(f,A);delete f._L;return L.need},
  cell(f,A,c){const B=this.L(f,A).board;return{x:B.x+(c%f.C)*B.cs,y:B.y+Math.floor(c/f.C)*B.cs,w:B.cs,h:B.cs}},
  clueOk(f,q,pos){if(q.p!=null){const c=pos[q.p];return q.t==="ex"?c===q.c:q.t==="not"?!q.cs.includes(c):q.cs.includes(c)}const p=pos.indexOf(q.c);if(p<0)return false;return q.t==="kind"?f.pieces[p].k===q.v:f.pieces[p].c===q.v},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.pos=f.bas?f.bas.slice():f.pieces.map(()=>-1);S.sel=null;S.badCard=-1;S.badT=-9999;S.don=null;S.okT=null;
    A.btn("↩ Boşalt",()=>{if(S.locked)return;S.pos=f.bas?f.bas.slice():f.pieces.map(()=>-1);S.sel=null;S.badCard=-1});
    A.btn("Tamam",()=>{if(S.locked)return;if(!S.pos.every(v=>v>=0)){soyle(S,"Önce bütün canlıları tepsiye koy.");return}
      const bad=f.clues.findIndex(q=>!this.clueOk(f,q,S.pos));if(bad<0){S.badCard=-1;S.okT=S.t;A.done();return}
      const q=f.clues[bad],p=q.p!=null?q.p:S.pos.indexOf(q.c);S.badCard=bad;S.badT=S.t;
      if(p>=0){const b=this.cell(f,A,S.pos[p]);S.don={p,x:b.x+b.w/2,y:b.y+b.h/2,t:S.t};S.pos[p]=-1}S.sel=null;
      soyle(S,"Kırmızı çerçeveli karta bak: bu canlı hangi kareye konabilir?");A.fail()},"")},
  down(p,S,A){const f=S.f;if(S.locked)return;const L=this.L(f,A);
    for(let i=0;i<f.pieces.length;i++){if(S.pos[i]<0&&hit(p,L.tray[i])){S.sel=S.sel===i?null:i;S.badCard=-1;ses("pop");return}}
    for(let c=0;c<f.R*f.C;c++){if(!hit(p,this.cell(f,A,c)))continue;const q=S.pos.indexOf(c);
      if(S.sel!=null){if(q>=0)S.pos[q]=-1;S.pos[S.sel]=c;S.sel=null;S.badCard=-1;ses("pop");return}
      if(q>=0){S.pos[q]=-1;S.sel=q;ses("pop")}return}},
  // alttaki canlı: yerinde yüzer (türüne göre biraz farklı), seçilince durur
  yuz(f,pc,i,t){const a=azHareket()?.4:1,tur=f.g1?(pc.k*2+pc.c)%6:pc.k+10;const u=t*.045+i*1.9;
    if(tur===12||tur===4)return{dx:Math.sin(u*.6)*1.2*a,dy:Math.sin(u)*3.6*a,rot:Math.sin(u*.6)*.05*a,sy:1+Math.sin(u)*.05*a,sx:1-Math.sin(u)*.035*a}; // deniz anası: süzülür, çan gibi açılıp kapanır
    if(tur===11||tur===2)return{dx:Math.sin(u*1.1)*3*a,dy:Math.abs(Math.sin(u*1.1))*-1.4*a,rot:Math.sin(u*1.1)*.07*a}; // yengeç: yan yan
    if(tur===3)return{dx:Math.sin(u*.7)*2.2*a,dy:Math.sin(u*.9)*1.6*a,rot:Math.sin(u*.7)*.06*a}; // kaplumbağa
    return{dx:Math.sin(u*.8)*2.6*a,dy:Math.sin(u*1.3)*2.4*a,rot:Math.sin(u*1.3)*.09*a}}, // balıklar: kuyruk sallar gibi
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,L=this.L(f,A),n=f.R*f.C,kil=kilitli();
    const kirmizi=S.badCard>=0&&(kil||S.t-S.badT<170);
    // ipucu kartları
    f.clues.forEach((q,i)=>{const b=L.cards[i],red=kirmizi&&S.badCard===i;x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(b.x+2,b.y+3,b.w,b.h,9);x.fill();x.fillStyle="#fffdf5";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,9);x.fill();x.strokeStyle=red?"#ef4b4b":"#c9b98a";x.lineWidth=red?3.5:1.5;x.stroke();
      const is=n>6?34:b.w<80?32:38,ix=b.x+6+is/2,iy=b.y+b.h/2;
      if(q.p!=null)mtCiz(x,f,f.pieces[q.p],ix,iy,is);
      else if(q.t==="kind")mtCiz(x,f,{k:q.v,c:0},ix,iy,is,{gri:1});
      else{x.fillStyle=MT_HEX[q.v];[[0,0,12],[11,-8,4.5],[-10,9,4],[10,10,3.5],[-11,-8,3]].forEach(z=>{x.beginPath();x.arc(ix+z[0],iy+z[1],z[2],0,PI2);x.fill()});x.fillStyle="rgba(255,255,255,.45)";x.beginPath();x.arc(ix-3,iy-4,4,0,PI2);x.fill()}
      const m=Math.min(17,Math.floor((b.w-is-18)/f.C),Math.floor((b.h-10)/f.R)),gx=b.x+b.w-7-f.C*m,gy=b.y+(b.h-f.R*m)/2;
      for(let c=0;c<n;c++){const cx=gx+(c%f.C)*m,cy=gy+Math.floor(c/f.C)*m;const here=(q.t==="ex"||q.t==="kind"||q.t==="col")&&q.c===c,anyc=q.t==="any"&&q.cs.includes(c),notc=q.t==="not"&&q.cs.includes(c);
        x.fillStyle=here?"#3dbb8a":anyc?"#bdeed6":"#fff";x.fillRect(cx,cy,m,m);x.strokeStyle="#7d8796";x.lineWidth=1;x.strokeRect(cx+.5,cy+.5,m-1,m-1);
        if(anyc){x.fillStyle="#1f7a55";x.font="900 "+Math.min(14,m)+"px Nunito,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("?",cx+m/2,cy+m/2+1)}
        if(notc){x.strokeStyle="#e5484d";x.lineWidth=2.2;x.lineCap="round";x.beginPath();x.moveTo(cx+3,cy+3);x.lineTo(cx+m-3,cy+m-3);x.moveTo(cx+m-3,cy+3);x.lineTo(cx+3,cy+m-3);x.stroke();x.lineCap="butt"}}});
    // açıklama (kartlardaki işaretler)
    const B=L.board,TY=new Set(f.clues.map(q=>q.t));const leg=[["#3dbb8a","burada",TY.has("ex")||TY.has("kind")||TY.has("col")],["#bdeed6","biri burada",TY.has("any")],["x","burada değil",TY.has("not")]].filter(l=>l[2]);
    const LP=n>6?13:12;x.save();x.font="800 "+LP+"px Nunito,sans-serif";x.textBaseline="middle";x.textAlign="left";
    const legCiz=(c,t,lx,ly)=>{if(c==="x"){x.strokeStyle="#ff6b6b";x.lineWidth=2.5;x.lineCap="round";x.beginPath();x.moveTo(lx,ly-5);x.lineTo(lx+11,ly+5);x.moveTo(lx+11,ly-5);x.lineTo(lx,ly+5);x.stroke();x.lineCap="butt"}else{x.fillStyle=c;x.fillRect(lx,ly-6,12,12);x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=1;x.strokeRect(lx+.5,ly-5.5,11,11);if(c==="#bdeed6"){x.fillStyle="#1f7a55";x.font="900 "+LP+"px Nunito,sans-serif";x.textAlign="center";x.fillText("?",lx+6,ly+1);x.font="800 "+LP+"px Nunito,sans-serif";x.textAlign="left"}}if(t!=null){x.fillStyle="#fff";x.fillText(t,lx+17,ly+1)}};
    if(L.legYan){const iki={"biri burada":["biri","burada"],"burada değil":["burada","değil"]};const sat=leg.map(l=>iki[l[1]]||[l[1]]);const lw=Math.max.apply(null,[].concat.apply([],sat).map(t=>x.measureText(t).width))+34,lh=sat.reduce((a,v)=>a+v.length*14+8,0)+6,lx0=Math.max(4,(B.x-8-lw)/2),ly0=B.y+(B.h-lh)/2;x.fillStyle="rgba(10,40,80,.45)";x.beginPath();x.roundRect(lx0,ly0,lw,lh,10);x.fill();let ly=ly0+7;
      leg.forEach((l,i)=>{const v=sat[i],hh=v.length*14;legCiz(l[0],null,lx0+8,ly+hh/2);x.fillStyle="#fff";x.font="800 12px Nunito,sans-serif";x.textAlign="left";v.forEach((t,j)=>x.fillText(t,lx0+26,ly+7+j*14+1));ly+=hh+8})}
    else{const tw=leg.reduce((a,l)=>a+x.measureText(l[1]).width+17,0)+(leg.length-1)*16;let lx=(W-tw)/2;x.fillStyle="rgba(10,40,80,.45)";x.beginPath();x.roundRect(lx-10,L.legY-10.5,tw+20,21,10);x.fill();leg.forEach(l=>{legCiz(l[0],l[1],lx,L.legY);lx+=x.measureText(l[1]).width+17+16});
      const g2=[f.clues.some(q=>q.t==="kind")&&["#adb5bd","gri: rengini sen bul"],f.clues.some(q=>q.t==="col")&&["#f6c445","leke: türünü sen bul"]].filter(Boolean);if(g2.length){const y2=L.legY+22,w2=g2.reduce((a,l)=>a+x.measureText(l[1]).width+17,0)+(g2.length-1)*16;let l2=(W-w2)/2;x.fillStyle="rgba(10,40,80,.45)";x.beginPath();x.roundRect(l2-10,y2-10.5,w2+20,21,10);x.fill();g2.forEach(l=>{x.fillStyle=l[0];x.beginPath();x.arc(l2+6,y2,6,0,PI2);x.fill();x.fillStyle="#fff";x.fillText(l[1],l2+17,y2+1);l2+=x.measureText(l[1]).width+33})}}
    x.restore();
    // mercan renkli tepsi
    x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(B.x-8,B.y-3,B.w+16,B.h+14,14);x.fill();x.fillStyle="#f28c7a";x.beginPath();x.roundRect(B.x-8,B.y-7,B.w+16,B.h+14,14);x.fill();x.strokeStyle=S.locked?"#3dbb8a":"#c9604f";x.lineWidth=S.locked?4:2;x.stroke();
    for(let c=0;c<n;c++){const b=this.cell(f,A,c);x.fillStyle=(c+Math.floor(c/f.C)*(f.C%2?0:1))%2?"#fff3ea":"#ffe4d8";x.beginPath();x.roundRect(b.x+2,b.y+2,b.w-4,b.h-4,6);x.fill();
      const q=S.pos.indexOf(c);if(q>=0){let dy=0;if(S.locked&&S.okT!=null){const u=(S.t-S.okT)/7-c*.55;if(u>0&&u<Math.PI*3)dy=-Math.abs(Math.sin(u))*5}mtCiz(x,f,f.pieces[q],b.x+b.w/2,b.y+b.h/2+dy,b.w*.76)}}
    // alttaki canlılar (yerinde yüzer; seçilen durur)
    f.pieces.forEach((pc,i)=>{if(S.pos[i]>=0)return;const b=L.tray[i],cx=b.x+b.w/2,cy=b.y+b.h/2,secili=S.sel===i;x.fillStyle=secili?"rgba(255,255,255,.34)":"rgba(255,255,255,.2)";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,10);x.fill();
      if(S.don&&S.don.p===i){const u=clamp((S.t-S.don.t)/26,0,1),e=1-Math.pow(1-u,3);if(u<1){mtCiz(x,f,pc,S.don.x+(cx-S.don.x)*e,S.don.y+(cy-S.don.y)*e-Math.sin(u*Math.PI)*14,b.w*.8,{rot:Math.sin(u*9)*.12});return}S.don=null}
      if(secili){mtCiz(x,f,pc,cx,cy,b.w*.86);x.save();x.strokeStyle="#ffd85c";x.lineWidth=3.5;x.beginPath();x.roundRect(b.x-3,b.y-3,b.w+6,b.h+6,11);x.stroke();x.restore()}
      else{const y=this.yuz(f,pc,i,S.t);mtCiz(x,f,pc,cx+y.dx,cy+y.dy,b.w*.8,{rot:y.rot,sx:y.sx,sy:y.sy})}});
    // kumda Okti
    const soz=S.locked?"Tepsi hazır!":(S.msg&&S.t-S.msg.t<(kil?99999:170))?S.msg.m:S.sel!=null?"Şimdi tepside bir kareye dokun.":"Bir canlıya dokun, sonra kareye koy.";
    serit(x,W,H,{h:L.SH,soz,mood:S.locked?"wow":"happy",hop:S.locked&&S.okT!=null?S.t-S.okT:0})}};
[1,2,3,4].forEach(g=>{OYUN["mtep"+g]={sinif:g,uret:mtGun(g),spec:F=>Object.assign({},MT,{H:Math.max.apply(null,[380].concat(F.filter(f=>f&&f.clues).map(f=>MT.gerek(f)))),bg:denizBg})}});

// =====================================================================================
// 2) DALGICIN DEFTERİ ailesi (dhata 2. sınıf, dhata3 3. sınıf, dhata4 4. sınıf)
//    Amaç: dalgıcın bulduğu altınlar sandığa girip tekneye çıksın. Altınlar onluk deste ve tek altın olarak görünür.
//    Çocuk sandıkta her altına yuva hazırlar (＋100, ＋10, ＋1). Tamam'da altınlar yuvalara girer:
//    yuva azsa altın dışarıda kalır, çoksa boş yuva kalır ve sandık çıkmaz. Doğruysa sandık tekneye çekilir, işlem deftere yazılır.
//    Yeni tur bir öncekinin sonucundan sürer (sandıktaki altın).
// =====================================================================================
const DH_U=[100,10,1],DH_RH=56;
const dhBas=n=>[Math.floor(n/100),Math.floor(n/10)%10,n%10];
let dhDesteC=null;
function dhDeste(){if(dhDesteC)return dhDesteC;const im=IM("hr_coin");if(!im)return null;const c=document.createElement("canvas");c.width=52;c.height=176;const x=c.getContext("2d");for(let i=0;i<10;i++)x.drawImage(im,0,176-52-i*13.6,52,52);return dhDesteC=c}
// tek birim çizimi: u=100 tabla (10 deste), 10 deste (üst üste 10 altın), 1 altın. yuva: kesik çizgili boş yer
function dhBirim(x,u,cx,cy,yuva,o){o=o||{};x.save();if(o.al!=null)x.globalAlpha*=o.al;
  if(yuva){x.setLineDash([3,3]);x.lineWidth=1.6;x.strokeStyle=o.vurgu?"#ffb020":"rgba(90,60,20,.75)";x.fillStyle=o.vurgu?"rgba(255,200,80,.35)":"rgba(255,255,255,.28)";x.beginPath();if(u===100)x.roundRect(cx-15,cy-15,30,30,5);else if(u===10)x.roundRect(cx-7.5,cy-22,15,44,5);else x.arc(cx,cy,12,0,PI2);x.fill();x.stroke();x.setLineDash([])}
  else if(u===100){x.fillStyle="#b9813f";x.beginPath();x.roundRect(cx-15,cy-15,30,30,5);x.fill();x.strokeStyle="#7d5220";x.lineWidth=1.4;x.stroke();x.fillStyle="#ffd24a";for(let i=0;i<10;i++)for(let j=0;j<10;j++){x.fillRect(cx-12.6+i*2.55,cy-12.6+j*2.55,1.8,1.8)}}
  else if(u===10){const d=dhDeste();if(d)x.drawImage(d,cx-7.5,cy-22,15,44);else{x.fillStyle="#f2b705";x.fillRect(cx-6,cy-22,12,44)}try{if(window._OR&&!window._ORx)window._OR.push(["hr_coin_deste",44])}catch(e){}}
  else spr(x,"hr_coin",cx,cy,26);
  x.restore()}
// bir miktarın satırları: [{u,n}] listeleri; geniş miktar iki satıra bölünür
function dhSatirlar(d,p10){const w=d[0]*32+d[1]*p10+(d[2]?Math.min(5,d[2])*26:0);if(d[0]&&w>322)return[[[100,d[0]]],[[10,d[1]],[1,d[2]]]];return[[[100,d[0]],[10,d[1]],[1,d[2]]]]}
// satır çizer; kutuları döndürür. o: {yuva, dolu:[h,t,o] dolu sayısı, bos: boş yuvaları vurgula, al, titre}
function dhSatir(x,L,x0,cy,p10,o){o=o||{};let X=x0;const kut=[];L.forEach(q=>{const u=q[0],n=q[1];if(!n)return;const ui=DH_U.indexOf(u);
    for(let i=0;i<n;i++){let cx,yy=cy;if(u===100){cx=X+16+i*32}else if(u===10){cx=X+8+i*p10}else{const col=i%5,row=Math.floor(i/5),iki=n>5;cx=X+13+col*26;yy=cy+(iki?(row?14:-14):0)}
      const dolu=!o.yuva||(o.dolu&&i<o.dolu[ui]);const tit=o.titre?Math.sin(o.titre/3+i)*1.5:0;dhBirim(x,u,cx+tit,yy,!dolu,{al:o.al,vurgu:o.bos&&!dolu});kut.push({u,i,x:cx-13,y:yy-22,w:26,h:44})}
    X+=(u===100?n*32:u===10?n*p10:Math.min(5,n)*26)+8});return{w:X-x0,kut}}
// 2. sınıf: su üstünde maskeli dalgıç; 3 ve 4. sınıf: kürekli kayığında denizci, kaptan
function dhKisi(x,sinif,cx,cy){if(sinif===2){try{oktiCanvas(x,cx-8,cy-2,42,"happy",false,["dalis"])}catch(e){spr(x,"e_1f3ca",cx,cy,38)}return}
  sprG(x,"hr_person_standing_l",cx,44,34);x.save();x.fillStyle="#8a4b1c";x.beginPath();x.moveTo(cx-24,34);x.lineTo(cx+24,34);x.quadraticCurveTo(cx+20,50,cx+10,50);x.lineTo(cx-10,50);x.quadraticCurveTo(cx-20,50,cx-24,34);x.closePath();x.fill();x.fillStyle="#c98a4b";x.fillRect(cx-24,33,48,4);x.restore()}
const DH={W:380,
  p10(f){return 15.6},
  // üst satırlar (görünen miktarlar) ve sandık yerleşimi
  L(f,A){if(f._L)return f._L;const p10=this.p10(f),ust=[];let y=60;const ekle=(tip,d,ik)=>{dhSatirlar(d,p10).forEach((Ls,j)=>{ust.push({tip,L:Ls,cy:y+DH_RH/2,ik:j===0?ik:null,d});y+=DH_RH})};
    if(f.mod==="topla"){ekle("kese",dhBas(f.x1),f.devam?"hr_money_bag":"hr_money_bag");ekle("kese",dhBas(f.x2),"hr_money_bag")}
    else if(f.mod==="cikar"){ekle("kese",dhBas(f.x1),"hr_money_bag");ekle("ver",dhBas(f.x2),"hr_crab")}
    else if(f.mod==="carp"){for(let k=0;k<f.x2;k++)ekle("kese",dhBas(f.x1),"hr_money_bag")}
    else{ekle("kese",dhBas(f.x1),"hr_money_bag");ust.push({tip:"torba",cy:y+20,n:f.x2});y+=40}
    const uc=f.uc,sy=y+(f.mod==="bol"?20:14),sat=uc?2:1,sh=sat*58+12;const arti=[],yuva={};let yy=sy+6;
    if(uc){arti.push({u:100,x:10,y:yy+8,w:42,h:42});yuva[100]={x:58,cy:yy+29};yy+=58}
    arti.push({u:10,x:10,y:yy+8,w:42,h:42});yuva[10]={x:55,cy:yy+29};const x1=55+9*p10+3;arti.push({u:1,x:x1,y:yy+8,w:40,h:42});yuva[1]={x:x1+42,cy:yy+29};
    return f._L={ust,sy,sh,arti,yuva,p10,need:sy+sh+8+54}},
  gerek(f){delete f._L;const n=this.L(f,null).need;delete f._L;return n},
  deger(S){return S.c[0]*100+S.c[1]*10+S.c[2]},
  hedef(f){return f.cev},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.c=[0,0,0];S.gec=[];S.son=null;S.okT=null;if(game&&!game._zbDefter)game._zbDefter=[];
    A.btn("↩ Geri al",()=>{if(S.locked||!S.gec.length)return;S.c[S.gec.pop()]--;S.son=null});
    A.btn("Tamam",()=>{if(S.locked)return;const v=this.deger(S),T=f.cev;if(v===0){soyle(S,"Önce ＋ düğmeleriyle yuva ekle.");return}
      if(v===T){S.son={ok:1};S.okT=S.t;try{if(game._zbDefter.indexOf(f.ansTxt)<0)game._zbDefter.push(f.ansTxt)}catch(e){}A.done();return}
      // altınlar yuvalara girer: basamak basamak
      const g=f.mod==="bol"?null:dhBas(T),L9=!!this.L(f,A).yuva[100];
      if(f.mod==="bol"){const kul=v*f.x2;S.son=kul<f.x1?{bol:1,artan:f.x1-kul,t:S.t}:{bol:1,dolan:Math.floor(f.x1/v),t:S.t};soyle(S,kul<f.x1?"Kesede altın kaldı. Her torbaya birer tane daha düşer mi?":"Son torbalar neden boş kaldı? Bir torbaya kaç altın koydun?")}
      else{const tur=S.c[2]!==g[2]?2:S.c[1]!==g[1]?1:0;S.son={tur,az:v<T,t:S.t};const ad=["tabla","deste","tek altın"][tur];
        const dolu9=v<T&&(S.c[2]===9&&g[2]!==9?1:L9&&S.c[1]===9&&g[1]!==9?10:0);if(dolu9){S.nab={u:dolu9*10,t:S.t};soyle(S,dolu9===1?"10 tek altın bir araya gelince ne olur? ＋10 düğmesine bak.":"10 deste bir araya gelince ne olur? ＋100 düğmesine bak.")}else soyle(S,f.mod==="cikar"?"Yengece verince kesede kaç "+ad+" kalıyor?":"Keselerin hepsinde toplam kaç "+ad+" var?")}
      S.yanT=S.t;A.fail()},"")},
  down(p,S,A){const f=S.f;if(S.locked)return;const L=this.L(f,A);if(S.son){S.son=null}
    for(const b of L.arti){if(hit(p,b)){const i=DH_U.indexOf(b.u);if(S.c[i]>=9){soyle(S,b.u===1?"Tek yeri doldu. 10 tek altın 1 deste eder, ＋10'a dokun.":b.u===10?(L.yuva[100]?"Deste yeri doldu. 10 deste 1 tabla eder, ＋100'e dokun.":"Deste yeri doldu."):"Tabla yeri doldu.");S.nab={u:b.u*10,t:S.t};ses("pop");return}S.c[i]++;S.gec.push(i);ses("pop");return}}
    // yuvaya dokun: o türden bir yuva çıkar
    for(const u of DH_U){const q=L.yuva[u];if(!q)continue;const i=DH_U.indexOf(u),n=S.c[i];if(!n)continue;const w=u===100?n*32:u===10?n*L.p10:Math.min(5,n)*26;if(hit(p,{x:q.x-4,y:q.cy-26,w:w+8,h:52})){S.c[i]--;const k=S.gec.lastIndexOf(i);if(k>=0)S.gec.splice(k,1);ses("pop");return}}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,L=this.L(f,A),kil=kilitli(),p10=L.p10;
    if(S.son&&!S.son.ok&&!kil&&S.t-S.yanT>150)S.son=null;
    const son=S.son,ok=S.locked&&S.okT!=null,u=ok?clamp((S.t-S.okT)/90,0,1):0,yuk=ok?-(L.sy-66)*(1-Math.pow(1-u,2)):0;
    // su yüzeyi, tekne, dalgıç, halat
    x.save();x.fillStyle="rgba(255,255,255,.55)";x.beginPath();x.moveTo(0,42);for(let px=0;px<=W;px+=38)x.quadraticCurveTo(px+19,36+Math.sin(S.t/30+px)*2,px+38,42);x.lineTo(W,0);x.lineTo(0,0);x.closePath();x.fill();x.restore();
    const tx=W-74;sprG(x,"e_1f6e5",tx,47+Math.sin(S.t/30)*1.2,52,{yon:"w"});if(!(f.sinif!==2&&window.RCK&&RCK(x,"mr_balikci",tx-92,12+Math.sin(S.t/26+1)*1.5,52)))dhKisi(x,f.sinif,tx-66,34+Math.sin(S.t/26+1)*1.5);
    x.strokeStyle="#8a6a3a";x.lineWidth=2.2;x.beginPath();x.moveTo(tx-6,46);x.lineTo(tx-6,L.sy+yuk);x.stroke();
    // üst satırlar: bulunan altınlar
    const ustAl=ok?Math.max(0,1-u*4):1;
    if(ustAl>0)L.ust.forEach((r,ri_)=>{x.save();x.globalAlpha=ustAl;x.fillStyle=r.tip==="ver"?"rgba(255,235,200,.22)":"rgba(255,255,255,.16)";const dvm=r.tip!=="torba"&&!r.ik,snr=L.ust[ri_+1],bol2=r.tip!=="torba"&&snr&&snr.tip===r.tip&&!snr.ik;x.beginPath();x.roundRect(6,r.cy-DH_RH/2+(dvm?-3:3),W-12,(r.tip==="torba"?40:DH_RH)-(dvm||bol2?3:6),dvm?[0,0,10,10]:bol2?[10,10,0,0]:10);x.fill();x.restore();
      if(r.tip==="torba"){for(let k=0;k<r.n;k++){const cx=40+k*40;const dolmus=son&&son.bol&&son.dolan!=null?k<son.dolan:true;spr(x,"hr_money_bag",cx,r.cy,30,{al:ustAl*(dolmus?1:.35)})}return}
      if(r.ik)spr(x,r.ik,24,r.cy,r.ik==="hr_crab"?30:28,{al:ustAl});
      let d=r.L,o={al:ustAl};
      if(r.tip==="ver")o={yuva:1,al:ustAl,dolu:[0,0,0]};
      if(son&&!son.ok&&!son.bol&&r.tip==="kese"){ // yanlışta: yuvalara giremeyen altınlar dışarıda kalır
        o={al:ustAl*(1-.6*clamp((S.t-son.t)/20,0,1)),titre:son.az?S.t:0}}
      if(son&&son.bol&&kil&&son.artan!=null&&r.tip==="kese"){const a=dhBas(son.artan);d=[[100,a[0]],[10,a[1]],[1,a[2]]];o={titre:S.t}}
      dhSatir(x,d,42,r.cy,p10,o)});
    // sandık (çocuğun hazırladığı yuvalar)
    x.save();x.translate(0,yuk);x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.roundRect(6,L.sy+4,W-12,L.sh,12);x.fill();const g=x.createLinearGradient(0,L.sy,0,L.sy+L.sh);if(f.mod==="bol"){g.addColorStop(0,"#efd9a4");g.addColorStop(1,"#d9b871")}else{g.addColorStop(0,"#d9a46c");g.addColorStop(1,"#b57a3e")}x.fillStyle=g;x.beginPath();x.roundRect(6,L.sy,W-12,L.sh,f.mod==="bol"?[12,12,30,30]:12);x.fill();x.strokeStyle=ok?"#3dbb8a":f.mod==="bol"?"#8a6a2f":"#7d5220";x.lineWidth=ok?4:2;x.stroke();
    if(f.mod==="bol"){spr(x,"hr_money_bag",W/2,L.sy-2,34)}
    else{x.fillStyle="#6b3f14";x.beginPath();x.roundRect(6,L.sy-9,W-12,14,[10,10,3,3]);x.fill();x.fillStyle="#f2c14e";[16,W-32].forEach(q=>{x.fillRect(q,L.sy-9,16,14);x.fillRect(q,L.sy+L.sh-7,16,7)});x.beginPath();x.roundRect(W/2-11,L.sy-7,22,18,5);x.fill();x.fillStyle="#5a3208";x.beginPath();x.arc(W/2,L.sy-1,3,0,PI2);x.fill();x.fillRect(W/2-1.4,L.sy-1,2.8,7)}
    DH_U.forEach((uu,i)=>{const q=L.yuva[uu];if(!q)return;const yy2=son&&!son.ok&&!son.bol,gg=yy2?clamp((S.t-son.t-14)/34,0,1):0,dolu=ok?[9,9,9]:yy2?[0,1,2].map(j=>Math.floor(gg*(S.c[j]-(!son.az&&j===son.tur?1:0)))):[0,0,0];if(son&&!son.ok&&!son.bol&&son.tur===i){x.save();x.strokeStyle="#ff9f1c";x.lineWidth=3;x.globalAlpha=.65+.35*Math.sin(S.t/8);x.beginPath();x.roundRect(q.x-5,q.cy-27,uu===10?9*p10+6:uu===1?5*26+8:300,54,9);x.stroke();x.restore()}dhSatir(x,[[uu,S.c[i]]],q.x,q.cy,p10,{yuva:1,dolu})});
    if(!ok)L.arti.forEach(b=>{x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,10);x.fill();x.fillStyle="#fff7e0";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,10);x.fill();const nb=S.nab&&S.nab.u===b.u&&S.t-S.nab.t<260;x.strokeStyle=nb?"#ff8a00":"#7c5cff";x.lineWidth=nb?3.5+1.5*Math.sin(S.t/7):2;x.stroke();yaz(x,"＋"+b.u,b.x+b.w/2,b.y+b.h/2+1,b.u===100?12:14,"#5b3fd6","900")});
    x.restore();
    // yanlışta uçan altınlar; az yuvada birkaçı kapağa çarpıp dışarıda kalır
    if(son&&!son.ok&&!son.bol){const el=S.t-son.t;for(let k=0;k<6;k++){const u2=clamp((el-k*6)/22,0,1);if(u2<=0||u2>=1)continue;const x0=70+k*34,y0=L.ust[0].cy,x1=80+k*38,y1=L.sy+18;spr(x,"hr_coin",x0+(x1-x0)*u2,y0+(y1-y0)*u2-Math.sin(u2*Math.PI)*22,22)}
      if(son.az&&el>40){const e=dhBas(f.cev-this.deger(S)),B=[];[100,10,1].forEach((u,i)=>{for(let k=0;k<e[i];k++)B.push(u)});const gn=u=>u===100?33:u===10?16:23,top=B.reduce((s,u)=>s+gn(u),0),ol=Math.min(1,(W-24)/top);let X=W-12-top*ol;B.forEach((u,k)=>{const v=clamp((el-40-k*4)/26,0,1),zp=Math.abs(Math.sin(v*Math.PI*2))*(1-v)*22,cx=X+gn(u)*ol/2;X+=gn(u)*ol;if(v<=0)return;if(u===1)spr(x,"hr_coin",cx,L.sy-20-zp,22);else dhBirim(x,u,cx,L.sy-(u===10?32:25)-zp,false,{})})}}
    // defter: işlem en sonda özet olarak yazılır
    if(ok&&u>.75){const D=(game&&game._zbDefter)||[f.ansTxt],dw=176,dh=22+D.length*19,dx=(W-dw)/2-30,dy=L.sy+L.sh-dh+yuk+ (1-u)*0+Math.min(0,0);const yy=Math.max(66+L.sh+4,Math.min(66+L.sh+10,H-60-dh));x.save();x.globalAlpha=clamp((u-.75)*4,0,1);x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.roundRect(dx+3,yy+4,dw,dh,8);x.fill();x.fillStyle="#fffdf2";x.beginPath();x.roundRect(dx,yy,dw,dh,8);x.fill();x.strokeStyle="#c9b98a";x.lineWidth=1.5;x.stroke();
      spr(x,"hr_ledger",dx+16,yy+15,22);yaz(x,({2:"Dalgıcın",3:"Denizcinin",4:"Kaptanın"})[f.sinif]+" defteri",dx+dw/2+10,yy+12,11,"#7a6a45");D.forEach((t,i)=>yaz(x,t,dx+dw/2,yy+31+i*19,14,i===D.length-1?"#166534":"#22314d","900"));x.restore()}
    const soz=ok?(f.mod==="bol"?"Her torbada "+f.cev+" altın!":"Sandık tekneye çıktı!"):(S.msg&&S.t-S.msg.t<(kil?99999:190))?S.msg.m:window._ipSus&&_ipSus()?"":f.mod==="bol"?"Bir torbaya girecek altın için yuva ekle.":(f.uc?"+100, +10 ve +1 düğmelerine dokun.":"+10 ve +1 düğmelerine dokun.");
    serit(x,W,H,{h:54,soz,mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
// ---- tur üreteçleri (her tur bir öncekinin sonucundan sürer)
const dhAns=(f)=>f.mod==="topla"?`${f.x1} + ${f.x2} = ${f.cev}`:f.mod==="cikar"?`${f.x1} − ${f.x2} = ${f.cev}`:f.mod==="carp"?`${f.x2} × ${f.x1} = ${f.cev}`:`${f.x1} ÷ ${f.x2} = ${f.cev}`;
function dhTur(sinif,mod,x1,x2,o){const f=Object.assign({sinif,mod,x1,x2,uc:sinif>2&&!(mod==="bol"),a:"ok"},o||{});f.cev=mod==="topla"?x1+x2:mod==="cikar"?x1-x2:mod==="carp"?x1*x2:x1/x2;f.ansTxt=dhAns(f);f.celebMs=3200;return f}
const DH_SORU={topla:["Dalgıç iki kese altın buldu. Keselerde toplam kaç altın var? Sandığa o kadar yuva koy.","Bir kese altın daha geldi. Şimdi toplam kaç altın var? Sandığa o kadar yuva koy.","İki kesede toplam kaç altın var? Sandığa o kadar yuva koy."],
  cikar:[n=>`Dalgıç yengece ${n} altın verecek. Geriye kaç altın kalır? Sandığa o kadar yuva koy.`,n=>`Yengeç ${n} altın daha istiyor. Geriye kaç altın kalır? Sandığa o kadar yuva koy.`]};
const DH_AD={2:"Dalgıç",3:"Denizci",4:"Kaptan"};
function dhGun23(sinif){return function(r){const k=sinif===2?1:10,ad=DH_AD[sinif];
  for(let dnm=0;dnm<400;dnm++){const b10=n=>Math.floor(n/10)%10,b1=n=>n%10;let a,b,T1,b2,T2,b3,T3,b4;
    if(sinif===2){a=ri(r,1,3)*10+ri(r,1,5);b=ri(r,1,2)*10+ri(r,1,4);if(b1(a)+b1(b)>9)continue;T1=a+b;b2=ri(r,1,3)*10+ri(r,2,9);T2=T1+b2;if(b1(T1)+b1(b2)<10||T2>95)continue;
      b3=ri(r,1,3)*10+ri(r,0,b1(T2));if(b3>=T2-20)continue;T3=T2-b3;b4=ri(r,1,Math.max(1,b10(T3)-1))*10+ri(r,1,9);if(b1(b4)<=b1(T3)||b4>=T3)continue}
    else{a=ri(r,1,3)*100+ri(r,1,4)*10+ri(r,1,4);b=ri(r,1,2)*100+ri(r,1,4)*10+ri(r,1,4);T1=a+b;b2=ri(r,1,2)*100+ri(r,2,9)*10+ri(r,2,6);T2=T1+b2;{const e1=b1(T1)+b1(b2)>9?1:0;if(T2>900||e1+(b10(T1)+b10(b2)+e1>9?1:0)!==1||b1(T1)>6)continue}
      b3=ri(r,1,3)*100+ri(r,0,b10(T2))*10+ri(r,0,b1(T2));if(b3>=T2-150||b3%100===0)continue;T3=T2-b3;b4=100+ri(r,2,9)*10;if(b4>=T3-40||b10(b4)<=b10(T3)||b10(b4)-b10(T3)>5)continue} /* 31.12 Sinan hoca: zihinden tek bozma, birlikler 0 */
    const ya=sinif===2?ri(r,2,4)*10+ri(r,5,9):ri(r,2,4)*100+ri(r,5,9)*10+ri(r,3,6),yb=sinif===2?ri(r,1,3)*10+ri(r,5,9):ri(r,1,3)*100+ri(r,5,9)*10+ri(r,4,6);if(ya+yb>(sinif===2?99:950))continue;
    const S=DH_SORU,dz=q=>q.replace("Dalgıç",ad);
    const ipT=sinif===2?"Önce tek altınları say. 10 tek altın bir deste eder.":"Tekleri, sonra desteleri say. 10 tek bir deste, 10 deste bir tabla eder.";
    const ipC=sinif===2?"Tek altın yetmezse bir desteyi boz: 10 tek altın olur.":"Desteler yetmezse 1 tablayı boz: 10 deste olur.";
    return[dhTur(sinif,"topla",a,b,{t:"Toplama",q:dz(S.topla[0]),hint:ipT}),
      dhTur(sinif,"topla",T1,b2,{t:"Eldeli toplama",devam:1,q:dz(S.topla[1]),hint:sinif===2?"Tek altınlardan yeni bir deste çıkar mı?":"Teklerden yeni bir deste çıkar mı? Destelerden yeni bir tabla?"}),
      dhTur(sinif,"cikar",T2,b3,{t:"Çıkarma",devam:1,q:dz(S.cikar[0](b3)),hint:"Verilecek altınları ayır, kalanı say."}),
      dhTur(sinif,"cikar",T3,b4,{t:sinif===2?"Onluk bozarak çıkarma":"Yüzlük bozarak çıkarma",devam:1,q:dz(S.cikar[1](b4)),hint:ipC}),
      dhTur(sinif,"topla",ya,yb,{t:"Eldeli toplama",q:dz(S.topla[2]),hint:ipT})]}
  throw new Error("dh üretilemedi")}}
function dhGun4(r){for(let dnm=0;dnm<600;dnm++){const a1=ri(r,1,2)*10+ri(r,2,4),k1=3,a2=ri(r,2,4)*10+ri(r,5,9),k2=3,T2=10*ri(r,9,16);
    const ds=[2,4,5,6,7,8,9].filter(d=>d>=3&&T2%d===0&&T2/d>=20&&T2/d%10===0);if(!ds.length)continue;const d3=sec(r,ds);const q4=10*ri(r,2,5),d4=ri(r,4,8),T4=q4*d4;if(T4<=T2||T4>T2+120||q4===T2/d3||d4===d3)continue;const a5=ri(r,3,4)*10+ri(r,6,9);
    return[dhTur(4,"carp",a1,k1,{t:"Çarpma",q:`Kaptan ${k1} kese buldu, her birinde ${a1} altın var. Toplam kaç altın var? Sandığa o kadar yuva koy.`,hint:"Önce desteleri, sonra tek altınları say. 10 tek bir deste eder."}),
      dhTur(4,"carp",a2,k2,{t:"Eldeli çarpma",q:`Kaptan her keseye altın ekledi. Şimdi ${k2} kesenin her birinde ${a2} altın var. Toplam kaç altın var? O kadar yuva koy.`,hint:"Tek altınlar 10'u geçince deste yap. 10 deste bir tabla eder."}),
      dhTur(4,"bol",T2,d3,{t:"Bölme",q:`Kesedeki ${T2} altın ${d3} torbaya eşit paylaştırılacak. Bir torbaya kaç altın düşer? O kadar yuva koy.`,hint:"Bir torbadaki altını torba sayısıyla çarp: kesedeki sayıyı vermeli."}),
      dhTur(4,"bol",T4,d4,{t:"Bölme",q:`Keseye ${T4-T2} altın daha geldi, ${T4} oldu. ${d4} torbaya eşit paylaştır. Bir torbaya kaç altın düşer? O kadar yuva koy.`,hint:"Kaç deste altın var? Desteleri torbalara paylaştır."}),
      dhTur(4,"carp",a5,3,{t:"Eldeli çarpma",q:`Kaptan 3 kese daha buldu, her birinde ${a5} altın var. Toplam kadar yuva koy.`,hint:"Tek altınlar 10'u geçince deste yap. 10 deste bir tabla eder."})]}
  throw new Error("dh4 üretilemedi")}
const dhSpec=F=>Object.assign({},DH,{H:Math.max.apply(null,[300].concat(F.filter(f=>f&&f.mod).map(f=>DH.gerek(f)))),bg:denizBg});
OYUN.dhata={sinif:2,uret:dhGun23(2),spec:dhSpec};OYUN.dhata3={sinif:3,uret:dhGun23(3),spec:dhSpec};OYUN.dhata4={sinif:4,uret:dhGun4,spec:dhSpec};
try{HOME.dhata={t:"Altın Sandığı",konu:"100'e kadar toplama ve çıkarma, onluk ve birlik",mat:"Fasulye ya da düğme, 10'luk gruplar için lastik ya da küçük kaplar",s:["İki avuç fasulye sayın; onarlı gruplar yapın, artanları tek bırakın.","İki grubu birleştirin: tekler 10 olunca yeni bir onluk yapın.","Sonra birkaçını geri alın; yetmezse bir onluğu bozun."],q:"12 tek fasulyeyi nasıl daha kolay sayarız?"};
  HOME.dhata3={t:"Altın Sandığı",konu:"Üç basamaklı toplama ve çıkarma",mat:"Kâğıttan yüzlük kareler, onluk şeritler, birlik kareler",s:["İki sayıyı yüzlük, onluk, birlik kâğıtlarıyla kurun.","Birleştirin: 10 birlik bir onluk, 10 onluk bir yüzlük eder.","Sonra bir sayı çıkarın; yetmeyen basamak için büyüğünü bozun."],q:"10 onluk neden bir yüzlükle aynıdır?"};
  HOME.dhata4={t:"Eşit Torbalar",konu:"Çarpma ve bölme",mat:"Fasulye, birkaç küçük kap",s:["4 kaba 15'er fasulye koyun, toplamı onluk gruplarla sayın.","Sonra hepsini 3 kaba eşit paylaştırın.","Bir kaptakini kap sayısıyla çarpıp kontrol edin."],q:"Bölmeyi çarpmayla nasıl kontrol ederiz?"};
  G.dhata.task="Altınları say, o kadar yuva koy, sandığı tekneye çıkar";G.dhata3.task=G.dhata.task;G.dhata4.task="Altınları say, paylaştır, sandığı hazırla"}catch(e){zbErr("dh home",e)}

// =====================================================================================
// 3) SAYI YOLU motoru: Dalga Örüntüsü (ddalga) ve Yunusla Yarış ailesi (dyunus2, dyunus3, dyunus4, yunus)
//    Sayı doğrusu (ölçü aleti) üstünde eşit adımlar gözle görülür: her adım bir yay, ileri sağa, geri sola.
//    zipla: çocuk adım kutularıyla yolu kurar, Tamam'da yunus o yolu yüzer; vardığı yer işlemi gösterir.
//    boy  : adım sayısı sabit, çocuk adım boyunu ayarlar (paylaştırma bölmesi).
//    tahmin: çocuk taşı tahmin ettiği sayıya koyar, yengeç kendi adımıyla zıplar; taşa basarsa yuvaya ulaşır.
// =====================================================================================
const YL={W:380,H:330,LY:150,
  X(f,v){return 24+(v-f.lo)/(f.hi-f.lo)*332},
  kut(f){const D=f.dug,n=D.length,w=n>3?80:n>2?100:120,g=8,x0=(380-n*w-(n-1)*g)/2;return D.map((d,i)=>({d,x:x0+i*(w+g),y:222,w,h:44}))},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.plan=[];S.g=f.tur==="tahmin"?f.bas:0;S.Lb=f.tur==="boy"?f.boy0:0;S.an=null;S.yan=null;S.okT=null;S.pos=f.bas;S.acik=false;
    A.btn(f.tur==="zipla"?"↩ Geri al":"↩ Baştan",()=>{if(S.locked||S.an)return;S.yan=null;if(f.tur==="zipla")S.plan.pop();else if(f.tur==="tahmin")S.g=f.bas;else S.Lb=f.boy0});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;S.yan=null;
      if(f.tur==="zipla"&&!S.plan.length){soyle(S,"Önce adım kutularına dokun.");return}
      if(f.tur==="tahmin"&&S.g===f.bas){soyle(S,"Önce taşı tahmin ettiğin sayıya götür.");return}
      const yol=[f.bas];if(f.tur==="zipla")S.plan.forEach(d=>yol.push(yol[yol.length-1]+d));else if(f.tur==="boy")for(let k=0;k<f.kac;k++)yol.push(yol[yol.length-1]+S.Lb);else yol.push(f.cev);
      S.an={yol,t0:S.t,her:f.tur==="tahmin"?34:Math.max(10,Math.min(24,150/yol.length))}},"")},
  son(f,S){return f.tur==="zipla"?f.bas+S.plan.reduce((a,b)=>a+b,0):f.tur==="boy"?f.bas+f.kac*S.Lb:S.g},
  down(p,S,A){const f=S.f;if(S.locked||S.an)return;if(S.yan){S.yan=null;S.pos=f.bas}
    for(const b of this.kut(f)){if(!hit(p,b))continue;
      if(f.tur==="zipla"){const v=this.son(f,S)+b.d;if(v<f.lo||v>f.hi){soyle(S,"Yol burada bitiyor.");return}if(S.plan.length>=24)return;S.plan.push(b.d)}
      else if(f.tur==="boy"){const v=S.Lb+b.d;if(v<f.boyMin||f.bas+f.kac*v>f.hi){soyle(S,v<f.boyMin?"En kısa adım bu.":"Adımlar çizgiye sığmıyor.");return}S.Lb=v}
      else{const v=S.g+b.d;if(v<f.lo||v>f.hi){soyle(S,v<f.lo?"Çizginin başı burası.":"Çizginin sonu burası.");return}S.g=v}
      ses("pop");return}},
  yay(x,f,a,b,col,kes){const xa=this.X(f,a),xb=this.X(f,b),h=Math.min(46,Math.max(12,Math.abs(xb-xa)*.55));x.save();x.strokeStyle=col;x.lineWidth=2.4;if(kes)x.setLineDash([5,4]);x.beginPath();x.moveTo(xa,this.LY-6);x.quadraticCurveTo((xa+xb)/2,this.LY-6-h*2,xb,this.LY-6);x.stroke();x.restore()},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,LY=this.LY,kil=kilitli(),X=v=>this.X(f,v),ok=S.locked&&S.okT!=null;
    // sayı doğrusu
    x.save();x.strokeStyle="#fff";x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(X(f.lo)-8,LY);x.lineTo(X(f.hi)+8,LY);x.stroke();
    const ar=f.hi-f.lo,cz=ar<=45?1:ar<=120?5:10,kal=ar>200?50:10;for(let v=Math.ceil(f.lo/cz)*cz;v<=f.hi;v+=cz){const b=v%kal===0;x.lineWidth=b?2.4:1.3;x.beginPath();x.moveTo(X(v),LY-(b?8:4));x.lineTo(X(v),LY+(b?8:4));x.stroke()}x.restore();
    // işaretler: bayraklar ve bilinen sayılar
    f.isaret.forEach(q=>{const px=X(q.v);if(q.bayrak)sprG(x,q.bitis?"e_1f3c1":"hr_triangular_flag",px+(q.bitis?0:6),LY-1,q.bitis?30:26);if(q.lab!=null&&(!q.gizli||S.acik||ok)){const sik=q.hedef&&f.isaret.some(o=>o!==q&&o.lab!=null&&Math.abs(X(o.v)-px)<26);if(sik){x.strokeStyle="#ffd85c";x.lineWidth=2;x.beginPath();x.moveTo(px,LY+4);x.lineTo(px,LY+34);x.stroke();hap(x,String(q.lab),px,LY+40,12,"#ffd85c","#22314d")}else{const ara=Math.min(99,...f.isaret.filter(o=>o!==q&&o.lab!=null).map(o=>Math.abs(X(o.v)-px)));if(ara<34){const gE=Math.max(17,ara-2);x.save();x.fillStyle=q.hedef?"#ffd85c":"rgba(255,255,255,.92)";x.beginPath();x.roundRect(px-gE/2,LY+10,gE,21,7);x.fill();x.restore();yaz(x,String(q.lab),px,LY+21,gE<19?11:12,"#22314d","900")}else hap(x,String(q.lab),px,LY+20,12,q.hedef?"#ffd85c":"rgba(255,255,255,.92)","#22314d")}}});
    // bilinen adımlar (örüntü) ve çocuğun kurduğu yol
    if(f.dizi)for(let i=1;i<f.dizi.length;i++)this.yay(x,f,f.dizi[i-1],f.dizi[i],"rgba(255,255,255,.9)");
    let uc=f.bas;if(!S.an&&!ok){if(f.tur==="zipla")S.plan.forEach(d=>{this.yay(x,f,uc,uc+d,d>0?"#ffe27a":"#ffb3a7",1);uc+=d});else if(f.tur==="boy")for(let k=0;k<f.kac;k++){this.yay(x,f,uc,uc+S.Lb,"#ffe27a",1);uc+=S.Lb}}
    // rakip: sabit tempolu kaplumbağa (alt kulvar), ceza yok
    if(f.rakip!=null){const rv=f.rakip0+(f.rakip-f.rakip0)*clamp((S.t-(S.t0||0))/240,0,1);x.save();x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=2;x.setLineDash([6,6]);x.beginPath();x.moveTo(X(f.lo),LY+58);x.lineTo(X(f.hi),LY+58);x.stroke();x.restore();spr(x,"hr_turtle",X(rv),LY+46+Math.sin(S.t/14)*1.5,34,{flip:1})}
    // tahmin taşı / gizli halka
    if(f.tur==="tahmin"){const tb=S.g===f.bas&&!ok&&!S.an;if(tb){sprG(x,"hr_rock",X(f.bas),LY+66,30)}else{sprG(x,"hr_rock",X(S.g),LY+2,30);hap(x,String(S.g),X(S.g),LY+44,13,"#7c5cff","#fff")}sprG(x,"hr_coral",X(f.yon<0?f.lo:f.hi)+(f.yon<0?2:-2),LY+2,40)}
    if(f.halka&&(S.acik||ok))spr(x,"e_1f6df",X(f.cev),LY-40,30);
    // karakter
    let pv=S.pos,zy=0,yon=f.yon||1;
    if(S.an){const a=S.an,u=(S.t-a.t0)/a.her,i=Math.min(a.yol.length-2,Math.floor(u)),frh=clamp(u-i,0,1),dus=f.tur==="tahmin"&&S.g!==f.cev,fr=dus?Math.min(.45,frh):frh,va=a.yol[i],vb=a.yol[i+1];pv=va+(vb-va)*fr;zy=Math.sin(fr*Math.PI)*Math.min(40,Math.max(10,Math.abs(X(vb)-X(va))*.5));if(dus&&frh>.45)zy=zy*(1-(frh-.45)/.25)-(frh>.7?(frh-.7)*60:0);yon=vb>=va?1:-1;S.yon=yon;
      if(u>=a.yol.length-1){const v=a.yol[a.yol.length-1];S.an=null;S.pos=v;
        if(this.son(f,S)===f.cev){S.acik=true;S.okT=S.t;A.done()}
        else{S.yan={t:S.t};if(f.tur==="tahmin")S.pos=f.bas;const d=this.son(f,S)-f.cev;soyle(S,f.tur==="tahmin"?"Bir adımda sayı kaç değişiyor? Yaylara sırayla bak.":f.tur==="boy"?(d<0?"Bayrağa varamadı. Adımı uzat.":"Bayrağı geçti. Adımı kısalt."):f.halka?(d<0?"Halka daha ileride kaldı. Yolu yeniden kur.":"Yunus halkayı geçti. Yolu yeniden kur."):"Yunus bayrağa varamadı. Yolu yeniden kur.");A.fail()}}}
    else if(S.yan&&f.tur==="tahmin"&&S.t-S.yan.t>38){if(S.pos!==f.bas)S.pos=f.bas;if(!kil&&S.t-S.yan.t>150)S.yan=null}
    else if(S.yan&&!kil&&S.t-S.yan.t>150){S.yan=null;S.pos=f.bas}
    if(ok&&f.tur==="tahmin"){const u=clamp((S.t-S.okT)/90,0,1);pv=f.cev+((f.yon<0?f.lo+2:f.hi-2)-f.cev)*u;zy=Math.abs(Math.sin(u*9))*6}
    else if(ok)zy=Math.abs(Math.sin((S.t-S.okT)/7))*10*Math.max(0,1-(S.t-S.okT)/120);
    const bat=S.yan&&f.tur==="tahmin"&&S.t-S.yan.t<=30?Math.max(0,18-(S.t-S.yan.t)*.6):0;if(f.tur==="tahmin"&&!S.an&&!ok&&!S.yan)zy=Math.abs(Math.sin(S.t/22))*3;
    if(f.kar==="hr_crab")sprG(x,"hr_crab",X(pv),LY-2-zy+bat,34,{rot:S.yan?Math.sin(S.t/3)*.15:0});
    else spr(x,"hr_dolphin",X(pv),LY-40-zy+Math.sin(S.t/16)*1.5,44,{flip:(S.yon||yon)>0?1:0,rot:S.yan?Math.sin(S.t/4)*.1:0});
    if(f.tur!=="tahmin"&&(S.acik||ok||!f.basGizli))hap(x,String(Math.round(pv)),X(pv),LY-78-zy,13,"#1f5fa8","#fff");
    // adım kutuları
    if(!ok)this.kut(f).forEach(b=>{x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,11);x.fill();x.fillStyle="#fff7e0";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,11);x.fill();x.strokeStyle="#7c5cff";x.lineWidth=2;x.stroke();
      const t=f.tur==="boy"?(b.d>0?"adım uzasın":"adım kısalsın"):(b.d>0?Math.abs(b.d)+" ileri ▶":"◀ "+Math.abs(b.d)+" geri");yaz(x,t,b.x+b.w/2,b.y+b.h/2+1,b.w<90?12:14,"#5b3fd6","900")});
    if(f.tur==="boy"&&!ok)hap(x,f.kac+" eşit adım",W/2,LY+44,12);
    if(f.tur==="zipla"&&!ok&&S.plan.length)hap(x,S.plan.length+" adım",W/2,34,12);
    const soz=ok?f.okSoz:(S.msg&&S.t-S.msg.t<(kil?99999:190))?S.msg.m:f.soz;
    serit(x,W,H,{h:54,soz,mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
const ylTur=(o)=>Object.assign({a:"ok",isaret:[],celebMs:2800,yon:1},o);
const bayraklar=(lo,hi,ad,bitis)=>{const L=[];for(let v=Math.ceil(lo/ad)*ad;v<=hi;v+=ad)L.push({v,bayrak:1,lab:v,bitis:bitis===v});return L};
// ---- Dalga Örüntüsü (2. sınıf): ikişer → beşer → onar → geriye; her tur bir öncekinin vardığı sayıdan sürer
function ddGun(r){const a0=ri(r,1,4)*2,S=[];const tur=(bas,ad,n,q,t,ip)=>{const dizi=[];for(let i=0;i<n;i++)dizi.push(bas+i*ad);const son=dizi[n-1],cev=son+ad,mn=Math.min(dizi[0],cev),mx=Math.max(dizi[0],cev),pay=Math.abs(ad)+2;
    const lo=Math.max(0,mn-(ad<0?pay+6:2)),hi=mx+(ad>0?pay+6:2);
    return ylTur({tur:"tahmin",kar:"hr_crab",t,q,hint:ip,dizi,bas:son,cev,lo,hi,dug:Math.abs(ad)>=10?[-1,1,5*Math.sign(ad)]:[-1,1],yon:Math.sign(ad),isaret:dizi.map(v=>({v,lab:v})),soz:"Taşı yengecin konacağı sayıya götür.",okSoz:"Yengeç mercandaki yuvasına ulaştı!",ansTxt:dizi.concat(cev).join(", ")})};
  const v1=a0+4*2,v2=v1+3*5,v3=v2+3*10;
  return[tur(a0,2,4,"Yengeç eşit adımlarla zıplıyor. Şimdi hangi sayıya zıplar? Taşı o sayıya koy.","İkişer","İki komşu sayının farkı adımı verir."),
    tur(v1,5,3,"Yengecin adımı büyüdü. Bir sonraki zıplayışta nereye konar? Taşı oraya koy.","Beşer","Yaylar eşit. Bir yayın kaç sayı ilerlediğini say."),
    tur(v2,10,3,"Şimdi adımlar daha da uzun. Taşı yengecin konacağı sayıya götür.","Onar","Onluk artıyor, birlik aynı kalıyor."),
    tur(v3,-5,3,"Yengeç geri dönüyor, sayılar azalıyor. Şimdi hangi sayıya zıplar? Taşı o sayıya koy.","Beşer geri","Sayılar küçülüyor. Bir adımın kaç azalttığına bak."),
    tur(ri(r,6,9)*10+ri(r,1,9),-10,3,"Yengeç onar onar geri zıplıyor. Taşı konacağı sayıya götür.","Onar geri","Onluk azalıyor, birlik aynı kalıyor.")].map((f,i)=>Object.assign(f,{soz:["Taşı yengecin konacağı sayıya götür.","Taş hangi sayıya gidecek?","Taşı yerine götür.","Taş hangi sayıya gidecek?","Taşı yerine götür."][i],okSoz:["Tam oraya kondu!","Yuvaya yaklaştı!","Az kaldı!"][i]||f.okSoz}))}
// ---- Yunusla Yarış (2. sınıf): her onluk bir bayrak; toplamada ileri, çıkarmada geri; yeni soru yunusun durduğu sayıdan
function y2Gun(r){const b1=ri(r,2,8),s=ri(r,1,2)*10+b1,a=ri(r,3,4),p1=s+a*10,b=ri(r,1,2),p2=p1-b*10,T=(Math.floor(p2/10)+1)*10;
  const F=bayraklar(0,100,10,100),ort={kar:"hr_dolphin",lo:0,hi:100,isaret:F,rakip0:0};
  return[ylTur(Object.assign({},ort,{tur:"zipla",t:"Onluk ekleme",bas:s,cev:p1,dug:[-10,10],halka:1,rakip:30,q:`Yunus ${s} sayısında. Kaplumbağayla yarışıyor. Yunusu ${a*10} ileri yüzdür.`,hint:"Her onluk bir bayrak. Kaç bayrak ileri gidecek?",soz:"Her kutu bir bayrak boyu yüzdürür.",okSoz:`${s} + ${a*10} = ${p1}`,ansTxt:`${s} + ${a*10} = ${p1}`})),
    ylTur(Object.assign({},ort,{tur:"zipla",t:"Onluk çıkarma",bas:p1,cev:p2,dug:[-10,10],halka:1,rakip0:30,rakip:50,q:`Akıntı yunusu geri itiyor. Yunusu ${b*10} geri yüzdür.`,hint:"Çıkarmada yunus geri gider. Kaç bayrak geri?",soz:"Geri gitmek için soldaki kutuya dokun.",okSoz:`${p1} − ${b*10} = ${p2}`,ansTxt:`${p1} − ${b*10} = ${p2}`})),
    ylTur(Object.assign({},ort,{tur:"zipla",t:"Onluğa tamamlama",bas:p2,cev:T,lo:T-10,hi:T+5,isaret:bayraklar(T-10,T,10),dug:[-1,1],rakip:null,q:`Yunus ${p2} sayısında. Birer birer yüzdür, sıradaki bayrağa varsın.`,hint:"Bayrağa kaç birlik kaldı, çizgileri say.",soz:"Her kutu bir birlik yüzdürür.",okSoz:`${p2} + ${T-p2} = ${T}`,ansTxt:`${p2} + ${T-p2} = ${T}`})),
    ylTur(Object.assign({},ort,{tur:"zipla",t:"Onluk ekleme",bas:T,cev:100,dug:[-10,10],rakip0:50,rakip:90,q:`Yunus ${T} sayısında. Onar onar yüzdür, bitiş bayrağına ilk o varsın.`,hint:"Bitiş 100'de. Kaç bayrak kaldı, say.",soz:"Bitişe kaç bayrak var?",okSoz:`${T} + ${100-T} = 100. Yunus bitişte!`,ansTxt:`${T} + ${100-T} = 100`})),
    ylTur(Object.assign({},ort,{tur:"zipla",t:"Onluk çıkarma",bas:90+b1,cev:90+b1-40,dug:[-10,10],halka:1,rakip0:60,rakip:80,q:`Yunus ${90+b1} sayısında. Dönüş yarışı başladı, yunusu 40 geri yüzdür.`,hint:"Her onluk bir bayrak. 40 kaç bayrak eder?",soz:"Geri gitmek için soldaki kutuya dokun.",okSoz:`${90+b1} − 40 = ${50+b1}`,ansTxt:`${90+b1} − 40 = ${50+b1}`}))]}
// ---- Yunus Zıplaması (2. sınıf, 25 Ocak): onluk ve birlik adımlarla iki basamaklı toplama ve çıkarma
function yzGun(r){for(let k=0;k<300;k++){const s=ri(r,2,3)*10+ri(r,1,4),n1=10+ri(r,1,4),p1=s+n1,n2=10+ri(r,5,9),p2=p1+n2,n3=10+ri(r,1,3),p3=p2-n3,n4=10+ri(r,4,9);
    if(p1%10+n2%10<10||p2%10<n3%10||p3%10>=n4%10||p2>88||p1%10+0>9||s%10+n1%10>9)continue;const p4=p3-n4,n5=20+ri(r,3,6),p5=p4+n5;
    const T=(bas,cev,q,t,ip)=>{const lo=Math.floor((Math.min(bas,cev)-3)/10)*10,hi=Math.ceil((Math.max(bas,cev)+3)/10)*10;return ylTur({tur:"zipla",kar:"hr_dolphin",t,q,hint:ip,bas,cev,lo,hi,dug:cev>bas?[-1,1,10]:[-10,-1,1],halka:1,isaret:bayraklar(lo,hi,10),soz:"Onluk ve birlik kutularıyla yolu kur.",okSoz:`${bas} ${cev>bas?"+":"−"} ${Math.abs(cev-bas)} = ${cev}`,ansTxt:`${bas} ${cev>bas?"+":"−"} ${Math.abs(cev-bas)} = ${cev}`})};
    return[T(s,p1,`Yunus ${s} sayısında. ${n1} ileri zıplat, halkadan geçsin.`,"Zihinden toplama",`${n1} sayısında kaç onluk, kaç birlik var?`),
      T(p1,p2,`Yunus durduğu yerden ${n2} ileri gidecek. Yolunu kur.`,"Onluğu geçen toplama","Önce onluk, sonra birlik adımları at."),
      T(p2,p3,`Şimdi geri dönüyor. Yunusu ${n3} geri zıplat.`,"Zihinden çıkarma","Geri giderken de önce onluk, sonra birlik."),
      T(p3,p4,`Yunus ${p3} sayısında. ${n4} geri gitsin, halkayı bulsun.`,"Onluğu geçen çıkarma","Birlikler yetmezse onluğun gerisine geçersin."),
      T(p4,p5,`Son zıplayış: yunusu ${n5} ileri götür.`,"Zihinden toplama","Önce onluk, sonra birlik adımları at.")]}
  throw new Error("yz üretilemedi")}
// ---- Yunus Çarpım Yarışı (3. sınıf): adım boyu ve adım sayısı görülür
function y3Gun(r){const Z=sec(r,[[[3,4],[4,3],[6,4],[8,3]],[[4,3],[6,3],[5,3],[9,4]],[[2,6],[3,4],[8,4],[7,4]],[[3,6],[9,2],[6,3],[9,3]],[[4,4],[8,2],[8,3],[7,3]]]);
  const F=bayraklar(0,90,10,90);let p=0;const out=[];const rk=[20,40,60,80];
  Z.forEach((q,i)=>{const b=q[0],k=q[1],bas=p,cev=p+b*k,hedef=i===2;p=cev;
    const soru=i===0?`Yunus her adımda ${b} sayı ilerliyor. Kaplumbağayla yarışıyor: ${k} adım yüzdür.`:i===1?`Yunus ${bas} sayısında. Adım boyu ${b} oldu. ${k} adım daha yüzdür.`:i===2?`Bayrak ${cev} sayısında. Yunus ${ek(b,"er")} ilerliyor. Durduğu yerden bayrağa götür.`:`Adımlar uzadı: her adım ${b} sayı. Yunusu ${k} adım daha yüzdür.`;
    const ans=i===0?`${k} × ${b} = ${cev}`:`${bas} + ${k} × ${b} = ${cev}`;
    out.push(ylTur({tur:"zipla",kar:"hr_dolphin",t:hedef?"Bölmeye geçiş":"Çarpım tablosu",q:soru,hint:hedef?`Bayrağa kaç sayı kaldı? İçinde kaç tane ${b} var?`:"Adımları ritmik say.",bas,cev,lo:0,hi:90,dug:[-b,b],halka:hedef?0:1,rakip0:i?rk[i-1]:0,rakip:rk[i],isaret:hedef?F.concat([{v:cev,lab:cev,hedef:1}]):F,soz:`Her kutu ${b} sayı ilerletir.`,okSoz:ans,ansTxt:ans}))});
  const b5=ri(r,6,9),k5=ri(r,3,5);out.push(ylTur({tur:"zipla",kar:"hr_dolphin",t:"Bölmeye geçiş",q:`Yeni yarış: bayrak ${b5*k5} sayısında. Yunus ${ek(b5,"er")} ilerliyor, bayrağa ulaştır.`,hint:`${b5} kaç kez toplanınca ${b5*k5} eder?`,bas:0,cev:b5*k5,lo:0,hi:90,dug:[-b5,b5],rakip0:0,rakip:30,isaret:F.concat([{v:b5*k5,lab:b5*k5,hedef:1}]),soz:`Her kutu ${b5} sayı ilerletir.`,okSoz:`${b5*k5} ÷ ${b5} = ${k5}`,ansTxt:`${b5*k5} ÷ ${b5} = ${k5}`}));
  return out}
// ---- Yunus Bölme Yarışı (4. sınıf): geriye eşit adımlar (ölçme bölmesi) ve eşit adım boyu (paylaştırma); turlar zincir
function y4Gun(r){const Mq=sec(r,[[24,4],[24,6],[36,4],[36,6],[48,6]]),M=Mq[0],d2=Mq[1],d1=ri(r,7,9),k1=ri(r,2,Math.min(4,Math.floor((90-M)/d1))),P1=M+d1*k1,n3=ri(r,2,3),L3=ri(r,4,6)*10,T3=n3*L3,n4=ri(r,3,4),L4=ri(r,6,8)*10,T4=T3+n4*L4,d5=ri(r,6,9),q5=ri(r,7,9);
  const F=bayraklar(0,90,10);
  const G=(bas,cev,d,qs,ip,ans,rk0,rk1)=>ylTur({tur:"zipla",kar:"hr_dolphin",yon:-1,t:"Bölme tablosu",q:qs,hint:ip,bas,cev,lo:0,hi:90,dug:[-d,d],isaret:F.concat([{v:cev,lab:cev,hedef:1}]),rakip0:rk0,rakip:rk1,soz:`Her kutu ${d} sayı geri götürür. Kaç adım gerek?`,okSoz:ans,ansTxt:ans});
  const P=(bas,n,L,qs,ip,hi)=>ylTur({tur:"boy",kar:"hr_dolphin",t:"Onlukları bölme",q:qs,hint:ip,bas,cev:bas+n*L,kac:n,boy0:10,boyMin:10,lo:0,hi,dug:[-10,10],isaret:[{v:0,lab:0},{v:bas,lab:bas},{v:bas+n*L,bayrak:1,lab:bas+n*L,hedef:1}].filter((q,i)=>i!==1||bas>0),soz:"Adım boyunu ayarla, son adım bayrağa konsun.",okSoz:`${n*L} ÷ ${n} = ${L}`,ansTxt:`${n*L} ÷ ${n} = ${L}`});
  const hi=Math.ceil((T4+40)/50)*50;
  return[G(P1,M,d1,`Yunus ${P1} sayısında, ilk bayrak ${M} sayısında. ${ek(d1,"er")} geri yüzdür, kaplumbağadan önce varsın.`,`Bayrağa kaç sayı var? İçinde kaç tane ${d1} var?`,`${P1-M} ÷ ${d1} = ${k1}`,90,60),
    G(M,0,d2,`Yunus ${M} sayısında, bitiş sıfırda. ${ek(d2,"er")} geri git, tam sıfıra var.`,`${d2} ile hangi sayı çarpılınca ${M} eder?`,`${M} ÷ ${d2} = ${M/d2}`,60,10),
    P(0,n3,L3,`Dönüş yolu: bayrak ${T3} sayısında. Yunus sıfırdan ${n3} eşit adımda varacak. Adım boyunu ayarla.`,"Önce sıfırı ayır, böl, sonra sıfırı geri koy.",hi),
    P(T3,n4,L4,`Yunus ${T3} sayısında, yeni bayrak ${T4} sayısında. ${n4} eşit adım atacak. Adım boyunu bul.`,"Önce aradaki uzaklığı bul, sonra adım sayısına böl.",hi),
    ylTur({tur:"zipla",kar:"hr_dolphin",yon:-1,t:"Bölme tablosu",q:`Yeni yarış: yunus ${d5*q5} sayısında. ${ek(d5,"er")} geri yüzdür, sıfıra ulaştır.`,hint:`${d5} ile hangi sayı çarpılınca ${d5*q5} eder?`,bas:d5*q5,cev:0,lo:0,hi:90,dug:[-d5,d5],isaret:F.concat([{v:0,lab:0,hedef:1}]),rakip0:90,rakip:20,soz:`Her kutu ${d5} sayı geri götürür.`,okSoz:`${d5*q5} ÷ ${d5} = ${q5}`,ansTxt:`${d5*q5} ÷ ${d5} = ${q5}`})]}
const ylSpec=F=>Object.assign({},YL,{bg:denizBg});
OYUN.ddalga={sinif:2,uret:ddGun,spec:ylSpec};OYUN.dyunus2={sinif:2,uret:y2Gun,spec:ylSpec};OYUN.yunus={sinif:2,uret:yzGun,spec:ylSpec};OYUN.dyunus3={sinif:3,uret:y3Gun,spec:ylSpec};OYUN.dyunus4={sinif:4,uret:y4Gun,spec:ylSpec};
try{G.ddalga.task="Yengecin adımını bul, taşı konacağı sayıya koy";G.dyunus2.task="Her onluk bir bayrak: yunusu ileri geri yüzdür";G.dyunus3.task="Adım boyu ve adım sayısıyla çarp";G.dyunus4.task="Eşit adımlarla böl, yunusu bitişe götür";G.yunus.task="Onluk ve birlik adımlarla zihinden hesapla"}catch(e){zbErr("yl görev",e)}

// =====================================================================================
// 4) BATIK GEMİ HARİTASI (bhar1–4) — Barış abinin koordinat notu: yapı aynı (kartlar, harfli-sayılı harita, gizli kelime)
//    Doğru karede sandık açılır, içinden harf çıkar ve hemen gizli kelimedeki yerine gider. Yanlış kare boş çıkar.
//    Harita boş değil: ada, kaya, mercan, yelkenli (soluk; harf-sayı okumayı zorlaştırmaz).
// =====================================================================================
const BH_IK=["e_1f41f","e_1f980","e_1f422","e_1f420","e_1f421"],BH_HARF="ABCDEFGH";
const BH_KEL={3:["KUM","SAL","ADA","KOY","BOT","SİS","DİP"],4:["İNCİ","GEMİ","ÇIPA","KAYA","KIYI","OLTA"],5:["DALGA","YOSUN","LİMAN","FENER","DENİZ","MİDYE","BALIK"],6:["HAZİNE","PUSULA","KAPTAN","MERCAN","YENGEÇ","SANDAL"]};
const BH_SUS=["hr_palm_tree","hr_sailboat","e_1f6df","e_1f6e5","hr_palm_tree","hr_sailboat"];
const BH_PLAN={1:[[3,3,3],[3,3,3],[3,4,3],[3,4,4],[3,4,4]],2:[[4,4,3],[4,4,3],[4,4,4],[4,5,4],[4,5,5]],3:[[4,5,4],[4,5,4],[5,5,5],[5,5,5],[5,6,6]],4:[[5,5,4],[5,6,5],[5,6,5],[5,6,6],[5,6,6]]};
const BH_SORU={1:["Kartlardaki resmi ve sayıyı haritada bul. O kareye dokun, sandığı aç.","Her kart bir sandığın yerini söylüyor. Sandıkları aç, kelimeyi tamamla.","Önce resmin sütununu, sonra sayının satırını bul. Sandıklara dokun."],
  2:["Kartlardaki kareleri haritada bul. Sandıkları aç, gizli kelimeyi tamamla.","Her kart bir sandığın yerini söylüyor. Hepsini aç, kelimeyi oku.","Önce harfin sütununu, sonra sayının satırını bul. Sandıklara dokun."]};
BH_SORU[3]=BH_SORU[2];BH_SORU[4]=BH_SORU[2];
function bhGun(g){return function(r){const kul=new Set(),out=[],sira=[0,1,2,1,0];BH_PLAN[g].forEach((p,i)=>{const R=p[0],C=p[1],k=p[2];let w;for(let d=0;d<40;d++){w=sec(r,BH_KEL[k]);if(!kul.has(w))break}kul.add(w);
    const cells=karis(r,[...Array(R*C).keys()]).slice(0,k);const sus={};karis(r,[...Array(R*C).keys()].filter(c=>!cells.includes(c))).slice(0,Math.max(2,Math.round(R*C*.22))).forEach((c,j)=>{sus[c]=BH_SUS[j%BH_SUS.length]});
    out.push({R,C,ikon:g===1?1:0,hedef:cells,kel:w,sus,a:"harita-"+cells.join("."),t:k+" kare",q:BH_SORU[g][sira[i]],hint:g===1?"Resmin sütununda yukarı çık, sayının satırında dur.":"Harf sütunu, sayı satırı söyler. 1. satır en altta.",ansTxt:"Gizli kelime: "+w,celebMs:2600})});return out}}
function sandikCiz(x,cx,by,w,acik,t){const h=w*.5,L=cx-w/2,top=by-h;x.save();
  if(acik){const gl=x.createRadialGradient(cx,top,2,cx,top,w*.8);gl.addColorStop(0,"rgba(255,236,140,"+(.6+.25*Math.sin(t/10))+")");gl.addColorStop(1,"rgba(255,236,140,0)");x.fillStyle=gl;x.beginPath();x.arc(cx,top,w*.8,0,PI2);x.fill();
    x.fillStyle="#5a2c0c";x.beginPath();x.moveTo(L+2,top+2);x.lineTo(L-1,top-h*.55);x.quadraticCurveTo(cx,top-h*.95,L+w+1,top-h*.55);x.lineTo(L+w-2,top+2);x.closePath();x.fill();x.strokeStyle="#f2b705";x.lineWidth=w*.07;x.stroke();
    x.fillStyle="#ffd24a";for(let k=0;k<4;k++){x.beginPath();x.arc(L+w*(.2+k*.2),top+1,w*.09,0,PI2);x.fill()}}
  const g=x.createLinearGradient(0,top,0,by);g.addColorStop(0,"#b5651d");g.addColorStop(1,"#6b3510");x.fillStyle=g;x.beginPath();x.roundRect(L,top,w,h,w*.06);x.fill();
  if(!acik){x.fillStyle="#94501a";x.beginPath();x.moveTo(L,top+1);x.bezierCurveTo(L,top-h*.75,L+w,top-h*.75,L+w,top+1);x.closePath();x.fill();x.strokeStyle="#f2b705";x.lineWidth=w*.07;x.beginPath();x.moveTo(L,top+1);x.bezierCurveTo(L,top-h*.75,L+w,top-h*.75,L+w,top+1);x.stroke();x.fillStyle="#f2b705";x.fillRect(L+w*.2,top-h*.5,w*.09,h*.5);x.fillRect(L+w*.71,top-h*.5,w*.09,h*.5)}
  x.fillStyle="#f2b705";x.fillRect(L,top,w,h*.16);x.fillRect(L+w*.2,top,w*.09,h);x.fillRect(L+w*.71,top,w*.09,h);x.fillStyle="#f2b705";[[L,by,1,-1],[L+w,by,-1,-1]].forEach(k=>{x.beginPath();x.moveTo(k[0],k[1]);x.lineTo(k[0]+k[2]*w*.17,k[1]);x.lineTo(k[0],k[1]+k[3]*h*.34);x.closePath();x.fill()});x.fillStyle="#ffe27a";x.strokeStyle="#8a5a00";x.lineWidth=1;x.beginPath();x.roundRect(cx-w*.1,top+h*.06,w*.2,h*.44,3);x.fill();x.stroke();x.fillStyle="#5a2c0c";x.beginPath();x.arc(cx,top+h*.24,w*.04,0,PI2);x.fill();x.fillRect(cx-w*.015,top+h*.24,w*.03,h*.16);x.restore()}
const BH={W:380,
  geo(f,A){const cs=Math.min(60,Math.floor((A.W-70)/f.C),Math.floor(246/f.R)),w=f.C*cs,h=f.R*cs;return{x:(A.W-w)/2+14,y:66,cs,w,h}},
  gerek(f){const G=this.geo(f,{W:380});return G.y+G.h+34+48+54},
  kutu(f,A,c){const G=this.geo(f,A);return{x:G.x+(c%f.C)*G.cs,y:G.y+Math.floor(c/f.C)*G.cs,w:G.cs,h:G.cs}},
  harfYer(f,A,k){const G=this.geo(f,A),L=f.hedef.length,bw=30,x0=A.W/2-(L*(bw+6)-6)/2+44;return{x:x0+k*(bw+6),y:G.y+G.h+40,w:bw,h:34}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.ac={};S.bos={};S.okT=null;S.harf=[...f.kel];
    A.btn("Tamam",()=>{if(S.locked)return;if(Object.keys(S.ac).length<f.hedef.length){soyle(S,"Daha açılmamış sandık var. Kartlara bak.");return}S.okT=S.t;A.done()},"")},
  down(p,S,A){const f=S.f;if(S.locked)return;for(let c=0;c<f.R*f.C;c++){if(!hit(p,this.kutu(f,A,c)))continue;const k=f.hedef.indexOf(c);
      if(k>=0){if(S.ac[k]==null){S.ac[k]=S.t;ses("goal");soyle(S,"Sandık açıldı, harf yerine gitti!")}return}
      if(S.bos[c]==null){S.bos[c]=S.t;soyle(S,f.ikon?"Burada sandık yok. Önce resim, sonra sayı.":"Burada sandık yok. Önce harf, sonra sayı.");A.fail()}return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,G=this.geo(f,A),kil=kilitli(),n=f.hedef.length,ok=S.locked&&S.okT!=null;
    // kartlar
    const cw=f.ikon?58:Math.min(50,(W-20)/n-6),gap=6,lx=(W-n*cw-(n-1)*gap)/2;
    f.hedef.forEach((c,i)=>{const bx=lx+i*(cw+gap),by=8,acik=S.ac[i]!=null;x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(bx+1,by+4,cw,40,8);x.fill();x.fillStyle=acik?"#d9f7e2":"#fff8e6";x.beginPath();x.roundRect(bx,by,cw,40,8);x.fill();x.strokeStyle=acik?"#3dbb8a":"#a0763c";x.lineWidth=acik?2.5:1.5;x.stroke();
      const col=c%f.C,row=f.R-Math.floor(c/f.C);if(f.ikon){spr(x,BH_IK[col],bx+18,by+20,26);yaz(x,row,bx+43,by+21,20,"#3b2a14","900")}else yaz(x,BH_HARF[col]+row,bx+cw/2,by+21,19,"#3b2a14","900")});
    // harita kâğıdı
    x.save();x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(G.x-34,G.y-6,G.w+46,G.h+38,10);x.fill();const pg=x.createLinearGradient(0,G.y,0,G.y+G.h);pg.addColorStop(0,"#fbefcf");pg.addColorStop(1,"#efd8a2");x.fillStyle=pg;x.beginPath();x.roundRect(G.x-36,G.y-10,G.w+46,G.h+38,10);x.fill();x.strokeStyle="rgba(120,70,20,.55)";x.lineWidth=1.5;x.stroke();x.restore();
    for(let c=0;c<f.R*f.C;c++){const b=this.kutu(f,A,c),rr=Math.floor(c/f.C),cc=c%f.C;x.fillStyle=(rr+cc)%2?"#bfe6f5":"#a8dbf0";x.fillRect(b.x,b.y,b.w,b.h);
      x.strokeStyle="rgba(255,255,255,.4)";x.lineWidth=1;x.beginPath();x.moveTo(b.x+5,b.y+b.h*.78);x.quadraticCurveTo(b.x+b.w*.3,b.y+b.h*.68,b.x+b.w*.5,b.y+b.h*.78);x.quadraticCurveTo(b.x+b.w*.7,b.y+b.h*.88,b.x+b.w-5,b.y+b.h*.78);x.stroke();
      x.strokeStyle="rgba(100,60,20,.6)";x.lineWidth=1.2;x.strokeRect(b.x+.5,b.y+.5,b.w-1,b.h-1);
      const k=f.hedef.indexOf(c);
      if(k>=0&&S.ac[k]!=null){const u=clamp((S.t-S.ac[k])/40,0,1);x.fillStyle="rgba(255,235,150,.75)";x.beginPath();x.roundRect(b.x+3,b.y+3,b.w-6,b.h-6,6);x.fill();sandikCiz(x,b.x+b.w/2,b.y+b.h*.86,b.w*.66,u>.25,S.t)}
      else{if(f.sus[c]){const sk=f.sus[c],mx=b.x+b.w/2,gy=b.y+b.h*.74;if(sk==="hr_palm_tree"){x.fillStyle="#f1dca8";x.beginPath();x.ellipse(mx,gy,b.w*.34,b.h*.12,0,0,PI2);x.fill();x.strokeStyle="#d9b97a";x.lineWidth=1;x.stroke()}else{x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.moveTo(mx-b.w*.3,gy);x.quadraticCurveTo(mx-b.w*.15,gy-4,mx,gy);x.quadraticCurveTo(mx+b.w*.15,gy+4,mx+b.w*.3,gy);x.stroke()}sprG(x,sk,mx,gy+(sk==="hr_palm_tree"?-1:3),b.w*.5)}
        if(S.bos[c]!=null){const u=(S.t-S.bos[c])/60;x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=1.5;[.14,.24].forEach(q=>{x.beginPath();x.ellipse(b.x+b.w/2,b.y+b.h*.55,b.w*q*1.3,b.h*q*.7,0,0,PI2);x.stroke()});if(u<1){x.strokeStyle="rgba(255,255,255,"+(1-u)+")";x.lineWidth=1.5;for(let q=0;q<3;q++){x.beginPath();x.arc(b.x+b.w/2+(q-1)*8,b.y+b.h*.5-u*22-q*4,3+q,0,PI2);x.stroke()}}}}}
    x.strokeStyle="#6b4423";x.lineWidth=2.5;x.strokeRect(G.x,G.y,G.w,G.h);
    for(let rr=0;rr<f.R;rr++)yaz(x,f.R-rr,G.x-18,G.y+rr*G.cs+G.cs/2+1,Math.min(22,G.cs*.5),"#5a3c14","900");
    for(let c=0;c<f.C;c++){const cx=G.x+c*G.cs+G.cs/2,cy=G.y+G.h+15;if(f.ikon)spr(x,BH_IK[c],cx,cy,Math.min(28,G.cs*.6));else yaz(x,BH_HARF[c],cx,cy,Math.min(22,G.cs*.5),"#5a3c14","900")}
    // gizli kelime: açılan harf hemen yerine gider
    const y0=this.harfYer(f,A,0);yaz(x,"Gizli kelime:",y0.x-58,y0.y+18,13,"#fff");
    for(let k=0;k<n;k++){const b=this.harfYer(f,A,k),acik=S.ac[k]!=null,u=acik?clamp((S.t-S.ac[k]-14)/34,0,1):0;x.fillStyle=u>=1?"#fff3bf":"rgba(255,248,230,.92)";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,7);x.fill();x.strokeStyle=u>=1?"#e0a100":"#a0763c";x.lineWidth=u>=1?2.5:1.5;x.stroke();
      if(u>=1)yaz(x,S.harf[k],b.x+b.w/2,b.y+b.h/2+1+(ok?-Math.abs(Math.sin((S.t-S.okT)/7-k*.6))*4:0),20,"#7a4a00","900");else if(!acik)yaz(x,"?",b.x+b.w/2,b.y+b.h/2+1,16,"#c9a77a","900")}
    for(let k=0;k<n;k++){if(S.ac[k]==null)continue;const u=clamp((S.t-S.ac[k]-14)/34,0,1);if(u<=0||u>=1){if(u<=0){const c=this.kutu(f,A,f.hedef[k]);x.fillStyle="#fff3bf";x.beginPath();x.arc(c.x+c.w/2,c.y+c.h/2-10,12,0,PI2);x.fill();yaz(x,S.harf[k],c.x+c.w/2,c.y+c.h/2-9,16,"#7a4a00","900")}continue}
      const c=this.kutu(f,A,f.hedef[k]),b=this.harfYer(f,A,k),e=1-Math.pow(1-u,3),px=c.x+c.w/2+(b.x+b.w/2-c.x-c.w/2)*e,py=c.y+c.h/2-10+(b.y+b.h/2-c.y-c.h/2+10)*e-Math.sin(u*Math.PI)*26;x.fillStyle="#fff3bf";x.beginPath();x.arc(px,py,13,0,PI2);x.fill();x.strokeStyle="#e0a100";x.lineWidth=2;x.stroke();yaz(x,S.harf[k],px,py+1,17,"#7a4a00","900")}
    const hepsi=Object.keys(S.ac).length>=n;
    const soz=ok?"Gizli kelime: "+f.kel+"!":(S.msg&&S.t-S.msg.t<(kil?99999:170))?S.msg.m:hepsi?"Kelime tamam. Tamam'a bas.":f.ikon?"Önce resim, sonra sayı.":"Önce harf, sonra sayı.";
    serit(x,W,H,{h:54,soz,mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
[1,2,3,4].forEach(g=>{OYUN["bhar"+g]={sinif:g,uret:bhGun(g),spec:F=>Object.assign({},BH,{H:Math.max.apply(null,[300].concat(F.filter(f=>f&&f.hedef).map(f=>BH.gerek(f)))),bg:denizBg})}});

// =====================================================================================
// 5) KAPTANIN ŞİFRESİ (ksif1–4): alt alta işlem listesi ve harf tablosu yerine şifre kilidi.
//    Kilidin her sayısının bir balık sürüsü var; miktar gözle görülür (işlem yazısı yok, en sonda özet).
//    Çocuk sayıya dokunur, sürüsüne bakar, okla sayıyı ayarlar. Tamam'da doğru sayılar oturur, yanlış sayı sallanır, kilit açılmaz.
// =====================================================================================
const KS={W:380,H:346,
  cark(f,i){const n=f.ip.length,w=n>3?86:104,g=6,x0=(380-n*w-(n-1)*g)/2;return{x:x0+i*(w+g),y:228,w,h:50}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.v=f.ip.map(q=>q.hazir?q.c:0);S.sel=f.ip[0].hazir?1:0;S.dog=f.ip.map(q=>q.hazir?1:0);S.yan=f.ip.map(()=>-999);S.okT=null;
    A.btn("Tamam",()=>{if(S.locked)return;let ilk=-1;f.ip.forEach((q,i)=>{if(S.v[i]===q.c)S.dog[i]=1;else{S.dog[i]=0;S.yan[i]=S.t;if(ilk<0)ilk=i}});
      if(ilk<0){S.okT=S.t;A.done();return}S.sel=ilk;soyle(S,"Kilit açılmadı. Sallanan sayının sürüsünü yeniden say.");A.fail()},"")},
  down(p,S,A){const f=S.f;if(S.locked)return;for(let i=0;i<f.ip.length;i++){const b=this.cark(f,i);if(!hit(p,b))continue;const u=(p.x-b.x)/b.w;
      if(S.sel!==i){S.sel=i;ses("pop");if(u>.3&&u<.7)return}if(f.ip[i].hazir){soyle(S,"Bu sayı önceki kilitten geldi, değişmez.");return}
      if(u<=.34){if(S.v[i]>0){S.v[i]--;S.dog[i]=0;ses("pop")}else soyle(S,"En küçük sayı 0.")}else if(u>=.66){if(S.v[i]<9){S.v[i]++;S.dog[i]=0;ses("pop")}else soyle(S,"En büyük sayı 9.")}return}},
  suru(x,q,t,W){ // sürü: miktar gözle görülür
    let X0=24;const Y0=52,PH=160;let PW=W-48;if(q.tip==="pay"){PW-=60;for(let k=0;k<q.sepet;k++){const sh=Math.min(34,PH/q.sepet-2);spr(x,"hr_basket",W-50,Y0+PH/2+(k-(q.sepet-1)/2)*(sh+2),sh)}}const n=q.n,nokta=q.nokta,cols=q.cols,rows=Math.ceil(n/cols),pit=nokta?Math.min(22,Math.floor(PW/cols),Math.floor(PH/rows)):Math.min(n<=10?46:34,Math.floor(PW/(cols+(q.bosluk?1:0))),Math.floor(PH/rows)),gw=cols*pit+(q.bosluk?pit*.6:0),gh=rows*pit,ox=X0+(PW-gw)/2+pit/2,oy=Y0+(PH-gh)/2+pit/2;
    for(let i=0;i<n;i++){const c=i%cols,r_=Math.floor(i/cols),giden=i>=n-q.giden,ikinci=!giden&&i>=n-q.giden-q.ikinci;let cx=ox+c*pit+(q.bosluk&&c>=q.bosluk?pit*.6:0),cy=oy+r_*pit;
      const yz=azHareket()?0:Math.sin(t*.05+i*1.3)*1.6;
      if(nokta){x.save();x.globalAlpha=giden?.22:1;x.fillStyle=giden?"#fff":"#ffd24a";x.beginPath();x.arc(cx,cy+yz*.4,pit*.36,0,PI2);x.fill();x.restore()}
      else spr(x,ikinci?"hr_tropical_fish":"hr_fish",cx+(giden?6+((t*.2)%8):0),cy+yz,pit<32?Math.max(24,pit*.92):pit*.82,{al:giden?.28:1,flip:giden?1:0})}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,kil=kilitli(),n=f.ip.length,ok=S.locked&&S.okT!=null;
    // dört kilit: gün boyunca sırayla açılır
    for(let k=0;k<4;k++){const acik=k<f.sira||(ok&&k===f.sira);spr(x,acik?"e_1f513":"e_1f512",W/2-63+k*42,24,k===f.sira?30:24,{al:k>f.sira?.55:1})}
    // seçili sayının sürüsü
    x.fillStyle="rgba(255,255,255,.16)";x.beginPath();x.roundRect(12,44,W-24,176,14);x.fill();
    if(ok){spr(x,"e_1f513",W/2-40,132,70,{rot:Math.sin((S.t-S.okT)/8)*.1});spr(x,"hr_gem_stone",W/2+44,132-Math.abs(Math.sin((S.t-S.okT)/9))*10,54)}
    else{this.suru(x,f.ip[S.sel],S.t,W);const b=this.cark(f,S.sel);x.fillStyle="rgba(255,255,255,.16)";x.beginPath();x.moveTo(b.x+b.w/2-12,220);x.lineTo(b.x+b.w/2+12,220);x.lineTo(b.x+b.w/2,228);x.closePath();x.fill()}
    // şifre çarkları
    for(let i=0;i<n;i++){const b=this.cark(f,i),sal=S.t-S.yan[i]<50?Math.sin((S.t-S.yan[i])*.9)*4:0,sec_=S.sel===i&&!ok,dog=S.dog[i]||ok;x.save();x.translate(sal,0);
      x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(b.x+1,b.y+4,b.w,b.h,12);x.fill();x.fillStyle=dog?"#d9f7e2":sec_?"#fff7d6":"#eef2f8";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,12);x.fill();x.strokeStyle=dog?"#3dbb8a":sec_?"#ffb020":"#9aa7bd";x.lineWidth=sec_||dog?3:1.5;x.stroke();
      yaz(x,S.v[i],b.x+b.w/2,b.y+b.h/2+1,26,"#22314d","900");if(!ok&&!f.ip[i].hazir){yaz(x,"◀",b.x+15,b.y+b.h/2+1,17,S.v[i]>0?"#5b3fd6":"#c3c8d6","900");yaz(x,"▶",b.x+b.w-15,b.y+b.h/2+1,17,S.v[i]<9?"#5b3fd6":"#c3c8d6","900")}x.restore()}
    const soz=ok?"Kilit açıldı!":(S.msg&&S.t-S.msg.t<(kil?99999:190))?S.msg.m:f.soz;
    serit(x,W,H,{h:54,soz,mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
// ipucu üreteçleri: c cevap (0–9), yazı yalnız en sondaki özet için
const ksT=(r,mx)=>{const c=ri(r,3,mx),a=ri(r,1,c-1);return{c,n:c,cols:5,giden:0,ikinci:c-a,ozet:`${a} ile ${c-a} birlikte ${c}`,oz2:`${a} + ${c-a} = ${c}`}};
const ksC=(r,lo,hi)=>{const a=ri(r,lo,hi),c=ri(r,Math.max(1,a-9),Math.min(9,a-1));return{c,n:a,cols:a>10?7:5,giden:a-c,ikinci:0,ozet:`${a} balıktan ${a-c} gitti, ${c} kaldı`,oz2:`${a} − ${a-c} = ${c}`}};
const ksM=(r)=>{const q=sec(r,[[2,2],[2,3],[2,4],[3,2],[3,3],[4,2]]);return{c:q[0]*q[1],n:q[0]*q[1],cols:q[1],giden:0,ikinci:0,ozet:"",oz2:`${q[0]} × ${q[1]} = ${q[0]*q[1]}`}};
const ksB=(r,nokta,mxk)=>{let k,c;do{k=ri(r,2,mxk);c=ri(r,2,9)}while(k*c>50);return{c,n:k*c,cols:10,giden:0,ikinci:0,nokta:0,tip:"pay",sepet:k,ozet:"",oz2:`${k*c} ÷ ${k} = ${c}`}};
const ksI=(r)=>{for(;;){const k=ri(r,3,5),m=ri(r,4,8),c=ri(r,1,9);if(k*m-c<8)continue;return{c,n:k*m,cols:m,giden:k*m-c,ikinci:0,nokta:0,ozet:"",oz2:`${k} × ${m} − ${k*m-c} = ${c}`}}};
function ksGun(g){return function(r){const P={1:[[2,"T7"],[3,"T9"],[2,"C10"],[3,"K1"],[3,"C15"]],2:[[3,"T9"],[3,"C14"],[4,"K2"],[4,"C18"],[4,"C18"]],3:[[3,"M"],[3,"B5"],[4,"K3"],[4,"B9"],[4,"B9"]],4:[[3,"D6"],[4,"D9"],[3,"I"],[4,"K4"],[4,"I"]]}[g];
  const uret=k=>k==="T7"?ksT(r,7):k==="T9"?ksT(r,9):k==="C10"?ksC(r,5,10):k==="C14"?ksC(r,11,14):k==="C15"?ksC(r,10,15):k==="C18"?ksC(r,12,18):k==="M"?ksM(r):k==="B5"?ksB(r,0,5):k==="B9"?ksB(r,0,9):k==="D6"?ksB(r,1,6):k==="D9"?ksB(r,1,6):ksI(r);
  const kar={K1:["T9","C10"],K2:["T9","C18"],K3:["M","B9"],K4:["D9","I"]};
  const S1=["Her sayının bir balık sürüsü var. Sürüyü say, kilidin sayısını oklarla ayarla.","Sayıya dokun, sürüsüne bak. Kaç balık varsa kilide onu yaz.","Kaptanın kilidi sayılarla açılır. Her sürüyü say, sayıları ayarla."];
  const S2={T:"Sarı ve mavi balıkları birlikte say.",C:"Soluk balıklar gitti. Kalanları say, kilidin sayısını ayarla.",M:"Sıra sayısı ile bir sıradaki balığı birlikte düşün, hepsini bul.",B:"Balıklar sepetlere eşit paylaşılacak. Bir sepete kaç balık düşer? Kilide yaz.",D:"Balıklar sepetlere eşit paylaşılacak. Bir sepete kaç balık düşer? Kilide yaz.",I:"Soluk balıklar gitti. Kalan balıkları bul, kilidin sayısını ayarla.",K:S1[1]};
  const IP={T:"İki rengi birlikte say.",C:"Yalnız parlak balıkları say.",M:"Sıraları tek tek topla.",B:"Önce bütün balıkları say, sonra sepet sayısına böl.",D:"Sıralar onar balık. Hepsini say, sepet sayısına böl.",I:"Sıra sayısı çarpı sıradaki balık; sonra gidenleri çıkar.",K:"Her sürüye ayrı ayrı bak."};
  const out=[];let onceki=0;P.forEach((p,i)=>{const n=p[0],k=p[1],ip=[];const gor=new Set();if(i>0&&i<4&&onceki>0)ip.push({c:onceki,n:onceki,cols:5,giden:0,ikinci:0,nokta:0,hazir:1,ozet:"",oz2:""});for(let j=ip.length;j<n;j++){let q;for(let d=0;d<30;d++){q=uret(kar[k]?kar[k][j%2]:k);const key=q.oz2;if(!gor.has(key)&&!(j>0&&ip[j-1].c===q.c)&&(j<n-1||q.c>0))break}gor.add(q.oz2);if(q.nokta==null)q.nokta=0;if(k[0]==="T")q.bosluk=0;ip.push(q)}
    const h=k[0];const ozet=ip.map(q=>g===1?q.ozet:q.oz2).filter(Boolean).join(g===1?". ":",  ");onceki=ip[ip.length-1].c;
    out.push({ip,sira:Math.min(i,3),a:"sifre-"+ip.map(q=>q.c).join(""),t:({T:"Toplama",C:"Çıkarma",M:"Çarpma",B:"Bölme",D:"Bölme",I:"İki işlem",K:"Karışık"})[h],q:i===0?S1[0]:i===4?S1[1]:h==="K"?S1[2]:S2[h],hint:IP[h],soz:i>0&&i<4?"İlk sayı önceki kilitten geldi. Ötekileri ayarla.":"Sayıya dokun, oklarla ayarla.",ansTxt:"Şifre "+ip.map(q=>q.c).join(" ")+(g===1?"":": "+ozet),celebMs:2600})});
  return out}}
[1,2,3,4].forEach(g=>{OYUN["ksif"+g]={sinif:g,uret:ksGun(g),spec:F=>Object.assign({},KS,{bg:denizBg})}});
try{[1,2,3,4].forEach(g=>{G["ksif"+g].task="Balık sürülerini say, kilidin şifresini bul"})}catch(e){}

// =====================================================================================
// 6) 1. SINIF OCAK: Yunus Yarışı (dyaris), Kabarcık Ritmi (kabarcik), Pusula (ypus1). 20'ye kadar, + ve − işareti yok.
// =====================================================================================
// ---- dyaris: sayı yolu motoru, birer birer ileri ve geri sayma; rakip kaplumbağa; her tur yunusun durduğu sayıdan
function d1Gun(r){const F=[0,5,10,15,20].map(v=>({v,bayrak:1,lab:v,bitis:v===20}));const s=ri(r,2,5),k1=ri(r,2,3),p1=s+k1,k2=ri(r,1,2),p2=p1-k2,k3=ri(r,4,6),p3=p2+k3,ort={tur:"zipla",kar:"hr_dolphin",lo:0,hi:20,isaret:F,dug:[-1,1]};
  const T=(bas,cev,q,t,ip,rk0,rk,halka)=>ylTur(Object.assign({},ort,{bas,cev,q,t,hint:ip,halka:halka?1:0,rakip0:rk0,rakip:rk,soz:"Her kutu bir sayı yüzdürür.",okSoz:cev>bas?`${bas} sayısından ${cev-bas} ileri: ${cev}`:`${bas} sayısından ${bas-cev} geri: ${cev}`,ansTxt:cev>bas?`${bas} sayısından ${cev-bas} ileri: ${cev}`:`${bas} sayısından ${bas-cev} geri: ${cev}`}));
  return[T(s,p1,`Yunus ${s} sayısında. Kaplumbağayla yarışıyor. Yunusu ${k1} sayı ileri yüzdür.`,"İleri sayma","Her adımda bir sonraki sayıya geçer.",0,5,1),
    T(p1,p2,`Dalga yunusu geri itti. Yunusu ${k2} sayı geri yüzdür.`,"Geri sayma","Geri giderken sayılar küçülür.",5,9,1),
    T(p2,p3,`Yunus hızlandı. Durduğu yerden ${k3} sayı ileri gitsin.`,"İleri sayma","Parmağınla çizgileri tek tek say.",9,13,1),
    T(p3,20,"Bitiş bayrağı 20 sayısında. Yunusu birer birer bitişe götür.","20'ye kadar sayma","Bitişe kaç çizgi kaldığını say.",13,18,0),
    T(18,18-ri(r,3,5),"Dönüş yarışı: yunus 18 sayısında. Halkaya kadar geri yüzdür.","Geri sayma","Geri giderken sayılar küçülür.",20,15,1)].map((f,i)=>{if(i===4){f.q=`Dönüş yarışı: yunus 18 sayısında. Yunusu ${18-f.cev} sayı geri yüzdür.`}return f})}
OYUN.dyaris={sinif:1,uret:d1Gun,spec:ylSpec};
// ---- kabarcik: sayılı kabarcıkları ritmik sayma sırasıyla patlat; sıra üstteki ipe dizilir; son kabarcıktaki balık kurtulur
const KB={W:380,H:340,
  yer(f,i){const c=i%3,r_=Math.floor(i/3);return{x:70+c*120+(r_%2?18:-10),y:104+r_*74}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.pat=[];S.sal={};S.okT=null;
    A.btn("↩ Baştan",()=>{if(S.locked)return;S.pat=[]});
    A.btn("Tamam",()=>{if(S.locked)return;if(S.pat.length<f.dizi.length){soyle(S,"Daha patlatılacak kabarcık var.");return}S.okT=S.t;A.done()},"")},
  down(p,S,A){const f=S.f;if(S.locked)return;for(let i=0;i<f.kab.length;i++){const v=f.kab[i];if(S.pat.includes(v))continue;const q=this.yer(f,i),y=q.y+Math.sin(S.t*.04+i*1.7)*5;if(Math.hypot(p.x-q.x,p.y-y)>Math.max(26,20+v*.7)+4)continue;
      if(v===f.dizi[S.pat.length]){S.pat.push(v);ses("pop")}else{S.sal[v]=S.t;soyle(S,"Bu kabarcık patlamadı. Sıradaki sayı hangisi?");A.fail()}return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,kil=kilitli(),ok=S.locked&&S.okT!=null,n=f.dizi.length;
    // ip: patlatılan sayılar sırayla dizilir (eşit aralık)
    const iw=Math.min(52,(W-40)/n),ix=(W-n*iw)/2;x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=2;x.beginPath();x.moveTo(ix,36);x.lineTo(ix+n*iw,36);x.stroke();
    for(let k=0;k<n;k++){const cx=ix+k*iw+iw/2,dolu=k<S.pat.length||k===0&&false;x.fillStyle=dolu?"#fff":"rgba(255,255,255,.25)";x.beginPath();x.arc(cx,36,16,0,PI2);x.fill();if(dolu)yaz(x,f.dizi[k],cx,37,15,"#1f5fa8","900");else if(k===0&&f.ilkGoster)yaz(x,f.dizi[0],cx,37,15,"rgba(255,255,255,.9)","900")}
    f.kab.forEach((v,i)=>{const q=this.yer(f,i),son=v===f.dizi[n-1];const pi=S.pat.indexOf(v);if(pi>=0){if(son){const u=ok?clamp((S.t-S.okT)/80,0,1):0;spr(x,"hr_fish",q.x+u*60,q.y-u*30+Math.sin(S.t/9)*3,34,{flip:1})}return}
      const sal=S.sal[v]!=null&&S.t-S.sal[v]<40?Math.sin((S.t-S.sal[v])*.9)*5:0,y=q.y+(azHareket()?0:Math.sin(S.t*.04+i*1.7)*5),R=20+v*.7;
      if(son)spr(x,"hr_fish",q.x+sal,y+8,24,{al:.8});
      x.save();const g=x.createRadialGradient(q.x+sal-R*.35,y-R*.4,R*.1,q.x+sal,y,R);g.addColorStop(0,"rgba(255,255,255,.95)");g.addColorStop(.4,"rgba(200,235,255,.5)");g.addColorStop(1,"rgba(150,190,255,.6)");x.fillStyle=g;x.beginPath();x.arc(q.x+sal,y,R,0,PI2);x.fill();x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=2;x.stroke();x.restore();yaz(x,v,q.x+sal,y-(son?8:0)+1,20,"#17406e","900")});
    const soz=ok?"Balık kurtuldu!":(S.msg&&S.t-S.msg.t<(kil?99999:170))?S.msg.m:S.pat.length>=n?"Hepsi patladı. Tamam'a bas.":f.soz;
    serit(x,W,H,{h:54,soz,mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function kbGun(r){const T=(bas,ad,n,q,t,soz,ip)=>{const dizi=[];for(let i=0;i<n;i++)dizi.push(bas+i*ad);const kul=new Set(dizi),cel=[];for(let d=0;cel.length<9-n&&d<200;d++){const v=ri(r,Math.max(1,Math.min(bas,dizi[n-1])-2),Math.min(20,Math.max(bas,dizi[n-1])+2));if(!kul.has(v)){kul.add(v);cel.push(v)}}
    return{dizi,kab:karis(r,dizi.concat(cel)),ilkGoster:1,a:"kab-"+dizi.join("."),t,q,hint:ip,soz,ansTxt:dizi.join(", "),celebMs:2600}};
  const a=ri(r,2,5),b=a+4,c=b-3,d=c+8;
  return[T(a,1,5,`${a} sayısından başla, birer birer ileri say. Kabarcıkları sırayla patlat.`,"İleri sayma","Sıradaki sayının kabarcığına dokun.","Bir sonraki sayı bir fazladır."),
    T(b,-1,4,`Şimdi geri say: ${b} sayısından başla. Kabarcıkları sırayla patlat.`,"Geri sayma","Geri sayarken sayılar küçülür.","Bir önceki sayı bir eksiktir."),
    T(c,2,5,`Kaldığın ${c} sayısından ikişer ikişer say. Son kabarcıktaki balığı kurtar.`,"İkişer sayma","İkişer sayarken bir sayı atlanır.","Her seferinde bir sayıyı atla."),
    T(d,-2,5,`İkişer ikişer geri say: ${d} sayısından başla. Balığa ulaş.`,"İkişer geri sayma","Geri sayarken de bir sayı atlanır.","Küçülerek git, her seferinde bir sayı atla."),
    T(5,5,4,"5 sayısından başla, beşer beşer say. Kabarcıkları sırayla patlat.","Beşer sayma","Beşer sayarken 5, 10 diye gider.","Bir elin parmakları kadar ekle.")]}
OYUN.kabarcik={sinif:1,uret:kbGun,spec:F=>Object.assign({},KB,{bg:denizBg})};
// ---- ypus1: pusula ibresini çeyrek dönüşlerle çevir; Tamam'da balık ibrenin gösterdiği yere yüzer
const YP_H=[["hr_palm_tree","adaya",0,-1],["e_1f6e5","tekneye",1,0],["hr_coral","mercana",0,1],["hr_sailboat","yelkenliye",-1,0]];
const YP={W:380,H:340,CX:190,CY:150,
  kut(f){const D=f.dug,w=136;return D.map((d,i)=>({d,x:D.length>1?(i?240:4):(d>0?240:4),y:232,w,h:44}))},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.yon=f.bas;S.aci=f.bas;S.gec=[];S.an=null;S.yan=null;S.okT=null;
    A.btn("↩ Geri al",()=>{if(S.locked||S.an||!S.gec.length)return;S.yon-=S.gec.pop()});
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(!S.gec.length){soyle(S,"Önce ibreyi çevir.");return}S.an={t0:S.t}},"")},
  down(p,S,A){const f=S.f;if(S.locked||S.an)return;S.yan=null;for(const b of this.kut(f)){if(hit(p,b)){if(S.gec.length>=8){soyle(S,"Çok döndün. Geri al, yeniden dene.");return}S.yon+=b.d;S.gec.push(b.d);ses("pop");return}}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,kil=kilitli(),ok=S.locked&&S.okT!=null,CX=this.CX,CY=this.CY,R=92;
    S.aci+=(S.yon-S.aci)*.2;const ym=((S.yon%4)+4)%4;
    YP_H.forEach((h,i)=>{const hx=CX+h[2]*(R+44),hy=CY+h[3]*(R-6);if(i===f.hedef&&!f.harf){x.fillStyle="rgba(255,216,92,.35)";x.beginPath();x.arc(hx,hy,30,0,PI2);x.fill()}if(i===0||i===2){x.fillStyle="#f1dca8";x.beginPath();x.ellipse(hx,hy+20,30,8,0,0,PI2);x.fill()}spr(x,h[0],hx,hy,40)});
    // pusula (ölçü aleti)
    x.save();x.fillStyle="rgba(255,255,255,.9)";x.beginPath();x.arc(CX,CY,46,0,PI2);x.fill();x.strokeStyle="#7a4a1c";x.lineWidth=3;x.stroke();for(let k=0;k<4;k++){const a=k*Math.PI/2;x.beginPath();x.moveTo(CX+Math.sin(a)*38,CY-Math.cos(a)*38);x.lineTo(CX+Math.sin(a)*45,CY-Math.cos(a)*45);x.stroke()}
    x.translate(CX,CY);x.rotate(S.aci*Math.PI/2);x.fillStyle="#e5484d";x.beginPath();x.moveTo(0,-38);x.lineTo(9,0);x.lineTo(-9,0);x.closePath();x.fill();x.fillStyle="#9aa7bd";x.beginPath();x.moveTo(0,30);x.lineTo(7,0);x.lineTo(-7,0);x.closePath();x.fill();x.fillStyle="#7a4a1c";x.beginPath();x.arc(0,0,5,0,PI2);x.fill();x.restore();
    if(f.harf)[["K",0,-1],["D",1,0],["G",0,1],["B",-1,0]].forEach(h=>hap(x,h[0],CX+h[1]*61,CY+h[2]*59,11,"rgba(10,40,80,.7)","#fff"));
    // balık: Tamam'da ibrenin gösterdiği yere yüzer
    let bx=CX,by=CY+30;if(S.an||S.yan||ok){const h=YP_H[ym],u=S.an?clamp((S.t-S.an.t0)/70,0,1):1,e=1-Math.pow(1-u,2);bx=CX+(h[2]*(R+44)-0)*e;by=CY+30+(h[3]*(R-6)-30)*e;
      if(S.an&&u>=1){S.an=null;if(ym===f.hedef){S.okT=S.t;A.done()}else{S.yan={t:S.t};soyle(S,"Balık "+YP_H[ym][1]+" gitti. İbreyi yeniden çevir.");A.fail()}}}
    if(S.yan&&!kil&&S.t-S.yan.t>150)S.yan=null;
    spr(x,"hr_fish",bx,by+Math.sin(S.t/12)*2,34,{flip:bx>=CX?1:0});
    if(!ok)this.kut(f).forEach(b=>{x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,11);x.fill();x.fillStyle="#fff7e0";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,11);x.fill();x.strokeStyle="#7c5cff";x.lineWidth=2;x.stroke();yaz(x,f.derece?(b.d>0?"sağa 90° dön ↻":"↺ sola 90° dön"):(b.d>0?"sağa çeyrek dön ↻":"↺ sola çeyrek dön"),b.x+b.w/2,b.y+b.h/2+1,13,"#5b3fd6","900")});
    const soz=ok?"Balık "+YP_H[f.hedef][1]+" ulaştı!":(S.msg&&S.t-S.msg.t<(kil?99999:190))?S.msg.m:"Kırmızı uç balığın gideceği yeri gösterir.";
    serit(x,W,H,{h:54,soz,mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function ypGun(r){let bas=ri(r,0,3);const T=(fark,dug,q,t,ip)=>{const hedef=((bas+fark)%4+4)%4;const f={bas,hedef,dug,a:"pus-"+bas+hedef+dug.length,t,q:q(YP_H[hedef][1]),hint:ip,ansTxt:"İbre "+YP_H[hedef][1].replace(/[ae]$/,"")+"yı gösterdi".replace("yı",""),celebMs:2600};f.ansTxt="Balık "+YP_H[hedef][1]+" ulaştı";bas=hedef;return f};
  return[T(1,[-1,1],h=>`Balık ${h} gitmek istiyor. Pusulanın kırmızı ucunu oraya çevir.`,"Sağa dönüş","Sağa dönüş saat yönündedir."),
    T(-1,[-1,1],h=>`Şimdi balığı ${h} gönder. İbreyi çeyrek dönüşle çevir.`,"Sola dönüş","Sola dönüş saatin tersinedir."),
    T(2,[-1,1],h=>`Balık ${h} gidecek. İbreyi kaç çeyrek çevirmek gerekir?`,"Yarım dönüş","İki çeyrek dönüş yarım dönüş eder."),
    T(-1,[1],h=>`Yalnız sağa dönülebiliyor. Balığı ${h} ulaştır.`,"Üç çeyrek dönüş","Sağa dönmeye devam et, sayarak ilerle."),
    T(1,[-1],h=>`Yalnız sola dönülebiliyor. Balığı ${h} gönder.`,"Üç çeyrek dönüş","Sola dönmeye devam et, sayarak ilerle.")]}
OYUN.ypus1={sinif:1,uret:ypGun,spec:F=>Object.assign({},YP,{bg:denizBg})};
try{G.dyaris.task="Birer birer say, yunusu bitişe götür";G.kabarcik.task="Kabarcıkları sayma sırasıyla patlat";G.ypus1.task="Pusulayı çevir, balığı gideceği yere gönder"}catch(e){}

// =====================================================================================
// 7) 1. SINIF OCAK (devam): Balık Ağı, Kabukla Ölç, Balık Boyu, Ahtapot Terazisi, Saklı Sayılar, Tersine Dalış
// =====================================================================================
const kutuCiz=(x,b,t,fs)=>{x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.roundRect(b.x+1,b.y+3,b.w,b.h,11);x.fill();x.fillStyle="#fff7e0";x.beginPath();x.roundRect(b.x,b.y,b.w,b.h,11);x.fill();x.strokeStyle="#7c5cff";x.lineWidth=2;x.stroke();yaz(x,t,b.x+b.w/2,b.y+b.h/2+1,fs||14,"#5b3fd6","900")};
const sozSec=(S,ok,okSoz,vars)=>ok?okSoz:window._ipSus&&_ipSus()?"":(S.msg&&S.t-S.msg.t<(kilitli()?99999:190))?S.msg.m:vars;
// ---- balikagi: balıklara dokunup ağa al / bırak; sayaç yok. Tamam'da ağ çekilir, balıklar tek tek sayılır.
const BA={W:380,H:346,
  serb(i){return{x:36+(i%10)*34,y:66+Math.floor(i/10)*40}},agY(k){return{x:36+(k%10)*34,y:196+Math.floor(k/10)*40}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.ag=[];for(let i=0;i<f.bas;i++)S.ag.push(19-i);S.say=null;S.yan=null;S.okT=null;
    A.btn("Tamam",()=>{if(S.locked||S.say)return;S.yan=null;S.say={t0:S.t}},"")},
  down(p,S,A){if(S.locked||S.say)return;S.yan=null;for(let i=0;i<20;i++){const k=S.ag.indexOf(i);const q=k>=0?this.agY(k):this.serb(i);if(Math.abs(p.x-q.x)<17&&Math.abs(p.y-q.y)<20){if(k>=0)S.ag.splice(k,1);else S.ag.push(i);ses("pop");return}}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,m=S.ag.length;
    // sipariş tabelası (istenen sayı soruda da yazar)
    x.fillStyle="#fffdf2";x.beginPath();x.roundRect(W/2-58,6,116,30,8);x.fill();x.strokeStyle="#c9b98a";x.lineWidth=1.5;x.stroke();yaz(x,"İstenen: "+f.hed,W/2,22,15,"#22314d","900");
    // ağ (elle çizilen ağ: örgü)
    x.save();x.fillStyle="rgba(255,255,255,.14)";x.beginPath();x.roundRect(14,172,W-28,90,16);x.fill();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=1;for(let u=26;u<W-28;u+=17){x.beginPath();x.moveTo(14+u,174);x.lineTo(14+u,260);x.stroke()}for(let v=18;v<90;v+=18){x.beginPath();x.moveTo(16,172+v);x.lineTo(W-16,172+v);x.stroke()}x.strokeStyle="#f2e3b0";x.lineWidth=3;x.beginPath();x.roundRect(14,172,W-28,90,16);x.stroke();x.restore();
    let sayilan=0;if(S.say){sayilan=Math.min(m,Math.floor((S.t-S.say.t0)/(m>10?9:14)));if(sayilan>=m&&S.t-S.say.t0>m*(m>10?9:14)+20){S.say=null;if(m===f.hed){S.okT=S.t;A.done()}else{S.yan={t:S.t,m};soyle(S,"Ağda "+m+" balık çıktı. Balıkçı "+f.hed+" istiyor.");A.fail()}}}
    if(S.yan||ok)sayilan=m;
    for(let i=0;i<20;i++){const k=S.ag.indexOf(i);const q=k>=0?this.agY(k):this.serb(i);const yz=k>=0?0:Math.sin(S.t*.05+i*1.4)*3;spr(x,i%2?"hr_tropical_fish":"hr_fish",q.x+(k<0?Math.sin(S.t*.03+i)*2:0),q.y+yz+(ok?-Math.abs(Math.sin((S.t-S.okT)/8-k*.4))*4:0),27);if(k>=0&&k<sayilan)hap(x,String(k+1),q.x,q.y+17,11,"#7c5cff","#fff")}
    serit(x,W,H,{h:54,soz:sozSec(S,ok,"Ağda tam "+f.hed+" balık var!",S.say?"Sayıyorum…":"Balığa dokun: ağa girer. Ağdakine dokun: çıkar."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function baGun(r){const t1=ri(r,5,7),t2=t1+ri(r,2,4),t3=t2-ri(r,2,3),t4=ri(r,14,18),T=(bas,hed,q,t,ip)=>({bas,hed,a:"ag-"+bas+"-"+hed,t,q,hint:ip,ansTxt:"Ağda "+hed+" balık var",celebMs:2400});
  return[T(0,t1,`Balıkçı ${t1} balık istiyor. Balıklara dokun, ağa tam ${t1} balık al.`,"Verilen kadar sayma","Ağa alırken tek tek say."),
    T(t1,t2,`Ağda ${t1} balık var. Balıkçı şimdi ${t2} balık istiyor.`,"Üstüne sayma",`${t1} sayısından devam et, üstüne say.`),
    T(t2,t3,`Ağ ağır geldi. Balık bırak, ağda ${t3} balık kalsın.`,"Geri sayma","Bıraktıkça geri say."),
    T(t3,t4,`Büyük sipariş geldi. Ağda tam ${t4} balık olsun.`,"20'ye kadar sayma","10'dan sonra da tek tek say."),
    T(0,ri(r,11,13),`Yeni gün, boş ağ. Balıkçı ${0} balık istiyor.`,"20'ye kadar sayma","Ağa alırken tek tek say.")].map((f,i)=>{if(i===4)f.q=`Yeni gün, ağ boş. Ağa tam ${f.hed} balık al.`;return f})}
OYUN.balikagi={sinif:1,uret:baGun,spec:F=>Object.assign({},BA,{bg:denizBg})};
// ---- olcu: balığın altına kabukları uç uca diz; sayaç yok. Tamam'da kabuk sırası balıkla karşılaştırılır.
const OL={W:380,H:344,X0:34,
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.n=0;S.kar=null;S.okT=null;
    A.btn("↩ Geri al",()=>{if(S.locked||!S.n)return;S.n--;S.kar=null});
    A.btn("Tamam",()=>{if(S.locked)return;if(!S.n){soyle(S,"Önce kabuk ayır.");return}S.kar={t:S.t};if(S.n===f.boy){S.okT=S.t;A.done()}else{soyle(S,S.n<f.boy?"Kabuklar balığın ucuna yetmedi.":"Kabuklar balığın boyunu geçti.");A.fail()}},"")},
  kut(){return{x:110,y:240,w:150,h:44}},
  down(p,S,A){const f=S.f;if(S.locked)return;if(hit(p,this.kut())){if((S.n+1)*f.bir>320)return;S.n++;S.kar=null;ses("pop");return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,X0=this.X0,Lp=f.boy*f.bir,kil=kilitli();if(S.kar&&!kil&&S.t-S.kar.t>170)S.kar=null;
    const im=IM("hr_fish"),b=vbb("hr_fish");if(im&&b){x.save();const sw=b.w*im.naturalWidth,sh=b.h*im.naturalHeight,bh=Lp*sh/sw;x.translate(X0+Lp/2,180-bh/2+Math.sin(S.t/20)*1.5);x.scale(-1,1);x.drawImage(im,b.x*im.naturalWidth,b.y*im.naturalHeight,sw,sh,-Lp/2,-bh/2,Lp,bh);x.restore()}
    // ölçme çizgileri: balığın başı ve ucu
    x.save();x.strokeStyle="rgba(255,255,255,.8)";x.setLineDash([4,4]);x.lineWidth=1.5;[X0,X0+Lp].forEach(px=>{x.beginPath();x.moveTo(px,14);x.lineTo(px,236);x.stroke()});x.restore();
    x.fillStyle="rgba(255,255,255,.18)";x.beginPath();x.roundRect(X0-6,188,330,46,10);x.fill();
    const diz=S.kar||ok,du=diz?clamp((S.t-S.kar.t)/40,0,1):0;if(!diz){spr(x,"hr_spiral_shell",X0+f.bir/2,211,f.bir-2,{yon:"w",al:.45})}for(let i=0;i<S.n;i++){const fazla=S.kar&&i>=f.boy&&du>=1,tx=X0+i*f.bir+f.bir/2,ty=211,kx=282+(i%3)*26,ky=246+Math.floor(i/3)*20,e=clamp(du*S.n-i,0,1);spr(x,"hr_spiral_shell",kx+(tx-kx)*e+(fazla?Math.sin(S.t/3+i)*2:0),ky+(ty-ky)*e,diz?f.bir-2:24,{yon:"w"})}
    if(S.kar&&du>=1&&S.n<f.boy){x.save();x.strokeStyle="#ffb020";x.lineWidth=3;x.setLineDash([6,5]);x.beginPath();x.roundRect(X0+S.n*f.bir+2,194,Lp-S.n*f.bir-4,34,8);x.stroke();x.restore()}
    if(ok)hap(x,"Balık "+f.boy+" kabuk boyunda",W/2,262,14,"#1f7a55","#fff");else kutuCiz(x,this.kut(),"＋ kabuk ayır",15);
    serit(x,W,H,{h:54,soz:sozSec(S,ok,"Tam tahmin!","Kaç kabuk yeter? Ayır, Tamam'da dizilir."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function olGun(r){const k1=ri(r,3,4),T=(boy,bir,q,t,ip)=>({boy,bir,a:"olc-"+boy+"-"+bir,t,q,hint:ip,ansTxt:"Balık "+boy+" kabuk boyunda",celebMs:2800});
  return[T(k1,24,"Balık kaç kabuk boyunda? Tahmin et, o kadar kabuk ayır.","Tahmin et, ölç","Soluk kabuğa bak: yan yana kaç tane sığar?"),
    T(6,24,"Bu balık daha uzun. Kaç kabuk gerekir? Tahmin et, ayır.","Tahmin et, ölç","Önceki balıktan uzun: daha çok kabuk gerekir."),
    T(4,36,"Aynı balık, bu kez kabuklar büyük. Kaç büyük kabuk yeter?","Büyük birimle ölçme","Kabuk büyüyünce daha az kabuk gerekir."),
    T(5,36,"Kocaman balık geldi. Büyük kabuklardan kaç tane ayırmalısın?","Büyük birimle ölçme","Soluk kabuğu balığın boyunca kaydırdığını düşün."),
    T(7,24,"Küçük kabuklarla uzun balığı ölç. Önce tahmin et.","Tahmin et, ölç","Soluk kabuğa bak: yan yana kaç tane sığar?")]}
OYUN.olcu={sinif:1,uret:olGun,spec:F=>Object.assign({},OL,{bg:denizBg})};
// ---- boy: balıkları kısadan uzuna sırala (iki balığa dokun: yer değiştirir). Tamam'da hepsi sola yaslanır, merdiven görünür.
const BO={W:380,H:372,
  sat(f,j,S){const b=vbb("hr_fish"),im=IM("hr_fish"),asp=(b&&im)?(b.w*im.naturalWidth)/(b.h*im.naturalHeight):1.3;let y=14,q=null;for(let k=0;k<=j;k++){const yh=f.yatak[k]/asp,h=Math.max(42,yh+10);q={x:14,y,w:352,h:h-4,yh,asp};y+=h}return q},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.sira=f.ilk.slice();S.sel=null;S.yas=null;S.okT=null;
    A.btn("Tamam",()=>{if(S.locked)return;S.sel=null;const v=S.sira.map(i=>f.boylar[i]);const bad=v.findIndex((q,i)=>q!==f.yatak[i]);S.yas={t:S.t,bad};if(bad<0){S.okT=S.t;A.done()}else{soyle(S,v[bad]>f.yatak[bad]?"Sallanan balık yatağına sığmadı.":"Sallanan balığın yatağında boş yer kaldı.");A.fail()}},"")},
  down(p,S,A){const f=S.f;if(S.locked)return;S.yas=null;for(let j=0;j<S.sira.length;j++){if(!hit(p,this.sat(f,j,S)))continue;if(S.sel==null)S.sel=j;else{const a=S.sira[S.sel];S.sira[S.sel]=S.sira[j];S.sira[j]=a;S.sel=null}ses("pop");return}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,kil=kilitli(),im=IM("hr_fish"),b=vbb("hr_fish");if(S.yas&&!ok&&!kil&&S.t-S.yas.t>170)S.yas=null;
    const u=S.yas?clamp((S.t-S.yas.t)/30,0,1):0;
    
    S.sira.forEach((id,j)=>{const q=this.sat(f,j,S),Lp=f.boylar[id],kay=f.kay[id]*(1-u),sal=S.yas&&S.yas.bad===j?Math.sin(S.t/3)*3:0;x.fillStyle=S.sel===j?"rgba(255,216,92,.4)":"rgba(255,255,255,.14)";x.beginPath();x.roundRect(q.x,q.y,q.w,q.h,10);x.fill();const yl=f.yatak[j];x.fillStyle="#f1dca8";x.beginPath();x.roundRect(q.x+8,q.y+q.h/2-q.yh/2-2,yl,q.yh+4,8);x.fill();x.strokeStyle="#c9a45c";x.lineWidth=1.5;x.stroke();
      if(im&&b){x.save();x.translate(q.x+8+kay+Lp/2+sal,q.y+q.h/2+(S.yas?0:Math.sin(S.t/18+id)*1.5));x.scale(-1,1);x.drawImage(im,b.x*im.naturalWidth,b.y*im.naturalHeight,b.w*im.naturalWidth,b.h*im.naturalHeight,-Lp/2,-Lp/q.asp/2,Lp,Lp/q.asp);x.restore()}});
    
    serit(x,W,H,{h:54,soz:sozSec(S,ok,"Her balık yatağına tam sığdı!",S.sel!=null?"Şimdi yer değiştireceği balığa dokun.":"İki balığa dokun, yerleri değişsin."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function boGun(r){const far=karis(r,[30,40,50,60,70]);
  const T=(n,q,t,ip)=>{const boylar=far.slice(0,n),yatak=karis(r,boylar.slice());let ilk;for(let d=0;d<60;d++){ilk=karis(r,[...Array(n).keys()]);if(ilk.every((i,j)=>boylar[i]!==yatak[j]))break}return{boylar,yatak,ilk,kay:boylar.map(v=>ri(r,120,260-v)),a:"boy-"+n+"-"+yatak.join(".")+"-"+ilk.join(""),t,q,hint:ip,ansTxt:"Her balık kendi boyundaki yatağa yerleşti",celebMs:2400}};
  return[T(3,"Her balığı kendi boyundaki kum yatağına götür.","Boy karşılaştırma","Yatak balıkla aynı uzunlukta olmalı."),
    T(4,"Yeni bir balık ve yatağı geldi. Dördünü de yerleştir.","Boy karşılaştırma","En uzun balık en uzun yatağa sığar."),
    T(5,"Bir balık daha katıldı. Beş balığı yataklarına yerleştir.","Boy karşılaştırma","Önce en uzun ve en kısa balığın yatağını bul."),
    T(5,"Yataklar karıştı. Balıkları yeniden boylarına uyan yataklara götür.","Boy karşılaştırma","Balığı yatağının yanına getirip boyuna bak."),
    T(4,"Dört balığı boylarına uyan yataklara yerleştir.","Boy karşılaştırma","En uzun balık en uzun yatağa sığar.")]}
OYUN.boy={sinif:1,uret:boGun,spec:F=>Object.assign({},BO,{bg:denizBg})};
// ---- denge: kabukların hepsini iki kefeye paylaştır; Tamam'da terazi bırakılır, eşit değilse ağır kefe iner.
const DE={W:380,H:346,
  kefe(k){return{x:k?222:28,y:96,w:130,h:96}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.k=[0,0];S.gec=[];S.bir=null;S.okT=null;
    A.btn("↩ Geri al",()=>{if(S.locked||!S.gec.length)return;S.k[S.gec.pop()]--;S.bir=null});
    A.btn("Tamam",()=>{if(S.locked)return;const kalan=f.yig-S.k[0]-S.k[1];if(kalan>0){soyle(S,"Yerde altın kaldı. Hepsini kefelere koy.");return}const d=(f.sab[0]+S.k[0])-(f.sab[1]+S.k[1]);S.bir={t:S.t,d};if(d===0){S.okT=S.t;A.done()}else{soyle(S,(d>0?"Sol":"Sağ")+" kefe ağır geldi. Altınları yeniden paylaştır.");A.fail()}},"")},
  down(p,S,A){const f=S.f;if(S.locked)return;S.bir=null;for(let k=0;k<2;k++){if(hit(p,this.kefe(k))){if(f.yig-S.k[0]-S.k[1]<=0){soyle(S,"Yerde altın kalmadı.");return}S.k[k]++;S.gec.push(k);ses("pop");return}}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,kil=kilitli();if(S.bir&&!ok&&!kil&&S.t-S.bir.t>170)S.bir=null;
    const egim=S.bir?clamp(S.bir.d,-4,4)*5*clamp((S.t-S.bir.t)/30,0,1):0;
    // terazi (ölçü aleti)
    x.save();x.strokeStyle="#7a4a1c";x.lineWidth=6;x.lineCap="round";x.beginPath();x.moveTo(W/2,74);x.lineTo(W/2,210);x.stroke();x.beginPath();x.moveTo(W/2-34,212);x.lineTo(W/2+34,212);x.stroke();x.beginPath();x.moveTo(93,80+egim);x.lineTo(287,80-egim);x.stroke();x.restore();
    for(let k=0;k<2;k++){const b=this.kefe(k),dy=(k?-egim:egim);x.strokeStyle="#7a4a1c";x.lineWidth=2;x.beginPath();x.moveTo(b.x+b.w/2,80+dy);x.lineTo(b.x+8,b.y+b.h-18+dy);x.moveTo(b.x+b.w/2,80+dy);x.lineTo(b.x+b.w-8,b.y+b.h-18+dy);x.stroke();x.fillStyle="#d9a46c";x.beginPath();x.roundRect(b.x,b.y+b.h-20+dy,b.w,16,8);x.fill();x.strokeStyle="#8a5a2b";x.stroke();
      const top=f.sab[k]+S.k[k];for(let i=0;i<top;i++){const cx=b.x+18+(i%5)*24,cy=b.y+b.h-34-Math.floor(i/5)*24+dy;spr(x,"hr_coin",cx,cy,24);if(i<f.sab[k]){x.strokeStyle="#ffd85c";x.lineWidth=2;x.beginPath();x.arc(cx,cy,13,0,PI2);x.stroke()}}}
    // yerdeki kabuklar
    const kalan=f.yig-S.k[0]-S.k[1];for(let i=0;i<kalan;i++)spr(x,"hr_coin",W/2-((Math.min(kalan,7)-1)/2)*26+(i%7)*26,250+Math.floor(i/7)*24,24);
    serit(x,W,H,{h:54,soz:sozSec(S,ok,"Terazi dengede!",kalan?"Kefeye dokun: bir altın konur.":"Hepsi kondu. Tamam'a bas."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function deGun(r){const T=(yig,sab,q,t,ip)=>({yig,sab,a:"den-"+yig+"-"+sab.join("."),t,q,hint:ip,ansTxt:"İki kefede "+((yig+sab[0]+sab[1])/2)+" altın, terazi dengede",celebMs:2400});const y1=ri(r,2,3)*2,h=y1/2;
  return[T(y1,[0,0],`${y1} altının hepsini iki kefeye paylaştır. Terazi dengede dursun.`,"Eşit paylaştırma","İki kefede eşit sayıda altın olmalı."),
    T(4,[h,h],"Terazi dengede duruyor. 4 altın daha geldi. Hepsini koy, denge bozulmasın.","Eşit paylaştırma","Bir sola, bir sağa koyarak ilerle."),
    T(4,[h+4,h+2],"Okti sol kefeye 2 altın koydu. Yerdeki 4 altını koy, teraziyi dengele.","Dengeleme","Sağ kefe önce soldakine yetişmeli."),
    T(6,[h+5,h+3],"Okti sağ kefeden 2 altın aldı. Yerdeki 6 altını koy, yine dengele.","Dengeleme","Sağ kefe önce soldakine yetişmeli."),
    T(12,[0,2],"Sağ kefede 2 altın hazır. Yerdekilerin hepsini koy, teraziyi dengele.","Dengeleme","Sol kefe önce sağdakine yetişmeli.")]}
OYUN.denge={sinif:1,uret:deGun,spec:F=>Object.assign({},DE,{bg:denizBg})};
// ---- mask1: fotoğrafta bütün balıklar; bir kısmı mercanın arkasına saklandı. Çocuk mercana saklı balık yeri çizer; Tamam'da kaya kalkar.
const MA={W:380,H:340,
  kut(){return{x:16,y:224,w:150,h:44}},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.n=0;S.ac=null;S.okT=null;
    A.btn("↩ Geri al",()=>{if(S.locked||!S.n)return;S.n--;S.ac=null});
    A.btn("Tamam",()=>{if(S.locked)return;if(!S.n){soyle(S,"Önce saklı balık yeri çiz.");return}S.ac={t:S.t};if(S.n===f.sak){S.okT=S.t;A.done()}else{soyle(S,S.n<f.sak?"Mercanın arkasından daha çok balık çıktı.":"Çizdiğin yerlerin bazısı boş kaldı.");A.fail()}},"")},
  down(p,S,A){const f=S.f;if(S.locked)return;S.ac=null;if(hit(p,this.kut())){if(S.n<10){S.n++;ses("pop")}}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,kil=kilitli();if(S.ac&&!ok&&!kil&&S.t-S.ac.t>190)S.ac=null;
    // fotoğraf: bütün balıklar
    x.fillStyle="#fffdf2";x.beginPath();x.roundRect(12,8,W-24,50,8);x.fill();x.strokeStyle="#c9b98a";x.lineWidth=1.5;x.stroke();yaz(x,"fotoğraf",44,18,10,"#7a6a45");for(let i=0;i<f.top;i++)spr(x,"hr_fish",40+i*32,38,26);
    // görünen balıklar
    for(let i=0;i<f.top-f.sak;i++)spr(x,"hr_fish",40+(i%4)*46+Math.sin(S.t*.03+i)*3,100+Math.floor(i/4)*44+Math.sin(S.t*.05+i*1.3)*3,34);
    // kaya ve arkası
    const u=S.ac?clamp((S.t-S.ac.t)/30,0,1):0,kx=292+u*0,ky=207;
    if(u>0){for(let i=0;i<Math.max(f.sak,S.n);i++){const cx=232+(i%5)*30,cy=178+Math.floor(i/5)*30;if(i<S.n){x.save();x.setLineDash([3,3]);x.strokeStyle=i<f.sak?"#3dbb8a":"#ffb020";x.lineWidth=2;x.beginPath();x.arc(cx,cy,13,0,PI2);x.stroke();x.restore()}if(i<f.sak)spr(x,"hr_fish",cx,cy,24,{al:u})}}
    spr(x,"hr_coral",kx,ky+75*u*.45,150*(1-u*.45),{al:1-u*.7});
    if(u===0)for(let i=0;i<S.n;i++){const cx=246+(i%5)*22,cy=128+Math.floor(i/5)*24;x.save();x.setLineDash([3,3]);x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.arc(cx,cy,10,0,PI2);x.stroke();x.restore()}
    if(!ok)kutuCiz(x,this.kut(),"＋ saklı balık",14);
    serit(x,W,H,{h:54,soz:sozSec(S,ok,f.sak+" balık saklıymış!","Mercanın arkasında kaç balık var? Yerlerini çiz."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
function maGun(r){const n1=ri(r,6,7),s1=ri(r,2,3),n2=ri(r,9,10),s2=ri(r,3,4),T=(top,sak,q,t,ip)=>({top,sak,a:"sak-"+top+"-"+sak,t,q,hint:ip,ansTxt:top+" balığın "+sak+" tanesi saklıydı",celebMs:2600});
  return[T(n1,s1,`Fotoğrafta ${n1} balık var. Bazıları mercanın arkasına saklandı. Kaç balık saklı?`,"Görünmeyen miktar","Görünenleri say, fotoğraftakilerle karşılaştır."),
    T(n1,s1+1,"Bir balık daha mercanın arkasına geçti. Şimdi kaç balık saklı?","Görünmeyen miktar","Görünenlerden fotoğraftaki sayıya kadar say."),
    T(n2,s2,`Yeni fotoğrafta ${n2} balık var. Mercanın arkasındakileri bul.`,"10'a tamamlama","Görünenlerin üstüne say."),
    T(n2,s2+2,"İki balık daha saklandı. Mercanın arkasında kaç balık oldu?","10'a tamamlama","Görünenlerin üstüne say."),
    T(8,5,"Fotoğrafta 8 balık var. Çoğu saklandı. Kaç balık saklı?","Görünmeyen miktar","Görünenleri say, fotoğraftakilerle karşılaştır.")]}
OYUN.mask1={sinif:1,uret:maGun,spec:F=>Object.assign({},MA,{bg:denizBg})};
// ---- tdal1: Okti halattan indi ve sandığa vardı. Çocuk halkayı Okti'nin başladığı düğüme götürür; Tamam'da Okti oradan iner.
const TD={W:380,H:372,
  Y(v){return 36+v*12.6},
  kut(){return[{d:-1,x:212,y:214,w:150,h:40},{d:1,x:212,y:260,w:150,h:40}]},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.g=f.son;S.an=null;S.yan=null;S.okT=null;S.p=null;
    A.btn("Tamam",()=>{if(S.locked||S.an)return;if(S.g===f.son){soyle(S,"Önce halkayı Okti'nin başladığı düğüme götür.");return}S.yan=null;const yol=[S.g];f.ad.forEach(d=>yol.push(yol[yol.length-1]+d));S.an={yol,t0:S.t}},"")},
  down(p,S,A){const f=S.f;if(S.locked||S.an)return;S.yan=null;S.p=null;for(const b of this.kut()){if(hit(p,b)){const v=S.g+b.d;if(v<0||v>20){soyle(S,v<0?"Burası en üst düğüm.":"Burası en alt düğüm.");return}S.g=v;ses("pop");return}}},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,kil=kilitli(),HX=70,Y=v=>this.Y(v);
    x.strokeStyle="#f2e3b0";x.lineWidth=4;x.beginPath();x.moveTo(HX,Y(0));x.lineTo(HX,Y(20));x.stroke();
    for(let v=0;v<=20;v++){x.fillStyle="#8a6a3a";x.beginPath();x.arc(HX,Y(v),v%5?3:5,0,PI2);x.fill();if(v%5===0)yaz(x,v,HX-26,Y(v)+1,13,"#fff","900")}
    const sv=f.sandik!=null?f.sandik:f.son,uz=sv!==f.son;x.fillStyle="#f1dca8";x.beginPath();x.ellipse(HX+70,Y(sv)+17,58,9,0,0,PI2);x.fill();sandikCiz(x,HX+78,Y(sv)+14,50,true,S.t);hap(x,String(sv),HX+78,Y(sv)+36,12,"#ffd85c","#22314d");if(uz)hap(x,String(f.son),HX-28,Y(f.son),12,"#ffd85c","#22314d");
    spr(x,"e_1f6df",HX,Y(S.g),26);
    // iniş kartları
    f.ad.forEach((d,i)=>{const bx=212,by=40+i*46;x.fillStyle="#fffdf2";x.beginPath();x.roundRect(bx,by,150,38,10);x.fill();x.strokeStyle="#c9b98a";x.lineWidth=1.5;x.stroke();yaz(x,Math.abs(d)+" düğüm "+(d>0?"aşağı ↓":"yukarı ↑"),bx+75,by+20,14,"#22314d","900")});
    let pv=S.p!=null?S.p:f.son;
    if(S.an){const a=S.an,u=(S.t-a.t0)/36,i=Math.min(a.yol.length-2,Math.floor(u)),fr=clamp(u-i,0,1);pv=a.yol[i]+(a.yol[i+1]-a.yol[i])*fr;if(u>=a.yol.length-1){const v=a.yol[a.yol.length-1];S.an=null;S.p=v;if(v===f.son){S.okT=S.t;A.done()}else{S.yan={t:S.t};soyle(S,(f.sandik!=null&&f.sandik!==f.son?"Okti durduğu düğüme varamadı.":"Okti sandığa varamadı.")+" Kartları geriye doğru düşün.");A.fail()}}}
    if(S.yan&&!kil&&S.t-S.yan.t>170){S.yan=null;S.p=null}
    if(pv!=null){try{oktiCanvas(x,HX+28,Y(pv),38,ok?"wow":"happy",false,[])}catch(e){}}
    if(!ok)this.kut().forEach(b=>kutuCiz(x,b,b.d<0?"halka yukarı ▲":"halka aşağı ▼",14));
    kum(x,W,H-54,54);sprG(x,"hr_crab",24,H-10,32);balon(x,50,H-27,sozSec(S,ok,"Okti'nin yolunu buldun!","Okti hangi düğümden başladı? Halkayı oraya götür."),W-60)}};
function tdGun(r){const b1=ri(r,10,12),d1=ri(r,2,3),sandik=b1+d1,d2=ri(r,3,4),b2=b1-d2,a3=ri(r,2,3),c3=ri(r,1,2),b3=b2-a3-c3,u4=ri(r,2,3),k4=ri(r,1,Math.min(3,b3)),b4=b3-k4;
  const T=(bas,ad,sn,q,t,ip)=>{const son=bas+ad.reduce((a,b)=>a+b,0);return{bas,ad,son,sandik:sn,a:"tdal-"+bas+"-"+ad.join("."),t,q,hint:ip,ansTxt:"Okti "+bas+". düğümden başladı",celebMs:2600}};
  return[T(b1,[d1],sandik,"Okti halattan indi ve sandığa vardı. Hangi düğümden başladı? Halkayı oraya götür.","Geriye düşünme","Aşağı indiyse başlangıç daha yukarıdadır."),
    T(b2,[d2],sandik,"Okti o düğüme de yukarıdan inmişti. Ondan önce hangi düğümdeydi?","Geriye düşünme","Okti'nin durduğu yerden yukarı, kart kadar düğüm say."),
    T(b3,[a3,c3],sandik,"Oraya da iki inişle gelmişti. Kartları sondan başa düşün, başladığı düğümü bul.","İki adım geriye","Önce son kartı, sonra ilk kartı geri al."),
    T(b4,[-u4,u4+k4],sandik,"Daha da geriye git: Okti önce çıktı, sonra indi. Nereden başladı?","İki adım geriye","İnişi geri almak için çık, çıkışı geri almak için in."),
    T(ri(r,4,7),[ri(r,3,4),ri(r,3,4)],null,"Okti iki kez indi ve sandığa vardı. Nereden başladı?","İki adım geriye","Önce son kartı, sonra ilk kartı geri al.")]}
OYUN.tdal1={sinif:1,uret:tdGun,spec:F=>Object.assign({},TD,{bg:denizBg})};
try{G.balikagi.task="Balıkları say, ağa istenen kadar al";G.olcu.task="Kaç kabuk boyunda? Tahmin et, ölç";G.boy.task="Her balığı boyuna uyan yatağa yerleştir";G.denge.task="Altınları iki kefeye eşit paylaştır";G.mask1.task="Mercanın arkasındaki balıkları bul";G.tdal1.task="Geriye düşün, Okti'nin başladığı düğümü bul"}catch(e){}

// =====================================================================================
// 8) 3–4. SINIF OCAK AİLELERİ
// =====================================================================================
// ---- agla3, agla4 (Ağlara Ayır): sayılı balıklar iki ağa ayrılır. Turlar zincir: kural değişir, balıklar yerinde kalır.
const AG_K={3:{lo:100,hi:999,A:[["Çift",n=>n%2===0],["Tek",n=>n%2===1]],B:[["500'den büyük",n=>n>500],["Sonu 0",n=>n%10===0],["Yüzler basamağı 3",n=>Math.floor(n/100)===3],["Onlar basamağı 5",n=>Math.floor(n/10)%10===5],["400'den küçük",n=>n<400]]},
  4:{lo:10,hi:99,A:[["3'ün katı",n=>n%3===0],["4'ün katı",n=>n%4===0],["6'nın katı",n=>n%6===0]],B:[["Çift",n=>n%2===0],["5'in katı",n=>n%5===0],["50'den büyük",n=>n>50],["Tek",n=>n%2===1],["9'un katı",n=>n%9===0]]}};
const agReg=(n,a,b)=>(a[1](n)?1:0)+(b[1](n)?2:0);
function agGun(g){return function(r){const K=AG_K[g],all=[];for(let n=K.lo;n<=K.hi;n++)all.push(n);
  const kova=(a,b)=>{const q=[[],[],[],[]];all.forEach(n=>q[agReg(n,a,b)].push(n));return q},tam=(a,b)=>kova(a,b).every(q=>q.length>=2);
  let A,A2,B1,B2,ilk,ek;
  for(let d=0;d<300;d++){A=sec(r,K.A);A2=sec(r,K.A);B1=sec(r,K.B);B2=sec(r,K.B);if(A===A2||B1===B2||!tam(A,B1)||!tam(A,B2)||!tam(A2,B2))continue;
    const q=kova(A,B1);ilk=karis(r,[sec(r,q[0]),sec(r,q[1]),sec(r,q[2]),sec(r,q[3]),sec(r,q[ri(r,0,3)])]);if(new Set(ilk).size<5)continue;
    if(ilk.filter(n=>agReg(n,A,B1)!==agReg(n,A,B2)).length<2)continue;
    const q2=kova(A,B2);ek=[sec(r,q2[ri(r,0,3)]),sec(r,q2[ri(r,1,3)]),sec(r,q2[3])];const hep=ilk.concat(ek);if(new Set(hep).size<8)continue;
    const say=(a,b)=>{const c=[0,0,0,0];hep.forEach(n=>c[agReg(n,a,b)]++);return c};if(say(A,B2).some((v,i)=>v>(i?5:8))||say(A2,B2).some((v,i)=>v>(i?5:8)))continue;
    if(hep.filter(n=>agReg(n,A,B2)!==agReg(n,A2,B2)).length<3)continue;break}
  const T=(a,b,nums,bas,q,t,ip)=>{const reg=nums.map(n=>agReg(n,a,b));return{sets:[{lab:a[0],col:"#1c7ed6"},{lab:b[0],col:"#e8590c"}],nums,reg,bas,a:"ag-"+nums.map((n,i)=>n+":"+reg[i]).join(","),t,q,hint:ip,ansTxt:"Bütün balıklar doğru yerde",celebMs:2400}};
  const hep=ilk.concat(ek),c1=ilk.map(n=>agReg(n,A,B1)),c2=hep.map((n,i)=>i<5?agReg(n,A,B2):-1),c3=hep.map(n=>agReg(n,A,B2));
  const y=karis(r,all).slice(0,6);
  return[T(A,B1,ilk,ilk.map(()=>-1),"Her balığı sayısına uyan ağa koy. İkisine de uyan ortaya, hiçbirine uymayan dışarıya.","İki kural","Her sayı için iki soru sor: mavi ağa uyuyor mu? Turuncu ağa uyuyor mu?"),
    T(A,B2,ilk,c1,"Turuncu ağın kuralı değişti. Yeri yanlış kalan balıkları taşı.","Kural değişti","Yalnız turuncu ağın kuralına yeniden bak."),
    T(A,B2,hep,c2,"Üç yeni balık geldi. Onları da uydukları yere koy.","Yeni balıklar","Yeni sayılar için iki kuralı da sor."),
    T(A2,B2,hep,c3,"Şimdi mavi ağın kuralı değişti. Yanlış yerde kalanları taşı.","Kural değişti","Her balık için mavi ağın yeni kuralını sor."),
    T(A2,B1,y,y.map(()=>-1),"Balıkları ağlara ayır. Ortak olanlar ortada dursun.","İki kural","Her sayı için iki kuralı da sor.")]}}
const AG={W:380,H:378,cA:{x:138,y:126},cB:{x:242,y:126},R:90,
  yerler(S){const f=S.f,P=[],say={};f.nums.forEach((n,i)=>{const y=S.yer[i],k=say[y]=(say[y]||0)+1,j=k-1;let p;
      if(y===-1)p={x:36+j*44,y:298};else if(y===0)p={x:66+j*40,y:250};
      else{const cx=y===1?[74,108]:y===3?[174,206]:[272,306];p={x:cx[j%2],y:88+Math.floor(j/2)%3*38}}P.push(p)});return P},
  bolge(p){const dA=Math.hypot(p.x-this.cA.x,p.y-this.cA.y)<this.R,dB=Math.hypot(p.x-this.cB.x,p.y-this.cB.y)<this.R;if(dA||dB)return(dA?1:0)+(dB?2:0);if(p.y>226&&p.y<274)return 0;return null},
  init(f,S,A){A.c.noTheme=true;S.msg=null;S.yer=f.bas.slice();S.sel=null;S.gec=[];S.bad=null;S.okT=null;
    A.btn("↩ Geri al",()=>{if(S.locked||!S.gec.length)return;const g=S.gec.pop();S.yer[g[0]]=g[1];S.bad=null;S.sel=null});
    A.btn("Tamam",()=>{if(S.locked)return;S.sel=null;if(S.yer.some(v=>v<0)){soyle(S,"Bekleyen balık var. Hepsini bir yere koy.");return}
      const bad=[];S.yer.forEach((v,i)=>{if(v!==f.reg[i])bad.push(i)});if(!bad.length){S.okT=S.t;A.done();return}
      const i=bad[0],v=S.yer[i],t=f.reg[i],k=((v&1)!==(t&1))?0:1,ic=k?(v&2):(v&1);S.bad={t:S.t,L:bad};
      soyle(S,f.nums[i]+" sayısı “"+f.sets[k].lab+"” kuralına "+(ic?"uymuyor.":"da uyuyor."));A.fail()},"")},
  down(p,S,A){const f=S.f;if(S.locked)return;S.bad=null;const P=this.yerler(S);
    for(let i=0;i<P.length;i++){if(Math.abs(p.x-P[i].x)<19&&Math.abs(p.y-P[i].y)<19){S.sel=S.sel===i?null:i;ses("pop");return}}
    const b=this.bolge(p);if(b==null)return;if(S.sel==null){soyle(S,"Önce bir balığa dokun.");return}
    if(S.yer[S.sel]!==b){S.gec.push([S.sel,S.yer[S.sel]]);S.yer[S.sel]=b;ses("pop")}S.sel=null},
  draw(x,S,A){const f=S.f,W=A.W,H=A.H,ok=S.locked&&S.okT!=null,kil=kilitli(),R=this.R;if(S.bad&&!kil&&S.t-S.bad.t>200)S.bad=null;
    // dışarısı
    x.fillStyle="rgba(255,255,255,.14)";x.beginPath();x.roundRect(12,228,W-24,44,10);x.fill();x.save();x.setLineDash([5,4]);x.strokeStyle="rgba(255,255,255,.6)";x.lineWidth=1.5;x.stroke();x.restore();yaz(x,"dışarı",30,236,10,"#eaf6ff","800");
    // ağlar (elle çizim: halka + örgü)
    [[this.cA,f.sets[0]],[this.cB,f.sets[1]]].forEach(([c,st],k)=>{x.save();x.beginPath();x.arc(c.x,c.y,R,0,PI2);x.fillStyle="rgba(255,255,255,.10)";x.fill();x.clip();x.strokeStyle="rgba(255,255,255,.22)";x.lineWidth=1;for(let d=-R*2;d<=R*2;d+=14){x.beginPath();x.moveTo(c.x+d-R,c.y-R);x.lineTo(c.x+d+R,c.y+R);x.stroke();x.beginPath();x.moveTo(c.x+d+R,c.y-R);x.lineTo(c.x+d-R,c.y+R);x.stroke()}x.restore();
      x.strokeStyle=st.col;x.lineWidth=5;x.beginPath();x.arc(c.x,c.y,R,0,PI2);x.stroke();x.strokeStyle="rgba(255,255,255,.75)";x.lineWidth=1.5;x.setLineDash([3,7]);x.beginPath();x.arc(c.x,c.y,R,0,PI2);x.stroke();x.setLineDash([]);
      hap(x,st.lab,k?W-96:96,18,13,st.col,"#fff")});
    // balıklar
    const P=this.yerler(S);if(!S.px||S.px.length!==P.length)S.px=P.map(p=>({x:p.x,y:p.y}));
    f.nums.forEach((n,i)=>{const q=S.px[i];q.x+=(P[i].x-q.x)*.25;q.y+=(P[i].y-q.y)*.25;const kotu=S.bad&&S.bad.L.includes(i),sal=kotu?Math.sin(S.t/3)*3:0,zp=ok?-Math.abs(Math.sin((S.t-S.okT)/7+i))*5:Math.sin(S.t/22+i)*1.2;
      if(S.sel===i){x.fillStyle="rgba(255,216,92,.55)";x.beginPath();x.arc(q.x,q.y,20,0,PI2);x.fill()}
      spr(x,"hr_fish",q.x+sal,q.y-8+zp,28);hap(x,String(n),q.x+sal,q.y+13+zp,11,"#fff","#22314d");
      if(kotu){x.save();x.strokeStyle="#ffb020";x.lineWidth=2.5;x.setLineDash([4,3]);x.beginPath();x.arc(q.x,q.y,20,0,PI2);x.stroke();x.restore()}});
    serit(x,W,H,{h:54,soz:sozSec(S,ok,"Her balık doğru yerde!",S.sel!=null?"Şimdi gideceği yere dokun.":"Balığa, sonra yerine dokun."),mood:ok?"wow":"happy",hop:ok?S.t-S.okT:0})}};
[3,4].forEach(g=>{OYUN["agla"+g]={sinif:g,uret:agGun(g),spec:F=>Object.assign({},AG,{bg:denizBg})}});
try{G.agla3.task=G.agla4.task="Sayılı balıkları kurallarına göre ağlara ayır"}catch(e){}
// ---- ypus3, ypus4 (Pusula): şık yok; ibre çeyrek dönüşlerle çevrilir, Tamam'da balık ibrenin gösterdiği yöne yüzer. Turlar zincir.
const YP_Y=[["kuzey","kuzeyi"],["doğu","doğuyu"],["güney","güneyi"],["batı","batıyı"]];
function yp34(g){return function(r){let bas=ri(r,0,3);const D=g===4;
  const T=(fark,dug,q,t,ip)=>{const hedef=((bas+fark)%4+4)%4,f={bas,hedef,dug,harf:1,derece:D?1:0,a:"pus"+g+"-"+bas+hedef+fark,t,q:q(YP_Y[bas][1]),hint:ip,ansTxt:"İbre "+YP_Y[hedef][1]+" gösterdi, balık "+YP_H[hedef][1]+" ulaştı",celebMs:2600};bas=hedef;return f};
  return D?[T(1,[-1,1],y=>`İbre ${y} gösteriyor. İbreyi saat yönünde 90° döndür.`,"90° dönüş","Saat yönü: K → D → G → B."),
      T(2,[-1,1],y=>`Şimdi ibre ${y} gösteriyor. 180° döndür: balık nereye gider?`,"180° dönüş","180° iki tane 90° eder: tam karşı yöne bakar."),
      T(-3,[-1,1],y=>`İbre ${y} gösteriyor. Saat yönünün tersine 270° döndür.`,"270° dönüş","270° üç tane 90° eder. Kısa yolu da var."),
      T(1,[-1,1],y=>`İbre ${y} gösteriyor. Önce saat yönünde 180°, sonra tersine 90° döndür.`,"İki dönüş","İki dönüşü sırayla yap; ibrenin son yönüne bak."),
      T(-1,[-1,1],y=>`İbre ${y} gösteriyor. Saat yönünün tersine 90° döndür.`,"90° dönüş","Saatin tersi: K → B → G → D.")]
    :[T(1,[-1,1],y=>`İbre ${y} gösteriyor. İbreye saat yönünde çeyrek dönüş yaptır.`,"Çeyrek dönüş","Saat yönü: K → D → G → B."),
      T(2,[-1,1],y=>`Şimdi ibre ${y} gösteriyor. Yarım dönüş yaptır: balık nereye gider?`,"Yarım dönüş","Yarım dönüş iki çeyrek dönüştür: tam karşı yön."),
      T(-1,[-1,1],y=>`İbre ${y} gösteriyor. Saat yönünün tersine çeyrek dönüş yaptır.`,"Sola dönüş","Saatin tersi: K → B → G → D."),
      T(3,[1],y=>`İbre ${y} gösteriyor. Yalnız sağa dönerek üç çeyrek dönüş yaptır.`,"Üç çeyrek dönüş","Her dokunuş bir çeyrek dönüş: üç kez dön."),
      T(2,[-1],y=>`İbre ${y} gösteriyor. Yalnız sola dönerek yarım dönüş yaptır.`,"Yarım dönüş","İki çeyrek dönüş yarım dönüş eder.")]}}
[3,4].forEach(g=>{OYUN["ypus"+g]={sinif:g,uret:yp34(g),spec:F=>Object.assign({},YP,{bg:denizBg})}});
try{G.ypus3.task=G.ypus4.task="İbreyi döndür, balığı doğru yöne gönder"}catch(e){}
// =====================================================================================
// 9) KAYIT: tur verisi (dailyFacts) ve motorlar (ENGINES)
// =====================================================================================
// Takvim sırası tur verisinden (zorluk puanı) hesaplanıyor; yeni veriler günleri kaydırmasın diye Ocak sırası
// bu katman yüklenmeden önceki hâliyle sabitlenir (mtep 3/4 Ocak, dhata 1/3/2 Ocak, ddalga 2 Ocak, dyunus 3/2/3 Ocak, yunus 25 Ocak).
const SIRA={"1": ["kabarcik", "dkatla", "mtep1", "omer1", "aile1", "bbal1", "bhar1", "agla1", "halat1", "ypus1", "ksif1", "denge", "boy", "dboya", "mask1", "olcu", "dsudoku", "dyaris", "balikagi", "pbal1", "dboy", "dterazi", "iskel1", "toca1cubuk", "toca1geri", "kgemi1", "tdal1", "dhazine", "fkod1", "balikboy", "esles"], "2": ["dhata", "ddalga", "dyunus2", "mtep2", "omer2", "aile2", "mask2", "bbal2", "bhar2", "agla2", "halat2", "ypus2", "ksif2", "scub2", "pbal2", "dcetvel", "dsaat", "aile", "kgemi2", "iskel2", "incikutu", "inci", "dalgic", "tdal2", "yunus", "yengec", "dhafiza", "yunustf", "dsandik", "fkod2", "araba"], "3": ["dizi", "dyunus3", "dhata3", "mtep3", "omer3", "aile3", "bbal3", "bhar3", "agla3", "halat3", "ypus3", "ksif3", "scub3", "pbal3", "mask3", "tdal3", "akvaryum", "kgemi3", "dcboya", "iskel3", "blok", "labirent", "balinatf", "dcozum", "dkasa", "denizalti", "dtahmin", "fkod3", "mercanes", "veral", "sonar"], "4": ["mercankesir", "dhata4", "dyunus4", "mtep4", "omer4", "aile4", "mask4", "bbal4", "bhar4", "agla4", "halat4", "ypus4", "ksif4", "scub4", "pbal4", "dkesir", "dalan", "kgemi4", "hazinek", "iskel4", "dboya4", "dkasa4", "tdal4", "esit", "balikci", "dtahmin4", "fenertf", "fkod4", "dcozum4", "sagla", "kalan"]};
try{const _gf=gameForDate;gameForDate=function(k,grade){const x=_gf.apply(this,arguments);try{const g=+(grade||store.grade),S0=SIRA[g];if(S0&&S0.length===31&&String(k).slice(0,7)==="2027-01"&&x&&!x._hz){const id=S0[+String(k).slice(8,10)-1];if(id&&id!==x.id){const y=setFor(1,g).find(q=>q.id===id);if(y)return y}}}catch(e){}return x}}catch(e){zbErr("sıra",e)}
Z.SIRA=SIRA;
const _df=dailyFacts;
dailyFacts=function(grade,dateStr,gameId){
  try{if(benim(grade,dateStr,gameId)){try{CURDATE=dateStr}catch(_){}return turlar(+grade,String(dateStr),gameId)}}catch(e){zbErr("tur "+gameId,e);Z.kapali[gameId]=1}
  return _df.apply(this,arguments)};
Object.keys(OYUN).forEach(id=>{const eski=ENGINES[id];if(typeof eski!=="function")return;
  ENGINES[id]=function(area){
    let bizim=false;try{bizim=!Z.kapali[id]&&game&&Array.isArray(game.facts)&&game.facts.some(f=>f&&f._zb1===id)}catch(e){}
    if(bizim){try{const sp=guvenli(OYUN[id].spec(game.facts.filter(f=>f&&f._zb1===id)),id);return sbEngine(sp)(area)}
      catch(e){zbErr("motor "+id,e);Z.kapali[id]=1;try{area.innerHTML="";game.facts=dailyFacts2(store.grade,game.date,id)}catch(_){}}}
    return eski.call(this,area)}});
Z.OYUN=OYUN;
// ---- eski motoru koruyan küçük düzeltmeler (yalnız Ocak): çizimin üstüne ek, motor değişmez
function ustCiz(id,fn){const eski=ENGINES[id];if(typeof eski!=="function")return;ENGINES[id]=function(area){const r=eski.call(this,area);try{if(ocakMi(game.date)&&!Z.kapali[id]){const sp=window._kSpec;if(sp&&typeof sp.draw==="function"&&!sp._zb1Ust){const od=sp.draw;sp._zb1Ust=1;sp.draw=function(x,S,A){od.call(this,x,S,A);try{fn.call(this,x,S,A)}catch(e){if(!sp._zb1H){sp._zb1H=1;zbErr("üst "+id,e)}}}}}}catch(e){zbErr("üst "+id,e)}return r}}
// omer3, omer4: kutuya benzeyen sandık yerine altın hazine sandığı (yol tamamlanınca açılır)
["omer3","omer4"].forEach(id=>ustCiz(id,function(x,S,A){const G=this.geo(S.f,A),c=G.n-1,X=G.gx+c*G.bs+G.bs/2,Y=G.gy-S.st[c].length*G.bs;sandikCiz(x,X,Y,38,!!S.locked,S.t)}));
// halat3, halat4: yanlışta ipucu kutusu sayfayı ≈34 px aşağı iter; düğmeler 640'ın altına inmesin diye sahne o kadar pay bırakacak boyda çizilir
const PAY={halat3:40,halat4:40,bbal3:40,bbal4:40};Z.PAY=PAY;
try{const _fit=fitStage;fitStage=function(reset){const r0=_fit.apply(this,arguments);try{const id=game&&(game.id||(game.g&&game.g.id)),pay=PAY[id];if(pay&&ocakMi(game.date)&&innerHeight<760&&innerWidth<innerHeight){const c=[...document.querySelectorAll("#area canvas")].find(q=>q.offsetParent);if(c){const r=c.getBoundingClientRect(),alt=document.querySelector("#area").getBoundingClientRect().bottom+scrollY,tas=alt+pay-innerHeight;if(r.width&&tas>1){const tam=c.parentElement.getBoundingClientRect().width,nw=Math.max(Math.round(tam*.78),Math.floor((r.height-tas)*r.width/r.height));if(nw<r.width-1){c.style.width=nw+"px";c.style.marginInline="auto"}}}}}catch(e){}return r0}}catch(e){zbErr("pay",e)}
}catch(e){zbErr("katman",e)}
})();
