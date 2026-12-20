(()=>{
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),K=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const OV=['Aferin!','Harika!','Süpersin!','Bravo!','Çok güzel!'];
const E=(t,c,p,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;if(p)p.appendChild(e);return e};
const IMG=(k,c,p,st)=>{const e=E('img','spr '+(c||''),p);e.src='sp/'+k+'.png';e.alt='';e.draggable=false;if(st)Object.assign(e.style,st);return e};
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
// 1 Ocak – balık yakala
(st,api)=>{const n=R(2,4);api.soru(n+' balık yakala! Yüzen balıklara dokun.');ZEMIN(st,'linear-gradient(#f6dfa6,#e8c47e)',16);
 const kk=E('div','kova-kutu',st);const ic=E('div','kova-ic',kk);const kova=IMG('hr_bucket','kova',kk);const sy=E('div','rozet',st,'0 / '+n);let c=0;
 const renk=[0,50,130,200,280,320];
 for(let i=0;i<6;i++){const f=IMG(i%2?'hr_tropical_fish':'hr_fish','balik',st,{top:(8+i*9)+'%',filter:`hue-rotate(${renk[i]}deg) saturate(1.3)`,animationDuration:(8+Math.random()*4)+'s',animationDelay:(-Math.random()*10)+'s'});
  f.onpointerdown=()=>{if(api.bitti||f.dataset.k)return;f.dataset.k=1;c++;sy.textContent=c+' / '+n;f.getAnimations().forEach(a=>a.pause());
   ucur(f,kova,650,()=>{f.remove();zipla(kova);damla(st,kova);IMG(i%2?'hr_tropical_fish':'hr_fish','mini',ic,{filter:`hue-rotate(${renk[i]}deg) saturate(1.3)`,left:(8+(c-1)*24)+'%'});if(c==n)setTimeout(api.kazan,300)})}}},
// 2 Şubat – yuva ve yumurtalar
(st,api)=>{const n=R(3,5);api.soru('Anne dinozorun yuvasındaki yumurtalara dokun, çatlasınlar!');ZEMIN(st,'linear-gradient(#9fd36b,#74b84a)',30);
 const anne=IMG('dino_g','anne',st);E('div','golge',st).style.cssText='left:5%;bottom:12%;width:34%';
 const yv=E('div','yuva',st);E('div','yuva-arka',yv);const ic=E('div','yuva-ic',yv);
 E('div','yuva-on',yv,'<svg viewBox="0 0 200 70" preserveAspectRatio="none"><path d="M2,8 Q100,44 198,8 L190,40 Q100,82 10,40Z" fill="#9a6631"/><g stroke="#6b4219" stroke-width="3" fill="none" stroke-linecap="round"><path d="M12,22 Q60,40 110,36"/><path d="M40,46 Q100,58 170,34"/><path d="M90,30 Q150,34 192,14"/><path d="M8,12 Q40,30 70,30"/><path d="M130,52 Q160,46 186,30"/></g><g stroke="#c58f4d" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M20,30 Q70,48 120,44"/><path d="M80,52 Q130,52 176,26"/></g></svg>');
 let c=0;const D=['dino_o','dino_b','dino_p','dino_o','dino_b'];
 for(let i=0;i<n;i++){const e=IMG('hr_egg','yum',ic,{left:(50+(i-(n-1)/2)*(80/n))+'%'});
  e.onpointerdown=()=>{if(e.dataset.k)return;e.dataset.k=1;e.animate([{transform:'translateX(-50%) rotate(0)'},{transform:'translateX(-50%) rotate(-14deg)'},{transform:'translateX(-50%) rotate(14deg)'},{transform:'translateX(-50%) rotate(0)'}],{duration:420}).onfinish=()=>{e.src='sp/'+D[i]+'.png';e.classList.add('yavru');zipla(e);c++;if(c==n)setTimeout(()=>sec(api,[n-1,n,n+1],n,'Yuvadan kaç yavru çıktı?').classList.add('yukari'),700)}}}},
// 3 Mart – örüntü
(st,api)=>{const P=K([['hr_ewe','hr_rooster'],['hr_cow','hr_ewe'],['hr_rooster','hr_cow']])[0];api.soru('Sırada hangi hayvan gelir?');ZEMIN(st,'linear-gradient(#a8dc78,#7cc052)',34);
 const r=E('div','oruntu',st);for(let i=0;i<4;i++){const h=E('div','hucre',r);IMG(P[i%2],'',h)}const bos=E('div','hucre bos',r,'?');
 const s2=E('div','secenekler',st);
 K(['hr_ewe','hr_rooster','hr_cow']).forEach(k=>{const b=E('button','sbtn resim',s2);IMG(k,'',b);b.onclick=()=>{if(api.bitti)return;if(k==P[0]){bos.textContent='';bos.classList.remove('bos');IMG(k,'',bos);zipla(bos);b.classList.add('ok');api.kazan()}else{salla(b);api.yanlis()}}})},
// 4 Nisan – balonlar
(st,api)=>{const n=R(3,6);api.soru('Balonlara iyi bak! Birazdan uçup gidecekler.');ZEMIN(st,'linear-gradient(#a8dc78,#7cc052)',22);
 const H=[0,40,95,150,200,260,310];const B=[];const svg=E('div','iplar',st);let ip='';
 for(let i=0;i<n;i++){const x=50+(i-(n-1)/2)*(78/n);const b=IMG('hr_balloon','balon',st,{left:x+'%',filter:`hue-rotate(${H[i]}deg)`});B.push(b);ip+=`<line x1="${x}" y1="${36+(i%2)*6}" x2="${x}" y2="88" stroke="#fff" stroke-width=".5"/>`;
  b.style.top=(18+(i%2)*6)+'%';const k=E('div','kazik',st);k.style.left=x+'%';
  b.animate([{transform:'translate(-50%,120%)',opacity:0},{transform:'translate(-50%,0)',opacity:1}],{duration:500,delay:i*110,fill:'backwards',easing:'cubic-bezier(.3,1.3,.5,1)'})}
 svg.innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none">${ip}</svg>`;
 setTimeout(()=>{svg.remove();st.querySelectorAll('.kazik').forEach(k=>k.style.opacity=.5);B.forEach((b,i)=>b.animate([{transform:'translate(-50%,0)'},{transform:`translate(calc(-50% + ${R(-30,30)}px),-${st.clientHeight*.9}px)`}],{duration:1400+i*90,easing:'ease-in',fill:'forwards'}));
  setTimeout(()=>sec(api,[n-1,n,n+1],n,'Kaç balon vardı?'),900)},3200)},
// 5 Mayıs – kule
(st,api)=>{const n=R(3,6);api.soru(n+' katlı bir kule yap! Kat ekle ya da çıkar, sonra Tamam.');ZEMIN(st,'linear-gradient(#b9c0c9,#98a1ad)',10);
 E('div','tabela',st,n+' katlı kule');const ku=E('div','kule',st);E('div','temel',ku);const cati=E('div','cati',ku);
 const C=['#ff7a59','#ffc928','#4fc3f7','#7cd36b','#b48cff','#ff9a3c','#5ad1c8','#f78fd0','#ff5a7a'];let h=0;
 const ek=()=>{if(api.bitti)return;if(h>=9){salla(ku);return}const k=E('div','kat');k.style.background=C[h];ku.insertBefore(k,cati);k.animate([{transform:'translateY(-200%)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:'cubic-bezier(.3,1.3,.5,1)'});h++};
 const cik=()=>{if(api.bitti||!h)return;ku.querySelectorAll('.kat')[h-1].remove();h--};
 const tus=E('div','kuletus',st);E('button','sbtn kucuk',tus,'＋ Kat ekle').onclick=ek;E('button','sbtn kucuk',tus,'－ Kat çıkar').onclick=cik;
 const t=E('button','sbtn tamam',st,'Tamam ✓');t.onclick=()=>{if(api.bitti)return;if(h==n){zipla(ku);api.kazan()}else{salla(ku);api.yanlis(h<n?'Kule daha kısa, kat ekle!':'Kule çok yüksek, kat çıkar!')}}},
// 6 Haziran – deniz yıldızı topla
(st,api)=>{const a=R(1,4),b=R(1,4);api.soru(`Deniz yıldızlarını kovaya topla: ${a} + ${b}`);ZEMIN(st,'linear-gradient(#f6dfa6,#e8c47e)',46);
 const kova=IMG('hr_bucket','kova2',st);E('div','golge',st).style.cssText='left:38%;bottom:5%;width:24%';let c=0;
 const grup=(adet,sol)=>{const g=E('div','grup '+(sol?'sol':'sag'),st);for(let i=0;i<adet;i++){const y=E('div','yildiz',g,YILDIZ(sol?'#ff9a52':'#ff7aa2'));
  y.onpointerdown=()=>{if(y.dataset.k)return;y.dataset.k=1;c++;ucur(y,kova,550,()=>{y.style.visibility='hidden';zipla(kova)});if(c==a+b)setTimeout(()=>sec(api,[a+b-1,a+b,a+b+1],a+b,`${a} + ${b} kaç eder?`),700)}}};
 grup(a,1);grup(b,0)},
// 7 Temmuz – penaltı
(st,api)=>{const N=5,kac=R(1,2);const miss=K([0,1,2,3,4]).slice(0,kac);let at=0,gol=0;api.soru('Kaleye dokun, 5 penaltı at!');
 ZEMIN(st,'repeating-linear-gradient(90deg,#6cc04a 0 10%,#62b443 10% 20%)',62);
 E('div','saha',st,'<svg viewBox="0 0 100 62" preserveAspectRatio="none"><path d="M14,2 L86,2 L92,30 L8,30Z" fill="none" stroke="#fff" stroke-width=".7"/><circle cx="50" cy="44" r="1" fill="#fff"/></svg>');
 const k=E('div','kale',st,'<svg viewBox="0 0 200 90"><defs><pattern id="ag" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0,0 L10,10 M10,0 L0,10" stroke="#dfe6ee" stroke-width="1"/></pattern></defs><rect x="6" y="6" width="188" height="84" fill="url(#ag)"/><path d="M6,90 L6,6 L194,6 L194,90" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg>');
 const top=IMG('hr_soccer_ball','top',st);const skor=E('div','skor',st);const ck=[];for(let i=0;i<N;i++)ck.push(E('i','',skor));
 k.onpointerdown=e=>{if(api.bitti||at>=N||top.dataset.u)return;top.dataset.u=1;const r=k.getBoundingClientRect(),tr=top.getBoundingClientRect();const isM=miss.includes(at);
  const sag=e.clientX>r.left+r.width/2;const px=sag?r.right-r.width*.03:r.left+r.width*.03;
  const hx=(isM?px:Math.min(r.right-r.width*.12,Math.max(r.left+r.width*.12,e.clientX)))-(tr.left+tr.width/2),hy=(isM?r.top+r.height*.5:Math.min(r.bottom-r.height*.2,Math.max(r.top+r.height*.25,e.clientY)))-(tr.top+tr.height/2);
  const kf=[{transform:'translateX(-50%)'},{transform:`translate(calc(-50% + ${hx}px),${hy}px) scale(.55)`}];
  if(isM)kf.push({transform:`translate(calc(-50% + ${hx+(sag?60:-60)}px),${hy+90}px) scale(.6)`});
  top.animate(kf,{duration:isM?900:550,easing:'ease-out'}).onfinish=()=>{ck[at].textContent=isM?'✗':'⚽';ck[at].className=isM?'kacti':'gol';at++;if(!isM)gol++;api.mesaj(isM?'Direkten döndü!':'GOL!');if(isM)salla(k);delete top.dataset.u;
   if(at==N)setTimeout(()=>{api.mesaj('');top.style.display='none';sec(api,[gol-1,gol,gol+1].filter(v=>v>=0),gol,`5 atıştan ${kac} tanesi direkten döndü. Kaç gol oldu?`)},600)}}},
// 8 Ağustos – kürsü
(st,api)=>{api.soru('Kupaları küçükten büyüğe kürsüye diz! Önce en küçüğüne dokun.');ZEMIN(st,'linear-gradient(#a8dc78,#7cc052)',14);
 const raf=E('div','raf',st);const masa=E('div','rafust',raf);const ks=E('div','kursu',st);const B=[0,1,2].map(i=>E('div','bas b'+i,ks,'<i>'+(i+1)+'</i>'));let sira=0;
 K([0,1,2]).forEach(i=>{const t=IMG('hr_trophy','kupa',masa,{width:(18+i*9)+'%'});t.onpointerdown=()=>{if(api.bitti)return;if(i==sira){t.style.visibility='hidden';const y=IMG('hr_trophy','kupa yer',B[sira],{width:(46+i*14)+'%'});zipla(y);sira++;if(sira==3)api.kazan()}else{salla(t);api.yanlis('Önce en küçük kupa!')}}})},
// 9 Eylül – şekil yapbozu
(st,api)=>{const S={ucgen:'<polygon points="50,6 94,92 6,92"/>',kare:'<rect x="8" y="8" width="84" height="84" rx="6"/>',daire:'<circle cx="50" cy="50" r="44"/>',yildiz:'<polygon points="50,4 62,38 98,38 69,59 80,94 50,73 20,94 31,59 2,38 38,38"/>'};const C={ucgen:'#ff8a1a',kare:'#2f9be8',daire:'#44b649',yildiz:'#f2b705'};
 const ks=K(Object.keys(S)).slice(0,3);api.soru('Şekilleri sürükle, aynı şeklin yerine bırak!');
 const tahta=E('div','tahta',st);const tepsi=E('div','tepsi',st);let ok=0;const Y={};
 ks.forEach(k=>{Y[k]=E('div','yer',tahta,`<svg viewBox="0 0 100 100" class="silu">${S[k]}</svg>`)});
 K(ks).forEach(k=>{const p=E('div','parca',tepsi,`<svg viewBox="0 0 100 100" style="fill:${C[k]}">${S[k]}</svg>`);let sx,sy;
  p.onpointerdown=e=>{if(p.dataset.ok||api.bitti)return;p.setPointerCapture(e.pointerId);sx=e.clientX;sy=e.clientY;p.classList.add('tut')};
  p.onpointermove=e=>{if(!p.classList.contains('tut'))return;p.style.transform=`translate(${e.clientX-sx}px,${e.clientY-sy}px) scale(1.08)`};
  p.onpointerup=p.onpointercancel=()=>{if(!p.classList.contains('tut'))return;p.classList.remove('tut');const pr=p.getBoundingClientRect(),cx=pr.left+pr.width/2,cy=pr.top+pr.height/2;let hit=null;
   for(const kk of ks){const r=Y[kk].getBoundingClientRect();if(cx>r.left&&cx<r.right&&cy>r.top&&cy<r.bottom)hit=kk}
   if(hit==k){p.dataset.ok=1;p.style.transform='';Y[k].innerHTML=p.innerHTML;Y[k].classList.add('dolu');p.style.visibility='hidden';zipla(Y[k]);ok++;if(ok==3)api.kazan()}
   else{p.animate([{transform:p.style.transform||'none'},{transform:'none'}],{duration:250});p.style.transform='';if(hit)api.yanlis('Bu şekil oraya olmaz!')}}})},
// 10 Ekim – sepetle yaprak yakala
(st,api)=>{const n=R(3,5);api.soru(`Sepeti sağa sola kaydır, düşen ${n} yaprağı yakala!`);ZEMIN(st,'linear-gradient(#e3b45f,#c98f3e)',14);
 const sep=E('div','sepet',st);IMG('hr_basket','',sep);E('span','ok-ip',sep,'◀ ▶');const sy=E('div','rozet',st,'0 / '+n);let c=0,dur=false,sx=50;
 const tasi=e=>{if(api.bitti)return;const r=st.getBoundingClientRect();sx=Math.max(12,Math.min(72,(e.clientX-r.left)/r.width*100));sep.style.left=sx+'%';sep.classList.add('oynadi')};
 st.onpointerdown=e=>{tasi(e);st.setPointerCapture&&st.setPointerCapture(e.pointerId)};st.onpointermove=e=>{if(e.buttons||e.pointerType=='touch')tasi(e)};
 const L=[];let son=0;
 const dongu=now=>{if(dur||!st.isConnected)return;if(now-son>1700&&L.length<2){son=now;const l=IMG(Math.random()<.5?'hr_maple_leaf':'hr_fallen_leaf','yaprak',st,{filter:`hue-rotate(${R(-25,25)}deg)`});l._x=R(14,72);l._y=-14;l._v=.11+Math.random()*.05;l._r=R(-60,60);l.style.left=l._x+'%';L.push(l)}
  const sb=st.getBoundingClientRect();
  for(let i=L.length-1;i>=0;i--){const l=L[i];l._y+=l._v;l._r+=.5;l.style.top=l._y+'%';l.style.transform=`translateX(-50%) rotate(${l._r}deg)`;
   if(l._y>62&&l._y<72&&Math.abs(l._x-sx)<11){L.splice(i,1);l.remove();c++;sy.textContent=c+' / '+n;zipla(sep);if(c==n){dur=true;api.kazan()}}
   else if(l._y>84){L.splice(i,1);l.animate([{opacity:1},{opacity:0}],{duration:500}).onfinish=()=>l.remove()}}
  requestAnimationFrame(dongu)};requestAnimationFrame(dongu);api.dur=()=>dur=true},
// 11 Kasım – onar onar
(st,api)=>{const b=R(1,3)*10,seq=[b,b+10,b+20,b+30],mi=R(1,3);
 const ys=E('div','duraklar',st);seq.forEach((v,i)=>{if(i)E('span','ok10',ys,'+10 →');E('div','durak',ys,i==mi?'?':String(v))});
 E('div','rampa',st);const rk=IMG('hr_rocket','roket',st);
 sec(api,[seq[mi]-10,seq[mi],seq[mi]+10].filter(v=>v>0),seq[mi],'Roket onar onar sayıyor! Soru işaretinin yerine hangi sayı gelir?');
 api.kazanEk=()=>{const d=ys.querySelectorAll('.durak')[mi];d.textContent=seq[mi];d.classList.add('dolu');rk.animate([{transform:'rotate(-45deg)'},{transform:'translateY(-90vh) rotate(-45deg)'}],{duration:1500,easing:'ease-in',fill:'forwards'})}},
// 12 Aralık – ikişer ikişer
(st,api)=>{const n=R(3,4);api.soru('Kardan adam çiftlerine soldan başlayarak dokun, ikişer ikişer say!');ZEMIN(st,'linear-gradient(#ffffff,#e4eefa)',52);
 const r=E('div','ciftler',st);let c=0;
 for(let i=0;i<n;i++){const g=E('div','cift',r);E('div','tepe',g);IMG('hr_snowman','',g);IMG('hr_snowman','',g);const e=E('span','etk',g);
  g.onpointerdown=()=>{if(api.bitti||g.dataset.k)return;if(i!=c){salla(r.children[c]);api.mesaj('Soldan başla!');return}g.dataset.k=1;g.classList.add('sayildi');c++;api.mesaj('');
   if(c<n){e.textContent=c*2;zipla(g)}else{e.textContent='?';sec(api,[n*2-1,n*2,n*2+2],n*2,'Son çiftte sayı kaç oldu?');api.kazanEk=()=>{e.textContent=n*2}}}}}
];
document.querySelectorAll('.oyun').forEach(kutu=>{const i=+kutu.dataset.g,h3=kutu.querySelector('h3'),st=kutu.querySelector('.sahne'),so=kutu.querySelector('.sonuc'),tk=kutu.querySelector('.tekrar'),ok=kutu.querySelector('.ok-okti');
 if(i==11)ok.src='sp/okti_kis.svg';
 function kur(){st.querySelectorAll(':scope>*:not(.ok-okti)').forEach(e=>e.remove());st.onpointerdown=st.onpointermove=null;so.textContent='';tk.hidden=true;
  const api={st,bitti:false,soru:t=>h3.textContent=t,mesaj:t=>so.textContent=t,
   kazan(){if(api.bitti)return;api.bitti=true;api.dur&&api.dur();api.kazanEk&&api.kazanEk();so.textContent=OV[Math.random()*5|0]+' 🎉';tk.hidden=false;zipla(ok);konfeti(st)},
   yanlis(t){so.textContent=t||'Bir daha dene! 💪';salla(ok)}};kutu._api=api;OY[i](st,api)}
 tk.onclick=()=>{kutu._api&&kutu._api.dur&&kutu._api.dur();kur()};
 const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();kur()}},{threshold:.3});io.observe(kutu)});
function konfeti(st){const C=['#ff5a7a','#ffc928','#4fc3f7','#7cd36b','#b48cff'];for(let j=0;j<26;j++){const p=E('i','konf',st);p.style.background=C[j%5];p.style.left=R(10,90)+'%';
 p.animate([{transform:'translateY(0) rotate(0)',opacity:1},{transform:`translate(${R(-60,60)}px,${R(160,300)}px) rotate(${R(-400,400)}deg)`,opacity:0}],{duration:R(900,1500),easing:'ease-out'}).onfinish=()=>p.remove()}}
})();
