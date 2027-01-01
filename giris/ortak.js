/* Sayıgo okul: sunucuyla konuşma, öğrenci oturumu ve sonuç kuyruğu. Hem giriş sayfası hem oyun sayfası kullanır. */
const SY_OKUL=(()=>{"use strict";
const U="https://qnqatbaactsamurotxml.supabase.co",K="sb_publishable_diFvP6xx0vDiJlqi5ckU9w_oE4SEJ0Q",ILK="2027-01-01",SON="2027-01-31";
const oku=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}},yaz=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
/* ag: {hata:"ag"} internet yok ya da sunucu cevap vermedi */
async function iste(yol,govde,jeton,sure){const c=new AbortController(),t=setTimeout(()=>c.abort(),sure||15000);
  try{const h={apikey:K,"Content-Type":"application/json"};if(jeton)h.Authorization="Bearer "+jeton;const r=await fetch(U+yol,{method:"POST",headers:h,body:JSON.stringify(govde||{}),signal:c.signal});let j=null;try{j=await r.json()}catch(e){}return{kod:r.status,j}}
  catch(e){return{kod:0,j:null}}finally{clearTimeout(t)}}
async function kapi(ad,p,jeton){const r=await iste("/rest/v1/rpc/"+ad,p,jeton);if(r.kod===200&&r.j!==null)return r.j;if(r.kod===401)return{hata:"giris"};return{hata:r.kod===0||r.kod===408||r.kod===429||r.kod>=500?"ag":"istek",kod:r.kod}}
const OG="sayigo_ogr",KU="sayigo_kuyruk";
const bugunTR=()=>{try{return new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Istanbul"}).format(new Date())}catch(e){return new Date().toISOString().slice(0,10)}};
const sinir=d=>d<ILK?ILK:d>SON?SON:d;
/* --- öğrenci --- */
const ogr=()=>oku(OG);
async function ogrAl(anahtar){const r=await kapi("ok_ogrenci_ben",{p_anahtar:anahtar});if(r.hata)return r;const s={};(r.sonuclar||[]).forEach(q=>s[q.tarih]={p:q.puan,s:q.son_puan});
  (oku(KU)||[]).forEach(q=>{if(q.k===r.kimlik&&!s[q.tarih])s[q.tarih]={p:q.puan,s:q.puan}});
  const o={a:anahtar,k:r.kimlik,ad:r.ad,duzey:r.duzey,sinif:r.sinif,okul:r.okul,durum:r.durum,hal:r.hal,bugun:r.bugun,al:bugunTR(),s};yaz(OG,o);return o}
/* sunucunun günü esas; sayfa ertesi güne açık kalırsa cihazın günüyle ilerler */
const bugun=o=>{o=o||ogr();if(!o||!o.bugun)return bugunTR();const f=Math.round((new Date(bugunTR()+"T12:00:00Z")-new Date((o.al||o.bugun)+"T12:00:00Z"))/864e5);return new Date(new Date(o.bugun+"T12:00:00Z").getTime()+Math.max(0,f)*864e5).toISOString().slice(0,10)};
/* --- kuyruk: internet yoksa sonuç cihazda bekler, sonra gider --- */
let calisan=null;
/* aynı çocuk yeniden girdiyse bekleyen sonuçları yeni anahtarıyla gider; oturumu kapanan çocuğun sonucu silinmez, bekler */
async function gonder(){const son={gitti:0,kaldi:0,hata:""},gor=new Set();
  for(;;){const x=(oku(KU)||[]).find(z=>!gor.has(z.no));if(!x)break;gor.add(x.no);const o=ogr();if(o&&o.k===x.k&&x.d&&x.d!==o.duzey){yaz(KU,(oku(KU)||[]).filter(z=>z.no!==x.no));continue}const a=o&&o.k===x.k?o.a:x.a;
    const r=await kapi("ok_sonuc",{p_anahtar:a,p_tarih:x.tarih,p_oyun:x.oyun,p_puan:x.puan,p_sure:x.sure,p_veri:x.veri});
    if(r.hata==="ag"||r.hata==="bekle"){son.hata=r.hata;break}if(r.hata==="giris"){if(o&&o.k===x.k)son.hata="giris";continue}
    yaz(KU,(oku(KU)||[]).filter(z=>z.no!==x.no));if(r.hata)son.hata=r.hata;else son.gitti++}
  son.kaldi=(oku(KU)||[]).length;return son}
const bosalt=()=>calisan||(calisan=gonder().finally(()=>{calisan=null}));
function sonuc(x){const o=ogr();if(!o)return Promise.resolve({hata:"giris"});const q=oku(KU)||[];q.push(Object.assign({no:Date.now()+"-"+Math.random().toString(36).slice(2,8),a:o.a,k:o.k,d:o.duzey},x));yaz(KU,q.slice(-200));if(!o.s[x.tarih])o.s[x.tarih]={p:x.puan,s:x.puan};else o.s[x.tarih].s=x.puan;yaz(OG,o);return(calisan||Promise.resolve()).then(bosalt)}
async function ogrCik(){const o=ogr();await bosalt();yaz(OG,null);if(o)await kapi("ok_cik",{p_anahtar:o.a})}
const bekleyen=()=>{const o=ogr();return(oku(KU)||[]).filter(z=>o&&z.k===o.k).length};
addEventListener("online",()=>setTimeout(bosalt,800));
return{U,K,ILK,SON,oku,yaz,iste,kapi,ogr,ogrAl,ogrCik,bugun,bugunTR,sinir,sonuc,bosalt,bekleyen}})();
