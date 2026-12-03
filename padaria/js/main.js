/* Fermento · comportamento da página (demo Riese IT) */
(()=>{
const d=document,h=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,G=!!(window.gsap&&window.ScrollTrigger)&&!RM;
const seg=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a))),io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const WA='5551995640090',DEMO='Olá! Vi o site demonstração da Fermento e quero um site assim.';
const wa=extra=>'https://wa.me/'+WA+'?text='+encodeURIComponent(extra?DEMO+'\n\n'+extra:DEMO);
d.querySelectorAll('[data-wa]').forEach(a=>a.href=wa(a.dataset.wa==='encomenda'?'Encomenda de teste: 1 cuca de uva inteira para amanhã às 9h.\nNome:':''));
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

/* ---------- fornadas: o que está saindo agora (pela hora do aparelho) ---------- */
const list=[...d.querySelectorAll('#bake-list li')],photos=[...d.querySelectorAll('#bake-ph img')],cap=d.getElementById('bake-cap'),line=d.getElementById('now-line');
const tm=s=>{const[a,b]=s.split(':').map(Number);return a*60+b};
const show=li=>{photos.forEach(i=>i.classList.toggle('on',i.dataset.k===li.dataset.k));cap.textContent=li.querySelector('b').textContent+' · '+li.querySelector('time').textContent};
function bakes(){const n=new Date(),m=n.getHours()*60+n.getMinutes(),sun=n.getDay()===0;let cur=null,next=null;
 list.forEach(li=>{li.classList.remove('cur','next','done');const t=tm(li.dataset.t);if(m>=t&&m<t+45)cur=li;else if(m>=t+45)li.classList.add('done');else if(!next)next=li});
 if(sun){line.textContent='Domingo: uma fornada só, de pão francês, às 7h.';line.className='now idle';show(list[0]);return}
 if(cur){cur.classList.add('cur');line.textContent=`Saindo do forno agora: ${cur.querySelector('b').textContent.toLowerCase()}`;line.className='now';show(cur)}
 else if(next){next.classList.add('next');const dm=tm(next.dataset.t)-m;line.textContent=`Próxima fornada às ${next.querySelector('time').textContent}: ${next.querySelector('b').textContent.toLowerCase()} (em ${dm>=60?Math.floor(dm/60)+' h '+(dm%60?dm%60+' min':''):dm+' min'})`;line.className='now idle';show(next)}
 else{line.textContent='As fornadas de hoje acabaram. Amanhã, pão francês às 6h.';line.className='now idle';show(list[0])}}
list.forEach(li=>{li.addEventListener('mouseenter',()=>show(li));li.addEventListener('click',()=>show(li));li.tabIndex=0;li.addEventListener('focus',()=>show(li))});
bakes();setInterval(bakes,60000);

if(!G){window.__motion={gsap:false};return}
gsap.registerPlugin(ScrollTrigger);
if(window.Lenis){lenis=new Lenis({duration:1.1,easing:x=>Math.min(1,1.001-Math.pow(2,-10*x)),smoothWheel:true});h.classList.add('lenis');
 lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
 d.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length<2)return;const tg=id==='#topo'?0:d.querySelector(id);if(tg===null)return;e.preventDefault();lenis.scrollTo(tg,{offset:tg?-hdr.offsetHeight+1:0,duration:1.2})}))}
window.__motion={gsap:true,lenis};

/* ---------- HERO: a massa vira pão (vídeo inteiro no canvas, câmera se aproximando do forno) ---------- */
const A=d.getElementById('hero'),q=s=>A.querySelector(s),copy=q('.hero-copy'),steps=[...A.querySelectorAll('.hero-steps li')],endc=q('.hero-end'),clock=q('[data-clock]'),oven=q('[data-oven]');
const PORT=innerWidth/innerHeight<.9,N=120;
const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:A,start:'top top',end:()=>'+='+innerHeight*2.5,pin:true,scrub:true,anticipatePin:1,refreshPriority:10,
 onRefresh:s=>{window.__heroEnd=s.end+A.offsetHeight;onScroll()}}});tl.to({},{duration:1});
const S1={v:0};{let last=performance.now();gsap.ticker.add(()=>{const nw=performance.now(),dt=Math.min(64,nw-last)/16.67;last=nw;const tp=tl.progress();S1.v+=(tp-S1.v)*(1-Math.pow(1-.2,dt));if(Math.abs(tp-S1.v)<1e-4)S1.v=tp})}
const P0=.06,P1=.92,SW=[[.04,.34],[.38,.64],[.68,.95]];
function geo(W,H){const port=W/H<.9;let k,fx,fy;
 if(!port){k=Math.max(W/1280,H/720);fx=Math.min(0,W*.58-640*k);fx=Math.max(fx,W-1280*k);fy=(H-720*k)/2}
 else{k=H/720*.86;fx=W/2-640*k;fy=H-720*k}
 return{k,fx,fy,w:1280*k,h:720*k,port}}
function fadeTop(ctx,W,H,g){if(!g.port||g.fy<=0)return;ctx.fillStyle='#1b120c';ctx.fillRect(0,0,W,g.fy+1);const gr=ctx.createLinearGradient(0,g.fy,0,g.fy+g.h*.25);gr.addColorStop(0,'#1b120c');gr.addColorStop(1,'rgba(27,18,12,0)');ctx.fillStyle=gr;ctx.fillRect(0,g.fy,W,g.h*.25)}
const pad=n=>String(n).padStart(2,'0');
function dom(p){const c=io(seg(p,.03,.1));copy.style.opacity=(1-c).toFixed(3);copy.style.translate=`0 ${(-30*c).toFixed(1)}px`;copy.style.pointerEvents=c>.5?'none':'';
 const f=seg(p,P0,P1);steps.forEach((li,i)=>{const[a,b]=SW[i],o=seg(f,a,a+.05)*(1-seg(f,b-.05,b))*(1-seg(p,.92,.94));li.style.opacity=o.toFixed(3);li.style.translate=`0 ${((1-seg(f,a,a+.06))*24-seg(f,b-.05,b)*18).toFixed(1)}px`});
 const e=io(seg(p,.935,.975));endc.style.opacity=e.toFixed(3);endc.style.translate=`0 ${(24*(1-e)).toFixed(1)}px`;endc.classList.toggle('on',e>.5);endc.querySelector('a').tabIndex=e>.5?0:-1;
 const mm=Math.round(f*38);clock.textContent='06:'+pad(mm);oven.textContent=`forno ${Math.round(240-f*20)} °C`}
window.Seq&&Seq({canvas:'#seq',bg:'#1b120c',first:PORT?'f':'F',dprMax:1.75,
 sets:{F:{pre:'seq/f/f',n:N,only:'land',q:'?v=1'},f:{pre:'seq/f/f',n:N,mstep:2,only:'port',q:'?v=1'}},
 progress:()=>SHOT>=0?Math.min(1,SHOT):S1.v,
 plan:(p,W,H,port)=>{const g=geo(W,H),f=seg(p,P0,P1);return{key:[p.toFixed(4),W,H],layers:[{set:port?'f':'F',f,r:[g.fx,g.fy,g.w,g.h]},{fn:ctx=>fadeTop(ctx,W,H,g)}]}},
 after:p=>dom(p)});
dom(0);
addEventListener('load',()=>ScrollTrigger.refresh());
})();
