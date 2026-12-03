/* Brasa Lenta · comportamento da página (demo Riese IT) */
(()=>{
const d=document,h=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches,G=!!(window.gsap&&window.ScrollTrigger)&&!RM;
const seg=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a))),io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,lerp=(a,b,t)=>a+(b-a)*t;
const WA='5551995640090',DEMO='Olá! Vi o site demonstração do Brasa Lenta e quero um site assim.';
const wa=extra=>'https://wa.me/'+WA+'?text='+encodeURIComponent(extra?DEMO+'\n\nReserva de teste: '+extra:DEMO);
d.querySelectorAll('[data-wa]').forEach(a=>a.href=wa(''));
const SHOT=parseFloat(new URLSearchParams(location.search).get('p'));

/* ---------- abertura: uma brasa acende e o nome aparece ---------- */
const L=d.querySelector('.loader');let delay=0;
if(L){if(RM||SHOT>=0)L.remove();else{delay=1500;Promise.race([d.fonts?d.fonts.ready:Promise.resolve(),new Promise(r=>setTimeout(r,500))]).then(()=>L.classList.add('go'));
 setTimeout(()=>L.classList.add('out'),1500);setTimeout(()=>L.remove(),2400)}}

/* ---------- cabeçalho, menu, botão flutuante ---------- */
const hdr=d.querySelector('.hdr'),mb=d.querySelector('.menu-btn'),waf=d.querySelector('.wa-float');let lenis=null,tick=false;
const onScroll=()=>{tick=false;const y=scrollY;hdr.classList.toggle('scrolled',y>(window.__heroEnd||innerHeight*.8)-hdr.offsetHeight);waf.classList.toggle('on',y>(window.__heroEnd||innerHeight)-innerHeight*.6)};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
const setMenu=o=>{h.classList.toggle('menu-open',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Fechar menu':'Abrir menu');if(lenis)o?lenis.stop():lenis.start()};
mb.addEventListener('click',()=>setMenu(!h.classList.contains('menu-open')));
d.querySelectorAll('.menu a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});

/* ---------- revelar ---------- */
setTimeout(()=>{const els=d.querySelectorAll('.rv');if(!('IntersectionObserver' in window)||RM){els.forEach(e=>e.classList.add('in'));return}
 const ob=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ob.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
 els.forEach(e=>{const sib=[...e.parentElement.children].filter(x=>x.classList.contains('rv'));e.style.setProperty('--d',Math.min(4,sib.indexOf(e))*80+'ms');ob.observe(e)})},delay?delay-300:0);

/* ---------- aberto agora / ano ---------- */
const now=new Date(),day=now.getDay(),mins=now.getHours()*60+now.getMinutes(),st=d.querySelector('[data-hours]');
if(st){const H=JSON.parse(st.dataset.hours);let open=false;const chk=(r,off)=>(r||[]).forEach(([a,b])=>{const[ah,am]=a.split(':').map(Number),[bh,bm]=b.split(':').map(Number);let s=ah*60+am,e=bh*60+bm;if(e<=s)e+=1440;if(mins+off>=s&&mins+off<e)open=true});
 chk(H[day],0);chk(H[(day+6)%7],1440);st.classList.add(open?'is-open':'is-closed');st.querySelector('b').textContent=open?'Brasa acesa agora':'Fechado agora'}
d.querySelectorAll('[data-day]').forEach(r=>{if(r.dataset.day.split(',').map(Number).includes(day))r.classList.add('today')});
d.querySelectorAll('[data-y]').forEach(e=>e.textContent=now.getFullYear());

/* ---------- reserva: próximos dias de casa aberta (segunda fecha) ---------- */
const days=d.getElementById('days'),WD=['dom','seg','ter','qua','qui','sex','sáb'],WDL=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
if(days){const list=[];for(let i=0;list.length<6&&i<10;i++){const dt=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i);if(dt.getDay()===1)continue;list.push(dt)}
 days.innerHTML=list.map((dt,i)=>{const lab=i===0&&dt.getDate()===now.getDate()?'hoje':WD[dt.getDay()];const v=`${WDL[dt.getDay()]}, ${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}`;
  return `<label><input type="radio" name="dia" value="${v}"${i===0?' checked':''}><span>${String(dt.getDate()).padStart(2,'0')}<small>${lab}</small></span></label>`}).join('');
 const F=d.getElementById('reserva-form'),pax=d.getElementById('pax'),oc=d.getElementById('ocasiao'),go=d.getElementById('book-go'),sum=d.getElementById('book-sum');let n=2;
 const render=()=>{const dia=F.querySelector('[name=dia]:checked').value,hora=F.querySelector('[name=hora]:checked').value;pax.textContent=n;
  const domingo=/^domingo/.test(dia);
  sum.textContent=domingo?'Domingo é almoço (12h às 17h): a gente confirma o horário com você.':n>=12?'Grupo grande: a gente confirma a mesa por mensagem.':`${n} ${n>1?'pessoas':'pessoa'} · ${dia} · ${hora.replace('h00','h')}`;
  go.href=wa(`mesa para ${n} ${n>1?'pessoas':'pessoa'}, ${dia}, às ${hora.replace('h00','h')}`+(oc.value?` (${oc.value.toLowerCase()})`:'')+'\nNome:')};
 F.addEventListener('change',render);F.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>{n=Math.max(1,Math.min(20,n+ +b.dataset.step));render()}));render()}

/* ---------- brasa que segue o mouse nas fotos dos cortes ---------- */
d.querySelectorAll('.cut').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')}));

if(!G){window.__motion={gsap:false};return}
gsap.registerPlugin(ScrollTrigger);
if(window.Lenis){lenis=new Lenis({duration:1.1,easing:x=>Math.min(1,1.001-Math.pow(2,-10*x)),smoothWheel:true});h.classList.add('lenis');
 lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
 d.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length<2)return;const tg=id==='#topo'?0:d.querySelector(id);if(tg===null)return;e.preventDefault();lenis.scrollTo(tg,{offset:tg?-hdr.offsetHeight+1:0,duration:1.3})}))}
window.__motion={gsap:true,lenis};

/* ---------- cortes: faixa horizontal fixada (computador) ---------- */
ScrollTrigger.matchMedia({'(min-width: 861px)':()=>{const sec=d.getElementById('cortes'),pin=sec.querySelector('.cuts-pin'),tr=sec.querySelector('.cuts-track'),view=sec.querySelector('.cuts-view'),bar=sec.querySelector('.cuts-bar i');
 const dist=()=>Math.max(0,tr.scrollWidth-view.clientWidth+parseFloat(getComputedStyle(view).paddingLeft)*2);
 const tl=gsap.timeline({scrollTrigger:{trigger:sec,start:'top top',end:()=>'+='+dist(),pin:pin,scrub:true,invalidateOnRefresh:true,anticipatePin:1}});
 tl.to(tr,{x:()=>-dist(),ease:'none'},0).to(bar,{scaleX:1,ease:'none'},0)}});

/* ---------- HERO: a picanha sela com o scroll ----------
   Cena escura: o quadro inteiro do vídeo vai no canvas e a palavra BRASA entra por cima em "screen".
   No screen a chama (clara) domina a letra e passa "na frente"; a fumaça deixa a letra brilhar através dela.
   A palavra fica acima da grelha, então nunca cruza a carne. Unidades de quadro: 1280×720; grelha centrada em x 640. */
const A=d.getElementById('hero'),q=s=>A.querySelector(s),copy=q('.hero-copy'),lines=[...A.querySelectorAll('.hero-lines li')],endc=q('.hero-end'),therm=q('.therm i'),temp=q('[data-temp]');
const PORT=innerWidth/innerHeight<.9,N=120,BG='#1c1917';
const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:A,start:'top top',end:()=>'+='+innerHeight*2.6,pin:true,scrub:true,anticipatePin:1,refreshPriority:10,
 onRefresh:s=>{window.__heroEnd=s.end+A.offsetHeight;onScroll()}}});tl.to({},{duration:1});
const S1={v:0};{let last=performance.now();gsap.ticker.add(()=>{const nw=performance.now(),dt=Math.min(64,nw-last)/16.67;last=nw;const tp=tl.progress();S1.v+=(tp-S1.v)*(1-Math.pow(1-.2,dt));if(Math.abs(tp-S1.v)<1e-4)S1.v=tp})}
const P0=.06,P1=.92,LW=[[.03,.36],[.40,.66],[.70,.95]];
function geo(W,H){const port=W/H<.9;let k,fx,fy;
 // computador: o quadro cabe pela altura (grelha inteira à direita do texto); o que sobrar dos lados vira fundo com esmaecimento
 if(!port){k=H/720*1.02;const cx=W*(W/H>1.45?.66:.62);fx=cx-640*k;fy=H-720*k*.9}
 else{k=W*2/1280;fx=W/2-640*k;fy=H-720*k}
 return{k,fx,fy,w:1280*k,h:720*k,port}}
function fade(ctx,W,H,g){const T=g.h*.2,S=g.w*.08,tr='rgba(28,25,23,0)';ctx.fillStyle=BG;
 if(g.fy>0){ctx.fillRect(0,0,W,g.fy+1);const gr=ctx.createLinearGradient(0,g.fy,0,g.fy+T);gr.addColorStop(0,BG);gr.addColorStop(1,tr);ctx.fillStyle=gr;ctx.fillRect(0,g.fy,W,T);ctx.fillStyle=BG}
 if(g.fx>0){ctx.fillRect(0,0,g.fx+1,H);const gr=ctx.createLinearGradient(g.fx,0,g.fx+S,0);gr.addColorStop(0,BG);gr.addColorStop(1,tr);ctx.fillStyle=gr;ctx.fillRect(g.fx,0,S,H);ctx.fillStyle=BG}
 const r=g.fx+g.w;if(r<W){ctx.fillRect(r-1,0,W-r+1,H);const gr=ctx.createLinearGradient(r,0,r-S,0);gr.addColorStop(0,BG);gr.addColorStop(1,tr);ctx.fillStyle=gr;ctx.fillRect(r-S,0,S,H)}}
function drawWord(ctx,W,H,g,p){const size=(g.port?168:170)*g.k;ctx.font=`400 ${size.toFixed(0)}px Gloock, Georgia, serif`;ctx.textAlign='center';ctx.textBaseline='alphabetic';
 const glow=.5+.5*seg(p,.15,.6);ctx.fillStyle=`rgb(${Math.round(58+70*glow)},${Math.round(22+26*glow)},${Math.round(9+9*glow)})`;
 ctx.fillText('BRASA',g.fx+640*g.k,g.fy+(g.port?200:176)*g.k-p*g.k*10)}
function dom(p){const c=io(seg(p,.03,.1));copy.style.opacity=(1-c).toFixed(3);copy.style.translate=`0 ${(-30*c).toFixed(1)}px`;copy.style.pointerEvents=c>.5?'none':'';
 const f=seg(p,P0,P1);lines.forEach((li,i)=>{const[a,b]=LW[i],o=seg(f,a,a+.05)*(1-seg(f,b-.05,b))*(1-seg(p,.92,.94));li.style.opacity=o.toFixed(3);li.style.translate=`0 ${((1-seg(f,a,a+.06))*24-seg(f,b-.05,b)*18).toFixed(1)}px`});
 const e=io(seg(p,.935,.975));endc.style.opacity=e.toFixed(3);endc.style.translate=`0 ${(24*(1-e)).toFixed(1)}px`;endc.classList.toggle('on',e>.5);endc.querySelector('a').tabIndex=e>.5?0:-1;
 therm.style.transform=`scaleX(${(.15+.85*p).toFixed(3)})`;temp.textContent=Math.round(180+p*160)+'°'}
window.Seq&&Seq({canvas:'#seq',bg:BG,first:PORT?'f':'F',dprMax:1.75,
 sets:{F:{pre:'seq/f/f',n:N,only:'land',q:'?v=1'},f:{pre:'seq/f/f',n:N,mstep:2,only:'port',q:'?v=1'}},
 progress:()=>SHOT>=0?Math.min(1,SHOT):S1.v,
 plan:(p,W,H,port)=>{const g=geo(W,H),f=seg(p,P0,P1);
  return{key:[p.toFixed(4),W,H],layers:[{set:port?'f':'F',f,r:[g.fx,g.fy,g.w,g.h]},{fn:ctx=>fade(ctx,W,H,g)},{op:'screen',fn:ctx=>drawWord(ctx,W,H,g,p)}]}},
 after:p=>dom(p)});
dom(0);
addEventListener('load',()=>ScrollTrigger.refresh());
})();
