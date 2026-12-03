/* Solado · comportamento da página (demo Riese IT) */
(()=>{
const d=document,h=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,G=!!(window.gsap&&window.ScrollTrigger)&&!RM;
const seg=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a))),io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const WA='5551995640090',DEMO='Olá! Vi o site demonstração da Solado e quero um site assim.';
const wa=extra=>'https://wa.me/'+WA+'?text='+encodeURIComponent(extra?DEMO+'\n\nPedido de teste: '+extra:DEMO);
d.querySelectorAll('[data-wa]').forEach(a=>a.href=wa(a.dataset.wa?a.dataset.wa+' — qual número tem?':''));
const SHOT=parseFloat(new URLSearchParams(location.search).get('p'));

const L=d.querySelector('.loader');let delay=0;
if(L){if(RM||SHOT>=0)L.remove();else{delay=1500;Promise.race([d.fonts?d.fonts.ready:Promise.resolve(),new Promise(r=>setTimeout(r,500))]).then(()=>L.classList.add('go'));setTimeout(()=>L.classList.add('out'),1500);setTimeout(()=>L.remove(),2300)}}

const hdr=d.querySelector('.hdr'),mb=d.querySelector('.menu-btn'),waf=d.querySelector('.wa-float');let lenis=null,tick=false;
const onScroll=()=>{tick=false;const y=scrollY,he=window.__heroEnd||innerHeight;hdr.classList.toggle('scrolled',y>he-hdr.offsetHeight);waf.classList.toggle('on',y>he-innerHeight*.6)};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
const setMenu=o=>{h.classList.toggle('nav-open',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Fechar menu':'Abrir menu');if(lenis)o?lenis.stop():lenis.start()};
mb.addEventListener('click',()=>setMenu(!h.classList.contains('nav-open')));d.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});

setTimeout(()=>{const els=d.querySelectorAll('.rv');if(!('IntersectionObserver' in window)||RM){els.forEach(e=>e.classList.add('in'));return}
 const ob=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ob.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
 els.forEach(e=>{const sib=[...e.parentElement.children].filter(x=>x.classList.contains('rv'));e.style.setProperty('--d',Math.min(4,sib.indexOf(e))*80+'ms');ob.observe(e)})},delay?delay-300:0);

const now=new Date(),day=now.getDay(),mins=now.getHours()*60+now.getMinutes(),st=d.querySelector('[data-hours]');
if(st){const H=JSON.parse(st.dataset.hours);let open=false;(H[day]||[]).forEach(([a,b])=>{const[ah,am]=a.split(':').map(Number),[bh,bm]=b.split(':').map(Number);if(mins>=ah*60+am&&mins<bh*60+bm)open=true});st.classList.add(open?'is-open':'is-closed');st.querySelector('b').textContent=open?'Aberta agora':'Fechada agora'}
d.querySelectorAll('[data-day]').forEach(r=>{if(r.dataset.day.split(',').map(Number).includes(day))r.classList.add('today')});
d.querySelectorAll('[data-y]').forEach(e=>e.textContent=now.getFullYear());

/* ---------- lookbook: cor + número ---------- */
const SOLD={branco:[45],preto:[34,45],musgo:[34,35,45]};
const sizes=d.getElementById('sizes'),imgs=[...d.querySelectorAll('.look-ph img')],tag=d.getElementById('look-tag'),buy=d.getElementById('buy-go');
const NUMS=[34,35,36,37,38,39,40,41,42,43,44,45];
function renderSizes(cor){const cur=(sizes.querySelector('input:checked')||{}).value;sizes.innerHTML=NUMS.map(n=>{const off=SOLD[cor].includes(n);return `<label title="${off?'Esgotado nesta cor':''}"><input type="radio" name="num" value="${n}"${off?' disabled':''}${String(n)===cur&&!off?' checked':''}><span>${n}</span></label>`}).join('')}
function updLook(){const c=d.querySelector('[name=cor]:checked'),n=d.querySelector('[name=num]:checked');imgs.forEach(i=>i.classList.toggle('on',i.dataset.c===c.value));tag.textContent=c.dataset.n;
 buy.href=wa(`Modelo Bom Fim, ${c.dataset.n.toLowerCase()}, `+(n?`número ${n.value}`:'número a confirmar')+', R$ 489');buy.textContent=n?'Quero o '+n.value:'Quero o meu'}
d.querySelectorAll('[name=cor]').forEach(r=>r.addEventListener('change',()=>{renderSizes(r.value);updLook()}));
sizes.addEventListener('change',updLook);renderSizes('branco');sizes.querySelector('[value="39"]').checked=true;updLook();

/* ---------- descubra seu número ---------- */
const TAB=[[34,22.2],[35,22.9],[36,23.5],[37,24.2],[38,24.9],[39,25.5],[40,26.2],[41,26.9],[42,27.5],[43,28.2],[44,28.9],[45,29.5]];
const cm=d.getElementById('cm'),cmv=d.getElementById('cm-v'),brv=d.getElementById('br-v'),fill=d.getElementById('ruler-fill'),note=d.getElementById('sz-note');
function size(){const v=+cm.value;let s=TAB.find(([,l])=>l>=v-.05);s=s||TAB[TAB.length-1];const prev=TAB[TAB.indexOf(s)-1];
 cmv.textContent=v.toFixed(1).replace('.',',')+' cm';brv.textContent=s[0];fill.style.height=((v-21.5)/8.5*100).toFixed(1)+'%';
 note.textContent=prev&&v-prev[1]<.25?`Bem no limite entre ${prev[0]} e ${s[0]}: na forma do Modelo Bom Fim, fique com o ${s[0]}.`:v>29.5?'Acima do 45: fale com a gente, fazemos sob encomenda.':`Número ${s[0]} na tabela brasileira.`}
cm.addEventListener('input',size);size();

if(!G){window.__motion={gsap:false};d.querySelectorAll('#hero .parts li').forEach(li=>li.classList.add('on'));return}   // sem animação: quadro final (tênis montado) com as peças listadas
gsap.registerPlugin(ScrollTrigger);
if(window.Lenis){lenis=new Lenis({duration:1.1,easing:x=>Math.min(1,1.001-Math.pow(2,-10*x)),smoothWheel:true});h.classList.add('lenis');
 lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
 d.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length<2)return;const tg=id==='#topo'?0:d.querySelector(id);if(tg===null)return;e.preventDefault();lenis.scrollTo(tg,{offset:tg?-hdr.offsetHeight+1:0,duration:1.2})}))}
window.__motion={gsap:true,lenis};

/* ---------- HERO: o tênis se monta ----------
   Unidades de quadro 1280×720. Placa = papel verde sem o tênis (margem 640×520); recorte = faixa STRIP (1,25×). */
const HC={cx:660,top:55,bot:620,PX:640,PY:520,STRIP:[286,24,967,691],N:130};
const A=d.getElementById('hero'),q=s=>A.querySelector(s),copy=q('.hero-copy'),parts=[...A.querySelectorAll('.parts li')],note2=q('.hero-note');
const PORT=innerWidth/innerHeight<.9;
const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:A,start:'top top',end:()=>'+='+innerHeight*2.4,pin:true,scrub:true,anticipatePin:1,refreshPriority:10,
 onRefresh:s=>{window.__heroEnd=s.end+A.offsetHeight;onScroll()}}});tl.to({},{duration:1});
const S1={v:0};{let last=performance.now();gsap.ticker.add(()=>{const nw=performance.now(),dt=Math.min(64,nw-last)/16.67;last=nw;const tp=tl.progress();S1.v+=(tp-S1.v)*(1-Math.pow(1-.2,dt));if(Math.abs(tp-S1.v)<1e-4)S1.v=tp})}
const P0=.06,P1=.9,PW=[.72,.48,.22,.06];  // quando cada peça "entra": cadarço, cabedal, palmilha, sola
function geo(W,H){const port=W/H<.9;let k,cx,fy;
 if(!port){k=H/720*.98;cx=W*(W/H>1.45?.54:.56);fy=H*.5-(HC.top+HC.bot)/2*k+H*.02}
 else{k=W*1.42/1280;cx=W*.5;fy=H-96-HC.bot*k}
 return{k,fx:cx-HC.cx*k,fy,port}}
function drawWord(ctx,W,H,g,p){const size=(g.port?190:240)*g.k;ctx.font=`800 ${size.toFixed(0)}px Syne, system-ui, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#b4c0aa';
 try{ctx.letterSpacing=(size*.02).toFixed(1)+'px'}catch(e){}ctx.fillText('SOLADO',g.fx+HC.cx*g.k,g.fy+(g.port?330:345)*g.k+p*g.k*20)}
function dom(p){const c=io(seg(p,.03,.1));copy.style.opacity=(1-c).toFixed(3);copy.style.translate=`0 ${(-24*c).toFixed(1)}px`;copy.style.pointerEvents=c>.5?'none':'';
 const f=seg(p,P0,P1);parts.forEach((li,i)=>li.classList.toggle('on',f>=PW[i]));
 const e=io(seg(p,.9,.97));note2.style.opacity=e.toFixed(3)}
window.Seq&&Seq({canvas:'#seq',bg:'#4c5f4f',first:PORT?'p':'P',dprMax:1.75,
 sets:{P:{file:'seq/plate.webp?v=2',n:1,only:'land'},p:{file:'seq/plate.webp?v=2',n:1,only:'port'},O:{pre:'seq/d/o',n:HC.N,only:'land',q:'?v=2'},o:{pre:'seq/d/o',n:HC.N,mstep:2,only:'port',q:'?v=2'}},
 progress:()=>SHOT>=0?Math.min(1,SHOT):S1.v,
 plan:(p,W,H,port)=>{const g=geo(W,H),k=g.k,f=seg(p,P0,P1),[x0,y0,x1,y1]=HC.STRIP;
  return{key:[p.toFixed(4),W,H],layers:[
   {set:port?'p':'P',f:0,r:[g.fx-HC.PX*k,g.fy-HC.PY*k,(1280+2*HC.PX)*k,(720+2*HC.PY)*k]},
   {fn:ctx=>{const top=g.fy-HC.PY*k;if(top<=0)return;const cv=ctx.canvas,s=cv.width/W,py=Math.min(cv.height-1,Math.ceil(top*s)+2);   // celular: a placa não chega ao topo -> estica a 1ª linha dela para cima
     ctx.drawImage(cv,0,py,cv.width,1,0,0,W,py/s+.5)}},
   {op:'multiply',fn:ctx=>drawWord(ctx,W,H,g,p)},
   {set:port?'o':'O',f,r:[g.fx+x0*k,g.fy+y0*k,(x1-x0)*k,(y1-y0)*k]}]}},
 after:p=>dom(p)});
dom(0);
addEventListener('load',()=>ScrollTrigger.refresh());
})();
