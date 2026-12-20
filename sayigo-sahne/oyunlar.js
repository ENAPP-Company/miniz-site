(()=>{let EXT='.webp';
const DEG=()=>{EXT='.png';document.querySelectorAll('.oyun').forEach(o=>{const b=o.getAttribute('style')||'';o.setAttribute('style',b.replace(/oyunbg\/(\w+)\.webp/g,'oyunbg/$1.jpg'))});document.querySelectorAll('img[src$=".webp"]').forEach(im=>{im.src=im.src.replace(/\/ay\/(\w+)\.webp$/,'/ay/$1.jpg').replace(/\/sp\/(\w+)\.webp$/,'/sp/$1.png')})};
(window.WEBPOK||Promise.resolve(true)).then(ok=>{if(!ok)DEG()});

const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),K=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const OV=['Aferin!','Harika!','Süpersin!','Bravo!','Çok güzel!'];
const E=(t,c,p,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;if(p)p.appendChild(e);return e};
const IMG=(k,c,p,st)=>{const e=E('img','spr '+(c||''),p);e.src='sp/'+k+EXT;e.alt='';e.draggable=false;if(st)Object.assign(e.style,st);return e};
const ZEMIN=(st,renk,h)=>{const z=E('div','zemin',st);z.style.background=renk;z.style.height=h+'%';return z};
function ucur(el,hedef,ms=600,sonra){const a=el.getBoundingClientRect(),b=hedef.getBoundingClientRect();const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height*.3-(a.top+a.height/2);
 el.style.pointerEvents='none';el.style.zIndex=9;el.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${dx*.5}px,${dy*.5-70}px) scale(.85)`,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.45)`,opacity:.2}],{duration:ms,easing:'ease-in',fill:'forwards'}).onfinish=()=>{sonra&&sonra()}}
function zipla(el){el.animate([{transform:'none'},{transform:'translateY(-12%) scale(1.05,.95)'},{transform:'none'}],{duration:450,easing:'cubic-bezier(.3,1.6,.5,1)'})}
function salla(el){el.animate([{transform:'translateX(0)'},{transform:'translateX(-8px)'},{transform:'translateX(8px)'},{transform:'none'}],{duration:350})}
function damla(st,el,renk){const r=el.getBoundingClientRect(),s=st.getBoundingClientRect();for(let j=0;j<7;j++){const d=E('i','damla',st);d.style.background=renk||'#7fd3ff';d.style.left=(r.left-s.left+r.width/2)+'px';d.style.top=(r.top-s.top+r.height*.15)+'px';
 d.animate([{transform:'translate(-50%,0) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${R(-45,45)}px),${R(-60,-25)}px) scale(.4)`,opacity:0}],{duration:R(450,700),easing:'ease-out'}).onfinish=()=>d.remove()}}
function sec(api,secenek,dogru,soru){api.soru(soru);const r=E('div','secenekler',api.st);K([...new Set(secenek)]).forEach(v=>{const b=E('button','sbtn',r,v);b.onclick=()=>{if(api.bitti)return;if(v==dogru){b.classList.add('ok');api.kazan()}else{salla(b);api.yanlis()}}});return r}
const YILDIZ=c=>`<svg viewBox="0 0 100 100"><path d="M50 6 C54 6 56 30 62 36 C68 42 94 40 95 45 C96 50 74 60 72 68 C70 76 80 96 75 98 C70 100 56 84 50 84 C44 84 30 100 25 98 C20 96 30 76 28 68 C26 60 4 50 5 45 C6 40 32 42 38 36 C44 30 46 6 50 6Z" fill="${c}" stroke="#c4472a" stroke-width="3"/><g fill="#fff" opacity=".7"><circle cx="50" cy="30" r="3"/><circle cx="50" cy="50" r="4"/><circle cx="30" cy="48" r="3"/><circle cx="70" cy="48" r="3"/><circle cx="38" cy="70" r="3"/><circle cx="62" cy="70" r="3"/></g></svg>`;

const OY=[
// 1 Ocak – renkli balık yakala
(st,api)=>{const RK=[['mavi','balik_mavi'],['kırmızı','balik_kirmizi'],['yeşil','balik_yesil'],['sarı','balik_sari']];const H=K(RK);const hedef=H[0];const n=R(2,3);
 api.soru(`${n} ${hedef[0]} balık yakala!`);
 IMG('denizanasi','suslu jel',st);IMG('yengec','suslu yengec',st);IMG('denizyildizi','suslu yildizS',st);
 const kk=E('div','kova-kutu',st);const kova=IMG('kova','kova',kk);const ic=E('div','kova-ic',kk);E('div','su',kk);const sy=E('div','rozet',st,'0 / '+n);let c=0;
 const liste=K([...Array(n).fill(hedef),H[1],H[2],H[3],H[1+R(0,2)]]);
 liste.forEach((h,i)=>{const f=IMG(h[1],'balik',st,{top:(6+i*9)+'%',animationDuration:(9+Math.random()*4)+'s',animationDelay:(-Math.random()*11)+'s'});
  f.onpointerdown=()=>{if(api.bitti||f.dataset.k)return;if(h!==hedef){salla(f);api.yanlis(`Bu balık ${h[0]}! ${hedef[0][0].toUpperCase()+hedef[0].slice(1)} balıkları yakala.`);return}
   f.dataset.k=1;c++;sy.textContent=c+' / '+n;api.mesaj('');f.getAnimations().forEach(a=>a.pause());
   ucur(f,ic,650,()=>{f.remove();zipla(kk);damla(st,ic);const m=IMG(h[1],'mini',ic,{left:([30,4,56][(c-1)%3])+'%'});m.animate([{transform:'translateY(-60%)'},{transform:'none'}],{duration:350,easing:'ease-out'});if(c==n)setTimeout(api.kazan,300)})}})},
// 2 Şubat – yuva ve yumurtalar
(st,api)=>{const n=R(3,4);api.soru('Anne dinozorun yuvasındaki yumurtalara dokun, çatlasınlar!');
 IMG('dino_anne','anne',st);const yv=E('div','yuva',st);IMG('yuva','yv-arka',yv);const ic=E('div','yuva-ic',yv);IMG('yuva_on','yv-on',yv);
 let c=0;
 for(let i=0;i<n;i++){const e=IMG('dino_yumurta','yum',ic,{left:(51+(i-(n-1)/2)*17)+'%'});
  e.onpointerdown=()=>{if(e.dataset.k)return;e.dataset.k=1;e.animate([{transform:'translateX(-50%) rotate(0)'},{transform:'translateX(-50%) rotate(-14deg)'},{transform:'translateX(-50%) rotate(14deg)'},{transform:'translateX(-50%) rotate(0)'}],{duration:420}).onfinish=()=>{e.src='sp/dino_yavru'+EXT;e.classList.add('yavru');zipla(e);c++;if(c==n)setTimeout(()=>sec(api,[n-1,n,n+1],n,'Yuvadan kaç yavru çıktı?').classList.add('yukari'),700)}}}},
// 3 Mart – örüntü
(st,api)=>{const P=K([['koyun','horoz'],['inek','koyun'],['horoz','inek']])[0];api.soru('Sırada hangi hayvan gelir?');
 const r=E('div','oruntu',st);for(let i=0;i<4;i++){const h=E('div','hucre',r);IMG(P[i%2],'',h)}const bos=E('div','hucre bos',r,'?');
 const s2=E('div','secenekler',st);
 K(['koyun','horoz','inek']).forEach(k=>{const b=E('button','sbtn resim',s2);IMG(k,'',b);b.onclick=()=>{if(api.bitti)return;if(k==P[0]){bos.textContent='';bos.classList.remove('bos');IMG(k,'',bos);zipla(bos);b.classList.add('ok');api.kazan()}else{salla(b);api.yanlis()}}})},
// 4 Nisan – balonlar
(st,api)=>{const n=R(3,6);api.soru('Balonlara iyi bak! Birazdan uçup gidecekler.');
 const RN=K(['kirmizi','sari','mavi','yesil','mor','turuncu']);const B=[];const svg=E('div','iplar',st);let ip='';const KZ=[];
 for(let i=0;i<n;i++){const x=50+(i-(n-1)/2)*(76/n);const t=24+(i%2)*4;const b=IMG('balon_'+RN[i],'balon',st,{left:x+'%',top:t+'%'});b._t=t;B.push(b);
  ip+=`<line x1="${x}" y1="${t+29}" x2="${x}" y2="70" stroke="#f4f0e6" stroke-width=".45"/>`;const k=E('div','kazik',st);k.style.left=x+'%';KZ.push(k);
  b.animate([{opacity:0,top:'100%'},{opacity:1,top:t+'%'}],{duration:700,delay:i*120,fill:'backwards',easing:'cubic-bezier(.3,1.2,.5,1)'})}
 svg.innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none">${ip}</svg>`;
 setTimeout(()=>{api.soru('Balonlar uçuyor!');svg.remove();KZ.forEach(k=>k.remove());
  B.forEach((b,i)=>{b.animate([{top:b._t+'%'},{top:'-60%'}],{duration:2200+i*150,easing:'ease-in',fill:'forwards'})});
  setTimeout(()=>sec(api,[n-1,n,n+1],n,'Kaç balon vardı?'),2600)},3400)},
// 5 Mayıs – kule
(st,api)=>{const n=R(2,5);api.soru(n+' katlı bir kule yap! Kat ekle ya da çıkar, sonra Tamam.');
 E('div','tabela',st,n+' katlı kule');const ku=E('div','kule',st);E('div','temel',ku);const cati=IMG('cati','cati',ku);
 const C=['#ff7a59','#ffc928','#4fc3f7','#7cd36b','#b48cff','#ff9a3c','#5ad1c8','#f78fd0','#ff5a7a'];let h=0;
 const ek=()=>{if(api.bitti)return;if(h>=6){salla(ku);api.yanlis('Kule daha fazla yükselemez!');return}const k=document.createElement('img');k.src='sp/kat'+EXT;k.className='kat';k.style.filter=`hue-rotate(${[0,150,260,90,320,40,200][h%7]}deg)`;ku.insertBefore(k,cati);k.animate([{transform:'translateY(-200%)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.3,1.3,.5,1)'});h++};
 const cik=()=>{if(api.bitti||!h)return;ku.querySelectorAll('.kat')[h-1].remove();h--};
 const tus=E('div','kuletus',st);E('button','sbtn kucuk',tus,'＋ Kat ekle').onclick=ek;E('button','sbtn kucuk',tus,'－ Kat çıkar').onclick=cik;
 const t=E('button','sbtn kucuk tamam2',tus,'Tamam ✓');t.onclick=()=>{if(api.bitti)return;if(h==n){zipla(ku);api.kazan()}else{salla(ku);api.yanlis(h<n?'Kule daha kısa, kat ekle!':'Kule çok yüksek, kat çıkar!')}}},
// 6 Haziran – deniz yıldızı topla
(st,api)=>{const a=R(1,4),b=R(1,4);api.soru(`Deniz yıldızlarını kovaya topla: ${a} + ${b}`);
 const kova=IMG('kova','kova2',st);E('div','golge',st).style.cssText='left:38%;bottom:5%;width:24%';let c=0;
 const grup=(adet,sol)=>{const g=E('div','grup '+(sol?'sol':'sag'),st);for(let i=0;i<adet;i++){const y=IMG(sol?'denizyildizi':'denizyildizi_pembe','yildiz',g);
  y.onpointerdown=()=>{if(y.dataset.k)return;y.dataset.k=1;c++;ucur(y,kova,550,()=>{y.style.visibility='hidden';zipla(kova)});if(c==a+b)setTimeout(()=>sec(api,[a+b-1,a+b,a+b+1],a+b,`${a} + ${b} kaç eder?`).classList.add('yukari'),700)}}};
 grup(a,1);grup(b,0)},
// 7 Temmuz – penaltı
(st,api)=>{const N=5,kac=R(1,2);const miss=K([0,1,2,3,4]).slice(0,kac);let at=0,gol=0;api.soru('Kaleye dokun, Okti penaltı atsın! 5 atış var.');
 const k=E('div','kale',st);IMG('kale','',k);
 const okt=E('img','vurucu',st);okt.src='sp/okti_temmuz.svg';const top=IMG('top','top',st);const skor=E('div','skor',st);const ck=[];for(let i=0;i<N;i++)ck.push(E('i','',skor));
 const T0={left:46.5,top:54,w:7};const yer=()=>{top.style.left=T0.left+'%';top.style.top=T0.top+'%';top.style.width=T0.w+'%'};yer();
 const vur=(x,y,w,ms)=>new Promise(r=>{const a0={left:top.style.left,top:top.style.top,width:top.style.width};top.animate([a0,{left:x+'%',top:y+'%',width:w+'%'}],{duration:ms,easing:'ease-out',fill:'forwards'}).onfinish=()=>{top.getAnimations().forEach(a=>a.commitStyles&&a.commitStyles());top.getAnimations().forEach(a=>a.cancel());top.style.left=x+'%';top.style.top=y+'%';top.style.width=w+'%';r()}});
 k.onpointerdown=async e=>{if(api.bitti||at>=N||top.dataset.u)return;top.dataset.u=1;const sr=st.getBoundingClientRect(),kr=k.getBoundingClientRect();const isM=miss.includes(at);
  const px=(e.clientX-sr.left)/sr.width*100,kl=(kr.left-sr.left)/sr.width*100,kw=kr.width/sr.width*100,kt=(kr.top-sr.top)/sr.height*100,kh=kr.height/sr.height*100;
  okt.animate([{transform:'rotate(0)'},{transform:'rotate(-12deg) translateX(8%)'},{transform:'rotate(0)'}],{duration:350});await new Promise(r=>setTimeout(r,180));
  if(isM){const sag=px>kl+kw/2;const dx=sag?kl+kw-1.2:kl+1.2;await vur(dx-2,kt+kh*.35,3.6,420);api.mesaj('Direğe çarptı!');await vur(dx+(sag?8:-12),kt+kh*.9,4,450)}
  else{const gx=Math.min(kl+kw-8,Math.max(kl+4,px-2)),gy=kt+kh*(.25+Math.random()*.4);await vur(gx,gy,3.4,480);api.mesaj('GOL! ⚽')}
  ck[at].textContent=isM?'✗':'⚽';ck[at].className=isM?'kacti':'gol';at++;if(!isM)gol++;
  await new Promise(r=>setTimeout(r,500));top.style.opacity=0;yer();top.style.opacity=1;delete top.dataset.u;
  if(at==N){api.mesaj('');top.style.display='none';sec(api,[gol-1,gol,gol+1].filter(v=>v>=0),gol,`5 atıştan ${kac} tanesi direğe çarptı. Kaç gol oldu?`)}}},
// 8 Ağustos – kürsü
(st,api)=>{api.soru('Önce en küçük kupaya dokun! Küçük kupa alçak basamağa, büyük kupa en yükseğe.');
 const ks=E('div','kursu',st,'<svg viewBox="0 0 300 170"><defs><linearGradient id="au" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#f2b705"/></linearGradient><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7fb"/><stop offset="1" stop-color="#b9c4d2"/></linearGradient><linearGradient id="br" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3b27a"/><stop offset="1" stop-color="#c9773a"/></linearGradient></defs><path d="M0,164 L300,164 L300,170 L0,170Z" fill="#c0392b"/><g><path d="M4,102 L102,102 L102,164 L4,164Z" fill="url(#br)"/><path d="M10,94 L108,94 L102,102 L4,102Z" fill="#f8cfa6"/><circle cx="53" cy="133" r="17" fill="#fff" fill-opacity=".85"/><text x="53" y="141" font-size="24" font-weight="800" text-anchor="middle" fill="#a0592a" font-family="Baloo2,sans-serif">3</text></g><g><path d="M102,64 L200,64 L200,164 L102,164Z" fill="url(#ag)"/><path d="M108,56 L206,56 L200,64 L102,64Z" fill="#ffffff"/><circle cx="151" cy="112" r="19" fill="#fff" fill-opacity=".85"/><text x="151" y="121" font-size="26" font-weight="800" text-anchor="middle" fill="#6b7a8c" font-family="Baloo2,sans-serif">2</text></g><g><path d="M200,26 L296,26 L296,164 L200,164Z" fill="url(#au)"/><path d="M206,18 L300,18 L296,26 L200,26Z" fill="#fff4c2"/><circle cx="248" cy="86" r="21" fill="#fff" fill-opacity=".85"/><text x="248" y="96" font-size="28" font-weight="800" text-anchor="middle" fill="#b8860b" font-family="Baloo2,sans-serif">1</text><path d="M248,40 l5,10 11,1 -8,7 3,11 -11,-6 -11,6 3,-11 -8,-7 11,-1z" fill="#fff"/></g></svg>');const cim=E('div','cim',st);
 const Y=[[1.5,34,56],[34,66.5,33],[66.5,98.5,11]].map(([l,r,t])=>{const d=E('div','basamak',ks);d.style.cssText=`left:${l}%;width:${r-l}%;bottom:${100-t}%`;return d});let sira=0;
 K([0,1,2]).forEach(i=>{const t=IMG('kupa','kupa',cim,{width:(20+i*9)+'%'});t.onpointerdown=()=>{if(api.bitti)return;if(i==sira){t.style.visibility='hidden';const y=IMG('kupa','kupa yer',Y[sira],{width:(40+i*12)+'%'});zipla(y);sira++;if(sira==3)api.kazan();else api.mesaj(sira==1?'Şimdi ortanca kupa!':'Şimdi en büyük kupa!')}else{salla(t);api.yanlis(sira==0?'Önce en küçük kupa!':sira==1?'Şimdi ortanca kupa!':'Şimdi en büyük kupa!')}}})},
// 9 Eylül – şekil yapbozu
(st,api)=>{const S={ucgen:'<polygon points="50,6 94,92 6,92"/>',kare:'<rect x="8" y="8" width="84" height="84" rx="6"/>',daire:'<circle cx="50" cy="50" r="44"/>',yildiz:'<polygon points="50,4 62,38 98,38 69,59 80,94 50,73 20,94 31,59 2,38 38,38"/>'};const C={ucgen:'#ff8a1a',kare:'#2f9be8',daire:'#44b649',yildiz:'#f2b705'};
 const ks=K(Object.keys(S)).slice(0,3);api.soru('Şekilleri sürükle, aynı şeklin yerine bırak!');
 E('div','ayak sol',st);E('div','ayak sag',st);const tahta=E('div','tahta',st);const tepsi=E('div','yerde',st);let ok=0;const Y={};
 ks.forEach(k=>{Y[k]=E('div','yer',tahta,`<svg viewBox="0 0 100 100" class="silu">${S[k]}</svg>`)});
 K(ks).forEach(k=>{const p=E('div','parca',tepsi,`<svg viewBox="0 0 100 100" style="fill:${C[k]}">${S[k]}</svg>`);let sx,sy;
  p.onpointerdown=e=>{if(p.dataset.ok||api.bitti)return;p.setPointerCapture(e.pointerId);sx=e.clientX;sy=e.clientY;p.classList.add('tut')};
  p.onpointermove=e=>{if(!p.classList.contains('tut'))return;p.style.transform=`translate(${e.clientX-sx}px,${e.clientY-sy}px) scale(1.08)`};
  p.onpointerup=p.onpointercancel=()=>{if(!p.classList.contains('tut'))return;p.classList.remove('tut');const pr=p.getBoundingClientRect(),cx=pr.left+pr.width/2,cy=pr.top+pr.height/2;let hit=null;
   for(const kk of ks){const r=Y[kk].getBoundingClientRect();if(cx>r.left&&cx<r.right&&cy>r.top&&cy<r.bottom)hit=kk}
   if(hit==k){p.dataset.ok=1;p.style.transform='';Y[k].innerHTML=p.innerHTML;Y[k].classList.add('dolu');p.style.visibility='hidden';zipla(Y[k]);ok++;if(ok==3)api.kazan()}
   else{p.animate([{transform:p.style.transform||'none'},{transform:'none'}],{duration:250});p.style.transform='';if(hit)api.yanlis('Bu şekil oraya olmaz!')}}})},
// 10 Ekim – sepetle yaprak yakala
(st,api)=>{const n=R(3,5);api.soru(`Sepeti sağa sola kaydır, düşen ${n} yaprağı sepete topla!`);
 const sep=E('div','sepet',st);IMG('sepet','',sep);const sic=E('div','sepet-ic',sep);E('span','ok-ip',sep,'◀ ▶');const sy=E('div','rozet',st,'0 / '+n);let c=0,dur=false,sx=50;
 const tasi=e=>{if(api.bitti)return;const r=st.getBoundingClientRect();sx=Math.max(14,Math.min(70,(e.clientX-r.left)/r.width*100));sep.style.left=sx+'%';sep.classList.add('oynadi')};
 st.onpointerdown=e=>{tasi(e)};st.onpointermove=e=>{if(e.buttons||e.pointerType=='touch')tasi(e)};
 const L=[];let son=0,onc=0;
 const dongu=now=>{if(dur||!st.isConnected)return;const dt=onc?Math.min(.05,(now-onc)/1000):0;onc=now;const W=st.clientWidth,Hh=st.clientHeight;
  if(now-son>1100&&L.length<2){son=now;const l=IMG(['yaprak_turuncu','yaprak_sari','yaprak_kirmizi'][R(0,2)],'yaprak',st);let xx;do{xx=R(16,68)}while(Math.abs(xx-sx)<20);l._x=xx;l._y=-12;l._v=26+Math.random()*8;l._r=R(-60,60);l._w=Math.random()*6;L.push(l)}
  for(let i=L.length-1;i>=0;i--){const l=L[i];l._y+=l._v*dt;l._r+=50*dt;const x2=l._x+Math.sin(now/450+l._w)*1.5;
   l.style.transform=`translate(${(x2/100*W-W*.045).toFixed(1)}px,${(l._y/100*Hh).toFixed(1)}px) rotate(${l._r.toFixed(0)}deg)`;
   if(l._y>52&&l._y<66&&Math.abs(x2-sx)<11){L.splice(i,1);l.remove();c++;sy.textContent=c+' / '+n;
     const m=IMG(['yaprak_turuncu','yaprak_sari','yaprak_kirmizi'][c%3],'ici',sic,{left:(8+((c*23)%62))+'%',transform:`rotate(${R(-70,70)}deg)`});m.animate([{transform:'translateY(-120%)'},{transform:m.style.transform}],{duration:260,easing:'ease-in'});
     if(c==n){dur=true;setTimeout(api.kazan,250)}}
   else if(l._y>90){L.splice(i,1);l.remove()}}
  requestAnimationFrame(dongu)};requestAnimationFrame(dongu);api.dur=()=>dur=true},
// 11 Kasım – onar onar
(st,api)=>{const b=R(1,3)*10,seq=[b,b+10,b+20,b+30],mi=R(1,3);
 const ys=E('div','duraklar',st);seq.forEach((v,i)=>{if(i)E('span','ok10',ys,'+10 →');E('div','durak',ys,i==mi?'?':String(v))});
 IMG('rampa','rampa',st);const rk=IMG('roket','roket',st);
 sec(api,[seq[mi]-10,seq[mi],seq[mi]+10].filter(v=>v>0),seq[mi],'Roket onar onar sayıyor! Soru işaretinin yerine hangi sayı gelir?');
 api.kazanEk=()=>{const d=ys.querySelectorAll('.durak')[mi];d.textContent=seq[mi];d.classList.add('dolu');rk.animate([{transform:'none'},{transform:'translateY(-90vh)'}],{duration:1500,easing:'ease-in',fill:'forwards'})}},
// 12 Aralık – ikişer ikişer
(st,api)=>{const n=R(3,4);api.soru('Kardan adam çiftlerine soldan başlayarak dokun, ikişer ikişer say!');
 const r=E('div','ciftler',st);let c=0;
 for(let i=0;i<n;i++){const g=E('div','cift',r);E('div','golge2',g);IMG('kardanadam','',g);IMG('kardanadam','',g);const e=E('span','etk',g);
  g.onpointerdown=()=>{if(api.bitti||g.dataset.k)return;if(i!=c){salla(r.children[c]);api.mesaj('Soldan başla!');return}g.dataset.k=1;g.classList.add('sayildi');c++;api.mesaj('');
   if(c<n){e.textContent=c*2;zipla(g)}else{e.textContent='?';sec(api,[n*2-1,n*2,n*2+2],n*2,'Son çiftte sayı kaç oldu?');api.kazanEk=()=>{e.textContent=n*2}}}}}
];
document.querySelectorAll('.oyun').forEach(kutu=>{const i=+kutu.dataset.g,h3=kutu.querySelector('h3'),st=kutu.querySelector('.sahne'),so=kutu.querySelector('.sonuc'),tk=kutu.querySelector('.tekrar'),ok=kutu.querySelector('.ok-okti');
 ok.src='sp/okti_'+['ocak','subat','mart','nisan','mayis','haziran','temmuz','agustos','eylul','ekim','kasim','kis'][i]+'.svg';if(i==6)ok.style.display='none';
 function kur(){st.querySelectorAll(':scope>*:not(.ok-okti)').forEach(e=>e.remove());st.onpointerdown=st.onpointermove=null;so.textContent='';tk.hidden=true;
  const api={st,bitti:false,soru:t=>h3.textContent=t,mesaj:t=>so.textContent=t,
   kazan(){if(api.bitti)return;api.bitti=true;api.dur&&api.dur();api.kazanEk&&api.kazanEk();so.textContent=OV[Math.random()*5|0]+' 🎉';tk.hidden=false;zipla(ok);konfeti(st)},
   yanlis(t){so.textContent=t||'Bir daha dene! 💪';salla(ok)}};kutu._api=api;OY[i](st,api)}
 tk.onclick=()=>{kutu._api&&kutu._api.dur&&kutu._api.dur();kur()};
 const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();kur()}},{threshold:.3});io.observe(kutu)});
const ON=['balik_mavi','balik_kirmizi','balik_yesil','balik_sari','denizanasi','yengec','denizyildizi','kova','dino_anne','yuva','yuva_on','dino_yumurta','dino_yavru','koyun','horoz','inek','balon_kirmizi','balon_sari','balon_mavi','balon_yesil','balon_mor','balon_turuncu','kat','cati','denizyildizi_pembe','kale','top','kupa','kursu','tahta','yaprak_turuncu','yaprak_sari','yaprak_kirmizi','sepet','roket','rampa','gezegen','kardanadam'];
 const BG=['ocak','subat','mart','nisan','mayis','haziran','temmuz','agustos','eylul','ekim','kasim','aralik'];
 setTimeout(()=>{const q=[...BG.map(b=>'oyunbg/'+b+(EXT=='.png'?'.jpg':'.webp')),...ON.map(k=>'sp/'+k+EXT)];let i=0;const yuk=()=>{if(i>=q.length)return;const im=new Image();im.onload=im.onerror=yuk;im.src=q[i++]};yuk();yuk();yuk()},2500);
function konfeti(st){const C=['#ff5a7a','#ffc928','#4fc3f7','#7cd36b','#b48cff'];for(let j=0;j<26;j++){const p=E('i','konf',st);p.style.background=C[j%5];p.style.left=R(10,90)+'%';
 p.animate([{transform:'translateY(0) rotate(0)',opacity:1},{transform:`translate(${R(-60,60)}px,${R(160,300)}px) rotate(${R(-400,400)}deg)`,opacity:0}],{duration:R(900,1500),easing:'ease-out'}).onfinish=()=>p.remove()}}
})();
